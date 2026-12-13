"use client";

import React, { useState } from "react";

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

  const handleCompleteSession = (id: string) => {
    setSessions((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "Completed" } : item,
      ),
    );
    setActiveTab("Completed");
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const filteredSessions = sessions.filter((s) => s.status === activeTab);

  return (
    <div className="min-h-screen w-full bg-[#F0FEFE] font-sans text-[#181E2E]">
      <main className="w-full max-w-5xl mx-auto px-6 py-10 pb-28 print:hidden">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#181E2E]">
              Sesi & Invoice
            </h1>
            <p className="text-sm text-[#1B5E67] mt-1">
              Kelola sesi mentoring yang sedang berjalan serta cetak invoice
              riwayat transaksimu.
            </p>
          </div>

          {/* TAB SWITCHER */}
          <div className="flex gap-2 bg-[#1B5E67]/15 p-1.5 rounded-xl w-fit">
            <button
              onClick={() => setActiveTab("Active")}
              className={`px-5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === "Active"
                  ? "bg-[#1B5E67] text-white shadow-sm"
                  : "text-[#1B5E67] hover:bg-white/60"
              }`}
            >
              Sesi Aktif ({sessions.filter((s) => s.status === "Active").length}
              )
            </button>
            <button
              onClick={() => setActiveTab("Completed")}
              className={`px-5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === "Completed"
                  ? "bg-[#1B5E67] text-white shadow-sm"
                  : "text-[#1B5E67] hover:bg-white/60"
              }`}
            >
              Riwayat & Invoice (
              {sessions.filter((s) => s.status === "Completed").length})
            </button>
          </div>
        </div>

        {/* GRID KARTU SESI */}
        {filteredSessions.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-gray-400 border border-gray-200">
            Belum ada data sesi di kategori ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredSessions.map((session) => (
              <div
                key={session.id}
                className={`rounded-2xl p-6 flex flex-col justify-between gap-5 transition-all ${
                  session.status === "Active"
                    ? "bg-[#DDFDFD] border-2 border-[#1CBFE6] shadow-md"
                    : "bg-white border border-gray-200 shadow-sm"
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#1B5E67] uppercase tracking-wider">
                        {session.id} • {session.date}
                      </span>
                      <h2 className="text-xl font-bold text-[#181E2E] mt-1">
                        {session.title}
                      </h2>
                    </div>
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full shrink-0 ${
                        session.status === "Active"
                          ? "bg-[#1CBFE6] text-[#181E2E]"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {session.status}
                    </span>
                  </div>

                  <div className="text-sm text-[#181E2E]/85 flex flex-col gap-1.5 border-t border-black/10 pt-3">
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
                </div>

                {session.status === "Active" ? (
                  <button
                    onClick={() => handleCompleteSession(session.id)}
                    className="w-full py-3 rounded-xl bg-[#1B5E67] text-white text-sm font-bold hover:bg-[#181E2E] transition-colors cursor-pointer"
                  >
                    Selesaikan Sesi
                  </button>
                ) : (
                  <button
                    onClick={() => setSelectedInvoice(session)}
                    className="w-full py-3 rounded-xl bg-[#DDFDFD] border border-[#1CBFE6] text-[#181E2E] text-sm font-bold hover:bg-[#1CBFE6] transition-colors cursor-pointer flex items-center justify-center gap-2"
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
            ))}
          </div>
        )}
      </main>

      {/* MODAL INVOICE */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 print:static print:bg-white print:p-0">
          <div className="w-full max-w-lg bg-white rounded-2xl p-8 shadow-2xl border-2 border-[#1B5E67] print:shadow-none print:border-none">
            <div className="flex justify-between items-start border-b border-dashed border-gray-300 pb-5">
              <div>
                <img
                  src="/logo.png"
                  alt="Logo Ruang Berbagi"
                  className="h-10 w-auto object-contain mb-1"
                />
                <p className="text-xs text-gray-500 mt-0.5">
                  Bukti Penyelesaian Sesi (Invoice)
                </p>
              </div>
              <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
                COMPLETED
              </span>
            </div>

            <div className="py-5 flex flex-col gap-3 text-sm text-[#181E2E]">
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
              <div className="flex justify-between border-t border-dashed border-gray-300 pt-3 mt-1">
                <span className="text-gray-500">Metode</span>
                <span className="font-bold text-[#1B5E67]">
                  {selectedInvoice.skillExchanged}
                </span>
              </div>
            </div>

            <div className="flex gap-3 mt-4 print:hidden">
              <button
                onClick={() => setSelectedInvoice(null)}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-600 text-sm font-bold hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Tutup
              </button>
              <button
                onClick={handlePrintInvoice}
                className="flex-1 py-2.5 rounded-xl bg-[#1B5E67] text-white text-sm font-bold hover:bg-[#181E2E] transition-colors cursor-pointer"
              >
                Cetak / Simpan PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
