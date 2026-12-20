"use client";
import { FormEvent, JSX, Suspense, useEffect, useState } from "react";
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
  id_skill?: number;
  id_mentor?: number | null;
  category: string;
  title: string;
  author: string;
  authorImage?: string | null;
  averageRating: string;
  description: string;
  terms: string[];
  paymentMethod: string;
  reviews: SkillReview[];
}

interface MentorSchedule {
  id_jadwal: number;
  tanggal: string;
  waktu_mulai: string;
  waktu_selesai: string;
  status_tersedia: boolean;
}

function formatDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(isoTime: string): string {
  const parsed = new Date(isoTime);
  if (Number.isNaN(parsed.getTime())) return isoTime;
  return parsed.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
}

function DetailSkillContent(): JSX.Element {
  const router = useRouter();
  const params = useParams();
  const rawSkillId = Array.isArray(params?.skillId)
    ? params.skillId[0]
    : params?.skillId || "";

  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isReviewsModalOpen, setIsReviewsModalOpen] = useState(false);
  const [fetchedSkill, setFetchedSkill] = useState<SkillDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // State modal pemesanan (FR-04)
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [schedules, setSchedules] = useState<MentorSchedule[]>([]);
  const [isLoadingSchedules, setIsLoadingSchedules] = useState(false);
  const [selectedScheduleId, setSelectedScheduleId] = useState<number | null>(
    null
  );
  const [rewardType, setRewardType] = useState<
    "money" | "service" | "skill_swap"
  >("money");
  const [rewardDetail, setRewardDetail] = useState("");
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  useEffect(() => {
    if (!rawSkillId) return;
    let cancelled = false;

    const loadSkill = async () => {
      setIsLoading(true);
      setFetchError(null);
      try {
        const response = await fetch(`/api/skills/${rawSkillId}`);
        const result = await response.json();
        if (cancelled) return;

        if (response.ok && result.success && result.data) {
          setFetchedSkill(result.data);
          setRewardDetail(result.data.paymentMethod || "");
        } else {
          setFetchError(result.message || "Kelas tidak ditemukan.");
        }
      } catch {
        if (!cancelled) {
          setFetchError("Gagal memuat detail kelas dari server.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadSkill();
    return () => {
      cancelled = true;
    };
  }, [rawSkillId]);

  const skill: SkillDetail = fetchedSkill || {
    skillId: rawSkillId,
    category: "-",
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

  const handleOpenBookingModal = async () => {
    setBookingError(null);
    setBookingSuccess(null);
    setSelectedScheduleId(null);
    setIsBookingModalOpen(true);

    if (!skill.id_mentor) {
      setBookingError("Mentor kelas ini belum memiliki akun yang tertaut.");
      return;
    }

    setIsLoadingSchedules(true);
    try {
      const response = await fetch(
        `/api/schedules?mentorId=${skill.id_mentor}&availableOnly=true`
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        setBookingError(result.message || "Gagal memuat jadwal mentor.");
        setSchedules([]);
        return;
      }

      const list: MentorSchedule[] = Array.isArray(result.data)
        ? result.data
        : [];
      setSchedules(list);
      if (list.length > 0) {
        setSelectedScheduleId(list[0].id_jadwal);
      }
    } catch {
      setBookingError("Gagal terhubung ke server saat memuat jadwal.");
      setSchedules([]);
    } finally {
      setIsLoadingSchedules(false);
    }
  };

  const handleSubmitBooking = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBookingError(null);
    setBookingSuccess(null);

    if (!skill.id_mentor || !selectedScheduleId) {
      setBookingError("Silakan pilih slot jadwal yang tersedia terlebih dahulu.");
      return;
    }

    if (!rewardDetail.trim()) {
      setBookingError("Detail kesepakatan imbalan wajib diisi.");
      return;
    }

    setIsSubmittingBooking(true);
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_mentor: skill.id_mentor,
          id_jadwal: selectedScheduleId,
          id_skill: skill.id_skill ?? Number(skill.skillId),
          jenis_imbalan: rewardType,
          detail_imbalan: rewardDetail.trim(),
        }),
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      const result = await response.json();
      if (!response.ok || !result.success) {
        setBookingError(result.message || "Gagal mengajukan pemesanan.");
        if (response.status === 409) {
          setSchedules((prev) =>
            prev.filter((item) => item.id_jadwal !== selectedScheduleId)
          );
          setSelectedScheduleId(null);
        }
        return;
      }

      setIsEnrolled(true);
      setBookingSuccess(
        result.message || "Pemesanan berhasil diajukan! Menunggu persetujuan mentor."
      );
      setSchedules((prev) =>
        prev.filter((item) => item.id_jadwal !== selectedScheduleId)
      );
    } catch {
      setBookingError("Gagal terhubung ke server saat mengirim pemesanan.");
    } finally {
      setIsSubmittingBooking(false);
    }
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
              src="/Back.svg"
              alt="Kembali"
              className="w-8 h-8 object-contain pointer-events-none"
            />
          </button>
        </div>
      </header>

      {/* Bagian Tengah: Info Utama, Deskripsi, Syarat, & Metode Pembayaran */}
      <section className="flex-1 w-full max-w-md mx-auto px-6 py-7 flex flex-col gap-5 relative z-10">
        {fetchError && !isLoading && (
          <div
            role="alert"
            className="bg-red-100 border-2 border-red-400 text-red-800 rounded-2xl p-4 text-xs sm:text-sm font-semibold"
          >
            {fetchError}
          </div>
        )}

        {/* Info Kelas & Mentor */}
        <div className="flex flex-col gap-2">
          <span className="font-bold text-[#1d5a5f] text-xs sm:text-sm">
            [ Kategori : {skill.category} ]
          </span>
          <h1 className="text-[#142d2e] text-lg sm:text-xl font-bold leading-snug">
            {skill.title}
          </h1>
          <span className="text-[#142d2e]/90 text-xs sm:text-sm">
            Skill ID : {skill.skillId}
          </span>

          {/* Avatar, Nama Mentor & Ikon Comment */}
          <div className="flex items-center justify-between gap-2 mt-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-white border-2 border-[#1d5a5f] overflow-hidden flex items-center justify-center shrink-0">
                {skill.authorImage ? (
                  <img
                    src={skill.authorImage}
                    alt={skill.author}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-bold text-[#1d5a5f]">
                    {skill.author.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <span className="text-[#142d2e] text-sm font-medium truncate">
                {skill.author}
              </span>
            </div>

            {/* Tombol Ikon Comment (Buka Ulasan & Rating Kelas) */}
            <button
              type="button"
              onClick={() => setIsReviewsModalOpen(true)}
              aria-label="Lihat rating dan komentar kelas"
              className="px-3 py-1.5 min-h-[38px] rounded-full bg-[#daf6f7] border-2 border-[#1d5a5f] active:scale-95 transition cursor-pointer shrink-0 flex items-center gap-1.5 touch-manipulation"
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

        {/* Garis Pemisah */}
        <hr className="border-0 h-[3px] bg-[#1d5a5f] rounded-full w-full" />

        {/* Deskripsi */}
        <div className="flex flex-col gap-1.5">
          <h2 className="font-bold text-[#1d5a5f] text-sm">Deskripsi:</h2>
          <p className="text-[#142d2e] text-xs sm:text-sm leading-relaxed text-justify">
            {skill.description || "-"}
          </p>
        </div>

        {/* Syarat & Ketentuan */}
        <div className="flex flex-col gap-1.5">
          <h2 className="font-bold text-[#1d5a5f] text-sm">
            Syarat &amp; Ketentuan:
          </h2>
          {skill.terms.length > 0 ? (
            <ul className="list-disc pl-5 text-[#142d2e] text-xs sm:text-sm flex flex-col gap-1">
              {skill.terms.map((term, index) => (
                <li key={index}>{term}</li>
              ))}
            </ul>
          ) : (
            <p className="text-[#142d2e]/70 text-xs italic">
              Tidak ada syarat khusus.
            </p>
          )}
        </div>

        {/* Metode Pembayaran */}
        <div className="flex flex-col gap-1.5">
          <h2 className="font-bold text-[#1d5a5f] text-sm">
            Metode Pembayaran / Imbalan:
          </h2>
          <p className="text-[#142d2e] text-xs sm:text-sm">
            {skill.paymentMethod || "-"}
          </p>
        </div>
      </section>

      {/* Bagian Bawah: Panel Teal Tua Tombol "Mulai Pelajari" */}
      <footer className="w-full bg-[#1d5a5f] px-6 py-7 shrink-0 relative z-20">
        <div className="max-w-md mx-auto flex flex-col items-start gap-3">
          <button
            type="button"
            disabled={isLoading || !fetchedSkill}
            onClick={handleOpenBookingModal}
            className="bg-[#eafaf8] border-2 border-[#daf6f7] rounded-full px-6 py-2.5 min-h-[44px] font-bold text-[#1d5a5f] text-sm active:scale-95 transition cursor-pointer touch-manipulation disabled:opacity-60"
          >
            {isEnrolled ? "Pesanan Diajukan ✓" : "Mulai Pelajari"}
          </button>

          <p className="text-[#daf6f7]/90 text-[11px] sm:text-xs leading-relaxed">
            *Dengan menekan tombol ini Anda dapat memilih jadwal mentor yang
            tersedia dan mengajukan kesepakatan imbalan.
          </p>
        </div>
      </footer>

      {/* Pop-up Modal Pengajuan Pemesanan (FR-04) */}
      {isBookingModalOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          onClick={() => setIsBookingModalOpen(false)}
        >
          <div
            className="w-full max-w-[380px] max-h-[85vh] bg-[#daf6f7] border-[3px] border-[#1d5a5f] rounded-[24px] p-5 shadow-2xl flex flex-col gap-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 border-b-2 border-[#1d5a5f]/30 pb-3">
              <div>
                <h3
                  id="booking-modal-title"
                  className="font-bold text-[#1d5a5f] text-base"
                >
                  Ajukan Sesi Mentoring
                </h3>
                <p className="text-[#142d2e]/80 text-xs mt-0.5">
                  {skill.title} — {skill.author}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBookingModalOpen(false)}
                aria-label="Tutup modal pemesanan"
                className="w-8 h-8 rounded-full bg-[#1d5a5f] text-[#daf6f7] font-bold text-sm flex items-center justify-center cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {bookingError && (
              <div
                role="alert"
                className="bg-red-100 border border-red-400 text-red-800 rounded-xl p-3 text-xs font-semibold"
              >
                {bookingError}
              </div>
            )}

            {bookingSuccess ? (
              <div className="flex flex-col gap-3">
                <div className="bg-emerald-100 border border-emerald-400 text-emerald-800 rounded-xl p-3.5 text-xs font-semibold">
                  {bookingSuccess}
                </div>
                <Link
                  href="/sessions"
                  className="w-full py-2.5 rounded-full bg-[#1d5a5f] text-[#eafaf8] text-xs font-bold text-center"
                >
                  Lihat Status di Halaman Sesi
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmitBooking} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-[#1d5a5f] text-xs">
                    Pilih Jadwal Tersedia
                  </label>
                  {isLoadingSchedules ? (
                    <p className="text-xs text-[#1d5a5f]/70 italic">
                      Memuat slot jadwal mentor...
                    </p>
                  ) : schedules.length === 0 ? (
                    <p className="text-xs text-red-700 bg-white/80 rounded-xl p-3 border border-[#1d5a5f]/30">
                      Mentor belum memiliki slot jadwal yang tersedia saat ini.
                    </p>
                  ) : (
                    <select
                      value={selectedScheduleId ?? ""}
                      onChange={(e) =>
                        setSelectedScheduleId(Number(e.target.value))
                      }
                      className="w-full bg-[#f4f9f9] border-2 border-[#1d5a5f] rounded-xl px-3 py-2 text-xs text-[#142d2e] focus:outline-none"
                    >
                      {schedules.map((sch) => (
                        <option key={sch.id_jadwal} value={sch.id_jadwal}>
                          {formatDate(sch.tanggal)} •{" "}
                          {formatTime(sch.waktu_mulai)} -{" "}
                          {formatTime(sch.waktu_selesai)}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-[#1d5a5f] text-xs">
                    Jenis Imbalan
                  </label>
                  <select
                    value={rewardType}
                    onChange={(e) =>
                      setRewardType(
                        e.target.value as "money" | "service" | "skill_swap"
                      )
                    }
                    className="w-full bg-[#f4f9f9] border-2 border-[#1d5a5f] rounded-xl px-3 py-2 text-xs text-[#142d2e] focus:outline-none"
                  >
                    <option value="money">Uang (money)</option>
                    <option value="service">Jasa (service)</option>
                    <option value="skill_swap">Tukar Skill (skill_swap)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-[#1d5a5f] text-xs">
                    Detail Kesepakatan Imbalan
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={rewardDetail}
                    onChange={(e) => setRewardDetail(e.target.value)}
                    placeholder="Contoh: Transfer 100K atau barter belajar Next.js"
                    className="w-full bg-[#f4f9f9] border-2 border-[#1d5a5f] rounded-xl px-3 py-2 text-xs text-[#142d2e] focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    isSubmittingBooking ||
                    isLoadingSchedules ||
                    schedules.length === 0
                  }
                  className="w-full py-2.5 rounded-full bg-[#1d5a5f] text-[#eafaf8] font-bold text-sm hover:bg-[#154549] transition cursor-pointer disabled:opacity-60"
                >
                  {isSubmittingBooking
                    ? "Mengajukan..."
                    : "Kirim Pengajuan Pemesanan"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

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

export default function DetailSkillPage(): JSX.Element {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4f9f9] flex items-center justify-center text-[#1d5a5f] font-bold">
          Memuat detail kelas...
        </div>
      }
    >
      <DetailSkillContent />
    </Suspense>
  );
}
