import { Card, CardContent } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <p className="text-sm font-medium text-primary">About</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Build thoughts. Share ideas.</h1>
      <p className="mt-5 text-lg leading-8 text-muted-foreground">
        ThoughtBuilding is a global multilingual writing community designed for thoughtful publishing. It brings together
        writers and readers across languages and cultures, with an editorial workflow that values quality, trust, and meaningful conversation.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {[
          ["Editorial quality", "Submissions are reviewed before publication to protect trust and reader experience."],
          ["Multilingual by design", "English and Bengali are first-class citizens, with room to grow globally."],
          ["Community-first", "Authors and readers connect through comments, follows, bookmarks, and discussions."],
          ["Built to last", "The platform is architected for growth, moderation, and future monetization."],
        ].map(([title, body]) => (
          <Card key={title}><CardContent className="p-6"><h2 className="font-semibold">{title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></CardContent></Card>
        ))}
      </div>
    </main>
  );
}
