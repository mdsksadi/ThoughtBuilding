"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { updateProfile } from "@/server/actions/profile";

type Props = {
  initial: {
    name: string;
    email: string;
    username: string;
    displayName: string;
    penName: string;
    bio: string;
    profession: string;
    country: string;
    websiteUrl: string;
    twitterUrl: string;
    linkedinUrl: string;
    githubUrl: string;
    image: string;
    coverImage: string;
    isPublic: boolean;
    showEmail: boolean;
  };
};

export function ProfileForm({ initial }: Props) {
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState(initial);

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        fd.set("isPublic", form.isPublic ? "true" : "false");
        fd.set("showEmail", form.showEmail ? "true" : "false");
        startTransition(async () => {
          const res = await updateProfile(fd);
          if (!res.ok) { toast.error(res.error); return; }
          toast.success(res.message || "Profile updated.");
        });
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-3xl">Profile settings</CardTitle>
          <CardDescription>Manage your public author identity and social links.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input id="username" name="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
            <p className="text-xs text-muted-foreground">Lowercase letters, numbers, underscores.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="displayName">Display name</Label>
            <Input id="displayName" name="displayName" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="penName">Pen name</Label>
            <Input id="penName" name="penName" value={form.penName} onChange={(e) => setForm({ ...form, penName: e.target.value })} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea id="bio" name="bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="min-h-[120px]" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profession">Profession</Label>
            <Input id="profession" name="profession" value={form.profession} onChange={(e) => setForm({ ...form, profession: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Input id="country" name="country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={form.email} disabled />
            <p className="text-xs text-muted-foreground">Email changes are not enabled in this local version.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="websiteUrl">Website</Label>
            <Input id="websiteUrl" name="websiteUrl" value={form.websiteUrl} onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })} placeholder="https://..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="twitterUrl">X / Twitter</Label>
            <Input id="twitterUrl" name="twitterUrl" value={form.twitterUrl} onChange={(e) => setForm({ ...form, twitterUrl: e.target.value })} placeholder="https://x.com/..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="linkedinUrl">LinkedIn</Label>
            <Input id="linkedinUrl" name="linkedinUrl" value={form.linkedinUrl} onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} placeholder="https://linkedin.com/in/..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="githubUrl">GitHub</Label>
            <Input id="githubUrl" name="githubUrl" value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} placeholder="https://github.com/..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="image">Avatar URL (optional)</Label>
            <Input id="image" name="image" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="/uploads/avatars/..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="avatarFile">Upload avatar</Label>
            <Input id="avatarFile" name="avatarFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="coverImage">Cover image URL (optional)</Label>
            <Input id="coverImage" name="coverImage" value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} placeholder="/uploads/covers/..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="coverFile">Upload cover image</Label>
            <Input id="coverFile" name="coverFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif" />
          </div>
          <label className="flex items-center gap-2 text-sm md:col-span-2">
            <input type="checkbox" checked={form.isPublic} onChange={(e) => setForm({ ...form, isPublic: e.target.checked })} />
            Public profile (visible on author page)
          </label>
          <label className="flex items-center gap-2 text-sm md:col-span-2">
            <input type="checkbox" checked={form.showEmail} onChange={(e) => setForm({ ...form, showEmail: e.target.checked })} />
            Show email on public profile (not recommended)
          </label>
          <div className="md:col-span-2 flex items-center gap-3">
            <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save profile"}</Button>
            <p className="text-xs text-muted-foreground">Uploaded images are stored locally in <code>public/uploads</code> during development.</p>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
