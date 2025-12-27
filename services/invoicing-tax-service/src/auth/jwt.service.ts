/* services/invoicing-tax-service/src/auth/jwt.service.ts */

import { importSPKI, jwtVerify, type JWTPayload, type KeyLike } from 'jose';

export type VerifiedToken = {
  payload: JWTPayload;
};

function asUtf8(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

let cachedKey: Uint8Array | KeyLike | undefined;

async function getKeyAndAlg(): Promise<{ key: Uint8Array | KeyLike; alg: 'HS256' | 'RS256' }> {
  const publicKeyPem = process.env.JWT_PUBLIC_KEY;
  if (publicKeyPem) {
    if (!cachedKey) {
      cachedKey = await importSPKI(publicKeyPem, 'RS256');
    }
    return { key: cachedKey as KeyLike, alg: 'RS256' };
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET or JWT_PUBLIC_KEY must be set');
  }
  cachedKey = asUtf8(secret);
  return { key: cachedKey as Uint8Array, alg: 'HS256' };
}

export async function verifyJwt(token: string): Promise<VerifiedToken> {
  const { key, alg } = await getKeyAndAlg();
  const verified = await jwtVerify(token, key, { algorithms: [alg] });
  return { payload: verified.payload };
}
