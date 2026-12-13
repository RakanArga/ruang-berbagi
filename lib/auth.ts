import { NextRequest, NextResponse } from 'next/server';
import { SessionPayload, verifyToken } from '@/lib/jwt';

/**
 * Mengambil dan memverifikasi payload JWT dari HttpOnly cookie `auth_token`
 * atau header `Authorization: Bearer <token>`.
 */
export async function getAuthenticatedUser(
  req: NextRequest
): Promise<SessionPayload | null> {
  const cookieToken = req.cookies.get('auth_token')?.value;
  const authHeader = req.headers.get('authorization');
  const bearerToken = authHeader?.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : undefined;

  const token = cookieToken || bearerToken;
  if (!token) return null;

  return await verifyToken(token);
}

/**
 * Mengembalikan respons standar 401 Unauthorized.
 */
export function unauthorizedResponse(
  message = 'Akses ditolak. Silakan login terlebih dahulu.'
): NextResponse {
  return NextResponse.json({ success: false, message }, { status: 401 });
}

/**
 * Mengembalikan respons standar 403 Forbidden.
 */
export function forbiddenResponse(
  message = 'Anda tidak memiliki izin untuk mengakses resource ini.'
): NextResponse {
  return NextResponse.json({ success: false, message }, { status: 403 });
}
