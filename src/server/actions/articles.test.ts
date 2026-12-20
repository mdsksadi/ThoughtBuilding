import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  canReview: vi.fn(),
  findArticle: vi.fn(),
  transaction: vi.fn(),
  articleUpdate: vi.fn(),
  reviewCreate: vi.fn(),
  auditCreate: vi.fn(),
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
        notification: { create: vi.fn() },
      }),
    );
    mocks.shouldNotify.mockResolvedValue(false);
    mocks.findArticle.mockResolvedValue({
      id: articleId,
      authorId: "author-1",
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
});
