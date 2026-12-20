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
        skill: {
          select: {
            id_skill: true,
            nama_skill: true,
            kategori: true,
          },
        },
        sesi: {
          include: {
            invoice: true,
            ulasan: {
              select: {
                id_ulasan: true,
                rating: true,
              },
            },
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

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Body request harus berupa JSON yang valid" },
        { status: 400 }
      );
    }

    const { id_mentee, id_mentor, id_jadwal, id_skill, jenis_imbalan, detail_imbalan } = body;

    if (
      id_mentee !== undefined &&
      Number(id_mentee) !== userSession.id_pengguna
    ) {
      return forbiddenResponse(
        "Tidak dapat membuat pemesanan atas nama pengguna lain."
      );
    }

    const idMentee = userSession.id_pengguna;
    const mentorId = Number(id_mentor);
    const jadwalId = Number(id_jadwal);
    const skillId =
      id_skill !== undefined && id_skill !== null && id_skill !== ""
        ? Number(id_skill)
        : null;
    const normalizedRewardType = String(jenis_imbalan ?? "").trim().toLowerCase();
    const trimmedDetail = String(detail_imbalan ?? "").trim();

    if (
      !Number.isInteger(mentorId) ||
      mentorId <= 0 ||
      !Number.isInteger(jadwalId) ||
      jadwalId <= 0 ||
      (skillId !== null && (!Number.isInteger(skillId) || skillId <= 0)) ||
      !normalizedRewardType ||
      !trimmedDetail
    ) {
      return NextResponse.json(
        { success: false, message: "Semua field pemesanan wajib diisi dengan valid" },
        { status: 400 }
      );
    }

    if (!["money", "service", "skill_swap"].includes(normalizedRewardType)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Jenis imbalan tidak valid. Gunakan "money", "service", atau "skill_swap".',
        },
        { status: 400 }
      );
    }

    if (idMentee === mentorId) {
      return NextResponse.json(
        { success: false, message: "Tidak dapat memesan jadwal milik sendiri" },
        { status: 400 }
      );
    }

    // Transaksi atomik dengan row-level lock untuk mencegah bentrok jadwal (race condition)
    const hasilTransaksi = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 1. Kunci slot jadwal secara atomik terlebih dahulu (hanya berhasil jika masih tersedia)
      const claimed = await tx.jadwal.updateMany({
        where: {
          id_jadwal: jadwalId,
          id_pengguna: mentorId,
          status_tersedia: true,
        },
        data: { status_tersedia: false },
      });

      if (claimed.count === 0) {
        const jadwal = await tx.jadwal.findUnique({
          where: { id_jadwal: jadwalId },
          select: { id_jadwal: true, id_pengguna: true },
        });
        if (!jadwal || jadwal.id_pengguna !== mentorId) {
          throw new Error("JADWAL_TIDAK_DITEMUKAN");
        }
        throw new Error("JADWAL_BENTROK");
      }

      // 2. Double-check tidak ada pemesanan aktif lain pada slot tersebut
      const bentrokAktif = await tx.pemesanan.findFirst({
        where: {
          id_jadwal: jadwalId,
          status: { in: ["Menunggu", "Pending", "Disetujui", "Active"] },
        },
      });

      if (bentrokAktif) {
        throw new Error("JADWAL_BENTROK");
      }

      if (skillId !== null) {
        const skillRecord = await tx.skill.findUnique({
          where: { id_skill: skillId },
          select: { id_skill: true, id_mentor: true },
        });
        if (
          !skillRecord ||
          (skillRecord.id_mentor !== null && skillRecord.id_mentor !== mentorId)
        ) {
          throw new Error("SKILL_TIDAK_DITEMUKAN");
        }
      }

      const pesananBaru = await tx.pemesanan.create({
        data: {
          id_mentee: idMentee,
          id_mentor: mentorId,
          id_jadwal: jadwalId,
          id_skill: skillId,
          jenis_imbalan: normalizedRewardType,
          detail_imbalan: trimmedDetail,
          status: "Menunggu",
        },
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
      if (error.message === "SKILL_TIDAK_DITEMUKAN") {
        return NextResponse.json(
          { success: false, message: "Kelas/skill mentor tidak ditemukan" },
          { status: 404 }
        );
      }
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