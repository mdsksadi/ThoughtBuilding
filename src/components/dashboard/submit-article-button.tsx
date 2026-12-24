"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { submitArticleForReview } from "@/server/actions/articles";

export function SubmitArticleButton({ articleId, disabled }: { articleId: string; disabled?: boolean }) {
  const t = useTranslations("dashboardPage");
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
          toast.success(t("submittedSuccess"));
          router.refresh();
        })
      }
    >
      {pending ? t("submitting") : t("submit")}
    </Button>
  );
}
