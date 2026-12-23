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
    <div className="min-h-screen w-full bg-[#F8FAFC] font-sans text-[#0F172A] overflow-x-hidden">
      <header className="sticky top-0 z-40 w-full bg-[#0F172A]/95 backdrop-blur-md border-b border-white/10 print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-[64px] flex items-center justify-between gap-3">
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

      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-28 print:hidden">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              Sesi &amp; Invoice
            </h1>
            <p className="text-sm text-[#475569] mt-1">
              Kelola persetujuan pemesanan, sesi mentoring yang sedang berjalan,
              serta riwayat transaksimu.
            </p>
          </div>

          {/* TAB SWITCHER */}
          <div className="flex flex-wrap gap-1.5 bg-white border border-[#E2E8F0] p-1.5 rounded-full w-fit shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab("Pending")}
              className={`px-4 py-2 text-xs font-bold rounded-full transition-all cursor-pointer touch-manipulation ${
                activeTab === "Pending"
                  ? "bg-[#2563EB] text-white shadow-sm"
                  : "text-[#475569] md:hover:bg-[#F8FAFC]"
              }`}
            >
              Menunggu ({pendingRequests.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("Active")}
              className={`px-4 py-2 text-xs font-bold rounded-full transition-all cursor-pointer touch-manipulation ${
                activeTab === "Active"
                  ? "bg-[#0D9488] text-white shadow-sm"
                  : "text-[#475569] md:hover:bg-[#F8FAFC]"
              }`}
            >
              Sesi Aktif ({activeRequests.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("Completed")}
              className={`px-4 py-2 text-xs font-bold rounded-full transition-all cursor-pointer touch-manipulation ${
                activeTab === "Completed"
                  ? "bg-[#0F172A] text-white shadow-sm"
                  : "text-[#475569] md:hover:bg-[#F8FAFC]"
              }`}
            >
              Riwayat &amp; Invoice ({completedRequests.length})
            </button>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold"
          >
            {errorMessage}
          </div>
        )}

        {actionMessage && (
          <div
            role="status"
            className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-semibold"
          >
            {actionMessage}
          </div>
        )}

        {/* GRID KARTU PEMESANAN & SESI */}
        {isLoading ? (
          <div className="bg-white rounded-[24px] p-12 text-center text-[#64748B] border border-[#E2E8F0]">
            Memuat data pemesanan dan sesi...
          </div>
        ) : displayedRequests.length === 0 ? (
          <div className="bg-white rounded-[24px] p-12 text-center text-[#64748B] border border-[#E2E8F0]">
            Belum ada data pada kategori ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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
                  className="bg-white border border-[#E2E8F0] rounded-[24px] p-6 flex flex-col justify-between gap-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] min-w-0"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-[#2563EB] uppercase tracking-wider">
                          REQ-{item.id_pemesanan} •{" "}
                          {formatDate(item.jadwal.tanggal)}
                        </span>
                        <h2 className="text-lg font-extrabold text-[#0F172A] mt-1">
                          {isMentor ? "Permintaan Masuk" : "Pengajuan Belajar"}
                        </h2>
                      </div>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full shrink-0 ${
                          isPending
                            ? "bg-[#FEF3C7] text-[#B45309]"
                            : item.status === "Disetujui" ||
                                item.status === "Active"
                              ? "bg-[#EFF6FF] text-[#2563EB]"
                              : item.status === "Selesai" ||
                                  item.status === "Completed"
                                ? "bg-[#CCFBF1] text-[#0F766E]"
                                : "bg-red-50 text-red-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <div className="text-sm text-[#475569] flex flex-col gap-1.5 border-t border-[#F1F5F9] pt-3">
                      <p>
                        <span className="font-bold text-[#0F172A]">
                          {isMentor ? "Mentee:" : "Mentor:"}
                        </span>{" "}
                        {partnerName}
                      </p>
                      <p>
                        <span className="font-bold text-[#0F172A]">Waktu:</span>{" "}
                        {formatTime(item.jadwal.waktu_mulai)} -{" "}
                        {formatTime(item.jadwal.waktu_selesai)}
                      </p>
                      <p>
                        <span className="font-bold text-[#0F172A]">Imbalan:</span>{" "}
                        {item.jenis_imbalan} — {item.detail_imbalan}
                      </p>
                      {item.sesi?.link_pertemuan && (
                        <p className="truncate">
                          <span className="font-bold text-[#0F172A]">Link Sesi:</span>{" "}
                          <a
                            href={item.sesi.link_pertemuan}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#2563EB] underline"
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
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                      />
                      <div className="flex gap-2.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleUpdateStatus(item.id_pemesanan, "Disetujui")
                          }
                          className="flex-1 min-h-[40px] rounded-full bg-[#2563EB] text-white text-xs sm:text-sm font-bold md:hover:bg-[#1D4ED8] transition cursor-pointer disabled:opacity-60"
                        >
                          {isBusy ? "Memproses..." : "Setujui"}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleUpdateStatus(item.id_pemesanan, "Ditolak")
                          }
                          className="flex-1 min-h-[40px] rounded-full bg-white border border-red-200 text-red-600 text-xs sm:text-sm font-bold md:hover:bg-red-50 transition cursor-pointer disabled:opacity-60"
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
                      className="w-full min-h-[40px] rounded-full bg-white border border-red-200 text-red-600 text-sm font-bold md:hover:bg-red-50 transition cursor-pointer disabled:opacity-60"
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
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                          />
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleCompleteSession(item)}
                          className="w-full min-h-[42px] rounded-full bg-[#0D9488] text-white text-sm font-bold md:hover:bg-[#0F766E] transition cursor-pointer disabled:opacity-60"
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
                        className="w-full min-h-[42px] rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] text-sm font-bold md:hover:bg-[#2563EB] md:hover:text-white transition cursor-pointer flex items-center justify-center gap-2"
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
          className="fixed inset-0 bg-[#0F172A]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:static print:bg-white print:p-0"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invoice-modal-title"
          onClick={() => setSelectedInvoiceItem(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-[24px] p-6 sm:p-8 shadow-2xl border border-[#E2E8F0] print:shadow-none print:border-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start border-b border-dashed border-[#CBD5E1] pb-5">
              <div>
                <img
                  src="/Icon.svg"
                  alt="Logo Ruang Berbagi"
                  className="h-10 w-auto object-contain mb-1"
                />
                <p
                  id="invoice-modal-title"
                  className="text-xs text-[#64748B] mt-0.5"
                >
                  Bukti Penyelesaian Sesi (Invoice)
                </p>
              </div>
              <span className="text-xs font-bold bg-[#CCFBF1] text-[#0F766E] px-3 py-1 rounded-full">
                COMPLETED
              </span>
            </div>

            <div className="py-5 flex flex-col gap-3 text-sm text-[#0F172A]">
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">No. Invoice</span>
                <span className="font-bold">
                  INV/RB/
                  {String(
                    selectedInvoiceItem.sesi.invoice.id_invoice
                  ).padStart(4, "0")}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">ID Sesi</span>
                <span className="font-semibold">
                  SES-{selectedInvoiceItem.sesi.id_sesi}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Tanggal Terbit</span>
                <span className="font-semibold">
                  {formatDate(selectedInvoiceItem.sesi.invoice.tanggal_terbit)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Jadwal Sesi</span>
                <span className="font-semibold text-right">
                  {formatDate(selectedInvoiceItem.jadwal.tanggal)},{" "}
                  {formatTime(selectedInvoiceItem.jadwal.waktu_mulai)} -{" "}
                  {formatTime(selectedInvoiceItem.jadwal.waktu_selesai)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Mentor</span>
                <span className="font-semibold">
                  {selectedInvoiceItem.mentor.profil?.nama_lengkap ||
                    selectedInvoiceItem.mentor.email}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Mentee</span>
                <span className="font-semibold">
                  {selectedInvoiceItem.mentee.profil?.nama_lengkap ||
                    selectedInvoiceItem.mentee.email}
                </span>
              </div>
              {selectedInvoiceItem.sesi.invoice.total_tagihan !== null &&
                selectedInvoiceItem.sesi.invoice.total_tagihan !==
                  undefined && (
                  <div className="flex justify-between gap-4">
                    <span className="text-[#64748B]">Total Tagihan</span>
                    <span className="font-bold text-[#2563EB]">
                      Rp{" "}
                      {Number(
                        selectedInvoiceItem.sesi.invoice.total_tagihan
                      ).toLocaleString("id-ID")}
                    </span>
                  </div>
                )}
              <div className="flex justify-between gap-4 border-t border-dashed border-[#CBD5E1] pt-3 mt-1">
                <span className="text-[#64748B]">Kesepakatan</span>
                <span className="font-bold text-[#0F766E] text-right">
                  {selectedInvoiceItem.sesi.invoice.keterangan_tukar}
                </span>
              </div>
            </div>

            <div className="flex gap-3 mt-4 print:hidden">
              <button
                type="button"
                onClick={() => setSelectedInvoiceItem(null)}
                className="flex-1 min-h-[42px] rounded-full border border-[#CBD5E1] text-[#0F172A] text-sm font-bold md:hover:bg-[#F8FAFC] transition cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 min-h-[42px] rounded-full bg-[#2563EB] text-white text-sm font-bold md:hover:bg-[#1D4ED8] transition cursor-pointer"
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
