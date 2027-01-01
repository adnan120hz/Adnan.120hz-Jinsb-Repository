# iOS 18 Control Center — balik persis v1.3.2

Order Adnan 2027-01-01: render 1.4.3 rusak, balik ke 1.3.2, satu byte ga ada yang keubah, versi juga 1.3.2.

- Listing public/repo.json menunjuk file package original
  packages/com.adnan120hz.ccblurrestore-1.3.2.json, version 1.3.2.
- Package file TIDAK ditulis ulang. sha256
  2768d73e6a79b1b5963e2c2d299201a4444ee576e29fba1e9212c99038083003 (12984 byte).
- Script di dalam package: 11655 karakter, sha256
  d9df88cdbfa0425119e6a6139f9476a79e705a04e661a6d8f52a409c16ff47d2.
  Header script tetap "1.3.1" dan log tetap "CC Blur Restore 1.3.2 loaded"
  persis original, tidak dirapikan.
- tweaks/CCBlurRestore/tweak.js + package.json dikembalikan persis dari
  package original; regenerasi package dari source terbukti byte-identical.
- Nama "iOS 18 Control Center" + logo hanya di listing repo.json,
  tidak masuk package, jadi package tetap exact original
  (name di package tetap "CC Blur Restore", prefs original ikut balik).
- Dock 1.0.8 + App Library 1.0.5 tidak disentuh, probe tetap hide.
- node --check lolos.

## Restore ulang 2027-01-01 (setelah 1.5.3)
- Order Adnan: restore all code ke v1.3.2, janji lihat per byte.
- Listing balik menunjuk package original 1.3.2, 1.5.0-1.5.3 keluar dari listing.
- Package sha256 2768d73e6a79b1b5963e2c2d299201a4444ee576e29fba1e9212c99038083003,
  script sha256 d9df88cdbfa0425119e6a6139f9476a79e705a04e661a6d8f52a409c16ff47d2.
- Regenerasi package dari source = byte-identical, diff nol.
- Dock 1.0.8 + App Library 1.0.5 tidak diubah.
