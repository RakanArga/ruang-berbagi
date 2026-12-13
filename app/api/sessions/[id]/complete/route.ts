import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getAuthenticatedUser,
  unauthorizedResponse,
} from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET: Mengambil detail sesi dan data cetak invoice
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const userSession = await getAuthenticatedUser(request);
    if (!userSession) {
      return unauthorizedResponse();
    }

    const { id } = await context.params;
    const idSesi = Number(id);

    if (Number.isNaN(idSesi)) {
      return NextResponse.json(
        { success: false, message: "ID sesi tidak valid" },
        { status: 400 }
      );
    }

    const sesi = await prisma.sesi.findUnique({
      where: { id_sesi: idSesi },
      include: {
        invoice: true,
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
            jadwal: true,
          },
        },
      },
    });

    if (!sesi) {
      return NextResponse.json(
        { success: false, message: "Data sesi tidak ditemukan" },
        { status: 404 }
      );
    }

    if (
      sesi.pemesanan.id_mentee !== userSession.id_pengguna &&
      sesi.pemesanan.id_mentor !== userSession.id_pengguna
    ) {
      return forbiddenResponse(
        "Anda tidak memiliki izin mengakses data sesi ini"
      );
    }

    return NextResponse.json({
      success: true,
      data: sesi,
    });
  } catch (error) {
    console.error("Error GET /api/sessions/[id]/complete:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data invoice sesi" },
      { status: 500 }
    );
  }
}

// POST: Menyelesaikan sesi belajar sekaligus menerbitkan invoice otomatis
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const userSession = await getAuthenticatedUser(request);
    if (!userSession) {
      return unauthorizedResponse();
    }

    const { id } = await context.params;
    const idSesi = Number(id);

    if (Number.isNaN(idSesi)) {
      return NextResponse.json(
        { success: false, message: "ID sesi tidak valid" },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { total_tagihan, keterangan_tukar } = body;

    const hasil = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const sesi = await tx.sesi.findUnique({
        where: { id_sesi: idSesi },
        include: {
          pemesanan: true,
          invoice: true,
        },
      });

      if (!sesi) {
        throw new Error("SESI_TIDAK_DITEMUKAN");
      }

      if (
        sesi.pemesanan.id_mentee !== userSession.id_pengguna &&
        sesi.pemesanan.id_mentor !== userSession.id_pengguna
      ) {
        throw new Error("FORBIDDEN");
      }

      if (sesi.status_sesi === "Selesai" || sesi.invoice) {
        throw new Error("SESI_SUDAH_SELESAI");
      }

      // 1. Perbarui status sesi menjadi Selesai
      const sesiSelesai = await tx.sesi.update({
        where: { id_sesi: idSesi },
        data: { status_sesi: "Selesai" },
      });

      // 2. Perbarui status pemesanan terkait menjadi Selesai
      await tx.pemesanan.update({
        where: { id_pemesanan: sesi.id_pemesanan },
        data: { status: "Selesai" },
      });

      // 3. Terbitkan invoice secara otomatis
      const keteranganFinal =
        keterangan_tukar && String(keterangan_tukar).trim() !== ""
          ? String(keterangan_tukar)
          : `${sesi.pemesanan.jenis_imbalan}: ${sesi.pemesanan.detail_imbalan}`;

      const invoiceBaru = await tx.invoice.create({
        data: {
          id_sesi: idSesi,
          total_tagihan:
            total_tagihan !== undefined && total_tagihan !== null
              ? Number(total_tagihan)
              : null,
          keterangan_tukar: keteranganFinal,
        },
      });

      return {
        sesi: sesiSelesai,
        invoice: invoiceBaru,
      };
    });

    return NextResponse.json(
      {
        success: true,
        message: "Sesi berhasil diselesaikan dan invoice telah diterbitkan",
        data: hasil,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "SESI_TIDAK_DITEMUKAN") {
        return NextResponse.json(
          { success: false, message: "Sesi belajar tidak ditemukan" },
          { status: 404 }
        );
      }
      if (error.message === "FORBIDDEN") {
        return forbiddenResponse(
          "Anda tidak memiliki izin menyelesaikan sesi ini"
        );
      }
      if (error.message === "SESI_SUDAH_SELESAI") {
        return NextResponse.json(
          {
            success: false,
            message: "Sesi ini sudah diselesaikan dan invoice-nya sudah terbit",
          },
          { status: 409 }
        );
      }
    }

    console.error("Error POST /api/sessions/[id]/complete:", error);
    return NextResponse.json(
      { success: false, message: "Gagal menyelesaikan sesi dan menerbitkan invoice" },
      { status: 500 }
    );
  }
}