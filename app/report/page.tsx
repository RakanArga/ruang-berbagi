"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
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
    <div className="min-h-screen w-full bg-[#F8FAFC] font-sans text-[#0F172A] overflow-x-hidden">
      <header className="sticky top-0 z-40 w-full bg-[#0F172A]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[64px] flex items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-white/15 text-xs font-bold text-[#E2E8F0] md:hover:text-white md:hover:bg-white/10 inline-flex items-center gap-1.5 transition touch-manipulation"
          >
            &larr; Dashboard
          </Link>
          <img
            src="/Icon.svg"
            alt="Logo Ruang Berbagi"
            className="h-9 w-auto object-contain pointer-events-none"
          />
        </div>
      </header>

      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-24">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Pusat Laporan
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Laporkan perilaku pengguna atau kendala teknis yang kamu temui di
            platform.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* KOLOM KIRI: FORM BUAT LAPORAN */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white rounded-[28px] p-6 sm:p-8 border border-[#E2E8F0] shadow-sm flex flex-col gap-5"
          >
            <h2 className="text-lg font-extrabold text-[#0F172A] border-b border-[#F1F5F9] pb-3">
              Buat Laporan Baru
            </h2>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#0F172A]">
                Username Terlapor{" "}
                <span className="font-normal text-[#64748B]">(Opsional)</span>
              </label>
              <input
                type="text"
                value={targetUser}
                onChange={(e) => setTargetUser(e.target.value)}
                placeholder="Contoh: @akbar_uiux"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#0F172A]">
                Kategori Masalah
              </label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:bg-white"
              >
                {KATEGORI_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#0F172A]">
                Deskripsi Laporan
              </label>
              <textarea
                rows={5}
                required
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Jelaskan kronologi atau masalah yang kamu alami..."
                className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:bg-white resize-none"
              />
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold text-center">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold text-center">
                {successMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[46px] rounded-full bg-[#2563EB] text-white text-sm font-bold md:hover:bg-[#1D4ED8] transition cursor-pointer disabled:opacity-60 touch-manipulation active:scale-95"
            >
              {isSubmitting ? "Mengirim..." : "Kirim Laporan"}
            </button>
          </form>

          {/* KOLOM KANAN: RIWAYAT LAPORAN */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h2 className="text-lg font-extrabold text-[#0F172A]">
              Riwayat Laporan ({reports.length})
            </h2>

            {isLoading ? (
              <div className="bg-white rounded-[24px] p-8 text-center text-[#64748B] text-sm border border-[#E2E8F0]">
                Memuat riwayat laporan...
              </div>
            ) : reports.length === 0 ? (
              <div className="bg-white rounded-[24px] p-8 text-center text-[#64748B] text-sm border border-[#E2E8F0]">
                Belum ada laporan yang dikirim.
              </div>
            ) : (
              reports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-[22px] p-5 bg-white border border-[#E2E8F0] shadow-sm flex flex-col gap-2"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="text-[11px] font-bold text-[#2563EB]">
                        {rep.id}
                      </span>
                      <h3 className="text-base font-bold text-[#0F172A] mt-0.5">
                        {rep.kategori}
                      </h3>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 bg-[#EFF6FF] text-[#2563EB]">
                      {rep.status}
                    </span>
                  </div>

                  <p className="text-sm text-[#475569] leading-relaxed">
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
