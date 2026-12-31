# Audit 1.1.5
Video 65s per 4s: main tile hitam pekat, expanded music/connectivity sheet hitam, slider transisi putih oval/lingkaran sudut kotak, connectivity flash putih ~40s, brightness expanded pill putih.
Target foto: music RGB(56,65,74), Focus (15,43,57), slider top (29,56,67), backdrop (36,38,51)-(61,57,82). Tile = gelap translucent, warna blur tembus.
Sebab hitam pekat: cat dark(0.42) bertumpuk root+inner+full UIView, alpha efektif ~0.73.
Fix: background putih fade 0.10, cat container 0.55 + inner 0.05. Komposit out=25+0.9*(~12+0.38B)=37+0.34B, B=60 -> ~57 sesuai target.
Fluid: cornerRadius asli layer dipertahankan (sistem animasikan saat expand), fallback hanya bila 0. Clip ke bentuk asli, tanpa oval slider.
Tidak diubah: pt, glyph, fill putih, interval, hook.

## Referensi iOS 18 CC (45AC60C3, 95EF65C1, 349E3880)
Terukur tile RGB ~(40,43,58)-(56,64,67), teks putih kontras jelas, warna teal/biru backdrop tembus blur, card radius besar ~28-32pt, pill radius setengah tinggi, slider atas gelap translucent fill putih.
1.1.6: cat container 0.55->0.60 supaya komposit ~53 (B=60) masuk rentang terukur. Radius native dipertahankan, fallback card 28 / pill setengah sisi pendek.

## Render stabil 1.1.7
Inti flicker: sistem reset background container putih tiap layout/expand, timer cat ulang = overlay berubah-ubah.
Bukti API jinsb (source_template README): hook() mengganti method, jalan main thread SpringBoard, biaya ~1ms, jangan hook ribuan kali/detik.
Fix: hook setBackgroundColor: hanya class container CC (bukan UIView global), warna masuk diganti dark translucent 0.60 di runloop sama sebelum frame tampil. Guard applying anti rekursi. Timer tetap safety net untuk fade child UIView.
Target: 1x render langsung stabil.
