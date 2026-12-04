# Baseline & Documentation Audit — v1.0

Tanggal audit: 4 Desember 2026. Status: audit statis awal, bukan sertifikasi runtime atau audit keamanan menyeluruh.
Ref: [main c3fa14e](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/commit/c3fa14e70f6ea0e708079319abef2436c5cc1d87).
Git tree: 10ce4d0e091fe17a289db581f4a289dece7558e3. Inventaris tree tidak truncated: 65 blob, 44 file .gs, 3 file .html (dua di archive), satu workflow Actions. Ukuran blob Kode.gs 893.720 byte; Index.html 1.163.650 byte. Ukuran bukan ukuran kompleksitas siklomatik.

## Baseline teknis yang terverifikasi dari source

| Item | Nilai / bukti |
| --- | --- |
| APP_VERSION kandidat | 2026.10.05.01 pada [Kode.gs](../../Kode.gs) |
| Registry | 3B1B1x-2026.10.05.01 pada [FunctionRegistry.gs](../../FunctionRegistry.gs) |
| Binding | 3B1B2ah-2026.10.05.01 pada [BindingAktif3B1B2.gs](../../BindingAktif3B1B2.gs) |
| Guard | 3B1B3ad-2026.10.05.01 pada [GuardKontrakPraDeploy3B1B3.gs](../../GuardKontrakPraDeploy3B1B3.gs) |
| Total expected | 206 |
| Checksum expected | 24414c4797d36b0a4d0eba30b341260795a9a43b935aaa91fcc401609de33dc8 |
| Frontend build ID | PSFIG-2026.10.05.01-423da779a13c pada [FrontendIntegrityGuardV10.gs](../../FrontendIntegrityGuardV10.gs) |
| Frontend fingerprint expected | 423da779a13c8d7fa73c418a06ad85aa5a2e88863c9d2b41c8f6b04cecac8493 |

Pemeriksaan: 156 entri JSON awal ditambah 50 nama literal pada rangkaian patch binding; 206 nama unik, tidak ada nama ganda pada inventaris literal tersebut. Konstanta checksum binding dan guard identik. Ini bukan eksekusi fungsi atau perhitungan ulang hash dari fungsi runtime. Nama, arity dan source hash aktual harus diverifikasi melalui guard pada kandidat yang benar; frontend attestation juga harus cocok. Jangan mengganti angka expected dengan hasil runtime.

Pemeriksaan silang statis (review lanjutan): 237 nama literal unik di registry; 206 nama baseline dan 31 nama tambahan pada allowlist guard. Seluruh nama baseline ada di registry; tidak ditemukan nama registry di luar kedua himpunan maupun nama allowlist yang tidak terdaftar. Metadata mencatat 15 target dengan lebih dari satu occurrence; ini bukan 15 bug terkonfirmasi. Himpunan literal tidak membuktikan seluruh definisi runtime atau urutan binding aktual. Guard tidak menginventaris seluruh global callable di luar registry. Normalisasi hash sumber merapatkan whitespace; persamaan hash tersebut bukan persamaan byte source mentah atau bukti kesetaraan perilaku. Attestation frontend yang ada membandingkan metadata statis; bukan hash ulang isi HTML yang benar-benar disajikan. Lihat [testing strategy](TESTING_STRATEGY.md) untuk pemeriksaan tambahan.

Tidak ada akses ke deployment, Google Sheets, Script Properties, data pegawai atau konfigurasi aktif. Versi kode kandidat di Git tidak menyatakan versi yang sudah dideploy.

## Audit dokumentasi

| Sumber | Temuan | Disposisi |
| --- | --- | --- |
| [README](../../README.md), [DEPLOYMENT](../../DEPLOYMENT.md) | Release WRE RC2 Oktober, deployment mencatat 189 binding, berbeda dari kandidat 206 | Pertahankan histori; beri penanda dan tautan audit, jangan gunakan checksum lama untuk release baru |
| [README November](../../README_NOVEMBER_RECOVERY_V10.md), [report Batch A](../../reports/NOVEMBER_RECOVERY_TEST_REPORT.md) | Read-only, fingerprint privat, guard eksplisit, test runtime terpisah; report menyatakan native CI perlu konfirmasi | Catat bukti CI di bawah; jangan mengedit histori atau menyatakan acceptance baru |
| [Audit duplikasi Juni](../../.github/prompts/audit_duplikasi_fungsi_portal_kinerja.md) | Mengandung kandidat duplikasi dan rekomendasi pada snapshot lama | Bukti historis, bukan daftar fungsi yang boleh dihapus; ulangi mapping pada commit terkini |
| [Rencana refactoring terdahulu](../../.github/prompts/plan-manajemenKinerja.prompt.md) | Ukuran dan nama file lama, beberapa pekerjaan ditandai selesai | Validasi ulang sebelum membuka/mengulang pekerjaan; jangan mengeksekusi instruksinya otomatis |
| [Tarif V03](../../README_TARIF_V03.md), [CGT/dashboard](../../README_CGT_DASHBOARD_V02.md) | Riwayat perubahan tarif dan cakupan; RC3 supersedes bagian tarif historis RC2 | Jadikan skenario regresi setelah verifikasi; bukan otorisasi mengganti tarif |
| [Pasal 33](../../README_KOREKSI_PASAL33_2026.08.27.02.txt), [sinkronisasi periode](../../README_SINKRONISASI_PENGATURAN_PERIODE_v0.1.txt), [koreksi batch](../../README_KOREKSI_BATCH_TUNJANGAN_v0.1.txt) | Aturan historis dan petunjuk operasi berisiko | Ekstrak invariant yang perlu diuji, jangan mengulang instalasi/pemulihan historis |
| [Archive README](../../archive/README.md) | Salinan frontend lama bukan runtime | Jangan deploy, jangan anggap sebagai caller aktif |
| Referensi dokumen | README menyebut PANDUAN_PEMASANGAN.txt, reports/TEST_REPORT.md, ROADMAP_SETELAH_WRE.md; tidak ditemukan pada tree audit | Cari sumber resmi terpisah; jangan membuat isi yang tidak diketahui |
| Pedoman agent | Tidak ada AGENTS.md pada main sebelum framework | Tambahkan satu entrypoint governance |
| Artefak historis lainnya | Terdapat dokumen biner dan dokumentasi lama | Tidak semua isi dibaca; inventaris/triase privat sebelum distribusi lebih lanjut |

Repository teridentifikasi **public** melalui metadata GitHub. Sebagian dokumentasi historis memuat contoh operasional yang perlu ditinjau secara privat untuk risiko data pribadi/keuangan. Jangan mengulang isinya, memperbanyak identitas, atau mengunggah log aktual ke issue/PR. Pemilik perlu mengkaji visibilitas, klasifikasi, dan histori publik secara terpisah. Tidak ada perubahan visibilitas, penghapusan histori, maupun akses pada paket ini.

## Bukti GitHub dan workstream aktif

- [PR #7 Batch A RC2](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/pull/7) merged; merge commit sama dengan baseline di atas. [CI 46632500994](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/actions/runs/46632500994) completed/success untuk 26703ca9c58def58a083681facf81cb76f638ae8; PR mencatat 11/11 native Node dan 24/24 synthetic self-checks. Bukan rerun audit ini.
- [PR #8 Batch B RC2](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/pull/8) Draft/open/unmerged pada audit; head 422de066b679d3ab18eed3945b9390c917a87103. [CI 46866753465](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/actions/runs/46866753465) completed/success; PR mencatat 37/37 native Node (26 Batch B + 11 Batch A) dan 10/10 synthetic self-checks. Runtime acceptance masih pending. Jangan mengubah PR atau branch tersebut di paket governance.
- Workflow main [november-recovery-tests.yml](../../.github/workflows/november-recovery-tests.yml): pull_request path-filter lima file, workflow_dispatch, contents: read, checkout persist-credentials:false, Node 22, perintah node --test. Tidak ada step deploy. PR dokumentasi murni tidak cocok path filter; tidak muncul CI bukan bukti test lulus.
- Metadata branch main protected=false dan endpoint rulesets mengembalikan daftar kosong pada audit. Tidak mengklaim semua kebijakan organisasi telah diperiksa; usulkan perlindungan branch/review/checks secara terpisah. Jangan mengubah setting tanpa persetujuan.

## Batas audit / tindak lanjut

Tree baseline tidak memuat appsscript.json atau .claspignore yang terlacak. Ini bukan bukti manifest/aturan packaging runtime tidak ada. Inventaris artefak release aktual dan pengecualian file docs, test, archive serta data lokal harus diverifikasi maintainer sebelum release; jangan membuat atau mengubah konfigurasi deployment pada paket docs-only.

Source registry/binding/guard, schema, frontend guard, cuplikan backend/frontend dan dokumen terkait diperiksa; bukan pembacaan setiap fungsi, semua file historis atau analisis AST/call graph lengkap. Tidak ada test yang dijalankan ulang dalam audit ini, akses lokal atau runtime. Tidak ada temuan dari Gemini yang dianggap terverifikasi tanpa bukti source pada SHA tertentu. Catat pekerjaan lanjutan di [Technical debt register](TECHNICAL_DEBT_REGISTER.md). Revalidasi setiap klaim sebelum remediation.
