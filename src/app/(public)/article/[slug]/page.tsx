import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canModerate } from "@/lib/rbac";
import { formatDate } from "@/lib/utils";
import { absoluteUrl } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { RichContent } from "@/components/articles/rich-content";
import { ShareActions } from "@/components/articles/share-actions";
import { BookmarkButton } from "@/components/articles/bookmark-button";
import { LikeButton } from "@/components/articles/like-button";
import { CommentSection } from "@/components/articles/comment-section";
import { TrackArticleView } from "@/components/articles/track-article-view";
import { ReportDialog } from "@/components/articles/report-dialog";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string }; searchParams?: { translation?: string } };

async function getArticle(slug: string) {
  return prisma.article
    .findUnique({
      where: { slug },
      include: {
        author: { include: { profile: true } },
        category: true,
        tags: { include: { tag: true } },
        translationEntries: { where: { status: "PUBLISHED" }, orderBy: { language: "asc" } },
        _count: { select: { likes: true, comments: true, bookmarks: true } },
      },
    })
    .catch(() => null);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getArticle(params.slug);
  if (!article || article.status !== "PUBLISHED") {
    return { title: "Article not found" };
  }
  const url = absoluteUrl(`/article/${article.slug}`);
  const description = article.excerpt || article.subtitle || "Read this article on ThoughtBuilding.";
  const authorName = article.author.profile?.displayName || article.author.name || "ThoughtBuilding Author";
  const images = article.coverImage ? [{ url: article.coverImage }] : undefined;

  return {
    title: article.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: article.title,
      description,
      siteName: "ThoughtBuilding",
      publishedTime: article.publishedAt?.toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
      authors: [authorName],
      images,
      locale: article.language === "BN" ? "bn_BD" : "en_US",
    },
    twitter: {
      card: article.coverImage ? "summary_large_image" : "summary",
      title: article.title,
      description,
      images: article.coverImage ? [article.coverImage] : undefined,
    },
  };
}

export default async function ArticlePage({ params, searchParams }: Props) {
  const { slug } = params;
  const [article, session] = await Promise.all([getArticle(slug), auth().catch(() => null)]);

  if (!article || article.status !== "PUBLISHED") notFound();

  const requestedLanguage = searchParams?.translation === "EN" || searchParams?.translation === "BN" ? searchParams.translation : undefined;
  const activeTranslation = requestedLanguage ? article.translationEntries.find((item) => item.language === requestedLanguage) : undefined;
  const displayed = activeTranslation || article;
  const displayedLanguage = displayed.language;
  const viewerId = session?.user?.id;
  const viewerCanModerate = canModerate(session?.user?.roles);
  const [liked, bookmarked, comments] = await Promise.all([
    viewerId
      ? prisma.like.findUnique({ where: { articleId_userId: { articleId: article.id, userId: viewerId } }, select: { id: true } }).then(Boolean).catch(() => false)
      : Promise.resolve(false),
    viewerId
      ? prisma.bookmark.findUnique({ where: { articleId_userId: { articleId: article.id, userId: viewerId } }, select: { id: true } }).then(Boolean).catch(() => false)
      : Promise.resolve(false),
    prisma.comment.findMany({
      where: { articleId: article.id, ...(viewerCanModerate ? {} : { isHidden: false }) },
      orderBy: { createdAt: "asc" },
      include: { user: { select: { id: true, name: true, profile: { select: { username: true } } } } },
    }).catch(() => []),
  ]);

  const authorName = article.author.profile?.displayName || article.author.name || "Author";
  const authorHref = article.author.profile?.username ? `/author/${article.author.profile.username}` : undefined;
  const url = absoluteUrl(`/article/${article.slug}`);

  const related = await prisma.article
    .findMany({
      where: {
        status: "PUBLISHED",
        id: { not: article.id },
        OR: [
          ...(article.categoryId ? [{ categoryId: article.categoryId }] : []),
          { authorId: article.authorId },
        ],
      },
      include: { author: { include: { profile: true } }, category: true },
      orderBy: { publishedAt: "desc" },
      take: 3,
    })
    .catch(() => []);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: displayed.title,
    description: displayed.excerpt || displayed.subtitle || undefined,
    datePublished: article.publishedAt?.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    inLanguage: displayedLanguage === "BN" ? "bn" : "en",
    mainEntityOfPage: url,
    author: {
      "@type": "Person",
      name: authorName,
      url: authorHref ? absoluteUrl(authorHref) : undefined,
    },
    publisher: {
      "@type": "Organization",
      name: "ThoughtBuilding",
    },
    image: article.coverImage ? [article.coverImage] : undefined,
  };

  return (
    <main className="bg-background">
      <TrackArticleView articleId={article.id} />
      <article className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-4xl border-b border-border/80 pb-10">
          <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            {article.category ? (
              <Link href={`/category/${article.category.slug}`} className="text-foreground/75 hover:text-primary">{article.category.name}</Link>
            ) : <span className="text-foreground/75">Article</span>}
            <span className="h-px w-4 bg-border" />
            <span>{displayedLanguage === "BN" ? "বাংলা" : "English"}</span>
          </div>
          <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.02] tracking-[-0.035em] text-balance sm:text-6xl">{displayed.title}</h1>
          {displayed.subtitle && <p className="mt-6 max-w-3xl text-xl leading-9 text-muted-foreground">{displayed.subtitle}</p>}
          {article.translationEntries.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <span className="text-muted-foreground">Read in:</span>
              <Link className={!activeTranslation ? "font-medium underline underline-offset-4" : "text-muted-foreground hover:text-foreground"} href={`/article/${article.slug}`}>{article.language === "BN" ? "বাংলা" : "English"}</Link>
              {article.translationEntries.map((item) => (
                <Link key={item.id} className={activeTranslation?.id === item.id ? "font-medium underline underline-offset-4" : "text-muted-foreground hover:text-foreground"} href={`/article/${article.slug}?translation=${item.language}`}>{item.language === "BN" ? "বাংলা" : "English"}</Link>
              ))}
            </div>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            {authorHref ? (
              <Link href={authorHref} className="font-medium text-foreground hover:text-primary">{authorName}</Link>
            ) : (
              <span className="font-medium text-foreground">{authorName}</span>
            )}
            <span className="h-3 w-px bg-border" />
            <span>{article.publishedAt ? formatDate(article.publishedAt) : ""}</span>
            <span className="h-3 w-px bg-border" />
            <span>{displayed.readingTimeMin} min read</span>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <LikeButton articleId={article.id} initialLiked={liked} initialCount={article._count.likes} />
            <BookmarkButton articleId={article.id} initialBookmarked={bookmarked} />
            <a href="#comments" className="inline-flex h-9 items-center rounded-[var(--radius)] border border-input px-3 text-sm text-muted-foreground hover:text-foreground">
              {comments.filter((c) => !c.isDeleted).length} comments
            </a>
            {!viewerId && <p className="text-xs text-muted-foreground">Sign in to like, save, or comment.</p>}
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-3xl">
          {displayed.excerpt && <p className="mb-8 font-serif text-[1.6rem] leading-[1.55] tracking-[-0.01em] text-foreground/85">{displayed.excerpt}</p>}
          <RichContent doc={displayed.content} />
          {!displayed.content && "contentText" in displayed && displayed.contentText && <p className="prose-article">{displayed.contentText}</p>}
        </div>

        <div className="mx-auto mt-12 max-w-3xl border-t border-border/70 pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <ShareActions title={displayed.title} url={activeTranslation ? `${url}?translation=${displayedLanguage}` : url} />
            {viewerId && viewerId !== article.authorId && <ReportDialog targetType="ARTICLE" articleId={article.id} triggerLabel="Report article" />}
          </div>
        </div>

        {article.tags.length > 0 && (
          <div className="mx-auto mt-8 flex max-w-3xl flex-wrap gap-2">
            {article.tags.map((t) => (
              <Badge key={t.tagId} variant="outline">#{t.tag.name}</Badge>
            ))}
          </div>
        )}

        <CommentSection
          articleId={article.id}
          comments={comments.map((c) => ({
            id: c.id,
            body: c.body,
            createdAt: c.createdAt.toISOString(),
            parentId: c.parentId,
            isDeleted: c.isDeleted,
            isHidden: c.isHidden,
            user: { id: c.user.id, name: c.user.name, username: c.user.profile?.username ?? null },
          }))}
          currentUserId={viewerId}
          canModerateAny={viewerCanModerate}
          signedIn={!!viewerId}
        />

        {related.length > 0 && (
          <section className="mx-auto mt-16 max-w-5xl border-t border-border/80 pt-10">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Keep reading</p>
                <h2 className="mt-3 font-serif text-3xl font-semibold tracking-[-0.02em]">Related articles</h2>
              </div>
            </div>
            <div className="grid gap-x-10 gap-y-10 md:grid-cols-3">
              {related.map((item) => (
                <Link key={item.id} href={`/article/${item.slug}`} className="group border-t border-foreground/15 pt-5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{item.category?.name || "Article"}</p>
                  <h3 className="mt-4 font-serif text-2xl font-semibold leading-[1.15] tracking-[-0.02em] group-hover:text-primary transition-colors">{item.title}</h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-7 text-muted-foreground">{item.subtitle || item.excerpt}</p>
                  <p className="mt-5 text-sm text-muted-foreground">{item.author.profile?.displayName || item.author.name}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
