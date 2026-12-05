# Roadmap — Technical Debt Remediation & Reliability v1.0 RC2

Rencana usulan; bukan janji durasi atau otorisasi produksi. Prioritas berbasis dampak, likelihood, blocker, kapasitas manusia dan bukti. Horizon 60–90 hari dapat dievaluasi mingguan. Scope baru berhenti jika mengganggu operasi atau kontrol yang wajib.

| Fase | Pekerjaan | Exit gate |
| --- | --- | --- |
| 0 — Stabilization (paralel) | Batch B RC2 sandbox-only; kontrol administratif Batch C terpisah | PR #8 runtime acceptance dan persetujuan terpisah; tidak ada recovery/pembayaran produksi dalam paket governance |
| 1 — Governance | Remediation F-01–F-18, review ulang, trust anchor, protection dan otorisasi | Independent re-review SHA final, reviewer manusia, keputusan privacy dan pemilik; record/protection efektif sebelum adopsi mengikat |
| 2 — Assessment | Inventaris callable/allowlist/definisi aktif, auth, manifest, data, test, dependency/workstream, performa | Register berbukti, prioritas/owner disetujui; triase keamanan privat |
| 3 — Safety net | Trusted baseline, characterization dan regression, contract CI dan secret scanning, packaging/digest | Test disetujui, evidence baseline/candidate, negative paths dan kontrol CI diverifikasi |
| 4 — Incremental remediation | Perbaikan terverifikasi prioritas tinggi; helper backend kecil; frontend terpisah | Satu PR/satu tujuan, contract parity atau paket perubahan khusus; gate sesuai scope |
| 5 — Reliability & acceptance | Concurrency/rollback, monitoring, privacy, documentation, release readiness | Sandbox dan review sesuai [DoD](DEFINITION_OF_DONE.md), persetujuan terpisah |
| 6 — Continuous maintenance | Handoff, debt review, triase regresi dan kapasitas | Evidence berkelanjutan dan residual risk tercatat |

Usulan urutan: minggu 1–2 governance/triase/stabilisasi, minggu 2–4 safety net dan perbaikan terverifikasi, bulan 2 modularisasi selektif, bulan 3 reliability/acceptance. Tidak menjanjikan penyelesaian; review mingguan. Jangan refactor area recovery secara paralel dengan PR #8. Gangguan nyata dapat diprioritaskan melalui [emergency change](EMERGENCY_CHANGE_PROCEDURE.md), tanpa bypass gate.

## Work package contract

- Branch dari baseline terpercaya, ID TD, satu penulis, reviewer terpisah, risk/severity/likelihood/impact, scope dan non-goals, test/rollback. Revalidasi [workstream](WORKSTREAM_REGISTER.md) dan perubahan base/head.
- P0/P1: read-only assessment dahulu, characterization, independent review dan human reviewer untuk domain kritis; runtime/merge/deployment mengikuti gate eksplisit. P2/P3: uji proporsional, jangan menurunkan severity demi melewati gate.
- Pecah pekerjaan menurut domain dan dependencies; satu transaksi tidak dipecah lintas PR tanpa migrasi aman. Jangan campur refactor kosmetik dengan fix finansial.
- Setelah merge yang diotorisasi, sinkronkan checkout yang diotorisasi, refresh record baseline penerus dan workstream register, verifikasi policy/izin tiap sesi. Jangan asumsikan pengaturan IDE tersinkronisasi.

Kapasitas AI dan pengaturan vendor mengikuti [AI operations runbook](AI_OPERATIONS_RUNBOOK.md) dan record privat; quality gate tidak boleh diturunkan karena kuota atau biaya.
