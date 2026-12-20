export type RevenueAllocation = {
  grossCents: number;
  platformCents: number;
  authorCents: number;
};

/** Calculate an allocation in integer cents. This helper does not create ledger entries or trigger payments. */
export function calculateRevenueAllocation(grossCents: number, authorShareBps: number): RevenueAllocation {
  if (!Number.isSafeInteger(grossCents) || grossCents < 0) throw new RangeError("Gross revenue must be a non-negative integer number of cents.");
  if (!Number.isInteger(authorShareBps) || authorShareBps < 0 || authorShareBps > 10_000) throw new RangeError("Author share must be between 0 and 10,000 basis points.");
  const authorCents = Math.floor((grossCents * authorShareBps) / 10_000);
  return { grossCents, authorCents, platformCents: grossCents - authorCents };
}

export function formatMoney(cents: number, currency = "USD", locale = "en-US") {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(cents / 100);
}
