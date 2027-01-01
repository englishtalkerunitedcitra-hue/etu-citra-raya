# Master Prospek 2027 di Ruang Tim CS dan Sales

Modul 2027 terbuka di `/staff/` setelah staf masuk dengan akun yang sudah ada. Tampilan awal hanya memuat prospek bertanggal masuk 1 Januari sampai 31 Desember 2027. Tombol **Arsip sebelum 2027** menampilkan riwayat lama tanpa menghapus atau menyalinnya.

Tanggal masuk pada Master Prospek menentukan periode. Jika kolom itu kosong pada catatan lama, tanggal pembuatan dalam WIB digunakan. Prospek baru wajib memiliki tanggal masuk tahun 2027; tanggal hari ini terisi otomatis selama 2027. Setelah prospek baru disimpan, tampilan kembali ke modul 2027.

Angka total, masuk hari ini, masuk bulan ini, sudah registrasi, dan follow-up terlambat mengikuti cabang dan filter aktif. Admin dapat melihat seluruh tim; staf hanya melihat prospek yang menjadi tanggung jawabnya sesuai aturan akses yang sudah berlaku. **Sudah registrasi** menghitung prospek 2027 yang saat ini berada pada tahap Registered. Data tetap tersimpan di tabel `sales_leads` dengan alur ekspor Google Sheet yang sudah berlaku. Tab ekspor aplikasi masih memuat semua tahun; pemisahan 2027 dilakukan di Ruang Tim.

Pada pemeriksaan awal tanggal 1 Januari 2027, database ETU belum memiliki prospek bertanggal masuk 2027. Angka berikutnya berasal dari data yang disimpan oleh tim.
