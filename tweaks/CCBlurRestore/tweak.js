// CC Blur Restore 1.0.0 by Adnan (adnan120hz) — GPL-3.0
// Original code. Inspired by LSNguyen's SolariumCCFix idea; no code copied.
//
// Why: with Solarium (Liquid Glass) disabled, Control Center tile material
// views fall back to opaque white. Recolouring backgroundColor cannot win,
// it sits under the material layer. This tweak fades ONLY the material
// view, so Control Center's own blurred dark backdrop shows through and
// the tile becomes dark translucent with real blur. Glyphs, fills and
// content are never touched. Original alpha is saved and restored when
// the tweak is switched off.
//
// jinsb bridge: views("ClassName") -> SpringBoard views; messages use
// obj.setAlpha_(x) style (_ = :). Class name of a view: obj.className()
// via NSStringFromClass is not exposed, so we match on String(obj),
// which for ObjC objects prints "<ClassName: 0x...>".

const TARGETS = [
  "CCUIContentModuleContentContainerView",
  "CCUIButtonModuleView",
  "CCUIRoundButton",
  "CCUIContinuousSliderView",
  "MRUControlCenterView"
];

const saved = new Map(); // material view -> original alpha
let stopTimer = null;
let enabled = true;

function classNameOf(v) {
  try {
    const s = String(v);
    const m = s.match(/^<([A-Za-z0-9_]+)/);
    return m ? m[1] : s;
  } catch (e) { return ""; }
}

function isMaterial(v) {
  const n = classNameOf(v);
  return n.indexOf("MTMaterialView") !== -1 || n === "CCUIMaterialView";
}

function walk(v, depth) {
  if (!v || depth < 0) return;
  try {
    if (isMaterial(v)) {
      if (!saved.has(v)) {
        let a = 1;
        try { a = Number(v.alpha()); } catch (e) {}
        saved.set(v, a);
      }
      const fade = Math.max(0, Math.min(100, Number(pref("materialAlpha")))) / 100;
      v.setAlpha_(fade);
      try { v.setUserInteractionEnabled_(false); } catch (e) {}
    }
    const subs = v.subviews();
    if (subs) for (const s of subs) walk(s, depth - 1);
  } catch (e) { /* view went away mid-walk; next pass covers it */ }
}

function apply() {
  if (!enabled) return;
  for (const cls of TARGETS) {
    let roots = [];
    try { roots = views(cls) || []; } catch (e) {}
    for (const root of roots) walk(root, 3);
  }
}

function restore() {
  saved.forEach((alpha, v) => {
    try { v.setAlpha_(alpha); v.setUserInteractionEnabled_(true); } catch (e) {}
  });
  saved.clear();
}

function start() {
  if (stopTimer) { stopTimer(); stopTimer = null; }
  const secs = Math.max(2, Math.min(30, Number(pref("interval")))) / 10;
  apply();
  stopTimer = every(secs, apply);
}

onSwitch(on => {
  enabled = on;
  if (on) { start(); log("CC Blur Restore on"); }
  else { if (stopTimer) { stopTimer(); stopTimer = null; } restore(); log("CC Blur Restore off, restored"); }
});
onPrefs(() => { if (enabled) start(); });

start();
log("CC Blur Restore 1.0.0 loaded on", device.model, "iOS", device.system);
