"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { toggleFollow } from "@/server/actions/reader";

export function FollowButton({ targetUserId, initialFollowing, disabled }: { targetUserId: string; initialFollowing: boolean; disabled?: boolean }) {
  const t = useTranslations("browse");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  if (disabled) return null;
  return (
    <Button
      type="button"
      variant={initialFollowing ? "outline" : "default"}
      size="sm"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          const res = await toggleFollow(targetUserId);
          if (!res.ok) { toast.error(res.error); return; }
          toast.success(res.message);
          router.refresh();
        });
      }}
    >
      {initialFollowing ? t("following") : t("follow")}
    </Button>
  );
}
