# Roadmap — Technical Debt Remediation & Reliability v1.0

Rencana usulan, bukan janji durasi atau otorisasi produksi. Prioritas berbasis risiko, kapasitas manusia, kuota AI dan acceptance runtime. Horizon 60–90 hari dapat dievaluasi mingguan; hentikan scope baru jika ada risiko P0, pekerjaan operasional atau masalah keamanan perangkat.

| Fase | Pekerjaan | Exit gate |
| --- | --- | --- |
| 0 — Stabilization (paralel, prioritas operasional) | Batch B RC2 sandbox-only, verifikasi keamanan perangkat, kontrol Batch C terpisah | PR #8 tidak di-merge sebelum runtime dan persetujuan; tidak ada recovery/pembayaran produksi |
| 1 — Governance | Review framework, source hierarchy, data handling, branch/PR, approval, preflight agent | Review independen SHA final dan persetujuan pemilik; keterbatasan teknis tercatat, kebijakan repo diputuskan terpisah |
| 2 — Assessment | Call graph, aktif vs legacy, inventory test, security/data/latency triage, validasi temuan Gemini | Register berbukti dan prioritas disetujui; mapping per work package |
| 3 — Safety net | Characterization dan regression untuk endpoint/policy kritis, fixture sintetis, CI path/check | Evidence sebelum/ sesudah, failure paths, persetujuan test strategy |
| 4 — Incremental remediation | Patch kritis dulu, kemudian helper backend kecil; frontend terpisah, performance terukur | Satu PR/satu tujuan; contract parity atau paket perubahan khusus; no unapproved effects |
| 5 — Reliability & acceptance | Concurrency/rollback, monitoring, privacy, documentation, release readiness | Sandbox + independent review sesuai risiko, pemilik approve, rollback terdokumentasi |
| 6 — Continuous maintenance | Handoff, review debt, triage regresi, capacity/kuota | Evidence berkelanjutan, pekerjaan belum selesai tetap tercatat |

Usulan window: minggu 1–2 governance/triase/stabilisasi; minggu 2–4 safety net dan perbaikan terverifikasi prioritas; bulan 2 modularisasi selektif; bulan 3 reliability dan acceptance. Bergeser jika Batch B, keamanan, atau pengujian tidak selesai; jangan refactor area recovery secara paralel dengan PR #8. P0 yang terverifikasi boleh dipercepat dalam paket tersendiri tanpa menunggu fase berikutnya.

## Work package contract

- Branch dari SHA yang disetujui; ID TD, satu owner implementasi, reviewer berbeda, scope/non-goals, risk tier, invariants, test dan rollback sebelum perubahan.
- P0/P1 bisnis/security: audit read-only, characterization, review independen, sandbox runtime bila menyentuh GAS/behavior, persetujuan pemilik terpisah untuk merge dan deployment.
- P2/P3: uji proporsional dan review; jangan menurunkan kategori hanya untuk melewati gate.
- Pecah pekerjaan besar berdasarkan domain dan dependensi; jangan membagi satu transaksi lintas PR tanpa desain migrasi aman. Jangan menyatukan refactor kosmetik dengan fix finansial.
- Setelah merge yang diotorisasi, setiap checkout yang diotorisasi mengambil commit terbaru melalui Git; jangan menulis langsung di main, jangan menganggap pengaturan IDE tersinkronisasi. Revalidasi baseline penerus, status PR aktif dan instruksi tiap sesi.

## Kapasitas AI

Gunakan ChatGPT untuk desain; Codex/Gemini/Sonnet untuk implementasi terarah; Opus atau model lain yang tidak menulis diff untuk review kritis. Pantau kuota lima jam dan mingguan per kelompok yang tersedia, bukan anggapan jumlah token. Catat konsumsi per pekerjaan dan hasil; jangan membeli layanan tambahan otomatis. Prioritaskan bukti, bukan penggunaan semua model. Jika kuota habis, lanjutkan pekerjaan non-AI atau kanal yang masih tersedia; jangan melewati quality gate.
