// CC Blur Restore 1.0.8 by Adnan (adnan120hz) - GPL-3.0, original code.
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
    var f = v.frame();
    if (f && f.length === 4) return [Number(f[2]), Number(f[3])];
    var p = String(f).split(",");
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
      setBg(v, size[0] > 100 ? bgLarge : bg);
      roundCorners(v, size);
    }
  } else if (CONTAINERS[n]) {
    found++;
    // Backdrop/sheet container (wide root, e.g. expanded Focus/connectivity
    // sheet) must NOT be painted: 1.0.7 painted it 92% opaque and killed the
    // background blur. Paint only inner cards/pills (nested, wide) at 85%
    // dark: dark over the white card base, blur around it stays alive.
    // Small tiles keep the proven 1.0.4 translucent paint.
    if (d === 0 && size[0] > 250) {
      // sheet/backdrop: leave background and blur untouched
    } else if (d > 0 && size[0] > 100) {
      setBg(v, bgLarge);
      roundCorners(v, size);
    } else {
      setBg(v, d === 0 ? bg : bgSoft);
      roundCorners(v, size);
    }
  } else if (size[0] > 100 && size[1] > 100 && isMusicBg(n)) {
    // Music module inner background (inside its container, deeper than 6).
    found++;
    setBg(v, bgLarge);
    roundCorners(v, size);
  } else if (d === 0 && n !== "CCUIRoundButton" && size[0] <= 250) {
    setBg(v, bg);
    roundCorners(v, size);
  }

  var s = [];
  try { s = v.subviews() || []; } catch (e) {}
  for (var i = 0; i < s.length; i++) {
    walk(s[i], d + 1, n, size, bg, bgSoft, bgLarge, op);
  }
}

var hookCache = [];
function paintRoot(root) {
  if (!enabled || !root) return;
  var pct = Number(pref("materialAlpha"));
  if (isNaN(pct)) pct = 42;
  pct = Math.max(0, Math.min(95, pct));
  var op = pct / 100;
  walk(root, 0, "", [0, 0], dark(op), dark(op * 0.5), dark(0.85), op);
}
function hookApply(self) {
  // Called from layoutSubviews/didMoveToWindow hooks: paint in the same
  // layout pass, before the frame is presented, so expanded views never
  // flash white waiting for a timer. Throttle per root; a size change
  // (expand/collapse) always repaints immediately.
  if (!enabled || !self) return;
  var size = frameSize(self);
  var now = Date.now();
  for (var i = 0; i < hookCache.length; i++) {
    if (hookCache[i].v === self) {
      var same = Math.abs(hookCache[i].w - size[0]) < 2 &&
                 Math.abs(hookCache[i].h - size[1]) < 2;
      if (same && now - hookCache[i].t < 120) return;
      hookCache[i].w = size[0]; hookCache[i].h = size[1];
      hookCache[i].t = now;
      paintRoot(self);
      return;
    }
  }
  hookCache.push({ v: self, w: size[0], h: size[1], t: now });
  if (hookCache.length > 80) hookCache.shift();
  paintRoot(self);
}
function apply() {
  if (!enabled) return;
  var t0 = Date.now();
  found = 0;
  faded = 0;
  var pct = Number(pref("materialAlpha"));
  if (isNaN(pct)) pct = 42;
  pct = Math.max(0, Math.min(95, pct));
  var op = pct / 100;
  var bg = dark(op);
  var bgSoft = dark(op * 0.5);
  var bgLarge = dark(0.85); // card only, never backdrop container
  var classes = [
    "CCUIContentModuleContentContainerView",
    "CCUIContentModuleContainerView",
    "CCUIButtonModuleView",
    "CCUIRoundButton",
    "CCUIContinuousSliderView",
    "MRUControlCenterView"
  ];
  var roots = 0;
  var seen = [];
  for (var c = 0; c < classes.length; c++) {
    var list = [];
    try { list = views(classes[c]) || []; } catch (e) {}
    for (var i = 0; i < list.length; i++) {
      if (seen.indexOf(list[i]) >= 0) continue;
      seen.push(list[i]);
      roots++;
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
        " found=" + found + " faded=" + faded + " opacity=" + pct +
        " applyMs=" + (Date.now() - t0));
  }
}

function restore() {
  for (var i = 0; i < saved.length; i++) {
    try { saved[i].v.setAlpha_(saved[i].a); } catch (e) {}
  }
  saved = [];
}

// Fastest legitimate trigger (jinsb source_template README): hook() runs on
// SpringBoard's main thread when the method is called, ~1ms, do not hook
// methods called thousands of times a second. layoutSubviews on the CC
// module/slider/button classes fires on expand/collapse/resize before the
// frame is drawn; didMoveToWindow fires when a view enters the window.
// The timer is only a safety net for system background resets.
var HOOK_CLASSES = [
  "CCUIContentModuleContentContainerView",
  "CCUIContentModuleContainerView",
  "CCUIButtonModuleView",
  "CCUIRoundButton",
  "CCUIContinuousSliderView",
  "MRUControlCenterView"
];
for (var h = 0; h < HOOK_CLASSES.length; h++) {
  (function (name) {
    try {
      hook(name, "layoutSubviews", function (self, orig) {
        orig();
        hookApply(self);
      });
    } catch (e) {}
    try {
      hook(name, "didMoveToWindow", function (self, orig) {
        orig();
        hookApply(self);
      });
    } catch (e) {}
  })(HOOK_CLASSES[h]);
}
apply();
after(0.05, apply);
every(0.5, apply);
onPrefs(apply);
onSwitch(function (on) {
  enabled = !!on;
  if (on) apply(); else restore();
  log("CC Blur Restore " + (on ? "on" : "off"));
});
log("CC Blur Restore 1.0.8 loaded", device.model, "iOS", device.system);
