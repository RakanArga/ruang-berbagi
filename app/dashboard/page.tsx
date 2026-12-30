"use client";
import { FormEvent, JSX, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface SkillCourse {
  category: string;
  title: string;
  skillId: string;
  href?: string;
  sessionId?: number;
  actionLabel: string;
  hasSettings?: boolean;
  isRatingCard?: boolean;
}

interface ApiSkillItem {
  skillId: string;
  id_skill: number;
  title: string;
  category: string;
  status: string;
}

interface ApiRequestItem {
  id_pemesanan: number;
  id_mentee: number;
  id_mentor: number;
  jenis_imbalan: string;
  detail_imbalan: string;
  status: string;
  mentor?: {
    email: string;
    profil?: { nama_lengkap: string } | null;
  };
  mentee?: {
    email: string;
    profil?: { nama_lengkap: string } | null;
  };
  skill?: {
    id_skill: number;
    nama_skill: string;
    kategori: string;
  } | null;
  sesi?: {
    id_sesi: number;
    status_sesi: string;
    ulasan?: { id_ulasan: number; rating: number } | null;
  } | null;
}

export const Dashboard = (): JSX.Element => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  // Data nyata dari API
  const [continueLearningCourses, setContinueLearningCourses] = useState<
    SkillCourse[]
  >([]);
  const [yourClasses, setYourClasses] = useState<SkillCourse[]>([]);
  const [recommendedSkills, setRecommendedSkills] = useState<SkillCourse[]>([]);
  const [completedClasses, setCompletedClasses] = useState<SkillCourse[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  // State untuk Pop-up Rating
  const [ratingCourse, setRatingCourse] = useState<SkillCourse | null>(null);
  const [selectedStars, setSelectedStars] = useState<number>(0);
  const [comment, setComment] = useState<string>("");
  const [ratingError, setRatingError] = useState<string | null>(null);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const [mineRes, publicRes, reqRes, profileRes] = await Promise.all([
          fetch("/api/skills?mine=true"),
          fetch("/api/skills"),
          fetch("/api/requests"),
          fetch("/api/profile"),
        ]);

        if (cancelled) return;

        if (
          mineRes.status === 401 ||
          reqRes.status === 401 ||
          profileRes.status === 401
        ) {
          router.push("/login");
          return;
        }

        const [mineJson, publicJson, reqJson, profileJson] = await Promise.all([
          mineRes.json(),
          publicRes.json(),
          reqRes.json(),
          profileRes.json(),
        ]);

        if (cancelled) return;

        const currentUserId: number | null =
          profileRes.ok && profileJson.success
            ? profileJson.data?.id_pengguna ?? null
            : null;

        if (mineRes.ok && mineJson.success && Array.isArray(mineJson.data)) {
          setYourClasses(
            (mineJson.data as ApiSkillItem[]).map((s) => ({
              category: s.category,
              title: s.title,
              skillId: s.skillId,
              href: `/kelas/${s.skillId}`,
              actionLabel: s.status === "DRAFT" ? "Draf" : "Lihat",
              hasSettings: true,
            }))
          );
        }

        if (
          publicRes.ok &&
          publicJson.success &&
          Array.isArray(publicJson.data)
        ) {
          setRecommendedSkills(
            (publicJson.data as ApiSkillItem[]).slice(0, 6).map((s) => ({
              category: s.category,
              title: s.title,
              skillId: s.skillId,
              href: `/kelas/${s.skillId}`,
              actionLabel: "Mulai Pelajari",
            }))
          );
        }

        if (reqRes.ok && reqJson.success && Array.isArray(reqJson.data)) {
          const requests = reqJson.data as ApiRequestItem[];

          const activeItems = requests.filter(
            (r) => r.status === "Disetujui" || r.status === "Active"
          );
          setContinueLearningCourses(
            activeItems.map((r) => {
              const isMentor = currentUserId === r.id_mentor;
              const partnerName = isMentor
                ? r.mentee?.profil?.nama_lengkap || r.mentee?.email || "Mentee"
                : r.mentor?.profil?.nama_lengkap || r.mentor?.email || "Mentor";
              return {
                category: isMentor ? "Mengajar" : "Belajar",
                title: `Sesi bersama ${partnerName} (${r.jenis_imbalan})`,
                skillId: `REQ-${r.id_pemesanan}`,
                href: "/sessions",
                actionLabel: "Buka Sesi",
              };
            })
          );

          const completedMenteeItems = requests.filter(
            (r) =>
              (r.status === "Selesai" || r.status === "Completed") &&
              r.sesi?.id_sesi &&
              !r.sesi?.ulasan &&
              (currentUserId === null || r.id_mentee === currentUserId)
          );
          setCompletedClasses(
            completedMenteeItems.map((r) => {
              const mentorName =
                r.mentor?.profil?.nama_lengkap || r.mentor?.email || "Mentor";
              return {
                category: r.skill?.kategori || "Sesi Selesai",
                title: r.skill?.nama_skill || `Mentoring bersama ${mentorName}`,
                skillId: `SES-${r.sesi!.id_sesi}`,
                sessionId: r.sesi!.id_sesi,
                actionLabel: "Rating Kelas",
                isRatingCard: true,
              };
            })
          );
        }
      } catch {
        // Biarkan state kosong jika gagal terhubung
      } finally {
        if (!cancelled) {
          setIsLoadingData(false);
        }
      }
    };

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
      setIsLoggingOut(false);
    }
  };

  const handleOpenRatingModal = (course: SkillCourse) => {
    setRatingCourse(course);
    setSelectedStars(0);
    setComment("");
    setRatingError(null);
  };

  const handleCloseRatingModal = () => {
    setRatingCourse(null);
    setSelectedStars(0);
    setComment("");
    setRatingError(null);
  };

  const handleSubmitRating = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (selectedStars === 0) {
      setRatingError("Silakan pilih rating bintang 1 sampai 5 terlebih dahulu.");
      return;
    }

    const sessionId = ratingCourse?.sessionId;
    if (!sessionId || Number.isNaN(sessionId)) {
      setRatingError("ID sesi tidak valid untuk pengiriman ulasan.");
      return;
    }

    setRatingError(null);
    setIsSubmittingRating(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_sesi: sessionId,
          rating: selectedStars,
          komentar: comment.trim(),
        }),
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      const result = await response.json();
      if (!response.ok || !result.success) {
        setRatingError(result.message || "Gagal mengirim ulasan.");
        return;
      }

      setCompletedClasses((prev) =>
        prev.filter((item) => item.sessionId !== sessionId)
      );
      handleCloseRatingModal();
    } catch {
      setRatingError("Gagal terhubung ke server saat mengirim ulasan.");
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const keyword = searchQuery.trim();

    if (keyword) {
      router.push(`/pencarian?q=${encodeURIComponent(keyword)}`);
    } else {
      router.push("/pencarian");
    }
  };

  return (
    <main className="bg-[#F8FAFC] min-h-screen w-full flex flex-col justify-between font-sans text-[#0F172A] overflow-x-hidden">
      {/* Top Header & Search Bar */}
      <header
        className="sticky top-0 z-40 w-full bg-[#0F172A]/95 backdrop-blur-md border-b border-white/10 shadow-sm px-4 sm:px-6 py-3 shrink-0"
        aria-label="Header Dashboard"
      >
        <div className="max-w-5xl mx-auto flex items-center gap-2.5 sm:gap-4">
          <Link
            href="/dashboard"
            aria-label="Beranda Ruang Berbagi"
            className="flex items-center shrink-0 touch-manipulation active:scale-95 transition"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="h-9 sm:h-10 w-auto object-contain pointer-events-none"
            />
          </Link>

          <form
            onSubmit={handleSearch}
            className="flex-1 min-w-0 flex items-center gap-2 bg-[#1E293B] border border-white/15 focus-within:border-[#2563EB] rounded-full pl-3.5 pr-1.5 py-1 transition"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Telusuri Skill..."
              aria-label="Telusuri Skill"
              className="w-full min-w-0 bg-transparent text-xs sm:text-sm text-white placeholder:text-[#94A3B8] focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 min-h-[32px] px-3.5 rounded-full bg-[#2563EB] md:hover:bg-[#1D4ED8] text-white text-xs font-bold transition cursor-pointer touch-manipulation active:scale-95"
            >
              Cari
            </button>
          </form>

          <Link
            href="/report"
            aria-label="Pusat Laporan Masalah"
            className="min-h-[36px] px-3.5 py-1.5 inline-flex items-center justify-center rounded-full bg-[#1E293B] border border-white/15 font-bold text-[#E2E8F0] text-xs sm:text-sm whitespace-nowrap md:hover:bg-[#2563EB] md:hover:text-white transition shrink-0 touch-manipulation active:scale-95"
          >
            Lapor
          </Link>
        </div>
      </header>

      {/* Main Content Container */}
      <section className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-7 pb-28 flex flex-col gap-8">
        {/* Judul Sambutan */}
        <div className="bg-gradient-to-r from-[#EFF6FF] via-white to-[#CCFBF1]/40 border border-[#E2E8F0] rounded-[24px] p-5 sm:p-6 shadow-sm">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#CCFBF1] text-[#0F766E] text-[11px] font-bold uppercase tracking-wide mb-2">
            Dashboard Belajar
          </span>
          <h1 className="font-extrabold text-[#0F172A] text-xl sm:text-2xl tracking-tight">
            Ingin Belajar Skill Apa Hari ini?
          </h1>
        </div>

        {/* Section 1: Lanjutkan Belajar / Sesi Aktif */}
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[#0F172A] text-base sm:text-lg font-extrabold">
              Lanjutkan Belajar (Sesi Aktif)
            </h2>
            <Link
              href="/sessions"
              className="text-xs font-bold text-[#2563EB] md:hover:underline"
            >
              Kelola Sesi &rarr;
            </Link>
          </div>
          {isLoadingData ? (
            <div className="bg-white rounded-[20px] border border-[#E2E8F0] p-5 text-xs text-[#64748B]">
              Memuat sesi aktif...
            </div>
          ) : continueLearningCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {continueLearningCourses.map((course) => (
                <CourseCard key={course.skillId} course={course} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[20px] border border-[#E2E8F0] p-5 text-xs text-[#64748B]">
              Belum ada sesi mentoring aktif saat ini.
            </div>
          )}
        </div>

        {/* Section 2: Kelas Anda */}
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[#0F172A] text-base sm:text-lg font-extrabold">
              Kelas Anda
            </h2>
            <Link
              href="/buatkelas"
              className="min-h-[32px] px-3.5 inline-flex items-center rounded-full bg-[#CCFBF1] text-[#0F766E] text-xs font-bold md:hover:bg-[#99F6E4] transition touch-manipulation"
            >
              + Buat Kelas
            </Link>
          </div>
          {isLoadingData ? (
            <div className="bg-white rounded-[20px] border border-[#E2E8F0] p-5 text-xs text-[#64748B]">
              Memuat kelas Anda...
            </div>
          ) : yourClasses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {yourClasses.map((course) => (
                <CourseCard key={course.skillId} course={course} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[20px] border border-[#E2E8F0] p-5 text-xs text-[#64748B]">
              Anda belum membuat kelas. Klik{" "}
              <Link
                href="/buatkelas"
                className="text-[#2563EB] underline font-bold"
              >
                Buat Kelas
              </Link>{" "}
              untuk mulai mengajar.
            </div>
          )}
        </div>

        {/* Section 3: Rekomendasi Skill Untukmu */}
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[#0F172A] text-base sm:text-lg font-extrabold">
              Rekomendasi Skill Untukmu
            </h2>
            <Link
              href="/pencarian"
              className="text-xs font-bold text-[#2563EB] md:hover:underline"
            >
              Lihat Semua &rarr;
            </Link>
          </div>
          {isLoadingData ? (
            <div className="bg-white rounded-[20px] border border-[#E2E8F0] p-5 text-xs text-[#64748B]">
              Memuat rekomendasi kelas...
            </div>
          ) : recommendedSkills.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendedSkills.map((course) => (
                <CourseCard key={course.skillId} course={course} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[20px] border border-[#E2E8F0] p-5 text-xs text-[#64748B]">
              Belum ada kelas yang dipublikasikan.
            </div>
          )}
        </div>

        {/* Section 4: Rating Kelas Sebelumnya */}
        <div className="flex flex-col gap-3.5">
          <h2 className="text-[#0F172A] text-base sm:text-lg font-extrabold">
            Rating Kelas Sebelumnya
          </h2>
          {isLoadingData ? (
            <div className="bg-white rounded-[20px] border border-[#E2E8F0] p-5 text-xs text-[#64748B]">
              Memuat sesi selesai...
            </div>
          ) : completedClasses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {completedClasses.map((course) => (
                <CourseCard
                  key={`completed-${course.skillId}`}
                  course={course}
                  onOpenRating={handleOpenRatingModal}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[20px] border border-[#E2E8F0] p-5 text-xs text-[#64748B]">
              Belum ada sesi selesai yang menunggu ulasan.
            </div>
          )}
        </div>
      </section>

      {/* Bottom Navigation Bar (5 Menu) */}
      <nav
        className="fixed bottom-0 left-0 right-0 w-full bg-[#0F172A]/95 backdrop-blur-md border-t border-white/10 px-2 sm:px-6 py-2.5 z-30 shadow-[0_-4px_20px_rgba(15,23,42,0.15)]"
        aria-label="Navigasi bawah"
      >
        <div className="max-w-xl mx-auto grid grid-cols-5 gap-1 items-center text-center">
          <Link
            href="/profil"
            className="flex flex-col items-center justify-center gap-1 min-h-[46px] rounded-xl text-[#CBD5E1] md:hover:text-white md:hover:bg-white/10 transition touch-manipulation active:scale-95"
          >
            <img
              src="/profil.svg"
              alt="Profile"
              aria-hidden="true"
              className="w-6 h-6 object-contain"
             />
            <span className="text-[11px] font-semibold pointer-events-none">
              Profile
            </span>
          </Link>

          <Link
            href="/notifications"
            className="flex flex-col items-center justify-center gap-1 min-h-[46px] rounded-xl text-[#CBD5E1] md:hover:text-white md:hover:bg-white/10 transition touch-manipulation active:scale-95"
          >
            <img
              src="/Bell.svg"
              alt="Notifikasi"
              aria-hidden="true"
              className="w-6 h-6 object-contain"
            />
            <span className="text-[11px] font-semibold pointer-events-none">
              Notifikasi
            </span>
          </Link>

          <Link
            href="/buatkelas"
            className="mx-auto px-3 sm:px-4 py-2 min-h-[40px] inline-flex items-center justify-center rounded-full bg-[#2563EB] md:hover:bg-[#1D4ED8] text-white text-[11px] sm:text-xs font-bold shadow-md transition touch-manipulation active:scale-95 whitespace-nowrap"
          >
            + Buat Kelas
          </Link>

          <Link
            href="/sessions"
            className="flex flex-col items-center justify-center gap-1 min-h-[46px] rounded-xl text-[#CBD5E1] md:hover:text-white md:hover:bg-white/10 transition touch-manipulation active:scale-95"
          >
            <img
            src="/sesi.svg"
            alt="Sesi"
            aria-hidden="true"
            className="w-6 h-6 object-contain"
            />
            <span className="text-[11px] font-semibold pointer-events-none">
              Sesi
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex flex-col items-center justify-center gap-1 min-h-[46px] rounded-xl text-[#94A3B8] md:hover:text-red-300 md:hover:bg-white/10 transition cursor-pointer disabled:opacity-60 touch-manipulation active:scale-95"
          >
            <img
              src="/logout.svg"
              alt="Log Out"
              aria-hidden="true"
              className="w-6 h-6 object-contain"
            />
            <span className="text-[11px] font-semibold pointer-events-none">
              {isLoggingOut ? "Keluar..." : "Log Out"}
            </span>
          </button>
        </div>
      </nav>

      {/* Pop-up Modal Form Rating Kelas */}
      {ratingCourse && (
        <div
          className="fixed inset-0 bg-[#0F172A]/60 backdrop-blur-sm z-50 flex items-center justify-center px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rating-modal-title"
          onClick={handleCloseRatingModal}
        >
          <div
            className="w-full max-w-[380px] bg-white border border-[#E2E8F0] rounded-[24px] p-6 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Pop-up */}
            <div className="flex items-start justify-between gap-2 border-b border-[#F1F5F9] pb-3">
              <div className="min-w-0">
                <h3
                  id="rating-modal-title"
                  className="font-extrabold text-[#0F172A] text-base"
                >
                  Rating Kelas
                </h3>
                <p className="text-[#64748B] text-xs font-medium mt-0.5 truncate">
                  {ratingCourse.title} ({ratingCourse.skillId})
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseRatingModal}
                aria-label="Tutup pop-up rating"
                className="w-8 h-8 rounded-full bg-[#F1F5F9] text-[#0F172A] font-bold text-sm flex items-center justify-center md:hover:bg-[#E2E8F0] cursor-pointer shrink-0 touch-manipulation"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitRating} className="flex flex-col gap-4">
              {/* Pemilihan Bintang 1 - 5 */}
              <div className="flex flex-col items-center gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl py-3.5 px-4">
                <span className="font-bold text-[#0F172A] text-xs">
                  Pilih Rating (1 - 5 Bintang)
                </span>
                <div
                  className="flex items-center gap-2"
                  role="radiogroup"
                  aria-label="Rating bintang"
                >
                  {[1, 2, 3, 4, 5].map((starNumber) => {
                    const isFilled = starNumber <= selectedStars;
                    return (
                      <button
                        key={starNumber}
                        type="button"
                        onClick={() => {
                          setSelectedStars(starNumber);
                          setRatingError(null);
                        }}
                        aria-label={`${starNumber} bintang`}
                        className={`text-3xl leading-none transition active:scale-90 md:hover:scale-110 cursor-pointer touch-manipulation ${
                          isFilled ? "text-[#F59E0B]" : "text-[#E2E8F0]"
                        }`}
                      >
                        <span className="pointer-events-none">&#9733;</span>
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs font-bold text-[#0F766E]">
                  {selectedStars > 0
                    ? `${selectedStars}/5 Bintang`
                    : "Belum dipilih"}
                </span>
              </div>

              {ratingError && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-red-600 text-center"
                >
                  {ratingError}
                </p>
              )}

              {/* Kolom Comment */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="rating-comment"
                  className="font-bold text-[#0F172A] text-xs"
                >
                  Comment
                </label>
                <textarea
                  id="rating-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tulis ulasan atau pengalaman belajarmu..."
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none resize-none"
                />
              </div>

              {/* Tombol Kirim */}
              <button
                type="submit"
                disabled={isSubmittingRating}
                className="w-full min-h-[42px] bg-[#2563EB] md:hover:bg-[#1D4ED8] rounded-full py-2.5 font-bold text-white text-sm transition cursor-pointer disabled:opacity-60 touch-manipulation active:scale-95"
              >
                {isSubmittingRating ? "Mengirim..." : "Kirim"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

/* Komponen Kartu Kelas */
interface CourseCardProps {
  course: SkillCourse;
  onOpenRating?: (course: SkillCourse) => void;
}

const CourseCard = ({
  course,
  onOpenRating,
}: CourseCardProps): JSX.Element => {
  const targetHref = course.href || `/kelas/${course.skillId}`;

  return (
    <article className="bg-white border border-[#E2E8F0] rounded-[22px] p-5 flex flex-col justify-between gap-4 shadow-[0_6px_24px_rgba(15,23,42,0.04)] md:hover:border-[#93C5FD] md:hover:shadow-[0_12px_28px_rgba(37,99,235,0.08)] transition min-w-0">
      <div className="flex items-start justify-between gap-3 min-w-0">
        <Link href={targetHref} className="flex flex-col gap-1.5 flex-1 min-w-0">
          <span className="inline-block w-fit px-3 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] font-bold text-[11px]">
            {course.category}
          </span>
          <h3 className="text-[#0F172A] text-base font-bold leading-snug md:hover:text-[#2563EB] transition break-words">
            {course.title}
          </h3>
          <span className="text-[#64748B] text-xs font-medium">
            ID : {course.skillId}
          </span>
        </Link>

        {/* Tombol Pengaturan ke Edit Kelas */}
        {course.hasSettings && (
          <Link
            href={`/editkelas/${course.skillId}`}
            aria-label={`Edit ${course.title}`}
            className="shrink-0 min-h-[34px] px-3 inline-flex items-center justify-center rounded-full border border-[#CBD5E1] bg-[#F8FAFC] text-xs font-bold text-[#0F172A] md:hover:bg-[#EFF6FF] transition touch-manipulation"
          >
            Edit
          </Link>
        )}
      </div>

      <div className="flex justify-end pt-2 border-t border-[#F1F5F9]">
        {course.isRatingCard ? (
          <button
            type="button"
            onClick={() => onOpenRating?.(course)}
            className="min-h-[36px] bg-[#F59E0B] md:hover:bg-[#D97706] rounded-full px-5 py-1.5 font-bold text-white text-xs transition cursor-pointer touch-manipulation active:scale-95"
          >
            {course.actionLabel}
          </button>
        ) : (
          <Link
            href={targetHref}
            className="min-h-[36px] inline-flex items-center justify-center bg-[#2563EB] md:hover:bg-[#1D4ED8] rounded-full px-5 py-1.5 font-bold text-white text-xs transition touch-manipulation active:scale-95"
          >
            {course.actionLabel}
          </Link>
        )}
      </div>
    </article>
  );
};

export default Dashboard;
