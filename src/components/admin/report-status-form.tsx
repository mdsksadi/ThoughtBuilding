"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { updateReportStatus } from "@/server/actions/admin";

export function ReportStatusForm({ reportId }: { reportId: string }) {
  const [pending, startTransition] = useTransition();
  const [resolution, setResolution] = useState("");
  const run = (status: string) => startTransition(async () => {
    const res = await updateReportStatus(reportId, status, resolution);
    if (!res.ok) toast.error(res.error); else toast.success(res.message);
  });
  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor={`report-resolution-${reportId}`}>Resolution note (optional)</Label>
        <Textarea id={`report-resolution-${reportId}`} value={resolution} maxLength={2000} onChange={(event) => setResolution(event.target.value)} placeholder="Add a short explanation for the reporter..." />
      </div>
      <div className="flex flex-wrap gap-2">
        {["UNDER_REVIEW","RESOLVED","DISMISSED"].map((s) => (
          <Button key={s} size="sm" variant="outline" disabled={pending} onClick={() => run(s)}>{s.replace(/_/g," ")}</Button>
        ))}
      </div>
    </div>
  );
}
