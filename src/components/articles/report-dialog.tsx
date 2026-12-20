"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { submitReport } from "@/server/actions/reports";

type Props =
  | { targetType: "ARTICLE"; articleId: string; triggerLabel?: string }
  | { targetType: "COMMENT"; commentId: string; triggerLabel?: string }
  | { targetType: "USER"; targetUserId: string; triggerLabel?: string };

export function ReportDialog(props: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("Spam or misleading");
  const [details, setDetails] = useState("");
  const [pending, startTransition] = useTransition();
  const label = props.triggerLabel || "Report";

  return (
    <div className="inline-block">
      <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-muted-foreground" onClick={() => setOpen((v) => !v)}>
        {label}
      </Button>
      {open && (
        <div className="mt-3 w-full max-w-md rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
          <p className="text-sm font-medium">Report {props.targetType.toLowerCase()}</p>
          <p className="mt-1 text-xs text-muted-foreground">Help moderators keep ThoughtBuilding safe and respectful.</p>
          <div className="mt-3 space-y-3">
            <select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={reason} onChange={(e) => setReason(e.target.value)}>
              <option>Spam or misleading</option>
              <option>Harassment or abuse</option>
              <option>Hate speech</option>
              <option>Plagiarism or copyright</option>
              <option>Inappropriate content</option>
              <option>Other</option>
            </select>
            <Textarea value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Optional details..." className="min-h-[80px]" />
            <div className="flex gap-2">
              <Button
                size="sm"
                disabled={pending}
                onClick={() => startTransition(async () => {
                  const payload = {
                    targetType: props.targetType,
                    reason,
                    details,
                    articleId: props.targetType === "ARTICLE" ? props.articleId : "",
                    commentId: props.targetType === "COMMENT" ? props.commentId : "",
                    targetUserId: props.targetType === "USER" ? props.targetUserId : "",
                  };
                  const res = await submitReport(payload);
                  if (!res.ok) { toast.error(res.error); return; }
                  toast.success(res.message);
                  setDetails("");
                  setOpen(false);
                })}
              >
                {pending ? "Submitting..." : "Submit report"}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
