# Adnan.120hz CC Fix — jinsb source

Control Center blur restore for **iOS 27.0–27.2.1** with **Solarium (Liquid Glass) disabled**, as a tweak source for [jinsb](https://github.com/34306/jinsb) by Huy Nguyen (34306).

By **Adnan** — TikTok [@adnan.120hz](https://www.tiktok.com/@adnan.120hz) · GitHub [adnan120hz](https://github.com/adnan120hz)

## The problem

With Solarium off, Control Center tiles render as solid white: the tile material view falls back to an opaque white recipe. Recolouring `backgroundColor` cannot fix it, because that colour sits **under** the material layer.

## The fix (CC Blur Restore)

Fade **only the material view** (`MTMaterialView`) inside each Control Center module. Control Center's own backdrop is already blurred and dark, so the tile becomes dark translucent with the real blur showing through. Glyphs, slider fills and content are never touched. The original alpha is saved and restored when the tweak is switched off.

Original code by Adnan, proprietary — All Rights Reserved. Inspired by LSNguyen's SolariumCCFix idea — no code copied (that repo has no license).

Also included: **CC Probe**, a log-only tweak that dumps the Control Center view tree so the white material view can be identified on your exact iOS build before trusting any fix.

## Add this source in jinsb

1. Install jinsb directly (not LiveContainer — it must keep `arm64e`).
2. In jinsb, open the **Sources** tab and add this address:

   `https://raw.githubusercontent.com/adnan120hz/jinsb-cc-fix/main/public/`

   If jinsb asks for the repo file directly, use:

   `https://raw.githubusercontent.com/adnan120hz/jinsb-cc-fix/main/public/repo.json`

3. Install **CC Blur Restore**, enable it, open Control Center.

## Test steps (one variable at a time, screenshot each)

1. Optional but recommended: enable **CC Probe** first, open Control Center, check the jinsb log for `MTMaterialView` lines, then disable it.
2. CC Blur Restore with **Material alpha = 25**. Screenshot.
3. Alpha **12**. Screenshot.
4. Alpha **0**. Screenshot.
5. Check: expanded connectivity/music modules, brightness/volume slider drag, edit mode, Dark Mode on/off, bright and dark wallpaper.
6. Switch the tweak **off** — tiles must return to their original state without a respring.

Pass = dark translucent tiles, blur visible, glyphs crisp, no white ghost, clean restore.

## Honest status

Not yet device-proven. Class names come from known Control Center headers and must be verified on iOS 27 (that is what CC Probe is for). If tiles stay white, send the probe log — do not guess.

## License

Proprietary — Copyright (c) 2026 Adnan (adnan120hz), All Rights Reserved. No copying, modification, redistribution, or derivative works without prior written permission. jinsb itself is by 34306; this source is not affiliated with it.
