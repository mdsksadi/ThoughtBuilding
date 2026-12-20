"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { submitToChallenge } from "@/server/actions/challenges";

export function SubmitArticleForm({ challengeId, articles }: { challengeId: string; articles: Array<{ id: string; title: string; submitted: boolean }> }) {
  const [pending, startTransition] = useTransition();
  const available = articles.filter((article) => !article.submitted);
  if (!available.length) return <p className="text-sm text-muted-foreground">{articles.length ? "All your published articles are already submitted." : "Publish an article first to submit it."}</p>;
  return <form className="flex flex-col gap-3 sm:flex-row" action={(formData) => {
    const articleId = String(formData.get("articleId") || "");
    startTransition(async () => {
      const res = await submitToChallenge(challengeId, articleId);
      if (!res.ok) toast.error(res.error); else toast.success(res.message);
    });
  }}>
    <select name="articleId" className="h-10 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm">
      {available.map((article) => <option key={article.id} value={article.id}>{article.title}</option>)}
    </select>
    <Button type="submit" disabled={pending}>{pending ? "Submitting..." : "Submit article"}</Button>
  </form>;
}
