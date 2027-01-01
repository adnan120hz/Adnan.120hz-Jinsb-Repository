# iOS 18 Control Center 1.6.5 — radius slider tetap pas drag

Adnan 2027-01-01: 1.6.4 finally approve. Sisa bug: pas
brightness/volume dinaik-turunin (drag) pil putih balik pill
kepotong (foto2), pas berhenti normal lagi (foto1).

Penyebab: native slider layout me-reset cornerRadius
MTMaterialView fill ke r=34 native tiap layout pass selama drag.
apply() cuma jalan interval 1 detik, jadi kalah selama drag dan
baru bener lagi setelah berhenti (apply berikutnya).

Fix 1.6.5 (cuma ini, sisanya persis 1.6.4):
- Hook `layoutSubviews` di `CCUIContinuousSliderView` +
  `_CCUIBaseSliderContentView` saja. Setelah orig() (reset native
  selesai), re-apply radius 1.6.4 yang sama ke subtree slider itu
  sendiri: material min(tileRadius, width/2) maskedCorners 15,
  fill clip maskedCorners 12, stack tall roundCorners. Guard
  re-entrancy, cek enabled. Bukan full walk (1.0.8 layout hook
  berat karena walk semua), tidak ada paint/warna berubah.
- Header/log versi -> 1.6.5. Prefs persis, tile/circle/DND/
  warna/alpha/blur tidak diubah.

Verifikasi: node --check lulus; package 1.6.5 sha256
0e5d708d3cbe64e39c70f411e8b8d3b14f20d1015384394687b191a5662f1f3c.
Rollback 1.6.4/1.6.0/1.3.2 tetap ada. Dock 1.0.8 (36c6e2ad...) /
App Library 1.0.5 (28a56149...) tidak diubah. Belum device-proven.
