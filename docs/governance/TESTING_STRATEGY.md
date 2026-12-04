# Testing Strategy — v1.0

Prinsip: test sebelum refactor, bukti yang dapat diulang, fail closed. Tidak menggunakan data produksi pada CI, fixture atau log GitHub. Tidak ada eksekusi test baru dalam paket dokumentasi ini.

## Baseline yang tersedia

Workflow main [november-recovery-tests.yml](../../.github/workflows/november-recovery-tests.yml) memakai Node 22 dan satu suite Batch A. Perintah yang tersedia di checkout bersih dan setelah review source test (Node 18+ menurut README; gunakan 22 untuk kesetaraan CI):

```sh
node --test tests/NovemberRecoveryReconciliationV10.test.js
```

[README November](../../README_NOVEMBER_RECOVERY_V10.md) dan [baseline audit](BASELINE_AUDIT.md) mencatat batas, CI historis dan PR #8. Test memakai vm dan mock GAS; hasil sintetis tidak membuktikan integrasi Apps Script, izin, runtime, timeout atau data aktual. Jangan menjalankan semua fungsi maintenance berdasarkan nama. Jangan memodifikasi workflow untuk membuat status hijau pada docs PR.

## Matriks test yang diusulkan (selain suite yang sudah ada)

| Domain | Kasus minimum | Lapisan |
| --- | --- | --- |
| Kontrak | Nama/arity/hash/checksum baseline disetujui (206 pada kandidat audit), registry, explicit allowlist, audit global callable/definisi/reassignment, frontend build dan manifest source | Static + GAS runtime guard + browser |
| Auth | Tanpa sesi, kedaluwarsa, role salah, ID lintas pegawai, maintainer-only, error tanpa detail privat | Unit + GAS integration + UI |
| Periode/review | Batas waktu inklusif sesuai kebijakan, WIB/timezone, month/year rollover, parsing invalid, Pasal 33 M+1, revisi, lock, historical state | Characterization + integration |
| Tunjangan | Kategori, PHL/pending, poin nol, tarif unknown/conflict, plafon, rounding sesuai aturan, per-pegawai/batch parity, duplicate ID, bukti cair | Unit + integration + sandbox |
| Closing/archive/workflow | State transition, unauthorized action, snapshot mismatch, stale metadata, retry/concurrent writer, trigger idempotency | Integration + sandbox |
| Frontend | Login/role visibility, server error, loading, stale response, rapid navigation, keyboard/mobile, build attestation, payload compatibility | Browser/sandbox |
| Recovery | Distinct sandbox/production IDs, backup fingerprint, confirmation actor/state, journal phases, fault injection, rollback, idempotency, ambiguous timeout | Synthetic + disposable GAS sandbox |
| Performance | Baseline latency, reads/writes, cache cold/warm, invalidation, quota/time budget; ukuran data sintetis yang konsisten | Benchmark + sandbox |

Test harus membuktikan expected business behavior dan negative paths, bukan sekadar jumlah pemanggilan mock. Jangan memperbarui expected snapshot agar bug lulus. Catat coverage yang tidak ada.

## Gate Apps Script yang sudah dikenal

Pada kandidat sandbox yang disetujui, maintainer meninjau fungsi dan menjalankan sesuai README November: ujiNovemberRecoveryV10(), validasiRegistryFungsi3B1B1(), validasiBindingAktif3B1B2(), validasiGuardKontrakPraDeploy3B1B3(). Guard harus ALLOW, valid, 206 binding tersedia, checksum expected/active sesuai, no blocker; frontend attestation valid. Perubahan kontrak terencana REVIEW_REQUIRED harus ditangani terpisah dan tidak boleh deploy. Persetujuan manusia tetap wajib. Jangan mengeksekusi fungsi hanya karena disebut di dokumen.

### Pemeriksaan independen di luar guard

- Guard hanya memeriksa binding baseline dan nama dalam registry. Inventaris global Apps Script (termasuk declaration, assignment dan ekspor yang dapat dipanggil) secara statis, bandingkan dengan registry/allowlist; audit otorisasi caller/callee. Nama privat bukan otorisasi.
- Hash fungsi memakai sumber yang dinormalisasi whitespace dan arity JavaScript; persamaan hash tidak membuktikan source mentah maupun semantik, termasuk perubahan helper atau string. Review diff, manifest SHA-256 artefak source aktual dan behavior/side-effect regression secara terpisah.
- Frontend attestation saat ini memvalidasi konstanta dan metadata audit statis. Verifikasi ulang manifest dari artefak HTML/JS/CSS yang tepat, compile/static checks, browser smoke dan kesesuaian build yang dilayani di sandbox. Jangan hanya mengubah metadata/fingerprint agar lulus.
- Untuk kandidat release, inventaris allowlist file runtime/manifest dan file yang benar-benar dipaketkan; kecualikan AGENTS, docs, reports, tests, archive, fixture dan konfigurasi lokal yang tidak dimaksudkan untuk deployment. Verifikasi target manifest, scope, versi serta digest di kanal yang diotorisasi. Tidak ada perubahan tooling deployment dalam paket governance ini.
- Jika pemilik menyetujui baseline penerus sesuai [business rules](BUSINESS_RULES.md), gunakan jumlah/hash yang dibekukan untuk kandidat penerus pada seluruh gate; default tetap 206 untuk baseline saat ini. Hasil REVIEW_REQUIRED atau BLOCK belum layak release.

Untuk Batch A ikuti diagnostik, preview, audit dan validasi pada salinan terisolasi, dengan baseline privat independen dan siapEksekusi=false. Untuk Batch B, ikuti PR #8 dan dokumentasi kandidat itu (bukan file main); sandbox disposable, backup terpisah terverifikasi, tanpa deployment/editor/trigger lain, preflight, fault drills dan rollback, private evidence. Risiko hard timeout/ambiguous state tidak dapat dihilangkan oleh test; blokir operasi dan lakukan manual review. Tidak ada production recovery dalam framework.

## Definition of evidence

Catat SHA, work package/ID, exact command atau test case, Node/GAS versi/config non-sensitif, fixture class, timestamp/timezone, expected/actual, pass/fail/skip, link CI, reviewer, keterbatasan, action. Raw data, ID, script/spreadsheet production pointer dan output debug sensitif tidak diunggah. Bukti privat diverifikasi maintainer dan dirujuk dengan label aman.

Docs-only: periksa diff path, Markdown/link, konsistensi referensi/baseline, tidak ada perubahan runtime, secrets atau workflow. Runtime test tidak diwajibkan untuk dokumen murni; tulis not run dan alasan. Jika ada perubahan code/config, jalankan test relevan; test belum tersedia atau CI skip tidak dianggap lulus. Uji baseline dan kandidat dengan fixture sama, laporkan kegagalan dan tidak menutup P0/P1 tanpa bukti.
