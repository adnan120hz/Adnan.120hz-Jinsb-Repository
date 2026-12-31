# App Library 1.0.3

Search bar atas approve di 1.0.2, tidak diubah. Cards masih putih: traversal SBRootFolderView tidak sampai cards. Probe ECE94587 membuktikan cards reachable via SBIconListView > _SBHLibraryPodIconListView > _SBHLibraryPodIconView > SBHTouchPassThroughView x2 > UIView 162.67x162.67 r=27.65 bg systemBackgroundColor. Fix: apply juga traverse SBIconListView; card yang sudah dicat dicat ulang (slider/reset). Belum device-proven.
