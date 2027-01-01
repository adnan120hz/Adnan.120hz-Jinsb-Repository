// Folder Frosted Blur 1.0.0 by Adnan (adnan120hz). All Rights Reserved.
// Folder background white solid after Solarium off -- same family as CC /
// Dock / App Library: glass material does not render, fallback is white.
// Paint ONLY the white folder background layer dark translucent frosted.
// Icons, labels and badges are never touched. Blur layers (MTMaterialView,
// SBFFeatherBlurView) are never painted (proven wrong on App Library).
// First folder hierarchy seen is dumped to the log once per class+size so
// the exact white layer can be verified from the device log, not guessed.
var enabled=true, saved=[], lastLog=0, roots=0, faded=0, dumped={}, guard=false;
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function dark(a){try{return cls("UIColor").colorWithWhite_alpha_(0.08,a);}catch(e){return null;}}
function size(v){try{var p=String(v.frame()).split(",");if(p.length===4)return[parseFloat(p[2]),parseFloat(p[3])];}catch(e){}return[0,0];}
function bgstr(v){try{return String(v.backgroundColor()||"");}catch(e){return "";}}
function isWhiteBg(bg){return bg.indexOf("systemBackground")>=0||bg.indexOf("1 1")>=0||bg.toLowerCase().indexOf("white")>=0;}
function isKnown(v){for(var i=0;i<saved.length;i++)if(saved[i].v===v)return true;return false;}
function remember(v){if(isKnown(v))return;
  var a=1,b=null;try{a=Number(v.alpha());}catch(e){}try{b=v.backgroundColor();}catch(e){}
  saved.push({v:v,a:a,b:b});}
function paint(v){
  remember(v);
  var pct=Number(pref("frostIntensity"));if(!(pct>=0&&pct<=100))pct=40;
  try{v.setBackgroundColor_(dark(pct/100));}catch(e){}
  faded++;
}
function dumpTree(v,depth,lines){
  if(!v||depth>4||lines.length>110)return;
  var r="?";try{r=v.layer().cornerRadius();}catch(e){}
  lines.push(new Array(depth+1).join("  ")+cname(v)+" f="+v.frame()+" r="+r+" bg="+bgstr(v));
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++)dumpTree(subs[i],depth+1,lines);
}
function maybeDump(v,n,sz){
  var key=n+"|"+Math.round(sz[0])+"x"+Math.round(sz[1]);
  if(dumped[key])return;
  dumped[key]=1;
  var lines=[];dumpTree(v,0,lines);
  log("===== BEGIN FOLDER "+key+" =====");
  for(var i=0;i<lines.length;i++)log(lines[i]);
  log("===== END FOLDER "+key+" =====");
}
function isBlurLayer(n){
  return n==="MTMaterialView"||n==="SBFFeatherBlurView"||n.indexOf("FeatherBlur")>=0||n.indexOf("SearchBackdrop")>=0;
}
function scan(v,depth,inFolder,rootW,rootH){
  if(!v||depth>16)return;
  var n=cname(v),sz=size(v);
  if(isBlurLayer(n))return;
  var isList=n.indexOf("ListView")>=0;
  var folderRoot=!isList&&(n.indexOf("FolderBackground")>=0||n.indexOf("FolderView")>=0||n.indexOf("FolderIcon")>=0);
  if(folderRoot&&sz[0]>40&&sz[1]>40){roots++;maybeDump(v,n,sz);}
  // Icon content: never paint, never recurse (mini icons inside folder icon
  // and app icons inside the opened folder stay untouched).
  if(n.indexOf("IconImage")>=0||n.indexOf("Label")>=0||n.indexOf("Badge")>=0)return;
  if(n.indexOf("SBIconView")>=0&&n.indexOf("FolderIcon")<0)return;
  var bg=bgstr(v);
  var whiteOrKnown=isKnown(v)||isWhiteBg(bg);
  // The folder background view itself, when it is the white layer.
  if(n.indexOf("FolderBackground")>=0&&sz[0]>40&&sz[1]>40&&whiteOrKnown){
    paint(v);return;
  }
  // Plain white background layer inside a folder, covering most of it.
  var plainBg=n==="UIView"||n.indexOf("Background")>=0||n.indexOf("Platter")>=0;
  if(inFolder&&plainBg&&rootW>0&&sz[0]>=rootW*0.7&&sz[1]>=rootH*0.7&&whiteOrKnown){
    paint(v);return;
  }
  var nextIn=inFolder||folderRoot;
  var nextW=folderRoot?sz[0]:rootW, nextH=folderRoot?sz[1]:rootH;
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++)scan(subs[i],depth+1,nextIn,nextW,nextH);
}
function apply(){
  if(!enabled||guard)return;
  guard=true;
  roots=0;faded=0;
  var rootsList=["SBRootFolderView","SBIconListView","SBFolderView","SBFolderBackgroundView"];
  for(var k=0;k<rootsList.length;k++){
    var list=null;try{list=views(rootsList[k]);}catch(e){}
    if(list)for(var i=0;i<list.length;i++)scan(list[i],0,false,0,0);
  }
  guard=false;
  var now=Date.now();
  if(now-lastLog>5000){lastLog=now;log("FolderFrost roots="+roots+" faded="+faded);}
}
function restore(){for(var i=0;i<saved.length;i++){try{saved[i].v.setAlpha_(saved[i].a);}catch(e){}
  try{saved[i].v.setBackgroundColor_(saved[i].b);}catch(e){}}saved=[];}
onSwitch(function(on){enabled=on;if(on)apply();else restore();});
try{onPrefs(function(){apply();});}catch(e){}
// Folder opens: paint synchronously so the white background does not flash
// until the every(1) timer. Same hook pattern as App Library pods.
try{hook("SBFolderView","didMoveToWindow",function(self,orig){
  orig();apply();after(0.02,apply);
});}catch(e){log("Folder didMove hook: "+e);}
try{hook("SBFolderView","layoutSubviews",function(self,orig){
  orig();apply();
});}catch(e){log("Folder layout hook: "+e);}
try{hook("SBFolderBackgroundView","didMoveToWindow",function(self,orig){
  orig();if(enabled)scan(self,0,true,size(self)[0],size(self)[1]);
});}catch(e){log("Folder bg didMove hook: "+e);}
after(0.1,apply);every(1,apply);
log("Folder Frosted Blur 1.0.0 loaded");
