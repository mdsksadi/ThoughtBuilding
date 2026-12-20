"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteOwnDraft } from "@/server/actions/articles";

export function DeleteDraftButton({ articleId }: { articleId: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <Button
      size="sm"
      variant="ghost"
      disabled={pending}
      onClick={() => {
        if (!confirm("Delete this draft? This cannot be undone.")) return;
        startTransition(async () => {
          const res = await deleteOwnDraft(articleId);
          if (!res.ok) { toast.error(res.error); return; }
          toast.success(res.message || "Deleted.");
          router.refresh();
        });
      }}
    >
      {pending ? "Deleting..." : "Delete"}
    </Button>
  );
}
