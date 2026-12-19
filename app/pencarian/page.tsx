"use client";
import { FormEvent, JSX, Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

interface SearchCourseItem {
  skillId: string;
  id_skill: number;
  category: string;
  title: string;
  paymentMethod: string;
  author: string;
  authorImage?: string | null;
  averageRating?: number;
  reviewCount?: number;
  availableScheduleCount?: number;
  hasAvailableSchedule?: boolean;
}

const CATEGORIES = [
  "Semua",
  "Desain",
  "Pemrograman",
  "Bisnis & Pemasaran",
  "Bahasa Asing",
  "Fotografi & Video",
  "Musik",
];

function PencarianContent(): JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"newest" | "rating">("newest");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [courses, setCourses] = useState<SearchCourseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchSkills = async () => {
      try {
        const params = new URLSearchParams();
        if (initialQuery.trim()) {
          params.set("q", initialQuery.trim());
        }
        if (selectedCategory && selectedCategory !== "Semua") {
          params.set("kategori", selectedCategory);
        }
        if (availableOnly) {
          params.set("availableOnly", "true");
        }
        if (sortBy === "rating") {
          params.set("sort", "rating");
        }

        const queryStr = params.toString();
        const url = queryStr ? `/api/skills?${queryStr}` : "/api/skills";
        const response = await fetch(url);
        const result = await response.json();

        if (cancelled) return;

        if (!response.ok || !result.success) {
          setErrorMessage(result.message || "Gagal memuat hasil pencarian.");
          setCourses([]);
          return;
        }

        setErrorMessage(null);
        setCourses(Array.isArray(result.data) ? result.data : []);
      } catch {
        if (!cancelled) {
          setErrorMessage("Gagal terhubung ke server saat mencari kelas.");
          setCourses([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchSkills();
    return () => {
      cancelled = true;
    };
  }, [initialQuery, selectedCategory, availableOnly, sortBy]);

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    setIsLoading(true);
    router.push(
      trimmed ? `/pencarian?q=${encodeURIComponent(trimmed)}` : "/pencarian"
    );
  };

  return (
    <main className="bg-[#f4f9f9] min-h-screen w-full flex flex-col font-sans overflow-x-hidden">
      {/* Top Teal Header & Search Bar */}
      <header
        className="w-full bg-[#1d5a5f] px-3.5 sm:px-5 py-3.5 shrink-0"
        aria-label="Header Pencarian"
      >
        <div className="max-w-3xl mx-auto flex items-center gap-2.5 sm:gap-4">
          {/* Logo Ruang Berbagi (kembali ke Dashboard) */}
          <Link
            href="/dashboard"
            aria-label="Kembali ke Dashboard"
            className="h-9 sm:h-12 flex items-center justify-center shrink-0 active:scale-95 transition touch-manipulation"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="h-full w-auto object-contain pointer-events-none"
            />
          </Link>

          {/* Search Input Form */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 min-w-0 flex items-center gap-2 bg-[#4e8085] border-2 border-[#daf6f7] rounded-full px-3.5 sm:px-4 py-1.5 sm:py-2"
          >
            <button
              type="submit"
              aria-label="Cari skill"
              className="p-1 min-w-[30px] min-h-[30px] flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition touch-manipulation"
            >
              <img
                src="/Search.svg"
                alt=""
                aria-hidden="true"
                className="w-5 h-5 pointer-events-none"
              />
            </button>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Telusuri Skill atau Nama Mentor..."
              aria-label="Telusuri Skill"
              className="w-full min-w-0 bg-transparent text-xs sm:text-sm text-[#daf6f7] placeholder:italic placeholder:text-[#daf6f7]/80 focus:outline-none"
            />
          </form>
        </div>
      </header>

      {/* Sub-Header Bar: Counter Hasil & Filter/Urutan */}
      <div className="w-full bg-[#84a9ab] px-4 sm:px-5 py-2.5 shrink-0 relative z-20">
        <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Counter Jumlah Kelas */}
          <p className="text-[#1d5a5f] text-xs sm:text-sm font-normal truncate">
            Menampilkan :{" "}
            <span className="font-bold">{courses.length} Hasil</span>
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filter Ketersediaan Jadwal */}
            <button
              type="button"
              onClick={() => {
                setIsLoading(true);
                setAvailableOnly((prev) => !prev);
              }}
              aria-pressed={availableOnly}
              className={`min-h-[36px] border-2 border-[#1d5a5f] rounded-full px-3.5 py-1 font-bold text-xs whitespace-nowrap transition cursor-pointer ${
                availableOnly
                  ? "bg-[#1d5a5f] text-[#eafaf8]"
                  : "bg-[#f4f9f9] text-[#1d5a5f] hover:bg-[#daf6f7]"
              }`}
            >
              {availableOnly ? "✓ Jadwal Tersedia" : "Jadwal Tersedia"}
            </button>

            {/* Urutkan berdasarkan Rating / Terbaru */}
            <select
              aria-label="Urutkan hasil pencarian"
              value={sortBy}
              onChange={(e) => {
                setIsLoading(true);
                setSortBy(e.target.value as "newest" | "rating");
              }}
              className="min-h-[36px] bg-[#f4f9f9] border-2 border-[#1d5a5f] rounded-full px-3 py-1 font-bold text-[#1d5a5f] text-xs cursor-pointer focus:outline-none"
            >
              <option value="newest">Terbaru</option>
              <option value="rating">Rating Tertinggi</option>
            </select>

            {/* Dropdown Filter Kategori */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setIsCategoryOpen((prev) => !prev)}
                aria-expanded={isCategoryOpen}
                className="min-h-[36px] bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-3.5 sm:px-4 py-1 font-bold text-[#eafaf8] text-xs flex items-center gap-1.5 whitespace-nowrap active:scale-95 md:hover:bg-[#154549] transition cursor-pointer touch-manipulation"
              >
                <span>{isCategoryOpen ? "v" : ">"}</span>
                <span>
                  {selectedCategory === "Semua" ? "Kategori" : selectedCategory}
                </span>
              </button>

              {isCategoryOpen && (
                <ul
                  role="listbox"
                  className="absolute right-0 mt-1.5 w-48 bg-[#f4f9f9] border-2 border-[#1d5a5f] rounded-2xl shadow-lg py-1.5 z-30 overflow-hidden"
                >
                  {CATEGORIES.map((category) => (
                    <li key={category}>
                      <button
                        type="button"
                        onClick={() => {
                          setIsLoading(true);
                          setSelectedCategory(category);
                          setIsCategoryOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-xs sm:text-sm transition cursor-pointer touch-manipulation ${
                          selectedCategory === category
                            ? "bg-[#1d5a5f] text-[#eafaf8] font-bold"
                            : "text-[#1d5a5f] active:bg-[#daf6f7] md:hover:bg-[#daf6f7]"
                        }`}
                      >
                        {category}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Judul Pencarian & Daftar Kartu Kelas */}
      <section className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-5 py-6 flex flex-col gap-5">
        {/* Heading Hasil Pencarian */}
        <div className="w-fit max-w-full">
          <h1 className="font-bold text-[#1d5a5f] text-base sm:text-lg leading-snug break-words">
            Hasil Pencarian Untuk{" "}
            <span className="italic font-normal text-[#0088cc]">
              “{initialQuery || "Semua Skill"}”
            </span>
          </h1>
          <hr className="border-0 h-[3px] bg-[#1d5a5f] rounded-full mt-1.5 w-[85%]" />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="bg-red-100 border-2 border-red-400 text-red-800 rounded-2xl p-4 text-xs sm:text-sm font-semibold"
          >
            {errorMessage}
          </div>
        )}

        {/* Grid Hasil Pencarian */}
        {isLoading ? (
          <div className="bg-[#daf6f7] border-2 border-[#1d5a5f] rounded-2xl p-6 text-center text-[#1d5a5f] text-sm">
            Memuat daftar kelas dari database...
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map((course) => (
              <article
                key={course.skillId}
                className="bg-[#daf6f7] border-2 border-[#1d5a5f] rounded-[20px] p-4 flex flex-col justify-between gap-3.5 shadow-sm"
              >
                {/* Info Kategori, Judul, Rating, & Ketersediaan */}
                <div className="flex flex-col gap-1.5 text-[#1d5a5f] min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs">
                      [ Kategori : {course.category} ]
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        course.hasAvailableSchedule
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {course.hasAvailableSchedule
                        ? `${course.availableScheduleCount} slot`
                        : "Penuh / Kosong"}
                    </span>
                  </div>
                  <h2 className="text-base font-bold leading-snug break-words">
                    {course.title}
                  </h2>
                  <span className="text-xs text-[#1d5a5f]/90">
                    Rating:{" "}
                    {course.reviewCount && course.reviewCount > 0
                      ? `★ ${course.averageRating}/5 (${course.reviewCount} ulasan)`
                      : "Belum ada rating"}
                  </span>
                  {course.paymentMethod && (
                    <span className="text-xs text-[#1d5a5f]/90 truncate">
                      Imbalan : {course.paymentMethod}
                    </span>
                  )}
                </div>

                {/* Baris Bawah: Avatar + Nama Pembuat Kelas & Tombol Mulai Pelajari */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#1d5a5f]/20">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border-2 border-[#1d5a5f] overflow-hidden flex items-center justify-center shrink-0">
                      {course.authorImage ? (
                        <img
                          src={course.authorImage}
                          alt={course.author}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs font-bold text-[#1d5a5f]">
                          {course.author.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <span className="text-[#1d5a5f] text-xs sm:text-sm truncate">
                      {course.author}
                    </span>
                  </div>

                  <Link
                    href={`/kelas/${course.skillId}`}
                    className="min-h-[36px] inline-flex items-center justify-center bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-3.5 sm:px-4 py-1.5 font-bold text-[#eafaf8] text-xs whitespace-nowrap active:scale-95 md:hover:bg-[#154549] transition shrink-0 touch-manipulation"
                  >
                    Mulai Pelajari
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-[#daf6f7] border-2 border-[#1d5a5f] rounded-2xl p-6 text-center text-[#1d5a5f] text-sm">
            Tidak ditemukan kelas yang sesuai dengan pencarian tersebut.
          </div>
        )}
      </section>
    </main>
  );
}

export const Pencarian = (): JSX.Element => {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4f9f9] flex items-center justify-center text-[#1d5a5f] font-bold">
          Memuat hasil pencarian...
        </div>
      }
    >
      <PencarianContent />
    </Suspense>
  );
};

export default Pencarian;
