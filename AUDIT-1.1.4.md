# Audit video per detik — CC Blur Restore 1.1.4
Video 58-60 dtk, basis 1.1.3 = persis 1.0.4. Frame dicek dari 0 detik.
- 0 dtk: main CC bagus (tile hitam, Wi-Fi biru, Focus hitam, slider atas hitam fill putih solid) — DIPERTAHANKAN, tidak diubah.
- 11-13: expanded volume abu -> hitam, sudut kotak sesaat.
- 15-20: expanded brightness abu/putih, lingkaran Dark/Night/True putih -> abu.
- 22: expanded connectivity putih -> gelap.
- 25: tile connectivity putih sesaat di main.
- 26-29: Focus expanded gelap bagus, lingkaran New Focus putih.
- 30: Focus pill abu sesaat.
- 33-36, 42-45: expanded music abu -> hitam.
- 46: music tile abu sesaat di main.
Pola terbukti: semua yang salah = render AWAL abu/putih, lalu gelap benar setelah ~1-2 detik.
Sebab dari kode 1.0.4: apply hanya every(1); view expanded baru lahir putih/abu, menunggu apply berikutnya. Cat dark(0.42) di atas base putih opaque = abu dan menutup blur.
## Fix 1.1.4 (hanya yang terbukti)
1. Hook didMoveToWindow (6 class CC) -> debounce satu apply 0.05 dtk. Tanpa walk di hook, bukan layoutSubviews (berat di 1.0.8), interval every(1) tidak diubah.
2. Di dalam sheet expanded (ancestor >250pt): background UIView besar di-fade alpha (opacity pref), bukan dicat — mekanisme 1.1.1 yang connectivity-nya terbukti gelap bagus di device.
3. Music expanded fade 0.20 (satu layer putih 0.42 di atas gelap = abu).
Tidak diubah: pt, radius/sudut, interval, tile main, Focus, glyph, slider fill tetap PUTIH SOLID persis 1.0.4.
Diff vs 1.0.4: helper fadeTo (logika round-button lama), cabang inSheet di walk/musicWalk, hook trigger. Sisanya identik.
Belum device-proven.
