// CC Blur Restore 1.0.1 by Adnan (adnan120hz) - GPL-3.0, original code.
// Fix vs 1.0.0: class detection uses v.class() (bridge), not String(v).
var enabled=true, saved=[], lastLog=0;
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function low(v){return cname(v).toLowerCase();}
function dark(a){try{return cls("UIColor").colorWithWhite_alpha_(0.08,a);}catch(e){return null;}}
function isMat(n){return n.indexOf("mtmaterial")>=0||n.indexOf("backdrop")>=0||n.indexOf("platter")>=0||n.indexOf("glass")>=0||n.indexOf("solarium")>=0||n.indexOf("visualeffect")>=0||n.indexOf("background")>=0||n.indexOf("fillview")>=0;}
function remember(v){for(var i=0;i<saved.length;i++)if(saved[i].v===v)return;var a=1;try{a=Number(v.alpha());}catch(e){}saved.push({v:v,a:a});}
var found=0,faded=0;
function walk(v,d,bg,alpha){
 if(!v||d>4)return; var n=low(v);
 if(n.indexOf("imageview")>=0||n.indexOf("uilabel")>=0)return;
 try{
  if(isMat(n)){found++;remember(v);if(bg)v.setBackgroundColor_(bg);v.setAlpha_(alpha);faded++;
   var ms=v.subviews()||[];for(var i=0;i<ms.length;i++){var mn=low(ms[i]);if(mn.indexOf("imageview")<0&&mn.indexOf("uilabel")<0&&mn.indexOf("glyph")<0){try{if(bg)ms[i].setBackgroundColor_(bg);}catch(e){}}}}
   return;}
  if(d===0&&bg)v.setBackgroundColor_(bg);
  var s=v.subviews()||[];for(var j=0;j<s.length;j++)walk(s[j],d+1,bg,alpha);
 }catch(e){}
}
function apply(){
 if(!enabled)return; found=0;faded=0;
 var op=Number(pref("materialAlpha")); if(isNaN(op))op=42; op=Math.max(0,Math.min(95,op));
 var bg=dark(op/100), roots=0;
 var classes=["CCUIContentModuleContentContainerView","CCUIContentModuleContainerView","CCUIButtonModuleView","CCUIRoundButton","CCUIContinuousSliderView","CCUIBaseSliderView","CCUISliderModuleBackgroundView","MRUControlCenterView"];
 for(var c=0;c<classes.length;c++){var list=[];try{list=views(classes[c])||[];}catch(e){}roots+=list.length;for(var i=0;i<list.length;i++)walk(list[i],0,bg,1);}
 var now=Date.now(); if(now-lastLog>5000){lastLog=now;log("CCBlur roots="+roots+" materialFound="+found+" faded="+faded+" alphaPref="+op);}
}
function restore(){for(var i=0;i<saved.length;i++){try{saved[i].v.setAlpha_(saved[i].a);}catch(e){}}saved=[];}
after(0.5,apply); every(1,apply); onPrefs(apply);
onSwitch(function(on){enabled=!!on; if(on)apply(); else restore(); log("CC Blur Restore "+(on?"on":"off"));});
log("CC Blur Restore 1.0.1 loaded",device.model,"iOS",device.system);
