# Audit restore iOS 18 Control Center v1.6.0

Order Adnan 2027-01-01: balikin semua kode ke v1.6.0.

- Listing `public/repo.json`: iOS 18 Control Center **1.6.0**, file `packages/com.adnan120hz.ccblurrestore-1.6.0.json`.
- Package 1.6.0 tidak ditulis ulang, sha256 `f19ca788aa9ada044e5af204309cb2e32145a8bdf5b9a35615753bcceab7d8d8` sama persis original.
- Source `tweaks/CCBlurRestore/tweak.js` direstore dari script package 1.6.0 (11.899 karakter, sha256 `6242db5f6e088dd32f438eb2f9fb5f7684c6703a150b5e12e9e38233c73c61cd`), `package.json` dari metadata package 1.6.0 (versi 1.6.0, cornerRadius default 28).
- Regenerasi package dari source = byte-identical dengan package original 1.6.0, diff nol. `node --check` lulus.
- Rollback 1.3.2 tetap ada, sha256 `2768d73e6a79b1b5963e2c2d299201a4444ee576e29fba1e9212c99038083003`.
- Dock Frosted Blur 1.0.8 (`36c6e2ad...`) dan App Library Frosted Blur 1.0.5 (`28a56149...`) tidak diubah.
