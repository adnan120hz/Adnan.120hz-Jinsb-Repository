# CC Blur Restore 1.2.2 audit

Device 1.2.1: expanded music awal dibuka putih solid, setelahnya gelap
translucent bagus. Warna akhir sudah benar; yang salah timing.
Apply hanya every(1), session view baru menunggu timer berikutnya.

Fix timing saja dari 1.2.1:
- Hook didMoveToWindow di container/session class
  (CCUIContentModuleContentContainerView,
  CCUIContentModuleContainerView, MediaControlsModuleSessionView,
  MRUControlCenterView, MRUNowPlayingView), class yang tidak ada
  di-skip dengan log, pola sama seperti CC Probe 1.0.6.
- Hook hanya scheduleApply debounce 0.05 detik, tanpa walk di hook.
- Warna/alpha/radius/connectivity/main tidak diubah.
- every(1) tetap sebagai safety net.

Belum device-proven.

Tambahan overlay: pas gelap tepi lapis bertumpuk kelihatan. Dari log
EXP0 ancestor sheet transparan (tidak dicat sejak 1.2.0), session satu
lapis soft sejak 1.2.1, tapi descendant full-frame UIView dan container
di dalam session masih dicat lagi. 1.2.2: di dalam session tidak ada
permukaan kedua yang dicat (full-frame UIView, container, crossfade,
backdrop semua dilewati); hanya session yang dicat. RoundButton state
fade tetap, glyph tidak disentuh.
