import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  canReview: vi.fn(),
  findArticle: vi.fn(),
  transaction: vi.fn(),
  articleUpdate: vi.fn(),
  reviewCreate: vi.fn(),
  auditCreate: vi.fn(),
  notificationCreateMany: vi.fn(),
  findFollowers: vi.fn(),
  shouldNotify: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/rbac", () => ({ canReview: mocks.canReview }));
vi.mock("@/lib/notification-prefs", () => ({ shouldNotify: mocks.shouldNotify }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    article: { findUnique: mocks.findArticle },
    $transaction: mocks.transaction,
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

import { reviewArticle } from "@/server/actions/articles";

const articleId = "clh1234567890123456789012";

describe("editorial review workflow action", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.transaction.mockImplementation(async (callback: (tx: unknown) => unknown) =>
      callback({
        article: { update: mocks.articleUpdate },
        editorialReview: { create: mocks.reviewCreate },
        auditLog: { create: mocks.auditCreate },
        follow: { findMany: mocks.findFollowers },
        notification: { create: vi.fn(), createMany: mocks.notificationCreateMany },
      }),
    );
    mocks.shouldNotify.mockResolvedValue(false);
    mocks.findFollowers.mockResolvedValue([{ followerId: "reader-1" }, { followerId: "reader-2" }]);
    mocks.findArticle.mockResolvedValue({
      id: articleId,
      authorId: "author-1",
      title: "A story worth reading",
      slug: "reviewed-story",
      status: "UNDER_REVIEW",
      approvedAt: null,
      publishedAt: null,
      author: { id: "author-1" },
    });
  });

  it("rejects non-reviewers before loading an article", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "reader-1", roles: ["READER"] } });
    mocks.canReview.mockReturnValue(false);

    await expect(reviewArticle({ articleId, decision: "PUBLISHED" })).resolves.toEqual({
      ok: false,
      error: "Forbidden.",
    });
    expect(mocks.findArticle).not.toHaveBeenCalled();
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("publishes, records the editorial decision, and audits it atomically", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "editor-1", roles: ["MODERATOR"] } });
    mocks.canReview.mockReturnValue(true);

    await expect(reviewArticle({ articleId, decision: "PUBLISHED", notes: "Looks good." })).resolves.toEqual({
      ok: true,
      message: "Review decision saved.",
    });

    expect(mocks.transaction).toHaveBeenCalledOnce();
    expect(mocks.articleUpdate).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: articleId },
      data: expect.objectContaining({ status: "PUBLISHED" }),
    }));
    expect(mocks.reviewCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ articleId, decision: "APPROVED" }),
    }));
    expect(mocks.auditCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        actorId: "editor-1",
        action: "article.review.published",
        targetId: articleId,
      }),
    }));
  });

  it("notifies followers when an article is published, respecting their notification preferences", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "editor-1", roles: ["MODERATOR"] } });
    mocks.canReview.mockReturnValue(true);
    mocks.shouldNotify.mockImplementation(async (_userId: string, type: string) => type === "FOLLOWED_AUTHOR_PUBLISHED");

    await expect(reviewArticle({ articleId, decision: "PUBLISHED" })).resolves.toMatchObject({ ok: true });

    expect(mocks.findFollowers).toHaveBeenCalledWith({
      where: { followingId: "author-1" },
      select: { followerId: true },
    });
    expect(mocks.notificationCreateMany).toHaveBeenCalledWith({
      data: ["reader-1", "reader-2"].map((userId) => ({
        userId,
        actorId: "editor-1",
        type: "FOLLOWED_AUTHOR_PUBLISHED",
        title: "An author you follow published an article",
        body: "A story worth reading",
        link: "/article/reviewed-story",
      })),
    });
  });
});
