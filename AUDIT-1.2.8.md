# CC Blur Restore 1.2.8 audit

Termasuk 1.2.6 render hook session + 1.2.7 fill slider tidak
disentuh sama sekali.

Low Power aktif masih gelap abu: deteksi berwarna lama hanya
nama system*Color dan hanya di cabang parent CCUIRoundButton.
State kuning bisa bernama systemYellowColor / komponen mentah
dan parent-nya bukan RoundButton, jadi kena cat/fade.
1.2.8: bg berwarna = nama system*Color ATAU komponen RGB jenuh
(range > 0.12; putih/abu/gelap range ~0). Dicek di semua cabang
full-frame UIView, container, music-bg: tidak di-fade/dicat,
alpha dikembalikan 1, warna asli kuning tetap.

Belum device-proven.
