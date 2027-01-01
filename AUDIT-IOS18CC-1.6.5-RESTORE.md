# iOS 18 Control Center restore v1.6.5

Adnan order 2027-01-01: restore all code janji ke v1.6.5 (1.6.6 CALayer clamp rejected, flicker fix cannot).

- Listing `public/repo.json` points to original package `packages/com.adnan120hz.ccblurrestore-1.6.5.json`, version 1.6.5, file not rewritten.
- Package sha256 `0e5d708d3cbe64e39c70f411e8b8d3b14f20d1015384394687b191a5662f1f3c` — same as original 1.6.5.
- Source `tweaks/CCBlurRestore/tweak.js` + `package.json` restored from 1.6.5 package; script 15,930 chars sha256 `bec7ddf9102a1ad2b012082c942449fa42704c9e470e5ccf71dca2f0dafefaf6`.
- Regenerating package from source = byte-identical, diff zero. `node --check` passed.
- Dock Frosted Blur 1.0.8 (`36c6e2ad…`) and App Library Frosted Blur 1.0.5 (`28a56149…`) unchanged. Rollbacks 1.6.6/1.6.4/1.6.0/1.3.2 packages remain in repo.
