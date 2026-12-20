import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import {
  forbiddenResponse,
  getAuthenticatedUser,
  unauthorizedResponse,
} from '@/lib/auth';

type RouteContext = {
  params: Promise<{ id: string }>;
};

type NormalizedStatus = 'Disetujui' | 'Ditolak' | 'Dibatalkan';

function normalizeTargetStatus(raw: unknown): NormalizedStatus | null {
  const value = String(raw ?? '').trim().toLowerCase();
  if (value === 'disetujui' || value === 'active' || value === 'approved') {
    return 'Disetujui';
  }
  if (value === 'ditolak' || value === 'rejected') {
    return 'Ditolak';
  }
  if (value === 'dibatalkan' || value === 'cancelled' || value === 'canceled') {
    return 'Dibatalkan';
  }
  return null;
}

// PATCH /api/requests/[id] — Memperbarui status pemesanan (FR-04) & membuat Sesi otomatis saat disetujui
export async function PATCH(
  req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  try {
    const userSession = await getAuthenticatedUser(req);
    if (!userSession) {
      return unauthorizedResponse();
    }

    const { id } = await context.params;
    const idPemesanan = Number(id);

    if (Number.isNaN(idPemesanan) || idPemesanan <= 0) {
      return NextResponse.json(
        { success: false, message: 'ID pemesanan tidak valid.' },
        { status: 400 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, message: 'Body request harus berupa JSON yang valid.' },
        { status: 400 }
      );
    }

    const targetStatus = normalizeTargetStatus(body.status);
    if (!targetStatus) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Status tidak valid. Gunakan "Disetujui" (Active), "Ditolak" (Rejected), atau "Dibatalkan" (Cancelled).',
        },
        { status: 400 }
      );
    }

    const linkPertemuan =
      typeof body.link_pertemuan === 'string' && body.link_pertemuan.trim() !== ''
        ? body.link_pertemuan.trim()
        : null;

    const existing = await prisma.pemesanan.findUnique({
      where: { id_pemesanan: idPemesanan },
      include: { sesi: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'Data pemesanan tidak ditemukan.' },
        { status: 404 }
      );
    }

    // Validasi otorisasi berdasarkan peran pada transaksi pemesanan
    if (targetStatus === 'Disetujui' || targetStatus === 'Ditolak') {
      if (existing.id_mentor !== userSession.id_pengguna) {
        return forbiddenResponse(
          'Hanya mentor tujuan yang dapat menyetujui atau menolak pemesanan ini.'
        );
      }
    } else if (targetStatus === 'Dibatalkan') {
      if (existing.id_mentee !== userSession.id_pengguna) {
        return forbiddenResponse(
          'Hanya mentee pembuat pesanan yang dapat membatalkan pemesanan ini.'
        );
      }
    }

    // Hanya pesanan berstatus Menunggu / Pending yang dapat diubah statusnya
    if (existing.status !== 'Menunggu' && existing.status !== 'Pending') {
      return NextResponse.json(
        {
          success: false,
          message: `Pemesanan berstatus "${existing.status}" tidak dapat diubah lagi.`,
        },
        { status: 409 }
      );
    }

    const hasil = await prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        const claimed = await tx.pemesanan.updateMany({
          where: {
            id_pemesanan: idPemesanan,
            status: { in: ['Menunggu', 'Pending'] },
          },
          data: { status: targetStatus },
        });

        if (claimed.count === 0) {
          throw new Error('STATUS_SUDAH_BERUBAH');
        }

        const updatedBooking = await tx.pemesanan.findUnique({
          where: { id_pemesanan: idPemesanan },
        });

        let createdSession = existing.sesi;

        if (targetStatus === 'Disetujui') {
          // Pastikan jadwal tetap terkunci dan buat record Sesi secara atomik
          await tx.jadwal.update({
            where: { id_jadwal: existing.id_jadwal },
            data: { status_tersedia: false },
          });

          if (!createdSession) {
            createdSession = await tx.sesi.create({
              data: {
                id_pemesanan: idPemesanan,
                link_pertemuan: linkPertemuan,
                status_sesi: 'Berjalan',
              },
            });
          }
        } else {
          // Jika ditolak atau dibatalkan, lepaskan kembali slot jadwal hanya jika tidak ada pesanan aktif lain
          const activeOtherBooking = await tx.pemesanan.findFirst({
            where: {
              id_jadwal: existing.id_jadwal,
              id_pemesanan: { not: idPemesanan },
              status: { in: ['Menunggu', 'Pending', 'Disetujui', 'Active'] },
            },
            select: { id_pemesanan: true },
          });

          if (!activeOtherBooking) {
            await tx.jadwal.update({
              where: { id_jadwal: existing.id_jadwal },
              data: { status_tersedia: true },
            });
          }
        }

        return {
          pemesanan: updatedBooking,
          sesi: createdSession,
        };
      }
    );

    const message =
      targetStatus === 'Disetujui'
        ? 'Pemesanan disetujui dan sesi mentoring telah dibuat.'
        : targetStatus === 'Ditolak'
        ? 'Pemesanan ditolak dan slot jadwal telah dibuka kembali.'
        : 'Pemesanan dibatalkan dan slot jadwal telah dibuka kembali.';

    return NextResponse.json(
      {
        success: true,
        message,
        data: hasil,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === 'STATUS_SUDAH_BERUBAH') {
      return NextResponse.json(
        {
          success: false,
          message: 'Status pemesanan sudah berubah dan tidak dapat dimodifikasi lagi.',
        },
        { status: 409 }
      );
    }
    console.error('[PATCH /api/requests/[id] Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui status pemesanan.' },
      { status: 500 }
    );
  }
}
