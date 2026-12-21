export interface Env {
  DB: D1Database;
  SITE_URL: string;
  AI_PROVIDER: string;
  GEMINI_MODEL_FAST: string;
  GEMINI_MODEL_SMART: string;
  OPENAI_MODEL_FAST: string;
  OPENAI_MODEL_SMART: string;
  FREE_MONTHLY_CALLS: string;
  PRO_MONTHLY_CALLS: string;
  PACK_CALLS: string;
  GOOGLE_CLIENT_IDS: string;
  GEMINI_API_KEY?: string;
  OPENAI_API_KEY?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  STRIPE_PRICE_PRO_MONTHLY?: string;
  STRIPE_PRICE_PRO_YEARLY?: string;
  STRIPE_PRICE_PACK?: string;
}

export type Quality = 'fast' | 'smart';

export interface AiRequest {
  system: string;
  prompt: string;
  maxTokens: number;
  json: boolean;
}

/** Things the app needs from the outside world. Swapped for fakes in tests. */
export interface Deps {
  verifyGoogleIdToken(idToken: string): Promise<{ sub: string; email: string }>;
  complete(req: AiRequest, quality: Quality): Promise<string>;
  stripe: StripeClient | null;
  now(): number; // unix ms
}

export interface StripeClient {
  createCheckout(params: Record<string, string>): Promise<{ url: string; id: string }>;
  createPortal(params: Record<string, string>): Promise<{ url: string }>;
  verifyWebhook(rawBody: string, signatureHeader: string): Promise<any>;
}
