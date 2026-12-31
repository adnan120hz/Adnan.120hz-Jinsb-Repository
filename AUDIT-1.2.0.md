# Audit probe log bersih 2026-12-31 18:15 -> 1.2.0

Log 2927 baris. CC Blur dimatikan baris 2735-2737, probe loaded lagi
2780, dump bersih BEGIN #1 baris 2788, END baris 2927. Isi dump:
EXP0 expanded music + EXP1 expanded connectivity. Slider/Focus
expanded tidak ada di dump bersih ini (cap printed=121), jadi tidak
diubah.

## Hierarki asli terbukti
- Sheet root CCUIContentModuleContentContainerView 317x649,
  bg systemBackgroundColor alpha=0, r=30.2 (EXP0/EXP1 up0).
- Superview CCUITouchPassThroughView 317x649 bg hitam alpha=0 / nil,
  CCUIPodLayoutView 317x649 a=0 bg=nil r=30.2.
- Music: MediaControlsModuleSessionView 317x566 bg
  systemBackgroundColor opaque r=30.2; BackdropView 317x566 a=0.
- Connectivity card: CCUIControlTemplateView 317x68 r=34 dan
  151x151 r=30.2, bg systemBackgroundColor; child UIView full-frame
  putih a=0. RoundButton state UIView putih a=1 r=half.

## Mekanisme
Sheet dan ancestor-nya transparan asli. 1.1.9 mencat root dark(0.42)
+ TouchPassThrough/PodLayout dark(0.21) + card dark(0.21) bertumpuk
di seluruh sheet: hitam/abu pekat, blur mati, sudut sheet ikut
di-clip r=28. Putih card berasal dari bg template/session sendiri.

## Satu perubahan 1.2.0
Root >250pt = sheet expanded: ancestor container/TouchPassThrough/
PodLayout tidak dicat dan tidak di-round. Leaf card/session/round
button tetap persis 1.1.9. Main tile (151) tidak berubah.
