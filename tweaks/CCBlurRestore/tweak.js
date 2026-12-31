// CC Blur Restore 1.0.3 by Adnan (adnan120hz) - GPL-3.0, original code.
// 1.0.2 device-proven: connectivity/toggles/Focus dark. Remaining (screenshot):
// music module white, slider fill white, dark SQUARE behind round tiles.
// Square = container bg painted dark. Fix: containers clear, only the
// rounded state backgrounds keep colour at reduced alpha.
var enabled=true,saved=[],lastLog=0,found=0,faded=0;
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function col(w,a){try{return cls("UIColor").colorWithWhite_alpha_(w,a);}catch(e){return null;}}
function clearCol(){try{return cls("UIColor").clearColor();}catch(e){return col(0,0);}}
function size(v){try{var p=String(v.frame()).split(",");if(p.length===4)return[parseFloat(p[2]),parseFloat(p[3])];}catch(e){}return[0,0];}
function entry(v){for(var i=0;i<saved.length;i++)if(saved[i].v===v)return saved[i];return null;}
function remember(v){if(entry(v))return;var a=1;try{a=Number(v.alpha());}catch(e){}saved.push({v:v,a:a});}
function fade(v,op){var a=1;try{a=Number(v.alpha());}catch(e){}
 if(a>0.99){remember(v);try{v.setAlpha_(op);faded++;}catch(e){}}
 else if(a>0&&entry(v)){try{v.setAlpha_(op);}catch(e){}}}
function setBg(v,bg){if(!bg)return;try{v.setBackgroundColor_(bg);faded++;}catch(e){}}
var CLEAR={"CCUIContentModuleContentContainerView":1,"CCUIContentModuleContainerView":1,
"CCUITouchPassThroughView":1,"CCUIPodLayoutView":1,"CCUIControlTemplateView":1,
"CCUIButtonModuleView":1,"CCUIContinuousSliderView":1,"_CCUIBaseSliderContentView":1};
function isMaterial(n){var s=n.toLowerCase();
 return s.indexOf("material")>=0||s.indexOf("backdrop")>=0||s.indexOf("platter")>=0||
 s.indexOf("solarium")>=0||s.indexOf("visualeffect")>=0;}
function walk(v,d,parent,psize,op,rootKind){
 if(!v||d>10)return;
 var n=cname(v);
 if(n==="UIImageView"||n==="UILabel"||n==="CCUICAPackageView")return;
 var sz=size(v);
 var full=psize[0]>0&&Math.abs(sz[0]-psize[0])<2&&Math.abs(sz[1]-psize[1])<2;
 if(CLEAR[n]){found++;setBg(v,clearCol());}
 else if(isMaterial(n)){found++;setBg(v,col(0.08,op));fade(v,Math.max(op,0.42));}
 else if(n==="UIView"&&full){
   found++;
   if(parent==="CCUIRoundButton"||rootKind==="music")fade(v,op);
   else setBg(v,clearCol());
 } else if(n==="UIView"&&parent==="_CCUIBaseSliderContentView"&&
   psize[0]>0&&Math.abs(sz[0]-psize[0])<2&&sz[1]<psize[1]-2&&sz[1]>4){
   // Slider fill (white lower part): translucent white, glyph untouched.
   found++;fade(v,0.72);
 } else if(rootKind==="music"&&d>0&&sz[0]>100&&sz[1]>100){
   // Music module background layer, whatever its class: dark translucent.
   found++;setBg(v,col(0.08,op));
 }
 var s=[];try{s=v.subviews()||[];}catch(e){}
 for(var i=0;i<s.length;i++)walk(s[i],d+1,n,sz,op,rootKind);
}
function apply(){
 if(!enabled)return;found=0;faded=0;
 var pct=Number(pref("materialAlpha"));if(isNaN(pct))pct=42;
 pct=Math.max(0,Math.min(95,pct));var op=pct/100;
 var groups=[
  ["CCUIContentModuleContentContainerView","cc"],
  ["CCUIContentModuleContainerView","cc"],
  ["CCUIButtonModuleView","cc"],["CCUIRoundButton","cc"],
  ["CCUIContinuousSliderView","slider"],
  ["MRUControlCenterView","music"],["MRUNowPlayingView","music"],
  ["MRUArtworkView","music"],["CCUIMediaControlsView","music"]];
 var roots=0,musicRoots=0;
 for(var c=0;c<groups.length;c++){
  var list=[];try{list=views(groups[c][0])||[];}catch(e){}
  roots+=list.length;if(groups[c][1]==="music")musicRoots+=list.length;
  for(var i=0;i<list.length;i++)walk(list[i],0,"",[0,0],op,groups[c][1]);
 }
 var now=Date.now();
 if(now-lastLog>5000){lastLog=now;
  log("CCBlur roots="+roots+" musicRoots="+musicRoots+" found="+found+
      " faded="+faded+" opacity="+pct);}
}
function restore(){for(var i=0;i<saved.length;i++){try{saved[i].v.setAlpha_(saved[i].a);}catch(e){}}saved=[];}
after(0.5,apply);every(1,apply);onPrefs(apply);
onSwitch(function(on){enabled=!!on;if(on)apply();else restore();
 log("CC Blur Restore "+(on?"on":"off"));});
log("CC Blur Restore 1.0.3 loaded",device.model,"iOS",device.system);
