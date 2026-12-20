"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createReadingList, deleteReadingList, removeFromReadingList } from "@/server/actions/reader";

type Props = {
  lists: Array<{
    id: string;
    name: string;
    description: string | null;
    items: Array<{ article: { id: string; title: string; slug: string } }>;
  }>;
};

export function ReadingListsManager({ lists }: Props) {
  const [name, setName] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-6">
      <form
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => {
            const res = await createReadingList({ name, isPrivate: true });
            if (!res.ok) { toast.error(res.error); return; }
            setName("");
            toast.success(res.message);
          });
        }}
      >
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="New reading list name" className="max-w-sm" />
        <Button type="submit" disabled={pending || name.trim().length < 2}>Create list</Button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {lists.map((list) => (
          <div key={list.id} className="rounded-[var(--radius)] border border-border p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-2xl font-semibold tracking-[-0.01em]">{list.name}</h3>
                {list.description && <p className="mt-2 text-sm text-muted-foreground">{list.description}</p>}
                <p className="mt-2 text-xs text-muted-foreground">{list.items.length} item(s)</p>
              </div>
              <Button variant="ghost" size="sm" disabled={pending} onClick={() => startTransition(async () => {
                const res = await deleteReadingList(list.id);
                if (!res.ok) toast.error(res.error); else toast.success(res.message);
              })}>Delete</Button>
            </div>
            <div className="mt-4 space-y-2">
              {list.items.map((item) => (
                <div key={item.article.id} className="flex items-center justify-between gap-3 border-t border-border/60 pt-2 text-sm">
                  <Link href={`/article/${item.article.slug}`} className="hover:text-primary">{item.article.title}</Link>
                  <Button variant="ghost" size="sm" disabled={pending} onClick={() => startTransition(async () => {
                    const res = await removeFromReadingList(list.id, item.article.id);
                    if (!res.ok) toast.error(res.error);
                  })}>Remove</Button>
                </div>
              ))}
              {list.items.length === 0 && <p className="border-t border-border/60 pt-3 text-sm text-muted-foreground">No articles yet.</p>}
            </div>
          </div>
        ))}
        {lists.length === 0 && <p className="text-sm text-muted-foreground">No reading lists yet. Create one to organize saved articles.</p>}
      </div>
    </div>
  );
}
