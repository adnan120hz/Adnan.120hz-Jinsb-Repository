// Keyboard Frosted Blur 1.0.4 by Adnan (adnan120hz). All Rights Reserved.
// iOS 18 style keyboard box after Solarium off on iOS 27.
// Device-proven classes (probe log F2A287AC, 2027-01-01):
//   UIKBInputBackdropView > UIKBBackdropView 393x304
//     bg systemBackgroundColor alpha 0.1, view alpha 1
// 1.0.2 light mode still transparent (Settings screenshot): painting
// backgroundColor alone was not enough, the backdrop alpha path reset
// it. 1.0.3 forces view alpha 1 on backdrop + its visual-effect
// subviews, hooks setAlpha: so the system cannot fade it back, and
// 1.0.4: Adnan ordered dark ALWAYS, even in light mode. Box is
// always the iOS 18 dark box, and overrideUserInterfaceStyle=2
// (dark) is forced on the keyboard root (UIKeyboardAutomatic,
// probe-proven) + backdrop so keys/glyphs render dark-mode
// (white glyphs, grey keys) and stay readable on the dark box.
var enabled=true, saved=[], lastLog=0, roots=0, faded=0, painting=false, styleSeen=0;
function col(w,a){try{return cls("UIColor").colorWithWhite_alpha_(w,a);}catch(e){return null;}}
function size(v){try{var p=String(v.frame()).split(",");if(p.length===4)return[parseFloat(p[2]),parseFloat(p[3])];}catch(e){}return[0,0];}
function pct(){var p=Number(pref("frostIntensity"));if(!(p>0&&p<=100))p=85;return p;}
function styleOf(v){
  try{var t=v.traitCollection();if(t){var s=Number(t.userInterfaceStyle());if(s===1||s===2)return s;}}catch(e){}
  try{var s2=Number(v.overrideUserInterfaceStyle());if(s2===1||s2===2)return s2;}catch(e){}
  return 0;
}
function boxColor(v){
  styleSeen=styleOf(v);
  // Dark always (Adnan 2027-01-01), light mode included.
  return col(0.11,pct()/100);
}
var styled=[];
function forceDark(v){
  for(var i=0;i<styled.length;i++)if(styled[i]===v)return;
  styled.push(v);
  try{v.setOverrideUserInterfaceStyle_(2);}catch(e){}
  try{v.setNeedsDisplay();}catch(e){}
}
function remember(v){for(var i=0;i<saved.length;i++)if(saved[i].v===v)return;
  var b=null,a=1;try{b=v.backgroundColor();}catch(e){}
  try{a=Number(v.alpha());}catch(e){}
  saved.push({v:v,b:b,a:a});}
function paintOne(v,color){
  remember(v);
  try{v.setAlpha_(1);}catch(e){}
  try{v.setBackgroundColor_(color);}catch(e){}
  try{v.setOpaque_(true);}catch(e){}
}
function paintBox(v){
  painting=true;
  var color=boxColor(v);
  paintOne(v,color);
  // Visual-effect subviews carry their own alpha 0.1 backdrop colour;
  // paint + un-fade them too so nothing transparent sits on top.
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++){
    var sz=size(subs[i]);
    if(sz[0]>=200)paintOne(subs[i],color);
  }
  painting=false;faded++;
}
function apply(){
  if(!enabled||painting)return;
  roots=0;faded=0;
  var kb=null;try{kb=views("UIKeyboard");}catch(e){}
  if(kb)for(var j=0;j<kb.length;j++)forceDark(kb[j]);
  var ib=null;try{ib=views("UIKBInputBackdropView");}catch(e){}
  if(ib)for(var k=0;k<ib.length;k++)forceDark(ib[k]);
  var list=null;try{list=views("UIKBBackdropView");}catch(e){}
  if(list)for(var i=0;i<list.length;i++){
    var sz=size(list[i]);if(sz[0]<200||sz[1]<80)continue;
    roots++;forceDark(list[i]);paintBox(list[i]);
  }
  var now=Date.now();
  if(now-lastLog>5000){lastLog=now;log("KeyboardFrost roots="+roots+" faded="+faded+" pct="+pct()+" style="+styleSeen);}
}
function restore(){painting=true;
  for(var i=0;i<saved.length;i++){
    try{saved[i].v.setBackgroundColor_(saved[i].b);}catch(e){}
    try{saved[i].v.setAlpha_(saved[i].a);}catch(e){}
  }saved=[];
  for(var i2=0;i2<styled.length;i2++){try{styled[i2].setOverrideUserInterfaceStyle_(0);}catch(e){}}
  styled=[];painting=false;}
try{hook("UIKBBackdropView","setBackgroundColor:",function(self,orig,c){
  if(enabled&&!painting){var sz=size(self);
    if(sz[0]>=200&&sz[1]>=80){remember(self);painting=true;
      try{self.setAlpha_(1);}catch(e){}
      try{orig.call(self,boxColor(self));}catch(e){}
      painting=false;return;}}
  orig.call(self,c);
});}catch(e){}
// System fades the backdrop view itself back down in light mode;
// keep it at alpha 1 while enabled.
try{hook("UIKBBackdropView","setAlpha:",function(self,orig,a){
  if(enabled&&!painting){var sz=size(self);
    if(sz[0]>=200&&sz[1]>=80){orig.call(self,1);return;}}
  orig.call(self,a);
});}catch(e){}
onSwitch(function(on){enabled=on;if(on)apply();else restore();});
try{onPrefs(function(){apply();});}catch(e){}
after(0.1,apply);every(0.5,apply);
log("Keyboard Frosted Blur 1.0.4 loaded");
