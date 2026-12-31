// CC Blur Restore 1.0.9 by Adnan (adnan120hz) - GPL-3.0, original code.
// LIGHTWEIGHT rewrite. 1.0.8 hooked layoutSubviews on 6 CC classes and
// walked the whole subtree on every call: during expand/collapse animation
// size changes every frame, so the 120ms throttle never applied, nested
// roots re-walked overlapping subtrees on SpringBoard's main thread, and
// painting/clipping inside layout re-triggered layout. Result: berat parah.
// 1.0.8 also painted nested wide containers at 85% dark, which covered the
// expanded sheet and killed the background blur.
// 1.0.9: NO layoutSubviews hook. One walk builds a target cache (rebuilt
// every 1.5s or when a view enters the window); a cheap 0.1s timer only
// re-applies background/alpha to cached targets - no class/frame/subview
// calls. Sheet/backdrop containers are never painted (and any paint left
// by 1.0.7/1.0.8 on them is cleared once) so blur stays alive. Only cards,
// pills and small tiles are painted. Main CC keeps the proven 1.0.4 look.
var enabled = true;
var saved = [];
var targets = [];      // {v, kind} kind: bg|bgCard|alpha|fill|sheet
var lastBuild = 0;
var lastLog = 0;
var dirty = true;

function cname(v) {
  try { return String(v.class() || ""); } catch (e) { return ""; }
}
function dark(a) {
  try { return cls("UIColor").colorWithWhite_alpha_(0.08, a); }
  catch (e) { return null; }
}
function clearColor() {
  try { return cls("UIColor").clearColor(); } catch (e) { return null; }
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
  for (var i = 0; i < saved.length; i++) if (saved[i].v === v) return saved[i];
  return null;
}
function remember(v) {
  if (savedEntry(v)) return;
  var a = 1;
  try { a = Number(v.alpha()); } catch (e) {}
  saved.push({ v: v, a: a });
}
function addTarget(v, kind) {
  for (var i = 0; i < targets.length; i++) {
    if (targets[i].v === v) return;
  }
  targets.push({ v: v, kind: kind, cleared: false });
}
function roundOnce(v, size) {
  // Radius set once at cache build, never in the fast timer.
  // Pill shapes (expanded slider) get half the short side so corners match
  // the pill; 1.0.8 used 28pt and left black square corners.
  var m = Math.min(size[0], size[1]);
  var M = Math.max(size[0], size[1]);
  if (!(m > 0)) return;
  var r = (m <= 80 || M > m * 1.8) ? m / 2 : 28;
  try { v.layer().setCornerRadius_(r); } catch (e) {}
  try { v.layer().setMasksToBounds_(true); } catch (e) {}
  try { v.setClipsToBounds_(true); } catch (e) {}
}
function isSheet(size) {
  // Expanded sheet/backdrop: near screen width or very tall. Never paint.
  return size[0] > 230 || (size[0] > 200 && size[1] > 350);
}
function isMusicBg(n) {
  var t = n.toLowerCase();
  return t.indexOf("mru") >= 0 || t.indexOf("media") >= 0 ||
         t.indexOf("artwork") >= 0 || t.indexOf("material") >= 0 ||
         t.indexOf("platter") >= 0;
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

function collect(v, d, parentName, parentSize) {
  if (!v || d > 10) return;
  var n = cname(v);
  if (n === "UIImageView" || n === "UILabel" || n === "CCUICAPackageView") return;
  var size = frameSize(v);
  var full = parentSize[0] > 0 && Math.abs(size[0] - parentSize[0]) < 2 &&
             Math.abs(size[1] - parentSize[1]) < 2;

  if (isSheet(size) && CONTAINERS[n]) {
    addTarget(v, "sheet"); // clear stale 1.0.7/1.0.8 paint once, then leave
  } else if (n === "UIView" && parentName === "_CCUIBaseSliderContentView" &&
      parentSize[0] > 0 && Math.abs(size[0] - parentSize[0]) < 2 &&
      size[1] > 10 && size[1] < parentSize[1] - 2) {
    addTarget(v, "fill"); // alpha only, no paint/radius (oval in 1.0.5)
  } else if (n === "UIView" && full) {
    if (parentName === "CCUIRoundButton") {
      addTarget(v, "alpha"); // keep colour (Wi-Fi blue), fade only
    } else if (!isSheet(size)) {
      addTarget(v, size[0] > 100 ? "bgCard" : "bg");
      roundOnce(v, size);
    }
  } else if (CONTAINERS[n]) {
    if (size[0] > 100 && size[1] > 60) {
      // Expanded card/pill/slider body only (sheet excluded above).
      addTarget(v, "bgCard");
      roundOnce(v, size);
    } else if (size[0] <= 100) {
      addTarget(v, d === 0 ? "bg" : "bgSoft");
      roundOnce(v, size);
    }
  } else if (size[0] > 100 && size[1] > 100 && !isSheet(size) && isMusicBg(n)) {
    addTarget(v, "bgCard");
    roundOnce(v, size);
  } else if (d === 0 && n !== "CCUIRoundButton" && size[0] <= 230) {
    addTarget(v, "bg");
    roundOnce(v, size);
  }

  var s = [];
  try { s = v.subviews() || []; } catch (e) {}
  for (var i = 0; i < s.length; i++) collect(s[i], d + 1, n, size);
}

function buildCache() {
  targets = [];
  var classes = [
    "CCUIContentModuleContentContainerView",
    "CCUIContentModuleContainerView",
    "CCUIButtonModuleView",
    "CCUIRoundButton",
    "CCUIContinuousSliderView",
    "MRUControlCenterView",
    "MRUNowPlayingView",
    "CCUIMediaControlsView"
  ];
  var seen = [];
  for (var c = 0; c < classes.length; c++) {
    var list = [];
    try { list = views(classes[c]) || []; } catch (e) {}
    for (var i = 0; i < list.length; i++) {
      if (seen.indexOf(list[i]) >= 0) continue;
      seen.push(list[i]);
      collect(list[i], 0, "", [0, 0]);
    }
  }
  lastBuild = Date.now();
  dirty = false;
}

function paintCached() {
  if (!enabled) return;
  var pct = Number(pref("materialAlpha"));
  if (isNaN(pct)) pct = 42;
  pct = Math.max(0, Math.min(95, pct));
  var op = pct / 100;
  var bg = dark(op);
  var bgSoft = dark(op * 0.5);
  var bgCard = dark(0.78); // card only: dark over white base, blur around lives
  var cc = null;
  for (var i = 0; i < targets.length; i++) {
    var t = targets[i];
    try {
      if (t.kind === "sheet") {
        if (!t.cleared) {
          if (!cc) cc = clearColor();
          if (cc) t.v.setBackgroundColor_(cc);
          t.cleared = true;
        }
      } else if (t.kind === "alpha") {
        var a = Number(t.v.alpha());
        if (a > 0.99) remember(t.v);
        if (a > 0) t.v.setAlpha_(op);
      } else if (t.kind === "fill") {
        var fa = Number(t.v.alpha());
        if (fa > 0.99) remember(t.v);
        if (fa > 0) t.v.setAlpha_(0.55); // translucent, not solid light
      } else if (t.kind === "bgCard") {
        if (bgCard) t.v.setBackgroundColor_(bgCard);
      } else if (t.kind === "bgSoft") {
        if (bgSoft) t.v.setBackgroundColor_(bgSoft);
      } else {
        if (bg) t.v.setBackgroundColor_(bg);
      }
    } catch (e) {}
  }
  var now = Date.now();
  if (now - lastLog > 5000) {
    lastLog = now;
    log("CCBlur targets=" + targets.length + " opacity=" + pct);
  }
}

function tick() {
  if (!enabled) return;
  if (dirty || Date.now() - lastBuild > 1500) buildCache();
  if (targets.length === 0) return; // CC closed: near-zero cost
  paintCached();
}

function restore() {
  for (var i = 0; i < saved.length; i++) {
    try { saved[i].v.setAlpha_(saved[i].a); } catch (e) {}
  }
  saved = [];
}

// Only didMoveToWindow: fires once when a module enters the window, not per
// layout frame. It just flags the cache dirty; the cheap timer rebuilds and
// paints within 0.1s. No subtree walk inside any hook.
var HOOK_CLASSES = [
  "CCUIContentModuleContentContainerView",
  "CCUIContinuousSliderView",
  "MRUControlCenterView"
];
for (var h = 0; h < HOOK_CLASSES.length; h++) {
  (function (name) {
    try {
      hook(name, "didMoveToWindow", function (self, orig) {
        orig();
        dirty = true;
      });
    } catch (e) {}
  })(HOOK_CLASSES[h]);
}
tick();
every(0.1, tick);
onPrefs(tick);
onSwitch(function (on) {
  enabled = !!on;
  if (on) { dirty = true; tick(); } else restore();
  log("CC Blur Restore " + (on ? "on" : "off"));
});
log("CC Blur Restore 1.0.9 loaded", device.model, "iOS", device.system);
