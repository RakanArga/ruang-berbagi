"use client";
import { FormEvent, JSX, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export const SignUp = (): JSX.Element => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [nama, setNama] = useState("");
  const [umur, setUmur] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);
    setIsError(false);

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedNama = nama.trim();
    if (!trimmedEmail || !trimmedNama) {
      setIsError(true);
      setStatusMessage("Email dan nama lengkap wajib diisi.");
      return;
    }

    const parsedUmur = Number(umur);
    if (!Number.isInteger(parsedUmur) || parsedUmur < 17) {
      setIsError(true);
      setStatusMessage("Pendaftaran ditolak. Pengguna harus berusia minimal 17 tahun (bilangan bulat).");
      return;
    }

    if (password.length < 8) {
      setIsError(true);
      setStatusMessage("Password minimal harus terdiri dari 8 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setIsError(true);
      setStatusMessage("Password dan Konfirmasi Password tidak cocok!");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          nama: nama.trim(),
          umur: parsedUmur,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setIsError(true);
        setStatusMessage(data.message || "Gagal mendaftarkan akun.");
        return;
      }

      setIsError(false);
      setStatusMessage("Pendaftaran berhasil! Mengalihkan ke halaman login...");
      setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch {
      setIsError(true);
      setStatusMessage("Gagal terhubung ke server. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#F8FAFC] text-[#0F172A] flex flex-col justify-between overflow-x-hidden font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-[#0F172A]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-3">
          <Link
            href="/main"
            className="flex items-center gap-2.5 shrink-0 min-h-[40px] touch-manipulation active:scale-95 transition"
            aria-label="Kembali ke Beranda"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="h-9 sm:h-10 w-auto object-contain pointer-events-none"
            />
          </Link>
          <Link
            href="/login"
            className="min-h-[38px] px-4 py-1.5 inline-flex items-center justify-center border border-white/20 text-[#E2E8F0] md:hover:text-white md:hover:bg-white/10 text-sm font-semibold rounded-full transition touch-manipulation active:scale-95"
          >
            Log In
          </Link>
        </div>
      </header>

      {/* Content */}
      <div className="relative flex-1 flex items-center justify-center px-4 py-10 sm:py-12">
        <div
          className="pointer-events-none absolute top-10 left-10 w-64 h-64 rounded-full bg-[#CCFBF1] blur-3xl opacity-60"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-10 right-10 w-64 h-64 rounded-full bg-[#DBEAFE] blur-3xl opacity-60"
          aria-hidden="true"
        />

        <section
          className="relative w-full max-w-md bg-white rounded-[28px] border border-[#E2E8F0] shadow-[0_20px_50px_rgba(15,23,42,0.08)] p-6 sm:p-8"
          aria-labelledby="signup-page-title"
        >
          <div className="flex flex-col items-center text-center mb-6">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#CCFBF1] border border-[#0D9488]/20 text-[#0F766E] text-xs font-bold tracking-wide uppercase mb-3">
              Halaman Sign Up
            </span>
            <h1
              id="signup-page-title"
              className="text-2xl font-extrabold text-[#0F172A] tracking-tight"
            >
              Buat Akun Baru
            </h1>
            <p className="mt-1.5 text-sm text-[#475569]">
              Mulai dari penasaran, jadi keahlian bersama Ruang Berbagi.
            </p>
          </div>

          {statusMessage && (
            <div
              role="status"
              aria-live="polite"
              className={`mb-4 px-4 py-2.5 rounded-xl border text-xs font-semibold text-center ${
                isError
                  ? "bg-red-50 border-red-200 text-red-700"
                  : "bg-emerald-50 border-emerald-200 text-emerald-700"
              }`}
            >
              {statusMessage}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-4"
            aria-label="Formulir pendaftaran"
          >
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan Alamat Email..."
                required
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 outline-none transition"
              />
            </div>

            <div>
              <label
                htmlFor="nama"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Nama Lengkap
              </label>
              <input
                id="nama"
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Masukkan Nama Lengkap..."
                required
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 outline-none transition"
              />
            </div>

            <div>
              <label
                htmlFor="umur"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Umur
              </label>
              <input
                id="umur"
                type="number"
                min={1}
                step={1}
                value={umur}
                onChange={(e) => setUmur(e.target.value)}
                placeholder="Minimal 17 tahun..."
                required
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 outline-none transition"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter..."
                required
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 outline-none transition"
              />
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Konfirmasi Password
              </label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Masukkan Password Ulang..."
                required
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 outline-none transition"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[46px] mt-2 bg-[#2563EB] md:hover:bg-[#1D4ED8] text-white font-bold text-sm rounded-full shadow-[0_8px_20px_rgba(37,99,235,0.25)] transition touch-manipulation active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? "Mendaftarkan..." : "Sign Up"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs sm:text-sm text-[#475569]">
            Sudah punya akun?{" "}
            <Link
              href="/login"
              className="font-bold text-[#2563EB] md:hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
};

export default SignUp;
