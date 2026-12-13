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

          {/* Input Username */}
          <label
            htmlFor="username"
            className="font-bold text-[#eafaf8] text-base mb-1.5"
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
            className="w-full bg-[#eafaf8] border-2 border-[#eafaf8] rounded-full py-2.5 font-bold text-[#1d5a5f] text-base hover:bg-white transition cursor-pointer relative"
          >
            Sign Up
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