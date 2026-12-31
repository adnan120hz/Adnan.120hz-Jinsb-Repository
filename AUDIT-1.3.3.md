# AUDIT 1.3.3
Probe 8150D275: captures #1/#2 = VideoEffectsView 317x156, #3 = AudioSettingsView 317x122. Slider/Focus/connectivity/music expanded hierarchy NOT in this log (probe triggered on any 317-wide container). Proven from it: CCUIContentModuleContentContainerView systemBackground r=30.2 clip=false; MTMaterialView white 1 1.
Fix from 1.3.2, proven classes only:
- setBackgroundColor hook: ContentContainer (only >250 wide; sheet >250x250 -> transparent), ControlTemplate -> soft, ContinuousSlider -> dark(op), Session -> dark(op*0.35). White/systemBackground only.
- Stage4 music: session alpha op*0.5 -> op*0.35 (hook+apply).
- Stage1 corner kotak: slider containers pill radius min/2.
- Stage1/5 circles: sheet square 40-90 white UIView -> soft + round.
Main tile, fill, glyphs, colored state untouched.
