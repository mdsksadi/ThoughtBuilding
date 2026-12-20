import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Information about essential session and language preference cookies used by ThoughtBuilding.",
};

export default function CookiesPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 prose-article">
      <h1>Cookie Policy</h1>
      <p>ThoughtBuilding uses essential cookies/local storage mechanisms for core functionality.</p>
      <h2>Essential cookies</h2>
      <ul>
        <li><strong>Session cookies</strong> (Auth.js) to keep you signed in.</li>
        <li><strong>NEXT_LOCALE</strong> cookie to remember your language preference.</li>
      </ul>
      <p>No third-party advertising cookies are enabled in the local development setup.</p>
    </main>
  );
}
