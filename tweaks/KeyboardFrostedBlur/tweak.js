// Keyboard Frosted Blur 1.0.0 by Adnan (adnan120hz). All Rights Reserved.
// After Solarium off iOS 27 keyboard has no background (iOS 18 keyboard
// background code gone). Paint keyboard backdrop dark frosted translucent.
// Candidate classes from UIKit keyboard headers, NOT device-proven yet:
// log prints roots/faded, Keyboard Probe dumps the real tree.
var enabled=true, saved=[], lastLog=0, roots=0, faded=0;
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function dark(a){try{return cls("UIColor").colorWithWhite_alpha_(0.08,a);}catch(e){return null;}}
function size(v){try{var p=String(v.frame()).split(",");if(p.length===4)return[parseFloat(p[2]),parseFloat(p[3])];}catch(e){}return[0,0];}
function pct(){var p=Number(pref("frostIntensity"));if(!(p>=0&&p<=100))p=40;return p;}
function remember(v){for(var i=0;i<saved.length;i++)if(saved[i].v===v)return;
  var a=1,b=null;try{a=Number(v.alpha());}catch(e){}try{b=v.backgroundColor();}catch(e){}
  saved.push({v:v,a:a,b:b});}
function isKey(n){return n.indexOf("UIKBKey")===0||n.indexOf("KeyView")>=0||n.indexOf("Candidate")>=0;}
function isBg(n){var t=n.toLowerCase();
  return t.indexOf("backdrop")>=0||t.indexOf("background")>=0||t.indexOf("material")>=0||t==="uiview";}
function walk(v,depth,rootSize){
  if(!v||depth>6)return;
  var n=cname(v);
  if(isKey(n))return;
  var s=size(v);
  if(depth>0&&isBg(n)&&s[0]>=rootSize[0]*0.85&&s[1]>=rootSize[1]*0.7){
    remember(v);
    try{v.setBackgroundColor_(dark(pct()/100));}catch(e){}
    faded++;return;
  }
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++)walk(subs[i],depth+1,rootSize);
}
function apply(){
  if(!enabled)return;
  roots=0;faded=0;
  var names=["UIKeyboard","UIKBKeyplaneView","UIKeyboardLayoutStar","UIInputWindowController","UIRemoteKeyboardWindow","UIKeyboardBackdropView","UIKBBackdropView"];
  for(var k=0;k<names.length;k++){
    var list=null;try{list=views(names[k]);}catch(e){}
    if(!list)continue;
    for(var i=0;i<list.length;i++){var sz=size(list[i]);if(sz[0]<200||sz[1]<80)continue;roots++;walk(list[i],0,sz);}
  }
  var now=Date.now();
  if(now-lastLog>5000){lastLog=now;log("KeyboardFrost roots="+roots+" faded="+faded);}
}
function restore(){for(var i=0;i<saved.length;i++){try{saved[i].v.setAlpha_(saved[i].a);}catch(e){}
  try{saved[i].v.setBackgroundColor_(saved[i].b);}catch(e){}}saved=[];}
onSwitch(function(on){enabled=on;if(on)apply();else restore();});
try{onPrefs(function(){apply();});}catch(e){}
after(0.1,apply);every(0.5,apply);
log("Keyboard Frosted Blur 1.0.0 loaded");
