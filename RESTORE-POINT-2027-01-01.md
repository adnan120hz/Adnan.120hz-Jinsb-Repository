# Restore Point — 2027-01-01 night (approved by Adnan)

Saved before the Control Center slider-glitch fix, so this exact
state can be restored if a later fix fails. Do not delete the
packages below.

- Commit: `d45a5f229cefa4ca5057a2470fd0fa50d1775dab`
- Source (commit-pinned):
  https://raw.githubusercontent.com/adnan120hz/Adnan.120hz-Jinsb-Repository/d45a5f229cefa4ca5057a2470fd0fa50d1775dab/public/
- Dockbar iOS 18 UI **1.0.16** — APPROVED
  - package: `public/packages/com.adnan120hz.dockfrosted-1.0.16.json`
  - sha256: `380c598408a66f7cef87baf852dbe7522b590718ac942e70f3fd07940b7e2d0e`
- iOS 18 Control Center **1.7.11** — APPROVED (99–100% iOS 18 CC;
  only remaining issue: brightness/volume drag rounded->square glitch)
  - package: `public/packages/com.adnan120hz.ccblurrestore-1.7.11.json`
  - sha256: `aacd61aecb3200219d74612b967504de02ee256da85daba78e7c40857162d8fd`
  - Adnan prefs: materialAlpha=20, cornerRadius=23
- App Library iOS 18 UI **1.0.7** — APPROVED (frosted)
  - package: `public/packages/com.adnan120hz.applibraryfrosted-1.0.7.json`
  - sha256: `74cc64909e3cabad90faf523380d5a93913266b707186ddc19c5dc2d349bf3f6`

Restore: point jinsb at the commit-pinned source above, or
reinstall the package files listed (kept in repo, never deleted).
