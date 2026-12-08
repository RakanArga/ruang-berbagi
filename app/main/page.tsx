"use client";
import { JSX, useState } from "react";
import Link from "next/link";

const firstReviewStars = [
  "/Star1.svg",
  "/Star1.svg",
  "/Star1.svg",
  "/Star1.svg",
  "/Star2.svg",
];
const secondReviewStars = [
  "/Star1.svg",
  "/Star1.svg",
  "/Star1.svg",
  "/Star1.svg",
  "/Star1.svg",
];

const reviews = [
  {
    rating: "4/5",
    stars: firstReviewStars,
    text: '"Tampilan websitenya sangat bersih dan navigasinya gampang dipahami, bikin pengalaman lebih nyaman"',
    author: "Restu Pratama",
    image: "/shape.png",
  },
  {
    rating: "5/5",
    stars: secondReviewStars,
    text: '"Layanan yang diberikan sangat memuaskan, proses pemesanannya praktis dan respons adminnya juga ramah."',
    author: "Akbar Gilang",
    image: "/image.png",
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

const navigationLinks = ["Kebijakan Privasi", "Syarat & Ketentuan", "FAQ"];

const contactDetails = [
  "EmailWebsite@gmail.com",
  "Jl. Jalan II, Blok M",
  "0812345678",
];

export const Utama = (): JSX.Element => {
  const [activeAction, setActiveAction] = useState<string | null>(null);

  const handleAction = (action: string) => {
    setActiveAction(action);
  };

  return (
    <main className="bg-[#b9ffcc] min-h-screen w-full flex flex-col justify-between font-sans">
      {/* Header / Navbar */}
      <header className="w-full" aria-label="Navigasi utama">
        <div className="w-full h-[49px] bg-black" />
        <div className="w-full bg-[#01934d] px-6 py-4">
          <div className="max-w-[412px] mx-auto flex items-center justify-between">
            {/* Logo + Ruang Berbagi */}
            <a
              href=""
              className="flex items-center gap-2.5"
              aria-label="Ruang Berbagi"
            >
              <img
                src="/Icon.svg"
                alt=""
                aria-hidden="true"
                className="w-11 h-11 shrink-0"
              />
              <div className="flex flex-col leading-tight text-[#b9ffcc] text-sm font-normal">
                <span>Ruang</span>
                <span>Berbagi</span>
              </div>
            </a>

            <div className="flex items-center gap-3.5">
              <Link
                href="/login"
                className="font-bold text-[#b9ffcc] text-sm underline"
                aria-label="Masuk ke akun"
              >
                Log In
              </Link>
              <Link
                href="/signup"
                className="px-4 py-2 bg-[#b9ffcc] rounded-[90px] border-2 border-[#8ce4ad] font-bold text-[#30ae6f] text-sm"
                aria-label="Daftar sekarang"
              >
                Daftar Sekarang
              </Link>
            </div>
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

      {/* Main Content Container */}
      <div className="w-full max-w-[412px] mx-auto px-4 py-10 flex flex-col items-center gap-12 flex-1">
        {/* Hero Section */}
        <section
          id="beranda"
          className="flex flex-col items-center text-center relative"
          aria-labelledby="hero-title"
        >
          <div className="relative flex flex-col items-center mb-4">
            <h1
              id="hero-title"
              className="font-bold text-[#01934d] text-[32px] leading-tight z-10"
            >
              Belajar Skill Baru
              <br />
              Jadi Lebih Mudah
            </h1>
            <img
              className="w-[271px] h-12 -mt-6 pointer-events-none"
              alt="Ruang Berbagi"
              src="/Icon.svg"
            />
          </div>

          <p className="text-[#30ae6f] text-base leading-normal max-w-[354px]">
            Pilih topik yang kamu suka, ikuti panduannya langkah demi langkah,
            dan raih keahlian baru dalam hitungan minggu.
          </p>
        </section>

        {/* Cara Kerja Section */}
        <section
          id="cara-kerja"
          className="w-full flex flex-col items-center"
          aria-labelledby="how-it-works-title"
        >
          {/* Badge Header menggunakan Rectangle-30.svg */}
          <div className="relative flex items-center justify-center w-[202px] h-[34px]">
            <img
              className="absolute inset-0 w-full h-full"
              alt=""
              aria-hidden="true"
              src="/Rectangle-30.svg"
            />
            <h2
              id="how-it-works-title"
              className="relative z-10 font-bold text-[#b9ffcc] text-base text-center whitespace-nowrap"
            >
              Cara Kerja
            </h2>
          </div>

          {/* Teks biasa (bukan button) */}
          <p className="mt-3 mb-6 font-bold text-[#30ae6f] text-base text-center">
            Mulai Belajar Sekarang!
          </p>

          {/* Steps Flow */}
          <ol
            className="w-full grid grid-cols-3 gap-2 items-start text-center"
            aria-label="Langkah belajar"
          >
            {steps.map((step, index) => (
              <li
                key={step.number}
                className="flex flex-col items-center relative"
              >
                <div
                  className="w-[45px] h-[45px] bg-[#8ce4ad] rounded-full border-2 border-[#01934d] flex items-center justify-center z-10"
                  aria-hidden="true"
                >
                  <span className="font-bold text-white text-2xl">
                    {step.number}
                  </span>
                </div>

                {index < steps.length - 1 && (
                  <img
                    src="/Arrow.svg"
                    alt=""
                    aria-hidden="true"
                    className="absolute top-[15px] left-[calc(50%+26px)] w-[calc(100%-52px)] h-[15px] object-contain pointer-events-none"
                  />
                )}

                <span className="mt-2 font-bold text-[#01934d] text-xs sm:text-sm leading-tight px-1">
                  {step.title}
                </span>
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
          {/* Badge Header menggunakan Rectangle-31.svg */}
          <div className="relative flex items-center justify-center w-[211px] h-[34px] mb-6">
            <img
              className="absolute inset-0 w-full h-full"
              alt=""
              aria-hidden="true"
              src="/Rectangle-31.svg"
            />
            <h2
              id="reviews-title"
              className="relative z-10 font-bold text-[#b9ffcc] text-base text-center whitespace-nowrap"
            >
              Reviews
            </h2>
          </div>

          <div className="w-full grid grid-cols-2 gap-3">
            {reviews.map((review) => (
              <article
                key={review.author}
                aria-label={`Ulasan dari ${review.author}`}
                className="bg-[#f6f4f1] rounded-[20px] border-2 border-[#01934d] p-3 flex flex-col justify-between min-h-[185px]"
              >
                <div>
                  <div className="flex items-center gap-1 mb-2">
                    <span className="font-bold text-[#30ae6f] text-sm">
                      {review.rating}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {review.stars.map((star, starIndex) => (
                        <img
                          key={`${review.author}-${starIndex}`}
                          className="w-[18px] h-[18px]"
                          alt={`${starIndex + 1} dari 5 bintang`}
                          src={star}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-black text-xs leading-snug text-justify">
                    {review.text}
                  </p>
                </div>

                <div className="flex items-center gap-2 mt-3">
                  <img
                    src={review.image}
                    alt={`Foto profil ${review.author}`}
                    className="w-9 h-9 rounded-full border-[3px] border-[#30ae6f] object-cover shrink-0"
                  />
                  <span className="opacity-50 text-black text-xs leading-tight">
                    {review.author}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="w-full bg-[#01934d] py-7 px-6 text-white">
        <div className="max-w-[412px] mx-auto flex flex-col gap-6">
          {/* Top Row: Logo & Tagline */}
          <div className="flex items-center justify-between gap-4">
            <a
              href="#beranda"
              className="flex items-center gap-3"
              aria-label="Kembali ke Ruang Berbagi"
            >
              <img
                src="/Icon.svg"
                alt=""
                aria-hidden="true"
                className="w-12 h-12 shrink-0"
              />
              <div className="flex flex-col leading-tight text-[#b9ffcc] text-sm">
                <span>Ruang</span>
                <span>Berbagi</span>
              </div>
            </a>

            <p className="font-bold italic text-white text-base max-w-[210px] leading-snug">
              &quot;Mulai dari Penasaran, Jadi Keahlian.&quot;
            </p>
          </div>

          {/* Bottom Row: Socials, Navigation, Contact */}
          <div className="grid grid-cols-[auto_1fr_1.3fr] gap-4 items-start">
            {/* Kotak ikon media sosial (sesuaikan src gambar ikon milik Anda) */}
            <div className="flex flex-col gap-2">
              <a
                href="#instagram"
                aria-label="Instagram"
                className="w-[30px] h-[30px] bg-[#b9ffcc] rounded-[10px] flex items-center justify-center"
              >
                <img
                  src="/instagram.svg"
                  alt="Instagram"
                  className="w-[18px] h-[18px]"
                />
              </a>
              <a
                href="#youtube"
                aria-label="YouTube"
                className="w-[30px] h-[30px] bg-[#b9ffcc] rounded-[10px] flex items-center justify-center"
              >
                <img
                  src="/youtube.svg"
                  alt="YouTube"
                  className="w-[18px] h-[18px]"
                />
              </a>
              <a
                href="#linkedin"
                aria-label="LinkedIn"
                className="w-[30px] h-[30px] bg-[#b9ffcc] rounded-[10px] flex items-center justify-center"
              >
                <img
                  src="/linkedin.svg"
                  alt="LinkedIn"
                  className="w-4 h-4"
                />
              </a>
            </div>

            {/* Navigasi */}
            <nav aria-label="Tautan footer">
              <h2 className="text-[#b9ffcc] text-sm mb-2">Navigasi</h2>
              <ul className="flex flex-col gap-2 text-[13px]">
                {navigationLinks.map((link) => (
                  <li key={link}>
                    <a href={`#${link.toLowerCase().replaceAll(" ", "-")}`}>
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Kontak & Alamat */}
            <div>
              <h2 className="text-[#b9ffcc] text-sm mb-2">
                Kontak &amp; Alamat
              </h2>
              <div className="flex items-start gap-2.5">
                <img
                  className="w-2.5 h-[62px] mt-1 shrink-0"
                  alt=""
                  aria-hidden="true"
                  src="/Ellipse.svg"
                />
                <ul className="flex flex-col gap-2 text-[13px]">
                  {contactDetails.map((detail) => (
                    <li key={detail} className="break-all">
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default Utama;