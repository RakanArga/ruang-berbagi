import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const keyword = searchParams.get("q") || "";
    const kategori = searchParams.get("kategori") || "";

    const mentors = await prisma.pengguna.findMany({
      where: {
        status_akun: "ACTIVE",
        skills: {
          some: {
            ...(keyword && {
              nama_skill: { contains: keyword },
            }),
            ...(kategori && {
              kategori: { equals: kategori },
            }),
          },
        },
      },
      select: {
        id_pengguna: true,
        email: true,
        profil: {
          select: {
            nama_lengkap: true,
            foto: true,
            bio: true,
          },
        },
        skills: {
          select: {
            id_skill: true,
            nama_skill: true,
            kategori: true,
          },
        },
        jadwal: {
          where: {
            status_tersedia: true,
          },
          select: {
            id_jadwal: true,
            tanggal: true,
            waktu_mulai: true,
            waktu_selesai: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      total: mentors.length,
      data: mentors,
    });
  } catch (error) {
    console.error("Error GET /api/catalog:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data katalog mentor" },
      { status: 500 }
    );
  }
}