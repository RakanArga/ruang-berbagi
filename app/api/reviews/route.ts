import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/jwt';

const PROFANITY_LIST = [
  'anjing',
  'anjir',
  'bangsat',
  'bajingan',
  'babi',
  'brengsek',
  'goblok',
  'tolol',
  'bodoh',
  'idiot',
  'kampret',
  'keparat',
  'kontol',
  'memek',
  'ngentot',
  'pepek',
  'setan',
  'sialan',
  'tai',
  'fuck',
  'shit',
  'bitch',
  'asshole',
  'bastard',
];

function containsProfanity(text: string): boolean {
  const normalized = text.toLowerCase();
  return PROFANITY_LIST.some((word) => {
    const regex = new RegExp(`\\b${word}\\b`, 'i');
    return regex.test(normalized);
  });
}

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

// GET /api/reviews — Mengambil daftar ulasan (filter opsional ?sessionId= atau ?mentorId=)
export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(req.url);
    const sessionIdParam = searchParams.get('sessionId');
    const mentorIdParam = searchParams.get('mentorId');

    const reviews = await prisma.ulasan.findMany({
      where: {
        ...(sessionIdParam && { id_sesi: Number(sessionIdParam) }),
        ...(mentorIdParam && {
          sesi: {
            pemesanan: {
              id_mentor: Number(mentorIdParam),
            },
          },
        }),
      },
      include: {
        sesi: {
          include: {
            pemesanan: {
              include: {
                mentee: {
                  select: {
                    id_pengguna: true,
                    email: true,
                    profil: { select: { nama_lengkap: true } },
                  },
                },
                mentor: {
                  select: {
                    id_pengguna: true,
                    email: true,
                    profil: { select: { nama_lengkap: true } },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { id_ulasan: 'desc' },
    });

    return NextResponse.json(
      {
        success: true,
        total: reviews.length,
        data: reviews,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[GET /api/reviews Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil data ulasan.' },
      { status: 500 }
    );
  }
}

// POST /api/reviews — Mengirim ulasan & rating untuk sesi yang sudah Selesai (FR-08)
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
    const idSesi = Number(body.id_sesi ?? body.sessionId);
    const rating = Number(body.rating);
    const komentar = String(body.komentar ?? body.comment ?? '').trim();

    if (Number.isNaN(idSesi) || idSesi <= 0) {
      return NextResponse.json(
        { success: false, message: 'ID sesi tidak valid.' },
        { status: 400 }
      );
    }

    if (Number.isNaN(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, message: 'Rating wajib bernilai antara 1 sampai 5.' },
        { status: 400 }
      );
    }

    // Filter kata tidak pantas (FR-08)
    if (komentar && containsProfanity(komentar)) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Komentar mengandung kata yang tidak pantas. Mohon gunakan bahasa yang sopan.',
        },
        { status: 400 }
      );
    }

    const sesi = await prisma.sesi.findUnique({
      where: { id_sesi: idSesi },
      include: {
        pemesanan: true,
        ulasan: true,
      },
    });

    if (!sesi) {
      return NextResponse.json(
        { success: false, message: 'Sesi mentoring tidak ditemukan.' },
        { status: 404 }
      );
    }

    if (sesi.pemesanan.id_mentee !== userSession.id_pengguna) {
      return NextResponse.json(
        {
          success: false,
          message: 'Hanya mentee pada sesi terkait yang dapat memberikan ulasan.',
        },
        { status: 403 }
      );
    }

    const isCompleted =
      sesi.status_sesi === 'Selesai' || sesi.status_sesi === 'Completed';
    if (!isCompleted) {
      return NextResponse.json(
        {
          success: false,
          message: 'Ulasan hanya dapat dikirim setelah sesi berstatus Selesai.',
        },
        { status: 400 }
      );
    }

    if (sesi.ulasan) {
      return NextResponse.json(
        {
          success: false,
          message: 'Sesi ini sudah memiliki ulasan.',
        },
        { status: 409 }
      );
    }

    const created = await prisma.ulasan.create({
      data: {
        id_sesi: idSesi,
        rating: Math.round(rating),
        komentar,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Ulasan berhasil dikirim.',
        data: created,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[POST /api/reviews Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan ulasan.' },
      { status: 500 }
    );
  }
}
