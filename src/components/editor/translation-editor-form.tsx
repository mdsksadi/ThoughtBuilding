"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { saveArticleTranslation, submitArticleTranslation } from "@/server/actions/translations";

type Language = "EN" | "BN";
type Translation = { title: string; subtitle: string; excerpt: string; content: unknown; status: string };
const emptyDoc = { type: "doc", content: [{ type: "paragraph" }] };

export function TranslationEditorForm({ articleId, language, initial }: { articleId: string; language: Language; initial: Translation }) {
  const [values, setValues] = useState(initial);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const languageLabel = language === "BN" ? "বাংলা" : "English";
  const payload = () => JSON.parse(JSON.stringify({ ...values, language }));
  const save = () => startTransition(async () => {
    const result = await saveArticleTranslation(articleId, payload());
    if (!result.ok) toast.error(result.error); else { toast.success(result.message); setValues({ ...values, status: "DRAFT" }); router.refresh(); }
  });
  const submit = () => startTransition(async () => {
    const saved = await saveArticleTranslation(articleId, payload());
    if (!saved.ok) { toast.error(saved.error); return; }
    const result = await submitArticleTranslation(articleId, language);
    if (!result.ok) { toast.error(result.error); return; }
    toast.success(result.message);
    router.push("/dashboard");
    router.refresh();
  });
  return <div className="space-y-5">
    <div className="space-y-2"><Label htmlFor="translation-title">Title ({languageLabel})</Label><Input id="translation-title" value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} /></div>
    <div className="space-y-2"><Label htmlFor="translation-subtitle">Subtitle</Label><Input id="translation-subtitle" value={values.subtitle} onChange={(e) => setValues({ ...values, subtitle: e.target.value })} /></div>
    <div className="space-y-2"><Label>Translated content</Label><RichTextEditor value={values.content || emptyDoc} onChange={(content) => setValues({ ...values, content })} placeholder={`Write the ${languageLabel} translation...`} /></div>
    <div className="space-y-2"><Label htmlFor="translation-excerpt">Excerpt</Label><Textarea id="translation-excerpt" value={values.excerpt} onChange={(e) => setValues({ ...values, excerpt: e.target.value })} /></div>
    <p className="text-xs text-muted-foreground">Status: {values.status.replace(/_/g, " ")}. Submitted translations require editorial approval before appearing publicly.</p>
    <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={pending} onClick={save}>{pending ? "Saving..." : "Save translation draft"}</Button><Button type="button" disabled={pending || values.status === "SUBMITTED"} onClick={submit}>Submit for review</Button></div>
  </div>;
}
