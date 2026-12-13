import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getAuthenticatedUser,
  unauthorizedResponse,
} from "@/lib/auth";

// GET: Mengambil daftar pemesanan milik pengguna yang sedang login
export async function GET(request: NextRequest) {
  try {
    const userSession = await getAuthenticatedUser(request);
    if (!userSession) {
      return unauthorizedResponse();
    }

    const idPengguna = userSession.id_pengguna;

    const daftarPesanan = await prisma.pemesanan.findMany({
      where: {
        OR: [{ id_mentee: idPengguna }, { id_mentor: idPengguna }],
      },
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
        jadwal: true,
        sesi: {
          include: {
            invoice: true,
          },
        },
      },
      orderBy: {
        id_pemesanan: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      total: daftarPesanan.length,
      data: daftarPesanan,
    });
  } catch (error) {
    console.error("Error GET /api/requests:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data pemesanan" },
      { status: 500 }
    );
  }
}

// POST: Membuat pemesanan baru sekaligus validasi jadwal anti-bentrok
export async function POST(request: NextRequest) {
  try {
    const userSession = await getAuthenticatedUser(request);
    if (!userSession) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const { id_mentee, id_mentor, id_jadwal, jenis_imbalan, detail_imbalan } = body;

    if (
      id_mentee !== undefined &&
      Number(id_mentee) !== userSession.id_pengguna
    ) {
      return forbiddenResponse(
        "Tidak dapat membuat pemesanan atas nama pengguna lain."
      );
    }

    const idMentee = userSession.id_pengguna;

    if (!id_mentor || !id_jadwal || !jenis_imbalan || !detail_imbalan) {
      return NextResponse.json(
        { success: false, message: "Semua field pemesanan wajib diisi" },
        { status: 400 }
      );
    }

    if (idMentee === Number(id_mentor)) {
      return NextResponse.json(
        { success: false, message: "Tidak dapat memesan jadwal milik sendiri" },
        { status: 400 }
      );
    }

    // Transaksi atomik untuk mencegah bentrok jadwal (race condition)
    const hasilTransaksi = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const jadwal = await tx.jadwal.findUnique({
        where: { id_jadwal: Number(id_jadwal) },
      });

      if (!jadwal || jadwal.id_pengguna !== Number(id_mentor)) {
        throw new Error("JADWAL_TIDAK_DITEMUKAN");
      }

      if (!jadwal.status_tersedia) {
        throw new Error("JADWAL_BENTROK");
      }

      const bentrokAktif = await tx.pemesanan.findFirst({
        where: {
          id_jadwal: Number(id_jadwal),
          status: { in: ["Menunggu", "Disetujui"] },
        },
      });

      if (bentrokAktif) {
        throw new Error("JADWAL_BENTROK");
      }

      const pesananBaru = await tx.pemesanan.create({
        data: {
          id_mentee: idMentee,
          id_mentor: Number(id_mentor),
          id_jadwal: Number(id_jadwal),
          jenis_imbalan: String(jenis_imbalan),
          detail_imbalan: String(detail_imbalan),
          status: "Menunggu",
        },
      });

      // Kunci slot jadwal agar tidak bisa dipesan pengguna lain
      await tx.jadwal.update({
        where: { id_jadwal: Number(id_jadwal) },
        data: { status_tersedia: false },
      });

      return pesananBaru;
    });

    return NextResponse.json(
      {
        success: true,
        message: "Pemesanan berhasil dibuat dan slot jadwal telah dikunci",
        data: hasilTransaksi,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "JADWAL_TIDAK_DITEMUKAN") {
        return NextResponse.json(
          { success: false, message: "Jadwal mentor tidak ditemukan" },
          { status: 404 }
        );
      }
      if (error.message === "JADWAL_BENTROK") {
        return NextResponse.json(
          {
            success: false,
            message: "Jadwal sudah dipesan pengguna lain (bentrok). Silakan pilih slot lain.",
          },
          { status: 409 }
        );
      }
    }

    console.error("Error POST /api/requests:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan saat memproses pemesanan" },
      { status: 500 }
    );
  }
}