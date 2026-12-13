-- CreateTable
CREATE TABLE "Pengguna" (
    "id_pengguna" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "umur" INTEGER NOT NULL,
    "status_akun" TEXT NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "Pengguna_pkey" PRIMARY KEY ("id_pengguna")
);

-- CreateTable
CREATE TABLE "Profil" (
    "id_profil" SERIAL NOT NULL,
    "id_pengguna" INTEGER NOT NULL,
    "nama_lengkap" TEXT NOT NULL,
    "foto" TEXT,
    "bio" TEXT,

    CONSTRAINT "Profil_pkey" PRIMARY KEY ("id_profil")
);

-- CreateTable
CREATE TABLE "Admin" (
    "id_admin" SERIAL NOT NULL,
    "id_pengguna" INTEGER NOT NULL,
    "username" TEXT NOT NULL,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id_admin")
);

-- CreateTable
CREATE TABLE "Skill" (
    "id_skill" SERIAL NOT NULL,
    "nama_skill" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id_skill")
);

-- CreateTable
CREATE TABLE "Jadwal" (
    "id_jadwal" SERIAL NOT NULL,
    "id_pengguna" INTEGER NOT NULL,
    "tanggal" DATE NOT NULL,
    "waktu_mulai" TIME(0) NOT NULL,
    "waktu_selesai" TIME(0) NOT NULL,
    "status_tersedia" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Jadwal_pkey" PRIMARY KEY ("id_jadwal")
);

-- CreateTable
CREATE TABLE "Pemesanan" (
    "id_pemesanan" SERIAL NOT NULL,
    "id_mentee" INTEGER NOT NULL,
    "id_mentor" INTEGER NOT NULL,
    "id_jadwal" INTEGER NOT NULL,
    "jenis_imbalan" TEXT NOT NULL,
    "detail_imbalan" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Menunggu',

    CONSTRAINT "Pemesanan_pkey" PRIMARY KEY ("id_pemesanan")
);

-- CreateTable
CREATE TABLE "Pesan" (
    "id_pesan" SERIAL NOT NULL,
    "id_pengirim" INTEGER NOT NULL,
    "id_penerima" INTEGER NOT NULL,
    "isi_pesan" TEXT NOT NULL,
    "waktu_kirim" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pesan_pkey" PRIMARY KEY ("id_pesan")
);

-- CreateTable
CREATE TABLE "Sesi" (
    "id_sesi" SERIAL NOT NULL,
    "id_pemesanan" INTEGER NOT NULL,
    "link_pertemuan" TEXT,
    "status_sesi" TEXT NOT NULL DEFAULT 'Berjalan',

    CONSTRAINT "Sesi_pkey" PRIMARY KEY ("id_sesi")
);

-- CreateTable
CREATE TABLE "Invoice" (
    "id_invoice" SERIAL NOT NULL,
    "id_sesi" INTEGER NOT NULL,
    "tanggal_terbit" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "total_tagihan" DECIMAL(12,2),
    "keterangan_tukar" TEXT NOT NULL,

    CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id_invoice")
);

-- CreateTable
CREATE TABLE "Ulasan" (
    "id_ulasan" SERIAL NOT NULL,
    "id_sesi" INTEGER NOT NULL,
    "rating" INTEGER NOT NULL,
    "komentar" TEXT NOT NULL,

    CONSTRAINT "Ulasan_pkey" PRIMARY KEY ("id_ulasan")
);

-- CreateTable
CREATE TABLE "Notifikasi" (
    "id_notifikasi" SERIAL NOT NULL,
    "id_pengguna" INTEGER NOT NULL,
    "isi_pengingat" TEXT NOT NULL,
    "waktu_kirim" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status_baca" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Notifikasi_pkey" PRIMARY KEY ("id_notifikasi")
);

-- CreateTable
CREATE TABLE "Laporan" (
    "id_laporan" SERIAL NOT NULL,
    "id_pelapor" INTEGER NOT NULL,
    "kategori_masalah" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "status_laporan" TEXT NOT NULL DEFAULT 'Submitted',

    CONSTRAINT "Laporan_pkey" PRIMARY KEY ("id_laporan")
);

-- CreateTable
CREATE TABLE "_PenggunaToSkill" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_PenggunaToSkill_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Pengguna_email_key" ON "Pengguna"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Profil_id_pengguna_key" ON "Profil"("id_pengguna");

-- CreateIndex
CREATE UNIQUE INDEX "Admin_id_pengguna_key" ON "Admin"("id_pengguna");

-- CreateIndex
CREATE UNIQUE INDEX "Admin_username_key" ON "Admin"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Sesi_id_pemesanan_key" ON "Sesi"("id_pemesanan");

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_id_sesi_key" ON "Invoice"("id_sesi");

-- CreateIndex
CREATE UNIQUE INDEX "Ulasan_id_sesi_key" ON "Ulasan"("id_sesi");

-- CreateIndex
CREATE INDEX "_PenggunaToSkill_B_index" ON "_PenggunaToSkill"("B");

-- AddForeignKey
ALTER TABLE "Profil" ADD CONSTRAINT "Profil_id_pengguna_fkey" FOREIGN KEY ("id_pengguna") REFERENCES "Pengguna"("id_pengguna") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Admin" ADD CONSTRAINT "Admin_id_pengguna_fkey" FOREIGN KEY ("id_pengguna") REFERENCES "Pengguna"("id_pengguna") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Jadwal" ADD CONSTRAINT "Jadwal_id_pengguna_fkey" FOREIGN KEY ("id_pengguna") REFERENCES "Pengguna"("id_pengguna") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pemesanan" ADD CONSTRAINT "Pemesanan_id_mentee_fkey" FOREIGN KEY ("id_mentee") REFERENCES "Pengguna"("id_pengguna") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pemesanan" ADD CONSTRAINT "Pemesanan_id_mentor_fkey" FOREIGN KEY ("id_mentor") REFERENCES "Pengguna"("id_pengguna") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pemesanan" ADD CONSTRAINT "Pemesanan_id_jadwal_fkey" FOREIGN KEY ("id_jadwal") REFERENCES "Jadwal"("id_jadwal") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pesan" ADD CONSTRAINT "Pesan_id_pengirim_fkey" FOREIGN KEY ("id_pengirim") REFERENCES "Pengguna"("id_pengguna") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pesan" ADD CONSTRAINT "Pesan_id_penerima_fkey" FOREIGN KEY ("id_penerima") REFERENCES "Pengguna"("id_pengguna") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sesi" ADD CONSTRAINT "Sesi_id_pemesanan_fkey" FOREIGN KEY ("id_pemesanan") REFERENCES "Pemesanan"("id_pemesanan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_id_sesi_fkey" FOREIGN KEY ("id_sesi") REFERENCES "Sesi"("id_sesi") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ulasan" ADD CONSTRAINT "Ulasan_id_sesi_fkey" FOREIGN KEY ("id_sesi") REFERENCES "Sesi"("id_sesi") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notifikasi" ADD CONSTRAINT "Notifikasi_id_pengguna_fkey" FOREIGN KEY ("id_pengguna") REFERENCES "Pengguna"("id_pengguna") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Laporan" ADD CONSTRAINT "Laporan_id_pelapor_fkey" FOREIGN KEY ("id_pelapor") REFERENCES "Pengguna"("id_pengguna") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PenggunaToSkill" ADD CONSTRAINT "_PenggunaToSkill_A_fkey" FOREIGN KEY ("A") REFERENCES "Pengguna"("id_pengguna") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PenggunaToSkill" ADD CONSTRAINT "_PenggunaToSkill_B_fkey" FOREIGN KEY ("B") REFERENCES "Skill"("id_skill") ON DELETE CASCADE ON UPDATE CASCADE;
