# Definition of Done & Approval Gates — v1.0 RC2

Setiap gate dievaluasi pada SHA yang dipin. Proposal kebijakan bukan kontrol aktif. Missing/skip/unknown bukan PASS; N/A harus memiliki alasan yang diverifikasi reviewer/pemilik. Persetujuan tidak berpindah ke SHA/target lain. Lihat [authorization](CHANGE_AUTHORIZATION_POLICY.md), [trusted baseline](TRUSTED_BASELINE_POLICY.md), [review](INDEPENDENT_REVIEW_POLICY.md) dan [testing](TESTING_STRATEGY.md).

## Gate A — Draft PR (semua pekerjaan)

- [ ] Scope/TD, branch/base/head, trusted governance record atau bootstrap docs-only, effective permissions, owner/reviewer, severity/impact/likelihood, non-goals, provenance dan workstream overlap dicatat.
- [ ] Diff sesuai izin, tidak ada data/kredensial privat atau perubahan user hilang; evidence aman, acceptance criteria, rollback dan blockers tercatat.
- [ ] Docs-only: path dokumentasi, link, baseline dan consistency/privacy; tidak ada perubahan source, workflow, schema, runtime; test/runtime tidak dijalankan dengan alasan.
- [ ] Code/config: source test direview dan diotorisasi sebelum eksekusi; characterization/negative/regression, contract/registry/allowlist/manifest delta, migration dan rollback plan sesuai matriks di bawah.
- [ ] Tidak ada merge, runtime tanpa izin atau deployment.

## Gate B — Pre-merge review

- [ ] Independent review SHA final sesuai policy; semua F-ID/TD terkait ditindaklanjuti dan blocker wajib diselesaikan. Untuk governance dan P0/P1 auth/security/finansial/recovery/integritas data, wajib reviewer manusia kompeten independen. Tidak ada self-approval.
- [ ] Workstream dan otorisasi divalidasi ulang; setiap material change setelah review memerlukan review ulang.
- [ ] Untuk governance adoption: bootstrap/record owner dan protection efektif, policy vs record cocok, keputusan privacy dan residual risk terdokumentasi privat. Jika hanya merge docs sebagai proposal sebelum adopsi, label proposal tetap berlaku dan perlu keputusan khusus; bukan penerimaan framework mengikat.
- [ ] Seluruh pemeriksaan wajib sesuai matriks lulus; untuk CI docs-only yang tidak memicu workflow, catat N/A/not run, bukan lulus.
- [ ] Owner menyetujui ready dan merge secara eksplisit, masing-masing pada SHA final dan scope yang sah. Merge tidak berarti release.

| Scope | Gate B minimum tambahan |
| --- | --- |
| Docs-only | Tidak perlu test GAS/Node/browser atau runtime artifact baru bila seluruh perubahan terbukti dokumen saja. Review isi, link, baseline, keamanan dan approval wajib. |
| Code/config tanpa perubahan artefak runtime (misalnya synthetic test/CI) | Review source test/dependency/permissions, jalankan test yang diotorisasi, bukti isolation dan expected failure paths. Runtime N/A hanya jika artefak/behavior produksi tidak berubah dan reviewer/pemilik mengonfirmasi. |
| Code/config yang dapat mengubah artefak runtime, callable surface, perilaku GAS, UI atau akses | Characterization/regression dan negative tests, sandbox runtime acceptance oleh manusia, exact guard fields, inventaris callable/registry/allowlist independen, raw artifact manifest/digest dan frontend smoke/browser, manifest/OAuth/access, role/schema/business parity, rollback drill. Tidak boleh skip karena hash tetap atau hanya helper berubah. |
| Perubahan kontrak/registry/allowlist/guard/attestation/manifest | Semua gate runtime di atas + persetujuan perubahan khusus, planned-change evidence, record baseline penerus dan test ulang independen. |
| Recovery/finansial/auth/security | Gate runtime + human reviewer independen kompeten, concurrency/idempotency/authorization negative paths, fault/ambiguity dan rollback sesuai scope. Persetujuan administratif/duplicate-payment terpisah untuk tindakan finansial. |

## Gate C — Deployment/rollback produksi (terpisah, semua kandidat release runtime)

- [ ] Maintainer manusia memverifikasi record baseline yang disahkan, SHA artefak, allowlist file runtime/packaging, raw SHA-256 digest, manifest/OAuth/web app access, versi dan target; docs/tests/archive dan data lokal yang bukan runtime dikecualikan.
- [ ] Hasil guard lengkap: keputusan === "ALLOW" && bolehDeploy === true && valid === true; sukses saja tidak cukup, missing fields atau REVIEW_REQUIRED/BLOCK berarti stop. Expected/active cocok dengan record independen. Inventaris callable/global dan allowlist, frontend manifest/digest aktual, validasiProductionSmokeFrontendV10 dan browser smoke yang diotorisasi lulus pada kandidat sandbox. Jangan menjalankan hanya berdasarkan nama fungsi; maintainer review source/side effects.
- [ ] Runtime/role/schema/business parity, backup terverifikasi, rollback drill, change window, monitoring dan owner risiko ditetapkan. Tidak ada kredensial atau tindakan produksi oleh agent.
- [ ] Approval deployment/rollback terpisah dan spesifik artefak/target oleh pemilik; pelaksana maintainer manusia. Recovery/tunjangan memerlukan persetujuan administratif, rekonsiliasi, evidence dan kontrol pembayaran ganda tersendiri.
- [ ] Pascatindakan: verifikasi health, hasil dan kondisi rollback; jika ambiguity/fail, stop dan eskalasi melalui prosedur yang diotorisasi.

## Handoff dan closure

PR/handoff: ID, base/head, scope/non-goals, risk/invariant, diff, provenance, test (command/fixture/pass/fail/skip), runtime status, privacy, rollback, dependencies, reviewer, blocker dan keputusan yang diminta. Bukti sensitif privat. Docs-only rollback adalah revert dokumentasi setelah approval, tanpa data/deploy. Setelah gate sesuai scope lulus dan disetujui, update register dengan SHA, PR, evidence, owner dan risiko residual. Untuk RC2 docs-only Gate C N/A, tidak menyatakan portal production-ready. Emergency mengikuti [prosedur khusus](EMERGENCY_CHANGE_PROCEDURE.md), bukan bypass gate wajib.
