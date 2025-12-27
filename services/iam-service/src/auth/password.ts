/* services/iam-service/src/auth/password.ts */

import bcrypt from 'bcryptjs';

function bcryptRounds(): number {
  const raw = process.env.BCRYPT_ROUNDS;
  const n = raw ? Number(raw) : 12;
  return Number.isFinite(n) && n >= 8 && n <= 15 ? n : 12;
}

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, bcryptRounds());
}

export async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return await bcrypt.compare(password, passwordHash);
}
