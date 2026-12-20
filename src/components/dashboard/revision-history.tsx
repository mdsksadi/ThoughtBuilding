import { formatDate } from "@/lib/utils";

type Revision = {
  id: string;
  title: string;
  editorNote: string | null;
  createdAt: Date;
};

export function RevisionHistory({ revisions }: { revisions: Revision[] }) {
  return (
    <div className="space-y-3">
      {revisions.map((r) => (
        <div key={r.id} className="border-t border-border/70 pt-3 first:border-t-0 first:pt-0">
          <p className="text-sm font-medium">{r.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{r.editorNote || "Revision"} · {formatDate(r.createdAt)}</p>
        </div>
      ))}
      {revisions.length === 0 && <p className="text-sm text-muted-foreground">No revisions yet.</p>}
    </div>
  );
}
