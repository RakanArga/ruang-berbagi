"use client";
import { FormEvent, JSX, Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

interface SearchCourseItem {
  category: string;
  title: string;
  skillId: string;
  rating: string;
  author: string;
  authorImage?: string;
  thumbnail?: string;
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

// Contoh data kelas (nanti bisa diganti dengan data dari database/API)
const ALL_COURSES: SearchCourseItem[] = [
  {
    category: "Desain",
    title: "Dasar-Dasar UI/UX Design",
    skillId: "ASDWERE1203",
    rating: "4/5",
    author: "Restu Pratama",
  },
  {
    category: "Pemrograman",
    title: "Dasar-Dasar React & TypeScript",
    skillId: "ASDWERE1208",
    rating: "5/5",
    author: "Akbar Gilang",
  },
];

function PencarianContent(): JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);

  // Filter otomatis berdasarkan kata kunci di URL & kategori yang dipilih
  const filteredCourses = useMemo(() => {
    const keyword = initialQuery.trim().toLowerCase();

    return ALL_COURSES.filter((course) => {
      const matchesCategory =
        selectedCategory === "Semua" || course.category === selectedCategory;
      const matchesKeyword =
        !keyword ||
        course.title.toLowerCase().includes(keyword) ||
        course.category.toLowerCase().includes(keyword) ||
        course.skillId.toLowerCase().includes(keyword) ||
        course.author.toLowerCase().includes(keyword);

      return matchesCategory && matchesKeyword;
    });
  }, [initialQuery, selectedCategory]);

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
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
                src="/search.svg"
                alt=""
                aria-hidden="true"
                className="w-5 h-5 pointer-events-none"
              />
            </button>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Telusuri Skill..."
              aria-label="Telusuri Skill"
              className="w-full min-w-0 bg-transparent text-xs sm:text-sm text-[#daf6f7] placeholder:italic placeholder:text-[#daf6f7]/80 focus:outline-none"
            />
          </form>
        </div>
      </header>

      {/* Sub-Header Bar: Counter Hasil (Kiri) & Dropdown Kategori (Kanan) */}
      <div className="w-full bg-[#84a9ab] px-4 sm:px-5 py-2.5 shrink-0 relative z-20">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          {/* Counter Jumlah Kelas */}
          <p className="text-[#1d5a5f] text-xs sm:text-sm font-normal truncate">
            Menampilkan :{" "}
            <span className="font-bold">{filteredCourses.length} Hasil</span>
          </p>

          {/* Dropdown Filter Kategori */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setIsCategoryOpen((prev) => !prev)}
              aria-expanded={isCategoryOpen}
              className="min-h-[36px] bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-3.5 sm:px-4 py-1 font-bold text-[#eafaf8] text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap active:scale-95 md:hover:bg-[#154549] transition cursor-pointer touch-manipulation"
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

        {/* Grid Hasil Pencarian */}
        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCourses.map((course) => (
              <article
                key={course.skillId}
                className="bg-[#daf6f7] border-2 border-[#1d5a5f] rounded-[20px] p-3.5 sm:p-4 flex flex-col gap-3.5 shadow-sm"
              >
                {/* Baris Atas: Thumbnail Persegi + Detail Kelas */}
                <div className="flex items-start gap-3 sm:gap-4">
                  {/* Kotak Sampul Kelas (Thumbnail) */}
                  <div className="w-[92px] h-[92px] sm:w-[104px] sm:h-[104px] bg-white border-2 border-[#1d5a5f] overflow-hidden flex items-center justify-center shrink-0">
                    {course.thumbnail && (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  {/* Info Kategori, Judul, Skill ID, Rating */}
                  <div className="flex flex-col gap-1 text-[#1d5a5f] min-w-0 flex-1">
                    <span className="font-bold text-xs">
                      [ Kategori : {course.category} ]
                    </span>
                    <h2 className="text-sm font-normal leading-snug break-words">
                      {course.title}
                    </h2>
                    <span className="text-xs text-[#1d5a5f]/90 truncate">
                      Skill ID : {course.skillId}
                    </span>
                    <span className="text-xs text-[#1d5a5f]/90">
                      Rating : {course.rating}
                    </span>
                  </div>
                </div>

                {/* Baris Bawah: Avatar + Nama Pembuat Kelas & Tombol Mulai Pelajari */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border-2 border-[#1d5a5f] overflow-hidden flex items-center justify-center shrink-0">
                      {course.authorImage && (
                        <img
                          src={course.authorImage}
                          alt={course.author}
                          className="w-full h-full object-cover"
                        />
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