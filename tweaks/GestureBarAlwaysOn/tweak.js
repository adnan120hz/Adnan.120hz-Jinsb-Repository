// Gesture Bar Always On 1.0.0 by Adnan (adnan120hz). All Rights Reserved.
// iOS 18 style: home indicator always visible, no auto-hide.
// Proven on device (probe logs 489EDA4C / ECE94587, iOS 27.0.1):
// SBBarSwipeAffordanceView > SBHomeGrabberView f=0,0,393,852 (hidden=YES
// when auto-hidden) > SBFHomeAffordanceView f=126.7,839,140,5 >
// MTLumaDodgePillView f=0,0,140,5 r=4. Header (SpringBoard.framework):
// SBHomeGrabberView has autoHides property, setHidden:, resetAutoHide,
// turnOffAutoHideWithDelay:. We only force autoHides off + unhide +
// alpha 1 on that exact subtree. Pill colour/luma untouched.
var enabled=true, lastLog=0;
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function show(v,depth){
  if(!v||depth>4)return 0;
  var n=cname(v),count=0;
  if(n==="SBHomeGrabberView"||n==="SBFHomeAffordanceView"||n==="MTLumaDodgePillView"){
    try{v.setHidden_(false);}catch(e){}
    try{v.setAlpha_(1);}catch(e){}
    count++;
  }
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++)count+=show(subs[i],depth+1);
  return count;
}
function apply(){
  if(!enabled)return;
  var found=0,shown=0;
  var list=null;try{list=views("SBHomeGrabberView");}catch(e){}
  if(list)for(var i=0;i<list.length;i++){
    found++;
    try{list[i].setAutoHides_(false);}catch(e){}
    try{list[i].turnOffAutoHideWithDelay_(0);}catch(e){}
    shown+=show(list[i],0);
  }
  var now=Date.now();
  if(now-lastLog>5000){lastLog=now;log("GestureBar grabbers="+found+" shown="+shown);}
}
onSwitch(function(on){enabled=on;if(on)apply();});
// Block re-enabling auto-hide / hiding at the source, same runloop.
try{hook("SBHomeGrabberView","setAutoHides:",function(self,orig,v){
  orig(enabled?false:v);
});}catch(e){log("grabber autoHides hook: "+e);}
try{hook("SBHomeGrabberView","setHidden:",function(self,orig,v){
  orig(enabled?false:v);
});}catch(e){log("grabber hidden hook: "+e);}
try{hook("SBHomeGrabberView","didMoveToWindow",function(self,orig){
  orig();after(0.05,apply);
});}catch(e){}
after(0.1,apply);every(0.5,apply);
log("Gesture Bar Always On 1.0.0 loaded");
