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

// GET /api/reports — Mengambil riwayat laporan milik pengguna yang sedang login (FR-11)
export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const userSession = await getAuthenticatedUser(req);
    if (!userSession) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' },
        { status: 401 }
      );
    }

    const reports = await prisma.laporan.findMany({
      where: { id_pelapor: userSession.id_pengguna },
      orderBy: { id_laporan: 'desc' },
    });

    const mapped = reports.map((rep) => ({
      id: `LAP-${String(rep.id_laporan).padStart(3, '0')}`,
      id_laporan: rep.id_laporan,
      kategori: rep.kategori_masalah,
      deskripsi: rep.deskripsi,
      status: rep.status_laporan,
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
    console.error('[GET /api/reports Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat riwayat laporan.' },
      { status: 500 }
    );
  }
}

// POST /api/reports — Mengirim laporan masalah/pengguna (FR-11)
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
    const kategori = String(body.kategori_masalah ?? body.kategori ?? '').trim();
    const rawDeskripsi = String(body.deskripsi ?? '').trim();
    const targetUser = String(body.targetUser ?? '').trim();

    if (!kategori || !rawDeskripsi) {
      return NextResponse.json(
        {
          success: false,
          message: 'Kategori masalah dan deskripsi laporan wajib diisi.',
        },
        { status: 400 }
      );
    }

    const deskripsiFinal = targetUser
      ? `[Terlapor: ${targetUser}] ${rawDeskripsi}`
      : rawDeskripsi;

    const created = await prisma.laporan.create({
      data: {
        id_pelapor: userSession.id_pengguna,
        kategori_masalah: kategori,
        deskripsi: deskripsiFinal,
        status_laporan: 'Submitted',
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Laporan berhasil dikirim dan tersimpan.',
        data: {
          id: `LAP-${String(created.id_laporan).padStart(3, '0')}`,
          id_laporan: created.id_laporan,
          kategori: created.kategori_masalah,
          deskripsi: created.deskripsi,
          status: created.status_laporan,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[POST /api/reports Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal mengirim laporan.' },
      { status: 500 }
    );
  }
}
