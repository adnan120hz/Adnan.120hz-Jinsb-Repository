# iOS 18 CC 1.5.2
- Warna approve 1.5.1 tidak diubah (dark white 0.08, pct 36).
- Music solid (lum ~21 vs connectivity ~44): stacked paint container+music-bg+full-frame. Fix satu layer: music-bg pertama paint bg, descendant full/container/music-bg di-clear dark(0).
- Corner referensi 828x1792 terukur: tile R60px=30pt, DND R53px=26.5->27pt, slider R46px=23pt, circle m/2. Kurva circular (setCornerCurve_ "circular"), bukan fluid/continuous.
- 1.3.2 rollback tetap, Dock/App Library tidak diubah.
