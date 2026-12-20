"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadCoverImage } from "@/server/actions/uploads";

export function CoverUploadForm() {
  const [pending, startTransition] = useTransition();
  const [path, setPath] = useState<string>("");

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(async () => {
          const res = await uploadCoverImage(fd);
          if (!res.ok) { toast.error(res.error); return; }
          setPath(res.data?.path || "");
          toast.success("Cover image uploaded.");
          (e.target as HTMLFormElement).reset();
        });
      }}
    >
      <Input name="file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" required />
      <div className="flex items-center gap-3">
        <Button type="submit" variant="outline" disabled={pending}>{pending ? "Uploading..." : "Upload cover image"}</Button>
        {path && <span className="text-xs text-muted-foreground">Saved: <code>{path}</code></span>}
      </div>
      <p className="text-xs text-muted-foreground">Uploads to local <code>public/uploads/covers</code>. Copy the path into the article cover field.</p>
    </form>
  );
}
