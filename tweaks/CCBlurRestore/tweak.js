// CC Blur Restore 1.1.7 by Adnan (adnan120hz) - GPL-3.0, original code.
// 1.1.4 = 1.0.4 base + one mechanism: inside an expanded sheet (ancestor
// wider than 250pt), fade the plain white UIView
// alpha instead of painting dark over it. Painting dark 42% over opaque
// white is why expanded cards looked grey and killed the blur; fading
// lets the blurred backdrop show, same as the proven round buttons.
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
function fadeTo(v, target) {
  var a = 1;
  try { a = Number(v.alpha()); } catch (e) {}
  if (a > 0.99) {
    remember(v);
    try { v.setAlpha_(target); faded++; } catch (e) {}
  } else if (a > 0 && savedEntry(v)) {
    try { v.setAlpha_(target); } catch (e) {}
  }
}
var applying = false;
function setBg(v, bg) {
  if (!bg) return;
  applying = true;
  try { v.setBackgroundColor_(bg); faded++; } catch (e) {}
  applying = false;
}
function roundCorners(v, size) {
  // Fluid/rounded corners instead of clearing the container (1.0.3 regression):
  // keep the 1.0.2 dark background, just clip it to the tile shape.
  var m = Math.min(size[0], size[1]);
  if (!(m > 0)) return;
  // Fluid: keep the view's own corner radius (system animates it during
  // expand); only fall back when the layer has none. Never force pt values
  // over a native radius - that made square/oval corners mid-transition.
  var native = 0;
  try { native = Number(v.layer().cornerRadius()); } catch (e) {}
  if (!(native > 0)) {
    var r = m <= 80 ? m / 2 : 28;
    try { v.layer().setCornerRadius_(r); } catch (e) {}
  }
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
function musicWalk(v, d, bg, op, inSheet) {
  if (!v || d > 10) return;
  var n = cname(v);
  if (n === "UIImageView" || n === "UILabel" || n === "CCUICAPackageView") return;
  var size = frameSize(v);
  if (size[0] > 250) inSheet = true;
  if (d > 0 && size[0] > 100 && size[1] > 100 &&
      (n === "UIView" || isMusicBg(n))) {
    found++;
    if (inSheet && n === "UIView") {
      fadeTo(v, 0.10); roundCorners(v, size);
    } else {
      setBg(v, bg);
      roundCorners(v, size);
    }
  }
  var sub = [];
  try { sub = v.subviews() || []; } catch (e) {}
  for (var i = 0; i < sub.length; i++) musicWalk(sub[i], d + 1, bg, op, inSheet);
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

function walk(v, d, parentName, parentSize, bg, bgSoft, op, inSheet) {
  if (!v || d > 10) return;
  var n = cname(v);
  if (n === "UIImageView" || n === "UILabel" || n === "CCUICAPackageView") return;
  var size = frameSize(v);
  if (size[0] > 250) inSheet = true;
  var full = parentSize[0] > 0 && Math.abs(size[0] - parentSize[0]) < 2 &&
             Math.abs(size[1] - parentSize[1]) < 2;

  if (n === "UIView" && full) {
    found++;
    if (parentName === "CCUIRoundButton") {
      // State background (white/grey/blue). Lower alpha only, keep its colour
      // so Wi-Fi stays blue and the dark blurred backdrop shows through.
      fadeTo(v, op);
    } else if (inSheet && (size[0] > 100 || size[1] > 100)) {
      // Expanded card/pill background: fade the white view so the blurred
      // backdrop shows instead of grey paint over opaque white.
      fadeTo(v, 0.10);
      roundCorners(v, size);
    } else {
      // Main tile background: fade white to 0.10 over the container's
      // dark paint instead of painting over opaque white (black pekat).
      fadeTo(v, 0.10);
      roundCorners(v, size);
    }
  } else if (CONTAINERS[n]) {
    found++;
    setBg(v, d === 0 ? bg : bgSoft);
    roundCorners(v, size);
  } else if (size[0] > 100 && size[1] > 100 && isMusicBg(n)) {
    // Music module inner background (inside its container, deeper than 6).
    found++;
    setBg(v, bg);
    roundCorners(v, size);
  } else if (d === 0 && n !== "CCUIRoundButton") {
    setBg(v, bg);
    roundCorners(v, size);
  }

  var s = [];
  try { s = v.subviews() || []; } catch (e) {}
  for (var i = 0; i < s.length; i++) {
    walk(s[i], d + 1, n, size, bg, bgSoft, op, inSheet);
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
  // Target photo measured: music tile RGB(56,65,74), Focus (15,43,57),
  // slider top (29,56,67) over backdrop ~(36..61). Composite with white
  // fade w=0.10 over paint a=0.55 (+inner 0.05 x nested): out = 25 + 0.9*(12+0.38*B)
  // = 37 + 0.34*B -> B=60 gives ~57, colour/blur still 34% through.
  // Old stack (0.42 paint x3 layers) effective alpha 0.73 = hitam pekat.
  var bg = dark(0.60);
  var bgSoft = dark(0.05);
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
      walk(list[i], 0, "", [0, 0], bg, bgSoft, op, false);
    }
  }
  var musicRoots = 0;
  var musicClasses = ["MRUControlCenterView", "MRUNowPlayingView",
                      "MRUArtworkView", "CCUIMediaControlsView"];
  for (var m = 0; m < musicClasses.length; m++) {
    var mlist = [];
    try { mlist = views(musicClasses[m]) || []; } catch (e) {}
    musicRoots += mlist.length;
    for (var j = 0; j < mlist.length; j++) musicWalk(mlist[j], 0, bg, op, false);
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

after(0.1, apply);
// Video audit 1.1.4: expanded views render grey/white then dark ~1-2s later
// because apply only ran every(1). didMoveToWindow fires once when a module
// enters the window; debounce one apply 0.05s later. No walk in the hook,
// no layoutSubviews (heavy in 1.0.8), interval unchanged.
var applyPending = false;
function scheduleApply() {
  if (applyPending || !enabled) return;
  applyPending = true;
  after(0.05, function () { applyPending = false; apply(); });
}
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
      hook(name, "didMoveToWindow", function (self, orig) {
        orig();
        scheduleApply();
      });
    } catch (e) {}
  })(HOOK_CLASSES[h]);
}
after(0.5, apply);
every(1, apply);
onPrefs(apply);
onSwitch(function (on) {
  enabled = !!on;
  if (on) apply(); else restore();
  log("CC Blur Restore " + (on ? "on" : "off"));
});
// Render stability (1x render): system resets container background to
// white on layout/expand, timer repaint = flicker overlay. Hook
// setBackgroundColor: on CC container classes only (not UIView global):
// replace incoming colour with our dark translucent in the same runloop,
// before the frame is presented. Hook cost ~1ms per docs, containers are
// few dozen, no walk inside. Guard prevents recursion from our own setBg.
var darkCached = dark(0.60);
var BG_HOOK_CLASSES = Object.keys(CONTAINERS).concat(["CCUIButtonModuleView"]);
for (var b = 0; b < BG_HOOK_CLASSES.length; b++) {
  (function (name) {
    try {
      hook(name, "setBackgroundColor:", function (self, orig, color) {
        if (!enabled || applying || !darkCached) { orig(color); return; }
        orig(darkCached);
      });
    } catch (e) {}
  })(BG_HOOK_CLASSES[b]);
}
log("CC Blur Restore 1.1.7 loaded", device.model, "iOS", device.system);
