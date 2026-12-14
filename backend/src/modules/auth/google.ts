import { createRemoteJWKSet, jwtVerify } from 'jose';

const googleKeys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));

export type GoogleProfile = { email: string; name: string; picture: string | null };

// Checks the signature, issuer, audience (our own client id) and expiry of the ID token the browser got from
// Google Sign-In, and only accepts addresses that Google itself has verified.
export async function verifyGoogleCredential(credential: string, clientId: string): Promise<GoogleProfile | null> {
  try {
    const { payload } = await jwtVerify(credential, googleKeys, { issuer: ['https://accounts.google.com', 'accounts.google.com'], audience: clientId });
    if (payload.email_verified !== true || typeof payload.email !== 'string') return null;
    const email = payload.email.trim().toLowerCase();
    const name = typeof payload.name === 'string' && payload.name.trim().length >= 2 ? payload.name.trim().slice(0, 255) : email.split('@')[0];
    const picture = typeof payload.picture === 'string' && payload.picture.startsWith('https://') ? payload.picture : null;
    return { email, name, picture };
  } catch {
    return null;
  }
}
