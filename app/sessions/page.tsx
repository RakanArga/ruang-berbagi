"use client";

import React, { useState } from "react";
import Link from "next/link";

interface SessionItem {
  id: string;
  invoiceNo: string;
  title: string;
  partnerName: string;
  role: "Mentor" | "Mentee";
  date: string;
  duration: string;
  skillExchanged: string;
  status: "Active" | "Completed";
}

const initialSessions: SessionItem[] = [
  {
    id: "SES-001",
    invoiceNo: "INV/RB/2026/1201",
    title: "UI/UX Design Dasar (Figma)",
    partnerName: "Kak Akbar",
    role: "Mentor",
    date: "10 Des 2026, 14:30",
    duration: "90 Menit",
    skillExchanged: "Barter: Frontend Next.js",
    status: "Active",
  },
  {
    id: "SES-002",
    invoiceNo: "INV/RB/2026/1128",
    title: "Fundamental React.js",
    partnerName: "Rakan Arga",
    role: "Mentor",
    date: "08 Des 2026, 10:00",
    duration: "60 Menit",
    skillExchanged: "Barter: Desain Poster Canva",
    status: "Completed",
  },
];

export default function SessionsPage() {
  const [sessions, setSessions] = useState<SessionItem[]>(initialSessions);
  const [activeTab, setActiveTab] = useState<"Active" | "Completed">("Active");
  const [selectedInvoice, setSelectedInvoice] = useState<SessionItem | null>(
    null,
  );

  // FR-10: completeSession (Active -> Completed)
  const handleCompleteSession = (id: string) => {
    setSessions((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "Completed" } : item,
      ),
    );
    setActiveTab("Completed");
  };

  // FR-10: Cetak Invoice
  const handlePrintInvoice = () => {
    window.print();
  };

  const filteredSessions = sessions.filter((s) => s.status === activeTab);

  return (
    <div className="min-h-screen w-full bg-slate-100 flex justify-center font-sans">
      {/* Frame Ukuran HP Android (412px) */}
      <div className="w-full max-w-[412px] min-h-screen bg-[#F0FEFE] flex flex-col shadow-2xl relative">
        {/* HEADER */}
        <header className="bg-[#1B5E67] px-5 pt-4 pb-4 text-white sticky top-0 z-20 print:hidden">
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-bold tracking-wide">
                Sesi & Invoice
              </h1>
              <p className="text-xs text-[#DDFDFD]/80">
                Kelola sesi aktif & riwayat transaksi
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
              onClick={() => setActiveTab("Active")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === "Active"
                  ? "bg-[#1CBFE6] text-[#181E2E] shadow-sm"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Sesi Aktif ({sessions.filter((s) => s.status === "Active").length}
              )
            </button>
            <button
              onClick={() => setActiveTab("Completed")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === "Completed"
                  ? "bg-[#1CBFE6] text-[#181E2E] shadow-sm"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Riwayat & Invoice (
              {sessions.filter((s) => s.status === "Completed").length})
            </button>
          </div>
        </header>

        {/* DAFTAR SESI / RIWAYAT (1 Kolom) */}
        <main className="flex-1 px-5 py-6 flex flex-col gap-5 pb-28 print:hidden">
          {filteredSessions.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
              Belum ada data di kategori ini.
            </div>
          ) : (
            filteredSessions.map((session) => (
              <div
                key={session.id}
                className={`rounded-2xl p-4 flex flex-col gap-3 transition-all ${
                  session.status === "Active"
                    ? "bg-[#DDFDFD] border-2 border-[#1CBFE6] shadow-md"
                    : "bg-[#F4FBFB] border-[1.5px] border-gray-400/80 shadow-none"
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-[#1B5E67] uppercase tracking-wider">
                      {session.id} • {session.date}
                    </span>
                    <h2 className="text-[16px] font-bold text-[#181E2E] mt-0.5 leading-snug">
                      {session.title}
                    </h2>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                      session.status === "Active"
                        ? "bg-[#1CBFE6] text-[#181E2E]"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {session.status}
                  </span>
                </div>

                <div className="text-[13px] text-[#181E2E]/90 flex flex-col gap-1 border-t border-black/10 pt-2.5">
                  <p>
                    <span className="font-semibold">{session.role}:</span>{" "}
                    {session.partnerName}
                  </p>
                  <p>
                    <span className="font-semibold">Durasi:</span>{" "}
                    {session.duration}
                  </p>
                  <p>
                    <span className="font-semibold">Kesepakatan:</span>{" "}
                    {session.skillExchanged}
                  </p>
                </div>

                {/* TOMBOL AKSI */}
                {session.status === "Active" ? (
                  <button
                    onClick={() => handleCompleteSession(session.id)}
                    className="w-full mt-1 py-2.5 rounded-xl bg-[#1B5E67] text-white text-xs font-bold hover:bg-[#181E2E] transition-colors cursor-pointer"
                  >
                    Selesaikan Sesi
                  </button>
                ) : (
                  <button
                    onClick={() => setSelectedInvoice(session)}
                    className="w-full mt-1 py-2.5 rounded-xl bg-[#DDFDFD] border border-[#1CBFE6] text-[#181E2E] text-xs font-bold hover:bg-[#1CBFE6] transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5zm-3 0h.008v.008H15V10.5z"
                      />
                    </svg>
                    Lihat & Cetak Invoice
                  </button>
                )}
              </div>
            ))
          )}
        </main>

        {/* MODAL INVOICE */}
        {selectedInvoice && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 print:static print:bg-white print:p-0">
            <div className="w-full max-w-[380px] bg-white rounded-2xl p-6 shadow-2xl border-2 border-[#1B5E67] print:shadow-none print:border-none">
              <div className="flex justify-between items-start border-b border-dashed border-gray-300 pb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-[#1B5E67]">
                    RUANG BERBAGI
                  </h2>
                  <p className="text-[11px] text-gray-500">
                    Bukti Penyelesaian Sesi (Invoice)
                  </p>
                </div>
                <span className="text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
                  COMPLETED
                </span>
              </div>

              <div className="py-4 flex flex-col gap-2.5 text-xs text-[#181E2E]">
                <div className="flex justify-between">
                  <span className="text-gray-500">No. Invoice</span>
                  <span className="font-bold">{selectedInvoice.invoiceNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">ID Sesi</span>
                  <span className="font-semibold">{selectedInvoice.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Tanggal</span>
                  <span className="font-semibold">{selectedInvoice.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Materi Sesi</span>
                  <span className="font-bold text-right">
                    {selectedInvoice.title}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{selectedInvoice.role}</span>
                  <span className="font-semibold">
                    {selectedInvoice.partnerName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Durasi</span>
                  <span className="font-semibold">
                    {selectedInvoice.duration}
                  </span>
                </div>
                <div className="flex justify-between border-t border-dashed border-gray-300 pt-2.5 mt-1">
                  <span className="text-gray-500">Metode</span>
                  <span className="font-bold text-[#1B5E67]">
                    {selectedInvoice.skillExchanged}
                  </span>
                </div>
              </div>

              <div className="flex gap-2.5 mt-4 print:hidden">
                <button
                  onClick={() => setSelectedInvoice(null)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-600 text-xs font-bold hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  onClick={handlePrintInvoice}
                  className="flex-1 py-2.5 rounded-xl bg-[#1B5E67] text-white text-xs font-bold hover:bg-[#181E2E] transition-colors cursor-pointer"
                >
                  Cetak / Simpan PDF
                </button>
              </div>
            </div>
          </div>
        )}

        {/* BOTTOM NAVIGATION BAR */}
        <nav className="bg-[#1B5E67] px-6 py-3 flex justify-between items-center text-white fixed bottom-0 w-full max-w-[412px] z-20 print:hidden">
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
