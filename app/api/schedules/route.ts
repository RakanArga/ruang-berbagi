import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { verifyToken } from '@/lib/jwt';

const prisma = new PrismaClient();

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

// GET /api/schedules — Melihat daftar jadwal (bisa difilter dengan ?mentorId=1&availableOnly=true)
export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(req.url);
    const mentorIdParam = searchParams.get('mentorId');
    const availableOnly = searchParams.get('availableOnly') === 'true';

    // Jika mentorId tidak dikirim di query, ambil jadwal milik user yang sedang login
    let targetUserId: number | undefined;
    if (mentorIdParam) {
      targetUserId = Number(mentorIdParam);
    } else {
      const userSession = await getAuthenticatedUser(req);
      if (userSession) {
        targetUserId = userSession.id_pengguna;
      }
    }

    const schedules = await prisma.jadwal.findMany({
      where: {
        ...(targetUserId && { id_pengguna: targetUserId }),
        ...(availableOnly && { status_tersedia: true }),
      },
      orderBy: [{ tanggal: 'asc' }, { waktu_mulai: 'asc' }],
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Berhasil mengambil daftar jadwal.',
        data: schedules,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[GET Schedules Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil data jadwal.' },
      { status: 500 }
    );
  }
}

// POST /api/schedules — Menambah slot jadwal baru + validasi anti-bentrok (overlap)
export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const userSession = await getAuthenticatedUser(req);
    if (!userSession) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    // Format ekspektasi: tanggal: "2026-12-15", waktu_mulai: "09:00", waktu_selesai: "11:00"
    // atau ISO DateTime penuh: "2026-12-15T09:00:00.000Z"
    const { tanggal, waktu_mulai, waktu_selesai, status_tersedia } = body;

    if (!tanggal || !waktu_mulai || !waktu_selesai) {
      return NextResponse.json(
        {
          success: false,
          message: 'Kolom tanggal, waktu_mulai, dan waktu_selesai wajib diisi.',
        },
        { status: 400 }
      );
    }

    // Parsing tanggal & jam ke objek Date agar kompatibel dengan kolom Date/Time PostgreSQL Prisma
    const dateObj = new Date(`${tanggal}T00:00:00.000Z`);
    const startObj = waktu_mulai.includes('T')
      ? new Date(waktu_mulai)
      : new Date(`1970-01-01T${waktu_mulai}:00.000Z`);
    const endObj = waktu_selesai.includes('T')
      ? new Date(waktu_selesai)
      : new Date(`1970-01-01T${waktu_selesai}:00.000Z`);

    if (isNaN(dateObj.getTime()) || isNaN(startObj.getTime()) || isNaN(endObj.getTime())) {
      return NextResponse.json(
        { success: false, message: 'Format tanggal atau waktu tidak valid.' },
        { status: 400 }
      );
    }

    // Validasi logis: waktu selesai harus setelah waktu mulai
    if (endObj <= startObj) {
      return NextResponse.json(
        {
          success: false,
          message: 'Waktu selesai harus lebih besar daripada waktu mulai.',
        },
        { status: 400 }
      );
    }

    // Cek bentrok jadwal (Overlap Detection) pada tanggal dan pengguna yang sama:
    // Rumus irisan: existing.waktu_mulai < new.waktu_selesai AND existing.waktu_selesai > new.waktu_mulai
    const conflictingSchedule = await prisma.jadwal.findFirst({
      where: {
        id_pengguna: userSession.id_pengguna,
        tanggal: dateObj,
        AND: [
          { waktu_mulai: { lt: endObj } },
          { waktu_selesai: { gt: startObj } },
        ],
      },
    });

    if (conflictingSchedule) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Jadwal bentrok dengan slot waktu yang sudah ada (atau sedang di-blacklist/dipesan) pada tanggal tersebut.',
        },
        { status: 409 }
      );
    }

    // Simpan slot jadwal baru
    //Catatan: jika status_tersedia = false, slot ini berfungsi sebagai Blacklist / Blokir Jadwal
    const newSchedule = await prisma.jadwal.create({
      data: {
        id_pengguna: userSession.id_pengguna,
        tanggal: dateObj,
        waktu_mulai: startObj,
        waktu_selesai: endObj,
        status_tersedia: status_tersedia !== undefined ? Boolean(status_tersedia) : true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: newSchedule.status_tersedia
          ? 'Slot jadwal ketersediaan berhasil ditambahkan.'
          : 'Slot waktu berhasil diblokir (blacklist jadwal).',
        data: newSchedule,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[POST Schedules Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan internal saat menyimpan jadwal.' },
      { status: 500 }
    );
  }
}