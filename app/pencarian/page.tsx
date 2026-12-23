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
    <main className="bg-[#F8FAFC] min-h-screen w-full flex flex-col font-sans text-[#0F172A] overflow-x-hidden">
      {/* Top Header & Search Bar */}
      <header
        className="sticky top-0 z-40 w-full bg-[#0F172A]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 py-3 shrink-0"
        aria-label="Header Pencarian"
      >
        <div className="max-w-5xl mx-auto flex items-center gap-2.5 sm:gap-4">
          <Link
            href="/dashboard"
            aria-label="Kembali ke Dashboard"
            className="h-9 sm:h-10 flex items-center justify-center shrink-0 active:scale-95 transition touch-manipulation"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="h-full w-auto object-contain pointer-events-none"
            />
          </Link>

          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 min-w-0 flex items-center gap-2 bg-[#1E293B] border border-white/15 focus-within:border-[#2563EB] rounded-full pl-3.5 pr-1.5 py-1 transition"
          >
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Telusuri Skill atau Nama Mentor..."
              aria-label="Telusuri Skill"
              className="w-full min-w-0 bg-transparent text-xs sm:text-sm text-white placeholder:text-[#94A3B8] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Cari skill"
              className="min-h-[32px] px-3.5 rounded-full bg-[#2563EB] md:hover:bg-[#1D4ED8] text-white text-xs font-bold shrink-0 cursor-pointer active:scale-95 transition touch-manipulation"
            >
              Cari
            </button>
          </form>
        </div>
      </header>

      {/* Sub-Header Bar: Counter Hasil & Filter/Urutan */}
      <div className="w-full bg-white border-b border-[#E2E8F0] px-4 sm:px-6 py-3 shrink-0 relative z-20">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <p className="text-[#475569] text-xs sm:text-sm font-medium truncate">
            Menampilkan :{" "}
            <span className="font-bold text-[#0F172A]">{courses.length} Hasil</span>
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
              className={`min-h-[36px] border rounded-full px-3.5 py-1 font-bold text-xs whitespace-nowrap transition cursor-pointer touch-manipulation ${
                availableOnly
                  ? "bg-[#0D9488] border-[#0D9488] text-white"
                  : "bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A] md:hover:bg-[#EFF6FF]"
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
              className="min-h-[36px] bg-[#F8FAFC] border border-[#CBD5E1] rounded-full px-3 py-1 font-bold text-[#0F172A] text-xs cursor-pointer focus:border-[#2563EB] focus:outline-none"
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
                className="min-h-[36px] bg-[#2563EB] rounded-full px-3.5 sm:px-4 py-1 font-bold text-white text-xs flex items-center gap-1.5 whitespace-nowrap active:scale-95 md:hover:bg-[#1D4ED8] transition cursor-pointer touch-manipulation"
              >
                <span>{isCategoryOpen ? "▾" : "▸"}</span>
                <span>
                  {selectedCategory === "Semua" ? "Kategori" : selectedCategory}
                </span>
              </button>

              {isCategoryOpen && (
                <ul
                  role="listbox"
                  className="absolute right-0 mt-1.5 w-48 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl py-1.5 z-30 overflow-hidden"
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
                            ? "bg-[#EFF6FF] text-[#2563EB] font-bold"
                            : "text-[#0F172A] active:bg-[#F8FAFC] md:hover:bg-[#F8FAFC]"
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

      {/* Main Content */}
      <section className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-7 flex flex-col gap-6">
        <div>
          <h1 className="font-extrabold text-[#0F172A] text-lg sm:text-xl leading-snug break-words">
            Hasil Pencarian Untuk{" "}
            <span className="text-[#2563EB]">
              “{initialQuery || "Semua Skill"}”
            </span>
          </h1>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-xs sm:text-sm font-semibold"
          >
            {errorMessage}
          </div>
        )}

        {isLoading ? (
          <div className="bg-white border border-[#E2E8F0] rounded-[24px] p-8 text-center text-[#64748B] text-sm">
            Memuat daftar kelas dari database...
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map((course) => (
              <article
                key={course.skillId}
                className="bg-white border border-[#E2E8F0] rounded-[24px] p-5 flex flex-col justify-between gap-4 shadow-[0_6px_24px_rgba(15,23,42,0.04)] md:hover:border-[#93C5FD] transition min-w-0"
              >
                <div className="flex flex-col gap-2 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] font-bold text-xs">
                      {course.category}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                        course.hasAvailableSchedule
                          ? "bg-[#CCFBF1] text-[#0F766E]"
                          : "bg-[#F1F5F9] text-[#64748B]"
                      }`}
                    >
                      {course.hasAvailableSchedule
                        ? `${course.availableScheduleCount} slot`
                        : "Penuh / Kosong"}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-[#0F172A] leading-snug break-words">
                    {course.title}
                  </h2>
                  <span className="text-xs text-[#475569]">
                    Rating:{" "}
                    {course.reviewCount && course.reviewCount > 0
                      ? `★ ${course.averageRating}/5 (${course.reviewCount} ulasan)`
                      : "Belum ada rating"}
                  </span>
                  {course.paymentMethod && (
                    <span className="text-xs text-[#64748B] truncate">
                      Imbalan : {course.paymentMethod}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#F1F5F9]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#EFF6FF] border-2 border-[#2563EB] overflow-hidden flex items-center justify-center shrink-0">
                      {course.authorImage ? (
                        <img
                          src={course.authorImage}
                          alt={course.author}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs font-bold text-[#2563EB]">
                          {course.author.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <span className="text-[#0F172A] font-semibold text-xs sm:text-sm truncate">
                      {course.author}
                    </span>
                  </div>

                  <Link
                    href={`/kelas/${course.skillId}`}
                    className="min-h-[36px] inline-flex items-center justify-center bg-[#2563EB] rounded-full px-4 py-1.5 font-bold text-white text-xs whitespace-nowrap active:scale-95 md:hover:bg-[#1D4ED8] transition shrink-0 touch-manipulation"
                  >
                    Mulai Pelajari
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#E2E8F0] rounded-[24px] p-8 text-center text-[#64748B] text-sm">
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
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-[#0F172A] font-bold text-sm">
          Memuat hasil pencarian...
        </div>
      }
    >
      <PencarianContent />
    </Suspense>
  );
};

export default Pencarian;
