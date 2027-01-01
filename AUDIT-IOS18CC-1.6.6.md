# iOS 18 Control Center 1.6.6 — drag flicker fix

Video Adnan 2027-01-01: drag kebanyakan rapi, sesekali
(~2.4s/4.7s/7.1s) sudut hitam muncul lagi sesaat di bawah
slider lalu normal. Reset radius itu tidak lewat
layoutSubviews slider (hook 1.6.5 pasti menangkap di pass yang
sama): native mengembalikan radius layer material fill ke 34
langsung (jalur animasi value/layer) di antara layout pass.

Fix cuma itu: clamp di setter CALayer sendiri.
- hook CALayer setCornerRadius: — hanya layer MTMaterialView
  ukuran fill slider (68x151) dan fill UIView di bawah
  _CCUIBaseSliderContentView; nilai di atas tileRadius
  dipotong ke min(tileRadius, width/2).
- hook CALayer setMaskedCorners: — material tetap 15,
  fill tetap 12.
Sisanya persis 1.6.5: prefs, warna/alpha/blur, tile/circle/DND
tidak diubah. Rollback 1.6.5/1.6.0/1.3.2 tetap ada.
Dock 1.0.8 / App Library 1.0.5 tidak diubah. Belum device-proven.
