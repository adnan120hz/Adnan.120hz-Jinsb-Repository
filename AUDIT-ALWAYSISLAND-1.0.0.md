# Always Show Dynamic Island 1.0.0 audit

- Ordered by Adnan 2027-01-01 after trying LSNguyen LiquidIsland:
  Dynamic Island always on on his iPhone 14 basic, Dynamic Island
  enabled via MobileGestalt as usual. He chose learning it ourselves;
  LSNguyen permission was Battery26-only, so no LiquidIsland code was
  read or copied. Original implementation.
- Mechanism: force candidate system-aperture/island views unhidden at
  full alpha; hook setHidden:/setAlpha:/didMoveToWindow on candidate
  classes; dump first hierarchy per class to log for verification.
- Dynamic Island Probe 1.0.0 added hidden for dev.
- Existing packages unchanged.
- Device verdict pending; if still hides, fix from his log dump.
