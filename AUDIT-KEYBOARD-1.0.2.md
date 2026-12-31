# Keyboard 1.0.2 audit
Probe log F2A287AC: 1.0.1 roots=0 (keyboard closed at log time), stored pref frostIntensity=0.
Proven tree: UIKBBackdropView 393x304 bg systemBackgroundColor alpha 0.1 inside UIKBInputBackdropView; keys TUIKBKeyView>UIKBKeyView bg empty, already grey.
Fix: paint only UIKBBackdropView dark 0.11 alpha pct, hook setBackgroundColor first frame, pct<=0 falls back 85, keys untouched.
