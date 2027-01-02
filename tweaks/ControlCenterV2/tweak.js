// Control Center V2.0 2.0.4 by Adnan (adnan120hz) - original code.
// Mechanism inspired by noglass by meowfox (https://jinsb.meowfox.net);
// no meowfox code inside. iOS 18 corner + glow customization by Adnan.
// 2.0.0 failed on device (no change): it called the original glass
// configuration first, then inserted a panel behind the white cover
// and never darkened the overlay. 2.0.2 intercepts at the source:
// glass is never configured on our surfaces, host background channel
// is cleared before the panel goes in, overlay gets dark material.
// SAFETY: hook-only + one-shot refresh after presentation. No timer
// loop, no census, no tree walk (probe census preceded a respring).
var active = true;
var updating = false;
var TILE_TAG = 12021;
var CUSTOM_TAG = 12022;
var MENU_TAG = 12023;
var OVERLAY_TAG = 12024;
var MEDIA_TAG = 12025;
var blurCache = {};
var saved = null;
var overlaySaved = null;
var installed = {};
var counts = { tile: 0, custom: 0, overlay: 0, round: 0, slider: 0 };

function cname(v) { try { return String(v.class() || ""); } catch (e) { return ""; } }
function isKind(v, name) {
  try { var c = cls(name); return !!(v && c && v.isKindOfClass_(c)); }
  catch (e) { return false; }
}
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
function prefOn(key) {
  if (!active) return false;
  try {
    if (pref(key) === false) return false;
    if (key === "custom" && pref("tiles") === false) return false;
  } catch (e) {}
  return true;
}
function tileRadius() {
  var r = 23;
  try { r = Number(pref("cornerRadius")); } catch (e) {}
  if (!(r >= 0 && r <= 60)) r = 23;
  return r;
}
function radiusFor(w, h) {
  var m = Math.min(w, h);
  if (!(m > 0)) return 0;
  if (h > w * 1.5 && w <= 80) return Math.min(tileRadius(), w / 2); // slider follows pref
  if (h > w * 1.5) return tileRadius();
  return m <= 80 ? m / 2 : tileRadius();
}
function blur(style) {
  if (!blurCache[style]) {
    try { blurCache[style] = cls("UIBlurEffect").effectWithStyle_(style); }
    catch (e) { return null; }
  }
  return blurCache[style];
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
function sameValue(a, b) {
  if (!a && !b) return true;
  if (!a || !b) return false;
  try { return !!a.isEqual_(b); } catch (e) { return a === b; }
}
function inspect(msg) {
  try { if (pref("inspect") === false) return; } catch (e) {}
  log("CCV2 " + msg);
}

// Swap a view's background material for classic blur (channel
// "background"), its effect (channel "effect"), or clear both so an
// inserted panel is the only background (channel "panel").
// Original material + color are saved once and restored on off.
function swapMaterial(view, key, channel) {
  if (!view || updating || !prefOn(key)) return;
  updating = true;
  try {
    var current = null;
    try {
      current = channel === "effect" ? view.effect() : view.call("_background");
    } catch (e) {}
    var next = channel === "panel" ? null : blur(16);
    var map = savedMap();
    var prev = null;
    try { prev = map ? map.objectForKey_(view) : null; } catch (e) {}
    var ours = !!(prev && sameValue(current, prev.applied));
    var color = null;
    try { color = view.backgroundColor(); } catch (e) {}
    var empty = clearColor();
    if (ours && prev.channel === channel && sameValue(current, next) &&
        (!color || sameValue(color, empty))) return;
    var record = {
      key: key, channel: channel, applied: next || false,
      original: ours ? prev.original : (current || false),
      color: (prev && prev.color) || color || false
    };
    try { if (map) map.setObject_forKey_(record, view); } catch (e) {}
    if (color && empty && !sameValue(color, empty)) {
      try { view.setBackgroundColor_(empty); } catch (e) {}
    }
    if (channel === "effect") {
      try { view.setEffect_(next); } catch (e) {}
    } else if (current || next) {
      try { view.call("_setBackground:", next); } catch (e) {}
    }
  } catch (e) { inspect("swap err " + e); }
  updating = false;
}
function restoreSaved() {
  var map = savedMap();
  if (!map) return;
  updating = true;
  try {
    var keys = map.keyEnumerator().allObjects() || [];
    for (var i = 0; i < keys.length; i++) {
      var view = keys[i];
      var record = null;
      try { record = map.objectForKey_(view); } catch (e) {}
      if (!record) continue;
      var now = null;
      try {
        now = record.channel === "effect" ? view.effect() : view.call("_background");
      } catch (e) {}
      if (sameValue(now, record.applied)) {
        try {
          if (record.channel === "effect") view.setEffect_(record.original || null);
          else view.call("_setBackground:", record.original || null);
        } catch (e) {}
      }
      try {
        var empty = clearColor();
        if (record.color && empty && sameValue(view.backgroundColor(), empty)) {
          view.setBackgroundColor_(record.color);
        }
      } catch (e) {}
      try { map.removeObjectForKey_(view); } catch (e) {}
    }
  } catch (e) {}
  updating = false;
}

function factoryMaterial() {
  try {
    var type = cls("CCUIControlCenterMaterialView");
    var made = type ? type.call("_moduleBackgroundMaterialView") : null;
    if (made) return made;
  } catch (e) {}
  try {
    var mt = cls("MTMaterialView");
    if (mt) return mt.materialViewWithRecipe_(8);
  } catch (e) {}
  return null;
}
function findTagged(host, tag) {
  try {
    var subs = host.subviews() || [];
    for (var i = 0; i < subs.length; i++) {
      var t = 0;
      try { t = Number(subs[i].tag()); } catch (e) {}
      if (t === tag) return subs[i];
    }
  } catch (e) {}
  return null;
}
function ensurePanel(host, tag, radius) {
  var panel = findTagged(host, tag);
  var rect = boundsOf(host);
  if (!panel) {
    panel = factoryMaterial();
    if (!panel) {
      try {
        panel = cls("UIVisualEffectView").alloc().initWithEffect_(blur(2));
      } catch (e) { return null; }
    }
    try { panel.setTag_(tag); } catch (e) {}
    try { panel.setUserInteractionEnabled_(false); } catch (e) {}
    try { panel.setClipsToBounds_(true); } catch (e) {}
    try { panel.setAutoresizingMask_(18); } catch (e) {}
    try { panel.layer().setCornerCurve_("continuous"); } catch (e) {}
    try { host.insertSubview_atIndex_(panel, 0); } catch (e) { return null; }
    try { if (typeof whenGone === "function") whenGone(panel, "removeFromSuperview", 0); } catch (e) {}
  }
  try { panel.setFrame_(rect); } catch (e) {}
  try { panel.layer().setCornerRadius_(radius); } catch (e) {}
  try { panel.layer().setMaskedCorners_(15); } catch (e) {}
  try { panel.layer().setMasksToBounds_(true); } catch (e) {}
  try { panel.layer().setBorderWidth_(0); } catch (e) {}
  return panel;
}
function removePanel(host, tag) {
  var panel = findTagged(host, tag);
  if (panel) { try { panel.removeFromSuperview(); } catch (e) {} }
}
function clipHost(host, radius) {
  try { host.layer().setCornerRadius_(radius); } catch (e) {}
  try { host.layer().setCornerCurve_("continuous"); } catch (e) {}
  try { host.layer().setMaskedCorners_(15); } catch (e) {}
  try { host.layer().setMasksToBounds_(true); } catch (e) {}
  try { host.setClipsToBounds_(true); } catch (e) {}
  try { host.layer().setBorderWidth_(0); } catch (e) {}
}

// Corner enforcement (2.0.3): own-platter tiles (connectivity,
// music) skipped clipping entirely, so system radius stayed and
// corner 23 never showed. Clip host plus every large direct
// subview (content/session/background), never small round buttons.
function enforceCorner(host, radius) {
  clipHost(host, radius);
  try {
    var hr = boundsOf(host);
    var subs = host.subviews() || [];
    for (var i = 0; i < subs.length; i++) {
      var sr = boundsOf(subs[i]);
      if (sr[2] > 80 && sr[3] > 80 &&
          sr[2] >= hr[2] * 0.7 && sr[3] >= hr[3] * 0.7) {
        clipHost(subs[i], radius);
      }
    }
  } catch (e) {}
}

// Tile / platter surface: clear host background first, then panel.
function applySurface(host, tag, key) {
  if (!host || !prefOn(key)) return;
  var rect = boundsOf(host);
  if (rect[2] > 250 && tag === TILE_TAG) return; // expanded sheet
  var radius = tag === CUSTOM_TAG && Math.min(rect[2], rect[3]) <= 80
    ? Math.min(rect[2], rect[3]) / 2
    : radiusFor(rect[2], rect[3]);
  if (isKind(host, "UIVisualEffectView")) {
    swapMaterial(host, key, "effect");
  } else {
    swapMaterial(host, key, "panel");
    ensurePanel(host, tag, radius);
  }
  enforceCorner(host, radius);
}
function applyTile(view) {
  var own = false;
  try { own = !!view.moduleProvidesOwnPlatter(); } catch (e) {}
  if (own) {
    removePanel(view, TILE_TAG);
    var orc = boundsOf(view);
    if (orc[2] <= 250) enforceCorner(view, radiusFor(orc[2], orc[3]));
    counts.tile++;
    return;
  }
  applySurface(view, TILE_TAG, "tiles");
  counts.tile++;
}

// Expanded media: background view carries filters/crossfade, so a
// background swap alone renders as a giant white sheet when expanded
// (device 2.0.1). 2.0.2 sibling panel used dark blur style 2 plus a
// 0.42 black tint over the still-opaque background: solid dark, no
// visible blur (device screenshot). 2.0.3 clears the background
// channel first so the real backdrop shows through, then a sibling
// blur-16 panel (same material as the approved collapsed tile) with
// only a light 0.10 tint, below session content. Original code.
function applyMedia(bg) {
  if (!bg || !prefOn("custom")) return;
  var rect = boundsOf(bg);
  var parent = null;
  try { parent = bg.superview(); } catch (e) {}
  if (!parent) return;
  var expanded = rect[2] >= 200 && rect[3] >= 300;
  if (!expanded) {
    try { bg.setAlpha_(1); } catch (e) {}
    removePanel(parent, MEDIA_TAG);
    swapMaterial(bg, "custom", "background");
    enforceCorner(parent, radiusFor(rect[2], rect[3]));
    clipHost(bg, radiusFor(rect[2], rect[3]));
    return;
  }
  swapMaterial(bg, "custom", "panel");
  try { bg.setAlpha_(0); } catch (e) {}
  var panel = findTagged(parent, MEDIA_TAG);
  if (!panel) {
    try {
      panel = cls("UIVisualEffectView").alloc().initWithEffect_(blur(2));
    } catch (e) { return; }
    try { panel.setTag_(MEDIA_TAG); } catch (e) {}
    try { panel.setUserInteractionEnabled_(false); } catch (e) {}
    try { panel.setAutoresizingMask_(18); } catch (e) {}
    try {
      var tint = cls("UIView").alloc().initWithFrame_(rect);
      var black = cls("UIColor").colorWithWhite_alpha_(0, 0.18);
      tint.setBackgroundColor_(black);
      tint.setAutoresizingMask_(18);
      tint.setUserInteractionEnabled_(false);
      panel.contentView().addSubview_(tint);
    } catch (e) {}
    try { parent.insertSubview_aboveSubview_(panel, bg); }
    catch (e) {
      try { parent.insertSubview_atIndex_(panel, 1); } catch (e2) { return; }
    }
    try { if (typeof whenGone === "function") whenGone(panel, "removeFromSuperview", 0); } catch (e) {}
  }
  try { panel.setEffect_(blur(2)); } catch (e) {}
  try { panel.setAlpha_(1); } catch (e) {}
  try {
    var tintSubs = panel.contentView().subviews() || [];
    for (var ti = 0; ti < tintSubs.length; ti++) {
      try {
        tintSubs[ti].setBackgroundColor_(
          cls("UIColor").colorWithWhite_alpha_(0, 0.18));
      } catch (e) {}
    }
  } catch (e) {}
  var frame = null;
  try { frame = bg.frame(); } catch (e) {}
  try { panel.setFrame_(frame || rect); } catch (e) {}
  clipHost(panel, tileRadius());
  clipHost(bg, tileRadius());
  enforceCorner(parent, tileRadius());
  counts.custom++;
  var eff = "-", pa = -1, ba = -1;
  try { eff = cname(panel.effect()); } catch (e) {}
  try { pa = Number(panel.alpha()); } catch (e) {}
  try { ba = Number(bg.alpha()); } catch (e) {}
  inspect("media expanded panel " + Math.round(rect[2]) + "x" + Math.round(rect[3]) +
    " effect=" + eff + " panelAlpha=" + pa + " bgAlpha=" + ba +
    " radius=" + tileRadius());
}
function applyPlatter(view) {
  if (!view) return;
  var n = cname(view);
  if (n.indexOf("MediaControlsModuleBackgroundView") >= 0) {
    applyMedia(view);
  } else if (n === "_CCUIBaseSliderContentView") {
    swapMaterial(view, "custom", "background");
    var rect = boundsOf(view);
    clipHost(view, radiusFor(rect[2], rect[3]));
  } else {
    applySurface(view, CUSTOM_TAG, "custom");
  }
  counts.custom++;
}
function sliderGlow(v) {
  try {
    var c = cls("UIColor").colorWithWhite_alpha_(1, 1);
    v.layer().setShadowColor_(c.CGColor());
    v.layer().setShadowOpacity_(0.12);
    v.layer().setShadowRadius_(10);
    v.layer().setShadowOffset_({ width: 0, height: 0 });
    v.layer().setMasksToBounds_(false);
  } catch (e) {}
}
function applySlider(slider) {
  if (!slider || !prefOn("custom")) return;
  try {
    var elastic = slider.elasticContentView();
    if (!elastic) return;
    swapMaterial(elastic, "custom", "background");
    var rect = boundsOf(elastic);
    var radius = Math.min(tileRadius(), rect[2] / 2);
    clipHost(elastic, radius);
    enforceCorner(elastic, radius);
    try {
      var subs = elastic.subviews() || [];
      for (var i = 0; i < subs.length; i++) clipHost(subs[i], radius);
    } catch (e) {}
    clipHost(slider, radius);
    sliderGlow(elastic);
    counts.slider++;
    inspect("slider radius=" + radius + " pref=" + tileRadius() +
      " w=" + Math.round(rect[2]));
  } catch (e) { inspect("slider err " + e); }
}
function applyRoundButton(label) {
  if (!prefOn("custom")) return;
  try {
    var button = label.buttonView();
    if (!button) return;
    try { if (button.suppressesBackground()) return; } catch (e) {}
    try {
      if (button.useTintedGlassAppearance()) {
        button.setUseTintedGlassAppearance_(false);
      }
    } catch (e) {}
    var bg = null;
    try { bg = button.normalStateBackgroundView(); } catch (e) {}
    if (bg) {
      var rect = boundsOf(bg);
      var radius = Math.min(rect[2], rect[3]) / 2;
      swapMaterial(bg, "custom", "panel");
      ensurePanel(bg, CUSTOM_TAG, radius);
      clipHost(bg, radius);
      sliderGlow(button);
      counts.round++;
    }
  } catch (e) {}
}
function applyExpandedMenu(controller) {
  if (!prefOn("custom")) return;
  try {
    if (!controller.isViewLoaded()) return;
    var host = controller.view();
    var visible = false;
    try { visible = !!(controller.isExpanded() || controller.isAlwaysExpanded()); } catch (e) {}
    if (!visible) { removePanel(host, MENU_TAG); return; }
    swapMaterial(host, "custom", "panel");
    ensurePanel(host, MENU_TAG, tileRadius());
    clipHost(host, tileRadius());
  } catch (e) {}
}

// Overlay backdrop: live material recipe 20, else inserted panel.
function restoreOverlayRecipe() {
  if (!overlaySaved) return;
  try {
    if (Number(overlaySaved.view.recipe()) === 20) {
      overlaySaved.view.setRecipe_(overlaySaved.recipe);
    }
  } catch (e) {}
  overlaySaved = null;
}
function updateOverlay(root, visible) {
  if (!root) return;
  var extra = findTagged(root, OVERLAY_TAG);
  var isOverlay = isKind(root, "CCUIOverlayBackgroundView");
  var base = null;
  try { base = isOverlay ? root.materialView() : null; } catch (e) {}
  if (base && isKind(base, "MTMaterialView")) {
    var attached = false;
    try { attached = !!base.superview(); } catch (e) {}
    if (attached) {
      if (visible && prefOn("cc")) {
        if (extra) { try { extra.removeFromSuperview(); } catch (e) {} }
        try {
          var recipe = Number(base.recipe());
          if (recipe !== 20) {
            overlaySaved = { view: base, recipe: recipe };
            base.setRecipe_(20);
          }
        } catch (e) {}
        counts.overlay++;
        return;
      }
      restoreOverlayRecipe();
    }
  }
  if (!visible || !prefOn("cc")) {
    if (extra) { try { extra.removeFromSuperview(); } catch (e) {} }
    return;
  }
  if (extra) return;
  var dark = true;
  try { dark = pref("dark") !== false; } catch (e) {}
  var panel = null;
  if (dark) {
    try {
      var mt = cls("MTMaterialView");
      if (mt) panel = mt.materialViewWithRecipe_(20);
    } catch (e) {}
  }
  if (!panel) {
    try {
      panel = cls("UIVisualEffectView").alloc()
        .initWithEffect_(blur(dark ? 2 : 8));
    } catch (e) { return; }
  }
  try { panel.setTag_(OVERLAY_TAG); } catch (e) {}
  try { panel.setUserInteractionEnabled_(false); } catch (e) {}
  try { panel.setAutoresizingMask_(18); } catch (e) {}
  try { panel.setFrame_(boundsOf(root)); } catch (e) {}
  try {
    var subs = root.subviews() || [];
    root.insertSubview_atIndex_(panel, isOverlay ? subs.length : 0);
  } catch (e) { return; }
  try { if (typeof whenGone === "function") whenGone(panel, "removeFromSuperview", 0); } catch (e) {}
  counts.overlay++;
}

function eachView(name, fn) {
  try {
    if (!cls(name)) return;
    var list = views(name) || [];
    for (var i = 0; i < list.length; i++) {
      try { fn(list[i]); } catch (e) {}
    }
  } catch (e) {}
}
function refreshCC() {
  if (!active) return;
  counts = { tile: 0, custom: 0, overlay: 0, round: 0, slider: 0 };
  if (prefOn("tiles")) {
    eachView("CCUIContentModuleContentContainerView", applyTile);
  }
  if (prefOn("custom")) {
    eachView("CCUILabeledRoundButton", applyRoundButton);
    eachView("CCUIBaseSliderView", applySlider);
  }
  inspect("refresh tile=" + counts.tile + " custom=" + counts.custom +
    " round=" + counts.round + " slider=" + counts.slider +
    " overlay=" + counts.overlay + " radius=" + tileRadius());
}
function removeAllPanels() {
  var tags = [TILE_TAG, CUSTOM_TAG, MENU_TAG, OVERLAY_TAG, MEDIA_TAG];
  var classes = ["CCUIContentModuleContentContainerView",
    "CCUILabeledRoundButton", "CCUIOverlayBackgroundView"];
  for (var c = 0; c < classes.length; c++) {
    eachView(classes[c], function (host) {
      for (var t = 0; t < tags.length; t++) removePanel(host, tags[t]);
      try {
        var subs = host.subviews() || [];
        for (var i = 0; i < subs.length; i++) {
          for (var t2 = 0; t2 < tags.length; t2++) removePanel(subs[i], tags[t2]);
        }
      } catch (e) {}
    });
  }
}

function install(name, selector, fn) {
  var id = name + " " + selector;
  if (installed[id]) return;
  try {
    if (!cls(name)) { inspect("no class " + name); return; }
    if (hook(name, selector, fn) !== false) installed[id] = 1;
    else inspect("hook unavailable " + id);
  } catch (e) { inspect("hook skip " + id + " " + e); }
}
var GLASS_SELECTORS = ["ccui_applyGlass", "ccui_applyGlassWithGrouping:",
  "ccui_applyClearGlass", "ccui_applyGalleryGlass",
  "ccui_applyGalleryGlassWithGrouping:", "ccui_applySubduedGlass",
  "ccui_applySubduedGlassWithGrouping:"];
for (var g = 0; g < GLASS_SELECTORS.length; g++) {
  (function (selector) {
    install("UIView", selector, function (view, orig) {
      if (updating || !prefOn("custom")) return orig();
      swapMaterial(view, "custom", "background");
      var rect = boundsOf(view);
      if (rect[2] > 0 && rect[3] > 0) clipHost(view, radiusFor(rect[2], rect[3]));
    });
  })(GLASS_SELECTORS[g]);
}
install("CCUIContentModuleContentContainerView", "_configureGlass",
  function (view, orig) {
    if (!prefOn("tiles")) return orig();
    var own = false;
    try { own = !!view.moduleProvidesOwnPlatter(); } catch (e) {}
    if (own) { removePanel(view, TILE_TAG); return orig(); }
    applyTile(view); // orig not called: glass never configures
  });
install("CCUIContentModuleContentContainerView", "layoutSubviews",
  function (view, orig) { orig(); if (prefOn("tiles")) applyTile(view); });
install("CCUIBaseSliderView", "layoutSubviews",
  function (view, orig) { orig(); applySlider(view); });
install("_CCUIBaseSliderContentView", "layoutSubviews",
  function (view, orig) {
    orig();
    if (!prefOn("custom")) return;
    swapMaterial(view, "custom", "background");
    var rect = boundsOf(view);
    clipHost(view, Math.min(tileRadius(), rect[2] / 2));
  });
install("CCUILabeledRoundButton", "layoutSubviews",
  function (view, orig) { orig(); applyRoundButton(view); });
install("CCUIMenuModuleViewController", "viewWillLayoutSubviews",
  function (controller, orig) { orig(); applyExpandedMenu(controller); });
install("CCUIMenuModuleViewController", "didTransitionToExpandedContentMode:",
  function (controller, orig) { orig(); applyExpandedMenu(controller); });
install("CCUIContentModuleContainerViewController",
  "_applyTreatmentToContainerView:",
  function (controller, orig, view) {
    var own = false;
    try { own = !!controller.contentModuleProvidesOwnPlatter(); } catch (e) {}
    if (!prefOn("custom") || !own) return orig(view);
    applyPlatter(view);
  });
install("CCUIContentModuleContainerViewController", "viewDidAppear:",
  function (controller, orig) {
    orig();
    if (!prefOn("custom")) return;
    try {
      if (!controller.contentModuleProvidesOwnPlatter()) return;
      var platters = controller.containerViewPlatters() || [];
      for (var i = 0; i < platters.length; i++) applyPlatter(platters[i]);
    } catch (e) {}
  });
install("MediaControlsModuleBackgroundView", "layoutSubviews",
  function (view, orig) { orig(); applyMedia(view); });
install("MediaControls.MediaControlsModuleBackgroundView", "layoutSubviews",
  function (view, orig) { orig(); applyMedia(view); });
install("UIView", "mru_setGlassBackground", function (view, orig) {
  if (updating || !prefOn("custom")) return orig();
  applyPlatter(view);
});
var refreshPending = false;
install("CCUIMainViewController", "setPresentationState:",
  function (controller, orig, state) {
    orig(state);
    try {
      if (controller.isViewLoaded()) {
        var root = null;
        try { root = controller.overlayBackgroundView(); } catch (e) {}
        updateOverlay(root || controller.view(), Number(state) !== 0);
      }
    } catch (e) { inspect("overlay err " + e); }
    if (!state || refreshPending || !active) return;
    refreshPending = true;
    after(0.12, function () {
      refreshPending = false;
      refreshCC();
    });
  });

try {
  onPrefs(function () {
    if (!prefOn("cc")) restoreOverlayRecipe();
    if (active) refreshCC();
  });
} catch (e) {}
try {
  onSwitch(function (on) {
    active = !!on;
    if (on) { refreshCC(); }
    else { removeAllPanels(); restoreSaved(); restoreOverlayRecipe(); }
    inspect(on ? "on" : "off restored");
  });
} catch (e) {}
log("Control Center V2.0 2.0.4 loaded; remove iOS 18 Control Center before applying this at the same time.");
