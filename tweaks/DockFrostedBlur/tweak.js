// Dock Frosted Blur 1.0.9 by Adnan (adnan120hz). All Rights Reserved.
// Dock white solid after Solarium off = same material fallback as CC.
// Candidate roots from SpringBoard headers (SBDockView); NOT yet device
// proven on iOS 27 - log prints roots/faded, Dock Probe dumps the tree.
var enabled=true, saved=[], lastLog=0, roots=0, faded=0;
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function dark(a){try{return cls("UIColor").colorWithWhite_alpha_(0.12,a);}catch(e){return null;}}
function size(v){try{var p=String(v.frame()).split(",");if(p.length===4)return[parseFloat(p[2]),parseFloat(p[3])];}catch(e){}return[0,0];}
function remember(v){for(var i=0;i<saved.length;i++)if(saved[i].v===v)return;
  var a=1,b=null;try{a=Number(v.alpha());}catch(e){}try{b=v.backgroundColor();}catch(e){}
  saved.push({v:v,a:a,b:b});}
function isBg(n){var t=n.toLowerCase();
  return t.indexOf("material")>=0||t.indexOf("backdrop")>=0||t.indexOf("platter")>=0||t.indexOf("background")>=0||t==="uiview";}
function walk(v,depth,rootSize){
  if(!v||depth>6)return;
  var n=cname(v);
  if(n.indexOf("SBIconView")>=0||n.indexOf("SBIconImageView")>=0)return;
  var s=size(v);
  if(depth>0&&isBg(n)&&s[0]>=rootSize[0]*0.8&&s[1]>=rootSize[1]*0.8){
    remember(v);
    var pct=Number(pref("frostIntensity"));if(!(pct>=0&&pct<=100))pct=40;
    try{v.setBackgroundColor_(dark(pct/100));}catch(e){}
    try{v.setAlpha_(0.7+0.3*pct/100);}catch(e){}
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
function restore(){for(var i=0;i<saved.length;i++){try{saved[i].v.setAlpha_(saved[i].a);}catch(e){}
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
log("Dock Frosted Blur 1.0.8 loaded");
