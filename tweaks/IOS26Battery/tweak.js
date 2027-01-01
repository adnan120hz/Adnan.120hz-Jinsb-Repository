// iOS 26 Battery 1.0.0 by Adnan (adnan120hz). All Rights Reserved.
// Original code. Inspired by Battery26 by LSNguyen -- credit stays, no code
// copied (that repo has no license).
// iOS 27 status bar battery is flat; the classic _UIBatteryView frame/pin
// are driven by body/pin alpha + percentage properties. Restore those so
// the iOS 26 style frame, cap, level and % inside come back. Charging /
// Low Power / low battery colours stay system-driven in Auto mode.
// First battery view seen is dumped to the log once (class, frame, charge,
// charging, saver, alphas) so the mechanism is verified from device log.
var enabled=true, lastLog=0, found=0, dumped=false, guard=false;
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function get(v,sel){try{return v[sel]();}catch(e){return "?";}}
function color(name){
  try{
    if(name==="White")return cls("UIColor").whiteColor();
    if(name==="Black")return cls("UIColor").blackColor();
  }catch(e){}
  return null;
}
function dumpOnce(v){
  if(dumped)return;
  dumped=true;
  log("===== BEGIN BATTERY =====");
  log(cname(v)+" f="+v.frame());
  log("chargePercent="+get(v,"chargePercent")+" chargingState="+get(v,"chargingState")+
      " saverModeActive="+get(v,"saverModeActive")+" lowBattery="+get(v,"lowBattery"));
  log("showsPercentage="+get(v,"showsPercentage")+" bodyColorAlpha="+get(v,"bodyColorAlpha")+
      " pinColorAlpha="+get(v,"pinColorAlpha"));
  log("bodyColor="+get(v,"bodyColor")+" pinColor="+get(v,"pinColor")+" fillColor="+get(v,"fillColor"));
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length&&i<20;i++){
    var s=subs[i];
    log("  "+cname(s)+" f="+s.frame()+" bg="+get(s,"backgroundColor"));
  }
  log("===== END BATTERY =====");
}
function applyOne(v){
  if(!v)return;
  dumpOnce(v);
  var show=true;
  try{show=pref("showPercent")!==false;}catch(e){}
  var mode="Auto";
  try{mode=String(pref("colorMode")||"Auto");}catch(e){}
  try{v.setShowsPercentage_(show);}catch(e){}
  try{v.setBodyColorAlpha_(1);}catch(e){}
  try{v.setPinColorAlpha_(1);}catch(e){}
  try{v.setShowsInlineChargingIndicator_(true);}catch(e){}
  var c=color(mode);
  if(c){
    try{v.setBodyColor_(c);}catch(e){}
    try{v.setPinColor_(c);}catch(e){}
    try{v.setFillColor_(c);}catch(e){}
  }
  try{v.setNeedsDisplay();}catch(e){}
  found++;
}
function apply(){
  if(!enabled||guard)return;
  guard=true;found=0;
  var list=null;try{list=views("_UIBatteryView");}catch(e){}
  if(list)for(var i=0;i<list.length;i++)applyOne(list[i]);
  guard=false;
  var now=Date.now();
  if(now-lastLog>5000){lastLog=now;log("IOS26Battery found="+found);}
}
onSwitch(function(on){enabled=on;if(on)apply();});
try{onPrefs(function(){apply();});}catch(e){}
try{hook("_UIBatteryView","didMoveToWindow",function(self,orig){
  orig();if(enabled)applyOne(self);
});}catch(e){log("Battery didMove hook: "+e);}
try{hook("_UIBatteryView","layoutSubviews",function(self,orig){
  orig();if(enabled&&!guard){guard=true;applyOne(self);guard=false;}
});}catch(e){log("Battery layout hook: "+e);}
try{hook("_UIBatteryView","setChargePercent:",function(self,orig,p){
  orig(p);if(enabled&&!guard){guard=true;applyOne(self);guard=false;}
});}catch(e){log("Battery charge hook: "+e);}
after(0.1,apply);every(2,apply);
log("iOS 26 Battery 1.0.0 loaded");
