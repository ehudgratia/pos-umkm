# POS UMKM

Aplikasi point of sale untuk usaha kecil dan menengah. Repository ini berisi REST API Go dan web frontend Next.js.

Tidak ingin repot melakukan setup lokal? Coba aplikasi versi online di [pos-umkm-egman.vercel.app](https://pos-umkm-egman.vercel.app/).

## Fitur

- **Akun dan autentikasi** — registrasi, login, ubah profil, password disimpan dalam bentuk hash, dan sesi API memakai JWT.
- **Banyak bisnis** — buat dan kelola beberapa bisnis, lalu pilih bisnis aktif untuk bekerja.
- **Kategori** — tambah, ubah, lihat, dan hapus kategori per bisnis.
- **Produk dan stok** — kelola produk, kategori, gambar melalui URL, status aktif, varian, harga, dan jumlah stok.
- **Kasir** — cari produk dan filter menurut kategori; buat pesanan dengan harga yang divalidasi dari data server.
- **Stok atomik** — stok dikurangi saat pesanan dibuat. Pesanan yang melebihi stok ditolak; pembatalan pesanan mengembalikan stok.
- **Pesanan** — lihat daftar dan detail pesanan, serta batalkan pesanan yang masih berstatus selesai.
- **Dashboard** — ringkasan produk terjual, total penjualan, pesanan, rata-rata harian, dan grafik penjualan per hari. Data dapat difilter menurut bisnis aktif, kategori, dan produk.
- **Dukung Developer** — dukungan sukarela melalui OVO, ShopeePay, atau GoPay dengan tombol salin nomor tujuan.
- **Tema** — antarmuka mendukung Light Mode dan Dark Mode.

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Backend | Go 1.26.1, Fiber v3, GORM |
| Database | PostgreSQL 15 |
| Migrasi database | Atlas, skema didefinisikan melalui model GORM |
| Frontend | Next.js 15 App Router, React 19, TypeScript |
| Styling dan chart | Tailwind CSS v4, Recharts |

## Persyaratan

- Go **1.26.1** atau versi yang sesuai dengan `go.mod`
- Node.js 20 LTS atau lebih baru dan npm
- Docker dengan Docker Compose
- Atlas CLI untuk menerapkan migrasi

## Menjalankan secara lokal

Perintah berikut mengasumsikan PostgreSQL lokal menggunakan port `5435`, sesuai konfigurasi `docker-compose.yaml`.

### 1. Clone repository dan siapkan environment backend

```bash
git clone https://github.com/ehudgratia/pos-umkm.git
cd pos-umkm
```

Salin template environment lalu ubah `JWT_SECRET` menjadi secret acak minimal 32 karakter. Jangan gunakan secret contoh untuk deployment.

PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

### 2. Jalankan PostgreSQL

```bash
docker compose up -d
```

Compose menyiapkan PostgreSQL 15 di `localhost:5435` dengan database dan kredensial pengembangan `pos-umkm`. Ubah kredensial ini sebelum digunakan di lingkungan bersama atau production.

### 3. Terapkan migrasi

Pasang Atlas CLI mengikuti [petunjuk instalasi resmi Atlas](https://atlasgo.io/getting-started#installation), lalu jalankan dari root repository:

```bash
atlas migrate apply --env gorm --url "postgres://pos-umkm:pos-umkm@localhost:5435/pos-umkm?sslmode=disable&search_path=public"
```

Migrasi yang sudah tersedia berada di `libs/database/migrations/`.

### 4. Jalankan backend

Backend membaca environment dari proses dan **tidak memuat file `.env` secara otomatis**. Setelah mengubah `.env`, muat nilainya ke shell sebelum menjalankan server.

macOS/Linux:

```bash
set -a
. ./.env
set +a
go run .
```

PowerShell:

```powershell
Get-Content .env | ForEach-Object {
  if ($_ -match '^\s*([^#=]+)=(.*)$') {
    $name = $matches[1].Trim()
    [Environment]::SetEnvironmentVariable($name, $matches[2], 'Process')
  }
}
go run .
```

API akan berjalan di `http://localhost:8081` dengan route dasar `http://localhost:8081/api`. Port dapat diubah dengan environment variable `PORT`.

### 5. Jalankan frontend

Buka terminal baru:

```bash
cd frontend
```

Salin template environment frontend:

PowerShell:

```powershell
Copy-Item .env.example .env.local
```

macOS/Linux:

```bash
cp .env.example .env.local
```

Pasang dependency dan jalankan Next.js:

```bash
npm ci
npm run dev
```

Buka `http://localhost:3000`. Frontend memanggil backend melalui `API_URL` pada `frontend/.env.local`; nilai default-nya adalah `http://localhost:8081/api`.

### 6. Mulai menggunakan aplikasi

1. Daftar melalui `/register`, lalu masuk melalui `/login`.
2. Buat bisnis pada halaman **Bisnis** dan pilih bisnis aktif.
3. Tambahkan kategori dan produk beserta varian, harga, dan stok.
4. Gunakan **Kasir** untuk membuat pesanan.
5. Pantau pesanan dan ringkasan penjualan melalui halaman **Pesanan** dan **Dashboard**.

## Environment variables

### Backend (`.env`)

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `POSTGRES_HOST` | Ya | Host PostgreSQL; `localhost` untuk Docker Compose lokal. |
| `POSTGRES_PORT` | Ya | Port PostgreSQL; default Compose `5435`. |
| `POSTGRES_USER` | Ya | Pengguna database. |
| `POSTGRES_PASSWORD` | Ya | Password database. |
| `POSTGRES_NAME` | Ya | Nama database. |
| `POSTGRES_SCHEMA` | Tidak | Schema PostgreSQL; default `public`. |
| `POSTGRES_SSLMODE` | Tidak | Mode SSL PostgreSQL; default `disable` untuk pengembangan lokal. |
| `JWT_SECRET` | Ya | Secret penandatangan JWT, minimal 32 karakter. Buat nilai acak dan rahasiakan. |
| `PORT` | Tidak | Port HTTP backend; default `8081`. |
| `CORS_ALLOWED_ORIGINS` | Tidak | Daftar origin frontend, dipisahkan koma. Atur secara eksplisit untuk deployment. |

### Frontend (`frontend/.env.local`)

| Variabel | Keterangan |
| --- | --- |
| `API_URL` | URL dasar backend termasuk prefix `/api`; default `http://localhost:8081/api`. Dibaca di server Next.js. |
| `COOKIE_SECURE` | Set `true` saat frontend disajikan melalui HTTPS agar cookie sesi memakai flag `Secure`; gunakan `false` untuk pengembangan HTTP lokal. |

## API

Semua endpoint berada di bawah prefix `/api`. Endpoint `/user/auth/*` membutuhkan JWT pada header `Authorization: Bearer <token>`. Response API menggunakan envelope `status`, `message`, `data`, dan `total` (untuk daftar berpaginasi).

| Fitur | Endpoint |
| --- | --- |
| Registrasi dan login | `POST /user/public/register`, `POST /user/public/login` |
| Dashboard | `GET /user/auth/dashboard` |
| Profil akun | `GET/PUT /user/auth/me` |
| Bisnis | `GET/POST /user/auth/business`, `GET/PUT/DELETE /user/auth/business/:id` |
| Kategori | `GET/POST /user/auth/category`, `GET/PUT/DELETE /user/auth/category/:id` |
| Produk | `GET/POST /user/auth/product`, `GET/PUT/DELETE /user/auth/product/:id` |
| Pesanan | `GET/POST /user/auth/order`, `GET /user/auth/order/:id`, `POST /user/auth/order/:id/cancel` |

Dashboard menerima query opsional `business_id`, `category_id`, dan `product_id`. ID bisnis, kategori, serta produk diperiksa agar sesuai dengan pemiliknya sebelum data dihitung. Endpoint daftar bisnis, kategori, produk, dan pesanan mendukung parameter filter sesuai domain; daftar juga memiliki pagination dengan batas maksimum 100 item per halaman.

## Pemeriksaan dan build

Backend:

```bash
go test ./...
go build ./...
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
```

Frontend dikonfigurasi menghasilkan output `standalone`. Petunjuk menjalankan artefak production ada di [`frontend/README.md`](frontend/README.md). Pastikan `API_URL` production menunjuk ke backend yang benar.

## Struktur repository

```text
controllers/                 Handler HTTP Fiber
libs/auth/                   Pembuatan dan validasi JWT
libs/database/               Koneksi PostgreSQL dan integrasi Atlas
libs/database/migrations/    File migrasi database
libs/general/                Response API, validasi, dan hashing password
middleware/                  Middleware autentikasi
models/                      Model GORM dan tipe request/response
repository/                  Query dan operasi database
routers/                     Registrasi route API
frontend/app/(auth)/         Halaman login dan registrasi
frontend/app/(root)/         Halaman aplikasi setelah login
frontend/components/         Komponen UI dan shell
frontend/lib/                Query API dan Server Actions
frontend/types/              Tipe data frontend
```

## Catatan keamanan untuk deployment

- Buat `JWT_SECRET` baru yang acak dan minimal 32 karakter. Jangan commit `.env`, `.env.local`, password database, atau secret deployment.
- Ganti kredensial PostgreSQL lokal sebelum deploy dan gunakan koneksi database yang aman.
- Batasi `CORS_ALLOWED_ORIGINS` ke origin frontend yang dipercaya.
- Simpan environment variables pada secret manager/platform deployment, bukan di repository.
- Token sesi frontend disimpan dalam cookie `httpOnly`; request terautentikasi ke backend dilakukan melalui server Next.js.
