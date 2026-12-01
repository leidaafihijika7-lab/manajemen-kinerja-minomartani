# November Recovery & Reconciliation v1.0 RC1 — Batch A
Tooling maintainer **read-only**, bukan fitur portal publik, bukan patch pemulihan produksi.

## Instalasi dan pengujian
1. Review PR, jalankan node --test tests/NovemberRecoveryReconciliationV10.test.js (Node 18+). Jangan merge sebelum review.
2. Pada salinan project Apps Script yang terhubung ke salinan database DAN konfigurasi periode yang sesuai, tambahkan NovemberRecoveryReconciliationV10.gs serta FunctionRegistry.gs terbaru. Jangan deploy ke web app produksi untuk sekadar menjalankan tooling.
3. Gunakan akun maintainer yang diizinkan oleh pastikanMaintainerPortal3B0_. Jalankan ujiNovemberRecoveryV10() dari Editor. Periksa Execution log.
4. Jalankan diagnostikCutoffNovember2026(). Periksa penutupan resmi Oktober dan November, metadata Tunjangan dan lock input. Mismatch metadata lama adalah temuan yang diharapkan, bukan tindakan perbaikan.
5. Untuk validasi, maintainer dapat mengatur sendiri Script Property privat NOVEMBER_RECOVERY_V10_BASELINE berisi JSON dari hasil audit yang telah diverifikasi. Jangan commit JSON nyata, nominal, ID batch, ID pegawai, ID laporan, atau bukti pembayaran ke repo. Field numerik: pegawai, laporanAwal, laporanKoreksi, overlap, poinAwal, poinKoreksi, nominalAwal, nominalKoreksi, selisih, pegawaiSelisihLaporan, pegawaiSelisihNominal. Field string: novBatchId, octBatchId. Baseline tidak ada atau berbeda = valid false. Perubahan property oleh maintainer adalah penyiapan konfigurasi terpisah, bukan efek fungsi Batch A.
6. Jalankan previewPemulihanNovember2026(), auditOverlapOktoberNovember2026(), validasiPemulihanNovember2026(). Log berisi agregat dan pemeriksaan; detail return tersedia saat debugging Editor privat. Jangan salin detail ke issue/PR publik.
7. Semua check harus lulus. Valid true hanya berarti cocok dengan baseline teknis, bukan otorisasi pemulihan/pencairan. siapEksekusi selalu false.

## Metode
- Cakupan 27 Oktober 00:00 sampai 23 November 23:00:00 WIB; penutupan Oktober 26 Oktober 23:00:00. Jika penutupan resmi berbeda, stop. Jeda antara cut-off sebelumnya dan tengah malam serta selisih milidetik dengan resolver resmi diperiksa.
- Baca langsung sheet yang sudah ada (tanpa ensure/header/cache persisten). Hanya kolom A:D Data_Pegawai; tidak membaca hash PIN dari sheet. Helper portal untuk role, tarif master, status, klasifikasi dan evaluasi kebijakan 3C-4 dipakai. Kalkulator snapshot meniru formula di Kode.gs, tanpa memanggil helper cache pegawai yang dapat menulis.
- Rekonstruksi batch aktif Oktober dan November secara independen dari laporan sumber, metadata batch, status dan waktu review saat ini, dengan konteks cut-off simulasi di memori. ID laporan unik, kesesuaian per pegawai, plafon dan irisan ID diperiksa. Tidak mengklaim membuktikan daftar historis yang tidak tersimpan atau status sebelum perubahan.
- Perhitungan menggunakan tarif master saat ini dan memeriksa kesesuaian dengan snapshot. Perubahan status/revisi/data setelah audit dapat menyebabkan drift; ulangi audit jika check gagal. Tidak memproses penyesuaian manual, bukti pembayaran, atau penetapan hak keuangan.
- Pembacaan multi-sheet bukan transaksi atomik. Jalankan saat tidak ada aktivitas perubahan, ulangi pada salinan stabil. Pengujian Apps Script nyata dan guard pra-deploy belum dilakukan oleh pengembang PR.
- Tidak ada fungsi eksekusi, rollback, penulisan, trigger, atau perubahan workflow. Tidak mengubah APP_VERSION, kalkulator produksi, atau binding baseline. Registry kategori governanceToolsExcludedFromBaseline digunakan untuk tooling.
