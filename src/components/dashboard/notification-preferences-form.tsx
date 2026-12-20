"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { updateNotificationPreferences } from "@/server/actions/preferences";

export type NotificationPrefs = {
  editorialEmails: boolean;
  commentNotifications: boolean;
  followerNotifications: boolean;
  systemNotifications: boolean;
};

export function NotificationPreferencesForm({ initial }: { initial: NotificationPrefs }) {
  const [pending, startTransition] = useTransition();
  return (
    <form
      className="space-y-3"
      action={(formData) => {
        startTransition(async () => {
          const res = await updateNotificationPreferences(formData);
          if (!res.ok) toast.error(res.error);
          else toast.success(res.message);
        });
      }}
    >
      {[
        ["editorialEmails", "Editorial updates", "Approvals, rejections, review requests, and review queue notices."],
        ["commentNotifications", "Comments & replies", "When someone comments on your article or replies to you."],
        ["followerNotifications", "Followers & likes", "When someone follows you or likes your article."],
        ["systemNotifications", "System announcements", "Platform announcements and challenge updates."],
      ].map(([name, label, desc]) => (
        <label key={name} className="flex items-start gap-3 rounded-[var(--radius)] border border-border/70 p-3">
          <input type="checkbox" name={name} defaultChecked={(initial as any)[name]} className="mt-1" />
          <span>
            <span className="block text-sm font-medium">{label}</span>
            <span className="block text-xs text-muted-foreground">{desc}</span>
          </span>
        </label>
      ))}
      <Button type="submit" size="sm" disabled={pending}>{pending ? "Saving..." : "Save preferences"}</Button>
      <p className="text-xs text-muted-foreground">Preferences control in-app notification creation now; email delivery can use the same settings later.</p>
    </form>
  );
}
