# Product Requirements Document (PRD)
# Nusantara Connect

**Versi:** 1.0  
**Status:** Draft  
**Jenis Proyek:** Fullstack Web Application  
**Kategori:** Social Media Platform  
**Database:** MongoDB  
**Nama Database:** `nusantara_connect`

---

## 1. Project Overview

### 1.1 Deskripsi Produk

Nusantara Connect adalah aplikasi media sosial berbasis web yang memungkinkan pengguna untuk berbagi informasi, pengalaman, foto, dan aktivitas melalui postingan.

Aplikasi ini menggabungkan konsep microblogging seperti X (Twitter) dengan fitur berbagi foto seperti Instagram.

Pengguna dapat membuat akun, mengunggah postingan, mengikuti pengguna lain, memberikan komentar, serta melihat feed dari akun yang diikuti.

Aplikasi dikembangkan sebagai proyek implementasi konsep NoSQL Database menggunakan MongoDB, dengan fokus pada desain dokumen, embedding dan referencing, transaksi ACID, aggregation pipeline, indexing, serta pengujian performa database.

### 1.2 Latar Belakang

Media sosial membutuhkan database yang mampu menangani data dengan struktur fleksibel dan relasi antardata yang beragam.

MongoDB dipilih karena menggunakan model document-oriented yang memungkinkan pengelolaan data seperti profil pengguna, postingan, komentar, lokasi, dan notifikasi secara fleksibel.

Proyek ini juga menjadi implementasi praktik pengelolaan database NoSQL, terutama dalam menentukan kapan data perlu di-embed dan kapan perlu di-reference.

### 1.3 Tujuan Proyek

1. Membangun aplikasi media sosial berbasis web.
2. Mengimplementasikan database NoSQL menggunakan MongoDB.
3. Menerapkan desain database dengan embedding dan referencing.
4. Mengimplementasikan transaksi ACID untuk proses follow.
5. Mengimplementasikan aggregation pipeline untuk kebutuhan analisis dan pengambilan data.
6. Mengoptimalkan performa query menggunakan indexing.
7. Melakukan benchmark sebelum dan sesudah penerapan index.

---

## 2. Target Users

### 2.1 Pengguna Umum

Pengguna yang ingin membagikan aktivitas, pengalaman, foto, dan informasi melalui media sosial.

### 2.2 Content Creator

Pengguna yang aktif membuat konten dan ingin mendapatkan pengikut serta interaksi dari pengguna lain.

### 2.3 Pengunjung Profil

Pengguna yang ingin melihat profil, postingan, jumlah pengikut, dan aktivitas pengguna lain.

---

## 3. Product Scope

### 3.1 Fitur Utama

| No. | Fitur | Deskripsi |
|---|---|---|
| 1 | Authentication | Registrasi, login, dan logout |
| 2 | User Profile | Melihat dan mengubah profil pengguna |
| 3 | Create Post | Membuat postingan teks dan media |
| 4 | Home Feed | Melihat postingan terbaru dari akun yang diikuti |
| 5 | Comment | Memberikan komentar pada postingan |
| 6 | Follow | Mengikuti dan berhenti mengikuti pengguna |
| 7 | Notification | Menerima notifikasi aktivitas |
| 8 | Trending Hashtags | Menampilkan lima hashtag terpopuler |
| 9 | Search Posts | Mencari postingan berdasarkan kata kunci |
| 10 | Creator Ranking | Menampilkan lima kreator dengan interaksi tertinggi |

### 3.2 Di Luar Ruang Lingkup

Fitur berikut tidak menjadi prioritas pada versi pertama:

- Direct message atau pesan pribadi.
- Live streaming.
- Video call.
- Monetisasi kreator.
- Sistem iklan.
- Sistem rekomendasi berbasis machine learning.
- Aplikasi mobile native.

---

## 4. Functional Requirements

### FR-01: Authentication

Sistem harus menyediakan:

- Registrasi akun menggunakan username, email, dan password.
- Login menggunakan kredensial pengguna.
- Password disimpan dalam bentuk hash.
- Autentikasi menggunakan JSON Web Token (JWT).
- Logout dengan menghapus token pada sisi client.

**Acceptance Criteria:**
- Username dan email tidak boleh duplikat.
- Password tidak boleh disimpan dalam bentuk plaintext.
- Pengguna yang belum login tidak dapat melakukan operasi yang membutuhkan autentikasi.

### FR-02: User Profile

Sistem harus menyediakan profil pengguna yang berisi:

- Username.
- Email.
- Nama lengkap.
- Bio.
- Foto profil.
- Jumlah followers.
- Jumlah following.
- Jumlah postingan.

Pengguna dapat memperbarui informasi profil miliknya.

**Acceptance Criteria:**
- Pengguna dapat melihat profil sendiri dan pengguna lain.
- Pengguna hanya dapat mengubah profil miliknya sendiri.
- Statistik followers dan following diperbarui ketika aktivitas follow terjadi.

### FR-03: Create Post

Pengguna dapat membuat postingan yang berisi:

- Teks atau caption.
- Media berupa gambar.
- Hashtag.
- Informasi lokasi geografis.
- Waktu pembuatan.

Lokasi disimpan menggunakan format GeoJSON Point dengan urutan koordinat longitude dan latitude.

**Acceptance Criteria:**
- Postingan memiliki referensi ke pembuatnya.
- Hashtag dapat diekstrak dari konten.
- Informasi lokasi dapat disimpan dan digunakan untuk query geografis.
- Statistik interaksi postingan dimulai dari nilai nol.

### FR-04: Home Feed

Sistem menampilkan maksimal 10 postingan terbaru dari pengguna yang diikuti oleh pengguna yang sedang login.

**Acceptance Criteria:**
- Feed hanya menampilkan postingan dari akun yang diikuti.
- Postingan diurutkan berdasarkan waktu terbaru.
- Sistem membatasi hasil maksimal 10 postingan.
- Query menggunakan aggregation pipeline atau pendekatan query MongoDB yang setara.

### FR-05: Comment

Pengguna dapat memberikan komentar pada postingan.

Setiap komentar disimpan pada collection `comments`, sedangkan tiga komentar terbaru juga disimpan secara embedded di dalam dokumen postingan.

**Acceptance Criteria:**
- Komentar disimpan pada collection `comments`.
- Setiap komentar memiliki referensi `postId` dan `userId`.
- Array `recentComments` pada postingan hanya menyimpan maksimal tiga komentar terbaru.
- Statistik jumlah komentar pada postingan diperbarui.
- Komentar lama tetap tersedia pada collection `comments`.

### FR-06: Follow

Pengguna dapat mengikuti dan berhenti mengikuti pengguna lain.

Proses follow wajib menggunakan transaksi ACID.

Dalam satu transaksi, sistem harus:

1. Menambahkan dokumen follow ke collection `follows`.
2. Menambah jumlah following pengguna yang mengikuti.
3. Menambah jumlah followers pengguna yang diikuti.
4. Membuat notifikasi pada collection `notifications`.

**Acceptance Criteria:**
- Seluruh operasi berhasil atau seluruh operasi dibatalkan.
- Tidak boleh terdapat relasi follow duplikat.
- Pengguna tidak dapat mengikuti dirinya sendiri.
- Transaksi menggunakan MongoDB session dan transaction.
- Sistem menggunakan MongoDB Replica Set untuk mendukung transaksi multi-document.

### FR-07: Notification

Sistem memberikan notifikasi ketika pengguna mendapatkan pengikut baru.

Data notifikasi mencakup:

- Penerima notifikasi.
- Pengirim notifikasi.
- Jenis notifikasi.
- Pesan.
- Referensi aktivitas.
- Status telah dibaca atau belum.
- Waktu pembuatan.
- Waktu kedaluwarsa.

Notifikasi harus dihapus otomatis setelah 30 hari menggunakan TTL Index MongoDB.

### FR-08: Trending Hashtags

Sistem menampilkan lima hashtag paling populer berdasarkan postingan dalam 24 jam terakhir.

**Acceptance Criteria:**
- Data dibatasi pada postingan dalam 24 jam terakhir.
- Hashtag dihitung berdasarkan frekuensi kemunculan.
- Hasil diurutkan dari jumlah tertinggi.
- Maksimal lima hashtag ditampilkan.

### FR-09: Creator Ranking

Sistem menampilkan lima kreator dengan nilai interaksi tertinggi.

Perhitungan menggunakan weighted interaction:

`score = (likes × 1) + (comments × 2) + (shares × 3)`

**Acceptance Criteria:**
- Statistik interaksi dihitung dari postingan setiap kreator.
- Kreator diurutkan berdasarkan weighted score tertinggi.
- Maksimal lima kreator ditampilkan.

### FR-10: Search Posts

Pengguna dapat mencari postingan berdasarkan kata kunci pada konten dan hashtag.

**Acceptance Criteria:**
- Sistem menerima kata kunci pencarian.
- Hasil menampilkan postingan yang relevan.
- Hasil dapat diurutkan berdasarkan waktu terbaru.
- Pencarian memanfaatkan Text Index MongoDB atau mekanisme pencarian yang sesuai.

### FR-11: Bulk Delete Spam

Sistem menyediakan proses penghapusan postingan dan komentar yang mengandung hashtag atau kata kunci terlarang seperti `#spam` dan `#judol`.

**Acceptance Criteria:**
- Postingan yang memenuhi kriteria dihapus dari collection `posts`.
- Komentar yang memenuhi kriteria dihapus dari collection `comments`.
- Operasi penghapusan dilakukan secara konsisten.
- Statistik terkait diperbarui jika diperlukan.
- Proses dapat dijalankan secara massal menggunakan operasi MongoDB.

---

## 5. Database Requirements

### 5.1 Database Information

| Atribut | Nilai |
|---|---|
| Database Name | `nusantara_connect` |
| DBMS | MongoDB |
| Database Type | NoSQL Document Database |
| Architecture | Document-oriented |
| Main Collections | 5 |

### 5.2 Collection Design

Database wajib memiliki tepat lima collection utama.

#### A. users

Menyimpan informasi akun dan profil pengguna.

Field utama:

- `_id`
- `username`
- `email`
- `password`
- `profile`
- `stats`
- `createdAt`
- `updatedAt`

Objek `profile` menyimpan nama lengkap, bio, dan foto profil.

Objek `stats` menyimpan jumlah followers, following, dan postingan.

#### B. posts

Menyimpan postingan yang dibuat pengguna.

Field utama:

- `_id`
- `userId`
- `content`
- `media`
- `hashtags`
- `location`
- `stats`
- `recentComments`
- `createdAt`
- `updatedAt`

Lokasi menggunakan GeoJSON Point:

`{ type: "Point", coordinates: [longitude, latitude] }`

Array `recentComments` menyimpan maksimal tiga komentar terbaru.

#### C. comments

Menyimpan seluruh komentar secara terpisah.

Field utama:

- `_id`
- `postId`
- `userId`
- `username`
- `text`
- `createdAt`
- `updatedAt`

#### D. follows

Menyimpan hubungan antar pengguna.

Field utama:

- `_id`
- `followerId`
- `followingId`
- `createdAt`

Kombinasi `followerId` dan `followingId` harus memiliki unique compound index.

#### E. notifications

Menyimpan notifikasi aktivitas pengguna.

Field utama:

- `_id`
- `recipientId`
- `senderId`
- `type`
- `message`
- `reference`
- `isRead`
- `createdAt`
- `expiresAt`

Notifikasi memiliki TTL Index dengan `expireAfterSeconds: 0` berdasarkan field `expiresAt`.

### 5.3 Embedding vs Referencing

| Data | Strategi | Alasan |
|---|---|---|
| Profile dalam users | Embedding | Sering dibaca bersama data pengguna |
| Stats dalam users | Embedding | Memudahkan akses statistik |
| Media dalam posts | Embedding | Data media merupakan bagian dari postingan |
| Location dalam posts | Embedding | Lokasi melekat pada postingan |
| Recent comments dalam posts | Embedding | Mempercepat tampilan komentar terbaru |
| Seluruh comments | Referencing | Jumlah komentar dapat terus bertambah |
| Users pada posts | Referencing | Menghindari duplikasi informasi pengguna |
| Relasi follow | Referencing | Hubungan antar pengguna bersifat many-to-many |
| Notifications | Referencing | Data notifikasi memiliki siklus hidup tersendiri |

### 5.4 Minimum Dummy Data

| Collection | Minimum Dokumen |
|---|---:|
| users | 20 |
| posts | 50 |
| comments | 150 |
| follows | 100 |
| notifications | 100 |

Total minimum: **420 dokumen**.

Data dummy harus dibuat secara konsisten dan memiliki relasi antar dokumen yang valid.

---

## 6. Indexing Requirements

Index yang direncanakan:

| Collection | Index | Tujuan |
|---|---|---|
| users | `{ username: 1 }` unique | Pencarian username |
| users | `{ email: 1 }` unique | Pencarian email |
| posts | `{ userId: 1, createdAt: -1 }` | Feed pengguna |
| posts | `{ createdAt: -1 }` | Pengurutan postingan |
| posts | `{ hashtags: 1, createdAt: -1 }` | Trending hashtag |
| posts | `{ "location": "2dsphere" }` pada field GeoJSON yang sesuai | Query geografis |
| comments | `{ postId: 1, createdAt: -1 }` | Mengambil komentar terbaru |
| follows | `{ followerId: 1, followingId: 1 }` unique | Mencegah duplikasi follow |
| follows | `{ followingId: 1, followerId: 1 }` | Mencari followers |
| notifications | `{ recipientId: 1, createdAt: -1 }` | Mengambil notifikasi pengguna |
| notifications | `{ expiresAt: 1 }` TTL | Menghapus notifikasi kedaluwarsa |

Catatan: Implementasi index harus disesuaikan dengan nama field aktual pada schema.

---

## 7. Aggregation Pipeline Requirements

Sistem harus mengimplementasikan minimal empat aggregation pipeline.

### Pipeline 1: Trending Hashtags

Tujuan: Mengambil lima hashtag terpopuler dalam 24 jam terakhir.

Tahapan:
1. `$match` berdasarkan tanggal.
2. `$unwind` array hashtags.
3. `$group` berdasarkan hashtag.
4. `$sort` berdasarkan jumlah kemunculan.
5. `$limit` sebanyak lima.

### Pipeline 2: Home Feed

Tujuan: Mengambil 10 postingan terbaru dari pengguna yang diikuti.

Tahapan:
1. Mendapatkan daftar pengguna yang diikuti.
2. Menghubungkan data postingan.
3. Mengurutkan berdasarkan `createdAt`.
4. Mengambil maksimal 10 dokumen.

### Pipeline 3: Top Creators

Tujuan: Mengambil lima kreator dengan weighted interaction tertinggi.

Tahapan:
1. `$group` berdasarkan `userId`.
2. Menghitung total likes, comments, dan shares.
3. Menghitung weighted score.
4. `$lookup` ke collection users.
5. `$sort` berdasarkan score.
6. `$limit` sebanyak lima.

### Pipeline 4: Search Posts

Tujuan: Mencari postingan berdasarkan kata kunci.

Tahapan:
1. `$match` menggunakan `$text` atau mekanisme pencarian yang sesuai.
2. Mengurutkan hasil.
3. Mengembalikan dokumen postingan yang relevan.

---

## 8. Performance Benchmark Requirements

Pengujian dilakukan untuk membandingkan performa query Home Feed sebelum dan sesudah penerapan index.

### 8.1 Metode Pengujian

1. Menjalankan query Home Feed tanpa index yang diuji.
2. Mencatat hasil `explain("executionStats")`.
3. Membuat compound index yang sesuai.
4. Menjalankan query yang sama.
5. Mencatat hasil pengujian setelah index diterapkan.
6. Membandingkan hasil.

### 8.2 Parameter Pengukuran

- `executionTimeMillis`
- `totalDocsExamined`
- `totalKeysExamined`
- `nReturned`
- `winningPlan`

### 8.3 Hasil yang Diharapkan

Index diharapkan dapat mengurangi jumlah dokumen yang diperiksa dan meningkatkan efisiensi query.

Angka hasil benchmark harus berasal dari pengujian aktual, bukan perkiraan.

Dataset pengujian sebaiknya diperbesar agar perbedaan performa lebih terlihat.

---

## 9. Technical Requirements

### 9.1 Technology Stack

| Komponen | Teknologi |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT |
| Password Hashing | bcrypt |
| HTTP Client | Axios |
| Routing | React Router |
| Media Storage | Local Storage atau Cloudinary |

### 9.2 System Architecture

Arsitektur aplikasi menggunakan pola client-server.

Alur komunikasi:

1. Pengguna mengakses frontend React.
2. Frontend mengirim request ke backend Express.
3. Backend memvalidasi request dan autentikasi.
4. Backend mengakses MongoDB melalui Mongoose.
5. MongoDB mengembalikan hasil query.
6. Backend mengirim response kepada frontend.
7. Frontend menampilkan data kepada pengguna.

### 9.3 Database Environment

Pengembangan lokal menggunakan MongoDB Community Server dan MongoDB Compass.

MongoDB lokal harus dikonfigurasi sebagai Replica Set bernama `rs0` untuk mendukung transaksi multi-document.

Target connection string:

`mongodb://127.0.0.1:27017/nusantara_connect?replicaSet=rs0`

---

## 10. Non-Functional Requirements

### NFR-01: Security

- Password harus di-hash menggunakan bcrypt.
- Endpoint privat harus dilindungi JWT.
- Validasi input diterapkan pada backend.
- Pengguna hanya dapat mengubah dan menghapus data miliknya sesuai hak akses.
- Secret dan kredensial tidak boleh ditulis langsung dalam source code yang dipublikasikan.

### NFR-02: Performance

- Home Feed dibatasi maksimal 10 postingan.
- Query penting menggunakan index yang relevan.
- Aggregation pipeline harus efisien.
- Benchmark performa harus terdokumentasi.

### NFR-03: Data Integrity

- Relasi dokumen harus menggunakan ObjectId yang valid.
- Follow tidak boleh duplikat.
- Operasi follow harus konsisten menggunakan transaksi.
- Array recentComments harus dibatasi maksimal tiga item.

### NFR-04: Usability

- Antarmuka responsif.
- Navigasi mudah dipahami.
- Status loading dan error ditampilkan.
- Form memiliki validasi input.

### NFR-05: Maintainability

- Frontend dan backend dipisahkan.
- Kode dikelompokkan berdasarkan fitur.
- Schema dan konfigurasi database terdokumentasi.
- Script seed dan pengujian dapat dijalankan kembali.

---

## 11. UI/UX Requirements

### 11.1 Design Direction

Konsep desain: modern, minimalis, dan ramah pengguna.

Palet visual yang direncanakan:
- Off-white sebagai latar utama.
- Dark green sebagai warna identitas.
- Abu-abu untuk elemen pendukung.
- Putih untuk card dan panel.

### 11.2 Main Pages

1. Login Page
2. Register Page
3. Home Feed Page
4. Explore Page
5. Profile Page
6. Post Detail Page
7. Notifications Page

### 11.3 Navigation

Navigasi utama menyediakan:
- Home
- Explore
- Create Post
- Notifications
- Profile

---

## 12. API Requirements

Endpoint awal yang direncanakan:

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/register` | Registrasi |
| POST | `/api/auth/login` | Login |
| GET | `/api/users/:id` | Detail profil |
| PUT | `/api/users/:id` | Update profil |
| GET | `/api/posts` | Daftar postingan |
| POST | `/api/posts` | Membuat postingan |
| GET | `/api/posts/:id` | Detail postingan |
| DELETE | `/api/posts/:id` | Menghapus postingan |
| GET | `/api/posts/feed` | Home Feed |
| POST | `/api/posts/:id/comments` | Menambahkan komentar |
| GET | `/api/posts/:id/comments` | Mengambil komentar |
| POST | `/api/users/:id/follow` | Follow pengguna |
| DELETE | `/api/users/:id/follow` | Unfollow pengguna |
| GET | `/api/notifications` | Mengambil notifikasi |
| GET | `/api/explore/trending` | Trending hashtags |
| GET | `/api/explore/creators` | Top creators |
| GET | `/api/search` | Pencarian postingan |

---

## 13. Testing Requirements

Pengujian minimum mencakup:

### Functional Testing
- Registrasi dan login.
- Membuat postingan.
- Mengambil home feed.
- Menambahkan komentar.
- Memperbarui tiga komentar terbaru.
- Follow dan unfollow.
- Membuat notifikasi.
- Pencarian postingan.
- Trending hashtag.
- Top creators.
- Penghapusan konten spam.

### Database Testing
- Validasi lima collection utama.
- Validasi jumlah minimum dummy data.
- Validasi embedding dan referencing.
- Validasi unique compound index.
- Validasi TTL index.
- Validasi GeoJSON.
- Validasi transaksi ACID.
- Validasi aggregation pipeline.

### Performance Testing
- Benchmark Home Feed sebelum index.
- Benchmark Home Feed setelah index.
- Dokumentasi execution statistics.

---

## 14. Project Deliverables

Hasil akhir proyek harus dikemas dalam satu file ZIP.

Struktur deliverable yang direncanakan:

```text
nusantara-connect/
│
├── frontend/
│   └── Source code React
│
├── backend/
│   └── Source code Express
│
├── database/
│   ├── schemas/
│   ├── seed/
│   ├── scripts/
│   ├── aggregations/
│   └── indexes/
│
├── backup/
│   └── MongoDB dump
│
├── docs/
│   ├── PRD.md
│   ├── Database-Design.pdf
│   ├── Benchmark-Report.pdf
│   └── API-Documentation.md
│
└── README.md
```

Isi akhir ZIP:
1. Source code frontend.
2. Source code backend.
3. Script pembuatan collection dan index.
4. Script dummy data.
5. Script aggregation pipeline.
6. Script transaksi ACID.
7. Script bulk delete.
8. Hasil benchmark.
9. MongoDB dump.
10. Laporan PDF.

---

## 15. Project Milestones

| Tahap | Aktivitas | Output |
|---|---|---|
| 1 | Setup environment | MongoDB, Node.js, dan project siap |
| 2 | Database design | Lima schema utama |
| 3 | Database implementation | Collection dan index |
| 4 | Dummy data | Minimal 420 dokumen |
| 5 | Backend development | REST API |
| 6 | Database advanced features | ACID, TTL, aggregation |
| 7 | Frontend development | Antarmuka aplikasi |
| 8 | Integration testing | Frontend dan backend terhubung |
| 9 | Performance benchmark | Laporan before-after index |
| 10 | Documentation | PDF dan README |
| 11 | Final packaging | ZIP dan MongoDB dump |

---

## 16. Definition of Done

Proyek dinyatakan selesai apabila:

- [ ] Aplikasi dapat dijalankan secara lokal.
- [ ] Frontend dan backend terintegrasi.
- [ ] Database menggunakan tepat lima collection utama.
- [ ] Dummy data memenuhi seluruh jumlah minimum.
- [ ] Embedding dan referencing diterapkan sesuai rancangan.
- [ ] Transaksi ACID follow berhasil diuji.
- [ ] Recent comments dibatasi maksimal tiga.
- [ ] TTL notification 30 hari diterapkan.
- [ ] Bulk delete spam dan judol berjalan.
- [ ] Empat aggregation pipeline berjalan.
- [ ] Index diterapkan dan diuji.
- [ ] Benchmark sebelum dan sesudah index tersedia.
- [ ] MongoDB dump berhasil dibuat.
- [ ] Laporan PDF dan dokumentasi tersedia.
- [ ] Seluruh deliverable dikemas dalam ZIP.

---

## 17. Risks and Mitigation

| Risiko | Mitigasi |
|---|---|
| MongoDB belum menggunakan Replica Set | Konfigurasi `rs0` pada MongoDB lokal |
| Transaksi gagal | Pastikan seluruh operasi memakai session yang sama |
| Data dummy tidak konsisten | Gunakan script seed dengan referensi ObjectId valid |
| Query lambat | Terapkan index dan evaluasi explain executionStats |
| Komentar embedded tidak sinkron | Gunakan operasi database yang konsisten |
| File media terlalu besar | Simpan file di storage dan referensinya di MongoDB |
| Waktu pengerjaan terbatas | Prioritaskan fitur wajib tugas database |

---

## 18. Final Product Vision

Nusantara Connect diharapkan menjadi aplikasi media sosial sederhana yang tidak hanya menyediakan fitur interaksi antar pengguna, tetapi juga menjadi demonstrasi implementasi database NoSQL secara menyeluruh.

Keberhasilan proyek tidak hanya diukur dari tampilan aplikasi, tetapi juga dari ketepatan desain database, konsistensi data, penggunaan transaksi, efisiensi aggregation pipeline, serta peningkatan performa melalui indexing.

**End of Document**