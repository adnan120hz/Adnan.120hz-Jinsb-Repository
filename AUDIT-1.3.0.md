# AUDIT 1.3.0
Probe 1.0.7 log B409C26C: 15 BEGIN/END dumps, Blur removed before dumps (clean native).
Fill UIView clip=true mask=true, frame height=value (SLIDER1 volume 0,85,68,66 -> 0,0,68,151), child MTMaterialView full 68x151 offset -y, r=34.
1.2.9 clearRadius() on slider UIView set clipsToBounds=false + masksToBounds=false every apply -> white material unclipped full pill, fill looked stuck white while frame moved.
Fix from 1.2.9 only: fill keeps native clip/mask true, radius 0; music-bg branch skipped inside slider (expanded material >100 was painted/clearRadius).
Render slow: no change, evidence insufficient for safe timing change; hook+every(1) unchanged.
