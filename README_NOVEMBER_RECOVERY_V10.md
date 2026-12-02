# November Recovery & Reconciliation v1.0 RC2 — Batch A

Tooling maintainer **read-only**. Tidak ada eksekusi pemulihan, trigger, perubahan formula, atau deployment.

## Instalasi dan pengujian
1. Review PR. Jalankan `node --test tests/NovemberRecoveryReconciliationV10.test.js` (Node 18+). Workflow CI, bila tersedia, hanya menjalankan test sintetis tanpa kredensial.
2. Gunakan project Apps Script **salinan** dengan database salinan dan konfigurasi periode yang benar. Tambahkan `NovemberRecoveryReconciliationV10.gs` dan gunakan `FunctionRegistry.gs` serta `GuardKontrakPraDeploy3B1B3.gs` dari branch yang sama. Jangan deploy sebagai web app produksi.
3. Akun maintainer harus lolos `pastikanMaintainerPortal3B0_`. Jalankan `ujiNovemberRecoveryV10()`, `validasiRegistryFungsi3B1B1()`, `validasiBindingAktif3B1B2()`, dan `validasiGuardKontrakPraDeploy3B1B3()`. Guard harus ALLOW; jika tidak, jangan lanjutkan. Tidak ada perubahan baseline kontrak bisnis atau APP_VERSION.
4. Jalankan `diagnostikCutoffNovember2026()`. Metadata lama yang salah dapat menghasilkan valid=false pada diagnostik tetapi validasi rekonstruksi dapat lulus jika metadata lama persis cocok batch awal (atau sudah cocok rentang koreksi), kedua lock input cocok, dan kedua penutupan resmi cocok. Jangan ubah setting demi memperoleh hasil lulus.
5. Isi Script Property **privat** `NOVEMBER_RECOVERY_V10_BASELINE` dengan JSON dari hasil audit independen. Jangan commit file JSON nyata, nominal, identitas batch, identitas pegawai/laporan, bukti pembayaran, atau log aktual. Field numerik wajib: pegawai, laporanAwal, laporanKoreksi, overlap, poinAwal, poinKoreksi, nominalAwal, nominalKoreksi, selisih, pegawaiSelisihLaporan, pegawaiSelisihNominal. Field string: novBatchId, octBatchId. Lima fingerprint wajib: novReportIdHash, octReportIdHash, correctedIdHash, overlapIdHash, correctedRowsHash (hex SHA-256 lowercase). Baseline RC1 tanpa fingerprint tidak lulus RC2. Pengaturan property oleh maintainer terpisah dari efek fungsi Batch A.
6. Jalankan `previewPemulihanNovember2026()`, `auditOverlapOktoberNovember2026()`, `validasiPemulihanNovember2026()`. Log hanya agregat dan hasil check; detail privat di return saat debugging Editor. Semua check harus lulus. `siapEksekusi` selalu false, termasuk bila valid=true.
7. Ulangi pada salinan stabil. Pengesahan administratif, bukti pembayaran, backup, pemulihan produksi dan rollback berada di Batch B/C, bukan Batch A.

## Fingerprint independen
Gunakan data audit yang sudah diverifikasi, bukan hasil preview yang hendak diuji. SHA-256 dari UTF-8 JSON kompak (JSON.stringify, tanpa spasi). ID laporan dinormalisasi trim, urut leksikografis, array string. Untuk correctedRowsHash: urut ID pegawai, tiap array berisi [idUser, jabatan, jumlahLaporanDisetujui, poinProd, poinTU, maxProd, maxTU, persenProd, persenTU, rpProd, rpTU, rpTotal]; angka dibulatkan 6 desimal untuk stabilitas float. Jangan sertakan penyesuaian manual di nominal sistem.

## Perbaikan RC2
- Guard pra-deploy memerlukan allowlist nama eksplisit selain registry. Lima nama NRR ditambahkan secara sempit; 206 binding dan checksum lama tidak diubah.
- Membaca konfigurasi periode yang relevan saja; strict parsing dan schema header sesuai sheet. Tidak menggunakan ensure sheet, cache pegawai, atau fallback tanggal default.
- Konteks cut-off dibentuk dari snapshot konfigurasi, tanpa helper yang menyembunyikan kesalahan parsing atau menulis cache. Fallback penutupan resmi mengikuti pola produksi. Kalkulasi mengikuti formula produksi, evaluasi kebijakan sebelum fallback pegawai.
- Validasi review/revisi, ID unik lintas semua baris, kesesuaian batch serta tarif; lima fingerprint independen, bukan hanya total.
- Validasi membandingkan dua pembacaan snapshot; ketidakstabilan memblokir. Bukan transaksi atomik; perubahan yang terjadi lalu kembali sama di antara pembacaan tidak bisa dideteksi. Jalankan hanya ketika tidak ada aktivitas perubahan.
- Periode koreksi 27 Oktober 00:00 sampai 23 November 23:00:00 WIB (presisi batch inklusif satu detik). Perbedaan antara cut-off resmi presisi milidetik dan batas tengah malam diperiksa; jika ada laporan di jeda tersebut, stop.
- Rekonstruksi memakai status dan tarif saat ini; tidak membuktikan riwayat lama yang tidak tersimpan. Validasi hash menunjukkan cocok dengan baseline audit, bukan persetujuan hak tunjangan.
- Pengujian produksi, manifest runtime, dan persetujuan administratif tetap wajib. Jangan salin output aktual ke GitHub publik.
