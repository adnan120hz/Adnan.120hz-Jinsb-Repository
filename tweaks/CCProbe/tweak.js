// CC Probe 1.0.0 by Adnan (adnan120hz) — GPL-3.0. Log only, changes nothing.
const TARGETS = [
  "CCUIContentModuleContentContainerView",
  "CCUIButtonModuleView",
  "CCUIRoundButton",
  "CCUIContinuousSliderView",
  "MRUControlCenterView"
];
function classNameOf(v) {
  try { const m = String(v).match(/^<([A-Za-z0-9_]+)/); return m ? m[1] : String(v); }
  catch (e) { return "?"; }
}
function dump(v, depth, indent) {
  if (!v || depth < 0) return;
  try {
    log(indent + classNameOf(v) + " alpha=" + v.alpha() + " hidden=" + v.isHidden() + " frame=" + v.frame());
    const subs = v.subviews();
    if (subs) for (const s of subs) dump(s, depth - 1, indent + "  ");
  } catch (e) {}
}
let done = false;
const stop = every(2, () => {
  if (done) return;
  for (const cls of TARGETS) {
    let roots = [];
    try { roots = views(cls) || []; } catch (e) {}
    if (roots.length) {
      log("=== CCProbe " + cls + " x" + roots.length + " ===");
      dump(roots[0], 4, "");
      done = true;
    }
  }
  if (done && stop) stop();
});
log("CC Probe loaded; open Control Center to dump its view tree.");
