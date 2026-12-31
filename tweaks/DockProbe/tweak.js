// Dock Probe 1.0.1 - log only, changes nothing.
var lastSig="";
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function dump(v,depth,lines){
  if(!v||depth>8||lines.length>300)return;
  var bg="";try{bg=String(v.backgroundColor()||"");}catch(e){}
  var a="?";try{a=v.alpha();}catch(e){}
  var r="?";try{r=v.layer().cornerRadius();}catch(e){}
  lines.push(new Array(depth+1).join("  ")+cname(v)+" f="+v.frame()+" a="+a+" r="+r+" bg="+bg);
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++)dump(subs[i],depth+1,lines);
}
function scan(){
  var names=["SBDockView","SBDockIconListView","SBIconListView","SBRootFolderView","SBSearchPillView","SBHSearchPillView","SBSpotlightPillView","SBSearchView","SBHSearchView","SBSpotlightView","SBHomeScreenSearchView"];
  var lines=[];
  for(var k=0;k<names.length;k++){
    var list=null;try{list=views(names[k]);}catch(e){}
    lines.push(names[k]+" count="+(list?list.length:0));
    if(list)for(var i=0;i<list.length&&i<2;i++)dump(list[i],0,lines);
  }
  var sig=lines.join("|").length+":"+lines.slice(0,4).join("|");
  if(sig!==lastSig){lastSig=sig;
    log("===== BEGIN DOCK =====");
    for(var j=0;j<lines.length;j++)log(lines[j]);
    log("===== END DOCK printed="+lines.length+" =====");}
}
after(0.5,scan);every(3,scan);
log("Dock Probe 1.0.1 loaded; go Home, wait 3s, send log, disable after.");
