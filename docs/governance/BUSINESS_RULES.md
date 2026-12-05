# Business Rules & Contract Preservation — v1.0 RC2

Dokumen ini adalah katalog invariant dan sumber verifikasi; bukan peraturan baru, formula baru, atau keputusan hak tunjangan. Peraturan kalurahan dan konfigurasi resmi yang berlaku diperiksa oleh pemilik/maintainer melalui jalur privat. Jika source, dokumentasi historis dan aturan resmi berbeda, tandai dan eskalasi; jangan memilih sendiri.

| Invariant / skenario | Dasar yang diperiksa | Perlakuan |
| --- | --- | --- |
| 206 baseline function bindings dan checksum expected | [Binding](../../BindingAktif3B1B2.gs), [Guard](../../GuardKontrakPraDeploy3B1B3.gs) | Pertahankan nama/arity/source hash aktif dan registry; verifikasi runtime |
| Public vs privat | [Registry](../../FunctionRegistry.gs) | Private-by-default, nama public eksplisit; registry dan pengecualian guard bukan bukti otorisasi atau read-only; perubahan nama/kategori/implementasi allowlist memerlukan exact per-name approval |
| Schema data | [SheetSchema](../../SheetSchema.gs) | Kolom/header dan arti data tidak diubah diam-diam; deteksi schema mismatch |
| Auth/session/role | Registry endpoint dan [README](../../README.md) | Verifikasi role di server, bukan hanya visibility UI; test sesi invalid/kedaluwarsa, actor salah, akses lintas pegawai, maintainer |
| Pasal 33 | [Catatan koreksi](../../README_KOREKSI_PASAL33_2026.08.27.02.txt) | Dokumentasi historis: isi bulan M, hak/review normal M+1, POIN_FINAL laporan sah disetujui masuk produktivitas; bukan poin sintetis. Validasi kode aktif dan aturan resmi sebelum perubahan |
| Cut-off dan periode | [Sinkronisasi periode](../../README_SINKRONISASI_PENGATURAN_PERIODE_v0.1.txt), [November Recovery](../../README_NOVEMBER_RECOVERY_V10.md) | Metadata batch/lock resmi, batas waktu eksplisit, parsing ketat; jangan pakai default untuk menutupi invalid data. Uji batas dan timezone, jangan menerapkan koreksi massal historis |
| Cakupan/PHL/pending | [CGT](../../README_CGT_DASHBOARD_V02.md) | Riwayat: PHL tetap direview tetapi tidak memblokir tunjangan non-PHL; poin 0 bukan alasan mengabaikan pending relevan; data ambigu gagal tertutup. Verifikasi implementasi terkini |
| Tarif/plafon | [Tarif V03](../../README_TARIF_V03.md) | Master_Tunjangan sumber tarif; normalisasi/alias eksplisit, tidak fuzzy, konflik/unknown tidak menjadi nol/acak, pembacaan master untuk kalkulasi; uji fallback terdokumentasi, jangan ubah tarif |
| Status dan pembayaran | [Sinkronisasi periode](../../README_SINKRONISASI_PENGATURAN_PERIODE_v0.1.txt), [koreksi batch](../../README_KOREKSI_BATCH_TUNJANGAN_v0.1.txt) | Status terkunci tidak boleh diedit melalui UI atau backend; status cair/bukti cair/histori tidak ditulis oleh refactor. Verifikasi transition matrix dan role; jangan menyamakan Draft dengan pembayaran |
| Audit dan recovery | [README November](../../README_NOVEMBER_RECOVERY_V10.md), [PR #8](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/pull/8) | Batch A read-only, siapEksekusi=false; fingerprint independen dan snapshot stabil. Batch B belum diterima runtime, sandbox-only. Persetujuan administratif dan kontrol pembayaran ganda produksi diperlukan terpisah |

## Aturan perubahan kontrak

1. Identifikasi fungsi terdampak, hash/arity, caller frontend, trigger, schema, response shape, role, error dan efek samping pada baseline.
2. Characterization test untuk perilaku sah; uji negatif juga. Jika perilaku lama merupakan bug, pemilik harus menyetujui expected behavior yang benar.
3. Perubahan helper pun dapat mengubah hasil bisnis walau hash 206 baseline bindings tetap; uji output dan side effects. Bandingkan per-ID sintetis, status, eligibility, poin, nominal, bukan total saja.
4. Jika perubahan kontrak, registry/kategori, allowlist, guard, attestation atau manifest diperlukan, buat usulan terpisah: exact delta, alasan per nama, efek samping/role, impact, persetujuan, migrasi/compatibility, version bump sesuai kebijakan, planned-change guard, pembekuan baseline independen dan pengujian. REVIEW_REQUIRED tidak sama dengan ALLOW; jangan menurunkan guard. Ikuti [trusted baseline](TRUSTED_BASELINE_POLICY.md) dan [change authorization](CHANGE_AUTHORIZATION_POLICY.md).
5. Untuk baseline penerus, simpan bukti baseline lama, diff kontrak yang disetujui, hasil planned-change guard, review independen, manifest dan test kandidat. Bekukan nilai expected dari proses independen yang disetujui, bukan mengambil output runtime supaya lulus. Verifikasi ulang seluruh gate pada baseline penerus sebelum persetujuan release; histori 206 baseline bindings tidak ditimpa diam-diam; record penerus disimpan dan disahkan di luar akses tulis agent.
6. Validasi data aktual hanya oleh maintainer di lingkungan yang diotorisasi; jangan masukkan data, ID, bukti, baseline privat, atau nominal individual ke GitHub. Jangan mengubah pencairan lama untuk mencapai hasil test.

## Acceptance yang tidak boleh dinegosiasikan

Tidak ada perubahan hak akses, formula, periode, tarif, nominal, status review atau pembayaran yang tidak disetujui; tidak ada duplikasi batch/pembayaran atau penghapusan audit; tidak ada kebocoran data. Ketidakpastian harus memblokir operasi yang berisiko. Persetujuan kode tidak menggantikan persetujuan administratif.
