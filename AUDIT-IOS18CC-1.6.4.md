# iOS 18 Control Center 1.6.4 — pil putih slider full ke bawah

Adnan 2027-01-01: 1.6.3 hasil masih sama. Hitamnya jadi kotak
(radius custom 23), pil putih bawah tidak ikut kotak. Pil putih
difullin ke bawah mengikuti corner yang diubah.

Penyebab 1.6.3 tidak ngefek (probe log 0C925FA1, SLIDER dump):
hierarki slider = CCUIContinuousSliderView > _CCUIBaseSliderContentView
x4 > fill UIView (frame 0,68.33,68,82.67, r=0, clip/mask=true) >
MTMaterialView (0,-68.33,68,151, r=34). Bentuk putih adalah
MTMaterialView pill r=34; fill UIView hanya clip persegi. Memberi
cornerRadius 23 ke clip (1.6.3) tidak bisa MENAMBAH putih ke sudut:
irisan clip r23 dengan kurva material r34 = kurva material yang
sama, sudut hitam tetap. Radius harus di materialnya sendiri.

Fix 1.6.4 (cuma ini, basis 1.6.3/1.6.0, sisanya tidak diubah):
- Branch baru `MTMaterialView && inSlider` (width>=60):
  cornerRadius = min(tileRadius, width/2), maskedCorners=15,
  masks/clips true. Di radius 23 kurva bawah material = kurva
  container, putih full sampai sudut bawah; kurva atas material
  di atas frame fill, jadi atas pil tetap flat.
- Header/log versi -> 1.6.4. Prefs persis (default cornerRadius
  28), warna/alpha/blur/hook/tile/circle/DND tidak diubah.

Verifikasi: node --check lulus; package 1.6.4 sha256
94ce6e63b2181d29c62a4da6210ba8301b022fa4411c24d6a2ceb9c5383427a8.
Rollback 1.6.0 (f19ca788...) + 1.3.2 (2768d73e...) tetap ada.
Dock 1.0.8 (36c6e2ad...) / App Library 1.0.5 (28a56149...)
tidak diubah. Belum device-proven.
