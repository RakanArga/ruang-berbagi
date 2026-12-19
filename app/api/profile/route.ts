import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/auth';
import { Prisma } from '@prisma/client';

// GET /api/profile — Melihat data profil & skill pengguna yang sedang login
export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const userSession = await getAuthenticatedUser(req);
    if (!userSession) {
      return unauthorizedResponse();
    }

    const pengguna = await prisma.pengguna.findUnique({
      where: { id_pengguna: userSession.id_pengguna },
      select: {
        id_pengguna: true,
        email: true,
        umur: true,
        status_akun: true,
        profil: true,
        skills: true, // Mengambil relasi Many-to-Many _PenggunaToSkill
        jadwal: {
          orderBy: [{ tanggal: 'asc' }, { waktu_mulai: 'asc' }],
        },
      },
    });

    if (!pengguna) {
      return NextResponse.json(
        { success: false, message: 'Data pengguna tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Berhasil memuat data profil.',
        data: pengguna,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[GET Profile Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan saat memuat profil.' },
      { status: 500 }
    );
  }
}

// PUT /api/profile — Memperbarui informasi profil (nama, foto, bio) dan daftar Skill
export async function PUT(req: NextRequest): Promise<NextResponse> {
  try {
    const userSession = await getAuthenticatedUser(req);
    if (!userSession) {
      return unauthorizedResponse();
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, message: 'Body request harus berupa JSON yang valid.' },
        { status: 400 }
      );
    }

    const nama_lengkap =
      typeof body.nama_lengkap === 'string' ? body.nama_lengkap.trim() : '';
    const foto =
      body.foto === undefined
        ? undefined
        : body.foto === null || typeof body.foto === 'string'
        ? body.foto
        : undefined;
    const bio = typeof body.bio === 'string' ? body.bio : undefined;

    if (
      body.foto !== undefined &&
      body.foto !== null &&
      typeof body.foto !== 'string'
    ) {
      return NextResponse.json(
        { success: false, message: 'Format foto profil tidak valid.' },
        { status: 400 }
      );
    }

    let skillIds: number[] | undefined;
    if (body.skillIds !== undefined) {
      if (!Array.isArray(body.skillIds)) {
        return NextResponse.json(
          { success: false, message: 'skillIds harus berupa array angka.' },
          { status: 400 }
        );
      }
      const parsedIds = body.skillIds.map((id: unknown) => Number(id));
      if (parsedIds.some((id: number) => !Number.isInteger(id) || id <= 0)) {
        return NextResponse.json(
          { success: false, message: 'Semua ID skill harus berupa bilangan bulat positif.' },
          { status: 400 }
        );
      }
      skillIds = parsedIds;
    }

    // Validasi nama lengkap tidak boleh kosong
    if (!nama_lengkap) {
      return NextResponse.json(
        { success: false, message: 'Nama lengkap tidak boleh kosong.' },
        { status: 400 }
      );
    }

    // Jalankan pembaruan Profil & relasi Skill dalam satu transaksi
    const updatedData = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 1. Update atau buat Profil jika belum ada (upsert)
      const profil = await tx.profil.upsert({
        where: { id_pengguna: userSession.id_pengguna },
        update: {
          nama_lengkap,
          ...(foto !== undefined && { foto }),
          ...(bio !== undefined && { bio }),
        },
        create: {
          id_pengguna: userSession.id_pengguna,
          nama_lengkap,
          foto: foto ?? null,
          bio: bio ?? '',
        },
      });

      // 2. Sinkronisasi relasi Many-to-Many Skill jika skillIds dikirim
      if (Array.isArray(skillIds)) {
        await tx.pengguna.update({
          where: { id_pengguna: userSession.id_pengguna },
          data: {
            skills: {
              set: skillIds.map((id) => ({ id_skill: Number(id) })),
            },
          },
        });
      }

      return profil;
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Profil berhasil diperbarui.',
        data: updatedData,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[PUT Profile Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui profil.' },
      { status: 500 }
    );
  }
}