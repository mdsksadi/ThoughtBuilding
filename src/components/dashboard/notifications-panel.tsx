"use client";

import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { markAllNotificationsRead, markNotificationRead } from "@/server/actions/reader";

type Item = {
  id: string;
  title: string;
  body: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: string;
};

export function NotificationsPanel({ items }: { items: Item[] }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          disabled={pending || items.every((i) => i.isRead)}
          onClick={() => startTransition(async () => {
            const res = await markAllNotificationsRead();
            if (!res.ok) toast.error(res.error);
          })}
        >
          Mark all read
        </Button>
      </div>
      <div className="space-y-0">
        {items.map((n) => (
          <div key={n.id} className={`border-t border-border/70 py-4 first:border-t-0 ${n.isRead ? "opacity-75" : ""}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium">{n.title}</p>
                {n.body && <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>}
                <p className="mt-2 text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleString()}</p>
                {n.link && <Link href={n.link} className="mt-2 inline-block text-sm text-primary hover:underline">Open</Link>}
              </div>
              {!n.isRead && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={pending}
                  onClick={() => startTransition(async () => {
                    const res = await markNotificationRead(n.id);
                    if (!res.ok) toast.error(res.error);
                  })}
                >
                  Mark read
                </Button>
              )}
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="py-6 text-sm text-muted-foreground">No notifications yet.</p>}
      </div>
    </div>
  );
}
