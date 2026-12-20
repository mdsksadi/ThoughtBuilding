import { describe, expect, it } from "vitest";
import { calculateRevenueAllocation, formatMoney } from "@/lib/monetization/revenue";
import { getMonetizationProvider } from "@/lib/monetization/provider";

describe("monetization placeholders", () => {
  it("allocates integer cents deterministically", () => {
    expect(calculateRevenueAllocation(1001, 7000)).toEqual({
      grossCents: 1001,
      authorCents: 700,
      platformCents: 301,
    });
  });

  it("rejects invalid revenue and share values", () => {
    expect(() => calculateRevenueAllocation(-1, 5000)).toThrow(RangeError);
    expect(() => calculateRevenueAllocation(100, 10_001)).toThrow(RangeError);
    expect(() => calculateRevenueAllocation(10.5, 5000)).toThrow(RangeError);
  });

  it("formats money and keeps the provider disabled", async () => {
    expect(formatMoney(1250, "USD", "en-US")).toBe("$12.50");
    const provider = getMonetizationProvider();
    expect(provider.enabled).toBe(false);
    expect((await provider.createPayout({ userId: "user", amountCents: 100, currency: "USD" })).available).toBe(false);
  });
});
