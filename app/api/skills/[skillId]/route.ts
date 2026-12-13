import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/jwt';

type RouteContext = {
  params: Promise<{ skillId: string }>;
};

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

// GET /api/skills/[skillId] — Mengambil detail kelas beserta ulasan mentor
export async function GET(
  _req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  try {
    const { skillId } = await context.params;
    const idSkill = Number(skillId);

    if (Number.isNaN(idSkill)) {
      return NextResponse.json(
        { success: false, message: 'ID kelas tidak valid.' },
        { status: 400 }
      );
    }

    const skill = await prisma.skill.findUnique({
      where: { id_skill: idSkill },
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
    });

    if (!skill) {
      return NextResponse.json(
        { success: false, message: 'Kelas tidak ditemukan.' },
        { status: 404 }
      );
    }

    // Ambil ulasan untuk mentor pemilik kelas jika tersedia
    const rawReviews = skill.id_mentor
      ? await prisma.ulasan.findMany({
          where: {
            sesi: {
              pemesanan: {
                id_mentor: skill.id_mentor,
              },
            },
          },
          include: {
            sesi: {
              include: {
                pemesanan: {
                  include: {
                    mentee: {
                      select: {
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
        })
      : [];

    const reviews = rawReviews.map((rev) => ({
      id: String(rev.id_ulasan),
      reviewer:
        rev.sesi.pemesanan.mentee.profil?.nama_lengkap ||
        rev.sesi.pemesanan.mentee.email,
      rating: rev.rating,
      comment: rev.komentar,
      date: 'Sesi Selesai',
    }));

    const avg =
      reviews.length > 0
        ? (
            reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length
          ).toFixed(1)
        : null;

    return NextResponse.json(
      {
        success: true,
        data: {
          skillId: String(skill.id_skill),
          id_skill: skill.id_skill,
          category: skill.kategori,
          title: skill.nama_skill,
          author:
            skill.mentor?.profil?.nama_lengkap ||
            skill.mentor?.email ||
            'Mentor Ruang Berbagi',
          authorImage: skill.mentor?.profil?.foto || null,
          averageRating: avg ? `${avg}/5` : 'Belum ada rating',
          description: skill.deskripsi ?? '',
          terms: skill.syarat ?? [],
          paymentMethod: skill.metode_pembayaran ?? '',
          status: skill.status,
          id_mentor: skill.id_mentor,
          reviews,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[GET /api/skills/[skillId] Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil detail kelas.' },
      { status: 500 }
    );
  }
}

// PUT /api/skills/[skillId] — Memperbarui kelas milik mentor yang sedang login
export async function PUT(
  req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  try {
    const userSession = await getAuthenticatedUser(req);
    if (!userSession) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' },
        { status: 401 }
      );
    }

    const { skillId } = await context.params;
    const idSkill = Number(skillId);

    if (Number.isNaN(idSkill)) {
      return NextResponse.json(
        { success: false, message: 'ID kelas tidak valid.' },
        { status: 400 }
      );
    }

    const existing = await prisma.skill.findUnique({
      where: { id_skill: idSkill },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'Kelas tidak ditemukan.' },
        { status: 404 }
      );
    }

    if (existing.id_mentor !== userSession.id_pengguna) {
      return NextResponse.json(
        { success: false, message: 'Anda tidak memiliki izin mengubah kelas ini.' },
        { status: 403 }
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

    const updated = await prisma.skill.update({
      where: { id_skill: idSkill },
      data: {
        nama_skill: title,
        kategori: category,
        deskripsi: description,
        syarat: terms,
        metode_pembayaran: paymentMethod,
        status,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message:
          status === 'DRAFT'
            ? 'Perubahan draf kelas berhasil disimpan.'
            : `Kelas "${updated.nama_skill}" berhasil diperbarui.`,
        data: {
          skillId: String(updated.id_skill),
          id_skill: updated.id_skill,
          title: updated.nama_skill,
          category: updated.kategori,
          description: updated.deskripsi ?? '',
          terms: updated.syarat,
          paymentMethod: updated.metode_pembayaran,
          status: updated.status,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[PUT /api/skills/[skillId] Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui kelas.' },
      { status: 500 }
    );
  }
}

// DELETE /api/skills/[skillId] — Menghapus kelas milik mentor yang sedang login
export async function DELETE(
  req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  try {
    const userSession = await getAuthenticatedUser(req);
    if (!userSession) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' },
        { status: 401 }
      );
    }

    const { skillId } = await context.params;
    const idSkill = Number(skillId);

    if (Number.isNaN(idSkill)) {
      return NextResponse.json(
        { success: false, message: 'ID kelas tidak valid.' },
        { status: 400 }
      );
    }

    const existing = await prisma.skill.findUnique({
      where: { id_skill: idSkill },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'Kelas tidak ditemukan.' },
        { status: 404 }
      );
    }

    if (existing.id_mentor !== userSession.id_pengguna) {
      return NextResponse.json(
        { success: false, message: 'Anda tidak memiliki izin menghapus kelas ini.' },
        { status: 403 }
      );
    }

    await prisma.skill.delete({
      where: { id_skill: idSkill },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Kelas berhasil dihapus.',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[DELETE /api/skills/[skillId] Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal menghapus kelas.' },
      { status: 500 }
    );
  }
}
