# Technical Debt Register — initial v1.0

Audit 4 Desember 2026 pada [baseline](BASELINE_AUDIT.md). Semua entri di bawah belum closed. Ini bukan hasil audit seluruh source. Severity P0 kritis (integritas/keamanan/operasi, segera triase), P1 tinggi, P2 menengah, P3 rendah. Prioritas kandidat provisional sampai bukti diverifikasi.

P0 pada workstream recovery di bawah menandai blocker operasional untuk langkah berikutnya, bukan penetapan adanya cacat kritis di produksi. Status evidence: **Verified** = fakta statis/metadata/dokumen terkonfirmasi; **Documented limitation** = keterbatasan eksplisit pada sumber, bukan bukti insiden produksi; **Candidate** = hipotesis untuk diperiksa. Owner adalah peran usulan, bukan penugasan eksternal.

| ID | Priority | Evidence / status | Temuan / risiko | Exit criteria / owner |
| --- | --- | --- | --- | --- |
| TD-001 | P0 | Documented limitation / blocked | [PR #8](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/pull/8): runtime acceptance belum selesai, I/O tidak atomik, hard termination, legacy writer dan trigger scope | Sandbox acceptance lengkap, rollback/fault drills dan manual ambiguity protocol; jangan merge sebelum approval. Maintainer |
| TD-002 | P0 | Documented limitation / blocked | PR #8: kontrol duplicate-payment produksi dan rekonsiliasi administratif Batch C belum selesai | Desain dan persetujuan terpisah, test idempotency/duplicate payment sebelum production path; bukan izin recovery. Pemilik + maintainer |
| TD-003 | P1 | Verified / open | README/DEPLOYMENT historis 189 binding vs 206 expected | Penanda histori + source pinned (diusulkan PR ini); penerimaan pemilik; status runtime terpisah. Dokumentasi |
| TD-004 | P1 | Verified / open | Repo publik; audit privat klasifikasi dokumentasi/riwayat dan izin provider diperlukan | Pemilik review klasifikasi, akses, histori, pengelolaan secrets dan keputusan visibilitas; jangan re-publish data. Security |
| TD-005 | P1 | Verified / open | main protected=false, rulesets kosong pada audit; AGENTS.md belum ada sebelum paket ini | Pedoman direview; usulan proteksi branch, review, status check sesuai kemampuan paket dan persetujuan; tidak mengubah settings pada PR ini. Pemilik |
| TD-006 | P1 | Verified / open | Workflow CI main terbatas pada Batch A dan path filter; guard/attestation bukan audit seluruh global callable atau artefak frontend aktual | Inventaris test dan packaging aktual; pemeriksaan independen global callable, source/artefak, characterization test prioritas untuk auth, review, tarif, closing/archive, dashboard dan recovery; quality gate terpisah. Testing |
| TD-007 | P1 | Verified / open | Kode.gs dan Index.html sangat besar; file historis override/duplikasi dirujuk audit Juni | Peta AST/definisi aktif/caller dan hotspot; ekstraksi kecil dengan behavior parity; ukuran file bukan ukuran keberhasilan tunggal. Architecture |
| TD-008 | P1 | Candidate / assess | Audit Juni: duplicate function dan compatibility wrapper (terutama cut-off); metadata baseline mencatat 15 target multi-occurrence, bukan 15 bug; nomor baris lama | Inventaris ulang pada SHA aktif, buktikan shadowing/caller dan reachability; tidak menghapus wrapper/guard tanpa persetujuan. Architecture |
| TD-009 | P1 | Candidate / assess | Audit auth/session/role dan akses endpoint maintainer | Uji role matrix, session invalid, cross-user, fail-closed, non-disclosure; temuan dengan reproduksi sintetis. Security |
| TD-010 | P1 | Candidate / assess | Integritas workflow closing/archive, lock, transaksi, status, visible Lurah | Petakan writer dan transition matrix; negative/concurrency tests; prioritas final berdasarkan bukti. Business + testing |
| TD-011 | P2 | Candidate / assess | Timeline/dashboard/BDR dan evaluator compliance/ACE berpotensi punya bottleneck atau inkonsistensi | Trace dependency/role, ukur latency dan jumlah operasi dengan fixture, uji freshness, jangan klaim perbaikan tanpa benchmark. Performance |
| TD-012 | P2 | Verified / open | Referensi dokumen hilang pada tree, rencana lama tidak mutakhir | Temukan sumber resmi, dokumentasi peta versi/owner/runbook terverifikasi, jangan invent missing docs. Dokumentasi |
| TD-013 | P2 | Candidate / assess | Error handling, cache invalidation, loading race, accessibility dan dead code | Bukti reproduksi/impact, uji gagal tertutup, UI/keyboard, stale response, invalidation; cleanup kecil. Engineering |

## Intake temuan eksternal

Temuan dari review eksternal harus disampaikan dengan evidence/diff lengkap melalui kanal yang diotorisasi. Jangan memberi ID/tingkat keparahan baru atau menerapkan patch siap tempel dari ringkasan saja. Verifikasi satu per satu terhadap commit, tautkan ID TD setelah deduplikasi.

Template item: ID; sumber/commit/file/simbol; kategori bukti; langkah reproduksi sintetis; expected vs actual; impact (data/role/operasi); severity dan alasan; likelihood; dependency/overlap PR; non-goals; acceptance tests; rollback; owner; status; PR/CI/runtime evidence; approval. Detail privat tinggal di kanal yang diotorisasi, GitHub hanya referensi aman.

Status siklus: intake -> verified/triaged -> planned -> in progress -> review -> sandbox accepted (bila relevan) -> approved -> closed. Blocked/deferred harus punya alasan dan keputusan pemilik. Tidak ada penutupan hanya karena PR merged atau AI menyatakan aman. Reopen jika regresi.

Ukuran progres: jumlah temuan terverifikasi/closed per severity, regression coverage alur kritis, kontrak/runtime status, perubahan dengan rollback teruji, latency berbasis baseline, serta risiko tersisa. Jangan targetkan nol baris atau nol debt tanpa evidence.
