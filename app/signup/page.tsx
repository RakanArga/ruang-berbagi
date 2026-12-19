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
    <main className="bg-[#f4f9f9] min-h-screen w-full flex flex-col justify-between font-sans">

      {/* Bagian Atas: Logo & Badge "Halaman Sign Up" */}
      <section
        className="w-full max-w-[412px] mx-auto px-6 pt-12 pb-10 flex flex-col items-center justify-center"
        aria-labelledby="signup-page-title"
      >
        {/* Logo */}
        <Link href="/main" aria-label="Kembali ke Beranda">
          <img
            src="/Logo.svg"
            alt="Logo Ruang Berbagi"
            className="w-[250px] h-[150px] object-contain mb-6"
          />
        </Link>

        {/* Badge Pill "Halaman Sign Up" */}
        <div className="bg-[#eafaf8] border-2 border-[#1d5a5f] rounded-full px-12 py-2 shadow-sm">
          <h1
            id="signup-page-title"
            className="font-bold text-[#1d5a5f] text-base text-center whitespace-nowrap"
          >
            Halaman Sign Up
          </h1>
        </div>
      </section>

      {/* Bagian Tengah: Form Sign Up Teal Tua */}
      <section
        className="w-full bg-[#1d5a5f] py-10 px-6 flex flex-col items-center"
        aria-label="Formulir pendaftaran"
      >
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-[300px] flex flex-col"
        >
          {/* Input Email */}
          <label
            htmlFor="email"
            className="font-bold text-[#eafaf8] text-base mb-1.5"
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
            className="w-full bg-[#4e8085] border-2 border-[#eafaf8] rounded-[16px] px-4 py-3 text-sm text-[#eafaf8] placeholder:italic placeholder:text-[#eafaf8]/75 focus:outline-none focus:ring-2 focus:ring-[#eafaf8] mb-4"
          />

          {/* Input Nama Lengkap */}
          <label
            htmlFor="nama"
            className="font-bold text-[#eafaf8] text-base mb-1.5"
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
            className="w-full bg-[#4e8085] border-2 border-[#eafaf8] rounded-[16px] px-4 py-3 text-sm text-[#eafaf8] placeholder:italic placeholder:text-[#eafaf8]/75 focus:outline-none focus:ring-2 focus:ring-[#eafaf8] mb-4"
          />

          {/* Input Umur */}
          <label
            htmlFor="umur"
            className="font-bold text-[#eafaf8] text-base mb-1.5"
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
            className="w-full bg-[#4e8085] border-2 border-[#eafaf8] rounded-[16px] px-4 py-3 text-sm text-[#eafaf8] placeholder:italic placeholder:text-[#eafaf8]/75 focus:outline-none focus:ring-2 focus:ring-[#eafaf8] mb-4"
          />

          {/* Input Password */}
          <label
            htmlFor="password"
            className="font-bold text-[#eafaf8] text-base mb-1.5"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan Password..."
            required
            className="w-full bg-[#4e8085] border-2 border-[#eafaf8] rounded-[16px] px-4 py-3 text-sm text-[#eafaf8] placeholder:italic placeholder:text-[#eafaf8]/75 focus:outline-none focus:ring-2 focus:ring-[#eafaf8] mb-4"
          />

          {/* Input Konfirmasi Password */}
          <label
            htmlFor="confirm-password"
            className="font-bold text-[#eafaf8] text-base mb-1.5"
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
            className="w-full bg-[#4e8085] border-2 border-[#eafaf8] rounded-[16px] px-4 py-3 text-sm text-[#eafaf8] placeholder:italic placeholder:text-[#eafaf8]/75 focus:outline-none focus:ring-2 focus:ring-[#eafaf8] mb-7"
          />

          {/* Tombol Sign Up */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#eafaf8] border-2 border-[#eafaf8] rounded-full py-2.5 font-bold text-[#1d5a5f] text-base hover:bg-white transition cursor-pointer relative disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? "Mendaftarkan..." : "Sign Up"}
          </button>

          {statusMessage && (
            <p
              role="status"
              aria-live="polite"
              className={`mt-4 text-center text-xs font-medium ${
                isError ? "text-[#ffd6d6]" : "text-[#eafaf8]"
              }`}
            >
              {statusMessage}
            </p>
          )}
        </form>
      </section>

      {/* Ruang Terang di Bagian Bawah */}
      <div className="w-full flex-1 min-h-[60px] bg-[#f4f9f9]" />
    </main>
  );
};

export default SignUp;