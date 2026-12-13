"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface ReportItem {
  id: string;
  kategori: string;
  deskripsi: string;
  status: string;
}

const KATEGORI_OPTIONS = [
  "Perilaku Tidak Pantas",
  "Jadwal Tidak Sesuai",
  "Penipuan / Spam",
  "Masalah Teknis",
  "Lainnya",
];

export default function ReportPage() {
  const router = useRouter();
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [targetUser, setTargetUser] = useState("");
  const [kategori, setKategori] = useState(KATEGORI_OPTIONS[0]);
  const [deskripsi, setDeskripsi] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchReports = async () => {
      setIsLoading(true);
      try {
        const response = await fetch("/api/reports");
        if (response.status === 401) {
          router.push("/login");
          return;
        }
        const result = await response.json();
        if (response.ok && result.success && Array.isArray(result.data)) {
          setReports(result.data);
        }
      } catch {
        setErrorMsg("Gagal memuat riwayat laporan.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchReports();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deskripsi.trim()) return;

    setErrorMsg("");
    setSuccessMsg("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUser: targetUser.trim(),
          kategori_masalah: kategori,
          deskripsi: deskripsi.trim(),
        }),
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      const result = await response.json();
      if (!response.ok || !result.success) {
        setErrorMsg(result.message || "Gagal mengirim laporan.");
        return;
      }

      setReports((prev) => [result.data, ...prev]);
      setTargetUser("");
      setKategori(KATEGORI_OPTIONS[0]);
      setDeskripsi("");
      setSuccessMsg(result.message || "Laporan berhasil dikirim dan tersimpan.");

      setTimeout(() => setSuccessMsg(""), 3000);
    } catch {
      setErrorMsg("Gagal terhubung ke server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F0FEFE] font-sans text-[#181E2E]">
      <main className="w-full max-w-6xl mx-auto px-6 py-10 pb-28">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#181E2E]">Pusat Laporan</h1>
          <p className="text-sm text-[#1B5E67] mt-1">
            Laporkan perilaku pengguna atau kendala teknis yang kamu temui di platform.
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

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-100 text-red-800 text-xs font-bold text-center">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold text-center">
                {successMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl bg-[#1B5E67] text-white text-sm font-bold hover:bg-[#181E2E] transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? "Mengirim..." : "Kirim Laporan"}
            </button>
          </form>

          {/* KOLOM KANAN: RIWAYAT LAPORAN */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h2 className="text-lg font-bold text-[#181E2E]">
              Riwayat Laporan ({reports.length})
            </h2>

            {isLoading ? (
              <div className="bg-white rounded-2xl p-8 text-center text-gray-400 text-sm border border-gray-200">
                Memuat riwayat laporan...
              </div>
            ) : reports.length === 0 ? (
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
                        {rep.id}
                      </span>
                      <h3 className="text-base font-bold text-[#181E2E] mt-0.5">
                        {rep.kategori}
                      </h3>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 bg-white text-[#1B5E67]">
                      {rep.status}
                    </span>
                  </div>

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
