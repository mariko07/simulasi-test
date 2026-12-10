export type PaymentCheckout = { orderId: string; amount: number; method: string; reference: string };
export type PaymentNotification = { reference: string; status: 'paid' | 'failed' | 'expired'; transactionId: string };

// A vendor adapter can be registered here after a provider has been selected.
export interface PaymentProvider {
  createCheckout(input: PaymentCheckout): Promise<{ redirectUrl?: string; providerReference: string }>;
  verifyNotification(payload: unknown, headers: Headers): Promise<PaymentNotification>;
}

let provider: PaymentProvider | undefined;
export function registerPaymentProvider(adapter: PaymentProvider) { provider = adapter; }
export function getPaymentProvider() { return provider; }
