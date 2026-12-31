// App Library Frosted Blur 1.0.0 by Adnan (adnan120hz). All Rights Reserved.
// App Library search bar + category cards white solid after Solarium off
// = same material fallback as CC/Dock. Candidate classes from SpringBoard
// headers, NOT device-proven yet; Dock Probe dumps by label if still white.
var enabled=true, saved=[], lastLog=0, roots=0, faded=0;
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function dark(a){try{return cls("UIColor").colorWithWhite_alpha_(0.08,a);}catch(e){return null;}}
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
function apply(){
  if(!enabled)return;
  roots=0;faded=0;
  // App Library: search bar + category pod cards white solid (same fallback).
  // Candidate classes from SpringBoard headers, NOT device-proven yet;
  // Dock Probe 1.0.2 dumps by Suggestions/Social label if still white.
  var lib=["SBHLibraryCategoryPodView","SBHLibraryCategoryPodBackgroundView","SBHLibraryPodView","SBHLibraryCategoryView","SBHLibrarySearchView","SBHLibrarySearchBarView","SBHSpotlightSearchView","SBSearchBarView"];
  for(var k3=0;k3<lib.length;k3++){
    var list3=null;try{list3=views(lib[k3]);}catch(e){}
    if(!list3)continue;
    for(var i3=0;i3<list3.length;i3++){roots++;var lv=list3[i3],ls=size(lv);
      var ln=cname(lv).toLowerCase();
      if(ls[0]>80&&ls[1]>30&&(ln.indexOf("background")>=0||ln.indexOf("search")>=0)){
        remember(lv);
        var pct3=Number(pref("frostIntensity"));if(!(pct3>=0&&pct3<=100))pct3=40;
        try{lv.setBackgroundColor_(dark(pct3/100));}catch(e){}
        faded++;}
      walk(lv,0,ls);}
  }
  var now=Date.now();
  if(now-lastLog>5000){lastLog=now;log("AppLibraryFrost roots="+roots+" faded="+faded);}
}
function restore(){for(var i=0;i<saved.length;i++){try{saved[i].v.setAlpha_(saved[i].a);}catch(e){}
  try{saved[i].v.setBackgroundColor_(saved[i].b);}catch(e){}}saved=[];}
onSwitch(function(on){enabled=on;if(on)apply();else restore();});
try{onPrefs(function(){apply();});}catch(e){}

// App Library search bar pressed state: white -> dark frosted, rounded.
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
["SBHLibrarySearchView","SBHLibrarySearchBarView","SBSearchBarView"].forEach(searchHook);
after(0.1,apply);every(1,apply);
log("App Library Frosted Blur 1.0.0 loaded");
