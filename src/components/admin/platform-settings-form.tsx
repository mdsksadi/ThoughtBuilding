"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { savePlatformSettings } from "@/server/actions/platform-settings";

type Settings = { siteName: string; siteTagline: string; defaultLocale: "en" | "bn"; editorial: number; engagement: number; readership: number; consistency: number; community: number };
const weightFields: Array<[keyof Pick<Settings, "editorial" | "engagement" | "readership" | "consistency" | "community">, string]> = [
  ["editorial", "Editorial quality"], ["engagement", "Engagement"], ["readership", "Readership"], ["consistency", "Consistency"], ["community", "Community"],
];

export function PlatformSettingsForm({ initial }: { initial: Settings }) {
  const [values, setValues] = useState(initial);
  const [pending, startTransition] = useTransition();
  const weightTotal = weightFields.reduce((sum, [key]) => sum + Number(values[key] || 0), 0);
  return <form className="space-y-8" onSubmit={(event) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await savePlatformSettings({ ...values, ...Object.fromEntries(weightFields.map(([key]) => [key, Number(values[key])])) });
      if (!result.ok) toast.error(result.error); else toast.success(result.message);
    });
  }}>
    <section className="space-y-4"><div><h2 className="font-serif text-2xl font-semibold">Site identity</h2><p className="text-sm text-muted-foreground">General platform labels and default language.</p></div>
      <div className="space-y-2"><Label htmlFor="siteName">Site name</Label><Input id="siteName" value={values.siteName} onChange={(e) => setValues({ ...values, siteName: e.target.value })} /></div>
      <div className="space-y-2"><Label htmlFor="siteTagline">Tagline</Label><Input id="siteTagline" value={values.siteTagline} onChange={(e) => setValues({ ...values, siteTagline: e.target.value })} /></div>
      <div className="space-y-2"><Label htmlFor="defaultLocale">Default locale</Label><select id="defaultLocale" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={values.defaultLocale} onChange={(e) => setValues({ ...values, defaultLocale: e.target.value as "en" | "bn" })}><option value="en">English</option><option value="bn">বাংলা</option></select></div>
    </section>
    <section className="space-y-4 border-t border-border/70 pt-6"><div><h2 className="font-serif text-2xl font-semibold">Author ranking weights</h2><p className="text-sm text-muted-foreground">Weights are proportions and must sum to 1. Current total: {weightTotal.toFixed(3)}.</p></div>
      <div className="grid gap-4 sm:grid-cols-2">{weightFields.map(([key, label]) => <div key={key} className="space-y-2"><Label htmlFor={key}>{label}</Label><Input id={key} type="number" min="0" max="1" step="0.01" value={values[key]} onChange={(e) => setValues({ ...values, [key]: Number(e.target.value) })} /></div>)}</div>
    </section>
    <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save settings"}</Button>
  </form>;
}
