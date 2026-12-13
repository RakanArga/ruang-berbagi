"use client";
import { FormEvent, JSX, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface SkillCourse {
  category: string;
  title: string;
  skillId: string;
  sessionId?: number;
  actionLabel: string;
  hasSettings?: boolean;
  isRatingCard?: boolean;
}

const continueLearningCourses: SkillCourse[] = [
  {
    category: "Desain",
    title: "Dasar-Dasar UI/UX Design",
    skillId: "ASDWERE1203",
    actionLabel: "Lanjut",
  },
];

const yourClasses: SkillCourse[] = [
  {
    category: "Test",
    title: "Dasar-Dasar UI/UX Design",
    skillId: "ASDWERE1204",
    actionLabel: "Lanjut",
    hasSettings: true,
  },
];

const recommendedSkills: SkillCourse[] = [
  {
    category: "Desain",
    title: "Dasar-Dasar UI/UX Design",
    skillId: "ASDWERE1205",
    actionLabel: "Mulai Pelajari",
  },
];

const completedClasses: SkillCourse[] = [
  {
    category: "Desain",
    title: "Dasar-Dasar UI/UX Design",
    skillId: "ASDWERE1205",
    actionLabel: "Rating Kelas",
    isRatingCard: true,
  },
];

export const Dashboard = (): JSX.Element => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  // State untuk Pop-up Rating
  const [ratingCourse, setRatingCourse] = useState<SkillCourse | null>(null);
  const [selectedStars, setSelectedStars] = useState<number>(0);
  const [comment, setComment] = useState<string>("");
  const [ratingError, setRatingError] = useState<string | null>(null);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);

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

    const sessionId = ratingCourse?.sessionId ?? Number(ratingCourse?.skillId);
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
            className="w-32 h- flex items-center justify-center shrink-0 relative"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="w-full h-full object-contain position:relative"
            />
          </Link>

          <form
            onSubmit={handleSearch}
            className="flex-1 flex items-center gap-2.5 bg-[#4e8085] border-2 border-[#daf6f7] rounded-full px-4 py-2"
          >
            <button type="submit" className="shrink-0 cursor-pointer position:relative">
              <img src="/search.svg" alt="Cari" className="w-5 h-5" />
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

        {/* Section 1: Lanjutkan Belajar */}
        <div className="flex flex-col gap-2.5">
          <h2 className="text-[#142d2e] text-base font-normal">
            Lanjutkan Belajar
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {continueLearningCourses.map((course) => (
              <CourseCard key={course.skillId} course={course} />
            ))}
          </div>
        </div>

        <hr className="border-0 h-[3px] bg-[#1d5a5f] rounded-full w-full max-w-[320px] sm:max-w-full" />

        {/* Section 2: Kelas Anda */}
        <div className="flex flex-col gap-2.5">
          <h2 className="text-[#142d2e] text-base font-normal">Kelas Anda</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {yourClasses.map((course) => (
              <CourseCard key={course.skillId} course={course} />
            ))}
          </div>
        </div>

        <hr className="border-0 h-[3px] bg-[#1d5a5f] rounded-full w-full max-w-[320px] sm:max-w-full" />

        {/* Section 3: Rekomendasi Skill Untukmu */}
        <div className="flex flex-col gap-2.5">
          <h2 className="text-[#142d2e] text-base font-normal">
            Rekomendasi Skill Untukmu
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {recommendedSkills.map((course) => (
              <CourseCard key={course.skillId} course={course} />
            ))}
          </div>
        </div>

        <hr className="border-0 h-[3px] bg-[#1d5a5f] rounded-full w-full max-w-[320px] sm:max-w-full" />

        {/* Section 4: Rating Kelas Sebelumnya */}
        <div className="flex flex-col gap-2.5">
          <h2 className="text-[#142d2e] text-base font-normal">
            Rating Kelas Sebelumnya
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {completedClasses.map((course) => (
              <CourseCard
                key={`completed-${course.skillId}`}
                course={course}
                onOpenRating={handleOpenRatingModal}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Navigation Bar (5 Menu sesuai gambar) */}
      <nav
        className="fixed bottom-0 left-0 right-0 w-full bg-[#1d5a5f] px-3 sm:px-6 py-3 z-30 shadow-[0_-2px_10px_rgba(0,0,0,0.08)]"
        aria-label="Navigasi bawah"
      >
        <div className="max-w-md mx-auto grid grid-cols-5 gap-1 items-end">
          {/* 1. Profile */}
          <Link
            href="/profil"
            className="flex flex-col items-center gap-1.5 group position:relative"
          >
            <div className="w-11 h-11 rounded-xl bg-[#daf6f7] flex items-center justify-center group-hover:scale-105 transition">
              <img
                src="/profil.svg"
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
            href="/notifikasi"
            className="flex flex-col items-center gap-1.5 group position:relative"
          >
            <div className="w-11 h-11 rounded-xl bg-[#daf6f7] flex items-center justify-center group-hover:scale-105 transition">
              {/* Sesuaikan src dengan aset ikon lonceng notifikasi Anda */}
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
            className="flex flex-col items-center gap-1.5 group position:relative"
          >
            <div className="w-11 h-11 rounded-xl bg-[#daf6f7] flex items-center justify-center group-hover:scale-105 transition">
              <img
                src="/plus.svg"
                alt=""
                aria-hidden="true"
                className="w-6 h-6 object-contain"
              />
            </div>
            <span className="font-normal text-[#daf6f7] text-[11px] sm:text-xs text-center">
              Buat Kelas
            </span>
          </Link>

          {/* 4. Inbox */}
          <Link
            href="/inbox"
            className="flex flex-col items-center gap-1.5 group position:relative"
          >
            <div className="w-11 h-11 rounded-xl bg-[#daf6f7] flex items-center justify-center group-hover:scale-105 transition">
              {/* Sesuaikan src dengan aset ikon inbox Anda */}
              <img
                src="/inbox.svg"
                alt=""
                aria-hidden="true"
                className="w-6 h-6 object-contain"
              />
            </div>
            <span className="font-normal text-[#daf6f7] text-[11px] sm:text-xs text-center">
              Inbox
            </span>
          </Link>

          {/* 5. Log Out */}
          <Link
            href="/login"
            className="flex flex-col items-center gap-1.5 group position:relative"
          >
            <div className="w-11 h-11 rounded-xl bg-[#daf6f7] flex items-center justify-center group-hover:scale-105 transition">
              <img
                src="/logout.svg"
                alt=""
                aria-hidden="true"
                className="w-6 h-6 object-contain"
              />
            </div>
            <span className="font-normal text-[#daf6f7] text-[11px] sm:text-xs text-center">
              Log Out
            </span>
          </Link>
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
                className="w-7 h-7 rounded-full bg-[#1d5a5f] text-[#daf6f7] font-bold text-sm flex items-center justify-center hover:opacity-85 cursor-pointer shrink-0 position:relative"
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
                        className="p-0.5 hover:scale-110 transition cursor-pointer position:relative"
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
                className="w-full bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full py-2.5 font-bold text-[#daf6f7] text-sm hover:opacity-90 transition cursor-pointer position:relative disabled:opacity-60"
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
  return (
    <article className="bg-[#daf6f7] border-2 border-[#1d5a5f] rounded-[18px] p-4 flex flex-col justify-between relative shadow-sm hover:border-[#4e8085] transition">
      <div className="flex items-start justify-between gap-2">
        {/* Bagian teks kartu dapat diklik langsung menuju halaman detail skill */}
        <Link
          href={`/kelas/${course.skillId}`}
          className="flex flex-col gap-1 flex-1 position:relative"
        >
          <span className="font-bold text-[#1d5a5f] text-xs">
            [ Kategori : {course.category} ]
          </span>
          <h3 className="text-[#1d5a5f] text-sm font-normal leading-snug hover:underline">
            {course.title}
          </h3>
          <span className="text-[#1d5a5f]/90 text-xs">
            Skill ID : {course.skillId}
          </span>
        </Link>

        {/* Ikon Pengaturan (Gerigi) mengarah ke halaman edit kelas */}
        {course.hasSettings && (
          <Link
            href={`/editkelas/${course.skillId}`}
            aria-label={`Edit ${course.title}`}
            className="shrink-0 hover:opacity-80 position:relative"
          >
            <img src="/settings.svg" alt="Pengaturan" className="w-7 h-7" />
          </Link>
        )}
      </div>

      {/* Tombol Aksi di Kanan Bawah */}
      <div className="flex justify-end mt-3">
        {course.isRatingCard ? (
          <button
            type="button"
            onClick={() => onOpenRating?.(course)}
            className="bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-6 py-1.5 font-bold text-[#daf6f7] text-xs hover:bg-[#154549] transition cursor-pointer position:relative"
          >
            {course.actionLabel}
          </button>
        ) : (
          <Link
            href={`/kelas/${course.skillId}`}
            className="bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-6 py-1.5 font-bold text-[#daf6f7] text-xs hover:bg-[#154549] transition position:relative"
          >
            {course.actionLabel}
          </Link>
        )}
      </div>
    </article>
  );
};

export default Dashboard;