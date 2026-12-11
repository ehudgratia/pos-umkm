# POS UMKM Frontend

Antarmuka dashboard, kasir, produk, kategori, bisnis, riwayat pesanan, dan dukungan developer untuk backend `pos-umkm` (Go Fiber).
Dibangun dengan Next.js 15 (App Router), React 19, TypeScript strict, Tailwind CSS v4, Radix UI.

## Menjalankan

```bash
cp .env.example .env.local     # atur API_URL
npm ci
npm run dev                    # http://localhost:3000
```

Backend harus sudah jalan (default `http://localhost:8081/api`, lihat `docker-compose.yaml` dan `main.go` di backend).

Build produksi: `npm run build`, lalu `node .next/standalone/server.js`
(salin `public` dan `.next/static` ke dalam folder standalone bila disajikan sendiri).

## Environment

| Variabel | Fungsi |
| --- | --- |
| `API_URL` | Alamat dasar API backend, termasuk `/api`. Hanya dibaca di server. |
| `COOKIE_SECURE` | `true` bila disajikan lewat HTTPS agar cookie sesi bertanda Secure. |

## Cara kerja

- Semua panggilan ke backend terjadi di server (Server Component dan Server Action). Token JWT disimpan
  di cookie `authToken` (httpOnly), tidak pernah terbaca oleh JavaScript browser.
- `middleware.ts` mengunci semua rute kecuali `/login` dan `/register`, serta membersihkan token kedaluwarsa.
  Bila backend menolak token (401), pengguna dialihkan ke `/login?expired=1`.
- Bisnis aktif disimpan di cookie `activeBusiness`. Kasir, produk, kategori, dan pesanan bekerja pada bisnis itu.
- Pemilikan data diperiksa backend lewat JWT. Frontend tidak pernah mengirim `user_id`.

## Peta endpoint

| Halaman | Endpoint |
| --- | --- |
| `/login`, `/register` | `POST /user/public/login`, `POST /user/public/register` |
| `/dashboard` | `GET /user/auth/dashboard` (filter `business_id`, `category_id`, `product_id`) |
| `/akun` | `GET/PUT /user/auth/me` |
| `/bisnis` | `GET/POST /user/auth/business`, `PUT/DELETE /user/auth/business/:id` |
| `/kategori` | `GET/POST /user/auth/category`, `PUT/DELETE /user/auth/category/:id` |
| `/produk` | `GET/POST /user/auth/product`, `GET/PUT/DELETE /user/auth/product/:id` |
| `/kasir` | `GET /user/auth/product`, `POST /user/auth/order` |
| `/pesanan` | `GET /user/auth/order`, `GET /user/auth/order/:id`, `POST /user/auth/order/:id/cancel` |

## Catatan perilaku backend yang sudah ditangani

- Nomor telepon kosong dikirim `null`, bukan string kosong (kolom `phone` unik).
- Edit produk mengirim `prev_qty` untuk varian lama. Bila stok bergeser (mis. ada penjualan), backend membalas 409
  dan pesannya ditampilkan agar pengguna memuat ulang.
- Varian yang dihapus dari formulir edit ikut terhapus di backend.
- Harga dan total dari backend berupa string desimal. Tampilan memakai format Rupiah `id-ID`, zona waktu `Asia/Jakarta`.
- Backend membatasi `limit` maksimum 100. Kasir menampilkan 100 produk pertama dan memberi tahu bila ada lebih.
- Dashboard menampilkan ringkasan dan grafik penjualan, dengan filter bisnis aktif, kategori, dan produk.

## Struktur

```
app/(auth)        login dan register
app/(root)        kasir, pesanan, produk, kategori, bisnis, akun (butuh login)
components/ui     komponen dasar (button, form, dialog, tabel, state)
components/shell  rangka aplikasi, menu, tema
lib/*Action       query (server-only) dan Server Action per domain
lib/fetchUtils.ts pembungkus fetch ke backend
types             tipe respons backend
DESIGN.md         arahan desain dan alasan tiap keputusan
```
