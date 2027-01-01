// Dockbar iOS 18 UI 1.0.12 by Adnan (adnan120hz). All Rights Reserved.
// Dock white solid after Solarium off = same material fallback as CC.
// Probe log 489EDA4C proven tree: SBDockView > UIView 369x109 r41
// systemBackground > SBDockIconListView > icons. NO MTMaterialView /
// feather-blur layer exists in the dock after Solarium off, so tint
// alone shows sharp wallpaper (Adnan screenshot 2027-01-01, 1.0.9).
// Fix 1.0.10: insert UIVisualEffectView (dark blur) at index 0 of
// that UIView, behind icons, tint stays on the UIView itself.
// Bug 1.0.10 (device log 2027-01-01 22:37, no blur visible, no error):
// walk() recursed into the inserted blur subtree and painted its
// _UIVisualEffectBackdropView (isBg matches "backdrop") with tint +
// alpha, killing the blur. Fix 1.0.11: never walk/paint any
// VisualEffect subtree; log blur insertion state once.
// 1.0.12: blur present on device but solid black (Adnan 22:38 WIB,
// frostIntensity=65 -> tint alpha 0.65 over dark blur drowned frost).
// CC approved look runs materialAlpha=20 on his device. Scale dock
// tint alpha = pct/200: default 40 -> 0.20 (same as his CC), his
// 65 -> 0.325. Search pill (no blur layer) keeps pct/100.
var enabled=true, saved=[], lastLog=0, roots=0, faded=0;
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function dark(a){try{return cls("UIColor").colorWithWhite_alpha_(0.12,a);}catch(e){return null;}}
function size(v){try{var p=String(v.frame()).split(",");if(p.length===4)return[parseFloat(p[2]),parseFloat(p[3])];}catch(e){}return[0,0];}
function remember(v){for(var i=0;i<saved.length;i++)if(saved[i].v===v)return;
  var a=1,b=null;try{a=Number(v.alpha());}catch(e){}try{b=v.backgroundColor();}catch(e){}
  saved.push({v:v,a:a,b:b,blur:null});}
function entry(v){for(var i=0;i<saved.length;i++)if(saved[i].v===v)return saved[i];return null;}
function ensureBlur(v){
  var e=entry(v);if(!e)return;
  var sz=size(v);
  if(e.blur){try{e.blur.setFrame_([0,0,sz[0],sz[1]]);e.blur.setHidden_(false);e.blur.setAlpha_(1);}catch(err){}return;}
  var subs=null;try{subs=v.subviews();}catch(err){}
  if(subs)for(var i=0;i<subs.length;i++)if(cname(subs[i])==="UIVisualEffectView"){e.blur=subs[i];
    try{e.blur.setFrame_([0,0,sz[0],sz[1]]);e.blur.setHidden_(false);e.blur.setAlpha_(1);}catch(err){}
    log("dock blur: existing frame="+sz[0]+"x"+sz[1]+" superview="+cname(v));return;}
  try{
    var eff=cls("UIBlurEffect").effectWithStyle_(2);
    var blur=cls("UIVisualEffectView").alloc().initWithEffect_(eff);
    blur.setFrame_([0,0,sz[0],sz[1]]);
    try{blur.setAutoresizingMask_(18);}catch(err){}
    var r=0;try{r=Number(v.layer().cornerRadius());}catch(err){}
    if(!(r>0))r=sz[1]*0.375;
    try{blur.layer().setCornerRadius_(r);}catch(err){}
    try{blur.setClipsToBounds_(true);}catch(err){}
    try{blur.setUserInteractionEnabled_(false);}catch(err){}
    v.insertSubview_atIndex_(blur,0);
    e.blur=blur;
    log("dock blur: inserted frame="+sz[0]+"x"+sz[1]+" superview="+cname(v)+" effect="+(eff?"ok":"nil")+" blur="+(blur?"ok":"nil"));
  }catch(err){log("dock blur: "+err);}
}
function isBg(n){var t=n.toLowerCase();
  return t.indexOf("material")>=0||t.indexOf("backdrop")>=0||t.indexOf("platter")>=0||t.indexOf("background")>=0||t==="uiview";}
function walk(v,depth,rootSize){
  if(!v||depth>6)return;
  var n=cname(v);
  if(n.indexOf("VisualEffect")>=0)return;
  if(n.indexOf("SBIconView")>=0||n.indexOf("SBIconImageView")>=0)return;
  var s=size(v);
  if(depth>0&&isBg(n)&&s[0]>=rootSize[0]*0.8&&s[1]>=rootSize[1]*0.8){
    remember(v);
    var pct=Number(pref("frostIntensity"));if(!(pct>=0&&pct<=100))pct=40;
    if(n==="UIView"){try{v.setBackgroundColor_(dark(pct/200));}catch(e){}
      ensureBlur(v);try{v.setAlpha_(1);}catch(e){}}
    else{try{v.setBackgroundColor_(dark(pct/100));}catch(e){}
      try{v.setAlpha_(0.7+0.3*pct/100);}catch(e){}}
    faded++;
  }
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++)walk(subs[i],depth+1,rootSize);
}

function scanPill(v,depth){
  if(!v||depth>14)return;
  var n=cname(v),sz=size(v);
  if(n==="MTMaterialView"||n==="SBFFeatherBlurView"||n==="SBSearchBackdropView")return;
  if((n==="_UIPageControlContentView"||n==="SBHSearchPillView")&&sz[0]>40&&sz[0]<160&&sz[1]>20&&sz[1]<60){
    roots++;remember(v);
    var pct=Number(pref("frostIntensity"));if(!(pct>=0&&pct<=100))pct=40;
    try{v.setBackgroundColor_(dark(pct/100));}catch(e){}
    try{v.layer().setCornerRadius_(sz[1]/2);}catch(e){}
    try{v.setClipsToBounds_(true);}catch(e){}
    faded++;return;
  }
  if(n.indexOf("SBIconView")>=0)return;
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++)scanPill(subs[i],depth+1);
}
function apply(){
  if(!enabled)return;
  roots=0;faded=0;
  var names=["SBDockView","SBDockIconListView"];
  var search=["SBHSearchPillView","_UIPageControlContentView"];
  for(var k=0;k<names.length;k++){
    var list=null;try{list=views(names[k]);}catch(e){}
    if(!list)continue;
    for(var i=0;i<list.length;i++){roots++;walk(list[i],0,size(list[i]));}
  }
  // Search pill white layer directly: _UIPageControlContentView 78x30
  // bg systemBackground + SBHSearchPillView (log ECE94587). Traverse
  // SBRootFolderView because views(privateClass) can return 0.
  // Do NOT walk/paint material or feather-blur background behind it.
  var folder=null;try{folder=views("SBRootFolderView");}catch(e){}
  if(folder)for(var fi=0;fi<folder.length;fi++)scanPill(folder[fi],0);
  var now=Date.now();
  if(now-lastLog>5000){lastLog=now;log("DockFrost roots="+roots+" faded="+faded);}
}
function restore(){for(var i=0;i<saved.length;i++){
  if(saved[i].blur){try{saved[i].blur.removeFromSuperview();}catch(e){}}
  try{saved[i].v.setAlpha_(saved[i].a);}catch(e){}
  try{saved[i].v.setBackgroundColor_(saved[i].b);}catch(e){}}saved=[];}
onSwitch(function(on){enabled=on;if(on)apply();else restore();});
try{onPrefs(function(){apply();});}catch(e){}
try{hook("SBDockView","didMoveToWindow",function(self,orig){orig();after(0.05,apply);});}catch(e){log("dock hook: "+e);}

// Search pill pressed/scroll morph: white is _UIPageControlContentView
// 78x30 r15 systemBackground (probe 489EDA4C) + SBHSearchPillView.
// Hook only search candidate classes: white bg -> dark frosted same
// runloop, radius half height, clip. Recursion guard.
var searchGuard=false;
function searchHook(clsName){
  try{hook(clsName,"setBackgroundColor:",function(self,orig,c){
    if(searchGuard){orig(c);return;}
    var cs="";try{cs=String(c||"");}catch(e){}
    var sz=size(self);
    if(sz[0]>40&&sz[0]<400&&sz[1]>20&&sz[1]<90&&(cs.indexOf("1 1")>=0||cs.indexOf("systemBackground")>=0||cs.indexOf("white")>=0)){
      var pct=Number(pref("frostIntensity"));if(!(pct>=0&&pct<=100))pct=40;
      searchGuard=true;try{orig(dark(pct/100));}catch(e){}searchGuard=false;
      try{self.layer().setCornerRadius_(sz[1]/2);}catch(e){}
      try{self.setClipsToBounds_(true);}catch(e){}
      return;
    }
    orig(c);
  });}catch(e){}
  try{hook(clsName,"setHighlighted:",function(self,orig,h){orig(h);after(0.02,apply);});}catch(e){}
}
["SBHSearchPillView","_UIPageControlContentView"].forEach(searchHook);
after(0.1,apply);every(1,apply);
log("Dockbar iOS 18 UI 1.0.12 loaded");
