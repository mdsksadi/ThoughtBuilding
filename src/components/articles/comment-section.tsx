"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createComment, deleteComment } from "@/server/actions/comments";
import { setCommentHidden } from "@/server/actions/reports";
import { ReportDialog } from "@/components/articles/report-dialog";

export type CommentItem = {
  id: string;
  body: string;
  createdAt: string;
  parentId: string | null;
  isDeleted: boolean;
  isHidden: boolean;
  user: { id: string; name: string | null; username: string | null };
};

function CommentForm({
  articleId,
  parentId,
  onDone,
  placeholder,
  autoFocus,
}: {
  articleId: string;
  parentId?: string;
  onDone?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  const [body, setBody] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const res = await createComment({ articleId, parentId: parentId || "", body });
          if (!res.ok) { toast.error(res.error); return; }
          setBody("");
          toast.success(res.message);
          onDone?.();
          router.refresh();
        });
      }}
    >
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={placeholder || "Share your thoughts..."}
        className="min-h-[96px]"
        autoFocus={autoFocus}
      />
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" disabled={pending || body.trim().length < 2}>{pending ? "Posting..." : parentId ? "Reply" : "Post comment"}</Button>
        {parentId && onDone && <Button type="button" variant="ghost" size="sm" onClick={onDone}>Cancel</Button>}
      </div>
    </form>
  );
}

export function CommentSection({
  articleId,
  comments,
  currentUserId,
  canModerateAny,
  signedIn,
}: {
  articleId: string;
  comments: CommentItem[];
  currentUserId?: string;
  canModerateAny: boolean;
  signedIn: boolean;
}) {
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const roots = comments.filter((c) => !c.parentId);
  const repliesByParent = new Map<string, CommentItem[]>();
  for (const c of comments) {
    if (!c.parentId) continue;
    const arr = repliesByParent.get(c.parentId) || [];
    arr.push(c);
    repliesByParent.set(c.parentId, arr);
  }

  const renderComment = (c: CommentItem, depth = 0) => {
    const replies = repliesByParent.get(c.id) || [];
    const canDelete = !c.isDeleted && (canModerateAny || currentUserId === c.user.id);
    const canHide = canModerateAny && !c.isDeleted;
    return (
      <div key={c.id} className={depth > 0 ? "ml-6 border-l border-border/60 pl-4 sm:ml-10" : ""}>
        <div className="py-4">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium text-foreground">{c.user.name || "User"}</span>
            {c.user.username && <span className="text-muted-foreground">@{c.user.username}</span>}
            <span className="text-muted-foreground">·</span>
            <span className="text-muted-foreground">{new Date(c.createdAt).toLocaleString()}</span>
            {c.isHidden && <span className="rounded bg-muted px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Hidden</span>}
          </div>
          <p className={`mt-2 whitespace-pre-wrap text-[15px] leading-7 ${c.isDeleted ? "italic text-muted-foreground" : "text-foreground/90"}`}>{c.body}</p>
          {!c.isDeleted && (
            <div className="mt-3 flex flex-wrap items-center gap-1">
              {signedIn && depth < 2 && (
                <Button variant="ghost" size="sm" className="h-8 px-2 text-muted-foreground" onClick={() => setReplyTo(replyTo === c.id ? null : c.id)}>
                  Reply
                </Button>
              )}
              {signedIn && currentUserId !== c.user.id && <ReportDialog targetType="COMMENT" commentId={c.id} />}
              {canHide && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-muted-foreground"
                  disabled={pending}
                  onClick={() => startTransition(async () => {
                    const res = await setCommentHidden(c.id, !c.isHidden);
                    if (!res.ok) { toast.error(res.error); return; }
                    toast.success(res.message);
                    router.refresh();
                  })}
                >
                  {c.isHidden ? "Unhide" : "Hide"}
                </Button>
              )}
              {canDelete && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-muted-foreground hover:text-destructive"
                  disabled={pending}
                  onClick={() => startTransition(async () => {
                    const res = await deleteComment(c.id);
                    if (!res.ok) { toast.error(res.error); return; }
                    toast.success(res.message);
                    router.refresh();
                  })}
                >
                  Delete
                </Button>
              )}
            </div>
          )}
          {replyTo === c.id && (
            <div className="mt-4">
              <CommentForm articleId={articleId} parentId={c.id} onDone={() => setReplyTo(null)} placeholder="Write a reply..." autoFocus />
            </div>
          )}
        </div>
        {replies.map((r) => renderComment(r, depth + 1))}
      </div>
    );
  };

  return (
    <section id="comments" className="mx-auto mt-16 max-w-3xl border-t border-border/80 pt-10">
      <div className="mb-6">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Discussion</p>
        <h2 className="mt-3 font-serif text-3xl font-semibold tracking-[-0.02em]">Comments ({comments.filter((c) => !c.isDeleted).length})</h2>
        <p className="mt-2 text-sm text-muted-foreground">Be respectful. Thoughtful disagreement is welcome.</p>
      </div>

      {signedIn ? (
        <div className="mb-8 rounded-[var(--radius)] border border-border/70 bg-card/40 p-4">
          <CommentForm articleId={articleId} />
        </div>
      ) : (
        <p className="mb-8 border border-border/70 bg-muted/20 px-4 py-4 text-sm text-muted-foreground">
          Sign in to join the discussion.
        </p>
      )}

      <div className="divide-y divide-border/70">
        {roots.map((c) => renderComment(c))}
        {roots.length === 0 && <p className="py-6 text-sm text-muted-foreground">No comments yet. Be the first to share your thoughts.</p>}
      </div>
    </section>
  );
}
