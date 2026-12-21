import { describe, expect, it, beforeEach } from 'vitest';
import { createApp } from '../src/app';
import { mockComplete } from '../src/ai';
import { verifyStripeSignature } from '../src/stripe';
import { hmacSha256Hex } from '../src/crypto';
import { makeD1 } from './d1shim';
import type { Env, StripeClient } from '../src/env';

const WEBHOOK_SECRET = 'whsec_test';
let env: Env;
let now: number;
let aiCalls: number;
let checkoutParams: Record<string, string>[];

function stripeFake(): StripeClient {
  return {
    async createCheckout(p) {
      checkoutParams.push(p);
      return { id: 'cs_1', url: 'https://checkout.stripe.com/c/pay/cs_1' };
    },
    async createPortal(p) {
      return { url: `https://billing.stripe.com/p/session/${p.customer}` };
    },
    verifyWebhook: (raw, header) => verifyStripeSignature(raw, header, WEBHOOK_SECRET, Math.floor(now / 1000)),
  };
}

function makeApp(opts: { failAi?: boolean } = {}) {
  return createApp({
    verifyGoogleIdToken: async (t) => {
      if (!t.startsWith('good:')) throw new Error('bad');
      const email = t.slice(5);
      return { sub: 'sub-' + email, email };
    },
    complete: async (req, q) => {
      aiCalls++;
      if (opts.failAi) throw new Error('down');
      return mockComplete(req, q);
    },
    stripe: stripeFake(),
    now: () => now,
  });
}

let app: ReturnType<typeof makeApp>;

async function call(method: string, path: string, body?: unknown, token?: string, headers: Record<string, string> = {}) {
  const res = await app.request(
    path,
    {
      method,
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers },
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    },
    env,
  );
  return { status: res.status, json: (await res.json()) as any };
}

async function connect(email = 'ann@example.com') {
  const r = await call('POST', '/v1/connect', { idToken: 'good:' + email });
  expect(r.status).toBe(200);
  return r.json.token as string;
}

const item = (prompt: string) => ({ system: 'Answer briefly.', prompt });

async function signedWebhook(event: unknown) {
  const raw = JSON.stringify(event);
  const t = Math.floor(now / 1000);
  const sig = await hmacSha256Hex(WEBHOOK_SECRET, `${t}.${raw}`);
  return call('POST', '/v1/stripe/webhook', raw, undefined, { 'stripe-signature': `t=${t},v1=${sig}` });
}

beforeEach(() => {
  env = {
    DB: makeD1(),
    SITE_URL: 'https://tessel-ai.com',
    AI_PROVIDER: 'mock',
    GEMINI_MODEL_FAST: 'x', GEMINI_MODEL_SMART: 'y', OPENAI_MODEL_FAST: 'x', OPENAI_MODEL_SMART: 'y',
    FREE_MONTHLY_CALLS: '5',
    PRO_MONTHLY_CALLS: '20',
    PACK_CALLS: '3',
    GOOGLE_CLIENT_IDS: 'abc',
    STRIPE_PRICE_PRO_MONTHLY: 'price_m',
    STRIPE_PRICE_PRO_YEARLY: 'price_y',
    STRIPE_PRICE_PACK: 'price_p',
  };
  now = Date.UTC(2026, 11, 20, 12, 0, 0);
  aiCalls = 0;
  checkoutParams = [];
  app = makeApp();
});

describe('sign-in', () => {
  it('rejects a bad Google token', async () => {
    const r = await call('POST', '/v1/connect', { idToken: 'evil' });
    expect(r.status).toBe(401);
  });

  it('creates the account once and returns the free plan', async () => {
    const t1 = await connect();
    const t2 = await connect();
    expect(t1).not.toBe(t2);
    const me = await call('GET', '/v1/me', undefined, t2);
    expect(me.json.account).toMatchObject({ email: 'ann@example.com', plan: 'free', used: 0, limit: 5, remaining: 5, showFillNudge: true });
    expect(me.json.account.resetsAt).toBe('2027-01-01T00:00:00.000Z');
  });

  it('needs a token for everything else and honours sign-out', async () => {
    expect((await call('GET', '/v1/me')).status).toBe(401);
    expect((await call('GET', '/v1/me', undefined, 'tsl_nope')).status).toBe(401);
    const t = await connect();
    expect((await call('POST', '/v1/signout', {}, t)).status).toBe(200);
    expect((await call('GET', '/v1/me', undefined, t)).status).toBe(401);
  });
});

describe('running AI', () => {
  it('validates input', async () => {
    const t = await connect();
    expect((await call('POST', '/v1/run', { items: [] }, t)).status).toBe(400);
    expect((await call('POST', '/v1/run', { items: [{ prompt: '  ' }] }, t)).status).toBe(400);
    expect((await call('POST', '/v1/run', { items: [{ prompt: 'x'.repeat(30_001) }] }, t)).status).toBe(400);
    expect((await call('POST', '/v1/run', { items: Array(51).fill(item('a')) }, t)).status).toBe(400);
  });

  it('answers, counts calls, and serves repeats from cache for free', async () => {
    const t = await connect();
    const r1 = await call('POST', '/v1/run', { items: [item('hello'), item('world')] }, t);
    expect(r1.json.results.map((r: any) => r.ok)).toEqual([true, true]);
    expect(r1.json.results[0].text).toBe('[fast] hello');
    expect(r1.json.account.used).toBe(2);
    const r2 = await call('POST', '/v1/run', { items: [item('hello')] }, t);
    expect(r2.json.results[0]).toMatchObject({ ok: true, cached: true });
    expect(r2.json.account.used).toBe(2);
    expect(aiCalls).toBe(2);
  });

  it('cache expires after 30 days and is per user', async () => {
    const t = await connect();
    await call('POST', '/v1/run', { items: [item('q')] }, t);
    const other = await connect('bob@example.com');
    const rb = await call('POST', '/v1/run', { items: [item('q')] }, other);
    expect(rb.json.results[0].cached).toBe(false);
    now += 31 * 86400 * 1000;
    const r = await call('POST', '/v1/run', { items: [item('q')] }, t);
    expect(r.json.results[0].cached).toBe(false);
  });

  it('stops at the free limit with a clear per-item result, then resets next month', async () => {
    const t = await connect();
    const r = await call('POST', '/v1/run', { items: ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map(item) }, t);
    expect(r.json.results.filter((x: any) => x.ok)).toHaveLength(5);
    expect(r.json.results[5]).toMatchObject({ ok: false, error: 'limit' });
    expect(r.json.limitReached).toBe(true);
    expect(r.json.account.remaining).toBe(0);
    now = Date.UTC(2027, 0, 1, 0, 0, 1);
    const r2 = await call('POST', '/v1/run', { items: [item('next month')] }, t);
    expect(r2.json.results[0].ok).toBe(true);
    expect(r2.json.account.used).toBe(1);
  });

  it('refunds calls when the AI fails', async () => {
    app = makeApp({ failAi: true });
    const t = await connect();
    const r = await call('POST', '/v1/run', { items: [item('x'), item('y')] }, t);
    expect(r.json.results.every((x: any) => x.error === 'ai_error')).toBe(true);
    expect(r.json.account.used).toBe(0);
  });

  it('gives free users the fast model even if they ask for smart', async () => {
    const t = await connect();
    const r = await call('POST', '/v1/run', { quality: 'smart', items: [item('x')] }, t);
    expect(r.json.quality).toBe('fast');
  });

  it('nudge can be dismissed for good', async () => {
    const t = await connect();
    await call('POST', '/v1/nudge-seen', {}, t);
    expect((await call('GET', '/v1/me', undefined, t)).json.account.showFillNudge).toBe(false);
  });
});

describe('billing', () => {
  it('creates a subscription checkout tied to the user', async () => {
    const t = await connect();
    const r = await call('POST', '/v1/billing/checkout', { kind: 'pro_year' }, t);
    expect(r.json.url).toContain('checkout.stripe.com');
    const p = checkoutParams[0];
    expect(p.mode).toBe('subscription');
    expect(p['line_items[0][price]']).toBe('price_y');
    expect(p.customer_email).toBe('ann@example.com');
    expect(p['subscription_data[metadata][user_id]']).toBe(p.client_reference_id);
    expect(p.success_url).toBe('https://tessel-ai.com/checkout/success.html?session_id={CHECKOUT_SESSION_ID}');
    expect((await call('POST', '/v1/billing/checkout', { kind: 'gold' }, t)).status).toBe(400);
  });

  it('rejects unsigned or tampered webhooks', async () => {
    expect((await call('POST', '/v1/stripe/webhook', '{"id":"evt"}', undefined, { 'stripe-signature': 't=1,v1=abc' })).status).toBe(400);
    const raw = JSON.stringify({ id: 'evt_x', type: 'x' });
    const t = Math.floor(now / 1000);
    const sig = await hmacSha256Hex('wrong', `${t}.${raw}`);
    expect((await call('POST', '/v1/stripe/webhook', raw, undefined, { 'stripe-signature': `t=${t},v1=${sig}` })).status).toBe(400);
  });

  it('upgrades on checkout + subscription events, downgrades on cancel', async () => {
    const t = await connect();
    const userId = (await call('POST', '/v1/billing/checkout', { kind: 'pro_month' }, t), checkoutParams[0].client_reference_id);
    await signedWebhook({
      id: 'evt_1', type: 'checkout.session.completed',
      data: { object: { mode: 'subscription', subscription: 'sub_1', customer: 'cus_1', client_reference_id: userId, metadata: { user_id: userId, kind: 'pro_month' } } },
    });
    let me = (await call('GET', '/v1/me', undefined, t)).json.account;
    expect(me).toMatchObject({ plan: 'pro', limit: 20, canManageBilling: true, showFillNudge: false });

    await signedWebhook({
      id: 'evt_2', type: 'customer.subscription.updated',
      data: { object: { id: 'sub_1', customer: 'cus_1', status: 'active', metadata: { user_id: userId }, items: { data: [{ current_period_end: 1800000000, price: { recurring: { interval: 'month' } } }] } } },
    });
    me = (await call('GET', '/v1/me', undefined, t)).json.account;
    expect(me.periodEnd).toBe(1800000000);

    const portal = await call('POST', '/v1/billing/portal', {}, t);
    expect(portal.json.url).toContain('cus_1');
    expect((await call('POST', '/v1/billing/checkout', { kind: 'pro_year' }, t)).status).toBe(409);

    // smart model is now allowed
    expect((await call('POST', '/v1/run', { quality: 'smart', items: [item('x')] }, t)).json.quality).toBe('smart');

    await signedWebhook({ id: 'evt_3', type: 'customer.subscription.deleted', data: { object: { id: 'sub_1', customer: 'cus_1', status: 'canceled', metadata: { user_id: userId } } } });
    me = (await call('GET', '/v1/me', undefined, t)).json.account;
    expect(me.plan).toBe('free');
  });

  it('adds pack calls once even if Stripe sends the event twice, and uses them after the monthly allowance', async () => {
    const t = await connect();
    await call('POST', '/v1/billing/checkout', { kind: 'pack' }, t);
    const p = checkoutParams[0];
    expect(p.mode).toBe('payment');
    expect(p.customer_creation).toBe('always');
    const evt = {
      id: 'evt_pack', type: 'checkout.session.completed',
      data: { object: { mode: 'payment', payment_status: 'paid', customer: 'cus_9', client_reference_id: p.client_reference_id, metadata: { user_id: p.client_reference_id, kind: 'pack' } } },
    };
    await signedWebhook(evt);
    const dup = await signedWebhook(evt);
    expect(dup.json.duplicate).toBe(true);
    let me = (await call('GET', '/v1/me', undefined, t)).json.account;
    expect(me.packCalls).toBe(3);
    expect(me.remaining).toBe(8);
    const r = await call('POST', '/v1/run', { items: ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(item) }, t);
    expect(r.json.results.filter((x: any) => x.ok)).toHaveLength(8);
    me = r.json.account;
    expect(me).toMatchObject({ used: 5, packCalls: 0, remaining: 0 });
  });

  it('does not add pack calls for an unpaid session', async () => {
    const t = await connect();
    await call('POST', '/v1/billing/checkout', { kind: 'pack' }, t);
    const id = checkoutParams[0].client_reference_id;
    await signedWebhook({ id: 'evt_u', type: 'checkout.session.completed', data: { object: { mode: 'payment', payment_status: 'unpaid', client_reference_id: id, metadata: { user_id: id, kind: 'pack' } } } });
    expect((await call('GET', '/v1/me', undefined, t)).json.account.packCalls).toBe(0);
  });
});
