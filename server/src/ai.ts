import type { AiRequest, Env, Quality } from './env';

export class AiError extends Error {
  constructor(message: string, public retryable: boolean) {
    super(message);
  }
}

async function post(url: string, headers: Record<string, string>, body: unknown): Promise<any> {
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
  const text = await res.text();
  if (!res.ok) {
    throw new AiError(`AI provider error ${res.status}`, res.status === 429 || res.status >= 500);
  }
  return JSON.parse(text);
}

export function geminiComplete(env: Env) {
  return async (req: AiRequest, quality: Quality): Promise<string> => {
    if (!env.GEMINI_API_KEY) throw new AiError('GEMINI_API_KEY is not set', false);
    const model = quality === 'smart' ? env.GEMINI_MODEL_SMART : env.GEMINI_MODEL_FAST;
    const data = await post(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      { 'x-goog-api-key': env.GEMINI_API_KEY },
      {
        systemInstruction: { parts: [{ text: req.system }] },
        contents: [{ role: 'user', parts: [{ text: req.prompt }] }],
        generationConfig: {
          maxOutputTokens: req.maxTokens,
          temperature: 0.2,
          ...(req.json ? { responseMimeType: 'application/json' } : {}),
        },
      },
    );
    const parts = data?.candidates?.[0]?.content?.parts;
    const text = Array.isArray(parts) ? parts.map((p: any) => p.text ?? '').join('') : '';
    if (!text) throw new AiError('The AI returned an empty answer', true);
    return text.trim();
  };
}

export function openaiComplete(env: Env) {
  return async (req: AiRequest, quality: Quality): Promise<string> => {
    if (!env.OPENAI_API_KEY) throw new AiError('OPENAI_API_KEY is not set', false);
    const data = await post(
      'https://api.openai.com/v1/chat/completions',
      { authorization: `Bearer ${env.OPENAI_API_KEY}` },
      {
        model: quality === 'smart' ? env.OPENAI_MODEL_SMART : env.OPENAI_MODEL_FAST,
        temperature: 0.2,
        max_tokens: req.maxTokens,
        ...(req.json ? { response_format: { type: 'json_object' } } : {}),
        messages: [
          { role: 'system', content: req.system },
          { role: 'user', content: req.prompt },
        ],
      },
    );
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new AiError('The AI returned an empty answer', true);
    return String(text).trim();
  };
}

/** Deterministic provider for local dev and tests. */
export async function mockComplete(req: AiRequest, quality: Quality): Promise<string> {
  if (req.prompt.includes('[[fail]]')) throw new AiError('mock failure', true);
  if (req.json) return JSON.stringify({ items: ['alpha', 'beta', 'gamma'] });
  return `[${quality}] ${req.prompt.slice(0, 60)}`;
}

export function providerFor(env: Env) {
  if (env.AI_PROVIDER === 'openai') return openaiComplete(env);
  if (env.AI_PROVIDER === 'mock') return mockComplete;
  return geminiComplete(env);
}
