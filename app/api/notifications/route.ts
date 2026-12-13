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

// GET /api/notifications — Mengambil daftar notifikasi & pengingat jadwal aktif (FR-09)
export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const userSession = await getAuthenticatedUser(req);
    if (!userSession) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' },
        { status: 401 }
      );
    }

    // Sinkronisasi pengingat browser-based untuk pemesanan berstatus Active/Disetujui
    const activeBookings = await prisma.pemesanan.findMany({
      where: {
        OR: [
          { id_mentee: userSession.id_pengguna },
          { id_mentor: userSession.id_pengguna },
        ],
        status: { in: ['Active', 'Disetujui'] },
      },
      include: {
        jadwal: true,
        mentor: { select: { profil: { select: { nama_lengkap: true } } } },
        mentee: { select: { profil: { select: { nama_lengkap: true } } } },
      },
    });

    if (activeBookings.length > 0) {
      const existingNotifs = await prisma.notifikasi.findMany({
        where: { id_pengguna: userSession.id_pengguna },
        select: { isi_pengingat: true },
      });
      const existingMessages = new Set(
        existingNotifs.map((n) => n.isi_pengingat)
      );

      for (const booking of activeBookings) {
        const tanggalStr = booking.jadwal.tanggal.toISOString().split('T')[0];
        const partnerName =
          booking.id_mentee === userSession.id_pengguna
            ? booking.mentor.profil?.nama_lengkap || 'Mentor'
            : booking.mentee.profil?.nama_lengkap || 'Mentee';
        const reminderMessage = `Pengingat jadwal sesi #${booking.id_pemesanan} bersama ${partnerName} pada ${tanggalStr}.`;

        if (!existingMessages.has(reminderMessage)) {
          await prisma.notifikasi.create({
            data: {
              id_pengguna: userSession.id_pengguna,
              isi_pengingat: reminderMessage,
              status_baca: false,
            },
          });
          existingMessages.add(reminderMessage);
        }
      }
    }

    const notifications = await prisma.notifikasi.findMany({
      where: { id_pengguna: userSession.id_pengguna },
      orderBy: { waktu_kirim: 'desc' },
    });

    const mapped = notifications.map((notif) => ({
      id: notif.id_notifikasi,
      title: 'Pengingat Jadwal Mentoring',
      message: notif.isi_pengingat,
      time: notif.waktu_kirim.toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      isRead: notif.status_baca,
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
    console.error('[GET /api/notifications Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat notifikasi.' },
      { status: 500 }
    );
  }
}

// PATCH /api/notifications — Menandai notifikasi sebagai sudah dibaca (Unread -> Read)
export async function PATCH(req: NextRequest): Promise<NextResponse> {
  try {
    const userSession = await getAuthenticatedUser(req);
    if (!userSession) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const markAll = Boolean(body.markAll);
    const idNotifikasi = body.id ? Number(body.id) : undefined;

    if (markAll) {
      await prisma.notifikasi.updateMany({
        where: {
          id_pengguna: userSession.id_pengguna,
          status_baca: false,
        },
        data: { status_baca: true },
      });

      return NextResponse.json(
        { success: true, message: 'Semua notifikasi ditandai sudah dibaca.' },
        { status: 200 }
      );
    }

    if (!idNotifikasi || Number.isNaN(idNotifikasi)) {
      return NextResponse.json(
        { success: false, message: 'ID notifikasi tidak valid.' },
        { status: 400 }
      );
    }

    const updated = await prisma.notifikasi.updateMany({
      where: {
        id_notifikasi: idNotifikasi,
        id_pengguna: userSession.id_pengguna,
      },
      data: { status_baca: true },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { success: false, message: 'Notifikasi tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, message: 'Notifikasi ditandai sudah dibaca.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('[PATCH /api/notifications Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui status notifikasi.' },
      { status: 500 }
    );
  }
}
