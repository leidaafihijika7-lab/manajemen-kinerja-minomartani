# Workstream Register — v1.0 RC2

Snapshot metadata GitHub pada 5 Desember 2026 sebelum commit RC2. Semua delapan PR terbuka yang ditemukan saat pemeriksaan berstatus Draft; daftar bukan pernyataan bahwa semua pekerjaan masih aktif atau telah mendapat otorisasi. Nama branch lama dan detail operasional tidak direproduksi. Pemilik harus menilai branch tanpa PR melalui inventaris privat; tidak ada cleanup otomatis.

| PR | Head snapshot | Base snapshot | Disposisi |
| --- | --- | --- | --- |
| [#9](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/pull/9) | f88431c86dbaf01327fcd983144396805a1ad5dd (sebelum RC2) | c3fa14e70f6ea0e708079319abef2436c5cc1d87 | Governance docs-only, independent re-review dan persetujuan pemilik pending; SHA RC2 aktual dari PR metadata |
| [#8](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/pull/8) | 422de066b679d3ab18eed3945b9390c917a87103 | c3fa14e70f6ea0e708079319abef2436c5cc1d87 | Batch B RC2 sandbox-only, runtime acceptance pending; prioritas operasional terpisah |
| [#6](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/pull/6) | 04fbeecc14571608997cbd19834d4fc632a3d328 | 4ae900b051200e12d6f1bdc66a09a345004dabb9 | Draft lama; triase pemilik |
| [#5](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/pull/5) | 83799edee36a3e6b4cbc408ea91dc55b5472a17f | 4ae900b051200e12d6f1bdc66a09a345004dabb9 | Draft lama; triase pemilik |
| [#4](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/pull/4) | dc53c9e11c016ac7204a85b4b59594f8b5dff8aa | b96d1de7f6f036624aad8b8f04c9d38a4d192c32 | Draft lama; triase pemilik |
| [#3](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/pull/3) | 7299ee0dffa02e94117a0815bc33180c86793470 | faf872792d4030e60ef92a8a2497f7800d13d23e | Draft lama; triase pemilik; base sama dengan head snapshot PR #2 |
| [#2](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/pull/2) | faf872792d4030e60ef92a8a2497f7800d13d23e | 4ae900b051200e12d6f1bdc66a09a345004dabb9 | Draft lama; triase pemilik |
| [#1](https://github.com/leidaafihijika7-lab/manajemen-kinerja-minomartani/pull/1) | 79dcde0ccbe1f7129b780f93822b0bf692672a6f | 4ae900b051200e12d6f1bdc66a09a345004dabb9 | Draft lama; triase pemilik |

PR #7 tercatat merged pada baseline; lihat [audit](BASELINE_AUDIT.md). Owner/reviewer aktif untuk PR lama, overlap dan status runtime belum ditetapkan oleh audit RC2; jangan melanjutkan atau menutupnya tanpa keputusan pemilik.

## Revalidation wajib

Sebelum membuat/mengubah PR: ambil metadata terkini (base/head/status), daftar PR dan branch yang terkait, diff path/simbol dan dependencies, status test dan owner, lalu tentukan overlap. Untuk overlap file bersama, schema, callable surface, guard, workflow, recovery atau data yang sama, hentikan konflik dan koordinasikan sequencing melalui pemilik. Tidak ada perubahan pada branch lain; rebase/merge/closure memerlukan otorisasi sesuai [change authorization](CHANGE_AUTHORIZATION_POLICY.md).

PR #8 dibandingkan secara statis dengan main audit: 206 binding/checksum sama, registry 237 -> 243, guard allowlist 31 -> 37; perubahan juga menyentuh workflow. PR #9 hanya dokumentasi. Tidak mengadopsi angka PR #8 pada main sebelum penerimaan terpisah. Setelah perubahan main, verifikasi ulang base/head, kontrak, registry/kategori, allowlist dan manifest; bila ada delta, gunakan record baseline penerus yang disetujui menurut [trusted baseline policy](TRUSTED_BASELINE_POLICY.md), kemudian refresh workstream register melalui PR terpisah. Snapshot historis dipertahankan.

Template record lanjutan: ID/PR, base/head, status, owner/reviewer, authorization reference, path/simbol, dependencies, overlap, risk/blocker, expected contract delta, test/runtime evidence, keputusan berikutnya dan tanggal. Gunakan nama branch netral berbasis scope/ID pekerjaan tanpa nama perangkat, pengguna, identitas, lokasi atau konfigurasi internal; jangan mengganti nama/hapus branch historis tanpa izin.
