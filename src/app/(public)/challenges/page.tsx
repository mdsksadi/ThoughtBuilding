import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Writing Challenges",
  description: "Writing challenges and editorial themes on ThoughtBuilding.",
};

import { Badge } from "@/components/ui/badge";

export default function ChallengesPage() {
  const items = [
    { title: "Article of the Month", desc: "Celebrate standout writing from across the community." },
    { title: "Best Bengali Article", desc: "Highlight powerful storytelling and ideas written in বাংলা." },
    { title: "Best Technology Article", desc: "Recognize clear, useful, and original technology writing." },
    { title: "New Author of the Month", desc: "Spotlight emerging voices making a strong start." },
  ];
  return (
    <main className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="border-b border-border/80 pb-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">Writing Challenges</p>
        <h1 className="mt-4 max-w-4xl font-serif text-5xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-6xl">
          Write with purpose. Be recognized.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
          Editorial themes and community challenges that help writers grow, get discovered, and celebrate great work.
        </p>
      </div>
      <div className="grid gap-x-10 gap-y-0 md:grid-cols-2">
        {items.map((item, i) => (
          <div key={item.title} className="border-t border-border/70 py-8">
            <div className="flex items-start justify-between gap-4">
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">0{i + 1}</p>
              <Badge variant="muted">Coming soon</Badge>
            </div>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-[-0.01em]">{item.title}</h2>
            <p className="mt-4 max-w-md text-[15px] leading-7 text-muted-foreground">{item.desc}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
