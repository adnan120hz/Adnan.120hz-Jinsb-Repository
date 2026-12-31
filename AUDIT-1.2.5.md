# CC Blur Restore 1.2.5 audit

Foto: music atas bayangan overlay, render lama, awal putih.
Log bersih EXP0: sheet 317x649, session 317x566. Log Blur-on EXP0:
MediaControlsModuleView 317x649 + RoutePickerSessionsView 317x649
bg 0.08 alpha 0.42 (cat kita, isMusicBg "media"), session tertutup
di tengah, strip atas/bawah = bayangan overlay. 1.2.5: dua ancestor
itu dibersihkan alpha 0, tidak dicat.

Render lama dari kode 1.2.4: roots tumpang tindih (ContentContainer
berisi ModuleContainer/ButtonModule/Slider) di-walk ulang tiap root
depth 10 tiap 1 detik + hook, plus musicWalk 4 class depth 10
(musicRoots=0 di log). 1.2.5: visited dedupe per apply, musicWalk
dan root MRU dibuang.

Icon aktif: log EXP1 state berwarna bg systemBlue/Orange/GreenColor,
state putih UIExtendedGrayColorSpace 1 1. 1.2.5: bg berwarna tidak
di-fade, alpha dikembalikan 1 (warna asli); hanya putih/abu di-fade.

Slider oval saat full: inSlider tidak pernah diset di walk 1.2.4,
clearRadius tidak jalan; fill parsial bukan full-frame juga lolos.
1.2.5: inSlider diset, semua UIView di slider subtree radius
dibersihkan tiap apply termasuk fill full.

Belum device-proven.
