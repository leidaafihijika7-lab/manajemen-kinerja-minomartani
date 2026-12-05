# Independent Review & Provenance — v1.0 RC2

Review adalah pemeriksaan bukti, bukan persetujuan otomatis. Berlaku untuk framework governance dan perubahan P0/P1; P2/P3 memerlukan review proporsional menurut risiko. Pemilik tidak boleh memakai hasil AI sebagai pengganti keputusan manusia.

## Syarat independensi

- Reviewer tidak menulis, mengedit, atau mengarahkan detail implementasi/diff yang dinilai. Sesi dan akses terpisah, read-only, dengan scope dan SHA yang dipin. Handoff berisi requirement, bukti dan risiko; bukan kesimpulan yang harus disetujui.
- Reviewer memeriksa source/diff sendiri, mencatat metode dan batas, boleh menolak, dan tidak mengklaim test atau kontrol yang belum diperiksa. Model/vendor berbeda membantu diversitas tetapi bukan syarat cukup; model dari vendor sama dapat menjadi reviewer terpisah jika kondisi ini terbukti. Model yang berkolaborasi dalam satu orchestrator/session bukan reviewer independen atas hasil sesi itu.
- Self-review penulis selalu diberi label self-review. Jika independensi tidak dapat dikonfirmasi, laporkan sebagai belum terverifikasi dan jangan meloloskan gate.
- Untuk framework yang mengatur kontrol berisiko tinggi dan perubahan P0/P1 pada autentikasi/otorisasi, security/privacy, transaksi/tunjangan, recovery atau integritas data, reviewer manusia kompeten yang tidak menulis diff wajib menilai bukti/risiko, di samping review AI jika digunakan. Pemilik dapat menjadi reviewer hanya bila kompeten dan independen; persetujuan pemilik tetap dicatat terpisah. Jika tidak tersedia, jangan merge/release paket berisiko itu; eskalasi penugasan reviewer.

## Provenance dan laporan

Sebelum mulai: record work package, base/head, peran penulis/reviewer, tool/model (jika diketahui), ID sesi internal, pernyataan pemisahan tugas, izin dan keterbatasan. Commit/PR sertakan provenance yang akurat dan aman, misalnya trailer AI-Role, AI-Tool, AI-Session-Ref, Work-Package; gunakan referensi internal non-sensitif, jangan mengarang model/ID atau mempublikasikan percakapan. Identitas akun commit/signed commit hanya bukti akun/tanda tangan, bukan bukti siapa yang menulis atau review independen. Jika connector tidak mendukung suatu field, catat di record privat/PR dengan label keterbatasan.

Laporan: reviewed SHA, base, scope, preflight, source dan evidence, klasifikasi verified/limitation/candidate, severity/impact/likelihood, findings, keputusan per temuan, residual risk, verdict PASS / PASS WITH CONDITIONS / REQUEST CHANGES. Detail keamanan, data atau log privat hanya melalui kanal yang diotorisasi; ringkasan publik tanpa eksploit atau informasi spesifik.

REQUEST CHANGES memblokir penerimaan scope terkait. PASS WITH CONDITIONS bukan izin merge jika kondisi wajib masih terbuka. Re-review perubahan setelah koreksi pada SHA final: periksa diff terhadap SHA sebelumnya dan dampak kumulatif terhadap base; review ulang area terpengaruh, jangan reuse approval usang. Persetujuan ready/merge/release tetap milik pihak berwenang menurut [change authorization](CHANGE_AUTHORIZATION_POLICY.md) dan [Definition of Done](DEFINITION_OF_DONE.md).
