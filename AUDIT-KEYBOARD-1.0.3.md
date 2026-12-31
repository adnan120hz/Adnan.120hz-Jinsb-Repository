# Keyboard 1.0.3 audit
CC Blur checked unchanged: 1.3.7 package sha256 fa9d45cafa6fb5d05b8a9586e98a99eca3cb57b17132738a779297865de545ab, script sha 30ed3cc3, identical to tweaks/CCBlurRestore/tweak.js. Not touched.
1.0.2 light mode (Settings screenshot) keyboard still transparent, black glyphs, no box. Probe F2A287AC: UIKBBackdropView 393x304 bg systemBackground alpha 0.1, view alpha 1, UIKBVisualEffectView subview bg alpha 0.1.
Fix 1.0.3: force view alpha 1 on backdrop + wide visual-effect subviews, hook setAlpha: on UIKBBackdropView so system cannot fade it back, setOpaque true, box colour adapts trait style (light 0.93 white / dark 0.11), restore original bg+alpha on disable. Keys untouched.
