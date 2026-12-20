import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "ThoughtBuilding is a global multilingual writing community for thoughtful publishing.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="border-b border-border/80 pb-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">About</p>
        <h1 className="mt-4 max-w-4xl font-serif text-5xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-6xl">
          A publishing platform built for ideas that last.
        </h1>
        <p className="mt-7 max-w-3xl text-xl leading-9 text-muted-foreground">
          ThoughtBuilding is a global multilingual writing community designed for thoughtful publishing. It brings together
          writers and readers across languages and cultures, with an editorial workflow that values quality, trust, and meaningful conversation.
        </p>
      </div>

      <div className="grid gap-x-12 gap-y-0 py-4 md:grid-cols-2">
        {[
          ["Editorial quality", "Submissions are reviewed before publication to protect trust, clarity, and reader experience."],
          ["Multilingual by design", "English and Bengali are first-class citizens, with an architecture ready for more languages."],
          ["Community-first", "Authors and readers connect through comments, follows, bookmarks, and meaningful discussion."],
          ["Built to last", "The platform is designed for growth, moderation, and future monetization without losing its soul."],
        ].map(([title, body], i) => (
          <div key={title} className="border-t border-border/70 py-8">
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">0{i + 1}</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="mt-4 max-w-md text-[15px] leading-7 text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
