# Audit foto referensi vs 1.1.1 — sebelum ubah apa pun

Foto referensi: A4AE39BF (main CC v1.0.4, 30%).
Foto 1.1.1: E853391A (expanded connectivity awal), 4640B3A6 (expanded
connectivity sesudah apply), E4B369CA (expanded music), CD035D52 (main CC).

## Elemen yang BENAR di referensi — pertahankan, jangan diubah
- Tile connectivity main: hitam, lingkaran airplane/AirDrop abu gelap,
  Wi-Fi biru solid, glyph putih. (1.1.1 main CD035D52: sama. OK)
- Tile music main: hitam, "Not Playing" putih, play putih. (1.1.1: sama. OK)
- Toggle lingkaran (lock, mirror, flashlight, QR, record, battery, Shazam,
  bell): hitam, glyph putih/abu. (1.1.1: sama. OK)
- Focus pill: hitam, bulan putih, teks Focus putih. (1.1.1: sama. OK)
- Slider brightness/volume: atas HITAM, fill bawah PUTIH SOLID, glyph
  matahari kuning / speaker biru. Ini tampilan yang dimau.
  1.1.1 CD035D52 fill jadi ABU (fade 0.55 di 1.1.1) = SALAH, bukan fix.
  -> Balikin putih solid persis 1.0.4: hapus cabang fade fill, restore alpha 1.
- Backdrop blur di sekeliling tile: kelihatan. (1.1.1: masih kelihatan. OK)
- Sudut tile fluid/rounded. (1.1.1: sama. OK)

## Elemen yang SALAH di 1.1.1 — bukti foto, baru boleh diubah
1. Flash putih awal expand (E853391A): semua kartu/pill expanded putih
   solid, teks hilang, cuma glyph Wi-Fi/Bluetooth kelihatan. Foto
   berikutnya (4640B3A6) sudah gelap translucent bagus. Jadi masalahnya
   TIMING: apply cuma every(1), view expanded lahir putih nunggu maks 1 dtk.
   Bukan warna/cat-nya, karena hasil akhir 4640B3A6 sudah benar.
   -> Trigger apply saat view masuk window (didMoveToWindow, debounce
      0.05 dtk, tanpa walk di dalam hook). BUKAN layoutSubviews (1.0.8
      terbukti berat), interval tetap every(1).
2. Expanded music frame abu (E4B369CA): frame besar abu-abu terang,
   artwork abu gelap. Bandingkan 4640B3A6 connectivity gelap bagus:
   di connectivity layer fade bertumpuk (kartu di atas sheet), di music
   satu layer putih alpha 0.42 di atas gelap = abu.
   -> Khusus musicWalk inSheet: fade turun ke 0.20. Cabang connectivity
      (walk inSheet) tidak disentuh.
3. Slider fill abu (CD035D52): lihat atas. -> restore putih solid.

## Yang TIDAK diubah di 1.1.2
Semua tile main, Focus, toggle, glyph, radius, cat container, fade round
button, fade expanded connectivity, interval every(1), opacity pref.
