import { SignJWT, jwtVerify } from 'jose';

const getSecret = () => new TextEncoder().encode(process.env.JWT_SECRET!);

export type JwtPayload = {
  sub: string;
  role: 'ADMIN' | 'DRIVER' | 'PARENT';
  name: string;
  username: string;
};

export async function signJWT(payload: JwtPayload): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecret());
}

export async function verifyJWT(token: string): Promise<JwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (
      typeof payload.sub !== 'string' ||
      (payload.role !== 'ADMIN' && payload.role !== 'DRIVER' && payload.role !== 'PARENT')
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      role: payload.role,
      name: String(payload.name ?? ''),
      username: String(payload.username ?? ''),
    };
  } catch {
    return null;
  }
}
