# Audit App Library 1.0.2 + Dock 1.0.7 (log ECE94587)
- Log: AppLibraryFrost roots=0 faded=0 (views(private class) not found),
  while probe traversal from SBRootFolderView shows white layers:
  card UIView 162.67x162.67 r27.65 bg systemBackgroundColor inside
  _SBHLibraryPodIconView; search SBHSearchTextField 345x48 r24;
  pill _UIPageControlContentView 78x30 r15 + SBHSearchPillView.
- Fix: traverse SBRootFolderView, paint only those white layers directly
  (backgroundColor dark translucent, alpha untouched so icons/labels stay).
- MTMaterialView/SBFFeatherBlurView/SBSearchBackdropView explicitly
  skipped: background blur behind is not painted anymore.
- Not device-proven yet.
