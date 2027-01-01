# iOS 18 Control Center 1.6.3 — fix fill slider kepotong saja

Order Adnan 2027-01-01: basis kode 100% v1.6.0, fitur custom corner
tetap ada, cuma fix brightness/volume fill putih bawah kepotong pas
custom corner 23 (sisa hitam sudut bawah). Sisanya tidak boleh diubah.

Diff dari 1.6.0 (cuma ini):
- `roundCorners`: view tall (height > width x1.5, stack slider 68x151)
  radius = `min(tileRadius, width/2)` + `maskedCorners=15`. Di 1.6.0
  stack slider dapat m/2 = pill 34, mengabaikan slider corner radius.
  Circle/DND/tile persegi persis 1.6.0.
- Fill UIView di `_CCUIBaseSliderContentView`: cornerRadius =
  `min(tileRadius, width/2)`, `maskedCorners=12` (bawah saja), atas
  tetap flat. Di 1.6.0 radius 0 + mask pill native r=34, jadi di
  radius 23 kurva bawah fill menjauh dari sudut container.
- Header/log versi → 1.6.3. Prefs persis 1.6.0 (default cornerRadius
  tetap 28), warna/alpha/blur/hook tidak diubah.

Verifikasi: `node --check` lulus; package 1.6.3 sha256
`be5d35682d369d9dae72688f6ea1c20385db740fc4c1702e710a77a95b9399c5`.
Rollback 1.6.0 (`f19ca788...`) + 1.3.2 (`2768d73e...`) tetap ada.
Dock 1.0.8 (`36c6e2ad...`) / App Library 1.0.5 (`28a56149...`)
tidak diubah. Belum device-proven.
