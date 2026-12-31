// CC Probe 1.0.5 - log only, changes nothing.
// Dumps expanded connectivity / music / slider / Focus hierarchy:
// class, frame, alpha, hidden, opaque, backgroundColor, cornerRadius,
// clipsToBounds, masksToBounds, subview count, superview chain.
// Enable, expand one module at a time, wait 6s each, send jinsb log. Disable after.
function cname(v){try{return String(v.class()||"?");}catch(e){return "?";}}
function bg(v){try{var b=v.backgroundColor();return b?String(b):"nil";}catch(e){return "?";}}
function lbg(v){try{var b=v.layer().backgroundColor();return b?String(b):"nil";}catch(e){return "?";}}
function corner(v){try{return v.layer().cornerRadius();}catch(e){return "?";}}
function clips(v){try{return v.clipsToBounds();}catch(e){return "?";}}
function masks(v){try{return v.layer().masksToBounds();}catch(e){return "?";}}
function opaque(v){try{return v.isOpaque();}catch(e){return "?";}}
function size(v){try{var p=String(v.frame()).split(",");return [parseFloat(p[2]),parseFloat(p[3])];}catch(e){return [0,0];}}
function area(v){var s=size(v);return s[0]*s[1];}
var nodes=0;
function dump(v,d,ind){
  if(!v||d<0||nodes>300)return;
  nodes++;
  try{
    var s=v.subviews()||[];
    log(ind+cname(v)+" f="+v.frame()+" a="+v.alpha()+" hid="+v.isHidden()+
        " opq="+opaque(v)+" bg="+bg(v)+" lbg="+lbg(v)+
        " r="+corner(v)+" clip="+clips(v)+" mask="+masks(v)+" subs="+s.length);
    for(var i=0;i<s.length;i++)dump(s[i],d-1,ind+"  ");
  }catch(e){log(ind+"err "+e);}
}
function sorted(cls){
  var list=[];try{list=views(cls)||[];}catch(e){}
  list.sort(function(a,b){return area(b)-area(a);});
  var out=[];
  for(var i=0;i<list.length;i++)out.push(String(list[i].frame()));
  log("CCProbe "+cls+" x"+list.length+" "+out.join(" | "));
  return list;
}
function chain(v,label){
  var cur=v,d=0;
  while(cur&&d<10){
    try{log(label+" up"+d+" "+cname(cur)+" f="+cur.frame()+" a="+cur.alpha()+
            " bg="+bg(cur)+" r="+corner(cur)+" clip="+clips(cur));}catch(e){break;}
    try{cur=cur.superview();}catch(e){break;}
    d++;
  }
}
function probe(label,cls,depth){
  var list=sorted(cls);
  if(!list.length)return;
  chain(list[0],label);
  dump(list[0],depth,label+" ");
}
every(6,function(){
  nodes=0;
  log("CCProbe === dump start ===");
  // Expanded connectivity = widest content containers (>250pt wide).
  var cont=sorted("CCUIContentModuleContentContainerView");
  var shown=0;
  for(var i=0;i<cont.length&&shown<3;i++){
    if(size(cont[i])[0]>250){chain(cont[i],"EXP"+i);dump(cont[i],8,"EXP"+i+" ");shown++;}
  }
  if(!shown&&cont.length){chain(cont[0],"CONT");dump(cont[0],8,"CONT ");}
  probe("MUSIC","MRUControlCenterView",8);
  probe("MUSIC2","MRUNowPlayingView",8);
  probe("SLIDER","CCUIContinuousSliderView",8);
  // Focus: candidate class names, zero counts are evidence too.
  probe("FOCUS1","CCUIFocusModuleView",8);
  probe("FOCUS2","CCUIFocusViewController",4);
  probe("FOCUS3","FocusModuleView",8);
  sorted("CCUIRoundButton");
  sorted("CCUIButtonModuleView");
  log("CCProbe === done nodes="+nodes+" ===");
});
log("CC Probe 1.0.5 loaded; expand connectivity/music/slider/Focus one at a time, wait 6s each, send log.");
