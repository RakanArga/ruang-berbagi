"use client";
import { FormEvent, JSX, useState } from "react";
import Link from "next/link";

export const Login = (): JSX.Element => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(`Memproses login untuk ${username || "pengguna"}...`);
  };

  const handleSignUp = () => {
    setStatusMessage("Membuka halaman pendaftaran...");
  };

  return (
    <main className="bg-[#b9ffcc] min-h-screen w-full flex flex-col justify-between font-sans">
      {/* Top Black Bar */}
      <div className="w-full h-[49px] bg-black shrink-0" />

      {/* Bagian Atas: Logo & Badge "Halaman Login" */}
      <section
        className="w-full max-w-[412px] mx-auto px-6 pt-12 pb-10 flex flex-col items-center justify-center"
        aria-labelledby="login-page-title"
      >
        {/* Logo (sesuaikan src jika nama file logo hijau Anda berbeda) */}
        <a href="/main">
          <img
            src="/Icon2.svg"
            alt="Logo Ruang Berbagi"
            className="w-[125px] h-[125px] object-contain mb-6"
          />
        </a>

        {/* Badge Pill "Halaman Login" */}
        <div className="bg-[#01934d] border-2 border-[#8ce4ad] rounded-full px-12 py-2 shadow-sm">
          <h1
            id="login-page-title"
            className="font-bold text-[#b9ffcc] text-base text-center whitespace-nowrap"
          >
            Halaman Login
          </h1>
        </div>
      </section>

      {/* Bagian Tengah: Form Login Hijau Tua */}
      <section
        className="w-full bg-[#01934d] py-10 px-6 flex flex-col items-center"
        aria-label="Formulir masuk"
      >
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-[300px] flex flex-col"
        >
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
            className="w-full bg-[#f6f4f1] border-2 border-[#8ce4ad] rounded-[16px] px-4 py-3 text-sm text-black placeholder:italic placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-[#b9ffcc] mb-6"
          />

          {/* Tombol Login */}
          <button
            type="submit"
            className="w-full bg-[#b9ffcc] border-2 border-[#8ce4ad] rounded-full py-2.5 font-bold text-[#01934d] text-base hover:bg-white transition cursor-pointer"
          >
            Login
          </button>

          {/* Garis Pembatas Horizontal */}
          <hr className="w-[90%] mx-auto border-0 h-[2px] bg-[#8ce4ad] rounded-full my-5" />

          {/* Tombol Sign Up */}
          <Link
            href="/signup"
            className="w-full bg-transparent border-2 border-[#b9ffcc] rounded-full py-2.5 font-bold text-[#b9ffcc] text-base text-center hover:bg-[#b9ffcc]/10 transition cursor-pointer"
          >
            Sign Up
          </Link>

          {statusMessage && (
            <p
              role="status"
              aria-live="polite"
              className="mt-4 text-center text-xs text-[#b9ffcc]"
            >
              {statusMessage}
            </p>
          )}
        </form>
      </section>

      {/* Ruang Hijau Muda di Bagian Bawah (mengisi sisa tinggi layar) */}
      <div className="w-full flex-1 min-h-[80px] bg-[#b9ffcc]" />
    </main>
  );
};

export default Login;