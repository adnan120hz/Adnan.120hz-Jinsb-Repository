# CC Blur Restore 1.2.6 audit

Music approve, sisa render lama + awal putih. Foto: session
317x566 awal putih solid, lalu gelap translucent final.

1.2.6 render saja: hook setBackgroundColor: HANYA
MediaControlsModuleSessionView (bukan container/sheet). Warna
putih/systemBackground langsung diganti dark soft yang sama persis
dengan cat apply sekarang, dark(op*0.5), di runloop sama, guard
rekursi, tanpa walk. Hook didMoveToWindow session hanya cat target
session itu, tidak full walk. Warna akhir tidak berubah.
every(1) tetap safety net.

Belum device-proven.
