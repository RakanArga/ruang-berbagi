"use client";

import React, { useState } from "react";
import Link from "next/link";

interface ReportItem {
  id: string;
  targetUser: string;
  kategori: string;
  deskripsi: string;
  date: string;
  status: "Menunggu" | "Ditinjau" | "Selesai";
}

const initialReports: ReportItem[] = [
  {
    id: "LAP-001",
    targetUser: "@budi_dev",
    kategori: "Jadwal Tidak Sesuai",
    deskripsi:
      "Mentor tidak hadir di jadwal yang sudah disepakati tanpa konfirmasi.",
    date: "09 Des 2026, 16:00",
    status: "Ditinjau",
  },
];

const KATEGORI_OPTIONS = [
  "Perilaku Tidak Pantas",
  "Jadwal Tidak Sesuai",
  "Penipuan / Spam",
  "Masalah Teknis",
  "Lainnya",
];

export default function ReportPage() {
  const [activeTab, setActiveTab] = useState<"Buat" | "Riwayat">("Buat");
  const [reports, setReports] = useState<ReportItem[]>(initialReports);

  // State Form FR-11: createReport(kategori, deskripsi)
  const [targetUser, setTargetUser] = useState("");
  const [kategori, setKategori] = useState(KATEGORI_OPTIONS[0]);
  const [deskripsi, setDeskripsi] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deskripsi.trim()) return;

    const newReport: ReportItem = {
      id: `LAP-00${reports.length + 1}`,
      targetUser: targetUser.trim() || "Masalah Umum / Sistem",
      kategori,
      deskripsi: deskripsi.trim(),
      date: "Hari ini, Baru saja",
      status: "Menunggu",
    };

    setReports([newReport, ...reports]);
    setTargetUser("");
    setKategori(KATEGORI_OPTIONS[0]);
    setDeskripsi("");
    setSuccessMsg("Laporan berhasil dikirim ke Admin untuk ditinjau.");

    setTimeout(() => {
      setSuccessMsg("");
      setActiveTab("Riwayat");
    }, 1200);
  };

  return (
    <div className="min-h-screen w-full bg-slate-100 flex justify-center font-sans">
      {/* Frame Ukuran HP Android (412px) */}
      <div className="w-full max-w-[412px] min-h-screen bg-[#F0FEFE] flex flex-col shadow-2xl relative">
        {/* HEADER */}
        <header className="bg-[#1B5E67] px-5 pt-4 pb-4 text-white sticky top-0 z-20">
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-bold tracking-wide">Laporan</h1>
              <p className="text-xs text-[#DDFDFD]/80">
                Laporkan pengguna atau kendala aplikasi
              </p>
            </div>
            <Link
              href="/notifications"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              aria-label="Notifikasi"
            >
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
            </Link>
          </div>

          {/* TAB SWITCHER */}
          <div className="flex gap-2 mt-4 bg-[#181E2E]/30 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab("Buat")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === "Buat"
                  ? "bg-[#1CBFE6] text-[#181E2E] shadow-sm"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Buat Laporan
            </button>
            <button
              onClick={() => setActiveTab("Riwayat")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === "Riwayat"
                  ? "bg-[#1CBFE6] text-[#181E2E] shadow-sm"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Riwayat ({reports.length})
            </button>
          </div>
        </header>

        {/* KONTEN UTAMA */}
        <main className="flex-1 px-5 py-6 pb-28">
          {activeTab === "Buat" ? (
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl p-5 border-2 border-[#1CBFE6] shadow-md flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#181E2E]">
                  Username Terlapor{" "}
                  <span className="font-normal text-gray-400">(Opsional)</span>
                </label>
                <input
                  type="text"
                  value={targetUser}
                  onChange={(e) => setTargetUser(e.target.value)}
                  placeholder="Contoh: @akbar_uiux"
                  className="w-full px-4 py-3 rounded-xl bg-[#F0FEFE] border border-[#1B5E67]/30 text-sm text-[#181E2E] focus:outline-none focus:border-[#1CBFE6]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#181E2E]">
                  Kategori Masalah
                </label>
                <select
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#F0FEFE] border border-[#1B5E67]/30 text-sm text-[#181E2E] focus:outline-none focus:border-[#1CBFE6]"
                >
                  {KATEGORI_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#181E2E]">
                  Deskripsi Laporan
                </label>
                <textarea
                  rows={4}
                  required
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Jelaskan kronologi atau masalah yang kamu alami..."
                  className="w-full px-4 py-3 rounded-xl bg-[#F0FEFE] border border-[#1B5E67]/30 text-sm text-[#181E2E] focus:outline-none focus:border-[#1CBFE6] resize-none"
                />
              </div>

              {successMsg && (
                <div className="p-3 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold text-center">
                  {successMsg}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#1B5E67] text-white text-sm font-bold hover:bg-[#181E2E] transition-colors cursor-pointer mt-1"
              >
                Kirim Laporan
              </button>
            </form>
          ) : (
            <div className="flex flex-col gap-4">
              {reports.length === 0 ? (
                <p className="text-center text-gray-400 text-sm py-12">
                  Belum ada laporan yang dikirim.
                </p>
              ) : (
                reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="rounded-2xl p-4 bg-[#DDFDFD] border-2 border-[#1CBFE6] shadow-sm flex flex-col gap-2"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-[#1B5E67]">
                          {rep.id} • {rep.date}
                        </span>
                        <h2 className="text-[15px] font-bold text-[#181E2E] mt-0.5">
                          {rep.kategori}
                        </h2>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                          rep.status === "Selesai"
                            ? "bg-emerald-100 text-emerald-800"
                            : rep.status === "Ditinjau"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-white text-[#1B5E67]"
                        }`}
                      >
                        {rep.status}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-[#1B5E67]">
                      Terlapor: {rep.targetUser}
                    </p>
                    <p className="text-[13px] text-[#181E2E]/90 leading-relaxed">
                      {rep.deskripsi}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </main>

        {/* BOTTOM NAVIGATION BAR */}
        <nav className="bg-[#1B5E67] px-6 py-3 flex justify-between items-center text-white fixed bottom-0 w-full max-w-[412px] z-20">
          <Link
            href="/profile"
            className="flex flex-col items-center gap-1 hover:opacity-80"
          >
            <svg
              className="w-10 h-10 text-[#1CBFE6]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span className="text-xs font-bold">Profil</span>
          </Link>

          <Link
            href="/create-class"
            className="flex flex-col items-center gap-1 hover:opacity-90"
          >
            <div className="w-10 h-10 rounded-full bg-[#DDFDFD] border-2 border-[#1CBFE6] flex items-center justify-center shadow-sm">
              <svg
                className="w-6 h-6 text-[#181E2E]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4.5v15m7.5-7.5h-15"
                />
              </svg>
            </div>
            <span className="text-xs font-bold">Buat Kelas</span>
          </Link>

          <Link
            href="/login"
            className="flex flex-col items-center gap-1 hover:opacity-80"
          >
            <svg
              className="w-10 h-10 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
              />
            </svg>
            <span className="text-xs font-bold">Log Out</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}
