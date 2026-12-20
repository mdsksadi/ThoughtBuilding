"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toggleLike } from "@/server/actions/reader";

export function LikeButton({ articleId, initialLiked, initialCount }: { articleId: string; initialLiked: boolean; initialCount: number }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <Button
      type="button"
      variant={initialLiked ? "default" : "outline"}
      size="sm"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          const res = await toggleLike(articleId);
          if (!res.ok) { toast.error(res.error); return; }
          router.refresh();
        });
      }}
    >
      <Heart className={`h-4 w-4 ${initialLiked ? "fill-current" : ""}`} />
      {initialCount}
    </Button>
  );
}
