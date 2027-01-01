# Folder Frosted Blur 1.0.0 audit

- Ordered by Adnan 2027-01-01: folder background broken white after
  disabling Solarium, same family as CC/Dock/App Library.
- Mechanism: traverse SBRootFolderView/SBIconListView/SBFolderView/
  SBFolderBackgroundView; paint only white folder background layer
  (FolderBackground class, or plain UIView/Background/Platter covering
  >=70% of folder) dark translucent, slider default 40%.
- Never painted: MTMaterialView, SBFFeatherBlurView, icon images,
  labels, badges, app icon views. Icons untouched.
- Hooks: SBFolderView didMoveToWindow/layoutSubviews,
  SBFolderBackgroundView didMoveToWindow (same pattern as App Library).
- First folder hierarchy per class+size dumped to log once, so the exact
  white layer is verified from device log. Folder Probe 1.0.0 added
  hidden (not in public listing) for dev.
- Existing packages unchanged: CC 1.6.5, Dock 1.0.8, App Library 1.0.5
  sha256 verified identical before/after.
- Device verdict pending.
