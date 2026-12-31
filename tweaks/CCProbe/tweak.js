// CC Probe 1.0.6 - log only, changes nothing.
// Dumps immediately when a big CC container appears (didMoveToWindow,
// debounced) and every 3s while expanded. Clear BEGIN/END markers per
// dump. Only relevant nodes are printed (background not clear, alpha < 1,
// or class matching CC/MRU/slider/focus/material/backdrop) so the log
// stays short: class, frame, alpha, bg, cornerRadius, superview chain.
// Enable, expand one module at a time, send the jinsb log, disable after.
function cname(v){try{return String(v.class()||"?");}catch(e){return "?";}}
function bg(v){try{var b=v.backgroundColor();return b?String(b):"nil";}catch(e){return "?";}}
function corner(v){try{return v.layer().cornerRadius();}catch(e){return "?";}}
function size(v){try{var p=String(v.frame()).split(",");return [parseFloat(p[2]),parseFloat(p[3])];}catch(e){return [0,0];}}
function area(v){var s=size(v);return s[0]*s[1];}
function relevant(v){
  try{
    var c=cname(v);
    if(/CC|MRU|Slider|Focus|Material|Backdrop|Platter/i.test(c))return true;
    if(Number(v.alpha())<0.99)return true;
    var b=bg(v);
    if(b!=="nil"&&b!=="?"&&!/clear/i.test(b))return true;
  }catch(e){}
  return false;
}
var printed=0;
function dump(v,d,ind){
  if(!v||d<0||printed>120)return;
  try{
    var s=v.subviews()||[];
    if(relevant(v)){
      printed++;
      log(ind+cname(v)+" f="+v.frame()+" a="+v.alpha()+
          " hid="+v.isHidden()+" bg="+bg(v)+" r="+corner(v)+" subs="+s.length);
    }
    for(var i=0;i<s.length;i++)dump(s[i],d-1,ind+"  ");
  }catch(e){log(ind+"err "+e);}
}
function sorted(cls){
  var list=[];try{list=views(cls)||[];}catch(e){}
  list.sort(function(a,b){return area(b)-area(a);});
  return list;
}
function chain(v,label){
  var cur=v,d=0;
  while(cur&&d<8){
    try{log(label+" up"+d+" "+cname(cur)+" f="+cur.frame()+" a="+cur.alpha()+
            " bg="+bg(cur)+" r="+corner(cur));}catch(e){break;}
    try{cur=cur.superview();}catch(e){break;}
    d++;
  }
}
var dumpNo=0;
function probeAll(reason){
  // Only dump when something expanded is on screen, keep log short.
  var cont=sorted("CCUIContentModuleContentContainerView");
  var big=[];
  for(var i=0;i<cont.length;i++)if(size(cont[i])[0]>250)big.push(cont[i]);
  var slider=sorted("CCUIContinuousSliderView");
  var bigSlider=slider.length&&size(slider[0])[1]>200?slider[0]:null;
  var music=sorted("MRUControlCenterView");
  var bigMusic=music.length&&size(music[0])[0]>250?music[0]:null;
  if(!big.length&&!bigSlider&&!bigMusic)return false;
  dumpNo++;printed=0;
  log("CCProbe ===== BEGIN #"+dumpNo+" ("+reason+") =====");
  for(var j=0;j<big.length&&j<2;j++){chain(big[j],"EXP"+j);dump(big[j],8,"EXP"+j+" ");}
  if(bigMusic){chain(bigMusic,"MUSIC");dump(bigMusic,8,"MUSIC ");}
  if(bigSlider){chain(bigSlider,"SLIDER");dump(bigSlider,8,"SLIDER ");}
  // Focus candidates: count only, zero is evidence too.
  var f1=sorted("CCUIFocusModuleView").length;
  var f2=sorted("FocusModuleView").length;
  log("CCProbe focusCounts CCUIFocusModuleView="+f1+" FocusModuleView="+f2);
  log("CCProbe ===== END #"+dumpNo+" printed="+printed+" =====");
  return true;
}
var pending=false;
function scheduleDump(){
  if(pending)return;
  pending=true;
  after(0.3,function(){pending=false;probeAll("expand");});
}
var HOOK_CLASSES=[
  "CCUIContentModuleContentContainerView",
  "CCUIContinuousSliderView",
  "MRUControlCenterView",
  "MRUNowPlayingView"
];
for(var h=0;h<HOOK_CLASSES.length;h++){
  (function(name){
    try{
      hook(name,"didMoveToWindow",function(self,orig){
        orig();
        try{if(size(self)[0]>250||size(self)[1]>200)scheduleDump();}catch(e){}
      });
    }catch(e){log("CCProbe hook skip "+name+" "+e);}
  })(HOOK_CLASSES[h]);
}
every(3,function(){probeAll("timer3s");});
after(0.5,function(){probeAll("start");});
log("CC Probe 1.0.6 loaded; expand connectivity/music/slider/Focus one at a time, dump is immediate, send log, disable after.");
