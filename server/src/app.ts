import { Hono } from 'hono';
import type { AiRequest, Deps, Env, Quality } from './env';
import { nextReset, Store, type User } from './db';
import { sha256Hex } from './crypto';

const MAX_ITEMS = 50;
const MAX_PROMPT = 30_000;
const MAX_SYSTEM = 4_000;
const CACHE_DAYS = 30;
const CONCURRENCY = 8;

type Vars = { user: User; store: Store };

function limits(env: Env) {
  return {
    free: Number(env.FREE_MONTHLY_CALLS || 100),
    pro: Number(env.PRO_MONTHLY_CALLS || 5000),
    pack: Number(env.PACK_CALLS || 3000),
  };
}

export async function accountView(user: User, store: Store, env: Env, nowMs: number) {
  const used = await store.callsUsed(user.id, nowMs);
  const limit = user.plan === 'pro' ? limits(env).pro : limits(env).free;
  return {
    email: user.email,
    plan: user.plan,
    interval: user.plan_interval,
    periodEnd: user.plan_period_end,
    used,
    limit,
    packCalls: user.pack_calls,
    remaining: Math.max(0, limit - used) + user.pack_calls,
    resetsAt: nextReset(nowMs),
    showFillNudge: user.plan === 'free' && !user.fill_nudge_seen,
    canManageBilling: !!user.stripe_customer_id,
  };
}

function bad(c: any, status: number, error: string, message: string, extra: object = {}) {
  return c.json({ error, message, ...extra }, status);
}

function parseItem(raw: any): AiRequest | null {
  if (!raw || typeof raw !== 'object') return null;
  const system = typeof raw.system === 'string' ? raw.system : '';
  const prompt = typeof raw.prompt === 'string' ? raw.prompt : '';
  if (!prompt.trim() || prompt.length > MAX_PROMPT || system.length > MAX_SYSTEM) return null;
  const maxTokens = Math.min(2048, Math.max(1, Math.floor(Number(raw.maxTokens) || 400)));
  return { system, prompt, maxTokens, json: raw.json === true };
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (t: T, i: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

export function createApp(deps: Deps) {
  const app = new Hono<{ Bindings: Env; Variables: Vars }>();

  app.onError((err, c) => {
    console.error(err);
    return c.json({ error: 'server_error', message: 'Something went wrong on our side. Please try again.' }, 500);
  });

  app.get('/health', (c) => c.json({ ok: true }));

  app.post('/v1/connect', async (c) => {
    const body: any = await c.req.json().catch(() => ({}));
    if (typeof body.idToken !== 'string' || !body.idToken) return bad(c, 400, 'bad_request', 'Missing idToken');
    let identity;
    try {
      identity = await deps.verifyGoogleIdToken(body.idToken);
    } catch {
      return bad(c, 401, 'bad_identity', 'Could not confirm your Google account. Please try again.');
    }
    const store = new Store(c.env.DB);
    const user = await store.upsertGoogleUser(identity.sub, identity.email, deps.now());
    const token = await store.issueToken(user.id, deps.now());
    return c.json({ token, account: await accountView(user, store, c.env, deps.now()) });
  });

  // Everything below needs a Tessel token.
  app.use('/v1/*', async (c, next) => {
    if (c.req.path === '/v1/stripe/webhook') return next();
    const auth = c.req.header('authorization') ?? '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    if (!token) return bad(c, 401, 'not_connected', 'Open Extensions > Tessel > Open Tessel and press Start.');
    const store = new Store(c.env.DB);
    const user = await store.userForToken(token, deps.now());
    if (!user) return bad(c, 401, 'not_connected', 'Your Tessel sign-in expired. Open the Tessel sidebar to reconnect.');
    c.set('user', user);
    c.set('store', store);
    await next();
  });

  app.get('/v1/me', async (c) => c.json({ account: await accountView(c.get('user'), c.get('store'), c.env, deps.now()) }));

  app.post('/v1/signout', async (c) => {
    const token = (c.req.header('authorization') ?? '').slice(7).trim();
    await c.get('store').revokeToken(token);
    return c.json({ ok: true });
  });

  app.post('/v1/nudge-seen', async (c) => {
    await c.get('store').markNudgeSeen(c.get('user').id);
    return c.json({ ok: true });
  });

  app.post('/v1/run', async (c) => {
    const user = c.get('user');
    const store = c.get('store');
    const body: any = await c.req.json().catch(() => ({}));
    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0 || rawItems.length > MAX_ITEMS) return bad(c, 400, 'bad_request', `Send between 1 and ${MAX_ITEMS} items.`);
    const items = rawItems.map(parseItem);
    if (items.some((x: AiRequest | null) => !x)) return bad(c, 400, 'bad_request', 'Each item needs a prompt under 30,000 characters.');
    const requested: Quality = body.quality === 'smart' ? 'smart' : 'fast';
    const quality: Quality = requested === 'smart' && user.plan === 'pro' ? 'smart' : 'fast';
    const now = deps.now();

    const keys = await Promise.all(
      (items as AiRequest[]).map((it) => sha256Hex([user.id, quality, it.maxTokens, it.json ? 1 : 0, it.system, it.prompt].join('\u241F'))),
    );
    const minCreated = Math.floor(now / 1000) - CACHE_DAYS * 86400;
    const cached = await Promise.all(keys.map((k) => store.cacheGet(k, minCreated)));

    // Reserve calls for the uncached items: monthly allowance first, then the prepaid pack.
    const uncached = cached.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
    const view = await accountView(user, store, c.env, now);
    const fromMonthly = Math.min(uncached.length, Math.max(0, view.limit - view.used));
    await store.addCalls(user.id, fromMonthly, now);
    const fromPack = await store.takePackCalls(user.id, uncached.length - fromMonthly);
    const source = new Map<number, 'month' | 'pack'>();
    uncached.forEach((idx, n) => {
      if (n < fromMonthly) source.set(idx, 'month');
      else if (n < fromMonthly + fromPack) source.set(idx, 'pack');
    });

    let refundMonth = 0;
    let refundPack = 0;
    const results = await mapLimit(items as AiRequest[], CONCURRENCY, async (it, i) => {
      if (cached[i] !== null) return { ok: true, text: cached[i] as string, cached: true };
      const src = source.get(i);
      if (!src) return { ok: false, error: 'limit', message: 'No calls left this month.' };
      try {
        const text = await deps.complete(it, quality);
        await store.cachePut(keys[i], text, now);
        return { ok: true, text, cached: false };
      } catch (e: any) {
        if (src === 'month') refundMonth++;
        else refundPack++;
        return { ok: false, error: 'ai_error', message: 'The AI could not answer this one. Try again in a moment.' };
      }
    });
    if (refundMonth) await store.addCalls(user.id, -refundMonth, now);
    if (refundPack) await store.addPackCalls(user.id, refundPack);

    const fresh = (await store.getUser(user.id))!;
    return c.json({
      quality,
      results,
      limitReached: results.some((r) => !r.ok && r.error === 'limit'),
      account: await accountView(fresh, store, c.env, now),
    });
  });

  app.post('/v1/billing/checkout', async (c) => {
    if (!deps.stripe) return bad(c, 503, 'billing_off', 'Billing is not set up yet.');
    const user = c.get('user');
    const body: any = await c.req.json().catch(() => ({}));
    const kind = String(body.kind ?? '');
    const price = { pro_month: c.env.STRIPE_PRICE_PRO_MONTHLY, pro_year: c.env.STRIPE_PRICE_PRO_YEARLY, pack: c.env.STRIPE_PRICE_PACK }[kind];
    if (!price) return bad(c, 400, 'bad_request', 'Unknown plan.');
    if (kind !== 'pack' && user.plan === 'pro') return bad(c, 409, 'already_pro', 'You are already on Pro. Use Manage billing to switch between monthly and yearly.');
    const site = c.env.SITE_URL.replace(/\/$/, '');
    const params: Record<string, string> = {
      mode: kind === 'pack' ? 'payment' : 'subscription',
      'line_items[0][price]': price,
      'line_items[0][quantity]': '1',
      client_reference_id: user.id,
      'metadata[user_id]': user.id,
      'metadata[kind]': kind,
      allow_promotion_codes: 'true',
      success_url: `${site}/checkout/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site}/checkout/cancel.html`,
    };
    if (user.stripe_customer_id) params.customer = user.stripe_customer_id;
    else {
      params.customer_email = user.email;
      if (kind === 'pack') params.customer_creation = 'always';
    }
    if (kind !== 'pack') params['subscription_data[metadata][user_id]'] = user.id;
    else params['payment_intent_data[metadata][user_id]'] = user.id;
    const session = await deps.stripe.createCheckout(params);
    return c.json({ url: session.url });
  });

  app.post('/v1/billing/portal', async (c) => {
    if (!deps.stripe) return bad(c, 503, 'billing_off', 'Billing is not set up yet.');
    const user = c.get('user');
    if (!user.stripe_customer_id) return bad(c, 404, 'no_billing', 'There is no billing account yet.');
    const portal = await deps.stripe.createPortal({ customer: user.stripe_customer_id, return_url: c.env.SITE_URL });
    return c.json({ url: portal.url });
  });

  app.post('/v1/stripe/webhook', async (c) => {
    if (!deps.stripe) return bad(c, 503, 'billing_off', 'Billing is not set up yet.');
    const raw = await c.req.text();
    let event: any;
    try {
      event = await deps.stripe.verifyWebhook(raw, c.req.header('stripe-signature') ?? '');
    } catch {
      return bad(c, 400, 'bad_signature', 'Invalid signature');
    }
    const store = new Store(c.env.DB);
    if (!(await store.claimEvent(event.id, deps.now()))) return c.json({ received: true, duplicate: true });
    try {
      await handleStripeEvent(event, store, c.env);
    } catch (e) {
      await store.releaseEvent(event.id);
      throw e;
    }
    return c.json({ received: true });
  });

  return app;
}

const ACTIVE = new Set(['active', 'trialing', 'past_due']);

async function findUser(store: Store, userId: string | undefined, customerId: string | undefined) {
  if (userId) {
    const u = await store.getUser(userId);
    if (u) return u;
  }
  if (customerId) return store.getUserByCustomer(customerId);
  return null;
}

export async function handleStripeEvent(event: any, store: Store, env: Env) {
  const obj = event?.data?.object ?? {};
  switch (event.type) {
    case 'checkout.session.completed': {
      const user = await findUser(store, obj.metadata?.user_id ?? obj.client_reference_id, obj.customer);
      if (!user) return;
      if (obj.customer) await store.setCustomer(user.id, obj.customer);
      if (obj.mode === 'payment' && obj.metadata?.kind === 'pack' && obj.payment_status === 'paid') {
        await store.addPackCalls(user.id, limits(env).pack);
      }
      if (obj.mode === 'subscription' && obj.subscription) {
        await store.setSubscription(user.id, {
          plan: 'pro',
          interval: obj.metadata?.kind === 'pro_year' ? 'year' : 'month',
          periodEnd: user.plan_period_end,
          subscriptionId: obj.subscription,
        });
      }
      return;
    }
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const user = await findUser(store, obj.metadata?.user_id, obj.customer);
      if (!user) return;
      // Ignore events for an old subscription once the user has a newer one.
      if (user.stripe_subscription_id && user.stripe_subscription_id !== obj.id && event.type !== 'customer.subscription.created') return;
      const item = obj.items?.data?.[0];
      const active = event.type !== 'customer.subscription.deleted' && ACTIVE.has(obj.status);
      await store.setSubscription(user.id, {
        plan: active ? 'pro' : 'free',
        interval: active ? (item?.price?.recurring?.interval ?? user.plan_interval) : null,
        periodEnd: active ? (item?.current_period_end ?? obj.current_period_end ?? null) : null,
        subscriptionId: active ? obj.id : null,
      });
      if (obj.customer && !user.stripe_customer_id) await store.setCustomer(user.id, obj.customer);
      return;
    }
    default:
      return;
  }
}
