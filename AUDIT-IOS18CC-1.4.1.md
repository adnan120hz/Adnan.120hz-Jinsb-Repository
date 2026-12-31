# iOS 18 Control Center 1.4.1
Adnan order: balik v1.3.2 persis, blur intensity 12%, sisa jangan rusak,
ga ada menu custom lagi, hapus slider semua. Nama/logo tetap.
Script diambil dari package 1.3.2 asli. Diff cuma: header/log nama+versi,
dan dua tempat baca pref materialAlpha diganti pct=12 tetap (apply +
sessionSoftBg) supaya nilai slider lama tersimpan di HP tidak nyangkut.
Rounded custom 1.4.0 dibuang, radius balik persis 1.3.2 (m/2 atau 28).
prefs=[] kosong: tidak ada slider/menu custom sama sekali.
Package sha256 75bd7d3ab2ff79499841513bc371285f4731c1f1f3003325fefea4928942582c.
node --check lolos. Belum device-proven.
