# Trusted Governance & Release Baseline Policy — v1.0 RC2

Status: rancangan kontrol, bukan bukti bahwa record eksternal, tanda tangan, protected main, atau CI baru sudah tersedia. Lihat [baseline audit](BASELINE_AUDIT.md) dan [review disposition](REVIEW_DISPOSITION_RC2.md).

## Otoritas dan bootstrap

1. Pemilik yang terverifikasi menetapkan governance record di penyimpanan institusi yang terpisah dari repository dan tidak dapat ditulis oleh agent implementasi/reviewer. Minimal pemilik dan penjaga record berwenang, audit perubahan, akses minimal, backup dan pemulihan. Jangan menyimpan lokasi, identitas sensitif, private key, atau bukti privat di PR publik.
2. Sebelum adopsi pertama, karena main belum memuat framework, pemilik menetapkan record bootstrap: repo, SHA base, SHA dokumen proposal yang boleh dibaca, scope read-only/docs-only, expiry, pembatasan dan tindakan yang diizinkan. Tidak mengaktifkan policy kandidat secara otomatis. Setiap revisi yang diotorisasi memiliki target SHA; review final dilakukan pada SHA baru tanpa menerima perubahan izin dari diff itu sendiri.
3. Setelah review dan persetujuan, pemilik menetapkan governance SHA/digest yang sah. Versi governance di main yang terlindungi harus cocok dengan record luar repo. Branch protection/ruleset, review wajib dan pemeriksaan yang berlaku diverifikasi melalui paket terpisah; jangan mengklaim kontrol aktif sebelum terbukti. Bila protection belum efektif, framework belum dapat dinyatakan mengikat untuk pekerjaan kode; hanya bootstrap docs/read-only dengan otorisasi terbatas. Merge docs-only sebagai proposal memerlukan keputusan tersendiri, bukan jalan pintas adopsi.
4. Setiap sesi membandingkan SHA/digest AGENTS.md dan seluruh file governance yang berlaku pada branch dengan versi otoritatif. Jika beda, tidak dapat diverifikasi, atau agent tidak memuat aturan, stop tindakan perubahan; review diff policy hanya bila diberi scope khusus. Aturan branch tidak memperluas otorisasi dari luar repo. Kegagalan akses record bukan alasan mengganti expected dengan nilai dari candidate.

## Record dan verifikasi

Record otoritatif disimpan/ditandatangani atau disahkan pemilik secara dapat diaudit melalui mekanisme organisasi yang terverifikasi, oleh manusia yang bukan agent penulis. Pemeriksa menggunakan salinan read-only yang disahkan. Signed tag/release dapat menjadi bukti pelengkap bila signer, fingerprint, SHA dan kebijakan immutability diverifikasi dengan kanal terpisah; tag yang dapat diubah agent bukan trust anchor.

| Field wajib | Keterangan |
| --- | --- |
| Record ID, type, status, predecessor | Governance, bootstrap atau release; proposed/approved/superseded/revoked; versi sebelumnya dipertahankan |
| Repo, commit/tree SHA, APP_VERSION bila release | Pin kandidat tepat; status runtime dicatat terpisah |
| Governance manifest | Path + SHA-256 raw bytes setiap policy otoritatif |
| Binding record | Jumlah, daftar nama/arity/hash expected, algoritma normalisasi dan aggregate checksum |
| Registry record | Daftar nama/kategori, jumlah, digest; alias/stub dan kewajiban otorisasi |
| Allowlist record | Daftar persis setiap nama, kategori, tujuan, signature/digest source terpisah, kelas efek samping (read-only/write/unknown), gate role, risiko, test, justifikasi, owner dan kondisi evaluasi ulang |
| Runtime/source/package manifest | Path, size, SHA-256 raw bytes; versi dan digest artefak backend/frontend, manifest/OAuth/scope dan deployment settings disimpan privat jika sensitif |
| Evidence dan approvals | Reviewer, metode verifikasi, hasil test, risk/rollback, identitas pemberi keputusan, tanggal/waktu, expiry dan audit trail |

Untuk digest daftar, gunakan format yang didokumentasikan dan konsisten: UTF-8, urutan ordinal nama/path, separator LF, schema versi eksplisit; tolak duplikasi dan ambiguity, cantumkan aturan escaping. File manifest raw menggunakan bytes asli (tanpa normalisasi newline/whitespace). Rekam algoritma dan versi alat. Jangan menghitung expected dari kandidat tanpa verifikasi independen terhadap perubahan yang diotorisasi. Jangan menyimpan self-referential digest di file yang di-hash sebagai trust anchor.

## Kontrol allowlist dan perubahan baseline

Baseline historis audit: 206 binding, 237 registry, 31 pengecualian guard (28 governance tools + 3 maintenance), dengan kategori efek samping yang tidak semuanya read-only. Dua fungsi maintenance memiliki operasi tulis secara statis; detail implementasi dan bukti keamanan ditangani privat. Kandidat PR #8 menambah enam nama pada registry dan allowlist, bukan perubahan baseline binding yang telah diterima.

Allowlist hanya mengecualikan nama dari pemeriksaan tertentu; tidak menjamin hash/arity, otorisasi atau keamanan. Setiap penambahan, penghapusan, perubahan kategori, implementasi, role, atau side effect pada fungsi yang dikecualikan adalah perubahan khusus. Tidak ada wildcard, pengecualian kategori massal, perluasan karena test gagal, atau silent reclassification. Usulan harus memiliki exact set delta, alasan per nama, pemeriksaan source/caller/side effect, digest dan regression/negative test; perubahan finansial, auth atau writer kritis wajib reviewer manusia independen. Jangan menjalankan writer sebagai bagian pemeriksaan guard. Kontrol hash coverage yang belum terimplementasi tetap TD-014.

Sebelum pergantian baseline: pertahankan record sebelumnya; otorisasi kontrak/registry/allowlist/manifest delta; verifikasi kandidat dan planned-change guard (REVIEW_REQUIRED bukan izin release); hitung expected baru melalui proses independen yang disahkan pemilik, bukan menyalin hasil runtime; bekukan record penerus; ulangi guard, manifest, test dan review pada kandidat final. Jika SHA berubah, ulangi persetujuan yang terpengaruh. Rujuk [change authorization](CHANGE_AUTHORIZATION_POLICY.md), [testing](TESTING_STRATEGY.md) dan [approval gates](DEFINITION_OF_DONE.md).

Record eksternal yang belum dibuat atau tidak dapat diverifikasi memblokir penggunaan baseline sebagai trust anchor. RC2 docs-only tidak membuat, menandatangani, atau mengaktifkan record tersebut.
