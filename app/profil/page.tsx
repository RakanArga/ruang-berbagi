"use client";
import { ChangeEvent, JSX, useRef, useState } from "react";
import Link from "next/link";

type EditableField = "username" | "email" | "password";

export const Profil = (): JSX.Element => {
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // State untuk melacak kolom mana yang sedang diedit
  const [editingField, setEditingField] = useState<EditableField | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const usernameInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const passwordInputRef = useRef<HTMLInputElement | null>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const imageUrl = URL.createObjectURL(file);
    setProfileImage(imageUrl);
  };

  const handleRemoveImage = () => {
    setProfileImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleEditClick = (field: EditableField) => {
    if (editingField === field) {
      setEditingField(null);
      return;
    }

    setEditingField(field);
    setTimeout(() => {
      if (field === "username") usernameInputRef.current?.focus();
      if (field === "email") emailInputRef.current?.focus();
      if (field === "password") passwordInputRef.current?.focus();
    }, 0);
  };

  return (
    <main className="bg-[#f4f9f9] min-h-screen w-full flex flex-col font-sans overflow-x-hidden">
      {/* Top Teal Header */}
      <header
        className="w-full bg-[#1d5a5f] px-4 sm:px-6 py-3.5 sm:py-4 shrink-0"
        aria-label="Header Profil"
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          {/* Kiri: Logo Ruang Berbagi */}
          <Link
            href="/dashboard"
            aria-label="Beranda Ruang Berbagi"
            className="flex items-center shrink-0 active:scale-95 transition touch-manipulation"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="h-10 sm:h-14 w-auto object-contain pointer-events-none"
            />
          </Link>

          {/* Kanan: Ikon Home (Kembali ke Dashboard) */}
          <Link
            href="/dashboard"
            aria-label="Kembali ke Dashboard"
            className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center active:scale-95 md:hover:opacity-80 transition shrink-0 touch-manipulation"
          >
            <img
              src="/Home.svg"
              alt="Beranda"
              className="w-7 h-7 sm:w-8 sm:h-8 object-contain pointer-events-none"
            />
          </Link>
        </div>
      </header>

      {/* Main Content Container */}
      <section className="flex-1 w-full max-w-md mx-auto px-5 sm:px-6 py-7 sm:py-8 flex flex-col gap-8 sm:gap-9">
        {/* Bagian 1: Gambar Profil */}
        <div className="flex flex-col gap-4 sm:gap-5">
          <h2 className="font-bold text-[#1d5a5f] text-lg underline underline-offset-4 decoration-2">
            Gambar Profil
          </h2>

          <div className="flex items-center gap-3.5 sm:gap-5">
            {/* Lingkaran Avatar */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white border-[2.5px] border-[#1d5a5f] overflow-hidden flex items-center justify-center shrink-0">
              {profileImage && (
                <img
                  src={profileImage}
                  alt="Foto Profil Pengguna"
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            {/* Input File Tersembunyi */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Pilih gambar profil dari perangkat"
            />

            {/* Tombol Upload & Hapus Gambar */}
            <div className="flex-1 min-w-0 flex flex-col gap-2.5 sm:gap-3">
              {/* Baris Upload Dari Perangkat */}
              <div className="flex items-center gap-2">
                <img
                  src="/Image.svg"
                  alt=""
                  aria-hidden="true"
                  className="w-5 h-5 shrink-0"
                />
                <button
                  type="button"
                  onClick={handleUploadClick}
                  className="flex-1 min-h-[38px] bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-3 sm:px-4 py-1.5 sm:py-2 font-bold text-[#eafaf8] text-xs sm:text-sm text-center leading-tight active:scale-95 md:hover:bg-[#154549] transition cursor-pointer touch-manipulation"
                >
                  Upload Dari Perangkat
                </button>
              </div>

              {/* Baris Hapus Gambar */}
              <div className="flex items-center gap-2">
                <img
                  src="/Trash.svg"
                  alt=""
                  aria-hidden="true"
                  className="w-5 h-5 shrink-0"
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="flex-1 min-h-[38px] bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-3 sm:px-4 py-1.5 sm:py-2 font-bold text-[#eafaf8] text-xs sm:text-sm text-center leading-tight active:scale-95 md:hover:bg-[#154549] transition cursor-pointer touch-manipulation"
                >
                  Hapus Gambar
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bagian 2: Informasi Akun */}
        <div className="flex flex-col gap-4 sm:gap-5">
          <h2 className="font-bold text-[#1d5a5f] text-lg underline underline-offset-4 decoration-2">
            Informasi Akun
          </h2>

          <form className="flex flex-col gap-3.5 sm:gap-4">
            {/* Baris Username */}
            <div className="grid grid-cols-[78px_minmax(0,1fr)_auto] sm:grid-cols-[88px_minmax(0,1fr)_auto] items-center gap-2 sm:gap-2.5">
              <label
                htmlFor="profile-username"
                className="font-bold text-[#142d2e] text-xs sm:text-sm"
              >
                Username
              </label>
              <input
                ref={usernameInputRef}
                id="profile-username"
                type="text"
                value={username}
                readOnly={editingField !== "username"}
                onChange={(e) => setUsername(e.target.value)}
                onBlur={() => setEditingField(null)}
                placeholder="Username Pengguna"
                className={`w-full min-w-0 bg-[#c2dede] border-2 border-[#1d5a5f] rounded-full px-3.5 sm:px-4 py-2 text-xs sm:text-sm text-[#142d2e] placeholder:italic placeholder:text-[#4e8085] focus:outline-none ${
                  editingField === "username"
                    ? "ring-2 ring-[#4e8085] bg-[#daf6f7]"
                    : "cursor-default"
                }`}
              />
              <button
                type="button"
                onClick={() => handleEditClick("username")}
                aria-label="Edit Username"
                className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center active:scale-95 md:hover:opacity-75 transition cursor-pointer shrink-0 touch-manipulation"
              >
                <img
                  src="/Edit.svg"
                  alt="Edit Username"
                  className="w-5 h-5 object-contain pointer-events-none"
                />
              </button>
            </div>

            {/* Baris Email */}
            <div className="grid grid-cols-[78px_minmax(0,1fr)_auto] sm:grid-cols-[88px_minmax(0,1fr)_auto] items-center gap-2 sm:gap-2.5">
              <label
                htmlFor="profile-email"
                className="font-bold text-[#142d2e] text-xs sm:text-sm"
              >
                Email
              </label>
              <input
                ref={emailInputRef}
                id="profile-email"
                type="email"
                value={email}
                readOnly={editingField !== "email"}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setEditingField(null)}
                placeholder="Email Pengguna"
                className={`w-full min-w-0 bg-[#c2dede] border-2 border-[#1d5a5f] rounded-full px-3.5 sm:px-4 py-2 text-xs sm:text-sm text-[#142d2e] placeholder:italic placeholder:text-[#4e8085] focus:outline-none ${
                  editingField === "email"
                    ? "ring-2 ring-[#4e8085] bg-[#daf6f7]"
                    : "cursor-default"
                }`}
              />
              <button
                type="button"
                onClick={() => handleEditClick("email")}
                aria-label="Edit Email"
                className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center active:scale-95 md:hover:opacity-75 transition cursor-pointer shrink-0 touch-manipulation"
              >
                <img
                  src="/Edit.svg"
                  alt="Edit Email"
                  className="w-5 h-5 object-contain pointer-events-none"
                />
              </button>
            </div>

            {/* Baris Password */}
            <div className="grid grid-cols-[78px_minmax(0,1fr)_auto] sm:grid-cols-[88px_minmax(0,1fr)_auto] items-center gap-2 sm:gap-2.5">
              <label
                htmlFor="profile-password"
                className="font-bold text-[#142d2e] text-xs sm:text-sm"
              >
                Password
              </label>
              <input
                ref={passwordInputRef}
                id="profile-password"
                type="password"
                value={password}
                readOnly={editingField !== "password"}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setEditingField(null)}
                placeholder="Password Pengguna"
                className={`w-full min-w-0 bg-[#c2dede] border-2 border-[#1d5a5f] rounded-full px-3.5 sm:px-4 py-2 text-xs sm:text-sm text-[#142d2e] placeholder:italic placeholder:text-[#4e8085] focus:outline-none ${
                  editingField === "password"
                    ? "ring-2 ring-[#4e8085] bg-[#daf6f7]"
                    : "cursor-default"
                }`}
              />
              <button
                type="button"
                onClick={() => handleEditClick("password")}
                aria-label="Edit Password"
                className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center active:scale-95 md:hover:opacity-75 transition cursor-pointer shrink-0 touch-manipulation"
              >
                <img
                  src="/Edit.svg"
                  alt="Edit Password"
                  className="w-5 h-5 object-contain pointer-events-none"
                />
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
};

export default Profil;