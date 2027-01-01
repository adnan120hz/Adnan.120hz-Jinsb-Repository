# iOS 18 Control Center 1.6.1 — brightness/volume ikut corner radius

Basis: 1.6.0 (custom corner radius work di tile, slider brightness/volume
tidak ikut berubah).

Mekanisme terbukti (probe log device, iOS 27.0.1):
- Stack slider 68x151: CCUIContentModuleContentContainerView (r=34 native)
  > CCUIContinuousSliderView > _CCUIBaseSliderContentView x4 > fill UIView
  (frame height = value) > MTMaterialView 68x151 r=34.
- Penyebab 1.6.0: `roundCorners` memberi `m <= 80 ? m/2 : tileRadius`,
  slider min dimension 68 → pill 34 terus, nilai slider diabaikan.

Fix minimal (cuma `roundCorners` + komentar fill):
- View tall (height > width x1.5, yaitu stack slider) sekarang radius =
  `min(tileRadius, width/2)` — ikut nilai corner radius yang sama,
  cap 34 di slider 68pt.
- Semua layer terpaint di stack (module container, ContinuousSlider,
  BaseSliderContentView x4) dapat radius + masksToBounds yang sama.
  Fill putih tetap radius 0 (atas flat, tidak oval) dan ter-clip mask
  container-nya, jadi sudut bawah fill match persis container,
  tidak ada sisa hitam.
- DND/Focus lebar (151x68) dan circle (68x68) tetap m/2; tile persegi
  tetap tileRadius. Warna/alpha/blur/hook tidak diubah.
- Catatan default: default cornerRadius tetap 28; di 1.6.1 nilai itu
  sekarang juga berlaku ke slider (sebelumnya pill 34), jadi slider
  default sedikit kurang bulat dari 1.3.2. Geser ke 34 = pill persis.

Verifikasi: node --check lulus; package 1.3.2 rollback sha utuh
(2768d73e…); Dock 1.0.8 (36c6e2ad…) / App Library 1.0.5 (28a56149…)
tidak berubah. Belum device-proven.
