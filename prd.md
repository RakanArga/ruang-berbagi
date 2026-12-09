# PRODUCT REQUIREMENTS DOCUMENT (PRD)
**Nama Proyek:** Ruang Berbagi (MVP Version)
**Status Ruang Lingkup:** Direvisi (FR-05 Chat & FR-06 Dashboard Admin Dihilangkan)

---

## 1. Ringkasan Produk & Aktor
**Ruang Berbagi** adalah platform berbasis web untuk *mentoring* dan pertukaran keahlian (*skill sharing*) yang mempertemukan pengguna untuk mempelajari keahlian baru, mendapatkan pengalaman mengajar, serta membangun relasi.

* **Aktor Utama:** `User` (Pengguna).
* **Model Peran Ganda (*Dual-Role*):** Satu akun `User` dapat bertindak sebagai **Mentee** (pencari mentor/pemesan sesi) maupun **Mentor** (penyedia keahlian/penerima pesanan) tanpa perlu membuat dua akun terpisah.

---

## 2. Batasan Ruang Lingkup (*Out of Scope*)
Agentic AI **DILARANG** membuat, menyarankan, atau mengimplementasikan kode yang berkaitan dengan dua fitur berikut karena telah dihapus dari kesepakatan ruang lingkup proyek:
1. **FR-05 (Fitur Chat / Messaging):** Tidak ada ruang obrolan *real-time*, tabel `messages`/`conversations`, maupun antarmuka pengiriman pesan antar pengguna. Negosiasi kesepakatan dilakukan langsung melalui data pemesanan (`bookings`).
2. **FR-06 (Dashboard Admin):** Tidak ada aktor `Admin`, halaman khusus admin, manajemen moderasi pengguna (*ban/unban*), maupun antarmuka peninjauan laporan di web.

---

## 3. Kebutuhan Fungsional & Aturan Bisnis (Active Scope)

### FR-01: Autentikasi Pengguna (`Login` & `Logout`)
* **Deskripsi:** Pengguna dapat masuk dan keluar dari sistem menggunakan kredensial terdaftar (`email` dan `password`), serta memiliki alur reset kata sandi.
* **Business Rules:**
  * Password wajib disimpan dalam bentuk terenkripsi (*hashed*).
  * Sesi (*session*) harus tervalidasi sebelum pengguna mengakses fitur internal.

### FR-02: Registrasi Akun (`Register`)
* **Deskripsi:** Pengguna baru dapat membuat akun di sistem.
* **Business Rules:**
  * **Validasi Umur:** Pengguna wajib berusia minimal **17 tahun** (`age >= 17`) saat mendaftar. Jika di bawah 17 tahun, sistem menolak pendaftaran.
  * Pembuatan akun secara otomatis menginisialisasi entitas profil dasar pengguna.

### FR-03: Pencarian Mentor/Mentee (`Search & Filter`)
* **Deskripsi:** Pengguna dapat mencari mentor atau mentee berdasarkan kata kunci keahlian (*skill*) dan menerapkan filter pencarian.
* **Business Rules:**
  * Pencarian mendukung kata kunci nama *skill*, kategori keahlian, serta pengurutan/filter (misal: *rating*, ketersediaan jadwal).
  * Performa pencarian ditargetkan cepat dan responsif ($\le 10$ detik).

### FR-04: Pemesanan & Kesepakatan (`Booking & Agreement`)
* **Deskripsi:** Mentee dapat mengajukan permintaan sesi mentoring kepada Mentor berdasarkan jadwal yang tersedia dan menyepakati bentuk imbalan.
* **Business Rules:**
  * **Anti-Bentrok Jadwal:** Pemesanan tidak dapat dibuat jika slot waktu pada `schedules` sudah terisi (`is_available = false`).
  * **Jenis Imbalan Fleksibel:** Kesepakatan imbalan (`reward_type`) mendukung tiga skema: **Uang (`money`)**, **Jasa (`service`)**, atau **Tukar Skill (`skill_swap`)** beserta rinciannya (`reward_detail`).
  * **Alur Status Pemesanan:** `Pending` $\rightarrow$ `Active` (jika diterima Mentor, otomatis mengunci jadwal) / `Rejected` (ditolak Mentor) / `Cancelled` (dibatalkan sebelum kesepakatan disetujui).
  * Riwayat kesepakatan wajib bersifat persisten di database.

### FR-07: Manajemen Profil (`User Profile`)
* **Deskripsi:** Pengguna dapat melihat dan memperbarui informasi profil publiknya (nama lengkap, foto, bio singkat, dan daftar keahlian yang dimiliki/dicari).
* **Business Rules:**
  * Halaman profil publik tidak boleh menampilkan data sensitif (seperti *password* atau informasi kredensial privat).

### FR-08: Sistem Ulasan & Rating (`Review & Rating`)
* **Deskripsi:** Mentee dapat memberikan penilaian berupa bintang (`1–5`) dan komentar ulasan kepada Mentor setelah sesi berakhir.
* **Business Rules:**
  * **Syarat Kelayakan:** Form/tombol ulasan hanya aktif dan dapat dikirim jika status sesi telah berstatus **`Completed` (Selesai)**. Satu sesi hanya dapat diberikan maksimal satu ulasan.
  * **Filter Kata Tidak Pantas:** Sistem wajib menyaring kata-kata kasar/tidak pantas (*profanity filter*) pada komentar sebelum ulasan disimpan dan dipublikasikan ke profil Mentor.

### FR-09: Pengingat Jadwal (`Schedule Reminder`)
* **Deskripsi:** Sistem mengirimkan notifikasi pengingat kepada pengguna ketika jadwal sesi yang telah disetujui (`Active`) mendekati waktu pelaksanaan, untuk sistem pengingatnya browser based saja tidak perlu system based.
* **Business Rules:**
  * Pengingat hanya dikirim untuk pemesanan yang berstatus disetujui (`Active`).
  * Notifikasi memiliki status baca (`Unread` $\rightarrow$ `Read` saat dibuka pengguna).

### FR-10: Penyelesaian Sesi & Penerbitan Invoice (`Session Completion & Invoice`)
* **Deskripsi:** Pengguna menandai sesi mentoring yang sedang berjalan sebagai selesai, yang secara otomatis memicu penerbitan bukti transaksi (*invoice*).
* **Business Rules:**
  * Hanya sesi berstatus `Active` / `Ongoing` yang dapat diselesaikan.
  * Saat sesi berubah menjadi `Completed`, sistem otomatis membuat entitas `Invoice` yang memuat `total_amount` (jika imbalan uang) atau `exchange_note` (jika imbalan jasa/tukar skill).
  * Pengguna dapat melihat dan mengunduh/mencetak invoice dari riwayat transaksi.

### FR-11: Pelaporan Masalah / Pengguna (`Report Issue/User`)
* **Deskripsi:** Pengguna yang sudah login dapat mengirimkan laporan jika menemukan pelanggaran pengguna lain atau kendala sistem.
* **Business Rules:**
  * Input kategori masalah dan deskripsi wajib diisi.
  * Karena FR-06 (Dashboard Admin) dihilangkan, laporan cukup disimpan ke dalam tabel `reports` di database dengan status awal `Submitted` (tanpa perlu membangun UI admin).

---

## 4. Model Data & Entitas Utama (10 Entitas)
Gunakan penamaan bahasa Inggris berikut untuk konsistensi skema database dan model kode:
1. `users`: `id`, `email`, `password`, `age`, `created_at`
2. `profiles`: `id`, `user_id` (FK), `full_name`, `photo_url`, `bio`
3. `skills`: `id`, `skill_name`, `category`
4. `user_skills` (Pivot): `user_id` (FK), `skill_id` (FK), `role_type` (`mentor`/`mentee`)
5. `schedules`: `id`, `user_id` (FK), `date`, `start_time`, `end_time`, `is_available`
6. `bookings`: `id`, `mentee_id` (FK), `mentor_id` (FK), `schedule_id` (FK), `reward_type` (`money`/`service`/`skill_swap`), `reward_detail`, `status` (`Pending`/`Active`/`Rejected`/`Cancelled`)
7. `sessions`: `id`, `booking_id` (FK), `meeting_link`, `status` (`Ongoing`/`Completed`)
8. `invoices`: `id`, `session_id` (FK), `issued_date`, `total_amount`, `exchange_note`
9. `reviews`: `id`, `session_id` (FK), `rating` (1–5), `comment`, `created_at`
10. `notifications`: `id`, `user_id` (FK), `message`, `sent_at`, `is_read`
11. `reports`: `id`, `reporter_id` (FK), `category`, `description`, `status` (`Submitted`)
12. `admin` : `id_admin`, `id_pengguna (FK)`