# CC Blur Restore 1.2.7 audit

Termasuk 1.2.6: hook setBackgroundColor: hanya
MediaControlsModuleSessionView, putih/systemBackground langsung
diganti dark(op*0.5) sama seperti cat apply, guard rekursi, tanpa
walk; hook trigger hanya cat session target, bukan full walk.

Tambahan slider: brightness/volume dinaik-turunkan fill putih
stuck full. Kode 1.2.5 clearRadius(fill) tiap apply (radius 0,
masks/clips false) menyentuh fill UIView sistem. 1.2.7: fill
UIView di slider subtree tidak disentuh sama sekali
(bg/alpha/radius/clip/transform), hanya container atas gelap
yang dicat. Oval fill dari sistem, dibiarkan asli.

Belum device-proven.
