// Dynamic Island Probe 1.0.0 - log only, changes nothing.
var seen={};
var CANDIDATES=["SBSystemApertureView","SBSystemApertureContainerView",
  "SBDynamicIslandView","SBSystemApertureElementView","_SBSystemApertureView",
  "SBSAContainerView","SBSystemApertureWindow","SBRootFolderView"];
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function get(v,sel){try{return v[sel]();}catch(e){return "?";}}
function dump(v,depth,lines){
  if(!v||depth>7||lines.length>260)return;
  lines.push(new Array(depth+1).join("  ")+cname(v)+" f="+v.frame()+
    " a="+get(v,"alpha")+" hidden="+get(v,"isHidden")+" bg="+get(v,"backgroundColor"));
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++)dump(subs[i],depth+1,lines);
}
function scan(){
  for(var k=0;k<CANDIDATES.length;k++){
    var list=null;try{list=views(CANDIDATES[k]);}catch(e){}
    var count=list?list.length:0;
    log("ISLANDPROBE "+CANDIDATES[k]+" count="+count);
    if(list)for(var i=0;i<list.length&&i<2;i++){
      var key=CANDIDATES[k]+"|"+String(list[i].frame())+"|"+get(list[i],"alpha")+"|"+get(list[i],"isHidden");
      if(seen[key])continue;
      seen[key]=1;
      var lines=[];dump(list[i],0,lines);
      log("===== BEGIN ISLAND PROBE "+CANDIDATES[k]+" =====");
      for(var j=0;j<lines.length;j++)log(lines[j]);
      log("===== END ISLAND PROBE "+CANDIDATES[k]+" =====");
    }
  }
}
after(0.5,scan);every(3,scan);
log("Dynamic Island Probe 1.0.0 loaded; wait 3s idle, send log, disable after.");
