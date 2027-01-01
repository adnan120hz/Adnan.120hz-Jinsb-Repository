# iOS 26 Battery 1.0.0 audit

- Ordered by Adnan 2027-01-01: port Battery26 from LSNguyen repo, keep
  LSNguyen name. That repo has no LICENSE, so code was NOT copied;
  original implementation, LSNguyen credited in description, prefs note,
  README tweak section and Credits.
- Mechanism (original): _UIBatteryView showsPercentage, bodyColorAlpha=1,
  pinColorAlpha=1, showsInlineChargingIndicator; optional White/Black
  body/pin/fill colour; Auto leaves system charging/Low Power/low colours.
- First battery view dumped to log once (charge/charging/saver/alphas/
  colours/subviews) for device verification. Hooks: didMoveToWindow,
  layoutSubviews, setChargePercent:.
- Folder Frosted Blur deleted entirely same day at Adnan's order:
  listing, package, probe, source, icon, README section removed.
- Existing packages unchanged: CC 1.6.5, Dock 1.0.8, App Library 1.0.5.
- Device verdict pending.

## Port update 1.0.1 (2027-01-01)
- Adnan showed LSNguyen permission screenshot: "can i port this to my
  repo? add credit for you" -> "okay / you can" (15:59 WIB).
- Script replaced with LSNguyen's exact Battery26 1.0.0 script, prefs
  kept as original, author LSNguyen, credit in description/README.
- Our original 1.0.0 was device-tested not working and superseded.
