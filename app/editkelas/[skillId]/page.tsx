"use client";
import { JSX, Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

const CATEGORIES = [
  "Desain",
  "Pemrograman",
  "Bisnis & Pemasaran",
  "Bahasa Asing",
  "Fotografi & Video",
  "Musik",
];

function EditKelasContent(): JSX.Element {
  const router = useRouter();
  const params = useParams();
  const rawSkillId = Array.isArray(params?.skillId)
    ? params.skillId[0]
    : params?.skillId || "";

  const [title, setTitle] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [termsList, setTermsList] = useState<string[]>([""]);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [agreed, setAgreed] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State untuk menampilkan pesan peringatan/error di layar
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!rawSkillId) return;

    const fetchSkill = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/skills/${rawSkillId}`);
        const result = await response.json();
        if (!response.ok || !result.success) {
          setErrorMessage(result.message || "Gagal memuat data kelas.");
          return;
        }

        const skill = result.data;
        setTitle(skill.title || "");
        setSelectedCategory(skill.category || "");
        setDescription(skill.description || "");
        setTermsList(
          Array.isArray(skill.terms) && skill.terms.length > 0
            ? skill.terms
            : [""]
        );
        setPaymentMethod(skill.paymentMethod || "");
      } catch {
        setErrorMessage("Gagal terhubung ke server saat memuat kelas.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSkill();
  }, [rawSkillId]);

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

  const handleDeleteClass = async () => {
    if (!confirm("Yakin ingin menghapus kelas ini secara permanen?")) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/skills/${rawSkillId}`, {
        method: "DELETE",
      });
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      const result = await response.json();
      if (!response.ok || !result.success) {
        setErrorMessage(result.message || "Gagal menghapus kelas.");
        return;
      }
      router.push("/dashboard");
    } catch {
      setErrorMessage("Gagal terhubung ke server saat menghapus kelas.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitUpdate = async (status: "DRAFT" | "PUBLISHED") => {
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
      const response = await fetch(`/api/skills/${rawSkillId}`, {
        method: "PUT",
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
        setErrorMessage(result.message || "Gagal memperbarui kelas.");
        return;
      }

      router.push(`/kelas/${rawSkillId}`);
    } catch {
      setErrorMessage("Gagal terhubung ke server. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = () => submitUpdate("DRAFT");
  const handlePublish = () => submitUpdate("PUBLISHED");

  return (
    <main className="bg-[#f4f9f9] min-h-screen w-full flex flex-col font-sans overflow-x-hidden">

      {/* Top Teal Header (Responsif & Rapi di Sisi Kanan) */}
      <header
        className="w-full bg-[#1d5a5f] px-3 sm:px-5 py-3.5 shrink-0"
        aria-label="Header Buat Kelas"
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          {/* Kiri: Logo */}
          <Link
            href="/dashboard"
            className="flex items-center shrink-0 active:scale-95 transition touch-manipulation"
            aria-label="Kembali ke Dashboard"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="h-8 sm:h-10 w-auto object-contain pointer-events-none"
            />
          </Link>

          {/* Kanan: Hapus, Simpan, Publikasi */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDeleteClass}
              aria-label="Hapus Kelas"
              className="p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center active:scale-95 md:hover:opacity-80 transition cursor-pointer shrink-0 touch-manipulation"
            >
              <img
                src="/Trash2.svg"
                alt="Hapus Kelas"
                className="w-5 h-5 sm:w-6 sm:h-6 object-contain pointer-events-none"
              />
            </button>

            <button
              type="button"
              disabled={isSubmitting || isLoading}
              onClick={handleSaveDraft}
              className="px-3 sm:px-4 py-1.5 min-h-[36px] bg-transparent border-2 border-[#eafaf8] rounded-full font-bold text-[#eafaf8] text-[11px] sm:text-sm whitespace-nowrap active:scale-95 md:hover:bg-[#eafaf8]/10 transition cursor-pointer touch-manipulation disabled:opacity-60"
            >
              Simpan
            </button>

            <button
              type="button"
              disabled={isSubmitting || isLoading}
              onClick={handlePublish}
              className="px-3 sm:px-4 py-1.5 min-h-[36px] bg-[#eafaf8] border-2 border-[#daf6f7] rounded-full font-bold text-[#1d5a5f] text-[11px] sm:text-sm whitespace-nowrap active:scale-95 md:hover:bg-white transition cursor-pointer touch-manipulation disabled:opacity-60"
            >
              {isSubmitting ? "Menyimpan..." : "Publikasi"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Form */}
      <section className="flex-1 w-full max-w-md mx-auto px-5 sm:px-6 py-7 flex flex-col gap-5">
        {/* Banner Peringatan Validasi */}
        {errorMessage && (
          <div
            role="alert"
            className="bg-red-100 border-2 border-red-600 text-red-800 px-4 py-2.5 rounded-2xl text-xs font-semibold"
          >
            {errorMessage}
          </div>
        )}

        {isLoading && (
          <p className="text-xs text-[#4e8085] italic">Memuat data kelas...</p>
        )}

        {/* 1. Judul Kelas (Wajib) */}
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
                    src="/Plus.svg"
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
                    src="/Trash.svg"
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
}

export default function EditKelasPage(): JSX.Element {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4f9f9] flex items-center justify-center text-[#1d5a5f] font-bold">
          Memuat editor kelas...
        </div>
      }
    >
      <EditKelasContent />
    </Suspense>
  );
}