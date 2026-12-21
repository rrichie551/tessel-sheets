import type { StripeClient } from './env';
import { hmacSha256Hex, safeEqual } from './crypto';

/** Minimal Stripe REST client (fetch + form encoding) so the Worker needs no SDK. */
export function stripeClient(secretKey: string, webhookSecret: string, nowSec: () => number): StripeClient {
  async function call(path: string, params: Record<string, string>) {
    const res = await fetch(`https://api.stripe.com/v1/${path}`, {
      method: 'POST',
      headers: { authorization: `Bearer ${secretKey}`, 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(params).toString(),
    });
    const data: any = await res.json();
    if (!res.ok) throw new Error(`Stripe ${path} failed: ${data?.error?.message ?? res.status}`);
    return data;
  }
  return {
    createCheckout: (params) => call('checkout/sessions', params),
    createPortal: (params) => call('billing_portal/sessions', params),
    verifyWebhook: (raw, header) => verifyStripeSignature(raw, header, webhookSecret, nowSec()),
  };
}

export async function verifyStripeSignature(rawBody: string, header: string, secret: string, nowSec: number, toleranceSec = 300): Promise<any> {
  const parts = Object.fromEntries(
    header.split(',').map((kv) => {
      const i = kv.indexOf('=');
      return [kv.slice(0, i).trim(), kv.slice(i + 1).trim()];
    }),
  ) as Record<string, string>;
  const signatures = header
    .split(',')
    .filter((kv) => kv.trim().startsWith('v1='))
    .map((kv) => kv.trim().slice(3));
  const t = Number(parts.t);
  if (!t || signatures.length === 0) throw new Error('bad signature header');
  if (Math.abs(nowSec - t) > toleranceSec) throw new Error('signature too old');
  const expected = await hmacSha256Hex(secret, `${t}.${rawBody}`);
  if (!signatures.some((s) => safeEqual(s, expected))) throw new Error('signature mismatch');
  return JSON.parse(rawBody);
}
