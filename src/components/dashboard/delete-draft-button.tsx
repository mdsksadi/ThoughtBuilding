"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { deleteOwnDraft } from "@/server/actions/articles";

export function DeleteDraftButton({ articleId }: { articleId: string }) {
  const t = useTranslations("dashboardPage");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <Button
      size="sm"
      variant="ghost"
      disabled={pending}
      onClick={() => {
        if (!confirm(t("confirmDelete"))) return;
        startTransition(async () => {
          const res = await deleteOwnDraft(articleId);
          if (!res.ok) { toast.error(res.error); return; }
          toast.success(t("deleted"));
          router.refresh();
        });
      }}
    >
      {pending ? t("deleting") : t("delete")}
    </Button>
  );
}
