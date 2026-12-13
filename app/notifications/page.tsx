"use client";

import React, { useState } from "react";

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
    message: "Sesi Mentoring berakhir. Berikan ulasan di profil Mentor.",
    time: "2 hari yang lalu",
    isRead: true,
  },
];

export default function NotificationPage() {
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);

  const handleMarkAsRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
  };

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <div className="min-h-screen w-full bg-[#F0FEFE] font-sans text-[#181E2E]">
      <main className="w-full max-w-4xl mx-auto px-6 py-10 pb-28">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-[#181E2E]">Notifikasi</h1>
              {unreadCount > 0 && (
                <span className="px-3 py-1 rounded-full bg-[#1CBFE6] text-[#181E2E] text-xs font-bold">
                  {unreadCount} Belum Dibaca
                </span>
              )}
            </div>
            <p className="text-sm text-[#1B5E67] mt-1">
              Pantau pengingat jadwal mentoring dan pembaruan status
              transaksimu.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="px-4 py-2 rounded-xl bg-white border border-[#1B5E67]/30 text-[#1B5E67] text-xs font-bold hover:bg-[#DDFDFD] transition-colors cursor-pointer self-start sm:self-auto"
            >
              Tandai Semua Dibaca
            </button>
          )}
        </div>

        {/* DAFTAR NOTIFIKASI */}
        <div className="flex flex-col gap-4">
          {notifications.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center text-gray-400 border border-gray-200">
              Belum ada pengingat saat ini.
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleMarkAsRead(notif.id)}
                className={`rounded-2xl p-6 cursor-pointer transition-all duration-200 flex items-start justify-between gap-6 ${
                  notif.isRead
                    ? "bg-white border border-gray-200 hover:border-gray-300"
                    : "bg-[#DDFDFD] border-2 border-[#1CBFE6] shadow-md hover:shadow-lg"
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Indikator Bulat */}
                  <div className="pt-1 shrink-0">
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

                  <div>
                    <h2 className="text-lg font-bold text-[#181E2E]">
                      {notif.title}
                    </h2>
                    <p className="text-sm text-[#181E2E]/85 mt-1 leading-relaxed">
                      {notif.message}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-semibold text-gray-500 shrink-0 whitespace-nowrap pt-1">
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
