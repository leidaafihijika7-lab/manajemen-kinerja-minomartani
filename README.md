> **Catatan tata kelola:** bagian rilis di bawah merupakan dokumentasi historis WRE RC2 (3 Oktober 2026), bukan status deployment terkini. Untuk baseline kandidat pada audit 4 Desember 2026 dan pedoman pengembangan, lihat [Baseline Audit](docs/governance/BASELINE_AUDIT.md) dan [AGENTS.md](AGENTS.md). Jangan gunakan petunjuk rilis lama sebagai izin deployment.

# Portal Kinerja Minomartani — 2026.10.03.02

Release focus: **Workflow Reminder & Escalation Engine v1.0 RC2 — Indonesian UI Clarity**.

RC2 hanya memperjelas bahasa yang terlihat pengguna. Severity backend tetap `DUE / ESCALATED / CRITICAL`, tetapi UI menampilkan **Perlu Ditindaklanjuti / Mendesak / Kritis**. Label `Scheduler` menjadi **Pemeriksaan Otomatis**, dan halaman menjadi **Pengingat Proses Kerja / Daftar Pengingat**.

Rule engine, threshold, scheduler 4 jam, cooldown 24 jam, LockService, role filtering, route tindak lanjut, dan business checksum tidak berubah dari RC1.

Lihat `PANDUAN_PEMASANGAN.txt`, `reports/TEST_REPORT.md`, dan `ROADMAP_SETELAH_WRE.md`.
