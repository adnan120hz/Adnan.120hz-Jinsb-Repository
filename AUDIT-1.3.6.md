# AUDIT 1.3.6
Basis 1.3.5. Probe 1.1.0 log 32DE22E9 CIRCLES hits terbukti:
- New Focus: FCUIAddActivityFooterView > _FCUIAddActivityControl 50x50 r=25 bg systemBackground, MTMaterialView hidden, UIImageView glyph.
- Dark Mode/Night Shift/True Tone: CCUILabeledRoundButton 100x93 > CCUIRoundButton 56x56 > UIView full-frame bg systemBackground a=1 r=28 (+a=0 states), glyph CCUICAPackageView/UIImageView. Subtree di bawah CCUIContentModuleBackgroundView, bukan root 1.3.5, jadi tidak pernah ke-fade.
Fix hanya itu: tambah CCUILabeledRoundButton + _FCUIAddActivityControl sebagai root + didMoveToWindow schedule. Labeled tidak dicat/di-clip, recurse ke fade RoundButton existing. AddActivity dicat dark(op) (alpha view akan memudarkan glyph), radius native, hook setBackgroundColor putih->dark(op) frame pertama. Lainnya persis 1.3.5.
Belum device-proven.
