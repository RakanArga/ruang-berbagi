"use client";

import React, { useEffect, useState } from "react";

export default function LoadingPage() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      // oldProgress sudah diberi tipe : number agar tidak error merah
      setProgress((oldProgress: number) => {
        if (oldProgress >= 100) {
          clearInterval(timer);
          return 100;
        }
        return oldProgress + 5;
      });
    }, 100);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#bbf7d0] flex flex-col items-center justify-center p-4 font-sans">
      <div className="flex flex-col items-center max-w-sm w-full">
        {/* Logo */}
        <svg
          className="w-28 h-28 text-[#108954] mb-4"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
        >
          <rect x="52" y="20" width="12" height="28" rx="6" />
          <circle cx="42" cy="26" r="4" fill="currentColor" stroke="none" />

          <rect x="36" y="52" width="12" height="28" rx="6" />
          <circle cx="58" cy="74" r="4" fill="currentColor" stroke="none" />

          <rect x="20" y="38" width="28" height="12" rx="6" />
          <circle cx="26" cy="58" r="4" fill="currentColor" stroke="none" />

          <rect x="52" y="50" width="28" height="12" rx="6" />
          <circle cx="74" cy="42" r="4" fill="currentColor" stroke="none" />
        </svg>

        {/* Teks */}
        <h1 className="text-2xl font-extrabold text-[#108954] tracking-wide mb-1">
          RUANG BERBAGI
        </h1>
        <p className="text-[#108954] text-sm font-medium mb-8">
          Platform Barter Skill & Mentoring
        </p>

        {/* Progress Bar */}
        <div className="w-full max-w-[280px] h-6 border-2 border-[#108954] rounded-full p-[2px] mb-2">
          <div
            className="h-full bg-[#4ade80] rounded-full transition-all duration-100 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <p className="text-[#108954] text-xs font-bold animate-pulse">
          Loading...
        </p>
      </div>
    </div>
  );
}
