import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET;
const COOKIE_NAME = 'admin_token';
const TOKEN_TTL = '7d';

export interface AdminTokenPayload {
  email: string;
  role: 'admin';
}

export function signAdminToken(email: string): string {
  if (!JWT_SECRET) throw new Error('JWT_SECRET is not set. Add it to .env.local');
  return jwt.sign({ email, role: 'admin' } satisfies AdminTokenPayload, JWT_SECRET, { expiresIn: TOKEN_TTL });
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  if (!JWT_SECRET) throw new Error('JWT_SECRET is not set. Add it to .env.local');
  try {
    return jwt.verify(token, JWT_SECRET) as AdminTokenPayload;
  } catch {
    return null;
  }
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
  if (!adminEmail || !adminPasswordHash) {
    throw new Error('ADMIN_EMAIL / ADMIN_PASSWORD_HASH is not set. Add them to .env.local');
  }
  if (email.trim().toLowerCase() !== adminEmail.trim().toLowerCase()) return false;
  return bcrypt.compareSync(password, adminPasswordHash);
}

export { COOKIE_NAME };
