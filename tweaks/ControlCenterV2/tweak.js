// Control Center V2.0 2.0.0 by Adnan (adnan120hz) - original code.
// Mechanism inspired by noglass by meowfox (https://jinsb.meowfox.net);
// no meowfox code inside. Masking/customization + iOS 18 corner by Adnan.
// Probe 2027-01-02 (iPhone14,7 iOS 27.0.1): MTMaterialView exists in CC
// (x47, recipe 0/4), factory _moduleBackgroundMaterialView returns
// MTMaterialView recipe 8, slider material r=33.5 native pill.
// SAFETY: hook-only. No timer, no views() census, no tree walk beyond
// a tile's direct subviews. Probe census every 2s preceded a respring,
// so that pattern is deliberately absent here.
var enabled = true;
var panels = [];
var TAG = 12020;
var lastLog = 0;

function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function frameSize(v){
  try{var p=String(v.frame()).split(",");
    if(p.length===4)return [parseFloat(p[2]),parseFloat(p[3])];}catch(e){}
  return [0,0];
}
function tileRadius(){
  var r=Number(pref("cornerRadius"));
  if(!(r>=0&&r<=60))r=28;
  return r;
}
function radiusFor(size){
  var m=Math.min(size[0],size[1]);
  if(!(m>0))return 0;
  if(size[1]>size[0]*1.5)return Math.min(tileRadius(),size[0]/2);
  return m<=80?m/2:tileRadius();
}
function inspect(msg){
  try{if(pref("inspect")===false)return;}catch(e){}
  var now=Date.now();
  if(now-lastLog<2000)return;
  lastLog=now;
  log("CCV2 "+msg);
}
function stylePanel(panel,host){
  var size=frameSize(host);
  if(!(size[0]>0&&size[1]>0))return;
  try{panel.setFrame_([0,0,size[0],size[1]]);}catch(e){}
  try{panel.setAutoresizingMask_(18);}catch(e){}
  try{panel.setUserInteractionEnabled_(false);}catch(e){}
  try{panel.layer().setCornerRadius_(radiusFor(size));}catch(e){}
  try{panel.layer().setMaskedCorners_(15);}catch(e){}
  try{panel.layer().setMasksToBounds_(true);}catch(e){}
  try{panel.setClipsToBounds_(true);}catch(e){}
}
function makePanel(){
  // Factory material first (probe-proven recipe 8); blur fallback.
  try{
    var m=cls("CCUIControlCenterMaterialView");
    var f=m?m._moduleBackgroundMaterialView():null;
    if(f)return f;
  }catch(e){inspect("factory err "+e);}
  try{
    var eff=cls("UIBlurEffect").effectWithStyle_(16);
    return cls("UIVisualEffectView").alloc().initWithEffect_(eff);
  }catch(e){inspect("blur err "+e);}
  return null;
}
function ensurePanel(host){
  if(!enabled||!host)return;
  var size=frameSize(host);
  if(!(size[0]>=40&&size[1]>=40))return;
  if(size[0]>250)return; // expanded sheet: never paint full sheet
  var subs=[];
  try{subs=host.subviews()||[];}catch(e){}
  for(var i=0;i<subs.length;i++){
    var t=0;try{t=Number(subs[i].tag());}catch(e){}
    if(t===TAG){stylePanel(subs[i],host);return;}
  }
  var panel=makePanel();
  if(!panel)return;
  try{panel.setTag_(TAG);}catch(e){}
  stylePanel(panel,host);
  try{host.insertSubview_atIndex_(panel,0);}catch(e){
    inspect("insert err "+e);return;
  }
  panels.push(panel);
  inspect("panel "+cname(panel)+" host="+size[0]+"x"+size[1]+
    " r="+radiusFor(size));
}
function removePanels(){
  for(var i=0;i<panels.length;i++){
    try{panels[i].removeFromSuperview();}catch(e){}
  }
  panels=[];
}
function sliderGlow(v){
  try{
    var c=cls("UIColor").colorWithWhite_alpha_(1,1);
    v.layer().setShadowColor_(c.CGColor());
    v.layer().setShadowOpacity_(0.12);
    v.layer().setShadowRadius_(10);
    v.layer().setShadowOffset_({width:0,height:0});
    v.layer().setMasksToBounds_(false);
  }catch(e){}
}
function fixSlider(host){
  // Direct children only: fill clip + its material take our radius.
  if(!enabled||!host)return;
  var subs=[];
  try{subs=host.subviews()||[];}catch(e){}
  for(var i=0;i<subs.length;i++){
    var v=subs[i],size=frameSize(v);
    if(size[0]>=60){
      var r=Math.min(tileRadius(),size[0]/2);
      try{v.layer().setCornerRadius_(r);}catch(e){}
      try{v.layer().setMaskedCorners_(12);}catch(e){}
      try{v.layer().setMasksToBounds_(true);}catch(e){}
      try{v.setClipsToBounds_(true);}catch(e){}
      sliderGlow(v);
      var inner=[];
      try{inner=v.subviews()||[];}catch(e){}
      for(var j=0;j<inner.length;j++){
        if(cname(inner[j])==="MTMaterialView"){
          try{inner[j].layer().setCornerRadius_(r);}catch(e){}
          try{inner[j].layer().setMaskedCorners_(15);}catch(e){}
          try{inner[j].layer().setMasksToBounds_(true);}catch(e){}
          try{inner[j].setClipsToBounds_(true);}catch(e){}
        }
      }
    }
  }
}
try{
  hook("CCUIContentModuleContentContainerView","_configureGlass",
    function(self,orig){orig();ensurePanel(self);});
}catch(e){log("CCV2 hook skip _configureGlass "+e);}
try{
  hook("CCUIContentModuleContentContainerView","layoutSubviews",
    function(self,orig){orig();ensurePanel(self);});
}catch(e){log("CCV2 hook skip tile layout "+e);}
try{
  hook("_CCUIBaseSliderContentView","layoutSubviews",
    function(self,orig){orig();fixSlider(self);});
}catch(e){log("CCV2 hook skip slider layout "+e);}
try{
  hook("CCUIMainViewController","setPresentationState:",
    function(self,orig,state){orig(state);inspect("presentation="+state);});
}catch(e){log("CCV2 hook skip presentation "+e);}
try{onSwitch(function(on){enabled=on;if(!on)removePanels();});}catch(e){}
log("Control Center V2.0 2.0.0 loaded; remove iOS 18 Control Center before applying this at the same time.");
