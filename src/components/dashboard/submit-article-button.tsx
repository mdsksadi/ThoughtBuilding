"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { submitArticleForReview } from "@/server/actions/articles";

export function SubmitArticleButton({ articleId, disabled }: { articleId: string; disabled?: boolean }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <Button
      size="sm"
      variant="secondary"
      disabled={disabled || pending}
      onClick={() =>
        startTransition(async () => {
          const res = await submitArticleForReview(articleId);
          if (!res.ok) { toast.error(res.error); return; }
          toast.success(res.message || "Submitted.");
          router.refresh();
        })
      }
    >
      {pending ? "Submitting..." : "Submit"}
    </Button>
  );
}
