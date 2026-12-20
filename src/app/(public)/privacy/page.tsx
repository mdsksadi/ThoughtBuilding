import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Learn what account and community data ThoughtBuilding stores and how it is used.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 prose-article">
      <h1>Privacy Policy</h1>
      <p>ThoughtBuilding respects user privacy. This local-development version stores account and content data in your local PostgreSQL database.</p>
      <h2>What we store</h2>
      <p>Account information (name, email, profile details), content you publish, and community interactions (comments, likes, bookmarks, follows) as needed to operate the platform.</p>
      <h2>Local development note</h2>
      <p>No production analytics, ad networks, or external payment processors are configured by default. Configure production services only when self-hosting publicly.</p>
      <h2>GDPR readiness</h2>
      <p>The platform is being designed with privacy controls in mind (account deletion, data minimization, public profile controls). Final legal text should be reviewed before public launch.</p>
    </main>
  );
}
