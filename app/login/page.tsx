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
    <main className="bg-[#f4f9f9] min-h-screen w-full flex flex-col justify-between font-sans">

      {/* Bagian Atas: Logo & Badge "Halaman Login" */}
      <section
        className="w-full max-w-[412px] mx-auto px-6 pt-12 pb-10 flex flex-col items-center justify-center"
        aria-labelledby="login-page-title"
      >
        {/* Logo */}
        <a href="/main">
          <img
            src="/Logo.svg"
            alt="Logo Ruang Berbagi"
            className="w-[250px] h-[150px] object-contain mb-6"
          />
        </a>

        {/* Badge Pill "Halaman Login" */}
        <div className="bg-[#eafaf8] border-2 border-[#1d5a5f] rounded-full px-12 py-2 shadow-sm">
          <h1
            id="login-page-title"
            className="font-bold text-[#1d5a5f] text-base text-center whitespace-nowrap"
          >
            Halaman Login
          </h1>
        </div>
      </section>

      {/* Bagian Tengah: Form Login Teal Tua */}
      <section
        className="w-full bg-[#1d5a5f] py-10 px-6 flex flex-col items-center"
        aria-label="Formulir masuk"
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
            className="w-full bg-[#4e8085] border-2 border-[#eafaf8] rounded-[16px] px-4 py-3 text-sm text-[#eafaf8] placeholder:italic placeholder:text-[#eafaf8]/75 focus:outline-none focus:ring-2 focus:ring-[#eafaf8] mb-6"
          />

          {/* Tombol Login */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#eafaf8] border-2 border-[#eafaf8] rounded-full py-2.5 font-bold text-[#1d5a5f] text-base hover:bg-white transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? "Memproses..." : "Login"}
          </button>

          {/* Garis Pembatas Horizontal */}
          <hr className="w-[90%] mx-auto border-0 h-[2px] bg-[#eafaf8] rounded-full my-5" />

          {/* Tombol Sign Up */}
          <Link
            href="/signup"
            className="w-full bg-transparent border-2 border-[#eafaf8] rounded-full py-2.5 font-bold text-[#eafaf8] text-base text-center hover:bg-[#eafaf8]/10 transition cursor-pointer relative"
          >
            Sign Up
          </Link>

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
      <div className="w-full flex-1 min-h-[80px] bg-[#f4f9f9]" />
    </main>
  );
};

export default Login;