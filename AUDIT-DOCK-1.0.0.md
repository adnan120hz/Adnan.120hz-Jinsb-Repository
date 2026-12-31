# Dock Frosted Blur 1.0.0 audit
Photo: dock white solid pill, icons normal - same Solarium-off material fallback as CC.
Old probe logs: no SBDock class anywhere (grep 0) - dock hierarchy NOT device-proven.
Candidate root SBDockView/SBDockIconListView from SpringBoard headers.
Tweak: full-frame bg/material/backdrop/platter child -> dark(0.42)+alpha 0.85, icons skipped, restore on off, log roots/faded.
Dock Probe 1.0.0 dumps candidate trees. If roots=0 or still white, probe log decides next fix.
