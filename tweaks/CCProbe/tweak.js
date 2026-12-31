// CC Probe 1.0.7 - log only, changes nothing.
// Slider focus: while Control Center is open, dump the COMPLETE subtree of
// every CCUIContinuousSliderView every 2 seconds, BEGIN/END markers.
// Every node (no relevance filter): class, frame, bounds, transform,
// alpha, hidden, opaque, backgroundColor, layer backgroundColor,
// cornerRadius, clipsToBounds, masksToBounds, subview count.
// Purpose: see whether the white fill view's frame/transform actually
// moves when brightness/volume is dragged, or stays stuck full.
// Enable, open CC, drag brightness and volume up/down a few times,
// wait ~6 seconds, send the jinsb log, disable after.
function cname(v){try{return String(v.class()||"?");}catch(e){return "?";}}
function bg(v){try{var b=v.backgroundColor();return b?String(b):"nil";}catch(e){return "?";}}
function lbg(v){try{var b=v.layer().backgroundColor();return b?String(b):"nil";}catch(e){return "?";}}
function corner(v){try{return v.layer().cornerRadius();}catch(e){return "?";}}
function masks(v){try{return v.layer().masksToBounds();}catch(e){return "?";}}
function clips(v){try{return v.clipsToBounds();}catch(e){return "?";}}
function opaque(v){try{return v.isOpaque();}catch(e){return "?";}}
function bounds(v){try{return String(v.bounds());}catch(e){return "?";}}
function xform(v){try{return String(v.transform());}catch(e){return "?";}}
function size(v){try{var p=String(v.frame()).split(",");return [parseFloat(p[2]),parseFloat(p[3])];}catch(e){return [0,0];}}
function inWindow(v){
  // CC open check: slider attached to a window and sized like a real pill.
  try{var w=v.window();if(w)return size(v)[1]>50;}catch(e){}
  return size(v)[1]>100;
}
var printed=0;
function dump(v,d,ind){
  if(!v||d<0||printed>200)return;
  try{
    var s=v.subviews()||[];
    printed++;
    log(ind+cname(v)+" f="+v.frame()+" b="+bounds(v)+" t="+xform(v)+
        " a="+v.alpha()+" hid="+v.isHidden()+" opq="+opaque(v)+
        " bg="+bg(v)+" lbg="+lbg(v)+" r="+corner(v)+
        " clip="+clips(v)+" mask="+masks(v)+" subs="+s.length);
    for(var i=0;i<s.length;i++)dump(s[i],d-1,ind+"  ");
  }catch(e){log(ind+"err "+e);}
}
function chain(v,label){
  var cur=v,d=0;
  while(cur&&d<6){
    try{log(label+" up"+d+" "+cname(cur)+" f="+cur.frame()+" t="+xform(cur)+
            " a="+cur.alpha()+" bg="+bg(cur)+" r="+corner(cur)+
            " clip="+clips(cur)+" mask="+masks(cur));}catch(e){break;}
    try{cur=cur.superview();}catch(e){break;}
    d++;
  }
}
var dumpNo=0;
function probeAll(reason){
  var slider=[];
  try{slider=views("CCUIContinuousSliderView")||[];}catch(e){}
  var live=[];
  for(var i=0;i<slider.length;i++)if(inWindow(slider[i]))live.push(slider[i]);
  if(!live.length)return false;
  dumpNo++;printed=0;
  log("CCProbe ===== BEGIN #"+dumpNo+" ("+reason+") sliders="+live.length+" =====");
  for(var j=0;j<live.length&&j<4;j++){
    chain(live[j],"SLIDER"+j);
    dump(live[j],12,"SLIDER"+j+" ");
  }
  log("CCProbe ===== END #"+dumpNo+" printed="+printed+" =====");
  return true;
}
every(2,function(){probeAll("timer2s");});
after(0.5,function(){probeAll("start");});
log("CC Probe 1.0.7 loaded; open CC, drag brightness/volume up and down, wait 6s, send log, disable after.");
