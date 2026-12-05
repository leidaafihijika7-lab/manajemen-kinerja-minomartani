# Architecture — peta awal v1.0 RC2

Status: peta berdasarkan struktur dan source terpilih pada [baseline audit](BASELINE_AUDIT.md), bukan call graph lengkap. Jangan menganggap pemisahan file berarti isolasi modul atau transaksi.

## Konteks sistem

```text
Pengguna / role yang berwenang
  -> Web App Apps Script (doGet / HtmlService -> Index.html)
  -> google.script.run / kontrak endpoint frontend
  -> fungsi global Apps Script + helper privat
  -> kebijakan role, periode, review, poin, tunjangan
  -> Spreadsheet / konfigurasi / cache / layanan Google
  -> audit / workflow / dashboard / backup & recovery
```

Penyajian template Index dan APP_VERSION dibuktikan di awal Kode.gs. Data dan deployment aktual di luar Git; pemetaan detail caller/efek samping masih harus dibuktikan. Jangan menjalankan diagram sebagai instruksi.

| Area | File awal investigasi | Boundary yang harus dijaga |
| --- | --- | --- |
| Shell UI dan backend utama | Index.html, Kode.gs | Routing, API payload/error, session, role visibility, urutan global/reassignment |
| Kontrak dan schema | FunctionRegistry.gs, BindingAktif3B1B2.gs, GuardKontrakPraDeploy3B1B3.gs, FrontendIntegrityGuardV10.gs, SheetSchema.gs | Nama, arity, hash, versi/build, kolom/header, otorisasi |
| Review dan periode | AuditPeriode.gs, SinkronisasiCutoffPeriode.gs, HotfixPeriodeReviewC1c.gs, ReviewLewatPeriode.gs, ReviewCenterAdminV10.gs, OptimasiReviewAdmin3C1.gs, OptimasiBuildReviewAdmin3C2.gs | Cut-off, konfigurasi tersimpan, revisi, state, lock, cache |
| Tunjangan | CakupanTunjanganV02.gs, TarifTunjanganV03.gs, KoreksiAdministratifTanggalPembayaranV10.gs, TunjanganWorkflowDateBackfillV10.gs, Validasi*Tunjangan*.gs | Master tarif, klasifikasi, plafon, active batch, status dan bukti cair |
| Lifecycle | MonthlyClosingV10.gs, MonthlyArchiveV10.gs, WorkflowReminderEscalationV10.gs | Idempotency, status, trigger, hak akses dan histori |
| Observability / compliance | OperationalHealthV10.gs, MaintenanceOHICV101.gs, AuditComplianceSourceAdaptersV10.gs, ComplianceControlEvaluatorsV10.gs, ComplianceDomainRegistryV10.gs, CanonicalAuditEvidenceV10.gs, ExceptionActionCenterV10.gs, ExecutiveDashboardV10.gs, TimelineV02.gs | Evidence, akses role, freshness, fail-closed dan respons UI |
| Recovery | BackupDisasterRecoveryV10.gs, NovemberRecoveryReconciliationV10.gs | Backup, isolasi, preview read-only, audit dan rollback |
| Pengujian | tests/NovemberRecoveryReconciliationV10.test.js, .github/workflows/november-recovery-tests.yml | Fixture sintetis; GAS I/O mock bukan runtime |
| Histori | archive/, .github/prompts/, README rilis lama | Referensi, bukan runtime atau instruksi aktif |

Daftar file bukan penetapan dependency aktual. Verifikasi pada SHA yang dipin, simbol, lokasi aktual dan test yang diotorisasi. Metadata sourceLine/nomor baris historis dapat usang; nomor baris saja tidak membuktikan active binding, duplikasi atau caller. Batch B belum bagian main pada baseline ini; cek [workstream register](WORKSTREAM_REGISTER.md).

## Strategi modularisasi

- Apps Script memiliki namespace global lintas file; jangan mengandalkan urutan file arbitrer. Petakan declaration, assignment, wrapper, trigger dan caller dinamis. Jangan membuang override historis tanpa bukti active binding.
- Registry dan allowlist bukan inventaris penuh callable surface. Pisahkan kategori trigger, frontend, legacy, maintenance, diagnostics dan blocked stubs; audit pula global di luar registry serta mutator yang dikecualikan. Perlakukan efek samping unknown sebagai belum aman, lihat [trusted baseline](TRUSTED_BASELINE_POLICY.md).
- Pertahankan endpoint publik sebagai boundary stabil. Ekstraksi helper murni, terukur dan reversible diutamakan. Jika wrapper/hash berubah, hentikan paket biasa dan lakukan prosedur perubahan kontrak yang disetujui; jangan regenerasi hash otomatis.
- Pisahkan aturan murni dari I/O, state, cache, dan audit secara bertahap. Tetapkan owner schema tunggal SheetSchema.gs; jangan menggandakan definisinya.
- Untuk frontend, peta inline script/style, lifecycle, handler, template include, modal, accessibility, dan panggilan server. Jangan mengubah build/include atau attestation tanpa validasi packaging; archive tidak diikutkan.
- Google Sheets dan PropertiesService bukan transaksi atomik bersama. Untuk mutasi berisiko, dokumentasikan precondition, identitas actor, input snapshot, lock coverage, idempotency, audit, compensation, verifikasi pascatindakan dan keadaan ambigu. Jangan mengklaim lock universal.

## Handoff desain

Untuk setiap paket, catat SHA, simbol dan lokasi aktual, arah dependensi, trigger/role, input-output, side effects, data/PII classification, timeout/concurrency, invariant, test dan rollback. Tautkan ID debt. Tandai dugaan sebagai dugaan; perbarui peta melalui review, bukan tebakan.
