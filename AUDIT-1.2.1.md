# Audit expanded music -> 1.2.1

Foto 1.2.0: expanded music hitam pekat, lalu frame abu. Connectivity
expanded approve, tidak disentuh.

## Bukti log bersih (Blur off, EXP0)
- Sheet root 317x649 bg systemBackground alpha=0, r=30.2.
- MediaControls.MediaControlsModuleSessionView 317x566,
  bg systemBackground alpha=0 (bukan opaque), r=30.2.
- MRUCrossfadeImageView 336x336 a=0.55 bg=nil.
- UICollectionView 317x545 bg hitam alpha=0.
- MediaControls.BackdropView 317x566 a=0 bg=nil.

## Mekanisme
1.2.0 mencat session dark(0.42) + CrossfadeImageView dark(0.42)
(a=0.55) + BackdropView dark(0.42) lewat cabang isMusicBg:
lapisan gelap bertumpuk di area yang sama = hitam pekat, dan
radius asli 30.2 ditimpa 28.

## Satu perubahan 1.2.1
Di sheet expanded, session view dicat satu lapis soft saja
(dark op*0.5, sama seperti card connectivity), radius asli
dipertahankan, descendant music-bg di dalam session tidak dicat
lagi. Main tile dan connectivity tidak berubah.
