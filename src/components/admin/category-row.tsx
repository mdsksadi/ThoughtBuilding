"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteCategory, updateCategory } from "@/server/actions/admin";

type Category = { id: string; name: string; slug: string; description: string | null; sortOrder: number; isActive: boolean; articleCount: number };

export function CategoryRow({ category }: { category: Category }) {
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: category.name, slug: category.slug, description: category.description || "", sortOrder: String(category.sortOrder), isActive: category.isActive });

  if (editing) {
    return (
      <tr className="border-t border-border/70 align-top">
        <td className="py-3 pr-3"><Input value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} /></td>
        <td className="py-3 pr-3"><Input value={form.slug} onChange={(e)=>setForm({...form,slug:e.target.value})} /></td>
        <td className="py-3 pr-3"><Input value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} /></td>
        <td className="py-3 pr-3"><Input type="number" value={form.sortOrder} onChange={(e)=>setForm({...form,sortOrder:e.target.value})} className="w-24" /></td>
        <td className="py-3 pr-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e)=>setForm({...form,isActive:e.target.checked})} />Active</label></td>
        <td className="py-3">
          <div className="flex gap-2">
            <Button size="sm" disabled={pending} onClick={() => startTransition(async () => {
              const res = await updateCategory(category.id, { ...form, sortOrder: Number(form.sortOrder || 0) });
              if (!res.ok) { toast.error(res.error); return; }
              toast.success(res.message); setEditing(false);
            })}>Save</Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-t border-border/70">
      <td className="py-3 pr-3 font-medium">{category.name}</td>
      <td className="py-3 pr-3 text-muted-foreground">{category.slug}</td>
      <td className="py-3 pr-3 text-muted-foreground">{category.description || "-"}</td>
      <td className="py-3 pr-3">{category.sortOrder}</td>
      <td className="py-3 pr-3">{category.isActive ? "Yes" : "No"} <span className="text-muted-foreground">({category.articleCount})</span></td>
      <td className="py-3">
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}>Edit</Button>
          <Button size="sm" variant="ghost" disabled={pending} onClick={() => startTransition(async () => {
            if (!confirm("Delete this category?")) return;
            const res = await deleteCategory(category.id);
            if (!res.ok) { toast.error(res.error); return; }
            toast.success(res.message);
          })}>Delete</Button>
        </div>
      </td>
    </tr>
  );
}
