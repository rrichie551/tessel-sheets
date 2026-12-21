import { createRemoteJWKSet, decodeJwt, jwtVerify, type JWTVerifyGetKey } from 'jose';

let remote: JWTVerifyGetKey | null = null;

/** Verifies an OpenID Connect token from ScriptApp.getIdentityToken(). */
export function googleVerifier(clientIds: string[], keys?: JWTVerifyGetKey) {
  return async (idToken: string) => {
    const jwks = keys ?? (remote ??= createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs')));
    let payload;
    try {
      ({ payload } = await jwtVerify(idToken, jwks, {
        issuer: ['https://accounts.google.com', 'accounts.google.com'],
        audience: clientIds,
      }));
    } catch (e) {
      // The audience is not secret; logging it makes GOOGLE_CLIENT_IDS easy to set up (npx wrangler tail).
      let aud: unknown = 'unreadable';
      try { aud = decodeJwt(idToken).aud; } catch {}
      console.warn('Google identity token rejected', { reason: (e as Error).message, aud });
      throw e;
    }
    if (!payload.sub || typeof payload.email !== 'string') throw new Error('token has no email');
    if (payload.email_verified === false) throw new Error('email not verified');
    return { sub: payload.sub, email: payload.email };
  };
}
