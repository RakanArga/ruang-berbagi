import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/jwt';

// Rute internal yang wajib memiliki sesi login valid (FR-01)
const PROTECTED_ROUTES = [
  '/dashboard',
  '/profil',
  '/buatkelas',
  '/editkelas',
  '/sessions',
  '/notifications',
  '/report',
];

// Rute autentikasi yang sebaiknya tidak diakses ulang jika sudah login
const AUTH_ROUTES = ['/login', '/signup'];

function matchesRoutePrefix(pathname: string, routes: string[]): boolean {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('auth_token')?.value;

  const isProtectedRoute = matchesRoutePrefix(pathname, PROTECTED_ROUTES);
  const isAuthRoute = matchesRoutePrefix(pathname, AUTH_ROUTES);

  // Verifikasi token hanya jika mengakses rute terproteksi atau rute auth
  if (!isProtectedRoute && !isAuthRoute) {
    return NextResponse.next();
  }

  const session = token ? await verifyToken(token) : null;

  // 1. Tolak akses ke fitur internal jika belum login atau token tidak valid
  if (isProtectedRoute && !session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);

    const response = NextResponse.redirect(loginUrl);
    if (token) {
      response.cookies.delete('auth_token');
    }
    return response;
  }

  // 2. Arahkan pengguna yang sudah login keluar dari halaman login/signup
  if (isAuthRoute && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/profil/:path*',
    '/buatkelas/:path*',
    '/editkelas/:path*',
    '/sessions/:path*',
    '/notifications/:path*',
    '/report/:path*',
    '/login',
    '/signup',
  ],
};
