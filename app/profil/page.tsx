"use client";
import { ChangeEvent, FormEvent, JSX, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type EditableField = "nama" | "bio";

interface SkillItem {
  id_skill: number;
  nama_skill: string;
  kategori: string;
}

interface ScheduleItem {
  id_jadwal: number;
  tanggal: string;
  waktu_mulai: string;
  waktu_selesai: string;
  status_tersedia: boolean;
}

function formatScheduleDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatScheduleTime(isoTime: string): string {
  const parsed = new Date(isoTime);
  if (Number.isNaN(parsed.getTime())) return isoTime;
  return parsed.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
}

export const Profil = (): JSX.Element => {
  const router = useRouter();
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [namaLengkap, setNamaLengkap] = useState("");
  const [email, setEmail] = useState("");
  const [umur, setUmur] = useState<number | "">("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [newDate, setNewDate] = useState("");
  const [newStartTime, setNewStartTime] = useState("");
  const [newEndTime, setNewEndTime] = useState("");
  const [scheduleMessage, setScheduleMessage] = useState<string | null>(null);
  const [isScheduleError, setIsScheduleError] = useState(false);
  const [isAddingSchedule, setIsAddingSchedule] = useState(false);

  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  // State untuk melacak kolom mana yang sedang diedit
  const [editingField, setEditingField] = useState<EditableField | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const namaInputRef = useRef<HTMLInputElement | null>(null);
  const bioInputRef = useRef<HTMLTextAreaElement | null>(null);

  // Validator kontrak response GET /api/profile untuk mendeteksi mismatch API
  const validateProfileResponse = (data: unknown): string | null => {
    if (!data || typeof data !== "object") {
      return "Struktur response profil tidak valid (bukan objek).";
    }
    const record = data as Record<string, unknown>;
    if (typeof record.email !== "string" || !record.email) {
      return "Mismatch API: field wajib 'email' hilang atau bukan string.";
    }
    if (typeof record.umur !== "number") {
      return `Mismatch API: tipe data 'umur' tidak sesuai (diharapkan number, diterima ${typeof record.umur}).`;
    }
    if (!record.profil || typeof record.profil !== "object") {
      return "Mismatch API: field wajib 'profil' tidak ditemukan pada response.";
    }
    if (!Array.isArray(record.skills)) {
      return `Mismatch API: tipe data 'skills' tidak sesuai (diharapkan array, diterima ${typeof record.skills}).`;
    }
    return null;
  };

  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoadingData(true);
      try {
        const response = await fetch("/api/profile");
        if (response.status === 401) {
          router.push("/login");
          return;
        }

        const result = await response.json();
        if (!response.ok || !result.success) {
          setIsError(true);
          setStatusMessage(result.message || "Gagal memuat data profil.");
          return;
        }

        const validationError = validateProfileResponse(result.data);
        if (validationError) {
          setIsError(true);
          setStatusMessage(validationError);
          return;
        }

        const user = result.data;
        setEmail(user.email || "");
        setUmur(user.umur ?? "");
        setNamaLengkap(user.profil?.nama_lengkap || "");
        setProfileImage(user.profil?.foto || null);
        setBio(user.profil?.bio || "");
        setSkills(Array.isArray(user.skills) ? user.skills : []);
        setSchedules(Array.isArray(user.jadwal) ? user.jadwal : []);
      } catch {
        setIsError(true);
        setStatusMessage("Gagal terhubung ke server saat memuat profil.");
      } finally {
        setIsLoadingData(false);
      }
    };

    fetchProfile();
  }, [router]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      setIsError(true);
      setStatusMessage("Ukuran foto maksimal 1 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfileImage(reader.result);
        setStatusMessage(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setProfileImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleEditClick = (field: EditableField) => {
    if (editingField === field) {
      setEditingField(null);
      return;
    }

    setEditingField(field);
    setTimeout(() => {
      if (field === "nama") namaInputRef.current?.focus();
      if (field === "bio") bioInputRef.current?.focus();
    }, 0);
  };

  const handleSaveProfile = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);
    setIsError(false);

    if (!namaLengkap.trim()) {
      setIsError(true);
      setStatusMessage("Nama lengkap tidak boleh kosong.");
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama_lengkap: namaLengkap.trim(),
          foto: profileImage,
          bio,
        }),
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      const result = await response.json();
      if (!response.ok || !result.success) {
        setIsError(true);
        setStatusMessage(result.message || "Gagal memperbarui profil.");
        return;
      }

      setIsError(false);
      setStatusMessage(result.message || "Profil berhasil diperbarui.");
      setEditingField(null);
    } catch {
      setIsError(true);
      setStatusMessage("Gagal terhubung ke server saat menyimpan profil.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  const handleAddSchedule = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setScheduleMessage(null);
    setIsScheduleError(false);

    if (!newDate || !newStartTime || !newEndTime) {
      setIsScheduleError(true);
      setScheduleMessage("Tanggal, jam mulai, dan jam selesai wajib diisi.");
      return;
    }

    setIsAddingSchedule(true);
    try {
      const response = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tanggal: newDate,
          waktu_mulai: newStartTime,
          waktu_selesai: newEndTime,
          status_tersedia: true,
        }),
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      const result = await response.json();
      if (!response.ok || !result.success) {
        setIsScheduleError(true);
        setScheduleMessage(result.message || "Gagal menambah slot jadwal.");
        return;
      }

      setSchedules((prev) => [...prev, result.data]);
      setNewDate("");
      setNewStartTime("");
      setNewEndTime("");
      setIsScheduleError(false);
      setScheduleMessage(
        result.message || "Slot jadwal ketersediaan berhasil ditambahkan."
      );
    } catch {
      setIsScheduleError(true);
      setScheduleMessage("Gagal terhubung ke server saat menyimpan jadwal.");
    } finally {
      setIsAddingSchedule(false);
    }
  };

  return (
    <main className="bg-[#f4f9f9] min-h-screen w-full flex flex-col font-sans overflow-x-hidden">
      {/* Top Teal Header */}
      <header
        className="w-full bg-[#1d5a5f] px-4 sm:px-6 py-3.5 sm:py-4 shrink-0"
        aria-label="Header Profil"
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          {/* Kiri: Logo Ruang Berbagi */}
          <Link
            href="/dashboard"
            aria-label="Beranda Ruang Berbagi"
            className="flex items-center shrink-0 active:scale-95 transition touch-manipulation"
          >
            <img
              src="/Icon.svg"
              alt="Logo Ruang Berbagi"
              className="h-10 sm:h-14 w-auto object-contain pointer-events-none"
            />
          </Link>

          {/* Kanan: Ikon Home (Kembali ke Dashboard) */}
          <Link
            href="/dashboard"
            aria-label="Kembali ke Dashboard"
            className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center active:scale-95 md:hover:opacity-80 transition shrink-0 touch-manipulation"
          >
            <img
              src="/Home.svg"
              alt="Beranda"
              className="w-7 h-7 sm:w-8 sm:h-8 object-contain pointer-events-none"
            />
          </Link>
        </div>
      </header>

      {/* Main Content Container */}
      <section className="flex-1 w-full max-w-md mx-auto px-5 sm:px-6 py-7 sm:py-8 flex flex-col gap-8 sm:gap-9">
        {/* Bagian 1: Gambar Profil */}
        <div className="flex flex-col gap-4 sm:gap-5">
          <h2 className="font-bold text-[#1d5a5f] text-lg underline underline-offset-4 decoration-2">
            Gambar Profil
          </h2>

          <div className="flex items-center gap-3.5 sm:gap-5">
            {/* Lingkaran Avatar */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white border-[2.5px] border-[#1d5a5f] overflow-hidden flex items-center justify-center shrink-0">
              {profileImage && (
                <img
                  src={profileImage}
                  alt="Foto Profil Pengguna"
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            {/* Input File Tersembunyi */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Pilih gambar profil dari perangkat"
            />

            {/* Tombol Upload & Hapus Gambar */}
            <div className="flex-1 min-w-0 flex flex-col gap-2.5 sm:gap-3">
              {/* Baris Upload Dari Perangkat */}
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
                  className="flex-1 min-h-[38px] bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-3 sm:px-4 py-1.5 sm:py-2 font-bold text-[#eafaf8] text-xs sm:text-sm text-center leading-tight active:scale-95 md:hover:bg-[#154549] transition cursor-pointer touch-manipulation"
                >
                  Upload Dari Perangkat
                </button>
              </div>

              {/* Baris Hapus Gambar */}
              <div className="flex items-center gap-2">
                <img
                  src="/Trash.svg"
                  alt=""
                  aria-hidden="true"
                  className="w-5 h-5 shrink-0"
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="flex-1 min-h-[38px] bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-3 sm:px-4 py-1.5 sm:py-2 font-bold text-[#eafaf8] text-xs sm:text-sm text-center leading-tight active:scale-95 md:hover:bg-[#154549] transition cursor-pointer touch-manipulation"
                >
                  Hapus Gambar
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bagian 2: Informasi Akun */}
        <div className="flex flex-col gap-4 sm:gap-5">
          <h2 className="font-bold text-[#1d5a5f] text-lg underline underline-offset-4 decoration-2">
            Informasi Akun
          </h2>

          <form onSubmit={handleSaveProfile} className="flex flex-col gap-3.5 sm:gap-4">
            {isLoadingData && (
              <p className="text-xs text-[#4e8085] italic">Memuat data profil...</p>
            )}

            {/* Baris Nama Lengkap */}
            <div className="grid grid-cols-[78px_minmax(0,1fr)_auto] sm:grid-cols-[88px_minmax(0,1fr)_auto] items-center gap-2 sm:gap-2.5">
              <label
                htmlFor="profile-nama"
                className="font-bold text-[#142d2e] text-xs sm:text-sm"
              >
                Nama
              </label>
              <input
                ref={namaInputRef}
                id="profile-nama"
                type="text"
                value={namaLengkap}
                readOnly={editingField !== "nama"}
                onChange={(e) => setNamaLengkap(e.target.value)}
                onBlur={() => setEditingField(null)}
                placeholder="Nama Lengkap"
                required
                className={`w-full min-w-0 bg-[#c2dede] border-2 border-[#1d5a5f] rounded-full px-3.5 sm:px-4 py-2 text-xs sm:text-sm text-[#142d2e] placeholder:italic placeholder:text-[#4e8085] focus:outline-none ${
                  editingField === "nama"
                    ? "ring-2 ring-[#4e8085] bg-[#daf6f7]"
                    : "cursor-default"
                }`}
              />
              <button
                type="button"
                onClick={() => handleEditClick("nama")}
                aria-label="Edit Nama Lengkap"
                className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center active:scale-95 md:hover:opacity-75 transition cursor-pointer shrink-0 touch-manipulation"
              >
                <img
                  src="/Edit.svg"
                  alt="Edit Nama Lengkap"
                  className="w-5 h-5 object-contain pointer-events-none"
                />
              </button>
            </div>

            {/* Baris Email (Read-only) */}
            <div className="grid grid-cols-[78px_minmax(0,1fr)_auto] sm:grid-cols-[88px_minmax(0,1fr)_auto] items-center gap-2 sm:gap-2.5">
              <label
                htmlFor="profile-email"
                className="font-bold text-[#142d2e] text-xs sm:text-sm"
              >
                Email
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                readOnly
                placeholder="Email Pengguna"
                className="w-full min-w-0 bg-[#c2dede]/70 border-2 border-[#1d5a5f] rounded-full px-3.5 sm:px-4 py-2 text-xs sm:text-sm text-[#142d2e]/80 placeholder:italic placeholder:text-[#4e8085] focus:outline-none cursor-default"
              />
              <div className="w-[38px]" aria-hidden="true" />
            </div>

            {/* Baris Umur (Read-only) */}
            <div className="grid grid-cols-[78px_minmax(0,1fr)_auto] sm:grid-cols-[88px_minmax(0,1fr)_auto] items-center gap-2 sm:gap-2.5">
              <label
                htmlFor="profile-umur"
                className="font-bold text-[#142d2e] text-xs sm:text-sm"
              >
                Umur
              </label>
              <input
                id="profile-umur"
                type="text"
                value={umur !== "" ? `${umur} tahun` : ""}
                readOnly
                placeholder="Umur"
                className="w-full min-w-0 bg-[#c2dede]/70 border-2 border-[#1d5a5f] rounded-full px-3.5 sm:px-4 py-2 text-xs sm:text-sm text-[#142d2e]/80 placeholder:italic placeholder:text-[#4e8085] focus:outline-none cursor-default"
              />
              <div className="w-[38px]" aria-hidden="true" />
            </div>

            {/* Baris Bio Singkat */}
            <div className="grid grid-cols-[78px_minmax(0,1fr)_auto] sm:grid-cols-[88px_minmax(0,1fr)_auto] items-start gap-2 sm:gap-2.5">
              <label
                htmlFor="profile-bio"
                className="font-bold text-[#142d2e] text-xs sm:text-sm pt-2"
              >
                Bio
              </label>
              <textarea
                ref={bioInputRef}
                id="profile-bio"
                rows={3}
                value={bio}
                readOnly={editingField !== "bio"}
                onChange={(e) => setBio(e.target.value)}
                onBlur={() => setEditingField(null)}
                placeholder="Ceritakan keahlian atau minat belajarmu..."
                className={`w-full min-w-0 bg-[#c2dede] border-2 border-[#1d5a5f] rounded-2xl px-3.5 sm:px-4 py-2 text-xs sm:text-sm text-[#142d2e] placeholder:italic placeholder:text-[#4e8085] focus:outline-none resize-none ${
                  editingField === "bio"
                    ? "ring-2 ring-[#4e8085] bg-[#daf6f7]"
                    : "cursor-default"
                }`}
              />
              <button
                type="button"
                onClick={() => handleEditClick("bio")}
                aria-label="Edit Bio"
                className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center active:scale-95 md:hover:opacity-75 transition cursor-pointer shrink-0 touch-manipulation"
              >
                <img
                  src="/Edit.svg"
                  alt="Edit Bio"
                  className="w-5 h-5 object-contain pointer-events-none"
                />
              </button>
            </div>

            {/* Daftar Skill */}
            {skills.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-1">
                <span className="font-bold text-[#142d2e] text-xs sm:text-sm">
                  Keahlian Terdaftar
                </span>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill.id_skill}
                      className="bg-[#eafaf8] border border-[#1d5a5f] text-[#1d5a5f] text-xs font-medium px-3 py-1 rounded-full"
                    >
                      {skill.nama_skill} ({skill.kategori})
                    </span>
                  ))}
                </div>
              </div>
            )}

            {statusMessage && (
              <p
                role="status"
                aria-live="polite"
                className={`text-xs font-medium text-center ${
                  isError ? "text-red-700" : "text-[#1d5a5f]"
                }`}
              >
                {statusMessage}
              </p>
            )}

            {/* Tombol Simpan & Logout */}
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="submit"
                disabled={isSaving || isLoadingData}
                className="w-full min-h-[42px] bg-[#1d5a5f] border-2 border-[#1d5a5f] rounded-full px-4 py-2 font-bold text-[#eafaf8] text-sm active:scale-95 md:hover:bg-[#154549] transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full min-h-[42px] bg-transparent border-2 border-[#1d5a5f] rounded-full px-4 py-2 font-bold text-[#1d5a5f] text-sm active:scale-95 md:hover:bg-[#1d5a5f]/10 transition cursor-pointer"
              >
                Logout
              </button>
            </div>
          </form>
        </div>

        {/* Bagian 3: Kelola Jadwal Mengajar (FR-04) */}
        <div className="flex flex-col gap-4 pt-2 border-t-2 border-[#1d5a5f]/20">
          <h2 className="font-bold text-[#1d5a5f] text-lg underline underline-offset-4 decoration-2">
            Jadwal Mengajar
          </h2>

          <form
            onSubmit={handleAddSchedule}
            className="bg-[#eafaf8] border-2 border-[#1d5a5f] rounded-2xl p-4 flex flex-col gap-3"
          >
            <div className="flex flex-col gap-1">
              <label
                htmlFor="schedule-date"
                className="font-bold text-[#142d2e] text-xs"
              >
                Tanggal
              </label>
              <input
                id="schedule-date"
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                required
                className="w-full bg-white border-2 border-[#1d5a5f] rounded-xl px-3 py-2 text-xs text-[#142d2e]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="schedule-start"
                  className="font-bold text-[#142d2e] text-xs"
                >
                  Jam Mulai
                </label>
                <input
                  id="schedule-start"
                  type="time"
                  value={newStartTime}
                  onChange={(e) => setNewStartTime(e.target.value)}
                  required
                  className="w-full bg-white border-2 border-[#1d5a5f] rounded-xl px-3 py-2 text-xs text-[#142d2e]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="schedule-end"
                  className="font-bold text-[#142d2e] text-xs"
                >
                  Jam Selesai
                </label>
                <input
                  id="schedule-end"
                  type="time"
                  value={newEndTime}
                  onChange={(e) => setNewEndTime(e.target.value)}
                  required
                  className="w-full bg-white border-2 border-[#1d5a5f] rounded-xl px-3 py-2 text-xs text-[#142d2e]"
                />
              </div>
            </div>

            {scheduleMessage && (
              <p
                role="status"
                className={`text-xs font-semibold ${
                  isScheduleError ? "text-red-700" : "text-[#1d5a5f]"
                }`}
              >
                {scheduleMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isAddingSchedule}
              className="w-full min-h-[38px] bg-[#1d5a5f] rounded-full px-4 py-2 font-bold text-[#eafaf8] text-xs sm:text-sm hover:bg-[#154549] transition cursor-pointer disabled:opacity-60"
            >
              {isAddingSchedule ? "Menyimpan..." : "Tambah Slot Jadwal"}
            </button>
          </form>

          {schedules.length > 0 ? (
            <div className="flex flex-col gap-2">
              {schedules.map((sch) => (
                <div
                  key={sch.id_jadwal}
                  className="bg-white border-2 border-[#1d5a5f] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="text-[#142d2e]">
                    <span className="font-bold">
                      {formatScheduleDate(sch.tanggal)}
                    </span>{" "}
                    • {formatScheduleTime(sch.waktu_mulai)} -{" "}
                    {formatScheduleTime(sch.waktu_selesai)}
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] shrink-0 ${
                      sch.status_tersedia
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {sch.status_tersedia ? "Tersedia" : "Terisi"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#4e8085] italic">
              Belum ada slot jadwal mengajar. Tambahkan slot di atas agar mentee
              dapat memesan kelas Anda.
            </p>
          )}
        </div>
      </section>
    </main>
  );
};

export default Profil;