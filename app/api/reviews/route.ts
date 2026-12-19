import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  forbiddenResponse,
  getAuthenticatedUser,
  unauthorizedResponse,
} from '@/lib/auth';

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

// GET /api/reviews — Mengambil daftar ulasan (filter opsional ?sessionId=, ?mentorId=, ?skillId=)
export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(req.url);
    const sessionIdParam = searchParams.get('sessionId');
    const mentorIdParam = searchParams.get('mentorId');
    const skillIdParam = searchParams.get('skillId');

    const sessionId = sessionIdParam ? Number(sessionIdParam) : undefined;
    const mentorId = mentorIdParam ? Number(mentorIdParam) : undefined;
    const skillId = skillIdParam ? Number(skillIdParam) : undefined;

    if (
      (sessionId !== undefined && (!Number.isInteger(sessionId) || sessionId <= 0)) ||
      (mentorId !== undefined && (!Number.isInteger(mentorId) || mentorId <= 0)) ||
      (skillId !== undefined && (!Number.isInteger(skillId) || skillId <= 0))
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Parameter sessionId, mentorId, atau skillId tidak valid.',
        },
        { status: 400 }
      );
    }

    const reviews = await prisma.ulasan.findMany({
      where: {
        ...(sessionId !== undefined && { id_sesi: sessionId }),
        ...((mentorId !== undefined || skillId !== undefined) && {
          sesi: {
            pemesanan: {
              ...(mentorId !== undefined && { id_mentor: mentorId }),
              ...(skillId !== undefined && { id_skill: skillId }),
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
                    profil: { select: { nama_lengkap: true } },
                  },
                },
                mentor: {
                  select: {
                    id_pengguna: true,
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
      return unauthorizedResponse();
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, message: 'Body request harus berupa JSON yang valid.' },
        { status: 400 }
      );
    }

    const idSesi = Number(body.id_sesi ?? body.sessionId);
    const rating = Number(body.rating);
    const komentar = String(body.komentar ?? body.comment ?? '').trim();

    if (!Number.isInteger(idSesi) || idSesi <= 0) {
      return NextResponse.json(
        { success: false, message: 'ID sesi tidak valid.' },
        { status: 400 }
      );
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, message: 'Rating wajib berupa bilangan bulat antara 1 sampai 5.' },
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
      return forbiddenResponse(
        'Hanya mentee pada sesi terkait yang dapat memberikan ulasan.'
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
