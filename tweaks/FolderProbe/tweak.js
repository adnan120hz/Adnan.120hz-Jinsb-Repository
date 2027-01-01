// Folder Probe 1.0.0 - log only, changes nothing.
var seen={};
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function dump(v,depth,lines){
  if(!v||depth>6||lines.length>220)return;
  var bg="";try{bg=String(v.backgroundColor()||"");}catch(e){}
  var a="?";try{a=v.alpha();}catch(e){}
  var r="?";try{r=v.layer().cornerRadius();}catch(e){}
  lines.push(new Array(depth+1).join("  ")+cname(v)+" f="+v.frame()+" a="+a+" r="+r+" bg="+bg);
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++)dump(subs[i],depth+1,lines);
}
function scan(){
  var names=["SBFolderView","SBFolderBackgroundView","SBFolderIconView","SBRootFolderView"];
  for(var k=0;k<names.length;k++){
    var list=null;try{list=views(names[k]);}catch(e){}
    var count=list?list.length:0;
    var key=names[k]+"|"+count;
    if(list)for(var i=0;i<list.length&&i<2;i++){
      var sz="";try{sz=String(list[i].frame());}catch(e){}
      var dk=key+"|"+sz;
      if(seen[dk])continue;
      seen[dk]=1;
      var lines=[];dump(list[i],0,lines);
      log("===== BEGIN FOLDER PROBE "+names[k]+" count="+count+" =====");
      for(var j=0;j<lines.length;j++)log(lines[j]);
      log("===== END FOLDER PROBE "+names[k]+" =====");
    }
  }
}
after(0.5,scan);every(3,scan);
log("Folder Probe 1.0.0 loaded; open a folder, wait 3s, send log, disable after.");
