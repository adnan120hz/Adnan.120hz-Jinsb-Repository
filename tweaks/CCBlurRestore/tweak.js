// CC Blur Restore 1.2.8 by Adnan (adnan120hz) - GPL-3.0, original code.
// Device probe (iPhone14,7 iOS 27.0.1): no MTMaterialView in CC tree.
// White = plain UIView full-frame state backgrounds inside CCUIRoundButton,
// plus module container / slider content backgrounds. Glyphs untouched.
var enabled = true;
var saved = [];
var lastLog = 0;
var found = 0;
var faded = 0;

function cname(v) {
  try { return String(v.class() || ""); } catch (e) { return ""; }
}
function dark(a) {
  try { return cls("UIColor").colorWithWhite_alpha_(0.08, a); }
  catch (e) { return null; }
}
function frameSize(v) {
  try {
    var p = String(v.frame()).split(",");
    if (p.length === 4) return [parseFloat(p[2]), parseFloat(p[3])];
  } catch (e) {}
  return [0, 0];
}
function savedEntry(v) {
  for (var i = 0; i < saved.length; i++) {
    if (saved[i].v === v) return saved[i];
  }
  return null;
}
function remember(v) {
  if (savedEntry(v)) return;
  var a = 1;
  try { a = Number(v.alpha()); } catch (e) {}
  saved.push({ v: v, a: a });
}
function setBg(v, bg) {
  if (!bg) return;
  try { v.setBackgroundColor_(bg); faded++; } catch (e) {}
}
function roundCorners(v, size) {
  // Fluid/rounded corners instead of clearing the container (1.0.3 regression):
  // keep the 1.0.2 dark background, just clip it to the tile shape.
  var m = Math.min(size[0], size[1]);
  if (!(m > 0)) return;
  var r = m <= 80 ? m / 2 : 28;
  try { v.layer().setCornerRadius_(r); } catch (e) {}
  try { v.layer().setMasksToBounds_(true); } catch (e) {}
  try { v.setClipsToBounds_(true); } catch (e) {}
}
function clearRadius(v) {
  try { v.layer().setCornerRadius_(0); } catch (e) {}
  try { v.layer().setMasksToBounds_(false); } catch (e) {}
  try { v.setClipsToBounds_(false); } catch (e) {}
}
function isColoredBg(v) {
  // Clean log EXP1: active state bg systemBlue/Orange/GreenColor,
  // white UIExtendedGrayColorSpace 1 1. Low Power yellow may arrive
  // as systemYellowColor or raw components, and its state view may
  // not sit under CCUIRoundButton. Any saturated bg is original
  // active colour: never fade/paint it. White/grey/dark have
  // near-equal RGB components.
  try {
    var b = String(v.backgroundColor() || "");
    if (b.indexOf("system") >= 0 && b.indexOf("Color") >= 0 &&
        b.indexOf("systemBackground") < 0 &&
        b.indexOf("labelColor") < 0) return true;
    var nums = b.match(/-?\d*\.?\d+/g) || [];
    if (nums.length >= 3) {
      var r = parseFloat(nums[0]), g = parseFloat(nums[1]),
          bl = parseFloat(nums[2]);
      if (Math.max(r, g, bl) - Math.min(r, g, bl) > 0.12) return true;
    }
    return false;
  } catch (e) { return false; }
}
function isMusicBg(n) {
  var t = n.toLowerCase();
  return t.indexOf("mru") >= 0 || t.indexOf("media") >= 0 ||
         t.indexOf("artwork") >= 0 || t.indexOf("material") >= 0 ||
         t.indexOf("backdrop") >= 0 || t.indexOf("platter") >= 0 ||
         t.indexOf("background") >= 0;
}
var CONTAINERS = {
  "CCUIContentModuleContentContainerView": 1,
  "CCUIContentModuleContainerView": 1,
  "CCUITouchPassThroughView": 1,
  "CCUIPodLayoutView": 1,
  "CCUIControlTemplateView": 1,
  "_CCUIBaseSliderContentView": 1,
  "CCUIContinuousSliderView": 1,
  "MRUControlCenterView": 1
};

var visited = [];
function walk(v, d, parentName, parentSize, bg, bgSoft, op, sheet, inSession, inSlider) {
  if (!v || d > 10) return;
  if (visited.indexOf(v) >= 0) return; // roots overlap: walk once
  visited.push(v);
  var n = cname(v);
  if (n === "UIImageView" || n === "UILabel" || n === "CCUICAPackageView") return;
  var size = frameSize(v);
  if (n === "CCUIContinuousSliderView" || n === "_CCUIBaseSliderContentView") inSlider = true;
  var full = parentSize[0] > 0 && Math.abs(size[0] - parentSize[0]) < 2 &&
             Math.abs(size[1] - parentSize[1]) < 2;
  // Clean probe log 2026-12-31 (Blur off): expanded sheet root is
  // 317x649, its bg is systemBackground alpha=0, TouchPassThrough bg
  // nil/black alpha=0, PodLayout bg nil alpha=0. Painting those three
  // ancestors stacked dark layers over the whole sheet (black/grey,
  // blur killed). In a sheet, paint only the leaf cards/session.
  if (d === 0 && size[0] > 250) sheet = true;
  // Clean log EXP0: sheet 317x649, session 317x566 centred in it.
  // CCUIContentModuleContainerView (317x649 root) was still painted
  // full-sheet; only the 83pt top/bottom strips not covered by the
  // session showed it. Stop painting that strip; session stays.
  var sheetAncestor = sheet && (n === "CCUIContentModuleContentContainerView" ||
    n === "CCUITouchPassThroughView" || n === "CCUIPodLayoutView" ||
    (n === "CCUIContentModuleContainerView" && size[0] > 250));

  if (sheet && (n.indexOf("MediaControlsModuleView") >= 0 ||
      n.indexOf("RoutePickerSessionsView") >= 0)) {
    // Log EXP0 (Blur on): these 317x649 ancestors painted dark(0.42)
    // full-sheet; session 317x566 covers middle, top/bottom strips
    // showed as shadow overlay. Clear, do not paint.
    setBg(v, dark(0));
  } else if (n === "UIView" && inSlider) {
    // Slider fill UIView: do not touch at all (bg/alpha/radius/
    // clip/transform). Clearing its radius/clip froze the white
    // fill full while brightness/volume changed. Oval top is the
    // system's own fill shape; leave native. Only the dark top
    // container above it is painted.
  } else if (n === "UIView" && full && isColoredBg(v)) {
    // Active state (Wi-Fi blue, Low Power yellow, ...), any parent:
    // keep original colour, undo earlier fade, never paint dark.
    try { if (Number(v.alpha()) < 0.99) v.setAlpha_(1); } catch (e) {}
  } else if (n === "UIView" && full) {
    found++;
    if (parentName === "CCUIRoundButton") {
      // State background (white/grey/blue). Lower alpha only, keep its colour
      // so Wi-Fi stays blue and the dark blurred backdrop shows through.
      var a = 1;
      try { a = Number(v.alpha()); } catch (e) {}
      if (isColoredBg(v)) {
        // Active Wi-Fi/Low Power/etc: keep original colour at full
        // alpha, do not fade toward black. Undo earlier fade.
        if (a > 0 && a < 0.99) { try { v.setAlpha_(1); } catch (e) {} }
      } else if (a > 0.99) {
        remember(v);
        try { v.setAlpha_(op); faded++; } catch (e) {}
      } else if (a > 0 && savedEntry(v)) {
        try { v.setAlpha_(op); } catch (e) {}
      }
    } else if (!inSession) {
      // Inside expanded music session: no second surface. Session is
      // the one painted layer (log EXP0); full-frame descendants
      // (crossfade/backdrop/artwork frames) painted again showed
      // stacked overlay edges.
      if (!inSlider) { setBg(v, bg); roundCorners(v, size); }
    }
  } else if (CONTAINERS[n]) {
    if (n === "CCUIContentModuleContainerView" && size[0] > 250) {
      setBg(v, dark(0)); // clear leftover full-sheet paint from <=1.2.2
    } else if (!sheetAncestor && !inSession && !isColoredBg(v)) {
      found++;
      setBg(v, d === 0 ? bg : bgSoft);
      roundCorners(v, size);
    }
  } else if (sheet && n.indexOf("MediaControlsModuleSessionView") >= 0) {
    // Clean probe EXP0: session 317x566, bg systemBackground alpha=0,
    // r=30.2, inside transparent sheet. One soft layer only, native
    // radius kept; descendants below are not painted again.
    found++;
    setBg(v, bgSoft);
    inSession = true;
  } else if (!inSession && size[0] > 100 && size[1] > 100 && isMusicBg(n)) {
    // Music module inner background (inside its container, deeper than 6).
    // Skipped inside expanded session: CrossfadeImageView (336, a=0.55)
    // + BackdropView (317x566, a=0) painted over session = stacked dark.
    if (!inSlider && !isColoredBg(v)) { found++; setBg(v, bg); roundCorners(v, size); }
  } else if (d === 0 && n !== "CCUIRoundButton") {
    setBg(v, bg);
    roundCorners(v, size);
  }

  var s = [];
  try { s = v.subviews() || []; } catch (e) {}
  for (var i = 0; i < s.length; i++) {
    walk(s[i], d + 1, n, size, bg, bgSoft, op, sheet, inSession, inSlider);
  }
}

function apply() {
  if (!enabled) return;
  found = 0;
  faded = 0;
  visited = [];
  var pct = Number(pref("materialAlpha"));
  if (isNaN(pct)) pct = 42;
  pct = Math.max(0, Math.min(95, pct));
  var op = pct / 100;
  var bg = dark(op);
  var bgSoft = dark(op * 0.5);
  var classes = [
    "CCUIContentModuleContentContainerView",
    "CCUIContentModuleContainerView",
    "CCUIButtonModuleView",
    // Log 2026-12-31: CCUIRoundButton x8 already inside the 151x151
    // container walk; as roots they were painted twice (roots=40).
    "CCUIContinuousSliderView"
  ];
  var roots = 0;
  for (var c = 0; c < classes.length; c++) {
    var list = [];
    try { list = views(classes[c]) || []; } catch (e) {}
    roots += list.length;
    for (var i = 0; i < list.length; i++) {
      walk(list[i], 0, "", [0, 0], bg, bgSoft, op);
    }
  }
  var musicRoots = 0;
  var now = Date.now();
  if (now - lastLog > 5000) {
    lastLog = now;
    log("CCBlur roots=" + roots + " musicRoots=" + musicRoots +
        " found=" + found + " faded=" + faded + " opacity=" + pct);
  }
}

function restore() {
  for (var i = 0; i < saved.length; i++) {
    try { saved[i].v.setAlpha_(saved[i].a); } catch (e) {}
  }
  saved = [];
}

// Render only (1.2.8): expanded music session 317x566 opens white
// solid, then turns dark translucent once apply paints it. Hook
// setBackgroundColor: on MediaControlsModuleSessionView ONLY (not
// container/sheet): white/systemBackground is replaced in the same
// runloop with the exact soft dark paint apply uses (dark(op*0.5)),
// so first frame is already final colour. No walk in hook.
var inSessionBgHook = false;
function sessionSoftBg() {
  var pct = Number(pref("materialAlpha"));
  if (isNaN(pct)) pct = 42;
  pct = Math.max(0, Math.min(95, pct));
  return dark((pct / 100) * 0.5);
}
function isWhiteBg(color) {
  try {
    var b = String(color || "");
    return b.indexOf("systemBackground") >= 0 ||
      b.indexOf("UIExtendedGrayColorSpace 1 1") >= 0 ||
      b.indexOf("whiteColor") >= 0;
  } catch (e) { return false; }
}
try {
  hook("MediaControlsModuleSessionView", "setBackgroundColor:",
    function (self, orig, color) {
      if (!enabled || inSessionBgHook || !isWhiteBg(color)) {
        orig(color);
        return;
      }
      inSessionBgHook = true;
      try { orig(sessionSoftBg()); } catch (e) { orig(color); }
      inSessionBgHook = false;
    });
} catch (e) { log("CCBlur session bg hook skip " + e); }
// Hook trigger paints the session target only, never a full walk.
try {
  hook("MediaControlsModuleSessionView", "didMoveToWindow",
    function (self, orig) {
      orig();
      if (!enabled) return;
      try {
        if (isWhiteBg(self.backgroundColor())) setBg(self, sessionSoftBg());
      } catch (e) {}
    });
} catch (e) { log("CCBlur session move hook skip " + e); }

after(0.5, apply);
every(1, apply);
onPrefs(apply);
onSwitch(function (on) {
  enabled = !!on;
  if (on) apply(); else restore();
  log("CC Blur Restore " + (on ? "on" : "off"));
});
log("CC Blur Restore 1.2.8 loaded", device.model, "iOS", device.system);
