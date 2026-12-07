"use client";
import { FormEvent, JSX, useState } from "react";
import Link from "next/link";

export const SignUp = (): JSX.Element => {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setIsError(true);
      setStatusMessage("Password dan Konfirmasi Password tidak cocok!");
      return;
    }

    setIsError(false);
    setStatusMessage(`Pendaftaran berhasil untuk ${username || email}!`);
  };

  return (
    <main className="bg-[#b9ffcc] min-h-screen w-full flex flex-col justify-between font-sans">
      {/* Top Black Bar */}
      <div className="w-full h-[49px] bg-black shrink-0" />

      {/* Bagian Atas: Logo & Badge "Halaman Sign Up" */}
      <section
        className="w-full max-w-[412px] mx-auto px-6 pt-12 pb-10 flex flex-col items-center justify-center"
        aria-labelledby="signup-page-title"
      >
        {/* Logo (klik untuk kembali ke halaman utama) */}
        <Link
          href="/"
          aria-label="Kembali ke Beranda"
          className="w-[125px] h-[125px] overflow-hidden mb-6 flex items-center justify-center"
        >
          <img
            src="/Icon2.svg"
            alt="Logo Ruang Berbagi"
            className="w-full h-full object-contain scale-105"
          />
        </Link>

        {/* Badge Pill "Halaman Sign Up" */}
        <div className="bg-[#01934d] border-2 border-[#8ce4ad] rounded-full px-12 py-2 shadow-sm">
          <h1
            id="signup-page-title"
            className="font-bold text-[#b9ffcc] text-base text-center whitespace-nowrap"
          >
            Halaman Sign Up
          </h1>
        </div>
      </section>

      {/* Bagian Tengah: Form Sign Up Hijau Tua */}
      <section
        className="w-full bg-[#01934d] py-10 px-6 flex flex-col items-center"
        aria-label="Formulir pendaftaran"
      >
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-[300px] flex flex-col"
        >
          {/* Input Email */}
          <label
            htmlFor="email"
            className="font-bold text-[#b9ffcc] text-base mb-1.5"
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
            className="w-full bg-[#f6f4f1] border-2 border-[#8ce4ad] rounded-[16px] px-4 py-3 text-sm text-black placeholder:italic placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-[#b9ffcc] mb-4"
          />

          {/* Input Username */}
          <label
            htmlFor="username"
            className="font-bold text-[#b9ffcc] text-base mb-1.5"
          >
            Username
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Masukkan Username..."
            required
            className="w-full bg-[#f6f4f1] border-2 border-[#8ce4ad] rounded-[16px] px-4 py-3 text-sm text-black placeholder:italic placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-[#b9ffcc] mb-4"
          />

          {/* Input Password */}
          <label
            htmlFor="password"
            className="font-bold text-[#b9ffcc] text-base mb-1.5"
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
            className="w-full bg-[#f6f4f1] border-2 border-[#8ce4ad] rounded-[16px] px-4 py-3 text-sm text-black placeholder:italic placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-[#b9ffcc] mb-4"
          />

          {/* Input Konfirmasi Password */}
          <label
            htmlFor="confirm-password"
            className="font-bold text-[#b9ffcc] text-base mb-1.5"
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
            className="w-full bg-[#f6f4f1] border-2 border-[#8ce4ad] rounded-[16px] px-4 py-3 text-sm text-black placeholder:italic placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-[#b9ffcc] mb-7"
          />

          {/* Tombol Sign Up */}
          <button
            type="submit"
            className="w-full bg-[#b9ffcc] border-2 border-[#8ce4ad] rounded-full py-2.5 font-bold text-[#01934d] text-base hover:bg-white transition cursor-pointer"
          >
            Sign Up
          </button>

          {statusMessage && (
            <p
              role="status"
              aria-live="polite"
              className={`mt-4 text-center text-xs font-medium ${
                isError ? "text-[#ffd6d6]" : "text-[#b9ffcc]"
              }`}
            >
              {statusMessage}
            </p>
          )}
        </form>
      </section>

      {/* Ruang Hijau Muda di Bagian Bawah */}
      <div className="w-full flex-1 min-h-[60px] bg-[#b9ffcc]" />
    </main>
  );
};

export default SignUp;