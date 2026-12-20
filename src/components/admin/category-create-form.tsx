"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCategory } from "@/server/actions/admin";

export function CategoryCreateForm() {
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({ name: "", slug: "", description: "", sortOrder: "0", isActive: true });
  return (
    <form className="grid gap-3 md:grid-cols-2" onSubmit={(e) => {
      e.preventDefault();
      startTransition(async () => {
        const res = await createCategory({ ...form, sortOrder: Number(form.sortOrder || 0) });
        if (!res.ok) { toast.error(res.error); return; }
        toast.success(res.message);
        setForm({ name: "", slug: "", description: "", sortOrder: "0", isActive: true });
      });
    }}>
      <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} required /></div>
      <div className="space-y-2"><Label>Slug (optional)</Label><Input value={form.slug} onChange={(e)=>setForm({...form,slug:e.target.value})} placeholder="auto-from-name" /></div>
      <div className="space-y-2 md:col-span-2"><Label>Description</Label><Input value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} /></div>
      <div className="space-y-2"><Label>Sort order</Label><Input type="number" value={form.sortOrder} onChange={(e)=>setForm({...form,sortOrder:e.target.value})} /></div>
      <label className="flex items-center gap-2 pt-8 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e)=>setForm({...form,isActive:e.target.checked})} /> Active</label>
      <div className="md:col-span-2"><Button type="submit" disabled={pending}>{pending ? "Creating..." : "Create category"}</Button></div>
    </form>
  );
}
