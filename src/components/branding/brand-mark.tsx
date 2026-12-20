import { cn } from "@/lib/utils";

export function BrandMark({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn("flex items-center gap-3", className)} aria-label="ThoughtBuilding">
      <div className="relative grid h-9 w-9 place-items-center rounded-[4px] border border-foreground/15 bg-background">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-foreground">
          <path d="M5 6.5h9.5a3 3 0 1 1 0 6H5V6.5Z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M5 12.5h11a3 3 0 1 1 0 6H5v-6Z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M9 3.5v17" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="font-serif text-[1.35rem] font-semibold tracking-[-0.02em] text-foreground">
            ThoughtBuilding
          </div>
          <div className="mt-1 text-[9px] uppercase tracking-[0.28em] text-muted-foreground">
            Build Thoughts. Share Ideas.
          </div>
        </div>
      )}
    </div>
  );
}
