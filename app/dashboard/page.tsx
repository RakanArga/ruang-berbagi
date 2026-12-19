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
    <main className="bg-[#f4f9f9] min-h-screen w-full flex flex-col justify-between font-sans">
      {/* Top Teal Header & Search Bar */}
      <header
        className="w-full bg-[#1d5a5f] px-5 py-3.5 shrink-0"
        aria-label="Header Dashboard"
      >
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <Link
            href="/dashboard"
            aria-label="Beranda Ruang Berbagi"
            className="w-32 h-10 flex items-center justify-center shrink-0 relative"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="w-full h-full object-contain"
            />
          </Link>

          <form
            onSubmit={handleSearch}
            className="flex-1 flex items-center gap-2.5 bg-[#4e8085] border-2 border-[#daf6f7] rounded-full px-4 py-2"
          >
            <button type="submit" className="shrink-0 cursor-pointer">
              <img src="/Search.svg" alt="Cari" className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Telusuri Skill..."
              aria-label="Telusuri Skill"
              className="w-full bg-transparent text-sm text-[#daf6f7] placeholder:italic placeholder:text-[#daf6f7]/80 focus:outline-none"
            />
          </form>

          <Link
            href="/report"
            aria-label="Pusat Laporan Masalah"
            className="px-3.5 py-2 rounded-full bg-[#eafaf8] border-2 border-[#daf6f7] font-bold text-[#1d5a5f] text-xs sm:text-sm whitespace-nowrap hover:bg-white transition shrink-0"
          >
            Lapor
          </Link>
        </div>
      </header>

      {/* Main Content Container */}
      <section className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-32 flex flex-col gap-5">
        {/* Judul Sambutan */}
        <div className="w-full max-w-[320px] sm:max-w-full">
          <h1 className="font-bold text-[#142d2e] text-base sm:text-lg leading-snug">
            Ingin Belajar Skill Apa Hari ini?
          </h1>
          <hr className="border-0 h-[3px] bg-[#1d5a5f] rounded-full mt-2" />
        </div>

        {/* Section 1: Lanjutkan Belajar / Sesi Aktif */}
        <div className="flex flex-col gap-2.5">
          <h2 className="text-[#142d2e] text-base font-normal">
            Lanjutkan Belajar (Sesi Aktif)
          </h2>
          {isLoadingData ? (
            <p className="text-xs text-[#4e8085] italic">Memuat sesi aktif...</p>
          ) : continueLearningCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {continueLearningCourses.map((course) => (
                <CourseCard key={course.skillId} course={course} />
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#4e8085]">
              Belum ada sesi mentoring aktif saat ini.
            </p>
          )}
        </div>

        <hr className="border-0 h-[3px] bg-[#1d5a5f] rounded-full w-full max-w-[320px] sm:max-w-full" />

        {/* Section 2: Kelas Anda */}
        <div className="flex flex-col gap-2.5">
          <h2 className="text-[#142d2e] text-base font-normal">Kelas Anda</h2>
          {isLoadingData ? (
            <p className="text-xs text-[#4e8085] italic">Memuat kelas Anda...</p>
          ) : yourClasses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {yourClasses.map((course) => (
                <CourseCard key={course.skillId} course={course} />
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#4e8085]">
              Anda belum membuat kelas. Klik{" "}
              <Link href="/buatkelas" className="underline font-bold">
                Buat Kelas
              </Link>{" "}
              untuk mulai mengajar.
            </p>
          )}
        </div>

        <hr className="border-0 h-[3px] bg-[#1d5a5f] rounded-full w-full max-w-[320px] sm:max-w-full" />

        {/* Section 3: Rekomendasi Skill Untukmu */}
        <div className="flex flex-col gap-2.5">
          <h2 className="text-[#142d2e] text-base font-normal">
            Rekomendasi Skill Untukmu
          </h2>
          {isLoadingData ? (
            <p className="text-xs text-[#4e8085] italic">
              Memuat rekomendasi kelas...
            </p>
          ) : recommendedSkills.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {recommendedSkills.map((course) => (
                <CourseCard key={course.skillId} course={course} />
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#4e8085]">
              Belum ada kelas yang dipublikasikan.
            </p>
          )}
        </div>

        <hr className="border-0 h-[3px] bg-[#1d5a5f] rounded-full w-full max-w-[320px] sm:max-w-full" />

        {/* Section 4: Rating Kelas Sebelumnya */}
        <div className="flex flex-col gap-2.5">
          <h2 className="text-[#142d2e] text-base font-normal">
            Rating Kelas Sebelumnya
          </h2>
          {isLoadingData ? (
            <p className="text-xs text-[#4e8085] italic">
              Memuat sesi selesai...
            </p>
          ) : completedClasses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {completedClasses.map((course) => (
                <CourseCard
                  key={`completed-${course.skillId}`}
                  course={course}
                  onOpenRating={handleOpenRatingModal}
                />
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#4e8085]">
              Belum ada sesi selesai yang menunggu ulasan.
            </p>
          )}
        </div>
      </section>

      {/* Bottom Navigation Bar (5 Menu) */}
      <nav
        className="fixed bottom-0 left-0 right-0 w-full bg-[#1d5a5f] px-3 sm:px-6 py-3 z-30 shadow-[0_-2px_10px_rgba(0,0,0,0.08)]"
        aria-label="Navigasi bawah"
      >
        <div className="max-w-md mx-auto grid grid-cols-5 gap-1 items-end">
          {/* 1. Profile */}
          <Link
            href="/profil"
            className="flex flex-col items-center gap-1.5 group relative"
          >
            <div className="w-11 h-11 rounded-xl bg-[#daf6f7] flex items-center justify-center group-hover:scale-105 transition">
              <img
                src="/Profil.svg"
                alt=""
                aria-hidden="true"
                className="w-6 h-6 object-contain"
              />
            </div>
            <span className="font-normal text-[#daf6f7] text-[11px] sm:text-xs text-center">
              Profile
            </span>
          </Link>

          {/* 2. Notifikasi */}
          <Link
            href="/notifications"
            className="flex flex-col items-center gap-1.5 group relative"
          >
            <div className="w-11 h-11 rounded-xl bg-[#daf6f7] flex items-center justify-center group-hover:scale-105 transition">
              <img
                src="/Bell.svg"
                alt=""
                aria-hidden="true"
                className="w-6 h-6 object-contain"
              />
            </div>
            <span className="font-normal text-[#daf6f7] text-[11px] sm:text-xs text-center">
              Notifikasi
            </span>
          </Link>

          {/* 3. Buat Kelas */}
          <Link
            href="/buatkelas"
            className="flex flex-col items-center gap-1.5 group relative"
          >
            <div className="w-11 h-11 rounded-xl bg-[#daf6f7] flex items-center justify-center group-hover:scale-105 transition">
              <img
                src="/Plus.svg"
                alt=""
                aria-hidden="true"
                className="w-6 h-6 object-contain"
              />
            </div>
            <span className="font-normal text-[#daf6f7] text-[11px] sm:text-xs text-center">
              Buat Kelas
            </span>
          </Link>

          {/* 4. Sesi */}
          <Link
            href="/sessions"
            className="flex flex-col items-center gap-1.5 group relative"
          >
            <div className="w-11 h-11 rounded-xl bg-[#daf6f7] flex items-center justify-center group-hover:scale-105 transition">
              <svg
                className="w-6 h-6 text-[#1d5a5f]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <span className="font-normal text-[#daf6f7] text-[11px] sm:text-xs text-center">
              Sesi
            </span>
          </Link>

          {/* 5. Log Out */}
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex flex-col items-center gap-1.5 group relative cursor-pointer disabled:opacity-60"
          >
            <div className="w-11 h-11 rounded-xl bg-[#daf6f7] flex items-center justify-center group-hover:scale-105 transition">
              <img
                src="/Logout.svg"
                alt=""
                aria-hidden="true"
                className="w-6 h-6 object-contain"
              />
            </div>
            <span className="font-normal text-[#daf6f7] text-[11px] sm:text-xs text-center">
              {isLoggingOut ? "Keluar..." : "Log Out"}
            </span>
          </button>
        </div>
      </nav>

      {/* Pop-up Modal Form Rating Kelas */}
      {ratingCourse && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-[1px] z-50 flex items-center justify-center px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rating-modal-title"
          onClick={handleCloseRatingModal}
        >
          <div
            className="w-full max-w-[340px] bg-[#daf6f7] border-[3px] border-[#1d5a5f] rounded-[24px] p-5 shadow-xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Pop-up */}
            <div className="flex items-start justify-between gap-2 border-b-2 border-[#1d5a5f]/30 pb-3">
              <div>
                <h3
                  id="rating-modal-title"
                  className="font-bold text-[#1d5a5f] text-base"
                >
                  Rating Kelas
                </h3>
                <p className="text-[#142d2e]/80 text-xs font-medium mt-0.5">
                  {ratingCourse.title} ({ratingCourse.skillId})
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseRatingModal}
                aria-label="Tutup pop-up rating"
                className="w-7 h-7 rounded-full bg-[#1d5a5f] text-[#daf6f7] font-bold text-sm flex items-center justify-center hover:opacity-85 cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitRating} className="flex flex-col gap-4">
              {/* Pemilihan Bintang 1 - 5 */}
              <div className="flex flex-col items-center gap-2 bg-[#f4f9f9] border-2 border-[#1d5a5f] rounded-2xl py-3 px-4">
                <span className="font-bold text-[#1d5a5f] text-xs">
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
                        className="p-0.5 hover:scale-110 transition cursor-pointer"
                      >
                        <img
                          src={isFilled ? "/Star1.svg" : "/Star2.svg"}
                          alt={`${starNumber} bintang`}
                          className="w-8 h-8 object-contain"
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs font-bold text-[#1d5a5f]">
                  {selectedStars > 0
                    ? `${selectedStars}/5 Bintang`
                    : "Belum dipilih"}
                </span>
              </div>

              {ratingError && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-red-700 text-center"
                >
                  {ratingError}
                </p>
              )}

              {/* Kolom Comment */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="rating-comment"
                  className="font-bold text-[#1d5a5f] text-sm"
                >
                  Comment
                </label>
                <textarea
                  id="rating-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tulis ulasan atau pengalaman belajarmu..."
                  className="w-full bg-[#f4f9f9] border-2 border-[#1d5a5f] rounded-[16px] px-3.5 py-2.5 text-xs text-black placeholder:italic placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-[#4e8085] resize-none"
                />
              </div>

              {/* Tombol Kirim */}
              <button
                type="submit"
                disabled={isSubmittingRating}
                className="w-full bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full py-2.5 font-bold text-[#daf6f7] text-sm hover:opacity-90 transition cursor-pointer disabled:opacity-60"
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
    <article className="bg-[#daf6f7] border-2 border-[#1d5a5f] rounded-[18px] p-4 flex flex-col justify-between relative shadow-sm hover:border-[#4e8085] transition">
      <div className="flex items-start justify-between gap-2">
        {/* Bagian teks kartu dapat diklik langsung */}
        <Link href={targetHref} className="flex flex-col gap-1 flex-1">
          <span className="font-bold text-[#1d5a5f] text-xs">
            [ Kategori : {course.category} ]
          </span>
          <h3 className="text-[#1d5a5f] text-sm font-normal leading-snug hover:underline">
            {course.title}
          </h3>
          <span className="text-[#1d5a5f]/90 text-xs">
            ID : {course.skillId}
          </span>
        </Link>

        {/* Ikon Pengaturan (Gerigi) mengarah ke halaman edit kelas */}
        {course.hasSettings && (
          <Link
            href={`/editkelas/${course.skillId}`}
            aria-label={`Edit ${course.title}`}
            className="shrink-0 hover:opacity-80"
          >
            <img src="/Settings.svg" alt="Pengaturan" className="w-7 h-7" />
          </Link>
        )}
      </div>

      {/* Tombol Aksi di Kanan Bawah */}
      <div className="flex justify-end mt-3">
        {course.isRatingCard ? (
          <button
            type="button"
            onClick={() => onOpenRating?.(course)}
            className="bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-6 py-1.5 font-bold text-[#daf6f7] text-xs hover:bg-[#154549] transition cursor-pointer"
          >
            {course.actionLabel}
          </button>
        ) : (
          <Link
            href={targetHref}
            className="bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-6 py-1.5 font-bold text-[#daf6f7] text-xs hover:bg-[#154549] transition"
          >
            {course.actionLabel}
          </Link>
        )}
      </div>
    </article>
  );
};

export default Dashboard;
