import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';


interface RegisterInput {
  email: string;
  password: string;
  umur: number;
  nama: string;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    // 1. Parse JSON dari NextRequest dengan aman
    const rawBody = (await req.json().catch(() => null)) as
      | Partial<RegisterInput>
      | null;

    if (!rawBody || typeof rawBody !== 'object') {
      return NextResponse.json(
        {
          success: false,
          message: 'Body request harus berupa JSON yang valid.',
        },
        { status: 400 }
      );
    }

    const email = typeof rawBody.email === 'string' ? rawBody.email.trim().toLowerCase() : '';
    const password = typeof rawBody.password === 'string' ? rawBody.password : '';
    const umur = Number(rawBody.umur);
    const nama = typeof rawBody.nama === 'string' ? rawBody.nama.trim() : '';

    // 2. Validasi kelengkapan kolom & tipe bilangan bulat untuk umur
    if (!email || !password || !nama || !Number.isInteger(umur)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Kolom email, password, umur (bilangan bulat), dan nama wajib diisi dengan benar.',
        },
        { status: 400 }
      );
    }

    // Validasi format email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Format email tidak valid.' },
        { status: 400 }
      );
    }

    // Validasi kekuatan password
    if (password.length < 8) {
      return NextResponse.json(
        { success: false, message: 'Password minimal harus terdiri dari 8 karakter.' },
        { status: 400 }
      );
    }

    // Validasi aturan bisnis: umur minimal 17 tahun
    if (umur < 17) {
      return NextResponse.json(
        {
          success: false,
          message: 'Pendaftaran ditolak. Pengguna harus berusia minimal 17 tahun.',
        },
        { status: 400 }
      );
    }

    // 3. Cek duplikasi email
    const existingPengguna = await prisma.pengguna.findUnique({
      where: { email },
    });

    if (existingPengguna) {
      return NextResponse.json(
        {
          success: false,
          message: 'Email sudah terdaftar. Silakan gunakan email lain atau login.',
        },
        { status: 409 }
      );
    }

    // 4. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Simpan ke tabel Pengguna & Profil dalam satu transaksi
    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const penggunaBaru = await tx.pengguna.create({
        data: {
          email: email,
          password: hashedPassword,
          umur: umur,
          status_akun: 'ACTIVE',
        },
      });

      const profilBaru = await tx.profil.create({
        data: {
          id_pengguna: penggunaBaru.id_pengguna,
          nama_lengkap: nama,
          foto: null,
          bio: '',
        },
      });

      return { penggunaBaru, profilBaru };
    });

    // 6. Kembalikan respons sukses dengan NextResponse.json()
    return NextResponse.json(
      {
        success: true,
        message: 'Registrasi berhasil.',
        data: {
          id_pengguna: result.penggunaBaru.id_pengguna,
          email: result.penggunaBaru.email,
          umur: result.penggunaBaru.umur,
          nama_lengkap: result.profilBaru.nama_lengkap,
          status_akun: result.penggunaBaru.status_akun,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[Register Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan internal pada server.' },
      { status: 500 }
    );
  }
};