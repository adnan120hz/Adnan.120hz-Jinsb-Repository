// Control Center V2.0 2.0.1 by Adnan (adnan120hz) - original code.
// Mechanism inspired by noglass by meowfox (https://jinsb.meowfox.net);
// no meowfox code inside. iOS 18 corner + glow customization by Adnan.
// 2.0.0 failed on device (no change): it called the original glass
// configuration first, then inserted a panel behind the white cover
// and never darkened the overlay. 2.0.1 intercepts at the source:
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
var sliderMasks = null;
var lastScaleLog = "";
var taggedFill = null;
var taggedLayers = null;
var blockedResets = 0;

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
function frameOf(v) {
  try {
    var f = v.frame();
    if (f && f.length === 4) return [Number(f[0]), Number(f[1]), Number(f[2]), Number(f[3])];
    var p = String(f).split(",");
    if (p.length === 4) return [parseFloat(p[0]), parseFloat(p[1]), parseFloat(p[2]), parseFloat(p[3])];
  } catch (e) {}
  return boundsOf(v);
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
  var r = 24;
  try { r = Number(pref("cornerRadius")); } catch (e) {}
  if (!(r >= 0 && r <= 60)) r = 24;
  return r;
}
function radiusFor(w, h) {
  var m = Math.min(w, h);
  if (!(m > 0)) return 0;
  if (h > w * 1.5) return Math.min(tileRadius(), w / 2);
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
        panel = cls("UIVisualEffectView").alloc().initWithEffect_(blur(16));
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
  clipHost(host, radius);
}
function applyTile(view) {
  var own = false;
  try { own = !!view.moduleProvidesOwnPlatter(); } catch (e) {}
  if (own) { removePanel(view, TILE_TAG); return; }
  applySurface(view, TILE_TAG, "tiles");
  counts.tile++;
}
function applyPlatter(view) {
  if (!view) return;
  var n = cname(view);
  if (n.indexOf("MediaControlsModuleBackgroundView") >= 0) {
    var mrect = boundsOf(view);
    if (mrect[2] >= 200 && mrect[3] >= 300) applyMediaBackground(view);
    else { swapMaterial(view, "custom", "background");
      clipHost(view, radiusFor(mrect[2], mrect[3])); }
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
// Brightness/volume: custom corner on slider host + elastic content
// only. Fill/glyph subviews are never clipped or swapped (clipping
// them in 2.0.5 made giant white fill + lost glyph). No glow here:
// sliderGlow set masksToBounds=false after clipHost, undoing corner.
// Drag: elasticContentView stretches (transform scale >1), so a
// cornerRadius set inside it renders scaled up = rounded pill
// during drag, boxy at rest (video 2.0.11). Counteract two ways:
// radius/scale inside elastic, plus a fixed mask layer on the
// slider host (host is not stretched) clipping to pref radius.
function scaleOf(view) {
  try {
    var t = view.transform();
    var a = 1, b = 0;
    if (t && t.length >= 2) { a = Number(t[0]); b = Number(t[1]); }
    else {
      var parts = String(t).replace(/[^0-9eE+.,-]/g, " ").split(/[ ,]+/);
      var nums = [];
      for (var i = 0; i < parts.length; i++) {
        var n = parseFloat(parts[i]);
        if (!isNaN(n)) nums.push(n);
      }
      if (nums.length >= 2) { a = nums[0]; b = nums[1]; }
    }
    var scale = Math.sqrt(a * a + b * b);
    return scale > 0.5 && scale < 3 ? scale : 1;
  } catch (e) { return 1; }
}
function applySliderMask(slider, radius) {
  try {
    if (!sliderMasks) {
      sliderMasks = cls("NSMapTable").weakToStrongObjectsMapTable();
    }
    var mask = sliderMasks ? sliderMasks.objectForKey_(slider) : null;
    if (!mask) {
      mask = cls("CAShapeLayer").layer();
      if (sliderMasks) sliderMasks.setObject_forKey_(mask, slider);
    }
    var rect = boundsOf(slider);
    mask.setFrame_([0, 0, rect[2], rect[3]]);
    try {
      var path = cls("UIBezierPath")
        .bezierPathWithRoundedRect_cornerRadius_([0, 0, rect[2], rect[3]], radius);
      mask.setPath_(path.CGPath());
    } catch (e) {}
    try { mask.setFillColor_(cls("UIColor").blackColor().CGColor()); } catch (e) {}
    slider.layer().setMask_(mask);
  } catch (e) {}
}
function applySlider(slider, count) {
  if (!slider || !prefOn("custom")) return;
  try {
    var elastic = slider.elasticContentView();
    if (!elastic) return;
    swapMaterial(elastic, "custom", "background");
    var rect = boundsOf(elastic);
    if (!(rect[2] > 0 && rect[3] > 0)) return;
    var radius = Math.min(tileRadius(), rect[2] / 2);
    var scale = scaleOf(elastic);
    var inner = radius / scale;
    clipHost(elastic, inner);
    clipHost(slider, radius);
    applySliderMask(slider, radius);
    fixSliderFill(elastic, 0, inner, "");
    var key = scale.toFixed(3) + "/" + radius;
    if (scale !== 1 && key !== lastScaleLog) {
      lastScaleLog = key;
      inspect("slider drag scale=" + scale.toFixed(3) +
        " radius=" + radius + " inner=" + inner.toFixed(2));
    }
    if (count) counts.slider++;
  } catch (e) {}
}
// Slider bottom fill: white shape is MTMaterialView (native r=34
// pill) inside fill UIView (child of _CCUIBaseSliderContentView).
// 2.0.9 failed: only CCUIBaseSliderView layout was hooked; native
// _CCUIBaseSliderContentView layout runs after parent layout and
// resets fill radius to pill, undoing fix. 1.7.11 proved hooking
// CCUIContinuousSliderView + _CCUIBaseSliderContentView, depth 6,
// parent-name check. Same here. Only fill UIView (masked bottom
// 12) + its material (masked 15); glyph untouched, no clip-all.
function setFillRadius(view, radius, masked) {
  try {
    if (!taggedFill) taggedFill = cls("NSMapTable").weakToStrongObjectsMapTable();
    if (!taggedLayers) taggedLayers = cls("NSMapTable").weakToStrongObjectsMapTable();
    var tagRecord = { masked: masked, want: radius };
    if (taggedFill) taggedFill.setObject_forKey_(tagRecord, view);
    if (taggedLayers) taggedLayers.setObject_forKey_(tagRecord, view.layer());
  } catch (e) {}
  var before = -1;
  try { before = Number(view.layer().cornerRadius()); } catch (e) {}
  try { view.layer().setCornerRadius_(radius); } catch (e) {}
  try { view.layer().setCornerCurve_("circular"); } catch (e) {}
  try { view.layer().setMaskedCorners_(masked); } catch (e) {}
  try { view.layer().setMasksToBounds_(true); } catch (e) {}
  try { view.setClipsToBounds_(true); } catch (e) {}
  if (before !== radius) {
    var after = -1;
    try { after = Number(view.layer().cornerRadius()); } catch (e) {}
    inspect("slider fill " + cname(view) + " radius " + before +
      " -> " + after + " want=" + radius + " masked=" + masked);
  }
}
function fixSliderFill(view, depth, radius, parentName) {
  if (!view || depth > 6) return;
  var n = cname(view);
  var rect = boundsOf(view);
  if (rect[2] >= 60) {
    if (n === "MTMaterialView") { setFillRadius(view, radius, 15); return; }
    if (n === "UIView" && parentName === "_CCUIBaseSliderContentView") {
      setFillRadius(view, radius, 12);
    }
  }
  try {
    var subs = view.subviews() || [];
    for (var i = 0; i < subs.length; i++) {
      fixSliderFill(subs[i], depth + 1, radius, n);
    }
  } catch (e) {}
}
// Expanded music: Swift background (filters/crossfade, opaque fill)
// is white sheet. Alpha it 0, sibling factory-material panel
// (recipe 8, same as collapsed tile) above it, below session
// content. Blur16 alone was grey; factory + tint is frosted dark.
function applyMediaBackground(view) {
  if (!view || !prefOn("custom")) return;
  var rect = boundsOf(view);
  var parent = null;
  try { parent = view.superview(); } catch (e) {}
  if (!parent) return;
  if (!(rect[2] >= 200 && rect[3] >= 300)) {
    removePanel(parent, MEDIA_TAG);
    try { view.setAlpha_(1); } catch (e) {}
    return;
  }
  try { view.setAlpha_(0); } catch (e) {}
  // Settled grey: session/parent opaque bg sits above panel.
  // Clear light bg on parent chain (panel below shows through).
  var chain = parent, hops = 0, chainLog = [];
  while (chain && hops < 3) {
    var bg = "";
    try { bg = String(chain.backgroundColor() || ""); } catch (e) {}
    chainLog.push(cname(chain) + " f=" + frameOf(chain).join(",") + " bg=" + bg);
    if (bg.indexOf("systemBackground") >= 0 ||
        bg.indexOf("UIExtendedGrayColorSpace 1 1") >= 0 ||
        bg.indexOf("whiteColor") >= 0) {
      try { chain.setBackgroundColor_(clearColor()); } catch (e) {}
    }
    try { chain = chain.superview(); } catch (e) { break; }
    hops++;
  }
  var logKey = chainLog.join(" | ");
  if (logKey !== applyMediaBackground._last) {
    applyMediaBackground._last = logKey;
    inspect("media chain " + logKey);
  }
  var panel = findTagged(parent, MEDIA_TAG);
  if (!panel) {
    panel = factoryMaterial();
    if (!panel) return;
    try { panel.setTag_(MEDIA_TAG); } catch (e) {}
    try { panel.setUserInteractionEnabled_(false); } catch (e) {}
    try { panel.setClipsToBounds_(true); } catch (e) {}
    try { panel.setAutoresizingMask_(0); } catch (e) {}
    try {
      panel.setBackgroundColor_(
        cls("UIColor").colorWithWhite_alpha_(0, 0.18));
    } catch (e) {}
    try { parent.insertSubview_aboveSubview_(panel, view); }
    catch (e) { return; }
    try { if (typeof whenGone === "function") whenGone(panel, "removeFromSuperview", 0); } catch (e) {}
  }
  try { panel.setFrame_(frameOf(view)); } catch (e) {}
  try { panel.layer().setCornerRadius_(tileRadius()); } catch (e) {}
  try { panel.layer().setMaskedCorners_(15); } catch (e) {}
  try { panel.layer().setMasksToBounds_(true); } catch (e) {}
  inspect("media expanded panel radius=" + tileRadius() +
    " frame=" + frameOf(view).join(","));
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
    eachView("CCUIBaseSliderView", function (slider) {
      applySlider(slider, true);
    });
  }
  inspect("refresh tile=" + counts.tile + " custom=" + counts.custom +
    " round=" + counts.round + " slider=" + counts.slider +
    " overlay=" + counts.overlay + " radius=" + tileRadius());
}
function removeAllPanels() {
  try {
    if (sliderMasks) {
      var mk = sliderMasks.keyEnumerator().allObjects() || [];
      for (var mi = 0; mi < mk.length; mi++) {
        try { mk[mi].layer().setMask_(null); } catch (e) {}
      }
    }
  } catch (e) {}
  eachView("MediaControls.MediaControlsModuleBackgroundView", function (v) {
    try { v.setAlpha_(1); } catch (e) {}
    try { var par = v.superview(); if (par) removePanel(par, MEDIA_TAG); } catch (e) {}
  });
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
install("CCUILabeledRoundButton", "layoutSubviews",
  function (view, orig) { orig(); applyRoundButton(view); });
install("CCUIBaseSliderView", "layoutSubviews",
  function (view, orig) { orig(); applySlider(view, false); });
install("CCUIContinuousSliderView", "layoutSubviews",
  function (view, orig) { orig(); applySlider(view, false); });
function reapplyContent(view) {
  if (!prefOn("custom")) return;
  var rect = boundsOf(view);
  if (!(rect[2] > 0)) return;
  var radius = Math.min(tileRadius(), rect[2] / 2);
  clipHost(view, radius);
  fixSliderFill(view, 0, radius, "");
}
install("_CCUIBaseSliderContentView", "layoutSubviews",
  function (view, orig) { orig(); reapplyContent(view); });
// Drag path: value change resets fill radius without layoutSubviews
// on content (video 2.0.10: static boxy, drag stuck pill). Reapply
// after native setValue on both slider classes, guarded install.
install("CCUIContinuousSliderView", "setValue:",
  function (view, orig, value) { orig(value); applySlider(view, false); });
install("_CCUIBaseSliderContentView", "setValue:",
  function (view, orig, value) { orig(value); reapplyContent(view); });
install("CCUIBaseSliderView", "setValue:",
  function (view, orig, value) { orig(value); applySlider(view, false); });
// Log 2.0.12 proof: native resets fill MTMaterialView radius
// 34->24 805x, 70->24 42x; no drag-scale lines. Intercept the
// reset at its source for tagged slider-fill instances only.
var inRadiusHook = false;
function blockedRadius(value, want) {
  blockedResets++;
  if (blockedResets === 1 || blockedResets % 100 === 0) {
    inspect("slider radius reset blocked count=" + blockedResets +
      " native=" + value + " forced=" + want);
  }
  return want;
}
function taggedWant(map, key) {
  if (!map || inRadiusHook) return null;
  var record = null;
  try { record = map.objectForKey_(key); } catch (e) {}
  // Truthy check only: a missing key may bridge as undefined, and
  // undefined !== null would force radius on every untagged layer.
  if (!record || !(record.want >= 0)) return null;
  return record.want;
}
install("MTMaterialView", "setCornerRadius:",
  function (view, orig, value) {
    var want = taggedWant(taggedFill, view);
    if (want !== null && prefOn("custom") && Number(value) !== want) {
      inRadiusHook = true;
      try { return orig(blockedRadius(Number(value), want)); }
      finally { inRadiusHook = false; }
    }
    return orig(value);
  });
install("CALayer", "setCornerRadius:",
  function (layer, orig, value) {
    var want = taggedWant(taggedLayers, layer);
    if (want !== null && prefOn("custom") && Number(value) !== want) {
      inRadiusHook = true;
      try { return orig(blockedRadius(Number(value), want)); }
      finally { inRadiusHook = false; }
    }
    return orig(value);
  });
// Adnan: after slider used, rounded stuck until CC closed.
// Restore radius 24 on drag end / settle, not only during drag.
function sliderSettle(view, isContent) {
  var run = function () {
    if (isContent) reapplyContent(view); else applySlider(view, false);
  };
  run();
  try { after(0.05, run); } catch (e) {}
  try { after(0.3, function () {
    run();
    inspect("slider drag end restore radius=" + tileRadius() +
      " blocked=" + blockedResets);
  }); } catch (e) {}
}
["CCUIContinuousSliderView", "CCUIBaseSliderView"].forEach(function (name) {
  install(name, "touchesEnded:withEvent:",
    function (view, orig, touches, event) {
      orig(touches, event); sliderSettle(view, false);
    });
  install(name, "touchesCancelled:withEvent:",
    function (view, orig, touches, event) {
      orig(touches, event); sliderSettle(view, false);
    });
});
install("_CCUIBaseSliderContentView", "touchesEnded:withEvent:",
  function (view, orig, touches, event) {
    orig(touches, event); sliderSettle(view, true);
  });
install("_CCUIBaseSliderContentView", "touchesCancelled:withEvent:",
  function (view, orig, touches, event) {
    orig(touches, event); sliderSettle(view, true);
  });
var inSessionBg = false;
install("MediaControls.MediaControlsModuleSessionView", "setBackgroundColor:",
  function (view, orig, color) {
    var bg = String(color || "");
    var light = bg.indexOf("systemBackground") >= 0 ||
      bg.indexOf("UIExtendedGrayColorSpace 1 1") >= 0 ||
      bg.indexOf("whiteColor") >= 0;
    if (!prefOn("custom") || inSessionBg || !light) return orig(color);
    var rect = boundsOf(view);
    if (!(rect[2] >= 200 && rect[3] >= 300)) return orig(color);
    inSessionBg = true;
    try { orig(clearColor()); } catch (e) { orig(color); }
    inSessionBg = false;
    inspect("media session bg cleared f=" + rect.join(","));
  });
install("MediaControls.MediaControlsModuleBackgroundView", "layoutSubviews",
  function (view, orig) { orig(); applyMediaBackground(view); });
install("MediaControlsModuleBackgroundView", "layoutSubviews",
  function (view, orig) { orig(); applyMediaBackground(view); });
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
log("Control Center V2.0 2.0.14 loaded; remove iOS 18 Control Center before applying this at the same time.");
