# iOS 18 Control Center 1.6.0 — custom corner radius

Basis: v1.3.2 persis (package sha256 2768d73e…, tetap ada buat rollback).

Perubahan minimal:
- Slider prefs baru `cornerRadius` "Tile corner radius (pt)", range 0–60, step 1, default 28.
- Default 28 = radius tile v1.3.2 (`m <= 80 ? m/2 : 28`), tampilan awal sama persis.
- `roundCorners`: tile besar (min dimension > 80) pakai `tileRadius` dari slider; circle/slider kecil tetap m/2.
- `apply()` baca pref, clamp 0–60, fallback 28 kalau NaN. `onPrefs(apply)` sudah ada, jadi geser slider langsung apply.
- Header/log versi → 1.6.0. Warna/alpha/blur/hook tidak diubah.

Verifikasi: node --check lulus; package 1.3.2 sha utuh; Dock 1.0.8 / App Library 1.0.5 sha tidak berubah.
