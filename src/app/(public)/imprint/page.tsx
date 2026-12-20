import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Legal notice",
  description: "Legal notice and operator information for ThoughtBuilding.",
};

export default function ImprintPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 prose-article">
      <h1>Legal / Imprint</h1>
      <p>This is a placeholder legal page for the ThoughtBuilding platform.</p>
      <p>Before public operation (especially from Germany/EU), add the required legal notice (Impressum), contact details, responsible person/entity, and reviewed privacy/terms documents.</p>
    </main>
  );
}
