// Always Show Dynamic Island 1.0.0 by Adnan (adnan120hz). All Rights Reserved.
// Original code, learned from device probe logs. No other tweak code copied.
// Goal: keep the Dynamic Island (system aperture) pill visible even when
// idle, including on notch iPhones. Force candidate aperture/island views
// unhidden at full alpha, and intercept setHidden:/setAlpha: on those
// classes. First hierarchy seen is dumped to the log once per class so the
// exact idle-state layer is verified from the device, not guessed.
var enabled=true, lastLog=0, found=0, forced=0, dumped={}, guard=false;
var CANDIDATES=["SBSystemApertureView","SBSystemApertureContainerView",
  "SBDynamicIslandView","SBSystemApertureElementView","_SBSystemApertureView",
  "SBSAContainerView","SBSystemApertureWindow","SBSystemApertureViewController"];
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function get(v,sel){try{return v[sel]();}catch(e){return "?";}}
function isIsland(n){
  return n.indexOf("SystemAperture")>=0||n.indexOf("DynamicIsland")>=0;
}
function dumpTree(v,depth,lines){
  if(!v||depth>5||lines.length>140)return;
  lines.push(new Array(depth+1).join("  ")+cname(v)+" f="+v.frame()+
    " a="+get(v,"alpha")+" hidden="+get(v,"isHidden")+" bg="+get(v,"backgroundColor"));
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++)dumpTree(subs[i],depth+1,lines);
}
function maybeDump(v,n){
  if(dumped[n])return;
  dumped[n]=1;
  var lines=[];dumpTree(v,0,lines);
  log("===== BEGIN ISLAND "+n+" =====");
  for(var i=0;i<lines.length;i++)log(lines[i]);
  log("===== END ISLAND "+n+" =====");
}
function forceTree(v,depth){
  if(!v||depth>8)return;
  var n=cname(v);
  if(isIsland(n)){
    found++;
    var a=1,h=false;
    try{a=Number(v.alpha());}catch(e){}
    try{h=!!v.isHidden();}catch(e){}
    if(h){try{v.setHidden_(false);}catch(e){}forced++;}
    if(a<1){try{v.setAlpha_(1);}catch(e){}forced++;}
  }
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++)forceTree(subs[i],depth+1);
}
function apply(){
  if(!enabled||guard)return;
  guard=true;found=0;forced=0;
  for(var k=0;k<CANDIDATES.length;k++){
    var list=null;try{list=views(CANDIDATES[k]);}catch(e){}
    if(list)for(var i=0;i<list.length;i++){
      maybeDump(list[i],CANDIDATES[k]);
      forceTree(list[i],0);
    }
  }
  guard=false;
  var now=Date.now();
  if(now-lastLog>5000){lastLog=now;log("AlwaysIsland found="+found+" forced="+forced);}
}
onSwitch(function(on){enabled=on;if(on)apply();});
try{onPrefs(function(){apply();});}catch(e){}
for(var k=0;k<CANDIDATES.length;k++){
  (function(clsName){
    try{hook(clsName,"setHidden:",function(self,orig,h){
      if(enabled&&h){orig(false);return;}
      orig(h);
    });}catch(e){}
    try{hook(clsName,"setAlpha:",function(self,orig,a){
      if(enabled&&a<1){orig(1);return;}
      orig(a);
    });}catch(e){}
    try{hook(clsName,"didMoveToWindow",function(self,orig){
      orig();if(enabled)apply();
    });}catch(e){}
  })(CANDIDATES[k]);
}
after(0.1,apply);every(1,apply);
log("Always Show Dynamic Island 1.0.0 loaded");
