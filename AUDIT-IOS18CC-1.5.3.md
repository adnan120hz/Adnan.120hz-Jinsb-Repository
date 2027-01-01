# iOS 18 CC 1.5.3 — ukuran pt dari referensi

Referensi 828x1792px = 414x896pt (@2x). Grid: unit 68pt, gap 17pt, margin 46pt.
Device Adnan 393x852pt: unit 68pt, tile 151pt (68+15+68), layout native tidak diubah.

Terukur per bagian:
- Tile besar connectivity/music 153x153pt (x46-199, y156-309): inset tepi kiri y160=15pt, y166=7.5pt, y172=3.5pt, y178=1.5pt — fit lingkaran R=30pt persis. Ini satu-satunya bagian "kotak": corner circular R30.
- Slider brightness/volume 68x153pt (x214-282, y324-477): pill R=34pt (width/2), kurva continuous (inset lebih lebar dari lingkaran). Fill putih bawah mengikuti pill yang sama (inset y464=3pt, y468=5.5pt, y472=10pt, y476=20pt dari tepi).
- DND/Focus 153x69pt (x46-199, y408-477): pill R=34.5pt (height/2) continuous.
- Circle 68pt diameter: R=34pt continuous.

Bug 1.5.2 (screenshot hasil): slider container dipaksa R23 circular, fill putih tetap pill R34 — sudut hitam container nongol di bawah fill, berantakan. DND R27 circular juga bukan pill referensi.

Fix 1.5.3 (cuma roundCorners):
- bigTile (m>80, persegi): R30 circular.
- selain itu (slider, DND, circle, card lebar): R=m/2 continuous — container slider match fill persis.
- Warna approve (dark white 0.08, pct 36) tidak diubah. Music blur satu layer tetap.
- Rollback 1.3.2 tetap (sha 2768d73e…), Dock 1.0.8 (36c6e2ad…) + App Library 1.0.5 (28a56149…) tidak diubah.
