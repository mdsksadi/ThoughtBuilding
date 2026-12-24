import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Categories",
  description: "Explore ThoughtBuilding articles by topic.",
};

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const t = await getTranslations("browse");
  const categories = await prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }).catch(() => []);
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-10 border-b border-border/80 pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{t("categoriesEyebrow")}</p>
        <h1 className="mt-4 font-serif text-5xl font-semibold tracking-[-0.03em] sm:text-6xl">{t("categoriesTitle")}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">{t("categoriesDescription")}</p>
      </div>
      <div className="grid gap-x-10 gap-y-0 md:grid-cols-2">
        {categories.map((c, i) => (
          <Link key={c.id} href={`/category/${c.slug}`} className="group flex items-start justify-between gap-6 border-t border-border/70 py-7">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-[-0.01em] transition-colors group-hover:text-primary">{c.name}</h2>
              <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">{c.description}</p>
            </div>
            <ArrowUpRight className="mt-8 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
          </Link>
        ))}
      </div>
    </main>
  );
}
