# Audit iOS 18 Control Center 1.5.0 — reference match

Reference: Adnan screenshot 2027-01-01, 828x1792 (2x, 414pt wide).

## Measured pixels
- Backdrop luminance 52-62; tile interior 23-34 (connectivity 23-28,
  music 33 top -> 27 low, DND 25-28, standalone circles 23-29,
  inner inactive circles 52-60, slider top 23-36 with native glow
  rising to ~110 at the white fill).
- Tile bbox 306x306px = 153pt. Corner curve fits R~60px = 30pt
  (x+15 -> top+20, x+30 -> top+8, x+45 -> top+3). DND tile
  305x134px, same corner offsets = 30pt, not pill.
- Edge/reflection: no bright rim. Top edge goes backdrop 50 ->
  tile 23 within <3px, no overshoot. So no border/highlight added;
  adding one would not match the reference.

## v1.3.2 comparison
- Paint was white 0.08 at alpha pct/100 (default 42, stacked
  container+full-frame effective ~0.54) -> tile lum ~37 over a
  56 backdrop, lighter than reference 23-34.
- Corner radius was 28pt for tiles, and 34pt (pill) for the
  wide-short 151x68 DND tile.

## Changes (only these, from exact 1.3.2 basis)
1. `dark()`: white 0.08 -> 0 (pure black), same alpha. Stacked
   effective at pct 42 -> tile lum ~26, translucency/blur kept.
2. `roundCorners()`: tile radius 28 -> 30pt; wide-short tiles
   (width>height, height>50) capped 30pt instead of pill;
   circles/tall sliders keep m/2. Slider fill/radius untouched.
3. Pref key `materialAlpha` -> `materialAlpha150`, default 42,
   so a saved old value cannot override the reference match.
   Slider still adjustable.
4. Version/log/note -> 1.5.0.

Old package 1.3.2 kept in repo for rollback (sha 2768d73e...).
Dock 1.0.8 / App Library 1.0.5 untouched (sha unchanged).
Not device-proven yet.
