"use client";
import { JSX, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

interface SkillReview {
  id: string;
  reviewer: string;
  rating: number;
  comment: string;
  date: string;
}

interface SkillDetail {
  skillId: string;
  category: string;
  title: string;
  author: string;
  authorImage?: string;
  thumbnail?: string;
  averageRating: string;
  description: string;
  terms: string[];
  paymentMethod: string;
  reviews: SkillReview[];
}

const SKILLS_DATABASE: Record<string, SkillDetail> = {
  ASDWERE1203: {
    skillId: "ASDWERE1203",
    category: "Desain",
    title: "Dasar-Dasar UI/UX Design",
    author: "Restu Pratama",
    averageRating: "4/5",
    description:
      "Pelajari prinsip dasar perancangan antarmuka pengguna (UI) dan pengalaman pengguna (UX) mulai dari riset kebutuhan pengguna, pembuatan wireframe, hingga prototipe interaktif siap uji.",
    terms: ["Memiliki Akun Figma", "Memiliki Perangkat yang Stabil"],
    paymentMethod: "100K bisa nego",
    reviews: [
      {
        id: "rev-1",
        reviewer: "Akbar Gilang",
        rating: 5,
        comment:
          "Penjelasannya sangat runtut dan mudah dipahami, langsung praktik bikin wireframe di Figma.",
        date: "2 hari lalu",
      },
      {
        id: "rev-2",
        reviewer: "Nadia Putri",
        rating: 4,
        comment:
          "Mentor ramah dan sabar menjawab pertanyaan saat sesi diskusi.",
        date: "1 minggu lalu",
      },
    ],
  },
  ASDWERE1204: {
    skillId: "ASDWERE1204",
    category: "Test",
    title: "Dasar-Dasar UI/UX Design",
    author: "Restu Pratama",
    averageRating: "4.5/5",
    description:
      "Kelas praktik terarah untuk memahami alur desain produk digital dari tahap eksplorasi ide hingga pengujian kegunaan.",
    terms: ["Memiliki Akun Figma", "Memiliki Perangkat yang Stabil"],
    paymentMethod: "Gratis / Diskusi Langsung",
    reviews: [
      {
        id: "rev-3",
        reviewer: "Dimas Saputra",
        rating: 5,
        comment: "Sangat membantu untuk pemula yang baru mulai belajar desain.",
        date: "3 hari lalu",
      },
    ],
  },
  ASDWERE1205: {
    skillId: "ASDWERE1205",
    category: "Desain",
    title: "Dasar-Dasar UI/UX Design",
    author: "Restu Pratama",
    averageRating: "4/5",
    description:
      "Panduan langkah demi langkah membangun sistem desain yang konsisten dan ramah pengguna.",
    terms: ["Memiliki Akun Figma", "Memiliki Perangkat yang Stabil"],
    paymentMethod: "100K bisa nego",
    reviews: [],
  },
  ASDWERE1208: {
    skillId: "ASDWERE1208",
    category: "Pemrograman",
    title: "Dasar-Dasar React & TypeScript",
    author: "Akbar Gilang",
    averageRating: "5/5",
    description:
      "Membangun antarmuka web modern berbasis komponen menggunakan React dan TypeScript dari nol.",
    terms: ["Terpasang Node.js & VS Code", "Memahami dasar HTML & CSS"],
    paymentMethod: "150K",
    reviews: [
      {
        id: "rev-4",
        reviewer: "Restu Pratama",
        rating: 5,
        comment:
          "Materinya padat dan langsung terpakai untuk membangun aplikasi web nyata.",
        date: "5 hari lalu",
      },
    ],
  },
};

export default function DetailSkillPage(): JSX.Element {
  const router = useRouter();
  const params = useParams();
  const rawSkillId = Array.isArray(params?.skillId)
    ? params.skillId[0]
    : params?.skillId || "ASDWERE1203";

  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isReviewsModalOpen, setIsReviewsModalOpen] = useState(false);
  const [fetchedSkill, setFetchedSkill] = useState<SkillDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    if (!rawSkillId) return;

    const loadSkill = async () => {
      setIsLoading(true);
      setFetchError(null);
      try {
        const response = await fetch(`/api/skills/${rawSkillId}`);
        const result = await response.json();
        if (response.ok && result.success && result.data) {
          setFetchedSkill(result.data);
        } else if (!SKILLS_DATABASE[rawSkillId]) {
          setFetchError(result.message || "Kelas tidak ditemukan.");
        }
      } catch {
        if (!SKILLS_DATABASE[rawSkillId]) {
          setFetchError("Gagal memuat detail kelas dari server.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadSkill();
  }, [rawSkillId]);

  const skill: SkillDetail = fetchedSkill ||
    SKILLS_DATABASE[rawSkillId] || {
      skillId: rawSkillId,
      category: "Desain",
      title: isLoading ? "Memuat kelas..." : "Kelas Tidak Ditemukan",
      author: "-",
      averageRating: "-",
      description: fetchError || "",
      terms: [],
      paymentMethod: "-",
      reviews: [],
    };

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/dashboard");
    }
  };

  const handleStartLearning = () => {
    setIsEnrolled((prev) => !prev);
  };

  return (
    <main className="bg-[#f4f9f9] min-h-screen w-full flex flex-col justify-between font-sans relative">

      {/* Top Teal Header */}
      <header
        className="w-full bg-[#1d5a5f] px-6 py-4 shrink-0 relative z-20"
        aria-label="Header Detail Skill"
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          {/* Kiri: Logo Ruang Berbagi */}
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5"
            aria-label="Ke Dashboard Ruang Berbagi"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="h-10 w-auto object-contain shrink-0"
            />
          </Link>

          {/* Kanan: Ikon Kembali (Back Arrow) */}
          <button
            type="button"
            onClick={handleBack}
            aria-label="Kembali ke halaman sebelumnya"
            className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center active:scale-95 transition cursor-pointer touch-manipulation"
          >
            <img
              src="/back.svg"
              alt="Kembali"
              className="w-8 h-8 object-contain pointer-events-none"
            />
          </button>
        </div>
      </header>

      {/* Bagian Tengah: Info Utama, Deskripsi, Syarat, & Metode Pembayaran */}
      <section className="flex-1 w-full max-w-md mx-auto px-6 py-7 flex flex-col gap-5 relative z-10">
        {/* Baris Atas: Thumbnail Persegi + Detail Kategori, Judul, ID, Mentor */}
        <div className="flex items-start gap-4">
          {/* Kotak Thumbnail Kelas */}
          <div className="w-[115px] h-[115px] sm:w-[125px] sm:h-[125px] bg-white border-2 border-[#1d5a5f] overflow-hidden flex items-center justify-center shrink-0">
            {skill.thumbnail && (
              <img
                src={skill.thumbnail}
                alt={skill.title}
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {/* Info Kelas & Mentor */}
          <div className="flex flex-col gap-1.5 flex-1 min-w-0">
            <span className="font-bold text-[#1d5a5f] text-xs sm:text-sm">
              [ Kategori : {skill.category} ]
            </span>
            <h1 className="text-[#142d2e] text-sm sm:text-base font-normal leading-snug">
              {skill.title}
            </h1>
            <span className="text-[#142d2e]/90 text-xs sm:text-sm">
              Skill ID : {skill.skillId}
            </span>

            {/* Avatar, Nama Mentor & Ikon Comment */}
            <div className="flex items-center justify-between gap-2 mt-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border-2 border-[#1d5a5f] overflow-hidden flex items-center justify-center shrink-0">
                  {skill.authorImage && (
                    <img
                      src={skill.authorImage}
                      alt={skill.author}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <span className="text-[#142d2e] text-xs sm:text-sm truncate">
                  {skill.author}
                </span>
              </div>

              {/* Tombol Ikon Comment (Buka Ulasan & Rating Kelas) */}
              <button
                type="button"
                onClick={() => setIsReviewsModalOpen(true)}
                aria-label="Lihat rating dan komentar kelas"
                className="px-2.5 py-1.5 min-h-[38px] rounded-full bg-[#daf6f7] border-2 border-[#1d5a5f] active:scale-95 transition cursor-pointer shrink-0 flex items-center gap-1 touch-manipulation"
              >
                <img
                  src="/comment.svg"
                  alt=""
                  aria-hidden="true"
                  className="w-5 h-5 object-contain pointer-events-none"
                />
                <span className="text-xs font-bold text-[#1d5a5f] pointer-events-none">
                  {skill.averageRating}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Garis Pemisah */}
        <hr className="border-0 h-[3px] bg-[#1d5a5f] rounded-full w-full" />

        {/* Deskripsi */}
        <div className="flex flex-col gap-1.5">
          <h2 className="font-bold text-[#1d5a5f] text-sm">Deskripsi:</h2>
          <p className="text-[#142d2e] text-xs sm:text-sm leading-relaxed text-justify">
            {skill.description}
          </p>
        </div>

        {/* Syarat & Ketentuan */}
        <div className="flex flex-col gap-1.5">
          <h2 className="font-bold text-[#1d5a5f] text-sm">
            Syarat &amp; Ketentuan:
          </h2>
          <ul className="list-disc pl-5 text-[#142d2e] text-xs sm:text-sm flex flex-col gap-1">
            {skill.terms.map((term, index) => (
              <li key={index}>{term}</li>
            ))}
          </ul>
        </div>

        {/* Metode Pembayaran */}
        <div className="flex flex-col gap-1.5">
          <h2 className="font-bold text-[#1d5a5f] text-sm">
            Metode Pembayaran:
          </h2>
          <p className="text-[#142d2e] text-xs sm:text-sm">
            {skill.paymentMethod}
          </p>
        </div>
      </section>

      {/* Bagian Bawah: Panel Teal Tua Tombol "Mulai Pelajari" */}
      <footer className="w-full bg-[#1d5a5f] px-6 py-7 shrink-0 relative z-20">
        <div className="max-w-md mx-auto flex flex-col items-start gap-3">
          <button
            type="button"
            onClick={handleStartLearning}
            className="bg-[#eafaf8] border-2 border-[#daf6f7] rounded-full px-6 py-2.5 min-h-[44px] font-bold text-[#1d5a5f] text-sm active:scale-95 transition cursor-pointer touch-manipulation"
          >
            {isEnrolled ? "Terdaftar di Kelas Ini ✓" : "Mulai Pelajari"}
          </button>

          <p className="text-[#daf6f7]/90 text-[11px] sm:text-xs leading-relaxed">
            *Dengan menekan tombol ini anda menerima metode pembayaran serta
            syarat dan ketentuan yang diberikan oleh mentor.
          </p>
        </div>
      </footer>

      {/* Pop-up Modal Daftar Rating & Comment Kelas */}
      {isReviewsModalOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="class-reviews-title"
          onClick={() => setIsReviewsModalOpen(false)}
        >
          <div
            className="w-full max-w-[360px] max-h-[80vh] bg-[#daf6f7] border-[3px] border-[#1d5a5f] rounded-[24px] p-5 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Pop-up */}
            <div className="flex items-start justify-between gap-2 border-b-2 border-[#1d5a5f]/30 pb-3 shrink-0">
              <div>
                <h3
                  id="class-reviews-title"
                  className="font-bold text-[#1d5a5f] text-base"
                >
                  Rating &amp; Komentar Kelas
                </h3>
                <p className="text-[#142d2e]/80 text-xs font-medium mt-0.5">
                  Rata-rata Penilaian:{" "}
                  <span className="font-bold text-[#1d5a5f]">
                    {skill.averageRating}
                  </span>{" "}
                  ({skill.reviews.length} Ulasan)
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsReviewsModalOpen(false)}
                aria-label="Tutup ulasan kelas"
                className="w-8 h-8 rounded-full bg-[#1d5a5f] text-[#daf6f7] font-bold text-sm flex items-center justify-center active:scale-95 cursor-pointer shrink-0 touch-manipulation"
              >
                ✕
              </button>
            </div>

            {/* Daftar Ulasan Peserta */}
            <div className="flex-1 overflow-y-auto flex flex-col gap-3 pr-1">
              {skill.reviews.length > 0 ? (
                skill.reviews.map((review) => (
                  <article
                    key={review.id}
                    className="bg-[#f4f9f9] border-2 border-[#1d5a5f] rounded-2xl p-3.5 flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#1d5a5f] text-xs">
                        {review.reviewer}
                      </span>
                      <span className="text-[11px] text-[#142d2e]/65">
                        {review.date}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((starNumber) => (
                        <img
                          key={starNumber}
                          src={
                            starNumber <= review.rating
                              ? "/Star1.svg"
                              : "/Star2.svg"
                          }
                          alt={`${starNumber} bintang`}
                          className="w-4 h-4 object-contain"
                        />
                      ))}
                      <span className="text-xs font-bold text-[#1d5a5f] ml-1">
                        {review.rating}/5
                      </span>
                    </div>

                    <p className="text-[#142d2e] text-xs leading-relaxed">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </article>
                ))
              ) : (
                <div className="bg-[#f4f9f9] border-2 border-[#1d5a5f] rounded-2xl p-5 text-center text-xs text-[#1d5a5f]">
                  Belum ada rating atau komentar untuk kelas ini.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}