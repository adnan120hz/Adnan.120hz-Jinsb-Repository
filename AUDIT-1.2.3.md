# CC Blur Restore 1.2.3 audit

Device 1.2.2: expanded music sisa overlay kelebihan di atas+bawah sheet.
Clean probe log EXP0: sheet 317x649, session
MediaControlsModuleSessionView 317x566 di tengahnya; selisih 83pt
strip atas/bawah tidak tertutup session.

View yang masih dicat full-sheet: CCUIContentModuleContainerView
(root 317x649, di daftar CONTAINERS tapi tidak masuk pengecualian
sheetAncestor 1.2.0). Di area session tertutup cat session, yang
kelihatan cuma strip atas/bawahnya.

Fix 1.2.3: ModuleContainer ukuran sheet (>250pt lebar) tidak dicat
lagi dan sisa cat <=1.2.2 dibersihkan (alpha 0). Session tetap satu
lapis soft, connectivity/main tile (151pt) tidak berubah.

Belum device-proven.

## 1.2.4
Main: volume fill putih atasnya oval fluid, brightness rata.
Radius/clip kita kena ke fill UIView slider (termasuk MTMaterialView
di dalamnya). 1.2.4: di dalam slider subtree tidak ada radius/clip,
sisa radius lama dibersihkan; fill putih rata atas persis brightness.
Lainnya tidak diubah.
