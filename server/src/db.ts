import { randomId, randomToken, sha256Hex } from './crypto';

export interface User {
  id: string;
  google_sub: string;
  email: string;
  created_at: number;
  plan: 'free' | 'pro';
  plan_interval: string | null;
  plan_period_end: number | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  pack_calls: number;
  fill_nudge_seen: number;
}

export function period(nowMs: number): string {
  const d = new Date(nowMs);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** First moment of next UTC month, as ISO string. */
export function nextReset(nowMs: number): string {
  const d = new Date(nowMs);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).toISOString();
}

export class Store {
  constructor(private db: D1Database) {}

  async upsertGoogleUser(sub: string, email: string, nowMs: number): Promise<User> {
    const existing = await this.db.prepare('SELECT * FROM users WHERE google_sub = ?').bind(sub).first<User>();
    if (existing) {
      if (existing.email !== email) {
        await this.db.prepare('UPDATE users SET email = ? WHERE id = ?').bind(email, existing.id).run();
        existing.email = email;
      }
      return existing;
    }
    const id = randomId();
    await this.db
      .prepare('INSERT INTO users (id, google_sub, email, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(google_sub) DO NOTHING')
      .bind(id, sub, email, Math.floor(nowMs / 1000))
      .run();
    return (await this.db.prepare('SELECT * FROM users WHERE google_sub = ?').bind(sub).first<User>())!;
  }

  async getUser(id: string): Promise<User | null> {
    return this.db.prepare('SELECT * FROM users WHERE id = ?').bind(id).first<User>();
  }

  async getUserByCustomer(customerId: string): Promise<User | null> {
    return this.db.prepare('SELECT * FROM users WHERE stripe_customer_id = ?').bind(customerId).first<User>();
  }

  async issueToken(userId: string, nowMs: number): Promise<string> {
    const token = randomToken();
    await this.db
      .prepare('INSERT INTO tokens (token_hash, user_id, created_at) VALUES (?, ?, ?)')
      .bind(await sha256Hex(token), userId, Math.floor(nowMs / 1000))
      .run();
    return token;
  }

  async userForToken(token: string, nowMs: number): Promise<User | null> {
    const hash = await sha256Hex(token);
    const row = await this.db.prepare('SELECT user_id FROM tokens WHERE token_hash = ?').bind(hash).first<{ user_id: string }>();
    if (!row) return null;
    await this.db.prepare('UPDATE tokens SET last_used_at = ? WHERE token_hash = ?').bind(Math.floor(nowMs / 1000), hash).run();
    return this.getUser(row.user_id);
  }

  async revokeToken(token: string): Promise<void> {
    await this.db.prepare('DELETE FROM tokens WHERE token_hash = ?').bind(await sha256Hex(token)).run();
  }

  async callsUsed(userId: string, nowMs: number): Promise<number> {
    const row = await this.db
      .prepare('SELECT calls FROM usage WHERE user_id = ? AND period = ?')
      .bind(userId, period(nowMs))
      .first<{ calls: number }>();
    return row?.calls ?? 0;
  }

  async addCalls(userId: string, n: number, nowMs: number): Promise<void> {
    if (n === 0) return;
    await this.db
      .prepare(
        'INSERT INTO usage (user_id, period, calls) VALUES (?, ?, ?) ON CONFLICT(user_id, period) DO UPDATE SET calls = MAX(0, calls + excluded.calls)',
      )
      .bind(userId, period(nowMs), n)
      .run();
  }

  /** Take up to n calls from the prepaid pack. Returns how many were taken. */
  async takePackCalls(userId: string, n: number): Promise<number> {
    for (let attempt = 0; attempt < 3 && n > 0; attempt++) {
      const row = await this.db.prepare('SELECT pack_calls FROM users WHERE id = ?').bind(userId).first<{ pack_calls: number }>();
      const take = Math.min(n, row?.pack_calls ?? 0);
      if (take <= 0) return 0;
      const res = await this.db
        .prepare('UPDATE users SET pack_calls = pack_calls - ? WHERE id = ? AND pack_calls >= ?')
        .bind(take, userId, take)
        .run();
      if ((res.meta?.changes ?? 0) > 0) return take;
    }
    return 0;
  }

  async addPackCalls(userId: string, n: number): Promise<void> {
    await this.db.prepare('UPDATE users SET pack_calls = pack_calls + ? WHERE id = ?').bind(n, userId).run();
  }

  async cacheGet(key: string, minCreatedSec: number): Promise<string | null> {
    const row = await this.db
      .prepare('SELECT output FROM cache WHERE key = ? AND created_at >= ?')
      .bind(key, minCreatedSec)
      .first<{ output: string }>();
    return row?.output ?? null;
  }

  async cachePut(key: string, output: string, nowMs: number): Promise<void> {
    await this.db
      .prepare('INSERT INTO cache (key, output, created_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET output = excluded.output, created_at = excluded.created_at')
      .bind(key, output, Math.floor(nowMs / 1000))
      .run();
  }

  async pruneCache(olderThanSec: number): Promise<void> {
    await this.db.prepare('DELETE FROM cache WHERE created_at < ?').bind(olderThanSec).run();
  }

  async setCustomer(userId: string, customerId: string): Promise<void> {
    await this.db.prepare('UPDATE users SET stripe_customer_id = ? WHERE id = ?').bind(customerId, userId).run();
  }

  async setSubscription(userId: string, fields: { plan: 'free' | 'pro'; interval: string | null; periodEnd: number | null; subscriptionId: string | null }): Promise<void> {
    await this.db
      .prepare('UPDATE users SET plan = ?, plan_interval = ?, plan_period_end = ?, stripe_subscription_id = ? WHERE id = ?')
      .bind(fields.plan, fields.interval, fields.periodEnd, fields.subscriptionId, userId)
      .run();
  }

  async markNudgeSeen(userId: string): Promise<void> {
    await this.db.prepare('UPDATE users SET fill_nudge_seen = 1 WHERE id = ?').bind(userId).run();
  }

  /** Returns false if this event was already handled. */
  async claimEvent(id: string, nowMs: number): Promise<boolean> {
    const res = await this.db
      .prepare('INSERT INTO stripe_events (id, created_at) VALUES (?, ?) ON CONFLICT(id) DO NOTHING')
      .bind(id, Math.floor(nowMs / 1000))
      .run();
    return (res.meta?.changes ?? 0) > 0;
  }

  async releaseEvent(id: string): Promise<void> {
    await this.db.prepare('DELETE FROM stripe_events WHERE id = ?').bind(id).run();
  }
}
