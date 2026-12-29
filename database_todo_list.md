# Todo List: Database Nusantara Connect

**Database:** `nusantara_connect` (MongoDB)  
**Target Connection:** `mongodb://127.0.0.1:27017/nusantara_connect?replicaSet=rs0`

---

## 0. Persiapan Environment (Prasyarat)
- [x] Instalasi dan konfigurasi MongoDB Community Server lokal serta MongoDB Compass.
- [x] Konfigurasi MongoDB lokal sebagai **Replica Set (`rs0`)** agar mendukung transaksi multi-document (ACID).
- [x] Verifikasi koneksi database dengan connection string `replicaSet=rs0`.

---

## 1. Merancang 5 Collection
Memastikan desain dokumen menerapkan strategi *embedding* dan *referencing* sesuai PRD.

- [x] **Collection `users`**
  - Field: `_id`, `username`, `email`, `password`, `createdAt`, `updatedAt`.
  - *Embedded*: `profile` (nama lengkap, bio, foto profil) dan `stats` (followers, following, posts).
- [x] **Collection `posts`**
  - Field: `_id`, `userId` (*ref*), `content`, `hashtags`, `createdAt`, `updatedAt`.
  - *Embedded*: `media`, `location` (GeoJSON Point: `{ type: "Point", coordinates: [longitude, latitude] }`), `stats` (likes, comments, shares), dan `recentComments` (maks. 3 komentar terbaru).
- [x] **Collection `comments`**
  - Field: `_id`, `postId` (*ref*), `userId` (*ref*), `username`, `text`, `createdAt`, `updatedAt`.
- [x] **Collection `follows`**
  - Field: `_id`, `followerId` (*ref*), `followingId` (*ref*), `createdAt`.
- [x] **Collection `notifications`**
  - Field: `_id`, `recipientId` (*ref*), `senderId` (*ref*), `type`, `message`, `reference`, `isRead`, `createdAt`, `expiresAt`.

---

## 2. Membuat Schema dan Index
Simpan implementasi pada folder `database/schemas/` dan `database/indexes/`.

### Schema (Mongoose / JSON Schema)
- [x] Buat schema `users` dengan validasi tipe data dan nilai default `stats = 0`.
- [x] Buat schema `posts` dengan validasi format GeoJSON Point dan batasan `recentComments` maks. 3 item.
- [x] Buat schema `comments` dengan referensi `ObjectId` ke `posts` dan `users`.
- [x] Buat schema `follows` dengan validasi tidak boleh mengikuti diri sendiri.
- [x] Buat schema `notifications` dengan perhitungan default `expiresAt` (30 hari setelah `createdAt`).

### Index
- [x] **`users`**: `{ username: 1 }` (*unique*) dan `{ email: 1 }` (*unique*).
- [x] **`posts`**:
  - `{ userId: 1, createdAt: -1 }` (Home Feed).
  - `{ createdAt: -1 }` (Pengurutan postingan).
  - `{ hashtags: 1, createdAt: -1 }` (Trending hashtags).
  - `{ location: "2dsphere" }` (Query geografis).
  - Text Index pada `content` dan `hashtags` (Search Posts).
- [x] **`comments`**: `{ postId: 1, createdAt: -1 }`.
- [x] **`follows`**:
  - `{ followerId: 1, followingId: 1 }` (*unique* untuk cegah duplikasi).
  - `{ followingId: 1, followerId: 1 }` (Mencari daftar followers).
- [x] **`notifications`**:
  - `{ recipientId: 1, createdAt: -1 }`.
  - `{ expiresAt: 1 }` dengan **TTL Index** (`expireAfterSeconds: 0`).

---

## 3. Membuat Dummy Data
Simpan script pada folder `database/seed/` dan pastikan dapat dijalankan ulang dengan relasi `ObjectId` yang valid (total minimal **420 dokumen**).

- [x] Seed **`users`**: minimal **20 dokumen** (password sudah di-hash dengan bcrypt).
- [x] Seed **`posts`**: minimal **50 dokumen** (sertakan koordinat GeoJSON valid, hashtag beragam, serta beberapa data mengandung `#spam` dan `#judol` untuk pengujian bulk delete).
- [x] Seed **`comments`**: minimal **150 dokumen** (sinkronkan 3 komentar terbaru ke `posts.recentComments` dan perbarui `posts.stats.comments`).
- [x] Seed **`follows`**: minimal **100 dokumen** (tanpa duplikat, tanpa *self-follow*, dan sinkronkan `users.stats`).
- [x] Seed **`notifications`**: minimal **100 dokumen** (dengan field `expiresAt` 30 hari ke depan).
- [x] Verifikasi konsistensi seluruh relasi dan jumlah minimum data di MongoDB Compass.

---

## 4. Membuat Aggregation Pipeline (& Script Lanjutan)
Simpan script pipeline pada folder `database/aggregations/` dan script operasi khusus pada `database/scripts/`.

- [x] **Pipeline 1: Trending Hashtags**
  - Ambil 5 hashtag terpopuler dalam 24 jam terakhir (`$match` -> `$unwind` -> `$group` -> `$sort` -> `$limit`).
- [x] **Pipeline 2: Home Feed**
  - Ambil maksimal 10 postingan terbaru dari daftar pengguna yang diikuti, diurutkan berdasarkan `createdAt` terbaru.
- [x] **Pipeline 3: Top Creators**
  - Hitung 5 kreator teratas dengan rumus `score = (likes × 1) + (comments × 2) + (shares × 3)`, lalu `$lookup` ke `users`, `$sort`, dan `$limit`.
- [x] **Pipeline 4: Search Posts**
  - Pencarian postingan berdasarkan kata kunci menggunakan `$match` (`$text`) dan pengurutan hasil.
- [x] **Script Transaksi ACID Follow**
  - Implementasi session & transaction (insert `follows`, update `following` & `followers`, insert `notifications`).
- [x] **Script Bulk Delete Spam**
  - Penghapusan massal postingan dan komentar yang mengandung `#spam` atau `#judol`.

---

## 5. Melakukan `explain("executionStats")` (Benchmark)
Pengujian dilakukan pada query **Home Feed** untuk membandingkan performa sebelum dan sesudah penerapan *compound index*.

- [x] Siapkan dataset pengujian yang lebih besar (opsional tapi disarankan di PRD agar perbedaan waktu eksekusi terlihat jelas).
- [x] **Pengujian Sebelum Index:**
  - Pastikan compound index terkait belum aktif/dihapus sementara.
  - Jalankan query Home Feed dengan `.explain("executionStats")`.
  - Catat hasil aktual: `executionTimeMillis`, `totalDocsExamined`, `totalKeysExamined`, `nReturned`, dan `winningPlan`.
- [x] **Pengujian Sesudah Index:**
  - Terapkan kembali compound index (`{ userId: 1, createdAt: -1 }`).
  - Jalankan query Home Feed yang sama dengan `.explain("executionStats")`.
  - Catat hasil aktual untuk kelima parameter yang sama.
- [ ] **Dokumentasi & Backup:**
  - Bandingkan hasil *before-after* dan susun ke dalam laporan `docs/Benchmark-Report.pdf`. (sudah tersedia sebagai `docs/Benchmark-Report.md`, perlu di-export ke PDF)
  - Dokumentasikan rancangan skema ke dalam `docs/Database-Design.pdf`.
  - Buat **MongoDB dump** dan simpan di folder `backup/`.
