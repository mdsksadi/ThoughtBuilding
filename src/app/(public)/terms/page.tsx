import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms for publishing, reading, and participating in the ThoughtBuilding community.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 prose-article">
      <h1>Terms of Service</h1>
      <p>By using ThoughtBuilding, you agree to use the platform responsibly and respect other community members.</p>
      <h2>Content and conduct</h2>
      <p>Do not publish unlawful, abusive, or plagiarized content. Moderators may review, reject, or remove content that violates platform rules.</p>
      <h2>Editorial review</h2>
      <p>Articles may require editorial approval before publication. Approval decisions and feedback may be recorded for transparency.</p>
      <h2>Local development note</h2>
      <p>This repository is a development build. Replace this page with reviewed legal terms before public deployment.</p>
    </main>
  );
}
