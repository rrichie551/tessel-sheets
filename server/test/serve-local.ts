// Runs the real API on a local port with fake Google sign-in, mock AI and a fake Stripe.
// Used by the add-on integration tests: PORT=8790 npx tsx test/serve-local.ts
import { serve } from '@hono/node-server';
import { createApp } from '../src/app';
import { mockComplete } from '../src/ai';
import { makeD1 } from './d1shim';

const env: any = {
  DB: makeD1(), SITE_URL: 'https://tessel-ai.com', AI_PROVIDER: 'mock',
  FREE_MONTHLY_CALLS: process.env.FREE_MONTHLY_CALLS ?? '100', PRO_MONTHLY_CALLS: '5000', PACK_CALLS: '3000',
  GOOGLE_CLIENT_IDS: 'test', STRIPE_PRICE_PRO_MONTHLY: 'price_m', STRIPE_PRICE_PRO_YEARLY: 'price_y', STRIPE_PRICE_PACK: 'price_p',
};
const app = createApp({
  verifyGoogleIdToken: async (t) => {
    if (!t.startsWith('good:')) throw new Error('bad token');
    return { sub: 'sub-' + t.slice(5), email: t.slice(5) };
  },
  complete: async (req, q) => {
    // Answers shaped like a real model so the add-on parsers get exercised.
    if (req.prompt.includes('[[fail]]')) throw new Error('fail');
    if (req.json && req.system.includes('"columns"')) return '```json\n{"columns":["Tool","Price"],"rows":[["Alpha","$5"],["Beta",9]]}\n```';
    if (req.json) return '{"items":["1. First idea","2. Second idea","3. Third idea"]}';
    if (req.system.includes('category')) return 'bug.';
    if (req.system.includes('Extract')) return req.prompt.includes('@') ? '"ann@example.com"' : 'NONE';
    if (req.system.includes('formula')) return 'Here you go:\n=SUMIF(B:B, "Paid", C:C)';
    if (req.system.includes('spreadsheet row')) return 'Row answer: ' + req.prompt.split('\n')[0].replace('Instruction: ', '');
    return `[${q}] ${req.prompt.split('\n')[0]}`;
  },
  stripe: {
    createCheckout: async (p) => ({ id: 'cs_test', url: `https://checkout.stripe.com/c/pay/${p['metadata[kind]']}` }),
    createPortal: async () => ({ url: 'https://billing.stripe.com/p/session/test' }),
    verifyWebhook: async (raw) => JSON.parse(raw),
  },
  now: () => Date.now(),
});
const port = Number(process.env.PORT ?? 8790);
serve({ fetch: (req) => app.fetch(req, env), port }, () => console.log(`ready ${port}`));
