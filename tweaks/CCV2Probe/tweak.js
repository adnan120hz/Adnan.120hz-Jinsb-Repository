// CC V2 Probe 1.0.0 - log only, changes nothing. Original code.
// Purpose: decide Control Center V2.0 mechanism from device evidence,
// not guessing. Every 2s census CC roots: material/glass classes,
// MTMaterialView presence + recipe, overlay view, tile/slider classes,
// corner radii. Hooks only log (orig always called): presentation
// state, tile _configureGlass. Selector presence checked on classes.
// Enable, open CC, wait 3s, drag brightness, close CC, send log.
function cname(v){try{return String(v.class()||"?");}catch(e){return "?";}}
function corner(v){try{return v.layer().cornerRadius();}catch(e){return "?";}}
function recipe(v){
  try{if(v.respondsToSelector_("recipe"))return v.recipe();}catch(e){}
  return "-";
}
function effectInfo(v){
  try{
    if(v.respondsToSelector_("effect")){
      var e=v.effect();
      return e?String(e.class()):"nil";
    }
  }catch(e){}
  return "-";
}
function describe(v){
  return cname(v)+" f="+v.frame()+" a="+v.alpha()+
    " hid="+v.isHidden()+" r="+corner(v)+
    " recipe="+recipe(v)+" effect="+effectInfo(v);
}
var ROOTS=[
  "CCUIOverlayBackgroundView","CCUIControlCenterMaterialView",
  "CCUIContentModuleContentContainerView",
  "CCUIContentModuleContainerView","CCUIContinuousSliderView",
  "_CCUIBaseSliderContentView","CCUIRoundButton",
  "CCUILabeledRoundButton","CCUIControlTemplateView",
  "MediaControls.MediaControlsModuleSessionView","MRUNowPlayingView",
  "MTMaterialView","UIVisualEffectView"
];
var INTEREST=/Material|Glass|Backdrop|Blur/i;
var lastSig="";
function scan(){
  var census={},interesting=[],roots=0,nodes=0,seen=[];
  function walk(v,d){
    if(!v||d<0)return;
    for(var i=0;i<seen.length;i++)if(seen[i]===v)return;
    seen.push(v);nodes++;
    var n=cname(v);
    census[n]=(census[n]||0)+1;
    if(INTEREST.test(n)&&interesting.length<60)
      interesting.push(describe(v));
    var s=[];try{s=v.subviews()||[];}catch(e){}
    for(var j=0;j<s.length;j++)walk(s[j],d-1);
  }
  for(var c=0;c<ROOTS.length;c++){
    var list=[];try{list=views(ROOTS[c])||[];}catch(e){}
    if(list.length)log("CCV2Probe root "+ROOTS[c]+" count="+list.length);
    for(var i=0;i<list.length;i++){roots++;walk(list[i],14);}
  }
  if(!roots){if(lastSig!==""){log("CCV2Probe CC gone");lastSig="";}return;}
  var keys=[];for(var k in census)keys.push(k);
  keys.sort();
  var sig=roots+"|"+nodes+"|"+interesting.join(";;");
  if(sig===lastSig)return;
  lastSig=sig;
  log("CCV2Probe ===== BEGIN roots="+roots+" nodes="+nodes+" =====");
  for(var a=0;a<keys.length;a++)
    if(INTEREST.test(keys[a])||/^CCUI|^_CCUI|^MRU|MediaControls/.test(keys[a]))
      log("CCV2Probe census "+keys[a]+" x"+census[keys[a]]);
  for(var b=0;b<interesting.length;b++)
    log("CCV2Probe mat "+interesting[b]);
  log("CCV2Probe ===== END =====");
}
function checkSelectors(){
  var checks=[
    ["CCUIContentModuleContentContainerView","_configureGlass"],
    ["CCUIContentModuleContentContainerView","layoutSubviews"],
    ["CCUIMainViewController","setPresentationState:"],
    ["CCUIControlCenterMaterialView","_moduleBackgroundMaterialView"],
    ["UIView","ccui_applyGlass"],
    ["UIView","ccui_applyClearGlass"],
    ["UIView","ccui_applyGalleryGlass"],
    ["UIView","ccui_applySubduedGlass"],
    ["MTMaterialView","recipe"],
    ["MTMaterialView","setRecipe:"]
  ];
  for(var i=0;i<checks.length;i++){
    var ok="?";
    try{
      var c=cls(checks[i][0]);
      ok=c?String(c.instancesRespondToSelector_(checks[i][1])):"no-class";
    }catch(e){ok="err "+e;}
    log("CCV2Probe selector "+checks[i][0]+" "+checks[i][1]+" = "+ok);
  }
  try{
    var m=cls("CCUIControlCenterMaterialView");
    var f=m?m._moduleBackgroundMaterialView():null;
    log("CCV2Probe factory _moduleBackgroundMaterialView = "+
      (f?describe(f):"nil"));
  }catch(e){log("CCV2Probe factory err "+e);}
}
try{
  hook("CCUIMainViewController","setPresentationState:",
    function(self,orig,state){
      orig(state);
      log("CCV2Probe presentationState="+state);
      after(0.3,scan);
    });
}catch(e){log("CCV2Probe hook skip presentation "+e);}
try{
  hook("CCUIContentModuleContentContainerView","_configureGlass",
    function(self,orig){
      orig();
      log("CCV2Probe _configureGlass "+describe(self));
    });
}catch(e){log("CCV2Probe hook skip _configureGlass "+e);}
every(2,scan);
after(0.5,function(){checkSelectors();scan();});
log("CC V2 Probe 1.0.0 loaded; open CC, wait 3s, drag brightness, close, send log, disable after.");
