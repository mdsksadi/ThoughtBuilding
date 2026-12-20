import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Writing Challenges",
  description: "Writing challenges and editorial themes on ThoughtBuilding.",
};

export default async function ChallengesPage() {
  const challenges = await prisma.writingChallenge.findMany({
    where: { isActive: true }, orderBy: { startDate: "desc" },
    include: { _count: { select: { submissions: true } } },
  }).catch(() => []);
  const now = new Date();
  return <main className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 sm:py-16">
    <div className="border-b border-border/80 pb-10"><p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">Writing Challenges</p><h1 className="mt-4 max-w-4xl font-serif text-5xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-6xl">Write with purpose. Be recognized.</h1><p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">Editorial themes and community challenges that help writers grow, get discovered, and celebrate great work.</p></div>
    <div className="grid gap-x-10 gap-y-0 md:grid-cols-2">
      {challenges.map((challenge, index) => {
        const status = now < challenge.startDate ? "Upcoming" : now <= challenge.endDate ? "Open" : "Closed";
        return <Link key={challenge.id} href={`/challenges/${challenge.slug}`} className="group border-t border-border/70 py-8"><div className="flex items-start justify-between gap-4"><p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{String(index + 1).padStart(2, "0")}</p><Badge variant={status === "Open" ? "default" : "muted"}>{status}</Badge></div><h2 className="mt-3 font-serif text-3xl font-semibold tracking-[-0.01em] group-hover:text-primary">{challenge.title}</h2><p className="mt-2 text-sm text-muted-foreground">{challenge.theme || "Community writing challenge"} · {formatDate(challenge.startDate)} – {formatDate(challenge.endDate)}</p><p className="mt-4 line-clamp-3 max-w-md text-[15px] leading-7 text-muted-foreground">{challenge.description || "Explore the theme and submit one of your published articles."}</p><p className="mt-4 text-xs text-muted-foreground">{challenge._count.submissions} submissions</p></Link>;
      })}
      {challenges.length === 0 && <p className="border-t border-border/70 py-10 text-muted-foreground">No open or upcoming challenges right now. Check back soon.</p>}
    </div>
  </main>;
}
