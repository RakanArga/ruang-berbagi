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
    <main className="bg-[#b9ffcc] min-h-screen w-full flex flex-col font-sans">
      {/* Top Black Bar */}
      <div className="w-full h-[49px] bg-black shrink-0" />

      {/* Top Green Header & Search Bar */}
      <header
        className="w-full bg-[#01934d] px-5 py-3.5 shrink-0"
        aria-label="Header Pencarian"
      >
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          {/* Logo Ruang Berbagi (kembali ke Dashboard) */}
          <Link
            href="/dashboard"
            aria-label="Kembali ke Dashboard"
            className="w-11 h-11 flex items-center justify-center shrink-0"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="w-full h-full object-contain"
            />
          </Link>

          {/* Search Input Form */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 flex items-center gap-2.5 bg-[#6bc992] border-2 border-[#b9ffcc] rounded-full px-4 py-2"
          >
            <button
              type="submit"
              aria-label="Cari skill"
              className="shrink-0 cursor-pointer"
            >
              <img src="/search.svg" alt="" aria-hidden="true" className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Telusuri Skill..."
              aria-label="Telusuri Skill"
              className="w-full bg-transparent text-sm text-[#01934d] placeholder:italic placeholder:text-[#2a945b] focus:outline-none"
            />
          </form>
        </div>
      </header>

      {/* Sub-Header Bar: Counter Hasil (Kiri) & Dropdown Kategori (Kanan) */}
      <div className="w-full bg-[#2ba866] px-5 py-2.5 shrink-0">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          {/* Counter Jumlah Kelas */}
          <p className="text-[#b9ffcc] text-xs sm:text-sm font-normal">
            Menampilkan :{" "}
            <span className="font-bold">{filteredCourses.length} Hasil</span>
          </p>

          {/* Dropdown Filter Kategori */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsCategoryOpen((prev) => !prev)}
              aria-expanded={isCategoryOpen}
              className="bg-[#b9ffcc] border-2 border-[#8ce4ad] rounded-full px-4 py-1 font-bold text-[#01934d] text-xs sm:text-sm flex items-center gap-1.5 hover:bg-white transition cursor-pointer"
            >
              <span>{isCategoryOpen ? "v" : ">"}</span>
              <span>
                {selectedCategory === "Semua" ? "Kategori" : selectedCategory}
              </span>
            </button>

            {isCategoryOpen && (
              <ul
                role="listbox"
                className="absolute right-0 mt-1.5 w-48 bg-[#f6f4f1] border-2 border-[#01934d] rounded-2xl shadow-lg py-1.5 z-30 overflow-hidden"
              >
                {CATEGORIES.map((category) => (
                  <li key={category}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory(category);
                        setIsCategoryOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs sm:text-sm transition cursor-pointer ${
                        selectedCategory === category
                          ? "bg-[#01934d] text-[#b9ffcc] font-bold"
                          : "text-[#01934d] hover:bg-[#b9ffcc]/60"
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
      <section className="flex-1 w-full max-w-3xl mx-auto px-5 py-6 flex flex-col gap-5">
        {/* Heading Hasil Pencarian */}
        <div className="w-fit max-w-full">
          <h1 className="font-bold text-[#01934d] text-base sm:text-lg leading-snug">
            Hasil Pencarian Untuk{" "}
            <span className="italic font-normal text-[#0088cc]">
              “{initialQuery || "Semua Skill"}”
            </span>
          </h1>
          <hr className="border-0 h-[3px] bg-[#5bc489] rounded-full mt-1.5 w-[85%]" />
        </div>

        {/* Grid Hasil Pencarian */}
        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCourses.map((course) => (
              <article
                key={course.skillId}
                className="bg-[#01934d] border-2 border-[#30ae6f] rounded-[20px] p-4 flex flex-col gap-3.5 shadow-sm"
              >
                {/* Baris Atas: Thumbnail Persegi + Detail Kelas */}
                <div className="flex items-start gap-4">
                  {/* Kotak Sampul Kelas (Thumbnail) */}
                  <div className="w-[104px] h-[104px] bg-white border-2 border-[#8ce4ad] overflow-hidden flex items-center justify-center shrink-0">
                    {course.thumbnail && (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  {/* Info Kategori, Judul, Skill ID, Rating */}
                  <div className="flex flex-col gap-1 text-[#b9ffcc]">
                    <span className="font-bold text-xs">
                      [ Kategori : {course.category} ]
                    </span>
                    <h2 className="text-sm font-normal leading-snug">
                      {course.title}
                    </h2>
                    <span className="text-xs text-[#b9ffcc]/90">
                      Skill ID : {course.skillId}
                    </span>
                    <span className="text-xs text-[#b9ffcc]/90">
                      Rating : {course.rating}
                    </span>
                  </div>
                </div>

                {/* Baris Bawah: Avatar + Nama Pembuat Kelas & Tombol Mulai Pelajari */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-white border-2 border-[#8ce4ad] overflow-hidden flex items-center justify-center shrink-0">
                      {course.authorImage && (
                        <img
                          src={course.authorImage}
                          alt={course.author}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <span className="text-[#b9ffcc] text-xs sm:text-sm truncate">
                      {course.author}
                    </span>
                  </div>

                  <Link
                    href={`/kelas/${course.skillId}`}
                    className="bg-[#b9ffcc] border-2 border-[#8ce4ad] rounded-full px-4 py-1.5 font-bold text-[#01934d] text-xs hover:bg-white transition shrink-0"
                  >
                    Mulai Pelajari
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-[#f6f4f1] border-2 border-[#01934d] rounded-2xl p-6 text-center text-[#01934d] text-sm">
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
        <div className="min-h-screen bg-[#b9ffcc] flex items-center justify-center text-[#01934d] font-bold">
          Memuat hasil pencarian...
        </div>
      }
    >
      <PencarianContent />
    </Suspense>
  );
};

export default Pencarian;