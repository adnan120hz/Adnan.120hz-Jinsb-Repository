// CC Blur Restore 1.5.3 by Adnan (adnan120hz) - GPL-3.0, original code.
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
  // 1.5.1 re-audit reference (828x1792): backdrop lum ~49-62,
  // tile interior 23-34, music 33->27 gradient, slider top ~57:
  // dark GREY translucent, backdrop blur still shows through,
  // not pure black. Pure-black paint was too pekat. Paint back
  // to white 0.08 (1.3.2 approved) + default pct 36: stacked
  // layers eff ~0.66 -> tile lum ~32 over 55 backdrop, blur
  // gradient visible like reference.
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
  // 1.5.3 measured in pt from iOS 18 reference (828x1792 = 414x896pt):
  // grid unit 68pt, gap 17pt, margin 46pt.
  // - Big tile 153x153pt (68+17+68): corner left-edge insets fit a
  //   CIRCLE R=30pt exactly (y160 inset15, y166 inset7.5, y172
  //   inset3.5). This is the only "kotak" part: circular R30.
  // - Slider 68x153pt: top/bottom insets wider than a circle,
  //   pill R=34pt (=width/2) CONTINUOUS curve. Fill white bottom
  //   follows the same pill. 1.5.2 forced slider R23 circular, so
  //   the black container corners stuck out past the pill fill
  //   (device shot: black sisa at bottom corners). Container must
  //   match fill exactly: R=m/2 continuous.
  // - DND/Focus 153x69pt: pill R=34.5pt (=height/2) continuous,
  //   not R27 circular. Circle 68pt diameter: R=m/2 continuous.
  var bigTile = m > 80 && Math.abs(size[0] - size[1]) < 4;
  var r = bigTile ? 30 : m / 2;
  try { v.layer().setCornerCurve_(bigTile ? "circular" : "continuous"); } catch (e) {}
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
  // Clean log EXP1: active state UIView bg name = systemBlueColor /
  // systemOrangeColor / systemGreenColor; white state =
  // UIExtendedGrayColorSpace 1 1. Colored = original active colour.
  try {
    var b = String(v.backgroundColor() || "");
    return b.indexOf("system") >= 0 && b.indexOf("Color") >= 0 &&
      b.indexOf("systemBackground") < 0 && b.indexOf("labelColor") < 0;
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
function walk(v, d, parentName, parentSize, bg, bgSoft, op, sheet, inSession, inSlider, inMusic) {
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
    // Probe 1.0.7 clean log: fill UIView native clip=true mask=true,
    // frame height = value (volume 66 -> 151 across dumps), child
    // MTMaterialView is full 151 tall offset -y. clearRadius set
    // clip/mask false every apply, so the white material rendered
    // full-pill no matter the fill frame: fill looked stuck white.
    // Keep native clip/mask, radius 0 only (flat top).
    if (parentName === "_CCUIBaseSliderContentView" && size[0] >= 60) {
      try { v.layer().setCornerRadius_(0); } catch (e) {}
      try { v.layer().setMasksToBounds_(true); } catch (e) {}
      try { v.setClipsToBounds_(true); } catch (e) {}
    }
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
    } else if (inMusic) {
      // 1.5.2: main music tile was solid black, no blur (device shot:
      // music lum ~21 vs connectivity ~44). Stacked paint: container
      // + music-bg descendants + full-frame descendants each bg.
      // One painted layer only (the music-bg entry below); inner
      // full-frame views cleared so backdrop blur shows through.
      setBg(v, dark(0));
      roundCorners(v, size);
    } else if (!inSession) {
      // Inside expanded music session: no second surface. Session is
      // the one painted layer (log EXP0); full-frame descendants
      // (crossfade/backdrop/artwork frames) painted again showed
      // stacked overlay edges.
      setBg(v, bg);
      // Slider fill must stay flat on top like brightness; our radius
      // made the volume fill top oval. No radius/clip inside slider.
      if (inSlider) clearRadius(v); else roundCorners(v, size);
    }
  } else if (CONTAINERS[n]) {
    if (n === "CCUIContentModuleContainerView" && size[0] > 250) {
      setBg(v, dark(0)); // clear leftover full-sheet paint from <=1.2.2
    } else if (inMusic) {
      setBg(v, dark(0));
      roundCorners(v, size);
    } else if (!sheetAncestor && !inSession) {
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
  } else if (inMusic && !inSession && !inSlider && size[0] > 100 && size[1] > 100 && isMusicBg(n)) {
    setBg(v, dark(0));
    roundCorners(v, size);
  } else if (!inSession && !inSlider && size[0] > 100 && size[1] > 100 && isMusicBg(n)) {
    inMusic = true;
    // Music module inner background (inside its container, deeper than 6).
    // Skipped inside expanded session: CrossfadeImageView (336, a=0.55)
    // + BackdropView (317x566, a=0) painted over session = stacked dark.
    found++;
    setBg(v, bg);
    if (inSlider) clearRadius(v); else roundCorners(v, size);
  } else if (d === 0 && n !== "CCUIRoundButton") {
    setBg(v, bg);
    roundCorners(v, size);
  }

  var s = [];
  try { s = v.subviews() || []; } catch (e) {}
  for (var i = 0; i < s.length; i++) {
    walk(s[i], d + 1, n, size, bg, bgSoft, op, sheet, inSession, inSlider, inMusic);
  }
}

function apply() {
  if (!enabled) return;
  found = 0;
  faded = 0;
  visited = [];
  var pct = Number(pref("materialAlpha151"));
  if (isNaN(pct)) pct = 36;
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

// Timing only (1.2.4): expanded music opens white, then turns dark
// translucent once the every(1) timer paints the new session view.
// Trigger one debounced apply as soon as a container/session view
// moves to a window, so the first frames are already painted.
// No walk in the hook; colours/alpha/radius unchanged from 1.2.1.
var applyPending = false;
function scheduleApply() {
  if (applyPending || !enabled) return;
  applyPending = true;
  after(0.05, function () { applyPending = false; apply(); });
}
var HOOK_CLASSES = [
  "CCUIContentModuleContentContainerView",
  "CCUIContentModuleContainerView",
  "MediaControls.MediaControlsModuleSessionView",
  "MRUControlCenterView",
  "MRUNowPlayingView"
];
for (var h = 0; h < HOOK_CLASSES.length; h++) {
  (function (name) {
    try {
      hook(name, "didMoveToWindow", function (self, orig) {
        orig();
        scheduleApply();
      });
    } catch (e) { log("CCBlur hook skip " + name + " " + e); }
  })(HOOK_CLASSES[h]);
}

// Render only (1.3.1, class name fixed 1.3.2): expanded music opens white ~1s, then dark
// translucent once apply paints the session. Hook setBackgroundColor:
// on MediaControlsModuleSessionView ONLY (not container/sheet):
// white/systemBackground is replaced in the same runloop with the
// exact soft dark paint apply uses (dark(op*0.5)), so the first
// frame is already the final colour. Guard against recursion.
// No other branch, slider, or colour is changed from 1.3.0.
var inSessionBgHook = false;
function sessionSoftBg() {
  var pct = Number(pref("materialAlpha151"));
  if (isNaN(pct)) pct = 36;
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
  hook("MediaControls.MediaControlsModuleSessionView", "setBackgroundColor:",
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

after(0.5, apply);
every(1, apply);
onPrefs(apply);
onSwitch(function (on) {
  enabled = !!on;
  if (on) apply(); else restore();
  log("CC Blur Restore " + (on ? "on" : "off"));
});
log("CC Blur Restore 1.5.3 loaded", device.model, "iOS", device.system);
