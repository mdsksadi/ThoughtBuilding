"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createChallenge } from "@/server/actions/challenges";

export function ChallengeCreateForm() {
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({ title: "", slug: "", description: "", theme: "", startDate: "", endDate: "", isActive: true });
  return <form className="grid gap-4 md:grid-cols-2" onSubmit={(event) => {
    event.preventDefault();
    startTransition(async () => {
      const res = await createChallenge(form);
      if (!res.ok) { toast.error(res.error); return; }
      toast.success(res.message);
      setForm({ title: "", slug: "", description: "", theme: "", startDate: "", endDate: "", isActive: true });
    });
  }}>
    <div className="space-y-2"><Label htmlFor="challenge-title">Title</Label><Input id="challenge-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
    <div className="space-y-2"><Label htmlFor="challenge-slug">Slug (optional)</Label><Input id="challenge-slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="generated-from-title" /></div>
    <div className="space-y-2"><Label htmlFor="challenge-theme">Theme</Label><Input id="challenge-theme" value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })} /></div>
    <label className="flex items-center gap-2 pt-8 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active</label>
    <div className="space-y-2"><Label htmlFor="challenge-start">Starts</Label><Input id="challenge-start" type="datetime-local" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required /></div>
    <div className="space-y-2"><Label htmlFor="challenge-end">Ends</Label><Input id="challenge-end" type="datetime-local" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required /></div>
    <div className="space-y-2 md:col-span-2"><Label htmlFor="challenge-description">Description</Label><Textarea id="challenge-description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="min-h-24" /></div>
    <div className="md:col-span-2"><Button type="submit" disabled={pending}>{pending ? "Creating..." : "Create challenge"}</Button></div>
  </form>;
}
