// CC Blur Restore 1.0.7 by Adnan (adnan120hz) - GPL-3.0, original code.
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
function isMusicBg(n) {
  var t = n.toLowerCase();
  return t.indexOf("mru") >= 0 || t.indexOf("media") >= 0 ||
         t.indexOf("artwork") >= 0 || t.indexOf("material") >= 0 ||
         t.indexOf("backdrop") >= 0 || t.indexOf("platter") >= 0 ||
         t.indexOf("background") >= 0;
}
function musicWalk(v, d, bg) {
  if (!v || d > 10) return;
  var n = cname(v);
  if (n === "UIImageView" || n === "UILabel" || n === "CCUICAPackageView") return;
  var size = frameSize(v);
  if (d > 0 && size[0] > 100 && size[1] > 100 &&
      (n === "UIView" || isMusicBg(n))) {
    found++;
    setBg(v, bg);
    roundCorners(v, size);
  }
  var sub = [];
  try { sub = v.subviews() || []; } catch (e) {}
  for (var i = 0; i < sub.length; i++) musicWalk(sub[i], d + 1, bg);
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

function walk(v, d, parentName, parentSize, bg, bgSoft, bgLarge, op) {
  if (!v || d > 10) return;
  var n = cname(v);
  if (n === "UIImageView" || n === "UILabel" || n === "CCUICAPackageView") return;
  var size = frameSize(v);
  var full = parentSize[0] > 0 && Math.abs(size[0] - parentSize[0]) < 2 &&
             Math.abs(size[1] - parentSize[1]) < 2;

  if (n === "UIView" && parentName === "_CCUIBaseSliderContentView" &&
      parentSize[0] > 0 && Math.abs(size[0] - parentSize[0]) < 2 &&
      size[1] > 10 && size[1] < parentSize[1] - 2) {
    // Slider fill (probe: UIView 0,94.33,68,56.67 inside 68x151 content).
    // Alpha only: no background paint, no corner radius (radius on this
    // non-square fill is what made the volume pill oval in 1.0.5).
    found++;
    var fa = 1;
    try { fa = Number(v.alpha()); } catch (e) {}
    if (fa > 0.99) {
      remember(v);
      try { v.setAlpha_(0.78); faded++; } catch (e) {}
    } else if (fa > 0 && savedEntry(v)) {
      try { v.setAlpha_(0.78); } catch (e) {}
    }
  } else if (n === "UIView" && full) {
    found++;
    if (parentName === "CCUIRoundButton") {
      // State background (white/grey/blue). Lower alpha only, keep its colour
      // so Wi-Fi stays blue and the dark blurred backdrop shows through.
      var a = 1;
      try { a = Number(v.alpha()); } catch (e) {}
      if (a > 0.99) {
        remember(v);
        try { v.setAlpha_(op); faded++; } catch (e) {}
      } else if (a > 0 && savedEntry(v)) {
        try { v.setAlpha_(op); } catch (e) {}
      }
    } else {
      setBg(v, bg);
      roundCorners(v, size);
    }
  } else if (CONTAINERS[n]) {
    found++;
    // Wide roots (expanded cards/pills, music, connectivity) sit on a white
    // base: 42% dark paint over white renders grey (video 2.0-4.5s), and a
    // system reset renders white. Paint wide roots near-opaque dark instead.
    // Small tiles keep the proven 1.0.4 translucent paint.
    setBg(v, d === 0 ? (size[0] > 100 ? bgLarge : bg) : bgSoft);
    roundCorners(v, size);
  } else if (size[0] > 100 && size[1] > 100 && isMusicBg(n)) {
    // Music module inner background (inside its container, deeper than 6).
    found++;
    setBg(v, bgLarge);
    roundCorners(v, size);
  } else if (d === 0 && n !== "CCUIRoundButton") {
    setBg(v, size[0] > 100 ? bgLarge : bg);
    roundCorners(v, size);
  }

  var s = [];
  try { s = v.subviews() || []; } catch (e) {}
  for (var i = 0; i < s.length; i++) {
    walk(s[i], d + 1, n, size, bg, bgSoft, bgLarge, op);
  }
}

function apply() {
  if (!enabled) return;
  found = 0;
  faded = 0;
  var pct = Number(pref("materialAlpha"));
  if (isNaN(pct)) pct = 42;
  pct = Math.max(0, Math.min(95, pct));
  var op = pct / 100;
  var bg = dark(op);
  var bgSoft = dark(op * 0.5);
  var bgLarge = dark(Math.max(op, 0.92));
  var classes = [
    "CCUIContentModuleContentContainerView",
    "CCUIContentModuleContainerView",
    "CCUIButtonModuleView",
    "CCUIRoundButton",
    "CCUIContinuousSliderView",
    "MRUControlCenterView"
  ];
  var roots = 0;
  for (var c = 0; c < classes.length; c++) {
    var list = [];
    try { list = views(classes[c]) || []; } catch (e) {}
    roots += list.length;
    for (var i = 0; i < list.length; i++) {
      walk(list[i], 0, "", [0, 0], bg, bgSoft, bgLarge, op);
    }
  }
  var musicRoots = 0;
  var musicClasses = ["MRUControlCenterView", "MRUNowPlayingView",
                      "MRUArtworkView", "CCUIMediaControlsView"];
  for (var m = 0; m < musicClasses.length; m++) {
    var mlist = [];
    try { mlist = views(musicClasses[m]) || []; } catch (e) {}
    musicRoots += mlist.length;
    for (var j = 0; j < mlist.length; j++) musicWalk(mlist[j], 0, bgLarge);
  }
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

after(0.25, apply);
every(0.25, apply);
onPrefs(apply);
onSwitch(function (on) {
  enabled = !!on;
  if (on) apply(); else restore();
  log("CC Blur Restore " + (on ? "on" : "off"));
});
log("CC Blur Restore 1.0.7 loaded", device.model, "iOS", device.system);
