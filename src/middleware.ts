import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyJWT } from '@/lib/jwt';

function withSecurityHeaders(res: NextResponse): NextResponse {
  const isDev = process.env.NODE_ENV !== 'production';
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline' https://unpkg.com",
    "img-src 'self' data: blob: https://i.pravatar.cc https://*.tile.openstreetmap.org https://unpkg.com",
    "connect-src 'self' ws: wss:",
    "font-src 'self' data:",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');

  res.headers.set('Content-Security-Policy', csp);
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('Permissions-Policy', 'geolocation=(self)');
  if (!isDev) {
    res.headers.set(
      'Strict-Transport-Security',
      'max-age=63072000; includeSubDomains; preload'
    );
  }
  return res;
}

export async function middleware(req: NextRequest) {
  const token = req.cookies.get('bustrack_session')?.value;
  const session = token ? await verifyJWT(token) : null;
  const path = req.nextUrl.pathname;

  if (!session) {
    if (path === '/login') return withSecurityHeaders(NextResponse.next());
    return withSecurityHeaders(NextResponse.redirect(new URL('/login', req.url)));
  }

  const roleHome = `/${session.role.toLowerCase()}`;

  if (path === '/login' || path === '/') {
    return withSecurityHeaders(NextResponse.redirect(new URL(roleHome, req.url)));
  }
  if (path.startsWith('/admin') && session.role !== 'ADMIN') {
    return withSecurityHeaders(NextResponse.redirect(new URL(roleHome, req.url)));
  }
  if (path.startsWith('/driver') && session.role !== 'DRIVER') {
    return withSecurityHeaders(NextResponse.redirect(new URL(roleHome, req.url)));
  }
  if (path.startsWith('/parent') && session.role !== 'PARENT') {
    return withSecurityHeaders(NextResponse.redirect(new URL(roleHome, req.url)));
  }
  return withSecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|uploads|api/socket).*)'],
};
