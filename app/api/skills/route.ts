import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/jwt';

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

// GET /api/skills — Mengambil daftar kelas/skill (mendukung ?mine=true, ?q=, ?kategori=)
export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(req.url);
    const mine = searchParams.get('mine') === 'true';
    const keyword = searchParams.get('q')?.trim() || '';
    const kategori = searchParams.get('kategori')?.trim() || '';

    let mentorFilterId: number | undefined;
    if (mine) {
      const userSession = await getAuthenticatedUser(req);
      if (!userSession) {
        return NextResponse.json(
          { success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' },
          { status: 401 }
        );
      }
      mentorFilterId = userSession.id_pengguna;
    }

    const skills = await prisma.skill.findMany({
      where: {
        ...(mentorFilterId !== undefined
          ? { id_mentor: mentorFilterId }
          : { status: 'PUBLISHED' }),
        ...(keyword && {
          nama_skill: { contains: keyword, mode: 'insensitive' },
        }),
        ...(kategori && kategori !== 'Semua' && {
          kategori: { equals: kategori },
        }),
      },
      include: {
        mentor: {
          select: {
            id_pengguna: true,
            email: true,
            profil: {
              select: {
                nama_lengkap: true,
                foto: true,
              },
            },
          },
        },
      },
      orderBy: { id_skill: 'desc' },
    });

    const mapped = skills.map((skill) => ({
      skillId: String(skill.id_skill),
      id_skill: skill.id_skill,
      title: skill.nama_skill,
      category: skill.kategori,
      description: skill.deskripsi ?? '',
      terms: skill.syarat ?? [],
      paymentMethod: skill.metode_pembayaran ?? '',
      status: skill.status,
      id_mentor: skill.id_mentor,
      author:
        skill.mentor?.profil?.nama_lengkap ||
        skill.mentor?.email ||
        'Mentor Ruang Berbagi',
      authorImage: skill.mentor?.profil?.foto || null,
    }));

    return NextResponse.json(
      {
        success: true,
        total: mapped.length,
        data: mapped,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[GET /api/skills Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil daftar kelas.' },
      { status: 500 }
    );
  }
}

// POST /api/skills — Membuat kelas/skill baru (DRAFT atau PUBLISHED)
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
    const title = String(body.title ?? body.nama_skill ?? '').trim();
    const category = String(body.category ?? body.kategori ?? 'Umum').trim() || 'Umum';
    const description = String(body.description ?? body.deskripsi ?? '').trim();
    const paymentMethod = String(
      body.paymentMethod ?? body.metode_pembayaran ?? ''
    ).trim();
    const status = body.status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED';

    const rawTerms: unknown[] = Array.isArray(body.terms)
      ? body.terms
      : Array.isArray(body.syarat)
      ? body.syarat
      : [];
    const terms = rawTerms
      .map((item) => String(item).trim())
      .filter((item) => item !== '');

    if (!title) {
      return NextResponse.json(
        { success: false, message: 'Judul Kelas wajib diisi.' },
        { status: 400 }
      );
    }

    if (status === 'PUBLISHED') {
      if (terms.length === 0) {
        return NextResponse.json(
          { success: false, message: 'Minimal satu Syarat & Ketentuan harus diisi.' },
          { status: 400 }
        );
      }
      if (!paymentMethod) {
        return NextResponse.json(
          { success: false, message: 'Metode Pembayaran wajib diisi sebelum publikasi.' },
          { status: 400 }
        );
      }
    }

    const created = await prisma.skill.create({
      data: {
        id_mentor: userSession.id_pengguna,
        nama_skill: title,
        kategori: category,
        deskripsi: description,
        syarat: terms,
        metode_pembayaran: paymentMethod,
        status,
        pengguna: {
          connect: { id_pengguna: userSession.id_pengguna },
        },
      },
      include: {
        mentor: {
          select: {
            id_pengguna: true,
            email: true,
            profil: { select: { nama_lengkap: true, foto: true } },
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message:
          status === 'DRAFT'
            ? 'Draf kelas berhasil disimpan.'
            : `Kelas "${created.nama_skill}" berhasil dipublikasikan.`,
        data: {
          skillId: String(created.id_skill),
          id_skill: created.id_skill,
          title: created.nama_skill,
          category: created.kategori,
          description: created.deskripsi ?? '',
          terms: created.syarat,
          paymentMethod: created.metode_pembayaran,
          status: created.status,
          id_mentor: created.id_mentor,
          author:
            created.mentor?.profil?.nama_lengkap ||
            created.mentor?.email ||
            'Mentor Ruang Berbagi',
          authorImage: created.mentor?.profil?.foto || null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[POST /api/skills Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan kelas.' },
      { status: 500 }
    );
  }
}
