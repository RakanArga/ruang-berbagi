"use client";
import { JSX, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

interface SkillDetail {
  skillId: string;
  category: string;
  title: string;
  author: string;
  authorImage?: string;
  thumbnail?: string;
  description: string;
  terms: string[];
  paymentMethod: string;
}

// Data contoh (nantinya diambil dari database berdasarkan skillId)
const SKILLS_DATABASE: Record<string, SkillDetail> = {
  ASDWERE1203: {
    skillId: "ASDWERE1203",
    category: "Desain",
    title: "Dasar-Dasar UI/UX Design",
    author: "Restu Pratama",
    description:
      "Pelajari prinsip dasar perancangan antarmuka pengguna (UI) dan pengalaman pengguna (UX) mulai dari riset kebutuhan pengguna, pembuatan wireframe, hingga prototipe interaktif siap uji.",
    terms: ["Memiliki Akun Figma", "Memiliki Perangkat yang Stabil"],
    paymentMethod: "100K bisa nego",
  },
  ASDWERE1204: {
    skillId: "ASDWERE1204",
    category: "Test",
    title: "Dasar-Dasar UI/UX Design",
    author: "Restu Pratama",
    description:
      "Kelas praktik terarah untuk memahami alur desain produk digital dari tahap eksplorasi ide hingga pengujian kegunaan.",
    terms: ["Memiliki Akun Figma", "Memiliki Perangkat yang Stabil"],
    paymentMethod: "Gratis / Diskusi Langsung",
  },
  ASDWERE1205: {
    skillId: "ASDWERE1205",
    category: "Desain",
    title: "Dasar-Dasar UI/UX Design",
    author: "Restu Pratama",
    description:
      "Panduan langkah demi langkah membangun sistem desain yang konsisten dan ramah pengguna.",
    terms: ["Memiliki Akun Figma", "Memiliki Perangkat yang Stabil"],
    paymentMethod: "100K bisa nego",
  },
  ASDWERE1208: {
    skillId: "ASDWERE1208",
    category: "Pemrograman",
    title: "Dasar-Dasar React & TypeScript",
    author: "Akbar Gilang",
    description:
      "Membangun antarmuka web modern berbasis komponen menggunakan React dan TypeScript dari nol.",
    terms: ["Terpasang Node.js & VS Code", "Memahami dasar HTML & CSS"],
    paymentMethod: "150K",
  },
};

export default function DetailSkillPage(): JSX.Element {
  const router = useRouter();
  const params = useParams();
  const rawSkillId = Array.isArray(params.skillId)
    ? params.skillId[0]
    : params.skillId || "ASDWERE1203";

  const [isEnrolled, setIsEnrolled] = useState(false);

  // Ambil data kelas sesuai ID di URL, atau gunakan data fallback jika ID baru
  const skill: SkillDetail = SKILLS_DATABASE[rawSkillId] || {
    skillId: rawSkillId,
    category: "Desain",
    title: "Dasar-Dasar UI/UX Design",
    author: "Restu Pratama",
    description:
      "Materi pembelajaran terstruktur yang dibimbing langsung oleh mentor berpengalaman di bidangnya.",
    terms: ["Memiliki Akun Figma", "Memiliki Perangkat yang Stabil"],
    paymentMethod: "100K bisa nego",
  };

  const handleStartLearning = () => {
    setIsEnrolled(true);
  };

  return (
    <main className="bg-[#b9ffcc] min-h-screen w-full flex flex-col justify-between font-sans">
      {/* Top Black Bar */}
      <div className="w-full h-[49px] bg-black shrink-0" />

      {/* Top Green Header */}
      <header
        className="w-full bg-[#01934d] px-6 py-4 shrink-0"
        aria-label="Header Detail Skill"
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          {/* Kiri: Logo + Ruang Berbagi */}
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5"
            aria-label="Ke Dashboard Ruang Berbagi"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="w-11 h-11 object-contain shrink-0"
            />
            <div className="flex flex-col leading-tight text-[#b9ffcc] text-sm font-normal">
              <span>Ruang</span>
              <span>Berbagi</span>
            </div>
          </Link>

          {/* Kanan: Ikon Kembali (Back Arrow) */}
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Kembali ke halaman sebelumnya"
            className="p-1.5 hover:opacity-80 transition cursor-pointer"
          >
            {/* Sesuaikan src dengan aset ikon panah kembali Anda */}
            <img
              src="/back.svg"
              alt="Kembali"
              className="w-8 h-8 object-contain"
            />
          </button>
        </div>
      </header>

      {/* Bagian Tengah: Info Utama, Deskripsi, Syarat, & Metode Pembayaran */}
      <section className="flex-1 w-full max-w-md mx-auto px-6 py-7 flex flex-col gap-5">
        {/* Baris Atas: Thumbnail Persegi + Detail Kategori, Judul, ID, Mentor */}
        <div className="flex items-start gap-4">
          {/* Kotak Thumbnail Kelas */}
          <div className="w-[125px] h-[125px] bg-white border-2 border-[#30ae6f] overflow-hidden flex items-center justify-center shrink-0">
            {skill.thumbnail && (
              <img
                src={skill.thumbnail}
                alt={skill.title}
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {/* Info Kelas & Mentor */}
          <div className="flex flex-col gap-1.5">
            <span className="font-bold text-[#01934d] text-xs sm:text-sm">
              [ Kategori : {skill.category} ]
            </span>
            <h1 className="text-[#30ae6f] text-sm sm:text-base font-normal leading-snug">
              {skill.title}
            </h1>
            <span className="text-[#30ae6f] text-xs sm:text-sm">
              Skill ID : {skill.skillId}
            </span>

            {/* Avatar & Nama Mentor */}
            <div className="flex items-center gap-2.5 mt-1.5">
              <div className="w-10 h-10 rounded-full bg-white border-2 border-[#30ae6f] overflow-hidden flex items-center justify-center shrink-0">
                {skill.authorImage && (
                  <img
                    src={skill.authorImage}
                    alt={skill.author}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <span className="text-[#30ae6f] text-xs sm:text-sm">
                {skill.author}
              </span>
            </div>
          </div>
        </div>

        {/* Garis Pemisah */}
        <hr className="border-0 h-[3px] bg-[#5bc489] rounded-full w-full" />

        {/* Deskripsi */}
        <div className="flex flex-col gap-1.5">
          <h2 className="font-bold text-[#01934d] text-sm">Deskripsi:</h2>
          <p className="text-[#30ae6f] text-xs sm:text-sm leading-relaxed text-justify">
            {skill.description}
          </p>
        </div>

        {/* Syarat & Ketentuan */}
        <div className="flex flex-col gap-1.5">
          <h2 className="font-bold text-[#01934d] text-sm">
            Syarat &amp; Ketentuan:
          </h2>
          <ul className="list-disc pl-5 text-[#30ae6f] text-xs sm:text-sm flex flex-col gap-1">
            {skill.terms.map((term, index) => (
              <li key={index}>{term}</li>
            ))}
          </ul>
        </div>

        {/* Metode Pembayaran */}
        <div className="flex flex-col gap-1.5">
          <h2 className="font-bold text-[#01934d] text-sm">
            Metode Pembayaran:
          </h2>
          <p className="text-[#30ae6f] text-xs sm:text-sm">
            {skill.paymentMethod}
          </p>
        </div>
      </section>

      {/* Bagian Bawah: Panel Hijau Tua Tombol "Mulai Pelajari" */}
      <footer className="w-full bg-[#01934d] px-6 py-7 shrink-0">
        <div className="max-w-md mx-auto flex flex-col items-start gap-3">
          <button
            type="button"
            onClick={handleStartLearning}
            className="bg-[#b9ffcc] border-2 border-[#8ce4ad] rounded-full px-6 py-2 font-bold text-[#01934d] text-sm hover:bg-white transition cursor-pointer"
          >
            {isEnrolled ? "Terdaftar di Kelas Ini ✓" : "Mulai Pelajari"}
          </button>

          <p className="text-[#8ce4ad] text-[11px] sm:text-xs leading-relaxed">
            *Dengan menekan tombol ini anda menerima metode pembayaran serta
            syarat dan ketentuan yang diberikan oleh mentor.
          </p>
        </div>
      </footer>
    </main>
  );
}