import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/monetization/revenue";
import { getMonetizationProvider } from "@/lib/monetization/provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function EarningsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/dashboard/earnings");
  const account = await prisma.monetizationAccount.findUnique({
    where: { userId: session.user.id },
    include: { transactions: { orderBy: { createdAt: "desc" }, take: 100 } },
  });
  const provider = getMonetizationProvider();
  const transactions = account?.transactions || [];
  const available = transactions.filter((item) => item.status === "AVAILABLE").reduce((sum, item) => sum + item.amountCents, 0);
  const pending = transactions.filter((item) => item.status === "PENDING").reduce((sum, item) => sum + item.amountCents, 0);
  const paid = transactions.filter((item) => item.status === "PAID").reduce((sum, item) => sum + item.amountCents, 0);
  const currency = account?.currency || "USD";

  return <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
    <header className="mb-8"><p className="text-sm font-medium text-primary">Dashboard</p><h1 className="mt-2 font-serif text-4xl font-semibold">Earnings</h1><p className="mt-3 text-muted-foreground">A preview of the future author earnings ledger. No payments or payouts are currently enabled.</p></header>
    <div className="mb-6 grid gap-4 sm:grid-cols-3">
      {[["Available ledger balance", available], ["Pending ledger balance", pending], ["Processed ledger amount", paid]].map(([label, amount]) => <Card key={label}><CardContent className="p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-3xl font-semibold">{formatMoney(Number(amount), currency)}</p></CardContent></Card>)}
    </div>
    <Card className="mb-6"><CardHeader><CardTitle>Payment status</CardTitle><CardDescription>Provider integrations are intentionally inactive in this release.</CardDescription></CardHeader><CardContent className="flex flex-wrap items-center gap-3"><Badge variant="outline">Account: {account?.status.replace(/_/g, " ") || "NOT SET UP"}</Badge><Badge variant="muted">Provider: {provider.name} (disabled)</Badge><p className="text-sm text-muted-foreground">No bank details are collected or stored. Contact platform administrators when monetization is formally enabled.</p></CardContent></Card>
    <Card><CardHeader><CardTitle>Transaction history</CardTitle><CardDescription>Latest {transactions.length} ledger records</CardDescription></CardHeader><CardContent className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-muted-foreground"><th className="py-2 pr-3">Date</th><th className="py-2 pr-3">Type</th><th className="py-2 pr-3">Description</th><th className="py-2 pr-3">Status</th><th className="py-2 text-right">Amount</th></tr></thead><tbody>
      {transactions.map((transaction) => <tr key={transaction.id} className="border-t border-border/70"><td className="whitespace-nowrap py-3 pr-3 text-muted-foreground">{new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(transaction.createdAt)}</td><td className="py-3 pr-3">{transaction.type.replace(/_/g, " ")}</td><td className="py-3 pr-3 text-muted-foreground">{transaction.description || "—"}</td><td className="py-3 pr-3"><Badge variant="outline">{transaction.status}</Badge></td><td className="py-3 text-right font-medium">{formatMoney(transaction.amountCents, transaction.currency)}</td></tr>)}
    </tbody></table>{transactions.length === 0 && <p className="py-8 text-sm text-muted-foreground">No earnings have been recorded. These totals remain empty until an administrator records ledger transactions.</p>}</CardContent></Card>
  </main>;
}
