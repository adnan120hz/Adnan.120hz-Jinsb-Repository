# Audit iOS 18 Control Center 1.5.1 — lighter, reference re-measured

Adnan: 1.5.0 black too pekat; match reference corner + blur intensity.

## Measured pixels (828x1792, 2x)
- Backdrop lum ~49-62; tile interior 23-34; music gradient 33 top
  -> 27 low; inner inactive circle ~56; slider top ~57. Tile is
  dark GREY translucent: backdrop blur/gradient shows through,
  not pure black.
- Connectivity tile left x=92, top y=312; corner boundary points
  (135,315)(122,320)(115,325)(109,330)(105,335)(102,340) fit
  circle R=55px = 27.5pt. DND tile same fit. 1.5.0's 30pt was
  too round; original 28pt was right.

## Changes (only these, from 1.5.0)
1. dark() paint white 0 (pure black) -> 0.08 dark grey
   (the 1.3.2 approved paint).
2. Default opacity 42 -> 36, pref key materialAlpha151:
   stacked layers eff ~0.66, tile lum ~32 over 55 backdrop,
   more blur gradient visible.
3. Corner radius 30 -> 28pt; wide-short DND cap 28, not pill.
   Circles/tall sliders keep m/2, slider fill untouched.
4. Version/log/note -> 1.5.1.

Old package 1.3.2 kept for rollback (sha 2768d73e...).
Dock 1.0.8 / App Library 1.0.5 untouched.
Not device-proven yet.
