// Keyboard Frosted Blur 1.0.1 by Adnan (adnan120hz). All Rights Reserved.
// iOS 18 style keyboard after Solarium off on iOS 27: full dark box
// background, grey rounded keys, darker function keys. Candidate classes
// from UIKit keyboard headers, NOT device-proven yet: log roots/keys,
// Keyboard Probe dumps the real tree.
var enabled=true, saved=[], lastLog=0, roots=0, faded=0, keys=0;
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function col(w,a){try{return cls("UIColor").colorWithWhite_alpha_(w,a);}catch(e){return null;}}
function size(v){try{var p=String(v.frame()).split(",");if(p.length===4)return[parseFloat(p[2]),parseFloat(p[3])];}catch(e){}return[0,0];}
function pct(){var p=Number(pref("frostIntensity"));if(!(p>=0&&p<=100))p=85;return p;}
function remember(v){for(var i=0;i<saved.length;i++)if(saved[i].v===v)return;
  var a=1,b=null,r=0,c=false;
  try{a=Number(v.alpha());}catch(e){}try{b=v.backgroundColor();}catch(e){}
  try{r=Number(v.layer().cornerRadius());}catch(e){}try{c=!!v.clipsToBounds();}catch(e){}
  saved.push({v:v,a:a,b:b,r:r,c:c});}
function paint(v,w,a,radius){
  remember(v);
  try{v.setBackgroundColor_(col(w,a));}catch(e){}
  if(radius>=0){try{v.layer().setCornerRadius_(radius);}catch(e){}
    try{v.setClipsToBounds_(true);}catch(e){}}
}
function isKey(n){return n.indexOf("UIKBKey")===0||n.indexOf("KeyView")>=0;}
function paintKey(v,s){
  // iOS 18 dark: letter keys grey, wide function keys (shift/delete/123/
  // return) darker, space grey. Radius ~6pt rounded.
  var wide=s[0]>52, space=s[0]>120;
  var w=space?0.36:(wide?0.20:0.36);
  paint(v,w,1,6);keys++;
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++){
    var sn=cname(subs[i]),ss=size(subs[i]);
    if(sn.indexOf("Label")>=0||sn.indexOf("Image")>=0)continue;
    if(ss[0]>=s[0]*0.8&&ss[1]>=s[1]*0.8)paint(subs[i],w,1,6);
  }
}
function walk(v,depth,rootSize){
  if(!v||depth>8)return;
  var n=cname(v),s=size(v);
  if(isKey(n)&&s[0]>=20&&s[1]>=28&&s[0]<rootSize[0]*0.7){paintKey(v,s);return;}
  if(depth>0&&s[0]>=rootSize[0]*0.85&&s[1]>=rootSize[1]*0.7&&
     n.indexOf("Label")<0&&n.indexOf("Image")<0){
    paint(v,0.11,pct()/100,0);faded++;
  }
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++)walk(subs[i],depth+1,rootSize);
}
function apply(){
  if(!enabled)return;
  roots=0;faded=0;keys=0;
  var names=["UIKeyboard","UIKBKeyplaneView","UIKeyboardLayoutStar","UIKeyboardBackdropView","UIKBBackdropView"];
  for(var k=0;k<names.length;k++){
    var list=null;try{list=views(names[k]);}catch(e){}
    if(!list)continue;
    for(var i=0;i<list.length;i++){
      var sz=size(list[i]);if(sz[0]<200||sz[1]<80)continue;
      roots++;
      // Full dark box background persis iOS 18, square corners.
      paint(list[i],0.11,pct()/100,0);faded++;
      walk(list[i],0,sz);
    }
  }
  var now=Date.now();
  if(now-lastLog>5000){lastLog=now;log("KeyboardFrost roots="+roots+" faded="+faded+" keys="+keys);}
}
function restore(){for(var i=0;i<saved.length;i++){
  try{saved[i].v.setAlpha_(saved[i].a);}catch(e){}
  try{saved[i].v.setBackgroundColor_(saved[i].b);}catch(e){}
  try{saved[i].v.layer().setCornerRadius_(saved[i].r);}catch(e){}
  try{saved[i].v.setClipsToBounds_(saved[i].c);}catch(e){}}saved=[];}
onSwitch(function(on){enabled=on;if(on)apply();else restore();});
try{onPrefs(function(){apply();});}catch(e){}
after(0.1,apply);every(0.5,apply);
log("Keyboard Frosted Blur 1.0.1 loaded");
