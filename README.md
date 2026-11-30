# Aplikasi Pemesanan Kendaraan

Aplikasi web untuk memonitor dan memesan kendaraan perusahaan tambang nikel (1 kantor pusat, 1 kantor cabang, 6 tambang). Admin menginput pemesanan beserta kendaraan, driver, dan dua tingkat approver. Approver menyetujui atau menolak pemesanan lewat aplikasi. Tersedia dashboard grafik pemakaian kendaraan, laporan periodik dengan export Excel, monitoring konsumsi BBM, jadwal service, dan riwayat pemakaian per kendaraan, serta log aktivitas di setiap proses.

Dibuat untuk Technical Test Fullstack Developer Intern - Sekawan Media.


# Daftar Akun

Password semua akun: password

Admin:
- admin@nikel.test (John Doe, Admin Pool Pusat)
- admin.cabang@nikel.test (Jane Doe, Admin Pool Cabang)

Approver:
- spv.tambang@nikel.test (Richard Roe, Supervisor Tambang) - biasanya Level 1
- spv.pusat@nikel.test (Jane Roe, Supervisor Pusat) - biasanya Level 1
- manager.ops@nikel.test (John Smith, Manager Operasional) - biasanya Level 2
- kepala.pool@nikel.test (Mary Major, Kepala Pool) - biasanya Level 2

Approver Level 1 dan Level 2 dipilih bebas oleh admin per pemesanan, asal berbeda orang.


# Versi

- PHP 8.3.29
- Database: MySQL 8.0.46 (Docker image mysql:8.0)
- Framework: Laravel 12.74.0
- Frontend: React 19, Inertia.js 2, TypeScript 5, Tailwind CSS 4, shadcn/ui (starter kit resmi Laravel)
- Grafik: Recharts 2.15.4
- Export Excel: maatwebsite/excel 4.0.7
- Log aktivitas: spatie/laravel-activitylog 4.12.3
- Node.js 24.11.1, npm 11.6.2, Composer 2.9.2


# Instalasi

Prasyarat:
- PHP 8.3+ dengan ekstensi pdo_mysql, gd, zip, mbstring, fileinfo, openssl
- Composer 2
- Node.js 20+ dan npm
- Docker Desktop (untuk MySQL), atau MySQL 8.0 yang sudah terpasang

Langkah:

    git clone https://github.com/var11able/vehicle-booking-app.git
    cd vehicle-booking-app
    composer install
    npm install
    cp .env.example .env
    php artisan key:generate
    docker compose up -d
    php artisan migrate --seed
    npm run build
    php artisan serve

Buka http://localhost:8000 lalu login dengan salah satu akun di atas.

Catatan:
- docker compose up -d menjalankan MySQL di port 3306 dengan database vehicle_booking, user laravel, password secret (sudah sesuai .env.example). Tunggu sekitar 10-20 detik setelah container pertama kali dibuat sebelum menjalankan migrasi.
- Jika memakai MySQL lokal tanpa Docker, buat database vehicle_booking dan sesuaikan DB_* di .env.
- Untuk mode pengembangan, jalankan npm run dev di terminal terpisah sebagai ganti npm run build.
- Reset data dummy dengan php artisan migrate:fresh --seed.

Data dummy dari seeder (sengaja fiktif, lorem ipsum / Jane Doe):
- 2 region, 8 lokasi (1 kantor pusat, 1 kantor cabang, 6 tambang)
- 2 perusahaan rental, 15 kendaraan (angkutan orang/barang, milik perusahaan/sewa), 8 driver
- 100 pemesanan dalam 6 bulan terakhir sampai beberapa hari ke depan dengan status bervariasi
- Catatan BBM untuk sebagian besar pemesanan yang selesai, riwayat service, dan beberapa jadwal service mendatang (sebagian sudah terlambat)


# Panduan Penggunaan

Alur singkat: admin input pemesanan -> Approver Level 1 menyetujui -> Approver Level 2 menyetujui -> pemesanan disetujui -> setelah kendaraan kembali, admin menandai selesai dan mengisi KM serta BBM. Jika ditolak di level mana pun, pemesanan langsung berstatus ditolak.

Sebagai Admin:
1. Login dengan admin@nikel.test.
2. Dashboard: ringkasan pemesanan bulan ini, jumlah menunggu/disetujui/ditolak, kendaraan tersedia, grafik pemesanan per bulan, 10 kendaraan paling sering dipakai, komposisi jenis kendaraan, konsumsi BBM per bulan, dan jadwal service terdekat.
3. Pemesanan > Buat Pemesanan:
   - Isi nama dan bagian pegawai pemohon (pegawai tidak login, admin pool yang menginput).
   - Isi waktu mulai/selesai, lokasi asal, tujuan, dan keperluan.
   - Pilih kendaraan dan driver. Aplikasi menolak jika kendaraan atau driver sudah terpakai di jadwal yang bentrok.
   - Pilih Approver Level 1 (atasan pemohon) dan Approver Level 2 (pejabat di atasnya). Keduanya harus berbeda.
   - Simpan. Status menjadi Menunggu dan hanya Approver Level 1 yang bisa memproses lebih dulu.
4. Detail pemesanan: menampilkan riwayat persetujuan tiap level beserta catatan. Selama masih Menunggu, pemesanan bisa dibatalkan. Setelah Disetujui dan kendaraan kembali, isi KM awal, KM akhir, dan BBM yang dipakai (opsional) lalu Tandai Selesai. BBM yang diisi otomatis tercatat di riwayat BBM kendaraan.
5. Kendaraan dan Driver: tambah, ubah, hapus data. Kendaraan/driver yang sudah punya riwayat tidak bisa dihapus, ubah statusnya menjadi Perawatan/Nonaktif.
6. Detail kendaraan (klik nomor polisi di halaman Kendaraan):
   - Ringkasan: jumlah pemakaian, total jarak, total BBM dan biayanya, perkiraan konsumsi km/liter, biaya service, dan service berikutnya.
   - Jadwal Service: tambah jadwal, tandai selesai (tanggal, biaya, odometer), atau hapus. Jadwal yang lewat tanggal ditandai Terlambat.
   - Konsumsi BBM: catat pengisian BBM (tanggal, liter, biaya, odometer, catatan).
   - Riwayat Pemakaian: 10 pemesanan terakhir kendaraan tersebut.
7. Laporan: pilih tanggal awal, tanggal akhir, dan status (opsional), klik Terapkan Filter, lalu Export Excel. Nama file: laporan-pemesanan_YYYY-MM-DD_YYYY-MM-DD.xlsx.
8. Log Aktivitas: riwayat login/logout, pemesanan, persetujuan, perubahan data kendaraan/driver/BBM/service, dan export laporan. Bisa difilter per kategori dan dicari.

Sebagai Approver:
1. Login dengan akun approver, misalnya spv.tambang@nikel.test.
2. Dashboard: jumlah pemesanan yang menunggu keputusan Anda, yang sudah Anda setujui/tolak, dan 5 pemesanan terbaru yang menunggu.
3. Persetujuan: daftar pemesanan yang menunggu keputusan Anda. Klik Proses.
4. Di halaman detail, isi catatan (wajib jika menolak) lalu klik Setujui atau Tolak. Approver Level 2 baru melihat pemesanan setelah Level 1 menyetujui.
5. Riwayat Persetujuan: daftar keputusan yang pernah Anda ambil.

Contoh skenario uji:
1. Login admin@nikel.test, buat pemesanan dengan Level 1 = Jane Roe dan Level 2 = John Smith.
2. Login spv.pusat@nikel.test, buka Persetujuan, Proses, Setujui.
3. Login manager.ops@nikel.test, buka Persetujuan, Proses, Setujui. Status menjadi Disetujui.
4. Login admin@nikel.test, buka pemesanan tersebut, isi KM dan BBM, Tandai Selesai.
5. Buka detail kendaraan yang dipakai, cek catatan BBM dan riwayat pemakaiannya.
6. Buka Laporan dan Export Excel, lalu cek Log Aktivitas untuk melihat jejak prosesnya.


# Aturan Persetujuan

- Admin simpan: Level 1 menunggu, Level 2 belum giliran, pemesanan menunggu.
- Level 1 setuju: Level 2 menjadi menunggu, pemesanan tetap menunggu.
- Level 1 tolak: pemesanan ditolak, Level 2 tidak diproses.
- Level 2 setuju: pemesanan disetujui.
- Level 2 tolak: pemesanan ditolak.

Logika ada di app/Services/BookingApprovalService.php dan dijalankan di dalam transaksi database dengan row locking supaya aman dari klik ganda. Approver hanya bisa memproses persetujuan miliknya yang sedang menunggu. Tabel booking_approvals menyimpan satu baris per level sehingga bisa dikembangkan ke lebih dari 2 level.


# Asumsi

1. Pegawai pemohon tidak login, admin pool yang menginput pemesanan atas nama pemohon.
2. "2 user" diartikan sebagai 2 role (Admin dan Approver), akun approver boleh lebih dari satu.
3. Admin memilih Approver Level 1 dan Level 2 per pemesanan, dan keduanya harus berbeda.
4. Kendaraan dan driver tidak boleh dipakai di dua pemesanan dengan jadwal bentrok (dicek terhadap pemesanan yang menunggu/disetujui).
5. Pemesanan hanya bisa dibatalkan selama masih menunggu persetujuan.
6. Konsumsi km/liter dihitung sebagai perkiraan dari total jarak pemakaian yang selesai dibagi total BBM yang tercatat.


# Struktur Kode Penting

- app/Services/BookingService.php: buat, batalkan, selesaikan pemesanan, cek bentrok jadwal
- app/Services/BookingApprovalService.php: persetujuan berjenjang
- app/Policies: otorisasi lihat pemesanan dan proses persetujuan
- app/Http/Middleware/EnsureUserHasRole.php: pembatasan halaman per role
- app/Exports/BookingsExport.php: isi file Excel laporan
- app/Http/Controllers/VehicleController.php, FuelLogController.php, VehicleServiceController.php: detail kendaraan, BBM, dan service
- app/Providers/AppServiceProvider.php: log login, logout, dan login gagal
- lang/id: pesan validasi dan login dalam Bahasa Indonesia
- database/seeders: data dummy
- resources/js/pages: halaman React


# Desain

- Physical data model: docs/erd.png (sumber draw.io: docs/erd.drawio)
- Activity diagram pemesanan kendaraan: docs/activity-diagram.png (sumber draw.io: docs/activity-diagram.drawio)
- Tampilan responsif, sudah dicek di lebar layar HP (390px) untuk semua halaman


# Menjalankan Test

Test bawaan memakai SQLite in-memory, jadi PHP perlu ekstensi pdo_sqlite (aktifkan extension=pdo_sqlite di php.ini), lalu jalankan:

    php artisan test
