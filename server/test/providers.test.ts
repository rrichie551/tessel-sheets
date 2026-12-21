import { afterEach, describe, expect, it, vi } from 'vitest';
import { geminiComplete, openaiComplete } from '../src/ai';

const env: any = { GEMINI_API_KEY: 'g', OPENAI_API_KEY: 'o', GEMINI_MODEL_FAST: 'gem-fast', GEMINI_MODEL_SMART: 'gem-smart', OPENAI_MODEL_FAST: 'oa-fast', OPENAI_MODEL_SMART: 'oa-smart' };
afterEach(() => vi.unstubAllGlobals());

describe('AI providers', () => {
  it('sends the right Gemini request and reads the answer', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: ' Hi ' }] } }] })));
    vi.stubGlobal('fetch', fetchMock);
    const out = await geminiComplete(env)({ system: 'S', prompt: 'P', maxTokens: 50, json: true }, 'smart');
    expect(out).toBe('Hi');
    const [url, init] = fetchMock.mock.calls[0] as any;
    expect(url).toContain('/models/gem-smart:generateContent');
    const body = JSON.parse(init.body);
    expect(body.systemInstruction.parts[0].text).toBe('S');
    expect(body.generationConfig).toMatchObject({ maxOutputTokens: 50, responseMimeType: 'application/json' });
    expect(init.headers['x-goog-api-key']).toBe('g');
  });
  it('sends the right OpenAI request', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ choices: [{ message: { content: 'Yo' } }] })));
    vi.stubGlobal('fetch', fetchMock);
    expect(await openaiComplete(env)({ system: 'S', prompt: 'P', maxTokens: 9, json: false }, 'fast')).toBe('Yo');
    const body = JSON.parse((fetchMock.mock.calls[0] as any)[1].body);
    expect(body.model).toBe('oa-fast');
    expect(body.messages[1]).toEqual({ role: 'user', content: 'P' });
  });
  it('turns provider errors into AiError', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 429 })));
    await expect(geminiComplete(env)({ system: '', prompt: 'P', maxTokens: 9, json: false }, 'fast')).rejects.toMatchObject({ retryable: true });
  });
});
