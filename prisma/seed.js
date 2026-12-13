const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  // 1. Buat Akun Mentor beserta Profil, Skill, dan 2 Slot Jadwal
  const mentor = await prisma.pengguna.upsert({
    where: { email: "budi.mentor@upi.edu" },
    update: {},
    create: {
      email: "budi.mentor@upi.edu",
      password: "hashed_password_123",
      umur: 21,
      status_akun: "ACTIVE",
      profil: {
        create: {
          nama_lengkap: "Budi Santoso",
          bio: "Mahasiswa Teknik Komputer, siap berbagi materi Next.js dan Basis Data.",
        },
      },
      skills: {
        create: [
          {
            nama_skill: "Next.js & REST API",
            kategori: "Pemrograman Web",
          },
        ],
      },
      jadwal: {
        create: [
          {
            // Jadwal 1: Tersedia untuk diuji di endpoint /api/requests
            tanggal: new Date("2026-12-05T00:00:00.000Z"),
            waktu_mulai: new Date("1970-01-01T09:00:00.000Z"),
            waktu_selesai: new Date("1970-01-01T11:00:00.000Z"),
            status_tersedia: true,
          },
          {
            // Jadwal 2: Sudah terpakai oleh sesi aktif di bawah
            tanggal: new Date("2026-12-06T00:00:00.000Z"),
            waktu_mulai: new Date("1970-01-01T13:00:00.000Z"),
            waktu_selesai: new Date("1970-01-01T15:00:00.000Z"),
            status_tersedia: false,
          },
        ],
      },
    },
    include: {
      jadwal: true,
    },
  });

  // 2. Buat Akun Mentee beserta Profil
  const mentee = await prisma.pengguna.upsert({
    where: { email: "ani.mentee@upi.edu" },
    update: {},
    create: {
      email: "ani.mentee@upi.edu",
      password: "hashed_password_456",
      umur: 19,
      status_akun: "ACTIVE",
      profil: {
        create: {
          nama_lengkap: "Ani Rahmawati",
          bio: "Ingin belajar pengembangan web full-stack.",
        },
      },
    },
  });

  // 3. Buat 1 Pemesanan & Sesi Aktif (untuk menguji cetak invoice)
  const jadwalTerpakai = mentor.jadwal.find((j) => j.status_tersedia === false);
  const cekPesanan = await prisma.pemesanan.findFirst({
    where: { id_mentee: mentee.id_pengguna, id_mentor: mentor.id_pengguna },
  });

  if (!cekPesanan && jadwalTerpakai) {
    await prisma.pemesanan.create({
      data: {
        id_mentee: mentee.id_pengguna,
        id_mentor: mentor.id_pengguna,
        id_jadwal: jadwalTerpakai.id_jadwal,
        jenis_imbalan: "Barter Skill",
        detail_imbalan: "Tukar sesi belajar Desain UI/UX di Figma selama 2 jam",
        status: "Disetujui",
        sesi: {
          create: {
            link_pertemuan: "https://meet.google.com/ruang-berbagi-demo",
            status_sesi: "Berjalan",
          },
        },
      },
    });
  }

  console.log("Data contoh berhasil dimasukkan ke database ruang_berbagi!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });