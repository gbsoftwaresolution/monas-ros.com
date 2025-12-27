/* services/_template/src/auth/jwt.service.ts */

import { importPKCS8, importSPKI, jwtVerify, SignJWT, type JWTPayload, type KeyLike } from 'jose';

export type VerifiedToken = {
  payload: JWTPayload;
};

function asUtf8(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

let cachedKey: Uint8Array | KeyLike | undefined;
let cachedSigningKey: Uint8Array | KeyLike | undefined;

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

async function getSigningKeyAndAlg(): Promise<{
  key: Uint8Array | KeyLike;
  alg: 'HS256' | 'RS256';
}> {
  const privateKeyPem = process.env.JWT_PRIVATE_KEY;
  if (privateKeyPem) {
    if (!cachedSigningKey) {
      cachedSigningKey = await importPKCS8(privateKeyPem, 'RS256');
    }
    return { key: cachedSigningKey as KeyLike, alg: 'RS256' };
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET or JWT_PRIVATE_KEY must be set');
  }
  cachedSigningKey = asUtf8(secret);
  return { key: cachedSigningKey as Uint8Array, alg: 'HS256' };
}

export async function signJwt(input: {
  sub: string;
  tenantId?: string;
  outletIds?: string[];
  permissions?: string[];
  expiresInSeconds?: number;
}): Promise<string> {
  const { key, alg } = await getSigningKeyAndAlg();
  const expiresInSeconds =
    input.expiresInSeconds ?? Number(process.env.JWT_ACCESS_TOKEN_EXPIRES_IN_SECONDS ?? 3600);

  const jwt = new SignJWT({
    tenantId: input.tenantId,
    outletIds: input.outletIds,
    ...(input.permissions?.length ? { permissions: input.permissions } : {}),
  })
    .setProtectedHeader({ alg })
    .setSubject(input.sub)
    .setIssuedAt()
    .setExpirationTime(`${expiresInSeconds}s`);

  return await jwt.sign(key);
}
