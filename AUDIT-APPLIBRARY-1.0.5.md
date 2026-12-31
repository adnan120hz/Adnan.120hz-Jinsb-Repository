# App Library 1.0.5

Scroll ke bawah cards baru/reused render putih broken: apply hanya every(1), cards yang baru masuk layar putih sampai tick berikutnya. Fix repaint cepat: hook _SBHLibraryPodIconView didMoveToWindow + layoutSubviews paint sinkron subtree pod saja (scan inPod, ikon tidak disentuh), after(0.02) repaint sekali; SBHSearchTextField didMoveToWindow paint langsung. Timer every(1) tetap fallback. Probe tetap hide dari repo.json. Belum device-proven.
