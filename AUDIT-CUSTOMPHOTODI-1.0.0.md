# Dynamic Island Custom Photo 1.0.0 audit

- Adnan chose import from Files 2027-01-01. Tweak tries
  /var/mobile/Documents/dynamic-island.jpg|png, /var/mobile/Media/...,
  /var/mobile/... via UIImage imageWithContentsOfFile, black fallback,
  logs loaded path. SpringBoard file access unproven; log decides.
- No mandatory size; aspectFill crops. Recommended wide 16:9, faces top.
- Existing packages unchanged. Device verdict pending.
