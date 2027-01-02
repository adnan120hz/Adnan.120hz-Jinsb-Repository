// Folder iOS 18 UI 1.0.0 by Adnan (adnan120hz) - original code.
// Mechanism inspired by noglass by nou / meowfox (learning only);
// no noglass code inside. Folder background white solid after
// Solarium off: intercept the folder glass at the source so the
// white cover is never configured, then put a classic ultra-thin
// blur panel + light tint in its place (iOS 18 folder look).
// SAFETY: hook-only, no timer loop, no census, no tree walk.
var active = true;
var updating = false;
var PANEL_TAG = 12031;
var blurCache = null;
var saved = null;
var installed = {};
var logCount = 0;

function cname(v) { try { return String(v.class() || ""); } catch (e) { return ""; } }
function boundsOf(v) {
  try {
    var b = v.bounds();
    if (b && b.length === 4) return [Number(b[0]), Number(b[1]), Number(b[2]), Number(b[3])];
  } catch (e) {}
  try {
    var p = String(v.frame()).split(",");
    if (p.length === 4) return [0, 0, parseFloat(p[2]), parseFloat(p[3])];
  } catch (e) {}
  return [0, 0, 0, 0];
}
function intensity() {
  var pct = 30;
  try { pct = Number(pref("frostIntensity")); } catch (e) {}
  if (!(pct >= 0 && pct <= 100)) pct = 30;
  return pct;
}
function blur() {
  if (!blurCache) {
    // UIBlurEffectStyle systemUltraThinMaterial = 6.
    try { blurCache = cls("UIBlurEffect").effectWithStyle_(6); }
    catch (e) { return null; }
  }
  return blurCache;
}
function tintColor() {
  try { return cls("UIColor").colorWithWhite_alpha_(1, intensity() / 100 * 0.4); }
  catch (e) { return null; }
}
function clearColor() {
  try { return cls("UIColor").clearColor(); } catch (e) { return null; }
}
function savedMap() {
  if (!saved) {
    try { saved = cls("NSMapTable").weakToStrongObjectsMapTable(); }
    catch (e) { saved = null; }
  }
  return saved;
}
function note(msg) {
  if (logCount >= 20) return;
  logCount++;
  log("FolderFrost " + msg);
}
function findPanel(host) {
  try {
    var subs = host.subviews() || [];
    for (var i = 0; i < subs.length; i++) {
      var t = 0;
      try { t = Number(subs[i].tag()); } catch (e) {}
      if (t === PANEL_TAG) return subs[i];
    }
  } catch (e) {}
  return null;
}
function remember(host) {
  var map = savedMap();
  if (!map) return;
  var prev = null;
  try { prev = map.objectForKey_(host); } catch (e) {}
  if (prev) return;
  var color = null;
  try { color = host.backgroundColor(); } catch (e) {}
  try { map.setObject_forKey_({ color: color || false }, host); } catch (e) {}
}
function applyFolder(host) {
  if (!active || !host || updating) return;
  var rect = boundsOf(host);
  if (!(rect[2] > 40 && rect[3] > 40)) return;
  updating = true;
  try {
    remember(host);
    var panel = findPanel(host);
    if (!panel) {
      try {
        panel = cls("UIVisualEffectView").alloc().initWithEffect_(blur());
      } catch (e) { panel = null; }
      if (!panel) { updating = false; return; }
      try { panel.setTag_(PANEL_TAG); } catch (e) {}
      try { panel.setUserInteractionEnabled_(false); } catch (e) {}
      try { host.insertSubview_atIndex_(panel, 0); }
      catch (e) { try { host.addSubview_(panel); } catch (e2) {} }
      note("panel inserted " + cname(host) + " " + Math.round(rect[2]) + "x" + Math.round(rect[3]));
    }
    try { panel.setFrame_(rect); } catch (e) {}
    try { panel.setAutoresizingMask_(18); } catch (e) {}
    // Tint lives on the panel content view so it frosts over blur.
    try {
      var content = panel.contentView();
      if (content) content.setBackgroundColor_(tintColor());
    } catch (e) {}
    var radius = 0;
    try { radius = Number(host.layer().cornerRadius()); } catch (e) {}
    if (!(radius > 0)) radius = Math.min(rect[2], rect[3]) * 0.2;
    try { panel.layer().setCornerRadius_(radius); } catch (e) {}
    try { panel.layer().setCornerCurve_("continuous"); } catch (e) {}
    try { panel.setClipsToBounds_(true); } catch (e) {}
    // Host white cover off; panel is the only background.
    try { host.setBackgroundColor_(clearColor()); } catch (e) {}
  } catch (e) { note("apply err " + e); }
  updating = false;
}
function restoreAll() {
  var map = savedMap();
  if (!map) return;
  updating = true;
  try {
    var keys = map.keyEnumerator().allObjects() || [];
    for (var i = 0; i < keys.length; i++) {
      var host = keys[i];
      var record = null;
      try { record = map.objectForKey_(host); } catch (e) {}
      var panel = findPanel(host);
      if (panel) { try { panel.removeFromSuperview(); } catch (e) {} }
      if (record && record.color) {
        try { host.setBackgroundColor_(record.color); } catch (e) {}
      }
      try { map.removeObjectForKey_(host); } catch (e) {}
    }
  } catch (e) {}
  updating = false;
}
function refreshVisible() {
  if (!active) return;
  var list = null;
  try { list = views("SBFolderBackgroundView"); } catch (e) {}
  if (list) for (var i = 0; i < list.length; i++) applyFolder(list[i]);
}
function install(name, selector, fn) {
  var id = name + " " + selector;
  if (installed[id]) return;
  try { if (hook(name, selector, fn) !== false) installed[id] = 1; }
  catch (e) {}
}
// Intercept glass at the source: orig never runs while active, so
// the white glass cover is never configured on the folder.
install("SBFolderBackgroundView", "updateGlass", function (self, orig) {
  if (!active) { orig(); return; }
  applyFolder(self);
});
install("SBFolderBackgroundView", "layoutSubviews", function (self, orig) {
  orig();
  applyFolder(self);
});
install("SBFolderBackgroundView", "didMoveToWindow", function (self, orig) {
  orig();
  applyFolder(self);
  after(0.05, function () { applyFolder(self); });
});
// Folder glass apply family on UIView (guarded; only folder hosts).
["sbh_applyFolderGlass", "sbh_applyFolderGlassWithGrouping:"].forEach(function (sel) {
  install("UIView", sel, function (self, orig, arg) {
    if (!active) { orig(arg); return; }
    if (cname(self) === "SBFolderBackgroundView") { applyFolder(self); return; }
    orig(arg);
  });
});
onSwitch(function (on) {
  active = on;
  if (on) refreshVisible(); else restoreAll();
});
try { onPrefs(function () { refreshVisible(); }); } catch (e) {}
after(0.1, refreshVisible);
log("Folder iOS 18 UI 1.0.0 loaded");
