"use client";
import { ChangeEvent, JSX, useRef, useState } from "react";
import Link from "next/link";

const CATEGORIES = [
  "Desain",
  "Pemrograman",
  "Bisnis & Pemasaran",
  "Bahasa Asing",
  "Fotografi & Video",
  "Musik",
];

export const BuatKelas = (): JSX.Element => {
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [termsList, setTermsList] = useState<string[]>([""]);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [agreed, setAgreed] = useState(false);

  // State untuk menampilkan pesan peringatan/error di layar
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setThumbnail(URL.createObjectURL(file));
  };

  const handleRemoveThumbnail = () => {
    setThumbnail(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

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
      setThumbnail(null);
      setTitle("");
      setSelectedCategory("");
      setDescription("");
      setTermsList([""]);
      setPaymentMethod("");
      setAgreed(false);
      setErrorMessage(null);
    }
  };

  const handleSaveDraft = () => {
    setErrorMessage(null);
    alert("Perubahan kelas berhasil disimpan sebagai draf.");
  };

  // Validasi lengkap sebelum publikasi
  const handlePublish = () => {
    const validTerms = termsList.filter((term) => term.trim() !== "");

    if (!title.trim()) {
      setErrorMessage("Judul Kelas wajib diisi sebelum publikasi.");
      return;
    }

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

    setErrorMessage(null);

    // Data siap dikirim ke backend/database (baris syarat yang kosong otomatis dibersihkan)
    const payload = {
      thumbnail,
      title: title.trim(),
      category: selectedCategory || "Umum",
      description: description.trim(),
      terms: validTerms,
      paymentMethod: paymentMethod.trim(),
    };

    console.log("Data kelas dipublikasikan:", payload);
    alert(`Kelas "${payload.title}" berhasil dipublikasikan!`);
  };

  return (
    <main className="bg-[#f4f9f9] min-h-screen w-full flex flex-col font-sans overflow-x-hidden">
      {/* Top Teal Header (Responsif & Rapi di Sisi Kanan) */}
      <header
        className="w-full bg-[#1d5a5f] px-3 sm:px-5 py-3.5 shrink-0"
        aria-label="Header Buat Kelas"
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          <Link
            href="/dashboard"
            className="flex items-center shrink-0 active:scale-95 transition touch-manipulation"
            aria-label="Kembali ke Dashboard"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="h-9 sm:h-12 w-auto object-contain pointer-events-none"
            />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDeleteClass}
              aria-label="Hapus Kelas"
              className="p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center active:scale-95 md:hover:opacity-80 transition cursor-pointer shrink-0 touch-manipulation"
            >
              <img
                src="/trash2.svg"
                alt="Hapus Kelas"
                className="w-5 h-5 sm:w-6 sm:h-6 object-contain pointer-events-none"
              />
            </button>

            <button
              type="button"
              onClick={handleSaveDraft}
              className="px-3 sm:px-4 py-1.5 min-h-[36px] bg-transparent border-2 border-[#eafaf8] rounded-full font-bold text-[#eafaf8] text-[11px] sm:text-sm whitespace-nowrap active:scale-95 md:hover:bg-[#eafaf8]/10 transition cursor-pointer touch-manipulation"
            >
              Simpan
            </button>

            <button
              type="button"
              onClick={handlePublish}
              className="px-3 sm:px-4 py-1.5 min-h-[36px] bg-[#eafaf8] border-2 border-[#daf6f7] rounded-full font-bold text-[#1d5a5f] text-[11px] sm:text-sm whitespace-nowrap active:scale-95 md:hover:bg-white transition cursor-pointer touch-manipulation"
            >
              Publikasi
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Form */}
      <section className="flex-1 w-full max-w-md mx-auto px-5 sm:px-6 py-7 flex flex-col gap-5">
        {/* Banner Peringatan Validasi (Muncul jika ada kolom wajib yang kosong) */}
        {errorMessage && (
          <div
            role="alert"
            className="bg-red-100 border-2 border-red-600 text-red-800 px-4 py-2.5 rounded-2xl text-xs font-semibold"
          >
            {errorMessage}
          </div>
        )}

        {/* 1. Sampul Kelas (Thumbnail) */}
        <div className="flex flex-col gap-2.5">
          <label className="font-bold text-[#1d5a5f] text-sm">
            Sampul Kelas (Thumbnail):
          </label>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-[108px] h-[108px] sm:w-[125px] sm:h-[125px] bg-white border-2 border-[#1d5a5f] overflow-hidden flex items-center justify-center shrink-0">
              {thumbnail && (
                <img
                  src={thumbnail}
                  alt="Sampul Kelas"
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload sampul kelas"
            />

            <div className="flex-1 min-w-0 flex flex-col gap-2.5">
              <div className="flex items-center gap-2">
                <img
                  src="/Image.svg"
                  alt=""
                  aria-hidden="true"
                  className="w-5 h-5 shrink-0"
                />
                <button
                  type="button"
                  onClick={handleUploadClick}
                  className="flex-1 min-h-[38px] bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-3 py-1.5 font-bold text-[#eafaf8] text-xs text-center leading-tight active:scale-95 md:hover:bg-[#154549] transition cursor-pointer touch-manipulation"
                >
                  Upload Dari Perangkat
                </button>
              </div>

              <div className="flex items-center gap-2">
                <img
                  src="/trash.svg"
                  alt=""
                  aria-hidden="true"
                  className="w-5 h-5 shrink-0"
                />
                <button
                  type="button"
                  onClick={handleRemoveThumbnail}
                  className="flex-1 min-h-[38px] bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-3 py-1.5 font-bold text-[#eafaf8] text-xs text-center leading-tight active:scale-95 md:hover:bg-[#154549] transition cursor-pointer touch-manipulation"
                >
                  Hapus Gambar
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Judul Kelas (Wajib) */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="class-title"
            className="font-bold text-[#1d5a5f] text-sm"
          >
            Judul Kelas: <span className="text-red-600">*</span>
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
            className="w-full max-w-[280px] bg-[#c2dede] border-2 border-[#1d5a5f] rounded-full px-4 py-2 text-xs sm:text-sm text-[#142d2e] placeholder:italic placeholder:text-[#4e8085] focus:outline-none focus:ring-2 focus:ring-[#4e8085] focus:bg-[#daf6f7]"
          />
        </div>

        {/* 3. Kategori */}
        <div className="flex flex-col gap-1.5 relative">
          <label className="font-bold text-[#1d5a5f] text-sm">Kategori:</label>

          <div className="relative inline-block w-fit">
            <button
              type="button"
              onClick={() => setIsCategoryOpen((prev) => !prev)}
              aria-expanded={isCategoryOpen}
              className="min-h-[38px] bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-4 py-1.5 font-bold text-[#eafaf8] text-xs sm:text-sm flex items-center gap-2 active:scale-95 md:hover:bg-[#154549] transition cursor-pointer touch-manipulation"
            >
              <span>{isCategoryOpen ? "v" : ">"}</span>
              <span>{selectedCategory || "Kategori"}</span>
            </button>

            {isCategoryOpen && (
              <ul
                role="listbox"
                className="absolute left-0 mt-1.5 w-48 bg-[#f4f9f9] border-2 border-[#1d5a5f] rounded-2xl shadow-lg py-1.5 z-20 overflow-hidden"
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
                          ? "bg-[#1d5a5f] text-[#eafaf8] font-bold"
                          : "text-[#1d5a5f] active:bg-[#daf6f7] md:hover:bg-[#daf6f7]"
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

        {/* 4. Deskripsi */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="class-description"
            className="font-bold text-[#1d5a5f] text-sm"
          >
            Deskripsi:
          </label>
          <textarea
            id="class-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tambahkan Deskripsi..."
            className="w-full bg-[#c2dede] border-2 border-[#1d5a5f] rounded-[18px] px-4 py-3 text-xs sm:text-sm text-[#142d2e] placeholder:italic placeholder:text-[#4e8085] focus:outline-none focus:ring-2 focus:ring-[#4e8085] focus:bg-[#daf6f7] resize-y"
          />
        </div>

        {/* 5. Syarat & Ketentuan (Wajib minimal 1) */}
        <div className="flex flex-col gap-2">
          <label className="font-bold text-[#1d5a5f] text-sm">
            Syarat &amp; Ketentuan <span className="text-red-600">*</span>
          </label>

          <div className="flex flex-col gap-2.5">
            {termsList.map((term, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="text"
                  value={term}
                  onChange={(e) => handleTermChange(index, e.target.value)}
                  placeholder="Masukkan Syarat & Ketentuan..."
                  aria-label={`Syarat dan ketentuan ke-${index + 1}`}
                  className="flex-1 min-w-0 bg-[#c2dede] border-2 border-[#1d5a5f] rounded-full px-4 py-2 text-xs sm:text-sm text-[#142d2e] placeholder:italic placeholder:text-[#4e8085] focus:outline-none focus:ring-2 focus:ring-[#4e8085] focus:bg-[#daf6f7]"
                />

                <button
                  type="button"
                  onClick={handleAddTerm}
                  aria-label="Tambah syarat dan ketentuan"
                  className="p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center active:scale-95 md:hover:opacity-75 transition cursor-pointer shrink-0 touch-manipulation"
                >
                  <img
                    src="/plus.svg"
                    alt="Tambah"
                    className="w-5 h-5 object-contain pointer-events-none"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => handleRemoveTerm(index)}
                  aria-label={`Hapus syarat dan ketentuan ke-${index + 1}`}
                  className="p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center active:scale-95 md:hover:opacity-75 transition cursor-pointer shrink-0 touch-manipulation"
                >
                  <img
                    src="/trash.svg"
                    alt="Hapus"
                    className="w-5 h-5 object-contain pointer-events-none"
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Metode Pembayaran (Wajib) */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="payment-method"
            className="font-bold text-[#1d5a5f] text-sm"
          >
            Metode Pembayaran <span className="text-red-600">*</span>
          </label>
          <input
            id="payment-method"
            type="text"
            value={paymentMethod}
            onChange={(e) => {
              setPaymentMethod(e.target.value);
              setErrorMessage(null);
            }}
            placeholder="Masukkan Metode Pembayaran..."
            className="w-full max-w-[280px] bg-[#c2dede] border-2 border-[#1d5a5f] rounded-full px-4 py-2 text-xs sm:text-sm text-[#142d2e] placeholder:italic placeholder:text-[#4e8085] focus:outline-none focus:ring-2 focus:ring-[#4e8085] focus:bg-[#daf6f7]"
          />
        </div>

        {/* 7. Checkbox Persetujuan */}
        <label className="flex items-start gap-3 mt-1 cursor-pointer select-none touch-manipulation">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => {
              setAgreed(e.target.checked);
              setErrorMessage(null);
            }}
            className="mt-1 w-6 h-6 rounded-md border-2 border-[#1d5a5f] accent-[#1d5a5f] shrink-0 cursor-pointer"
          />
          <span className="text-[#142d2e] text-xs leading-snug">
            *Dengan mengisi checkbox tersebut, Anda menyetujui Syarat &amp;
            Ketentuan serta Kebijakan Privasi kami.
          </span>
        </label>
      </section>
    </main>
  );
};

export default BuatKelas;