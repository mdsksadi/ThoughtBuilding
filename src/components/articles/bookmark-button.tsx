"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toggleBookmark } from "@/server/actions/reader";

export function BookmarkButton({ articleId, initialBookmarked }: { articleId: string; initialBookmarked: boolean }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <Button
      type="button"
      variant={initialBookmarked ? "default" : "outline"}
      size="sm"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          const res = await toggleBookmark(articleId);
          if (!res.ok) { toast.error(res.error); return; }
          toast.success(res.message);
          router.refresh();
        });
      }}
    >
      <Bookmark className="h-4 w-4" />
      {initialBookmarked ? "Saved" : "Save"}
    </Button>
  );
}
