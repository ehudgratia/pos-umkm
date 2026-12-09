# DESIGN.md

Status: draft tanpa arahan desain dari pemilik. Semua keputusan di bawah dibuat oleh pengembang
dan bisa diganti. Bila Anda punya logo, palet, atau contoh tampilan, berikan dan dokumen ini diperbarui.

Reading this as: aplikasi kasir dan stok untuk pemilik warung dan toko kecil di Indonesia,
dipakai di HP dan laptop, bergaya nota cetak yang hangat, dial ENERGY 1 / RHYTHM 1 / MOTION 1.

Dial: ENERGY 1 / RHYTHM 1 / MOTION 1

## Alasan satu baris per keputusan

- Warna kertas hangat + tinta + satu aksen terracotta: terasa seperti nota cetak, bukan SaaS biru-ungu.
- Aksen hanya untuk aksi utama dan total yang harus dibayar: satu titik fokus per layar.
- Judul berserif sistem: kop nota cetak memberi karakter tanpa mengunduh font.
- Teks isi font sistem: nol unduhan font, cepat di HP kelas bawah dan sinyal lemah.
- Angka tabular dan rata kanan: harga dan total harus sejajar dan mudah dibandingkan.
- Garis putus-putus (perforasi) pemisah bagian: motif identitas, mengingatkan sobekan nota.
- Titik-titik penuntun antara nama varian dan harga: gaya daftar harga warung, memandu mata ke angka.
- Radius 4 sampai 6 px konsisten, tanpa kapsul: tampak tegas dan seragam di semua kontrol.
- Bayangan hanya pada dialog: penanda bahwa dialog melayang di atas halaman.
- Tanpa ikon dekoratif: tombol berlabel teks lebih jelas bagi pengguna baru, tidak butuh tebak makna ikon.
- Tema terang dan gelap dengan tombol: tidak ada alasan merek untuk tema tetap, dan kasir dipakai di ruang terang maupun gelap.
- Gerak minimal: hanya transisi warna dan kerangka pemuatan, berhenti saat prefers-reduced-motion.
- Drawer menu di mobile dan bilah keranjang di bawah: jempol menjangkau aksi utama tanpa menggulir jauh.
- Kartu produk seragam: isinya daftar varian yang strukturnya memang sama, keseragaman itu disengaja (RHYTHM 1).
- Logo: penanda sementara berupa teks "POS UMKM", ganti bila logo asli tersedia.
