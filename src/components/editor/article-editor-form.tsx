"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { RichContent } from "@/components/articles/rich-content";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { saveArticleDraft, submitArticleForReview } from "@/server/actions/articles";

type Category = { id: string; name: string };

export type ArticleFormInitial = {
  id?: string;
  title: string;
  subtitle: string;
  excerpt: string;
  categoryId: string;
  language: "EN" | "BN";
  tags: string;
  coverImage: string;
  seoTitle: string;
  seoDescription: string;
  content: any;
  status?: string;
};

const defaultDoc = { type: "doc", content: [{ type: "paragraph" }] };

export function ArticleEditorForm({
  categories,
  initial,
}: {
  categories: Category[];
  initial?: ArticleFormInitial;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [showPreview, setShowPreview] = useState(false);
  const [autosaveState, setAutosaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const lastSavedRef = useRef<string>("");
  const [form, setForm] = useState<ArticleFormInitial>(
    initial ?? {
      title: "",
      subtitle: "",
      excerpt: "",
      categoryId: "",
      language: "EN",
      tags: "",
      coverImage: "",
      seoTitle: "",
      seoDescription: "",
      content: defaultDoc,
    },
  );

  const payload = {
    title: form.title,
    subtitle: form.subtitle,
    excerpt: form.excerpt,
    categoryId: form.categoryId || "",
    language: form.language,
    tags: form.tags,
    coverImage: form.coverImage,
    content: form.content,
    seoTitle: form.seoTitle,
    seoDescription: form.seoDescription,
  };

  // Next.js Server Actions require serializable plain objects.
  // Tiptap JSON can include null-prototype nodes in some cases; normalize here.
  const safePayload = () => JSON.parse(JSON.stringify(payload)) as typeof payload;

  const doSave = async (mode: "manual" | "auto") => {
    const payloadToSave = safePayload();
    const serialized = JSON.stringify(payloadToSave);
    if (mode === "auto" && serialized === lastSavedRef.current) return;
    if (mode === "auto") setAutosaveState("saving");
    const res = await saveArticleDraft(payloadToSave, initial?.id);
    if (!res.ok) {
      if (mode === "auto") setAutosaveState("error");
      else toast.error(res.error);
      return false;
    }
    lastSavedRef.current = serialized;
    if (mode === "auto") setAutosaveState("saved");
    else toast.success(res.message || "Saved.");
    if (!initial?.id && res.data?.id) router.push(`/dashboard/articles/${res.data.id}/edit`);
    else if (mode === "manual") router.refresh();
    return true;
  };

  const onSave = () => {
    startTransition(async () => { await doSave("manual"); });
  };

  const onSubmitReview = () => {
    startTransition(async () => {
      const normalized = safePayload();
      const saveRes = await saveArticleDraft(normalized, initial?.id);
      if (!saveRes.ok) { toast.error(saveRes.error); return; }
      const id = initial?.id || saveRes.data?.id;
      if (!id) { toast.error("Missing article ID."); return; }
      const submitRes = await submitArticleForReview(id);
      if (!submitRes.ok) { toast.error(submitRes.error); return; }
      toast.success(submitRes.message || "Submitted for review.");
      router.push("/dashboard");
      router.refresh();
    });
  };

  useEffect(() => {
    if (!initial?.id) return;
    if (["PUBLISHED", "SUBMITTED", "UNDER_REVIEW"].includes(form.status || "")) return;
    const serialized = JSON.stringify(safePayload());
    if (!lastSavedRef.current) { lastSavedRef.current = serialized; return; }
    if (serialized === lastSavedRef.current) return;
    const t = setTimeout(() => {
      void (async () => { await doSave("auto"); })();
    }, 2000);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.title, form.subtitle, form.excerpt, form.categoryId, form.language, form.tags, form.coverImage, form.seoTitle, form.seoDescription, form.content, form.status, initial?.id]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-3xl">{initial?.id ? "Edit article" : "Create new article"}</CardTitle>
            <CardDescription>Write your draft, save it, then submit for editorial review.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="A clear, compelling title" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subtitle">Subtitle</Label>
              <Input id="subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="Optional subtitle" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <Label>Content</Label>
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowPreview((v) => !v)}>
                  {showPreview ? "Hide preview" : "Show preview"}
                </Button>
              </div>
              <RichTextEditor value={form.content} onChange={(content) => setForm({ ...form, content })} />
            </div>
            {showPreview && (
              <div className="rounded-[var(--radius)] border border-border bg-background p-5">
                <p className="mb-4 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Preview</p>
                <h2 className="font-serif text-4xl font-semibold tracking-[-0.02em]">{form.title || "Untitled draft"}</h2>
                {form.subtitle && <p className="mt-3 text-lg text-muted-foreground">{form.subtitle}</p>}
                <div className="mt-6">
                  <RichContent doc={form.content} />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>SEO (optional)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="seoTitle">SEO title</Label>
              <Input id="seoTitle" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="seoDescription">SEO description</Label>
              <Textarea id="seoDescription" value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Publishing details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="language">Language</Label>
              <select id="language" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value as "EN" | "BN" })}>
                <option value="EN">English</option>
                <option value="BN">বাংলা (Bengali)</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <select id="category" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <Input id="tags" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="technology, writing, ai" />
              <p className="text-xs text-muted-foreground">Comma-separated. Up to 10 tags.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="coverImage">Cover image URL / local path</Label>
              <Input id="coverImage" value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} placeholder="/uploads/covers/cover.jpg or https://..." />
              <p className="text-xs text-muted-foreground">Upload a file in Profile settings or paste a local `/uploads/...` path / URL.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="excerpt">Excerpt</Label>
              <Textarea id="excerpt" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} placeholder="Short summary for cards and SEO" />
            </div>
            {form.status && <p className="text-xs text-muted-foreground">Current status: <span className="font-medium text-foreground">{form.status}</span></p>}
            {initial?.id && !["PUBLISHED","SUBMITTED","UNDER_REVIEW"].includes(form.status || "") && (
              <p className="text-xs text-muted-foreground">
                Autosave: {autosaveState === "saving" ? "saving..." : autosaveState === "saved" ? "saved" : autosaveState === "error" ? "error (use Save draft)" : "on"}
              </p>
            )}
            <div className="flex flex-col gap-2 pt-2">
              <Button type="button" onClick={onSave} disabled={pending}>{pending ? "Saving..." : "Save draft"}</Button>
              <Button type="button" variant="outline" onClick={onSubmitReview} disabled={pending || form.status === "PUBLISHED" || form.status === "SUBMITTED" || form.status === "UNDER_REVIEW"}>
                Submit for review
              </Button>
              {form.status && ["SUBMITTED", "UNDER_REVIEW"].includes(form.status) && (
                <p className="text-xs text-muted-foreground">This article is already in review.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
