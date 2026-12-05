# AI Operations Runbook — v1.0 RC2

Runbook generik; konfigurasi produk dan kondisi environment yang aktual dikelola dalam record privat yang disetujui pemilik. Tidak menetapkan model, tarif, interval quota atau opsi UI tertentu sebagai kebijakan permanen. Perbarui petunjuk vendor ketika UI/entitlement berubah, tanpa mengubah aturan keamanan.

| Tahap | Tindakan |
| --- | --- |
| Sebelum sesi | Verifikasi environment/checkout dan izin aktual, trusted governance record, branch/HEAD, scope, sumber instruksi; pilih sesi terpisah untuk reviewer |
| Pilihan model | Model yang memadai untuk kompleksitas tugas, hemat untuk rutin dan reasoning lebih kuat untuk perubahan kritis; review bukan sekadar mengganti nama model |
| Izin dan biaya | Least privilege, persetujuan satu kali untuk tindakan berisiko, larangan akses produksi; biaya tambahan hanya setelah izin pemilik, jangan aktifkan overage otomatis |
| Pengukuran | Catat sebelum/sesudah pekerjaan sisa quota yang ditampilkan, waktu, kemungkinan reset dan kelompok model, output dan hasil quality gate; tidak menyimpulkan kapasitas token absolut dari persentase |
| Saat batas tercapai | Hentikan pekerjaan di titik aman, simpan handoff yang tidak sensitif, gunakan alternatif yang diotorisasi tanpa melewati gate |
| Setelah sesi | Periksa status/diff, bukti test, provenance, kebutuhan re-review, dan catat blocker; jangan memublikasikan identitas akun, screenshot sensitif atau pengaturan perangkat |

Field record privat: work package, model/tool/versi yang terlihat, ID sesi, timestamp, quota sebelum/sesudah dan reset, izin efektif yang diperiksa, perubahan konfigurasi yang diotorisasi, cost cap, hasil dan bukti. Pemilik menentukan pengaturan provider dan pemrosesan data sesuai kebijakan organisasi. Baca [security policy](SECURITY_POLICY.md), [trusted baseline](TRUSTED_BASELINE_POLICY.md) dan [independent review](INDEPENDENT_REVIEW_POLICY.md). Tidak ada perubahan IDE atau langganan dalam RC2.
