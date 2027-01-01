# Audit Gesture Bar Always On 1.0.0

Mechanism (proven, not guessed):
- Device probe logs 489EDA4C / ECE94587 (iOS 27.0.1): `SBBarSwipeAffordanceView > SBHomeGrabberView f=0,0,393,852` with `hidden = YES` when auto-hidden, child `SBFHomeAffordanceView f=126.7,839,140,5 > MTLumaDodgePillView f=0,0,140,5 r=4`.
- SpringBoard.framework header `SBHomeGrabberView.h`: `autoHides` property, `setHidden:`, `resetAutoHide`, `turnOffAutoHideWithDelay:`.

Fix: force `setAutoHides_(false)` + `turnOffAutoHideWithDelay_(0)`, unhide + alpha 1 on the exact grabber subtree, hooks on `setAutoHides:`/`setHidden:` so it cannot re-hide, 0.5s timer fallback. Pill colour/luma untouched.

Untouched: iOS 18 Control Center v1.3.2 (package sha256 2768d73e...), Dock Frosted Blur 1.0.8, App Library Frosted Blur 1.0.5.

Not device-proven yet: needs Adnan test, log `GestureBar grabbers=.. shown=..`.
