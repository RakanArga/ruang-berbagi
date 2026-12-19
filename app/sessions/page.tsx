"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface UserSummary {
  id_pengguna: number;
  email: string;
  profil?: {
    nama_lengkap: string;
  } | null;
}

interface ScheduleSummary {
  id_jadwal: number;
  tanggal: string;
  waktu_mulai: string;
  waktu_selesai: string;
}

interface InvoiceSummary {
  id_invoice: number;
  id_sesi: number;
  tanggal_terbit: string;
  total_tagihan: string | number | null;
  keterangan_tukar: string;
}

interface SessionSummary {
  id_sesi: number;
  id_pemesanan: number;
  link_pertemuan: string | null;
  status_sesi: string;
  invoice?: InvoiceSummary | null;
}

interface BookingRequestItem {
  id_pemesanan: number;
  id_mentee: number;
  id_mentor: number;
  id_jadwal: number;
  jenis_imbalan: string;
  detail_imbalan: string;
  status: string;
  mentee: UserSummary;
  mentor: UserSummary;
  jadwal: ScheduleSummary;
  sesi?: SessionSummary | null;
}

type TabKey = "Pending" | "Active" | "Completed";

function formatDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(isoTime: string): string {
  const parsed = new Date(isoTime);
  if (Number.isNaN(parsed.getTime())) return isoTime;
  return parsed.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
}

export default function SessionsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<BookingRequestItem[]>([]);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("Pending");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [meetingLinks, setMeetingLinks] = useState<Record<number, string>>({});
  const [invoiceAmounts, setInvoiceAmounts] = useState<Record<number, string>>({});
  const [selectedInvoiceItem, setSelectedInvoiceItem] =
    useState<BookingRequestItem | null>(null);

  const fetchRequests = useCallback(async () => {
    setErrorMessage(null);
    try {
      const [reqRes, profileRes] = await Promise.all([
        fetch("/api/requests"),
        fetch("/api/profile"),
      ]);

      if (reqRes.status === 401 || profileRes.status === 401) {
        router.push("/login");
        return;
      }

      const reqJson = await reqRes.json();
      const profileJson = await profileRes.json();

      if (!reqRes.ok || !reqJson.success) {
        setErrorMessage(reqJson.message || "Gagal memuat data pemesanan.");
        return;
      }

      if (profileRes.ok && profileJson.success && profileJson.data?.id_pengguna) {
        setCurrentUserId(profileJson.data.id_pengguna);
      }

      setRequests(Array.isArray(reqJson.data) ? reqJson.data : []);
    } catch {
      setErrorMessage("Gagal terhubung ke server saat memuat pemesanan.");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    const loadInitial = async () => {
      try {
        const [reqRes, profileRes] = await Promise.all([
          fetch("/api/requests"),
          fetch("/api/profile"),
        ]);

        if (cancelled) return;

        if (reqRes.status === 401 || profileRes.status === 401) {
          router.push("/login");
          return;
        }

        const reqJson = await reqRes.json();
        const profileJson = await profileRes.json();

        if (cancelled) return;

        if (!reqRes.ok || !reqJson.success) {
          setErrorMessage(reqJson.message || "Gagal memuat data pemesanan.");
          return;
        }

        if (
          profileRes.ok &&
          profileJson.success &&
          profileJson.data?.id_pengguna
        ) {
          setCurrentUserId(profileJson.data.id_pengguna);
        }

        setRequests(Array.isArray(reqJson.data) ? reqJson.data : []);
      } catch {
        if (!cancelled) {
          setErrorMessage("Gagal terhubung ke server saat memuat pemesanan.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleUpdateStatus = async (
    idPemesanan: number,
    targetStatus: "Disetujui" | "Ditolak" | "Dibatalkan",
  ) => {
    setProcessingId(idPemesanan);
    setErrorMessage(null);
    setActionMessage(null);

    try {
      const payload: { status: string; link_pertemuan?: string } = {
        status: targetStatus,
      };
      const linkInput = meetingLinks[idPemesanan]?.trim();
      if (targetStatus === "Disetujui" && linkInput) {
        payload.link_pertemuan = linkInput;
      }

      const response = await fetch(`/api/requests/${idPemesanan}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      const result = await response.json();
      if (!response.ok || !result.success) {
        setErrorMessage(result.message || "Gagal memperbarui status pemesanan.");
        return;
      }

      setActionMessage(result.message || "Status pemesanan berhasil diperbarui.");
      await fetchRequests();

      if (targetStatus === "Disetujui") {
        setActiveTab("Active");
      }
    } catch {
      setErrorMessage("Gagal terhubung ke server saat memperbarui pemesanan.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleCompleteSession = async (item: BookingRequestItem) => {
    const idSesi = item.sesi?.id_sesi;
    if (!idSesi) {
      setErrorMessage("Data sesi tidak ditemukan untuk pemesanan ini.");
      return;
    }

    setProcessingId(item.id_pemesanan);
    setErrorMessage(null);
    setActionMessage(null);

    try {
      const rawAmount = invoiceAmounts[idSesi]?.trim();
      const payload: { total_tagihan?: number } = {};
      if (rawAmount) {
        const parsed = Number(rawAmount);
        if (Number.isNaN(parsed) || parsed < 0) {
          setErrorMessage("Nominal tagihan harus berupa angka yang valid.");
          setProcessingId(null);
          return;
        }
        payload.total_tagihan = parsed;
      }

      const response = await fetch(`/api/sessions/${idSesi}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      const result = await response.json();
      if (!response.ok || !result.success) {
        setErrorMessage(
          result.message || "Gagal menyelesaikan sesi dan menerbitkan invoice.",
        );
        return;
      }

      setActionMessage(
        result.message || "Sesi selesai dan invoice berhasil diterbitkan.",
      );
      await fetchRequests();
      setActiveTab("Completed");
    } catch {
      setErrorMessage("Gagal terhubung ke server saat menyelesaikan sesi.");
    } finally {
      setProcessingId(null);
    }
  };

  const pendingRequests = requests.filter(
    (item) => item.status === "Menunggu" || item.status === "Pending",
  );
  const activeRequests = requests.filter(
    (item) => item.status === "Disetujui" || item.status === "Active",
  );
  const completedRequests = requests.filter(
    (item) =>
      item.status === "Selesai" ||
      item.status === "Completed" ||
      item.status === "Ditolak" ||
      item.status === "Dibatalkan",
  );

  const displayedRequests =
    activeTab === "Pending"
      ? pendingRequests
      : activeTab === "Active"
        ? activeRequests
        : completedRequests;

  return (
    <div className="min-h-screen w-full bg-[#F0FEFE] font-sans text-[#181E2E]">
      <main className="w-full max-w-5xl mx-auto px-6 py-10 pb-28 print:hidden">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="mb-2">
              <Link
                href="/dashboard"
                className="text-xs font-bold text-[#1B5E67] hover:underline"
              >
                &larr; Kembali ke Dashboard
              </Link>
            </div>
            <h1 className="text-3xl font-bold text-[#181E2E]">
              Sesi &amp; Invoice
            </h1>
            <p className="text-sm text-[#1B5E67] mt-1">
              Kelola persetujuan pemesanan, sesi mentoring yang sedang berjalan,
              serta riwayat transaksimu.
            </p>
          </div>

          {/* TAB SWITCHER */}
          <div className="flex flex-wrap gap-2 bg-[#1B5E67]/15 p-1.5 rounded-xl w-fit">
            <button
              type="button"
              onClick={() => setActiveTab("Pending")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === "Pending"
                  ? "bg-[#1B5E67] text-white shadow-sm"
                  : "text-[#1B5E67] hover:bg-white/60"
              }`}
            >
              Menunggu ({pendingRequests.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("Active")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === "Active"
                  ? "bg-[#1B5E67] text-white shadow-sm"
                  : "text-[#1B5E67] hover:bg-white/60"
              }`}
            >
              Sesi Aktif ({activeRequests.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("Completed")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === "Completed"
                  ? "bg-[#1B5E67] text-white shadow-sm"
                  : "text-[#1B5E67] hover:bg-white/60"
              }`}
            >
              Riwayat &amp; Invoice ({completedRequests.length})
            </button>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-xl bg-red-100 border border-red-300 text-red-800 text-sm font-semibold"
          >
            {errorMessage}
          </div>
        )}

        {actionMessage && (
          <div
            role="status"
            className="mb-6 p-4 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 text-sm font-semibold"
          >
            {actionMessage}
          </div>
        )}

        {/* GRID KARTU PEMESANAN & SESI */}
        {isLoading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-gray-400 border border-gray-200">
            Memuat data pemesanan dan sesi...
          </div>
        ) : displayedRequests.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-gray-400 border border-gray-200">
            Belum ada data pada kategori ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {displayedRequests.map((item) => {
              const isMentor = currentUserId === item.id_mentor;
              const isMentee = currentUserId === item.id_mentee;
              const partner = isMentor ? item.mentee : item.mentor;
              const partnerName =
                partner.profil?.nama_lengkap || partner.email || "Pengguna";
              const isPending =
                item.status === "Menunggu" || item.status === "Pending";
              const isBusy = processingId === item.id_pemesanan;

              return (
                <div
                  key={item.id_pemesanan}
                  className={`rounded-2xl p-6 flex flex-col justify-between gap-5 transition-all ${
                    isPending ||
                    item.status === "Disetujui" ||
                    item.status === "Active"
                      ? "bg-[#DDFDFD] border-2 border-[#1CBFE6] shadow-md"
                      : "bg-white border border-gray-200 shadow-sm"
                  }`}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="text-xs font-bold text-[#1B5E67] uppercase tracking-wider">
                          REQ-{item.id_pemesanan} •{" "}
                          {formatDate(item.jadwal.tanggal)}
                        </span>
                        <h2 className="text-xl font-bold text-[#181E2E] mt-1">
                          {isMentor ? "Permintaan Masuk" : "Pengajuan Belajar"}
                        </h2>
                      </div>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full shrink-0 ${
                          isPending
                            ? "bg-amber-100 text-amber-800"
                            : item.status === "Disetujui" ||
                                item.status === "Active"
                              ? "bg-[#1CBFE6] text-[#181E2E]"
                              : item.status === "Selesai" ||
                                  item.status === "Completed"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-red-100 text-red-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <div className="text-sm text-[#181E2E]/85 flex flex-col gap-1.5 border-t border-black/10 pt-3">
                      <p>
                        <span className="font-semibold">
                          {isMentor ? "Mentee:" : "Mentor:"}
                        </span>{" "}
                        {partnerName}
                      </p>
                      <p>
                        <span className="font-semibold">Waktu:</span>{" "}
                        {formatTime(item.jadwal.waktu_mulai)} -{" "}
                        {formatTime(item.jadwal.waktu_selesai)}
                      </p>
                      <p>
                        <span className="font-semibold">Imbalan:</span>{" "}
                        {item.jenis_imbalan} — {item.detail_imbalan}
                      </p>
                      {item.sesi?.link_pertemuan && (
                        <p className="truncate">
                          <span className="font-semibold">Link Sesi:</span>{" "}
                          <a
                            href={item.sesi.link_pertemuan}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#1B5E67] underline"
                          >
                            {item.sesi.link_pertemuan}
                          </a>
                        </p>
                      )}
                    </div>
                  </div>

                  {isPending && isMentor && (
                    <div className="flex flex-col gap-3">
                      <input
                        type="url"
                        value={meetingLinks[item.id_pemesanan] || ""}
                        onChange={(e) =>
                          setMeetingLinks((prev) => ({
                            ...prev,
                            [item.id_pemesanan]: e.target.value,
                          }))
                        }
                        placeholder="Link pertemuan (opsional, mis. Google Meet/Zoom)"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#1B5E67]/30 text-xs text-[#181E2E] focus:outline-none focus:border-[#1B5E67]"
                      />
                      <div className="flex gap-2.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleUpdateStatus(item.id_pemesanan, "Disetujui")
                          }
                          className="flex-1 py-2.5 rounded-xl bg-[#1B5E67] text-white text-sm font-bold hover:bg-[#181E2E] transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isBusy ? "Memproses..." : "Setujui"}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleUpdateStatus(item.id_pemesanan, "Ditolak")
                          }
                          className="flex-1 py-2.5 rounded-xl bg-white border border-red-400 text-red-700 text-sm font-bold hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-60"
                        >
                          Tolak
                        </button>
                      </div>
                    </div>
                  )}

                  {isPending && isMentee && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        handleUpdateStatus(item.id_pemesanan, "Dibatalkan")
                      }
                      className="w-full py-2.5 rounded-xl bg-white border border-red-400 text-red-700 text-sm font-bold hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {isBusy ? "Membatalkan..." : "Batalkan Pesanan"}
                    </button>
                  )}

                  {(item.status === "Disetujui" || item.status === "Active") &&
                    item.sesi && (
                      <div className="flex flex-col gap-2.5">
                        {(item.jenis_imbalan.toLowerCase().includes("money") ||
                          item.jenis_imbalan.toLowerCase().includes("uang")) && (
                          <input
                            type="number"
                            min={0}
                            value={invoiceAmounts[item.sesi.id_sesi] || ""}
                            onChange={(e) =>
                              setInvoiceAmounts((prev) => ({
                                ...prev,
                                [item.sesi!.id_sesi]: e.target.value,
                              }))
                            }
                            placeholder="Nominal tagihan Rp (opsional)"
                            className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#1B5E67]/30 text-xs text-[#181E2E] focus:outline-none focus:border-[#1B5E67]"
                          />
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleCompleteSession(item)}
                          className="w-full py-3 rounded-xl bg-[#1B5E67] text-white text-sm font-bold hover:bg-[#181E2E] transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isBusy ? "Menyelesaikan..." : "Selesaikan Sesi"}
                        </button>
                      </div>
                    )}

                  {(item.status === "Selesai" || item.status === "Completed") &&
                    item.sesi?.invoice && (
                      <button
                        type="button"
                        onClick={() => setSelectedInvoiceItem(item)}
                        className="w-full py-3 rounded-xl bg-[#DDFDFD] border border-[#1CBFE6] text-[#181E2E] text-sm font-bold hover:bg-[#1CBFE6] transition-colors cursor-pointer flex items-center justify-center gap-2"
                      >
                        Lihat &amp; Cetak Invoice
                      </button>
                    )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* MODAL INVOICE NYATA */}
      {selectedInvoiceItem?.sesi?.invoice && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 print:static print:bg-white print:p-0"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invoice-modal-title"
          onClick={() => setSelectedInvoiceItem(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-2xl p-8 shadow-2xl border-2 border-[#1B5E67] print:shadow-none print:border-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start border-b border-dashed border-gray-300 pb-5">
              <div>
                <img
                  src="/Icon.svg"
                  alt="Logo Ruang Berbagi"
                  className="h-10 w-auto object-contain mb-1"
                />
                <p
                  id="invoice-modal-title"
                  className="text-xs text-gray-500 mt-0.5"
                >
                  Bukti Penyelesaian Sesi (Invoice)
                </p>
              </div>
              <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
                COMPLETED
              </span>
            </div>

            <div className="py-5 flex flex-col gap-3 text-sm text-[#181E2E]">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">No. Invoice</span>
                <span className="font-bold">
                  INV/RB/
                  {String(
                    selectedInvoiceItem.sesi.invoice.id_invoice,
                  ).padStart(4, "0")}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">ID Sesi</span>
                <span className="font-semibold">
                  SES-{selectedInvoiceItem.sesi.id_sesi}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Tanggal Terbit</span>
                <span className="font-semibold">
                  {formatDate(selectedInvoiceItem.sesi.invoice.tanggal_terbit)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Jadwal Sesi</span>
                <span className="font-semibold text-right">
                  {formatDate(selectedInvoiceItem.jadwal.tanggal)},{" "}
                  {formatTime(selectedInvoiceItem.jadwal.waktu_mulai)} -{" "}
                  {formatTime(selectedInvoiceItem.jadwal.waktu_selesai)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Mentor</span>
                <span className="font-semibold">
                  {selectedInvoiceItem.mentor.profil?.nama_lengkap ||
                    selectedInvoiceItem.mentor.email}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Mentee</span>
                <span className="font-semibold">
                  {selectedInvoiceItem.mentee.profil?.nama_lengkap ||
                    selectedInvoiceItem.mentee.email}
                </span>
              </div>
              {selectedInvoiceItem.sesi.invoice.total_tagihan !== null &&
                selectedInvoiceItem.sesi.invoice.total_tagihan !==
                  undefined && (
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Total Tagihan</span>
                    <span className="font-bold text-[#1B5E67]">
                      Rp{" "}
                      {Number(
                        selectedInvoiceItem.sesi.invoice.total_tagihan,
                      ).toLocaleString("id-ID")}
                    </span>
                  </div>
                )}
              <div className="flex justify-between gap-4 border-t border-dashed border-gray-300 pt-3 mt-1">
                <span className="text-gray-500">Kesepakatan</span>
                <span className="font-bold text-[#1B5E67] text-right">
                  {selectedInvoiceItem.sesi.invoice.keterangan_tukar}
                </span>
              </div>
            </div>

            <div className="flex gap-3 mt-4 print:hidden">
              <button
                type="button"
                onClick={() => setSelectedInvoiceItem(null)}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-600 text-sm font-bold hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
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
