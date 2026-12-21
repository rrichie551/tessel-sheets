import { describe, expect, it } from 'vitest';
import { SignJWT, generateKeyPair, exportJWK, createLocalJWKSet } from 'jose';
import { googleVerifier } from '../src/google';

async function setup() {
  const { privateKey, publicKey } = await generateKeyPair('RS256');
  const jwk = { ...(await exportJWK(publicKey)), kid: 'k1', alg: 'RS256' };
  const keys = createLocalJWKSet({ keys: [jwk] });
  const sign = (claims: Record<string, unknown>, aud = 'client-1', iss = 'https://accounts.google.com', exp = '1h') =>
    new SignJWT(claims).setProtectedHeader({ alg: 'RS256', kid: 'k1' }).setIssuer(iss).setAudience(aud).setIssuedAt().setExpirationTime(exp).sign(privateKey);
  return { keys, sign };
}

describe('Google identity token', () => {
  it('accepts a valid token for our client', async () => {
    const { keys, sign } = await setup();
    const v = googleVerifier(['client-1'], keys);
    expect(await v(await sign({ sub: '42', email: 'a@b.com', email_verified: true }))).toEqual({ sub: '42', email: 'a@b.com' });
  });
  it('rejects other audiences, issuers, expired and unverified tokens', async () => {
    const { keys, sign } = await setup();
    const v = googleVerifier(['client-1'], keys);
    await expect(v(await sign({ sub: '1', email: 'a@b.com' }, 'other'))).rejects.toThrow();
    await expect(v(await sign({ sub: '1', email: 'a@b.com' }, 'client-1', 'https://evil.example'))).rejects.toThrow();
    await expect(v(await sign({ sub: '1', email: 'a@b.com' }, 'client-1', 'https://accounts.google.com', '-1m'))).rejects.toThrow();
    await expect(v(await sign({ sub: '1', email: 'a@b.com', email_verified: false }))).rejects.toThrow();
    await expect(v(await sign({ sub: '1' }))).rejects.toThrow();
  });
});
