import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { signToken } from '@/lib/jwt'; // Sesuaikan path import dengan struktur folder Anda

const prisma = new PrismaClient();

interface LoginInput {
  email: string;
  password: string;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    // 1. Parse request body
    const body: LoginInput = await req.json();
    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    // 2. Validasi input wajib
    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email dan password wajib diisi.' },
        { status: 400 }
      );
    }

    // 3. Cari pengguna di database beserta relasi Profil dan Admin
    const pengguna = await prisma.pengguna.findUnique({
      where: { email },
      include: {
        profil: true,
        Admin: true,
      },
    });

    if (!pengguna) {
      return NextResponse.json(
        { success: false, message: 'Email atau password salah.' },
        { status: 401 }
      );
    }

    // 4. Cek apakah akun sedang diblokir atau dinonaktifkan oleh Admin
    if (pengguna.status_akun === 'DIBLOKIR' || pengguna.status_akun === 'NONAKTIF') {
      return NextResponse.json(
        {
          success: false,
          message: 'Akun Anda sedang ditangguhkan atau diblokir oleh Admin.',
        },
        { status: 403 }
      );
    }

    // 5. Verifikasi kecocokan password
    const isPasswordValid = await bcrypt.compare(password, pengguna.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, message: 'Email atau password salah.' },
        { status: 401 }
      );
    }

    // 6. Tentukan role pengguna (apakah terdaftar di tabel Admin)
    const isAdmin = Boolean(pengguna.Admin);
    const role = isAdmin ? 'ADMIN' : 'USER';

    // 7. Buat JWT Token
    const token = await signToken({
      id_pengguna: pengguna.id_pengguna,
      email: pengguna.email,
      role,
    });

    // Ambil nama lengkap dari relasi Profil (mendukung relasi 1-to-1 maupun array)
    const namaLengkap = Array.isArray(pengguna.profil)
      ? pengguna.profil[0]?.nama_lengkap
      : (pengguna.profil as any)?.nama_lengkap;

    // 8. Siapkan respons JSON & pasang HttpOnly Cookie
    const response = NextResponse.json(
      {
        success: true,
        message: 'Login berhasil.',
        token, // Dikirim juga di JSON agar mudah diuji lewat Postman/Thunder Client
        user: {
          id_pengguna: pengguna.id_pengguna,
          email: pengguna.email,
          nama_lengkap: namaLengkap || '',
          role,
        },
      },
      { status: 200 }
    );

    response.cookies.set('auth_token', token, {
      httpOnly: true, // Tidak bisa dicuri lewat XSS JavaScript browser
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // Berlaku 1 hari (dalam detik)
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('[Login Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan internal pada server.' },
      { status: 500 }
    );
  }
}