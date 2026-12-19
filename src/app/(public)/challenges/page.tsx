import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ChallengesPage() {
  const items = [
    { title: "Article of the Month", desc: "Celebrate standout writing from across the community." },
    { title: "Best Bengali Article", desc: "Highlight powerful storytelling and ideas written in বাংলা." },
    { title: "Best Technology Article", desc: "Recognize clear, useful, and original technology writing." },
    { title: "New Author of the Month", desc: "Spotlight emerging voices making a strong start." },
  ];
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-sm font-medium text-primary">Writing Challenges</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Write, grow, and get recognized</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">Challenges and editorial themes will appear here. This page is a Phase 1 placeholder backed by future challenge models.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {items.map((i) => (
          <Card key={i.title}>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-xl">{i.title}</CardTitle>
                <Badge variant="muted">Coming soon</Badge>
              </div>
              <CardDescription>{i.desc}</CardDescription>
            </CardHeader>
            <CardContent><p className="text-sm text-muted-foreground">Submissions and winners will be managed from the admin dashboard.</p></CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
