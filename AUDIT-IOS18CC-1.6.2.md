# iOS 18 Control Center 1.6.2 — fill slider bawah + default 23

Basis 1.6.1. Foto device radius 23: container slider r=23, tapi fill
putih tetap mask pill native r=34, kurva bawah fill menjauh dari sudut
container -> sisa hitam di sudut bawah (kepotong). Clip container tidak
bisa menambah fill.

Fix cuma fill UIView di _CCUIBaseSliderContentView: cornerRadius =
min(tileRadius, width/2), maskedCorners=12 (bawah saja), masks/clips
true. Atas fill tetap flat. roundCorners set maskedCorners=15.
Default cornerRadius 28 -> 23 (order Adnan: bawaan tile corner 23),
note prefs disesuaikan. Warna/tile/blur tidak diubah.

Verifikasi: node --check lulus; rollback 1.3.2 sha 2768d73e utuh;
Dock 1.0.8 / App Library 1.0.5 tidak berubah. Belum device-proven.
