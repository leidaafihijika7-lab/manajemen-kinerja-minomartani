# Testing Strategy — v1.0 RC2

Prinsip: test sebelum refactor, bukti yang dapat diulang, fail closed. Tidak menggunakan data produksi pada CI, fixture atau log GitHub. Tidak ada eksekusi test baru dalam paket dokumentasi ini.

## Baseline yang tersedia

Workflow main [november-recovery-tests.yml](../../.github/workflows/november-recovery-tests.yml) memakai Node 22 dan satu suite Batch A. Perintah referensi (bukan izin eksekusi; Node 18+ menurut README, gunakan 22 untuk kesetaraan CI):

```sh
node --test tests/NovemberRecoveryReconciliationV10.test.js
```

[README November](../../README_NOVEMBER_RECOVERY_V10.md) dan [baseline audit](BASELINE_AUDIT.md) mencatat batas, CI historis dan PR #8. Test memakai vm dan mock GAS; hasil sintetis tidak membuktikan integrasi Apps Script, izin, runtime, timeout atau data aktual. Jangan menjalankan semua fungsi maintenance berdasarkan nama. Jangan memodifikasi workflow untuk membuat status hijau pada docs PR.

### Otorisasi eksekusi test

Tidak boleh mengeksekusi script/dependency yang belum diperiksa. Untuk pekerjaan kode yang diotorisasi, maintainer atau reviewer manusia yang kompeten memeriksa source test, dependency/version/digest, command, fixture, side effects dan isolasi jaringan/credential; pemilik menyetujui record test sesuai [change authorization](CHANGE_AUTHORIZATION_POLICY.md). Agent boleh menjalankan hanya command sintetis yang disetujui pada checkout terisolasi; tidak ada GAS runtime, target produksi, instalasi dependency tak disetujui atau secret. Catat reviewer, approval ID, exact SHA/command, environment dan hasil; perubahan test/dependency material perlu review ulang. Untuk RC2 docs-only tidak ada eksekusi test.

## Matriks test yang diusulkan (selain suite yang sudah ada)

| Domain | Kasus minimum | Lapisan |
| --- | --- | --- |
| Kontrak | Nama/arity/hash/checksum baseline disetujui (206 pada kandidat audit), registry/kategori, exact allowlist set/digest/arity/side effects, audit global callable/definisi/reassignment, frontend build dan manifest source | Static + GAS runtime guard + browser |
| Auth | Tanpa sesi, kedaluwarsa, role salah, ID lintas pegawai, maintainer-only, error tanpa detail privat | Unit + GAS integration + UI |
| Periode/review | Batas waktu inklusif sesuai kebijakan, WIB/timezone, month/year rollover, parsing invalid, Pasal 33 M+1, revisi, lock, historical state | Characterization + integration |
| Tunjangan | Kategori, PHL/pending, poin nol, tarif unknown/conflict, plafon, rounding sesuai aturan, per-pegawai/batch parity, duplicate ID, bukti cair | Unit + integration + sandbox |
| Closing/archive/workflow | State transition, unauthorized action, snapshot mismatch, stale metadata, retry/concurrent writer, trigger idempotency | Integration + sandbox |
| Frontend | Login/role visibility, server error, loading, stale response, rapid navigation, keyboard/mobile, build attestation, payload compatibility | Browser/sandbox |
| Recovery | Distinct sandbox/production IDs, backup fingerprint, confirmation actor/state, journal phases, fault injection, rollback, idempotency, ambiguous timeout | Synthetic + disposable GAS sandbox |
| Performance | Baseline latency, reads/writes, cache cold/warm, invalidation, quota/time budget; ukuran data sintetis yang konsisten | Benchmark + sandbox |

Test harus membuktikan expected business behavior dan negative paths, bukan sekadar jumlah pemanggilan mock. Jangan memperbarui expected snapshot agar bug lulus. Catat coverage yang tidak ada.

## Gate Apps Script yang sudah dikenal

Pada kandidat sandbox yang disetujui, maintainer manusia meninjau source/side effects dan menjalankan suite yang diotorisasi sesuai README November: ujiNovemberRecoveryV10() untuk Batch A, validasiRegistryFungsi3B1B1(), validasiBindingAktif3B1B2(), validasiGuardKontrakPraDeploy3B1B3(), validasiProductionSmokeFrontendV10() dan browser smoke untuk kandidat runtime. Gate objek guard lengkap: keputusan === "ALLOW" && bolehDeploy === true && valid === true; sukses saja tidak cukup, missing fields/REVIEW_REQUIRED/BLOCK/ambiguity stop. Expected/active dan checksum harus cocok dengan record luar repo, tidak hanya konstanta kandidat. Registry/allowlist exact delta dan coverage independen, frontend manifest/digest aktual wajib. Persetujuan manusia tetap terpisah. Jangan mengeksekusi fungsi hanya karena disebut di dokumen.

### Pemeriksaan independen di luar guard

- Guard hanya memeriksa binding baseline dan nama dalam registry, dengan pengecualian nama tertentu; tidak memeriksa hash/arity seluruh pengecualian. Inventaris global Apps Script (declaration, assignment, active binding, ekspor/caller) dengan parser/AST dan validasi runtime yang diotorisasi; regex hanya alat triase. Reconcile setiap nama dengan registry/allowlist, kategorikan side effects dan audit otorisasi caller/callee. Fungsi unknown berisiko dan delta tidak disetujui memblokir release; detail triase privat. Nama privat bukan otorisasi.
- Hash fungsi memakai sumber yang dinormalisasi whitespace dan arity JavaScript; persamaan hash tidak membuktikan source mentah maupun semantik, termasuk perubahan helper atau string. Review diff, manifest SHA-256 artefak source aktual dan behavior/side-effect regression secara terpisah. Tambahkan fixture sintetis yang berbeda hanya pada whitespace di string literal: normalized hash dapat sama tetapi raw digest/perilaku berbeda; pastikan pemeriksaan independen mendeteksi perbedaan dan tidak menganggap hash yang sama sebagai parity.
- Frontend attestation saat ini memvalidasi konstanta dan metadata audit statis. Verifikasi ulang manifest dari artefak HTML/JS/CSS yang tepat, compile/static checks, browser smoke dan kesesuaian build yang dilayani di sandbox. Jangan hanya mengubah metadata/fingerprint agar lulus.
- Untuk kandidat release, inventaris allowlist file runtime/manifest dan file yang benar-benar dipaketkan; kecualikan AGENTS, docs, reports, tests, archive, fixture dan konfigurasi lokal yang tidak dimaksudkan untuk deployment. Verifikasi target manifest, scope, versi serta digest di kanal yang diotorisasi. Tidak ada perubahan tooling deployment dalam paket governance ini.
- Jika pemilik menyetujui baseline penerus sesuai [business rules](BUSINESS_RULES.md) dan [trusted baseline policy](TRUSTED_BASELINE_POLICY.md), gunakan record eksternal jumlah/hash/registry/allowlist yang dibekukan untuk kandidat penerus pada seluruh gate; default tetap 206 untuk baseline saat ini. Hasil REVIEW_REQUIRED atau BLOCK belum layak release.

Untuk Batch A ikuti diagnostik, preview, audit dan validasi pada salinan terisolasi, dengan baseline privat independen dan siapEksekusi=false. Untuk Batch B, ikuti PR #8 dan dokumentasi kandidat itu (bukan file main); sandbox disposable, backup terpisah terverifikasi, tanpa deployment/editor/trigger lain, preflight, fault drills dan rollback, private evidence. Risiko hard timeout/ambiguous state tidak dapat dihilangkan oleh test; blokir operasi dan lakukan manual review. Tidak ada production recovery dalam framework.

## Definition of evidence

Catat SHA, work package/ID, exact command atau test case, Node/GAS versi/config non-sensitif, fixture class, timestamp/timezone, expected/actual, pass/fail/skip, link CI, reviewer, keterbatasan, action. Raw data, ID, script/spreadsheet production pointer dan output debug sensitif tidak diunggah. Bukti privat diverifikasi maintainer dan dirujuk dengan label aman.

CI kontrak (paket terpisah TD-016): usulkan trigger/check untuk BindingAktif3B1B2.gs, FunctionRegistry.gs, GuardKontrakPraDeploy3B1B3.gs, FrontendIntegrityGuardV10.gs, Kode.gs, Index.html, manifest/packaging dan test relevan; uji bahwa delta tidak disetujui gagal, docs-only tidak diberi false PASS. Pin Actions pada SHA dan review dependency bersama TD-018. Tidak ada workflow yang diubah RC2.

Docs-only: periksa diff path, Markdown/link, konsistensi referensi/baseline, tidak ada perubahan runtime, secrets atau workflow. Runtime test tidak diwajibkan untuk dokumen murni; tulis not run dan alasan. Jika ada perubahan code/config, ikuti matriks scope [Definition of Done](DEFINITION_OF_DONE.md); test wajib yang belum tersedia atau CI skip tidak dianggap lulus. Uji baseline dan kandidat dengan fixture sama, laporkan kegagalan dan tidak menutup P0/P1 tanpa bukti.
