export type ProviderOperationResult =
  | { available: true; provider: string; referenceId: string }
  | { available: false; provider: string; reason: string };

/** Provider boundary for future connected-account and payout implementations. */
export interface MonetizationProvider {
  readonly name: string;
  readonly enabled: boolean;
  createConnectedAccount(userId: string): Promise<ProviderOperationResult>;
  createPayout(input: { userId: string; amountCents: number; currency: string }): Promise<ProviderOperationResult>;
}

export class DisabledMonetizationProvider implements MonetizationProvider {
  readonly name = "none";
  readonly enabled = false;

  async createConnectedAccount(): Promise<ProviderOperationResult> {
    return { available: false, provider: this.name, reason: "Payments are not enabled." };
  }

  async createPayout(): Promise<ProviderOperationResult> {
    return { available: false, provider: this.name, reason: "Payouts are not enabled." };
  }
}

export function getMonetizationProvider(): MonetizationProvider {
  // Deliberately return the disabled adapter until a real provider is explicitly designed and configured.
  return new DisabledMonetizationProvider();
}
