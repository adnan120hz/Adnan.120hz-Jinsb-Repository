# Audit probe log 2026-12-31 18:08 -> 1.1.9

## Log yang diterima
File 1620 baris adalah log penuh jinsb. Probe 1.0.5 baru `loaded` di baris 1614,
belum ada satu pun dump expanded setelahnya. Jadi hierarki expanded
connectivity/music/slider/Focus BELUM terbukti dari log ini; bagian itu
tidak diubah. Yang kurang: enable Probe 1.0.5, expand satu-satu tunggu 6 dtk,
kirim log sesudahnya.

## Bukti dari log lama di file yang sama
- Probe: container 151x151 > CCUITouchPassThroughView > CCUIPodLayoutView >
  CCUIRoundButton 54.67/24.67, di dalamnya UIView full-frame alpha=1
  (state background putih) + alpha=0 + UIImageView glyph. Tidak ada
  MTMaterialView.
- Slider 68x151 > _CCUIBaseSliderContentView bertumpuk > UIView fill
  0,94.33,68,56.67 (bukan full-frame, tidak disentuh 1.0.4).
- `musicRoots=0` di semua baris CCBlur; hook error: SpringBoard has no
  class MRUControlCenterView / CCUIContentModuleContainerView. Music
  ditangani lewat container walk, bukan class MRU.
- 1.0.4: `roots=40 found=219 faded=144`. Root tumpang tindih:
  13 container + 11 button + 8 roundbutton + 4 slider + ... RoundButton
  x8 sudah di dalam walk container, jadi subtree-nya dicat dua kali
  -> hitam pekat/abu bertumpuk.

## Satu perubahan 1.1.9
Hapus `CCUIRoundButton` dari daftar root apply(). RoundButton tetap
tercapai lewat container walk (fade alpha state background sama persis).
Tidak ada perubahan warna/alpha/radius/interval lain.
