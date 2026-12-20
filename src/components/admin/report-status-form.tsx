"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { updateReportStatus } from "@/server/actions/admin";

export function ReportStatusForm({ reportId }: { reportId: string }) {
  const [pending, startTransition] = useTransition();
  const run = (status: string) => startTransition(async () => {
    const res = await updateReportStatus(reportId, status);
    if (!res.ok) toast.error(res.error); else toast.success(res.message);
  });
  return (
    <div className="flex flex-wrap gap-2">
      {["OPEN","UNDER_REVIEW","RESOLVED","DISMISSED"].map((s) => (
        <Button key={s} size="sm" variant="outline" disabled={pending} onClick={() => run(s)}>{s.replace(/_/g," ")}</Button>
      ))}
    </div>
  );
}
