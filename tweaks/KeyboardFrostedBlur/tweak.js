// Keyboard Frosted Blur 1.0.2 by Adnan (adnan120hz). All Rights Reserved.
// iOS 18 style keyboard box after Solarium off on iOS 27.
// Device-proven classes (probe log F2A287AC, 2027-01-01):
//   UIRemoteKeyboardWindow > UIInputSetHostView > UIKBInputBackdropView
//     > UIKBBackdropView 393x304 bg systemBackgroundColor alpha 0.1
//   _UIKBCompatInputView > UIKeyboardAutomatic > UIKeyboardImpl
//     > UIKeyboardLayoutStar > TUIKeyplaneView > TUIKeyboardContentView
//     > TUIKeyplaneRow > TUIKBKeyView > UIKBKeyView (all bg empty)
// So the missing background is UIKBBackdropView at alpha 0.1: paint that
// one view dark frosted. Keys already render grey, untouched.
// 1.0.1 failed: roots=0 while keyboard closed and stored pref
// frostIntensity=0 made the box alpha 0 even when found.
var enabled=true, saved=[], lastLog=0, roots=0, faded=0, painting=false;
function col(w,a){try{return cls("UIColor").colorWithWhite_alpha_(w,a);}catch(e){return null;}}
function size(v){try{var p=String(v.frame()).split(",");if(p.length===4)return[parseFloat(p[2]),parseFloat(p[3])];}catch(e){}return[0,0];}
function pct(){var p=Number(pref("frostIntensity"));if(!(p>0&&p<=100))p=85;return p;}
function remember(v){for(var i=0;i<saved.length;i++)if(saved[i].v===v)return;
  var b=null;try{b=v.backgroundColor();}catch(e){}
  saved.push({v:v,b:b});}
function paintBox(v){
  remember(v);painting=true;
  try{v.setBackgroundColor_(col(0.11,pct()/100));}catch(e){}
  painting=false;faded++;
}
function apply(){
  if(!enabled||painting)return;
  roots=0;faded=0;
  var list=null;try{list=views("UIKBBackdropView");}catch(e){}
  if(list)for(var i=0;i<list.length;i++){
    var sz=size(list[i]);if(sz[0]<200||sz[1]<80)continue;
    roots++;paintBox(list[i]);
  }
  var now=Date.now();
  if(now-lastLog>5000){lastLog=now;log("KeyboardFrost roots="+roots+" faded="+faded+" pct="+pct());}
}
function restore(){for(var i=0;i<saved.length;i++){
  try{saved[i].v.setBackgroundColor_(saved[i].b);}catch(e){}}saved=[];}
// First frame: system resets backdrop to systemBackground alpha 0.1,
// replace it in the same runloop so no transparent flash.
try{hook("UIKBBackdropView","setBackgroundColor:",function(self,orig,c){
  if(enabled&&!painting){var sz=size(self);
    if(sz[0]>=200&&sz[1]>=80){remember(self);painting=true;
      try{orig.call(self,col(0.11,pct()/100));}catch(e){}
      painting=false;return;}}
  orig.call(self,c);
});}catch(e){}
onSwitch(function(on){enabled=on;if(on)apply();else restore();});
try{onPrefs(function(){apply();});}catch(e){}
after(0.1,apply);every(0.5,apply);
log("Keyboard Frosted Blur 1.0.2 loaded");
