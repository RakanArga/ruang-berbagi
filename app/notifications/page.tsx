"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  time: string;
  isRead: boolean;
}

export default function NotificationPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const fetchNotifications = async () => {
      setIsLoading(true);
      try {
        const response = await fetch("/api/notifications");
        if (response.status === 401) {
          router.push("/login");
          return;
        }
        const result = await response.json();
        if (!response.ok || !result.success) {
          setErrorMsg(result.message || "Gagal memuat notifikasi.");
          return;
        }
        setNotifications(Array.isArray(result.data) ? result.data : []);
      } catch {
        setErrorMsg("Gagal terhubung ke server.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotifications();
  }, [router]);

  const handleMarkAsRead = async (id: number) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
    );
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch {
      // Abaikan kegagalan jaringan sementara agar UI tetap responsif
    }
  };

  const handleMarkAllAsRead = async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
    } catch {
      // Abaikan kegagalan jaringan sementara
    }
  };

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] font-sans text-[#0F172A] overflow-x-hidden">
      <header className="sticky top-0 z-40 w-full bg-[#0F172A]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-[64px] flex items-center justify-between gap-3">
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

      <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-24">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                Notifikasi
              </h1>
              {unreadCount > 0 && (
                <span className="px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] text-xs font-bold">
                  {unreadCount} Belum Dibaca
                </span>
              )}
            </div>
            <p className="text-sm text-[#475569] mt-1">
              Pantau pengingat jadwal mentoring dan pembaruan status
              transaksimu.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="min-h-[38px] px-4 py-2 rounded-full bg-[#2563EB] text-white text-xs font-bold md:hover:bg-[#1D4ED8] transition cursor-pointer self-start sm:self-auto touch-manipulation active:scale-95"
            >
              Tandai Semua Dibaca
            </button>
          )}
        </div>

        {errorMsg && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-col gap-3.5">
          {isLoading ? (
            <div className="bg-white rounded-[24px] p-10 text-center text-[#64748B] text-sm border border-[#E2E8F0]">
              Memuat pengingat jadwal...
            </div>
          ) : notifications.length === 0 ? (
            <div className="bg-white rounded-[24px] p-10 text-center text-[#64748B] text-sm border border-[#E2E8F0]">
              Belum ada pengingat saat ini.
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleMarkAsRead(notif.id)}
                className={`rounded-[22px] p-5 cursor-pointer transition flex items-start justify-between gap-4 ${
                  notif.isRead
                    ? "bg-white border border-[#E2E8F0] md:hover:border-[#CBD5E1]"
                    : "bg-[#EFF6FF] border border-[#93C5FD] shadow-sm"
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="pt-1 shrink-0">
                    <span
                      className={`block w-3 h-3 rounded-full ${
                        notif.isRead ? "bg-[#CBD5E1]" : "bg-[#2563EB]"
                      }`}
                    />
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-[#0F172A]">
                      {notif.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-relaxed">
                      {notif.message}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-semibold text-[#64748B] shrink-0 whitespace-nowrap pt-0.5">
                  {notif.time}
                </span>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
