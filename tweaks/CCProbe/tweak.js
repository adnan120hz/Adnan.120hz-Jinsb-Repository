// CC Probe 1.0.2 - log only, deeper music/slider dump.
function cname(v){try{return String(v.class()||"?");}catch(e){return "?";}}
function dump(v,d,ind){if(!v||d<0)return;try{log(ind+cname(v)+" alpha="+v.alpha()+" hidden="+v.isHidden()+" frame="+v.frame());var s=v.subviews()||[];for(var i=0;i<s.length;i++)dump(s[i],d-1,ind+"  ");}catch(e){log(ind+"err "+e);}}
var ticks=0;
every(2,function(){ticks++;
 var classes=["MRUControlCenterView","MRUNowPlayingView","CCUIContinuousSliderView","CCUIContentModuleContentContainerView"];
 for(var c=0;c<classes.length;c++){var list=[];try{list=views(classes[c])||[];}catch(e){}
  log("CCProbe "+classes[c]+" x"+list.length);
  if(list.length&&ticks%3===1)dump(list[0],8,"");}
});
log("CC Probe 1.0.2 loaded; open Control Center.");
