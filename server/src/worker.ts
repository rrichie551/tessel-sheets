import { createApp } from './app';
import { providerFor } from './ai';
import { googleVerifier } from './google';
import { stripeClient } from './stripe';
import { Store } from './db';
import type { Env } from './env';

export default {
  fetch(req: Request, env: Env, ctx: ExecutionContext) {
    const app = createApp({
      verifyGoogleIdToken: googleVerifier(env.GOOGLE_CLIENT_IDS.split(',').map((s) => s.trim()).filter(Boolean)),
      complete: providerFor(env),
      stripe:
        env.STRIPE_SECRET_KEY && env.STRIPE_WEBHOOK_SECRET
          ? stripeClient(env.STRIPE_SECRET_KEY, env.STRIPE_WEBHOOK_SECRET, () => Math.floor(Date.now() / 1000))
          : null,
      now: () => Date.now(),
    });
    return app.fetch(req, env, ctx);
  },
  async scheduled(_event: ScheduledEvent, env: Env) {
    await new Store(env.DB).pruneCache(Math.floor(Date.now() / 1000) - 30 * 86400);
  },
};
