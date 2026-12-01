# Batch A — Test report RC1
Pengujian pra-review menggunakan data sintetis. Tidak ada database atau kredensial produksi dalam test.
- Self-test: 17 pemeriksaan (baseline, perbedaan, identitas batch, overlap, plafon, pembayaran, batas waktu).
- Node test suite: 5 test group (self-test; akses; fail-closed; pembacaan langsung; proyeksi).
- Pengujian langsung Apps Script, preflight registry/binding dan pembandingan dengan baseline privat masih wajib dilakukan oleh maintainer. Tidak ada klaim lulus produksi.
- Tidak ada data pribadi atau nominal aktual dalam fixture.
