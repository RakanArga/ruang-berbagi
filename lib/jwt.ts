import { SignJWT, jwtVerify } from 'jose';

const secretKey = process.env.JWT_SECRET || 'kunci_rahasia_ruang_berbagi_default';
const encodedKey = new TextEncoder().encode(secretKey);

export interface SessionPayload {
  id_pengguna: number;
  email: string;
  role: 'ADMIN' | 'USER';
}

// Membuat JWT Token (berlaku 1 hari)
export async function signToken(payload: SessionPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1d')
    .sign(encodedKey);
}

// Memverifikasi JWT Token
export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, encodedKey);
    return payload as unknown as SessionPayload;
  } catch (error) {
    return null;
  }
}