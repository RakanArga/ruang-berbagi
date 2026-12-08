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
    <main className="bg-[#b9ffcc] min-h-screen w-full flex flex-col font-sans">
      {/* Top Black Bar */}
      <div className="w-full h-[49px] bg-black shrink-0" />

      {/* Top Green Header */}
      <header
        className="w-full bg-[#01934d] px-6 py-4 shrink-0"
        aria-label="Header Profil"
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          {/* Kiri: Logo + Judul Profil */}
          <div className="flex items-center gap-3.5">
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="w-11 h-11 object-contain shrink-0"
            />
            <h1 className="font-bold text-[#b9ffcc] text-2xl tracking-tight">
              Profil
            </h1>
          </div>

          {/* Kanan: Ikon Home (Kembali ke Dashboard) */}
          <Link
            href="/dashboard"
            aria-label="Kembali ke Dashboard"
            className="w-9 h-9 flex items-center justify-center hover:opacity-80 transition"
          >
            <img
              src="/Home.svg"
              alt="Beranda"
              className="w-8 h-8 object-contain"
            />
          </Link>
        </div>
      </header>

      {/* Main Content Container */}
      <section className="flex-1 w-full max-w-md mx-auto px-6 py-8 flex flex-col gap-9">
        {/* Bagian 1: Gambar Profil */}
        <div className="flex flex-col gap-5">
          <h2 className="font-bold text-[#30ae6f] text-lg underline underline-offset-4 decoration-2">
            Gambar Profil
          </h2>

          <div className="flex items-center gap-5">
            {/* Lingkaran Avatar */}
            <div className="w-24 h-24 rounded-full bg-white border-2 border-[#30ae6f] overflow-hidden flex items-center justify-center shrink-0">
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
            <div className="flex-1 flex flex-col gap-3">
              {/* Baris Upload Dari Perangkat */}
              <div className="flex items-center gap-2.5">
                <img
                  src="/Image.svg"
                  alt=""
                  aria-hidden="true"
                  className="w-5 h-5 shrink-0"
                />
                <button
                  type="button"
                  onClick={handleUploadClick}
                  className="flex-1 bg-[#b9ffcc] border-2 border-[#30ae6f] rounded-full px-4 py-2 font-bold text-[#01934d] text-xs sm:text-sm text-center hover:bg-white transition cursor-pointer"
                >
                  Upload Dari Perangkat
                </button>
              </div>

              {/* Baris Hapus Gambar */}
              <div className="flex items-center gap-2.5">
                <img
                  src="/Trash.svg"
                  alt=""
                  aria-hidden="true"
                  className="w-5 h-5 shrink-0"
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="flex-1 bg-[#b9ffcc] border-2 border-[#30ae6f] rounded-full px-4 py-2 font-bold text-[#01934d] text-xs sm:text-sm text-center hover:bg-white transition cursor-pointer"
                >
                  Hapus Gambar
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bagian 2: Informasi Akun */}
        <div className="flex flex-col gap-5">
          <h2 className="font-bold text-[#30ae6f] text-lg underline underline-offset-4 decoration-2">
            Informasi Akun
          </h2>

          <form className="flex flex-col gap-4">
            {/* Baris Username */}
            <div className="grid grid-cols-[88px_1fr_auto] items-center gap-2.5">
              <label
                htmlFor="profile-username"
                className="font-bold text-[#01934d] text-sm"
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
                className={`w-full bg-[#f6f4f1] border-2 border-[#01934d] rounded-full px-4 py-2 text-sm text-black placeholder:italic placeholder:text-black/60 focus:outline-none ${
                  editingField === "username"
                    ? "ring-2 ring-[#30ae6f]"
                    : "cursor-default"
                }`}
              />
              <button
                type="button"
                onClick={() => handleEditClick("username")}
                aria-label="Edit Username"
                className="p-1 hover:opacity-75 transition cursor-pointer shrink-0"
              >
                {/* Sesuaikan src dengan aset ikon edit Anda */}
                <img
                  src="/Edit.svg"
                  alt="Edit Username"
                  className="w-5 h-5 object-contain"
                />
              </button>
            </div>

            {/* Baris Email */}
            <div className="grid grid-cols-[88px_1fr_auto] items-center gap-2.5">
              <label
                htmlFor="profile-email"
                className="font-bold text-[#01934d] text-sm"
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
                className={`w-full bg-[#f6f4f1] border-2 border-[#01934d] rounded-full px-4 py-2 text-sm text-black placeholder:italic placeholder:text-black/60 focus:outline-none ${
                  editingField === "email"
                    ? "ring-2 ring-[#30ae6f]"
                    : "cursor-default"
                }`}
              />
              <button
                type="button"
                onClick={() => handleEditClick("email")}
                aria-label="Edit Email"
                className="p-1 hover:opacity-75 transition cursor-pointer shrink-0"
              >
                {/* Sesuaikan src dengan aset ikon edit Anda */}
                <img
                  src="/Edit.svg"
                  alt="Edit Email"
                  className="w-5 h-5 object-contain"
                />
              </button>
            </div>

            {/* Baris Password */}
            <div className="grid grid-cols-[88px_1fr_auto] items-center gap-2.5">
              <label
                htmlFor="profile-password"
                className="font-bold text-[#01934d] text-sm"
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
                className={`w-full bg-[#f6f4f1] border-2 border-[#01934d] rounded-full px-4 py-2 text-sm text-black placeholder:italic placeholder:text-black/60 focus:outline-none ${
                  editingField === "password"
                    ? "ring-2 ring-[#30ae6f]"
                    : "cursor-default"
                }`}
              />
              <button
                type="button"
                onClick={() => handleEditClick("password")}
                aria-label="Edit Password"
                className="p-1 hover:opacity-75 transition cursor-pointer shrink-0"
              >
                {/* Sesuaikan src dengan aset ikon edit Anda */}
                <img
                  src="/Edit.svg"
                  alt="Edit Password"
                  className="w-5 h-5 object-contain"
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