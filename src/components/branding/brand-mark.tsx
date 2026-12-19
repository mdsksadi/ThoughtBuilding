import { cn } from "@/lib/utils";

export function BrandMark({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)} aria-label="ThoughtBuilding">
      <div className="relative grid h-9 w-9 place-items-center rounded-xl border bg-card shadow-sm">
        {/* Simple "thought blocks" mark */}
        <div className="grid grid-cols-2 gap-0.5">
          <span className="h-2.5 w-2.5 rounded-[3px] bg-primary/90" />
          <span className="h-2.5 w-2.5 rounded-[3px] bg-primary/40" />
          <span className="h-2.5 w-2.5 rounded-[3px] bg-primary/60" />
          <span className="h-2.5 w-2.5 rounded-[3px] bg-foreground/80" />
        </div>
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="font-serif text-[1.2rem] font-semibold tracking-tight text-foreground">ThoughtBuilding</div>
          <div className="mt-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Build Thoughts. Share Ideas.</div>
        </div>
      )}
    </div>
  );
}
