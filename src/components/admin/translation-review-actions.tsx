"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { reviewArticleTranslation } from "@/server/actions/translations";

export function TranslationReviewActions({ translationId }: { translationId: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const decide = (decision: "PUBLISHED" | "CHANGES_REQUESTED" | "REJECTED") => startTransition(async () => {
    const result = await reviewArticleTranslation(translationId, decision);
    if (!result.ok) toast.error(result.error); else { toast.success(result.message); router.refresh(); }
  });
  return <div className="flex flex-wrap gap-2"><Button size="sm" disabled={pending} onClick={() => decide("PUBLISHED")}>Publish</Button><Button size="sm" variant="outline" disabled={pending} onClick={() => decide("CHANGES_REQUESTED")}>Request changes</Button><Button size="sm" variant="ghost" disabled={pending} onClick={() => decide("REJECTED")}>Reject</Button></div>;
}
