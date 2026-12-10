"use client";

import React, { useState } from "react";
import Link from "next/link";

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  time: string;
  isRead: boolean;
}

const initialNotifications: NotificationItem[] = [
  {
    id: 1,
    title: "Pengingat jadwal Mentoring",
    message:
      "Sesi UI/UX Design dengan kak Akbar dimulai dalam 30 Menit! Siapkan catatanmu!",
    time: "Hari ini, 14.20",
    isRead: false,
  },
  {
    id: 2,
    title: "Pesan Disetujui",
    message: "Permintaan belajar React.js disetujui.",
    time: "Kemarin, 12.20",
    isRead: false,
  },
  {
    id: 3,
    title: "Sesi Berakhir",
    message: "Sesi Mentoring berakhir. berikan ulasan di profil Mentor.",
    time: "2 hari yang lalu.",
    isRead: true,
  },
];

export default function NotificationPage() {
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);

  // Fungsi FR-09: markAsRead (ubah status belum dibaca -> sudah dibaca saat diklik)
  const handleMarkAsRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
    );
  };

  const hasUnread = notifications.some((item) => !item.isRead);

  return (
    <div className="min-h-screen w-full bg-slate-100 flex justify-center font-sans">
      {/* Container Responsif (Full di HP, rapi di tengah saat dibuka di Laptop) */}
      <div className="w-full max-w-[430px] min-h-screen bg-[#F0FEFE] flex flex-col shadow-2xl relative">
        {/* HEADER */}
        <header className="bg-[#1B5E67] px-5 pt-4 pb-4 flex justify-between items-start text-white sticky top-0 z-20">
          {/* Kiri: Ikon Lonceng + Judul */}
          <div className="flex flex-col gap-2">
            <div className="relative w-fit">
              <svg
                className="w-8 h-8 text-white"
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
              {/* Titik putih di lonceng jika masih ada notifikasi baru */}
              {hasUnread && (
                <span className="absolute top-0 right-0.5 w-3 h-3 bg-white rounded-full border-2 border-[#1B5E67]" />
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-wide">Notifikasi</h1>
          </div>

          {/* Kanan: Ikon Profil & Placeholder Logo/Avatar */}
          <div className="flex flex-col items-center gap-2.5">
            <Link href="/profile" aria-label="Profil">
              <svg
                className="w-8 h-8 text-white hover:opacity-80 transition-opacity"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </Link>
            {/* Lingkaran abu-abu (bisa diganti <img> logo Ruang Berbagi nanti) */}
            <div className="w-7 h-7 rounded-full bg-gray-300" />
          </div>
        </header>

        {/* DAFTAR NOTIFIKASI */}
        <main className="flex-1 px-6 py-6 flex flex-col gap-5 pb-28">
          {notifications.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
              Belum ada pengingat saat ini.
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleMarkAsRead(notif.id)}
                className={`rounded-2xl p-4 cursor-pointer transition-all duration-200 flex gap-3.5 items-start ${
                  notif.isRead
                    ? "bg-[#F4FBFB] border-[1.5px] border-gray-400/80 shadow-none"
                    : "bg-[#DDFDFD] border-2 border-[#1CBFE6] shadow-md hover:shadow-lg"
                }`}
              >
                {/* Indikator Bulat (Double Circle) */}
                <div className="pt-0.5 shrink-0">
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      notif.isRead
                        ? "border-gray-300 bg-transparent"
                        : "border-[#1CBFE6] bg-white"
                    }`}
                  >
                    <div
                      className={`w-3 h-3 rounded-full ${
                        notif.isRead ? "bg-gray-300" : "bg-[#1CBFE6]"
                      }`}
                    />
                  </div>
                </div>

                {/* Isi Kartu */}
                <div className="flex flex-col flex-1">
                  <h2 className="text-[16px] font-bold text-[#181E2E] leading-snug">
                    {notif.title}
                  </h2>
                  <p className="text-[13px] text-[#181E2E]/90 mt-1 leading-relaxed">
                    {notif.message}
                  </p>
                  <span className="text-[12px] font-semibold text-gray-400 mt-3">
                    {notif.time}
                  </span>
                </div>
              </div>
            ))
          )}
        </main>

        {/* BOTTOM NAVIGATION BAR */}
        <nav className="bg-[#1B5E67] px-6 py-3 flex justify-between items-center text-white fixed bottom-0 w-full max-w-[430px] z-20">
          {/* Profil */}
          <Link
            href="/profile"
            className="flex flex-col items-center gap-1 hover:opacity-80 transition-opacity"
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

          {/* Buat Kelas */}
          <Link
            href="/create-class"
            className="flex flex-col items-center gap-1 hover:opacity-90 transition-opacity"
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

          {/* Log Out */}
          <Link
            href="/login"
            className="flex flex-col items-center gap-1 hover:opacity-80 transition-opacity"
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
