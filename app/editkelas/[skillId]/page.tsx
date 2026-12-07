"use client";
import { ChangeEvent, JSX, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

interface EditableCourseData {
  skillId: string;
  thumbnail: string | null;
  title: string;
  category: string;
  description: string;
  terms: string[];
  paymentMethod: string;
}

const CATEGORIES = [
  "Desain",
  "Pemrograman",
  "Bisnis & Pemasaran",
  "Bahasa Asing",
  "Fotografi & Video",
  "Musik",
  "Test",
];

// Simulasi data kelas milik user dari database berdasarkan skillId
const EXISTING_CLASSES: Record<string, EditableCourseData> = {
  ASDWERE1204: {
    skillId: "ASDWERE1204",
    thumbnail: null,
    title: "Dasar-Dasar UI/UX Design",
    category: "Test",
    description:
      "Kelas praktik terarah untuk memahami alur desain produk digital dari tahap eksplorasi ide hingga pengujian kegunaan.",
    terms: ["Memiliki Akun Figma", "Memiliki Perangkat yang Stabil"],
    paymentMethod: "100K bisa nego",
  },
};

export default function EditKelasPage(): JSX.Element {
  const router = useRouter();
  const params = useParams();
  const rawSkillId = Array.isArray(params.skillId)
    ? params.skillId[0]
    : params.skillId || "ASDWERE1204";

  // Ambil data lama berdasarkan skillId
  const initialData: EditableCourseData = EXISTING_CLASSES[rawSkillId] || {
    skillId: rawSkillId,
    thumbnail: null,
    title: "Dasar-Dasar UI/UX Design",
    category: "Desain",
    description: "",
    terms: [""],
    paymentMethod: "",
  };

  const [thumbnail, setThumbnail] = useState<string | null>(
    initialData.thumbnail
  );
  const [title, setTitle] = useState<string>(initialData.title);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialData.category
  );
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [description, setDescription] = useState<string>(
    initialData.description
  );
  const [termsList, setTermsList] = useState<string[]>(
    initialData.terms.length > 0 ? initialData.terms : [""]
  );
  const [paymentMethod, setPaymentMethod] = useState<string>(
    initialData.paymentMethod
  );
  const [agreed, setAgreed] = useState<boolean>(true);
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

  // Hapus kelas secara permanen lalu kembali ke Dashboard
  const handleDeleteClass = () => {
    if (
      confirm(
        `Yakin ingin menghapus kelas "${title}" (${rawSkillId}) secara permanen?`
      )
    ) {
      console.log("Kelas dihapus:", rawSkillId);
      router.push("/dashboard");
    }
  };

  // Simpan perubahan edit kelas
  const handleUpdateClass = () => {
    const validTerms = termsList.filter((term) => term.trim() !== "");

    if (!title.trim()) {
      setErrorMessage("Judul Kelas tidak boleh kosong.");
      return;
    }

    if (validTerms.length === 0) {
      setErrorMessage("Minimal satu Syarat & Ketentuan harus diisi.");
      return;
    }

    if (!paymentMethod.trim()) {
      setErrorMessage("Metode Pembayaran tidak boleh kosong.");
      return;
    }

    if (!agreed) {
      setErrorMessage(
        "Silakan centang checkbox persetujuan Syarat & Ketentuan terlebih dahulu."
      );
      return;
    }

    setErrorMessage(null);

    const updatedPayload = {
      skillId: rawSkillId,
      thumbnail,
      title: title.trim(),
      category: selectedCategory || "Umum",
      description: description.trim(),
      terms: validTerms,
      paymentMethod: paymentMethod.trim(),
    };

    console.log("Perubahan kelas disimpan:", updatedPayload);
    alert(`Perubahan pada kelas "${updatedPayload.title}" berhasil disimpan!`);
    router.push("/dashboard");
  };

  return (
    <main className="bg-[#b9ffcc] min-h-screen w-full flex flex-col font-sans">
      {/* Top Black Bar */}
      <div className="w-full h-[49px] bg-black shrink-0" />

      {/* Top Green Header */}
      <header
        className="w-full bg-[#01934d] px-4 py-3.5 shrink-0"
        aria-label="Header Edit Kelas"
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          {/* Kiri: Logo + Ruang Berbagi */}
          <Link
            href="/dashboard"
            className="flex items-center gap-2 shrink-0"
            aria-label="Kembali ke Dashboard"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="w-10 h-10 object-contain"
            />
            <div className="flex flex-col leading-tight text-[#b9ffcc] text-xs sm:text-sm font-normal">
              <span>Ruang</span>
              <span>Berbagi</span>
            </div>
          </Link>

          {/* Kanan: Hapus Kelas, Batal, Simpan Perubahan */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handleDeleteClass}
              aria-label="Hapus Kelas"
              className="p-1.5 hover:opacity-80 transition cursor-pointer shrink-0"
            >
              <img
                src="/trash2.svg"
                alt="Hapus Kelas"
                className="w-6 h-6 object-contain"
              />
            </button>

            <Link
              href="/dashboard"
              className="px-3.5 py-1.5 bg-transparent border-2 border-[#b9ffcc] rounded-full font-bold text-[#b9ffcc] text-xs sm:text-sm hover:bg-[#b9ffcc]/10 transition"
            >
              Batal
            </Link>

            <button
              type="button"
              onClick={handleUpdateClass}
              className="px-3.5 py-1.5 bg-[#b9ffcc] border-2 border-[#8ce4ad] rounded-full font-bold text-[#01934d] text-xs sm:text-sm hover:bg-white transition cursor-pointer"
            >
              Simpan
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Form */}
      <section className="flex-1 w-full max-w-md mx-auto px-6 py-7 flex flex-col gap-5">
        {/* Penanda Mode Edit & Skill ID */}
        <div className="flex items-center justify-between border-b-2 border-[#5bc489] pb-2">
          <h1 className="font-bold text-[#01934d] text-base">Edit Kelas</h1>
          <span className="text-xs font-bold text-[#30ae6f]">
            ID: {rawSkillId}
          </span>
        </div>

        {/* Banner Peringatan Validasi */}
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
          <label className="font-bold text-[#01934d] text-sm">
            Sampul Kelas (Thumbnail):
          </label>

          <div className="flex items-center gap-4">
            <div className="w-[125px] h-[125px] bg-white border-2 border-[#30ae6f] overflow-hidden flex items-center justify-center shrink-0">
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

            <div className="flex-1 flex flex-col gap-2.5">
              <div className="flex items-center gap-2">
                <img
                  src="/image.svg"
                  alt=""
                  aria-hidden="true"
                  className="w-5 h-5 shrink-0"
                />
                <button
                  type="button"
                  onClick={handleUploadClick}
                  className="flex-1 bg-[#b9ffcc] border-2 border-[#30ae6f] rounded-full px-3 py-1.5 font-bold text-[#01934d] text-xs text-center hover:bg-white transition cursor-pointer"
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
                  className="flex-1 bg-[#b9ffcc] border-2 border-[#30ae6f] rounded-full px-3 py-1.5 font-bold text-[#01934d] text-xs text-center hover:bg-white transition cursor-pointer"
                >
                  Hapus Gambar
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Judul Kelas */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="edit-class-title"
            className="font-bold text-[#01934d] text-sm"
          >
            Judul Kelas: <span className="text-red-600">*</span>
          </label>
          <input
            id="edit-class-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setErrorMessage(null);
            }}
            placeholder="Masukkan Judul Kelas..."
            className="w-full max-w-[270px] bg-[#f6f4f1] border-2 border-[#01934d] rounded-full px-4 py-2 text-xs sm:text-sm text-black placeholder:italic placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-[#30ae6f]"
          />
        </div>

        {/* 3. Kategori */}
        <div className="flex flex-col gap-1.5 relative">
          <label className="font-bold text-[#01934d] text-sm">Kategori:</label>

          <div className="relative inline-block w-fit">
            <button
              type="button"
              onClick={() => setIsCategoryOpen((prev) => !prev)}
              aria-expanded={isCategoryOpen}
              className="bg-[#01934d] border-2 border-[#30ae6f] rounded-full px-4 py-1.5 font-bold text-[#b9ffcc] text-xs sm:text-sm flex items-center gap-2 hover:opacity-95 transition cursor-pointer"
            >
              <span>{isCategoryOpen ? "v" : ">"}</span>
              <span>{selectedCategory || "Kategori"}</span>
            </button>

            {isCategoryOpen && (
              <ul
                role="listbox"
                className="absolute left-0 mt-1.5 w-48 bg-[#f6f4f1] border-2 border-[#01934d] rounded-2xl shadow-lg py-1.5 z-20 overflow-hidden"
              >
                {CATEGORIES.map((category) => (
                  <li key={category}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory(category);
                        setIsCategoryOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs sm:text-sm transition cursor-pointer ${
                        selectedCategory === category
                          ? "bg-[#01934d] text-[#b9ffcc] font-bold"
                          : "text-[#01934d] hover:bg-[#b9ffcc]/60"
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
            htmlFor="edit-class-description"
            className="font-bold text-[#01934d] text-sm"
          >
            Deskripsi:
          </label>
          <textarea
            id="edit-class-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tambahkan Deskripsi..."
            className="w-full bg-[#f6f4f1] border-2 border-[#01934d] rounded-[18px] px-4 py-3 text-xs sm:text-sm text-black placeholder:italic placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-[#30ae6f] resize-y"
          />
        </div>

        {/* 5. Syarat & Ketentuan */}
        <div className="flex flex-col gap-2">
          <label className="font-bold text-[#01934d] text-sm">
            Syarat &amp; Ketentuan <span className="text-red-600">*</span>
          </label>

          <div className="flex flex-col gap-2.5">
            {termsList.map((term, index) => (
              <div key={index} className="flex items-center gap-2.5">
                <input
                  type="text"
                  value={term}
                  onChange={(e) => handleTermChange(index, e.target.value)}
                  placeholder="Masukkan Syarat & Ketentuan..."
                  aria-label={`Syarat dan ketentuan ke-${index + 1}`}
                  className="flex-1 bg-[#f6f4f1] border-2 border-[#01934d] rounded-full px-4 py-2 text-xs sm:text-sm text-black placeholder:italic placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-[#30ae6f]"
                />

                <button
                  type="button"
                  onClick={handleAddTerm}
                  aria-label="Tambah syarat dan ketentuan"
                  className="p-1 hover:opacity-75 transition cursor-pointer shrink-0"
                >
                  <img
                    src="/plus2.svg"
                    alt="Tambah"
                    className="w-5 h-5 object-contain"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => handleRemoveTerm(index)}
                  aria-label={`Hapus syarat dan ketentuan ke-${index + 1}`}
                  className="p-1 hover:opacity-75 transition cursor-pointer shrink-0"
                >
                  <img
                    src="/trash.svg"
                    alt="Hapus"
                    className="w-5 h-5 object-contain"
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Metode Pembayaran */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="edit-payment-method"
            className="font-bold text-[#01934d] text-sm"
          >
            Metode Pembayaran <span className="text-red-600">*</span>
          </label>
          <input
            id="edit-payment-method"
            type="text"
            value={paymentMethod}
            onChange={(e) => {
              setPaymentMethod(e.target.value);
              setErrorMessage(null);
            }}
            placeholder="Masukkan Metode Pembayaran..."
            className="w-full max-w-[270px] bg-[#f6f4f1] border-2 border-[#01934d] rounded-full px-4 py-2 text-xs sm:text-sm text-black placeholder:italic placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-[#30ae6f]"
          />
        </div>

        {/* 7. Checkbox Persetujuan */}
        <label className="flex items-start gap-3 mt-1 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => {
              setAgreed(e.target.checked);
              setErrorMessage(null);
            }}
            className="mt-1 w-6 h-6 rounded-md border-2 border-[#01934d] accent-[#01934d] shrink-0 cursor-pointer"
          />
          <span className="text-[#30ae6f] text-xs leading-snug">
            *Dengan mengisi checkbox tersebut, Anda menyetujui Syarat &amp;
            Ketentuan serta Kebijakan Privasi kami.
          </span>
        </label>
      </section>
    </main>
  );
}