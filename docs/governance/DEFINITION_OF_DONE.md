# Definition of Done & Approval Gates — v1.0

Satu pekerjaan selesai hanya jika kriteria yang relevan terbukti, bukan karena agent menyatakan selesai, kuota masih tersedia, atau PR sudah dibuka. Pemilik dapat menolak, menunda atau mengembalikan perubahan. Persetujuan merge tidak mencakup deployment.

## Gate A — Draft PR (semua pekerjaan)

- [ ] Scope/ID debt, baseline SHA, branch terpisah, owner/reviewer, risk tier dan non-goals dicatat; pemuatan pedoman dan izin agent dikonfirmasi saat preflight.
- [ ] Diff terbatas pada file yang diotorisasi; tidak ada data privat, credential, log raw, artefak produksi atau perubahan pengguna yang hilang.
- [ ] Bukti audit/acceptance criteria dan rollback tersedia; perintah/test yang dijalankan, hasil, kegagalan, skip dan gap dilaporkan dengan benar.
- [ ] Jika docs-only: hanya path dokumentasi, tidak ada perubahan runtime/CI/schema; cek konsistensi link/baseline; nyatakan test runtime tidak dijalankan.
- [ ] Jika code: characterization dan regression yang relevan; perubahan public/guard/APP_VERSION/frontend attestation atau schema memerlukan prosedur khusus dan persetujuan.
- [ ] Konflik workstream/PR #8 diperiksa; tidak ada deployment atau merge.

## Gate B — Pre-merge review (belum merge)

Review dapat dilakukan ketika PR masih Draft. Bukti review independen harus mengacu ke SHA final setelah koreksi; perubahan berikutnya yang relevan memerlukan review ulang. Tidak ada self-approval. Untuk framework governance, review independen tetap wajib karena kebijakan ini mengatur perubahan berisiko tinggi.

- [ ] Diff review independen untuk P0/P1, dengan evidence file/simbol/SHA dan skenario risiko. Reviewer berbeda dari penulis; jangan mengklaim independensi dari satu sesi orchestrator saja.
- [ ] Automated tests/checks yang relevan lulus; missing/skip tidak dilabeli lulus. Docs-only yang tidak memicu workflow diberi catatan N/A.
- [ ] Semua blocker ditangani atau scope ditunda dengan persetujuan; tidak ada critical defect yang belum ditangani dalam scope yang akan diterima.
- [ ] Bila relevan, sandbox runtime acceptance, guard ALLOW, kontrak expected/active sesuai baseline disetujui (206 pada kandidat audit), inventaris callable/global independen, manifest artefak, frontend/browser, schema/role/business parity, dan rollback drill terdokumentasi. Baseline penerus mengikuti prosedur perubahan kontrak; tidak boleh mengganti expected agar test lulus.
- [ ] Owner menilai hasil, menyetujui perubahan status PR/ready/merge secara eksplisit. Agent tidak boleh menyetujui atas nama owner.

## Gate C — Release / deployment (terpisah)

- [ ] Kandidat release, commit, manifest dan allowlist artefak yang benar-benar dipaketkan, target runtime dan backup diverifikasi secara independen oleh maintainer berwenang; docs/tests/archive dan data lokal yang tidak diperuntukkan runtime dikecualikan.
- [ ] Guard ALLOW dan hasil runtime/smoke/rollback valid; REVIEW_REQUIRED/BLOCK atau ambiguity berarti stop; versi, checksum dan attestation sesuai kandidat yang diotorisasi.
- [ ] Change window, prosedur rollback, monitoring, pemilik dan risiko operasional disetujui; tidak ada kredensial produksi pada agent.
- [ ] Persetujuan deployment eksplisit dari pemilik; deployment manual oleh maintainer, bukan agent/CI.
- [ ] Jika berdampak pada tunjangan/recovery, persetujuan administratif, rekonsiliasi, bukti dan kontrol duplicate-payment wajib tersendiri. Tidak ada payment action dalam framework ini.

## Format handoff / PR

Judul: [TD-ID] tujuan singkat. Isi: baseline SHA; branch/head; scope/non-goals; risiko dan invariant; ringkasan diff; test (command, fixture, results, link); runtime status; keamanan/privacy; rollback; dependency/PR terkait; reviewer; blockers; keputusan yang diminta. Sertakan bukti aman saja. Untuk docs-only rollback adalah revert commit dokumentasi setelah approval, tanpa data/deploy.

## Closure

Setelah persetujuan dan tahap yang relevan selesai, update register dengan SHA, PR, evidence, risiko residual dan owner pemeliharaan. Untuk governance docs-only, Gate C tidak berlaku; tidak boleh menyatakan portal sudah production-ready. Semua kriteria yang belum berlaku ditandai N/A dengan alasan, bukan dicentang sebagai pass.
