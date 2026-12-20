"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteTag } from "@/server/actions/admin";

export function DeleteTagButton({ tagId }: { tagId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button size="sm" variant="ghost" disabled={pending} onClick={() => startTransition(async () => {
      if (!confirm("Delete this tag?")) return;
      const res = await deleteTag(tagId);
      if (!res.ok) toast.error(res.error); else toast.success(res.message);
    })}>Delete</Button>
  );
}
