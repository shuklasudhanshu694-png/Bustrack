import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { verifyJWT, type JwtPayload } from './jwt';

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export type Session = JwtPayload;

export async function getSession(): Promise<Session | null> {
  const token = cookies().get('bustrack_session')?.value;
  if (!token) return null;
  return verifyJWT(token);
}
