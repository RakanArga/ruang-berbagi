import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/jwt';
import { Prisma } from '@prisma/client';


// Helper untuk mengambil payload user dari Cookie atau Header Bearer
async function getAuthenticatedUser(req: NextRequest) {
  const cookieToken = req.cookies.get('auth_token')?.value;
  const authHeader = req.headers.get('authorization');
  const bearerToken = authHeader?.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : undefined;

  const token = cookieToken || bearerToken;
  if (!token) return null;

  return await verifyToken(token);
}

// GET /api/profile — Melihat data profil & skill pengguna yang sedang login
export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const userSession = await getAuthenticatedUser(req);
    if (!userSession) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' },
        { status: 401 }
      );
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

    // [SIMULASI MISMATCH - Response] Mengubah tipe data & menghilangkan field wajib (profil)
    return NextResponse.json(
      {
        success: true,
        message: 'Berhasil memuat data profil (simulasi mismatch).',
        data: {
          id_pengguna: pengguna.id_pengguna,
          email: pengguna.email,
          umur: String(pengguna.umur), // Mismatch: seharusnya number, dikirim string
          status_akun: pengguna.status_akun,
          // Mismatch: field `profil` dihilangkan & diganti `profile_data`
          profile_data: pengguna.profil,
          skills: 'React, TypeScript', // Mismatch: seharusnya array, dikirim string
          jadwal: pengguna.jadwal,
        },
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
      return NextResponse.json(
        { success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const nama_lengkap = body.nama_lengkap?.trim();
    const foto = body.foto;
    const bio = body.bio;
    const skillIds: number[] | undefined = body.skillIds;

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