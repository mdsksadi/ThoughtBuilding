import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-[1100px] flex-col items-start justify-center px-4 py-16 sm:px-6">
      <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">404</p>
      <h1 className="mt-4 font-serif text-5xl font-semibold tracking-[-0.03em] sm:text-6xl">This page has wandered off.</h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
        The page you’re looking for doesn’t exist, may have moved, or was never published.
      </p>
      <div className="mt-8 flex gap-3">
        <Button asChild><Link href="/">Go home</Link></Button>
        <Button variant="outline" asChild><Link href="/explore">Explore articles</Link></Button>
      </div>
    </main>
  );
}
