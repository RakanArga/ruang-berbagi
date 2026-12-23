"use client";
import { JSX, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const CATEGORIES = [
  "Desain",
  "Pemrograman",
  "Bisnis & Pemasaran",
  "Bahasa Asing",
  "Fotografi & Video",
  "Musik",
];

export const BuatKelas = (): JSX.Element => {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [termsList, setTermsList] = useState<string[]>([""]);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State untuk menampilkan pesan peringatan/error di layar
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleAddTerm = () => {
    setTermsList((prev) => [...prev, ""]);
  };

  const handleTermChange = (index: number, value: string) => {
    setErrorMessage(null);
    setTermsList((prev) =>
      prev.map((item, idx) => (idx === index ? value : item))
    );
  };

  const handleRemoveTerm = (index: number) => {
    if (termsList.length === 1) {
      setTermsList([""]);
      return;
    }
    setTermsList((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleDeleteClass = () => {
    if (confirm("Yakin ingin menghapus seluruh draf kelas ini?")) {
      setTitle("");
      setSelectedCategory("");
      setDescription("");
      setTermsList([""]);
      setPaymentMethod("");
      setAgreed(false);
      setErrorMessage(null);
    }
  };

  const submitSkill = async (status: "DRAFT" | "PUBLISHED") => {
    const validTerms = termsList.filter((term) => term.trim() !== "");

    if (!title.trim()) {
      setErrorMessage("Judul Kelas wajib diisi.");
      return;
    }

    if (status === "PUBLISHED") {
      if (validTerms.length === 0) {
        setErrorMessage("Minimal satu Syarat & Ketentuan harus diisi.");
        return;
      }

      if (!paymentMethod.trim()) {
        setErrorMessage("Metode Pembayaran wajib diisi sebelum publikasi.");
        return;
      }

      if (!agreed) {
        setErrorMessage(
          "Silakan centang checkbox persetujuan Syarat & Ketentuan terlebih dahulu."
        );
        return;
      }
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          category: selectedCategory || "Umum",
          description: description.trim(),
          terms: validTerms,
          paymentMethod: paymentMethod.trim(),
          status,
        }),
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      const result = await response.json();
      if (!response.ok || !result.success) {
        setErrorMessage(result.message || "Gagal menyimpan kelas.");
        return;
      }

      router.push(`/kelas/${result.data.skillId}`);
    } catch {
      setErrorMessage("Gagal terhubung ke server. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = () => submitSkill("DRAFT");
  const handlePublish = () => submitSkill("PUBLISHED");

  return (
    <main className="bg-[#F8FAFC] min-h-screen w-full flex flex-col font-sans text-[#0F172A] overflow-x-hidden">
      {/* Top Header */}
      <header
        className="sticky top-0 z-40 w-full bg-[#0F172A]/95 backdrop-blur-md border-b border-white/10 px-3 sm:px-6 py-3 shrink-0"
        aria-label="Header Buat Kelas"
      >
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          <Link
            href="/dashboard"
            className="flex items-center shrink-0 active:scale-95 transition touch-manipulation"
            aria-label="Kembali ke Dashboard"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="h-9 sm:h-10 w-auto object-contain pointer-events-none"
            />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDeleteClass}
              aria-label="Hapus Kelas"
              className="px-3 py-1.5 min-h-[36px] rounded-full border border-red-400/40 text-red-300 text-[11px] sm:text-xs font-bold whitespace-nowrap active:scale-95 md:hover:bg-red-500/20 transition cursor-pointer shrink-0 touch-manipulation"
            >
              Hapus
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSaveDraft}
              className="px-3 sm:px-4 py-1.5 min-h-[36px] bg-[#1E293B] border border-white/15 rounded-full font-bold text-[#E2E8F0] text-[11px] sm:text-xs whitespace-nowrap active:scale-95 md:hover:text-white transition cursor-pointer touch-manipulation disabled:opacity-60"
            >
              Simpan
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handlePublish}
              className="px-3.5 sm:px-4 py-1.5 min-h-[36px] bg-[#2563EB] rounded-full font-bold text-white text-[11px] sm:text-xs whitespace-nowrap active:scale-95 md:hover:bg-[#1D4ED8] transition cursor-pointer touch-manipulation disabled:opacity-60"
            >
              {isSubmitting ? "Menyimpan..." : "Publikasi"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Form */}
      <section className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white rounded-[28px] border border-[#E2E8F0] shadow-sm p-6 sm:p-8 flex flex-col gap-5">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#CCFBF1] text-[#0F766E] text-xs font-bold uppercase mb-2">
              Buat Kelas Baru
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Bagikan Keahlianmu
            </h1>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-semibold"
            >
              {errorMessage}
            </div>
          )}

          {/* 1. Judul Kelas (Wajib) */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="class-title" className="font-bold text-[#0F172A] text-xs sm:text-sm">
              Judul Kelas <span className="text-red-600">*</span>
            </label>
            <input
              id="class-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setErrorMessage(null);
              }}
              placeholder="Masukkan Judul Kelas..."
              className="w-full min-h-[44px] bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB] focus:bg-white"
            />
          </div>

          {/* 2. Kategori */}
          <div className="flex flex-col gap-1.5 relative">
            <label className="font-bold text-[#0F172A] text-xs sm:text-sm">Kategori</label>

            <div className="relative inline-block w-fit">
              <button
                type="button"
                onClick={() => setIsCategoryOpen((prev) => !prev)}
                aria-expanded={isCategoryOpen}
                className="min-h-[40px] bg-[#0F172A] rounded-full px-4 py-1.5 font-bold text-white text-xs sm:text-sm flex items-center gap-2 active:scale-95 md:hover:bg-[#2563EB] transition cursor-pointer touch-manipulation"
              >
                <span>{isCategoryOpen ? "▾" : "▸"}</span>
                <span>{selectedCategory || "Pilih Kategori"}</span>
              </button>

              {isCategoryOpen && (
                <ul
                  role="listbox"
                  className="absolute left-0 mt-1.5 w-52 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl py-1.5 z-20 overflow-hidden"
                >
                  {CATEGORIES.map((category) => (
                    <li key={category}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory(category);
                          setIsCategoryOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-xs sm:text-sm transition cursor-pointer touch-manipulation ${
                          selectedCategory === category
                            ? "bg-[#EFF6FF] text-[#2563EB] font-bold"
                            : "text-[#0F172A] active:bg-[#F8FAFC] md:hover:bg-[#F8FAFC]"
                        }`}
                      >
                        {category}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* 3. Deskripsi */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="class-description" className="font-bold text-[#0F172A] text-xs sm:text-sm">
              Deskripsi
            </label>
            <textarea
              id="class-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tambahkan Deskripsi kelas..."
              className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB] focus:bg-white resize-y"
            />
          </div>

          {/* 4. Syarat & Ketentuan (Wajib minimal 1) */}
          <div className="flex flex-col gap-2">
            <label className="font-bold text-[#0F172A] text-xs sm:text-sm">
              Syarat &amp; Ketentuan <span className="text-red-600">*</span>
            </label>

            <div className="flex flex-col gap-2.5">
              {termsList.map((term, index) => (
                <div key={index} className="flex items-center gap-2 min-w-0">
                  <input
                    type="text"
                    value={term}
                    onChange={(e) => handleTermChange(index, e.target.value)}
                    placeholder="Masukkan Syarat & Ketentuan..."
                    aria-label={`Syarat dan ketentuan ke-${index + 1}`}
                    className="flex-1 min-w-0 min-h-[40px] bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                  />

                  <button
                    type="button"
                    onClick={handleAddTerm}
                    aria-label="Tambah syarat dan ketentuan"
                    className="w-9 h-9 rounded-full bg-[#CCFBF1] text-[#0F766E] font-bold text-sm flex items-center justify-center active:scale-95 transition cursor-pointer shrink-0 touch-manipulation"
                  >
                    +
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemoveTerm(index)}
                    aria-label={`Hapus syarat dan ketentuan ke-${index + 1}`}
                    className="w-9 h-9 rounded-full bg-red-50 text-red-600 font-bold text-xs flex items-center justify-center active:scale-95 transition cursor-pointer shrink-0 touch-manipulation"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Metode Pembayaran (Wajib) */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="payment-method" className="font-bold text-[#0F172A] text-xs sm:text-sm">
              Metode Pembayaran / Imbalan <span className="text-red-600">*</span>
            </label>
            <input
              id="payment-method"
              type="text"
              value={paymentMethod}
              onChange={(e) => {
                setPaymentMethod(e.target.value);
                setErrorMessage(null);
              }}
              placeholder="Contoh: Transfer Rp50.000 atau Tukar Skill"
              className="w-full min-h-[44px] bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB] focus:bg-white"
            />
          </div>

          {/* 6. Checkbox Persetujuan */}
          <label className="flex items-start gap-3 mt-1 cursor-pointer select-none touch-manipulation">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => {
                setAgreed(e.target.checked);
                setErrorMessage(null);
              }}
              className="mt-0.5 w-5 h-5 rounded border-[#CBD5E1] accent-[#2563EB] shrink-0 cursor-pointer"
            />
            <span className="text-[#475569] text-xs leading-relaxed">
              *Dengan mengisi checkbox tersebut, Anda menyetujui Syarat &amp;
              Ketentuan serta Kebijakan Privasi kami.
            </span>
          </label>
        </div>
      </section>
    </main>
  );
};

export default BuatKelas;
