"use client";

import React, { useState } from "react";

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
  const [reports, setReports] = useState<ReportItem[]>(initialReports);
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

    setTimeout(() => setSuccessMsg(""), 3000);
  };

  return (
    <div className="min-h-screen w-full bg-[#F0FEFE] font-sans text-[#181E2E]">
      <main className="w-full max-w-6xl mx-auto px-6 py-10 pb-28">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#181E2E]">Pusat Laporan</h1>
          <p className="text-sm text-[#1B5E67] mt-1">
            Laporkan perilaku pengguna atau kendala teknis agar segera
            ditindaklanjuti Admin.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* KOLOM KIRI: FORM BUAT LAPORAN */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white rounded-2xl p-7 border-2 border-[#1CBFE6] shadow-md flex flex-col gap-5"
          >
            <h2 className="text-lg font-bold text-[#181E2E] border-b border-gray-100 pb-3">
              Buat Laporan Baru
            </h2>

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
                rows={5}
                required
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Jelaskan kronologi atau masalah yang kamu alami..."
                className="w-full px-4 py-3 rounded-xl bg-[#F0FEFE] border border-[#1B5E67]/30 text-sm text-[#181E2E] focus:outline-none focus:border-[#1CBFE6] resize-none"
              />
            </div>

            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold text-center">
                {successMsg}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#1B5E67] text-white text-sm font-bold hover:bg-[#181E2E] transition-colors cursor-pointer"
            >
              Kirim Laporan
            </button>
          </form>

          {/* KOLOM KANAN: RIWAYAT LAPORAN */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h2 className="text-lg font-bold text-[#181E2E]">
              Riwayat Laporan ({reports.length})
            </h2>

            {reports.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center text-gray-400 text-sm border border-gray-200">
                Belum ada laporan yang dikirim.
              </div>
            ) : (
              reports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-2xl p-5 bg-[#DDFDFD] border-2 border-[#1CBFE6] shadow-sm flex flex-col gap-2"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="text-[11px] font-bold text-[#1B5E67]">
                        {rep.id} • {rep.date}
                      </span>
                      <h3 className="text-base font-bold text-[#181E2E] mt-0.5">
                        {rep.kategori}
                      </h3>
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
                  <p className="text-sm text-[#181E2E]/90 leading-relaxed">
                    {rep.deskripsi}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
