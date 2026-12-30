"use client";
import { FormEvent, JSX, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export const Login = (): JSX.Element => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);
    setIsError(false);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setIsError(true);
      setStatusMessage("Email dan password wajib diisi.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setIsError(true);
        setStatusMessage(data.message || "Email atau password salah.");
        return;
      }

      setIsError(false);
      setStatusMessage(data.message || "Login berhasil. Mengalihkan...");
      router.push("/dashboard");
      router.refresh();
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
            href="/"
            className="flex items-center gap-2.5 shrink-0 min-h-[40px] touch-manipulation active:scale-95 transition"
            aria-label="Kembali ke beranda"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="h-9 sm:h-10 w-auto object-contain pointer-events-none"
            />
          </Link>
          <Link
            href="/signup"
            className="min-h-[38px] px-4 py-1.5 inline-flex items-center justify-center bg-[#2563EB] md:hover:bg-[#1D4ED8] text-white text-sm font-bold rounded-full transition touch-manipulation active:scale-95"
          >
            Daftar Sekarang
          </Link>
        </div>
      </header>

      {/* Content */}
      <div className="relative flex-1 flex items-center justify-center px-4 py-12">
        <div
          className="pointer-events-none absolute top-10 right-10 w-64 h-64 rounded-full bg-[#DBEAFE] blur-3xl opacity-60"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-10 left-10 w-64 h-64 rounded-full bg-[#CCFBF1] blur-3xl opacity-60"
          aria-hidden="true"
        />

        <section className="relative w-full max-w-md bg-white rounded-[28px] border border-[#E2E8F0] shadow-[0_20px_50px_rgba(15,23,42,0.08)] p-6 sm:p-8">
          <div className="flex flex-col items-center text-center mb-6">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] text-xs font-bold tracking-wide uppercase mb-3">
              Halaman Login
            </span>
            <h1 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Selamat Datang Kembali
            </h1>
            <p className="mt-1.5 text-sm text-[#475569]">
              Masuk untuk melanjutkan progres belajarmu.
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-username"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Email
              </label>
              <input
                id="login-username"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan email"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 outline-none transition"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 outline-none transition"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] mt-2 bg-[#2563EB] md:hover:bg-[#1D4ED8] text-white font-bold text-sm rounded-full shadow-[0_8px_20px_rgba(37,99,235,0.25)] transition touch-manipulation active:scale-95 cursor-pointer"
            >
              Masuk Sekarang
            </button>
          </form>

          <p className="mt-6 text-center text-xs sm:text-sm text-[#475569]">
            Belum punya akun?{" "}
            <Link
              href="/signup"
              className="font-bold text-[#2563EB] md:hover:underline"
            >
              Sign Up di sini
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
};

export default Login;