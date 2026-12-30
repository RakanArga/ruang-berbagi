"use client";
import { JSX, useEffect, useState } from "react";
import Link from "next/link";

const firstReviewStars = [true, true, true, true, false];
const secondReviewStars = [true, true, true, true, true];

const reviews = [
  {
    rating: "4/5",
    stars: firstReviewStars,
    text: '"Tampilan websitenya sangat bersih dan navigasinya gampang dipahami, bikin pengalaman lebih nyaman"',
    author: "Restu Pratama",
    image: "/shape.svg",
  },
  {
    rating: "5/5",
    stars: secondReviewStars,
    text: '"Layanan yang diberikan sangat memuaskan, proses pemesanannya praktis dan respons adminnya juga ramah."',
    author: "Akbar Gilang",
    image: "/shape.svg",
  },
];

const steps = [
  {
    number: "1",
    title: "Buat Akun",
  },
  {
    number: "2",
    title: "Pilih Skill yang Ingin Dipelajari",
  },
  {
    number: "3",
    title: "Belajar & Kuasai Skill",
  },
];

const heroSlides = [
  {
    badge: "Kelas Unggulan",
    badgeStyle: "bg-[#CCFBF1] text-[#0F766E]",
    accentStyle: "from-[#2563EB] to-[#0D9488]",
    title: "Kuasai UI/UX Design dari Nol hingga Portofolio",
    description:
      "Pelajari riset pengguna, wireframing, hingga prototyping interaktif lewat studi kasus nyata.",
    highlights: [
      {
        label: "12 Modul Terstruktur",
        tag: "Pemula",
        progressClass: "w-full bg-[#2563EB]",
      },
      {
        label: "Studi Kasus Aplikasi Lokal",
        tag: "Praktik",
        progressClass: "w-3/4 bg-[#0D9488]",
      },
      {
        label: "Sertifikat Digital Siap Pajang",
        tag: "Bonus",
        progressClass: "w-1/2 bg-[#F59E0B]",
      },
    ],
  },
  {
    badge: "Favorit Pemula",
    badgeStyle: "bg-[#EFF6FF] text-[#2563EB]",
    accentStyle: "from-[#2563EB] to-[#60A5FA]",
    title: "Bangun Website Modern & Siap Pakai",
    description:
      "Dari dasar HTML & Tailwind hingga komponen interaktif untuk portofolio developer pertamamu.",
    highlights: [
      {
        label: "HTML, CSS & Responsive Layout",
        tag: "Dasar",
        progressClass: "w-full bg-[#2563EB]",
      },
      {
        label: "React & Next.js Interaktif",
        tag: "Proyek",
        progressClass: "w-4/5 bg-[#0D9488]",
      },
      {
        label: "Review Karya & Feedback",
        tag: "Aktif",
        progressClass: "w-2/3 bg-[#2563EB]",
      },
    ],
  },
  {
    badge: "Belajar Fleksibel",
    badgeStyle: "bg-[#FEF3C7] text-[#B45309]",
    accentStyle: "from-[#F59E0B] to-[#0D9488]",
    title: "Tingkatkan Skill Karier & Freelance",
    description:
      "Belajar 15 menit sehari dengan panduan langkah demi langkah yang mudah diikuti kapan saja.",
    highlights: [
      {
        label: "Digital Marketing & Copywriting",
        tag: "Populer",
        progressClass: "w-full bg-[#F59E0B]",
      },
      {
        label: "Manajemen Proyek & Produktivitas",
        tag: "Praktis",
        progressClass: "w-3/4 bg-[#0D9488]",
      },
      {
        label: "Strategi Siap Kerja & Freelance",
        tag: "Karier",
        progressClass: "w-3/5 bg-[#2563EB]",
      },
    ],
  },
  {
    badge: "Komunitas Aktif",
    badgeStyle: "bg-[#0F172A] text-white",
    accentStyle: "from-[#0F172A] to-[#2563EB]",
    title: "Belajar Bareng & Bagikan Karyamu",
    description:
      "Terhubung dengan pembelajar lain, diskusikan materi, dan kembangkan keahlian bersama.",
    highlights: [
      {
        label: "Forum Diskusi & Tanya Jawab",
        tag: "24/7",
        progressClass: "w-full bg-[#0F172A]",
      },
      {
        label: "Berbagi Kelas & Materi Pilihan",
        tag: "Kolaborasi",
        progressClass: "w-4/5 bg-[#2563EB]",
      },
      {
        label: "Progres Belajar Tersimpan",
        tag: "Otomatis",
        progressClass: "w-2/3 bg-[#0D9488]",
      },
    ],
  },
];

const navigationLinks = ["Kebijakan Privasi", "Syarat & Ketentuan", "FAQ"];

const contactDetails = [
  { label: "EmailWebsite@gmail.com", dotColor: "bg-[#2563EB]" },
  { label: "Jl. Jalan II, Blok M", dotColor: "bg-[#0D9488]" },
  { label: "0812345678", dotColor: "bg-[#F59E0B]" },
];

const socialLinks = [
  { label: "Instagram", short: "IG", href: "#instagram" },
  { label: "YouTube", short: "YT", href: "#youtube" },
  { label: "LinkedIn", short: "IN", href: "#linkedin" },
];

export const Utama = (): JSX.Element => {
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const handleAction = (action: string) => {
    setActiveAction(action);
  };

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPaused]);

  const activeSlide = heroSlides[currentSlide];

  return (
    <main className="bg-[#F8FAFC] min-h-screen w-full flex flex-col justify-between overflow-x-hidden font-sans text-[#0F172A]">
      {/* Header / Navbar */}
      <header
        className="sticky top-0 z-50 w-full bg-[#0F172A]/95 backdrop-blur-md border-b border-white/10 shadow-sm"
        aria-label="Navigasi utama"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-3">
          {/* Logo Ruang Berbagi */}
          <a
            href="#beranda"
            className="flex items-center gap-2.5 shrink-0 min-h-[40px] touch-manipulation active:scale-95 transition"
            aria-label="Ruang Berbagi"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="h-10 sm:h-11 w-auto object-contain shrink-0 pointer-events-none"
            />
          </a>

          {/* Desktop Quick Links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#CBD5E1]"
            aria-label="Tautan navigasi"
          >
            <a
              href="#beranda"
              className="md:hover:text-white transition whitespace-nowrap"
            >
              Beranda
            </a>
            <a
              href="#cara-kerja"
              className="md:hover:text-white transition whitespace-nowrap"
            >
              Cara Kerja
            </a>
            <a
              href="#reviews"
              className="md:hover:text-white transition whitespace-nowrap"
            >
              Reviews
            </a>
          </nav>

          {/* Auth Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/login"
              onClick={() => handleAction("login")}
              className="min-h-[38px] px-3 sm:px-4 py-1.5 inline-flex items-center justify-center rounded-full font-semibold text-[#E2E8F0] text-sm md:hover:text-white md:hover:bg-white/10 transition whitespace-nowrap touch-manipulation active:scale-95"
              aria-label="Masuk ke akun"
            >
              Log In
            </Link>
            <Link
              href="/signup"
              onClick={() => handleAction("signup")}
              className="min-h-[38px] px-4 sm:px-5 py-1.5 inline-flex items-center justify-center bg-[#2563EB] md:hover:bg-[#1D4ED8] rounded-full font-bold text-white text-sm shadow-sm transition whitespace-nowrap touch-manipulation active:scale-95"
              aria-label="Daftar sekarang"
            >
              Daftar Sekarang
            </Link>
          </div>
        </div>

        {activeAction && (
          <span className="sr-only" role="status" aria-live="polite">
            {activeAction === "login"
              ? "Membuka halaman masuk"
              : "Membuka halaman pendaftaran"}
          </span>
        )}
      </header>

      {/* Hero Section */}
      <section
        id="beranda"
        className="relative w-full overflow-hidden border-b border-[#E2E8F0] bg-gradient-to-b from-[#EFF6FF] via-[#F8FAFC] to-[#F8FAFC]"
        aria-labelledby="hero-title"
      >
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#DBEAFE] blur-3xl opacity-80"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-[#CCFBF1] blur-3xl opacity-70"
          aria-hidden="true"
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="flex flex-col items-center lg:items-start text-center lg:text-left min-w-0">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#CCFBF1] border border-[#0D9488]/20 text-[#0F766E] text-xs font-bold tracking-wide uppercase mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488]" />
                Ruang Berbagi
              </span>

              <h1
                id="hero-title"
                className="font-extrabold text-[#0F172A] text-[32px] sm:text-[44px] lg:text-[50px] leading-[1.14] tracking-tight"
              >
                Belajar Skill Baru
                <br />
                <span className="text-[#2563EB] inline-block">
                  Jadi Lebih Mudah
                  <span
                    className="block w-2/3 h-1.5 bg-gradient-to-r from-[#2563EB] to-[#0D9488] rounded-full mt-2.5 mx-auto lg:mx-0"
                    aria-hidden="true"
                  />
                </span>
              </h1>

              <p className="mt-5 text-[#475569] text-base sm:text-lg leading-relaxed max-w-xl">
                Pilih topik yang kamu suka, ikuti panduannya langkah demi
                langkah, dan raih keahlian baru dalam hitungan minggu.
              </p>

              {/* Hero CTAs */}
              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <Link
                  href="/signup"
                  onClick={() => handleAction("signup")}
                  className="min-h-[46px] px-7 py-3 inline-flex items-center justify-center bg-[#2563EB] md:hover:bg-[#1D4ED8] text-white rounded-full font-bold text-sm sm:text-[15px] shadow-[0_8px_22px_rgba(37,99,235,0.28)] transition touch-manipulation active:scale-95 whitespace-nowrap"
                >
                  Daftar Sekarang
                </Link>
                <a
                  href="#cara-kerja"
                  className="min-h-[46px] px-6 py-3 inline-flex items-center justify-center gap-2 bg-white md:hover:bg-[#EFF6FF] text-[#0F172A] border border-[#CBD5E1] rounded-full font-bold text-sm sm:text-[15px] transition touch-manipulation active:scale-95 whitespace-nowrap"
                >
                  <span>Lihat Cara Kerja</span>
                  <span className="text-[#2563EB]" aria-hidden="true">
                    &rarr;
                  </span>
                </a>
              </div>
            </div>

            {/* Hero Carousel UI (Terinspirasi Skilvul.com) */}
            <div
              className="relative w-full max-w-lg mx-auto lg:max-w-none min-w-0"
              role="region"
              aria-roledescription="carousel"
              aria-label="Sorotan program belajar Ruang Berbagi"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div className="relative bg-white rounded-[28px] border border-[#E2E8F0] shadow-[0_24px_54px_rgba(15,23,42,0.09)] overflow-hidden">
                {/* Top Gradient Accent */}
                <div
                  className={`h-1.5 w-full bg-gradient-to-r ${activeSlide.accentStyle} transition-all duration-300`}
                  aria-hidden="true"
                />

                <div className="p-5 sm:p-7">
                  {/* Slide Header */}
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${activeSlide.badgeStyle}`}
                    >
                      {activeSlide.badge}
                    </span>
                    <span className="text-xs font-bold text-[#64748B] tabular-nums">
                      0{currentSlide + 1} / 0{heroSlides.length}
                    </span>
                  </div>

                  {/* Slide Title & Description */}
                  <div className="min-h-[104px] sm:min-h-[96px]">
                    <h2 className="font-extrabold text-[#0F172A] text-lg sm:text-xl leading-snug">
                      {activeSlide.title}
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {activeSlide.description}
                    </p>
                  </div>

                  {/* Slide Curriculum / Highlight List */}
                  <div className="mt-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 sm:p-4 space-y-2.5">
                    {activeSlide.highlights.map((item) => (
                      <div
                        key={item.label}
                        className="bg-white rounded-xl border border-[#E2E8F0] px-3.5 py-2.5"
                      >
                        <div className="flex items-center justify-between gap-2 min-w-0">
                          <span className="text-xs font-bold text-[#0F172A] truncate">
                            {item.label}
                          </span>
                          <span className="text-[11px] font-semibold text-[#64748B] shrink-0">
                            {item.tag}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${item.progressClass}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Carousel Controls & Dots */}
                  <div className="mt-5 pt-4 border-t border-[#F1F5F9] flex items-center justify-between gap-3">
                    <div
                      className="flex items-center gap-1.5"
                      role="tablist"
                      aria-label="Pilih slide program"
                    >
                      {heroSlides.map((slide, idx) => (
                        <button
                          key={slide.title}
                          type="button"
                          role="tab"
                          aria-selected={idx === currentSlide}
                          aria-label={`Slide ${idx + 1}: ${slide.badge}`}
                          onClick={() => setCurrentSlide(idx)}
                          className={`h-2 rounded-full transition-all touch-manipulation cursor-pointer ${
                            idx === currentSlide
                              ? "w-6 bg-[#2563EB]"
                              : "w-2 bg-[#CBD5E1] md:hover:bg-[#94A3B8]"
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handlePrevSlide}
                        aria-label="Slide sebelumnya"
                        className="w-9 h-9 rounded-full border border-[#E2E8F0] bg-white md:hover:bg-[#EFF6FF] md:hover:border-[#93C5FD] text-[#0F172A] font-bold text-sm flex items-center justify-center transition touch-manipulation active:scale-95 cursor-pointer"
                      >
                        <span className="pointer-events-none" aria-hidden="true">
                          &larr;
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={handleNextSlide}
                        aria-label="Slide berikutnya"
                        className="w-9 h-9 rounded-full bg-[#0F172A] md:hover:bg-[#2563EB] text-white font-bold text-sm flex items-center justify-center transition touch-manipulation active:scale-95 cursor-pointer"
                      >
                        <span className="pointer-events-none" aria-hidden="true">
                          &rarr;
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20 flex flex-col gap-16 sm:gap-20 flex-1">
        {/* Cara Kerja Section */}
        <section
          id="cara-kerja"
          className="w-full flex flex-col items-center"
          aria-labelledby="how-it-works-title"
        >
          <div className="text-center max-w-xl mb-10 sm:mb-12">
            <h2
              id="how-it-works-title"
              className="inline-flex items-center px-4 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] text-xs font-bold tracking-wide uppercase mb-3"
            >
              Cara Kerja
            </h2>
            <p className="font-extrabold text-[#0F172A] text-2xl sm:text-3xl tracking-tight">
              Mulai Belajar Sekarang!
            </p>
          </div>

          {/* Steps Flow */}
          <ol
            className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-7 lg:gap-8"
            aria-label="Langkah belajar"
          >
            {steps.map((step, index) => (
              <li
                key={step.number}
                className="relative bg-white rounded-[24px] border border-[#E2E8F0] p-6 sm:p-7 shadow-[0_6px_24px_rgba(15,23,42,0.04)] md:hover:-translate-y-1 md:hover:border-[#93C5FD] md:hover:shadow-[0_14px_32px_rgba(37,99,235,0.10)] transition-all duration-300 flex flex-col items-center text-center min-w-0"
              >
                <span className="text-xs font-bold tracking-wider uppercase text-[#64748B] mb-3">
                  Langkah 0{step.number}
                </span>

                <div
                  className={`w-14 h-14 rounded-2xl shadow-md flex items-center justify-center mb-4 text-white ${
                    index === 0
                      ? "bg-[#2563EB]"
                      : index === 1
                        ? "bg-[#0D9488]"
                        : "bg-[#0F172A]"
                  }`}
                  aria-hidden="true"
                >
                  <span className="font-extrabold text-2xl">{step.number}</span>
                </div>

                <span className="font-bold text-[#0F172A] text-base sm:text-lg leading-snug">
                  {step.title}
                </span>

                {index < steps.length - 1 && (
                  <>
                    {/* Desktop Connector */}
                    <span
                      className={`hidden md:flex absolute top-1/2 -translate-y-1/2 left-full ml-3.5 lg:ml-4 -translate-x-1/2 w-7 h-7 rounded-full border items-center justify-center z-20 shadow-sm text-xs font-bold pointer-events-none ${
                        index === 0
                          ? "bg-[#EFF6FF] border-[#BFDBFE] text-[#2563EB]"
                          : "bg-[#CCFBF1] border-[#99F6E4] text-[#0D9488]"
                      }`}
                      aria-hidden="true"
                    >
                      &rarr;
                    </span>

                    {/* Mobile Connector */}
                    <span
                      className={`flex md:hidden absolute top-full mt-3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border items-center justify-center z-20 shadow-sm text-xs font-bold pointer-events-none ${
                        index === 0
                          ? "bg-[#EFF6FF] border-[#BFDBFE] text-[#2563EB]"
                          : "bg-[#CCFBF1] border-[#99F6E4] text-[#0D9488]"
                      }`}
                      aria-hidden="true"
                    >
                      &darr;
                    </span>
                  </>
                )}
              </li>
            ))}
          </ol>
        </section>

        {/* Reviews Section */}
        <section
          id="reviews"
          className="w-full flex flex-col items-center"
          aria-labelledby="reviews-title"
        >
          <div className="text-center max-w-xl mb-10 sm:mb-12">
            <h2
              id="reviews-title"
              className="inline-flex items-center px-4 py-1 rounded-full bg-[#CCFBF1] border border-[#0D9488]/20 text-[#0F766E] text-xs font-bold tracking-wide uppercase mb-3"
            >
              Reviews
            </h2>
            <p className="font-extrabold text-[#0F172A] text-2xl sm:text-3xl tracking-tight">
              Pengalaman Belajar Mereka
            </p>
          </div>

          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
            {reviews.map((review, index) => (
              <article
                key={review.author}
                aria-label={`Ulasan dari ${review.author}`}
                className="bg-white rounded-[24px] border border-[#E2E8F0] p-6 sm:p-8 shadow-[0_6px_24px_rgba(15,23,42,0.04)] md:hover:border-[#93C5FD] md:hover:shadow-[0_14px_34px_rgba(37,99,235,0.08)] transition-all duration-300 flex flex-col justify-between min-w-0"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-[#FEF3C7] font-bold text-[#B45309] text-xs">
                        {review.rating}
                      </span>
                      <div
                        className="flex items-center gap-0.5 text-base leading-none"
                        aria-label={`Rating ${review.rating}`}
                      >
                        {review.stars.map((filled, starIndex) => (
                          <span
                            key={`${review.author}-${starIndex}`}
                            className={
                              filled ? "text-[#F59E0B]" : "text-[#E2E8F0]"
                            }
                            aria-hidden="true"
                          >
                            &#9733;
                          </span>
                        ))}
                      </div>
                    </div>

                    <span
                      className="text-4xl leading-none font-serif text-[#E2E8F0] select-none shrink-0"
                      aria-hidden="true"
                    >
                      &ldquo;
                    </span>
                  </div>

                  <p className="text-[#334155] text-[15px] sm:text-base leading-relaxed text-left">
                    {review.text}
                  </p>
                </div>

                <div className="flex items-center gap-3.5 mt-6 pt-4 border-t border-[#F1F5F9] min-w-0">
                  <img
                    src={review.image}
                    alt={`Foto profil ${review.author}`}
                    className={`w-11 h-11 rounded-full border-2 object-cover shrink-0 ${
                      index === 0
                        ? "border-[#2563EB] bg-[#EFF6FF]"
                        : "border-[#2563EB] bg-[#EFF6FF]"
                    }`}
                  />
                  <span className="font-bold text-[#0F172A] text-sm leading-tight truncate">
                    {review.author}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="w-full bg-[#0F172A] text-[#F8FAFC]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.9fr_1.2fr] gap-10 lg:gap-12 items-start">
            {/* Brand, Tagline & Socials */}
            <div className="flex flex-col gap-4 min-w-0">
              <a
                href="#beranda"
                className="inline-flex items-center gap-2.5 w-fit touch-manipulation active:scale-95 transition"
                aria-label="Kembali ke Ruang Berbagi"
              >
                <img
                  src="/Icon.svg"
                  alt="Logo Ruang Berbagi"
                  className="h-14 sm:h-24 w-auto object-contain shrink-0 pointer-events-none"
                />
              </a>

              <p className="font-semibold italic text-[#CBD5E1] text-base max-w-xs leading-snug">
                &quot;Mulai dari Penasaran, Jadi Keahlian.&quot;
              </p>

              {/* Ikon media sosial (Code-Built) */}
              <div className="flex items-center gap-2.5 pt-1">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="w-10 h-10 bg-[#1E293B] border border-white/10 text-[#E2E8F0] rounded-xl flex items-center justify-center text-xs font-bold md:hover:bg-[#2563EB] md:hover:text-white md:hover:-translate-y-0.5 transition touch-manipulation active:scale-95"
                  >
                    {social.short}
                  </a>
                ))}
              </div>
            </div>

            {/* Navigasi */}
            <nav aria-label="Tautan footer" className="min-w-0">
              <h2 className="text-white font-bold text-xs tracking-wider uppercase mb-4">
                Navigasi
              </h2>
              <ul className="flex flex-col gap-3 text-sm text-[#94A3B8]">
                {navigationLinks.map((link) => (
                  <li key={link}>
                    <a
                      href={`#${link.toLowerCase().replaceAll(" ", "-")}`}
                      className="inline-flex items-center min-h-[28px] md:hover:text-white md:hover:underline transition touch-manipulation"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Kontak & Alamat */}
            <div className="min-w-0">
              <h2 className="text-white font-bold text-xs tracking-wider uppercase mb-4">
                Kontak &amp; Alamat
              </h2>
              <ul className="flex flex-col gap-3 text-sm leading-5 text-[#CBD5E1] min-w-0">
                {contactDetails.map((detail) => (
                  <li
                    key={detail.label}
                    className="flex items-center gap-2.5 break-words"
                  >
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${detail.dotColor}`}
                      aria-hidden="true"
                    />
                    <span>{detail.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#94A3B8]">
            <span>Ruang Berbagi</span>
            <a
              href="#beranda"
              className="md:hover:text-white transition inline-flex items-center gap-1.5 min-h-[32px] touch-manipulation"
            >
              Kembali ke atas
              <span aria-hidden="true">&uarr;</span>
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default Utama;