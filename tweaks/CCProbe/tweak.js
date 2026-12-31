// CC Probe 1.0.9 - log only, changes nothing.
// Slider + Focus expand first-frame focus (Blur 1.3.2 stable, stages left):
// brightness expand opens white pill, then dark top square corners, and
// Dark Mode/Night Shift/True Tone circles white with no glyph; volume
// expand opens white pill then grey top; Focus list is dark good except
// the New Focus circle is plain white. Focus class name is unknown
// (CCUIFocusModuleView/FocusModuleView counted 0 in older logs), so
// capture from the expanded sheet itself: hook didMoveToWindow on the
// CC containers + slider, trigger only on expanded size (sheet >250pt
// wide, slider >90pt wide; main tiles 151/68 ignored), dump the whole
// expanded subtree immediately (FIRST, 0ms inside hook), then 300ms
// and 1200ms. Label text is logged so brightness/volume/Focus/New
// Focus subtrees can be told apart in the log.
// Markers: ===== BEGIN FIRST/300ms/1200ms ===== ... ===== END ... =====
// Every node: class, frame, alpha, hidden, opaque, backgroundColor,
// layer backgroundColor, cornerRadius, clipsToBounds, masksToBounds, text.
// Enable probe, expand brightness, volume, Focus one at a time
// (wait 2s each), send jinsb log, disable after.
function cname(v){try{return String(v.class()||"?");}catch(e){return "?";}}
function bg(v){try{var b=v.backgroundColor();return b?String(b):"nil";}catch(e){return "?";}}
function lbg(v){try{var b=v.layer().backgroundColor();return b?String(b):"nil";}catch(e){return "?";}}
function corner(v){try{return v.layer().cornerRadius();}catch(e){return "?";}}
function masks(v){try{return v.layer().masksToBounds();}catch(e){return "?";}}
function clips(v){try{return v.clipsToBounds();}catch(e){return "?";}}
function opaque(v){try{return v.isOpaque();}catch(e){return "?";}}
function txt(v){
  try{
    var t=v.text();
    if(t===null||t===undefined)return "";
    t=String(t);
    return t.length?" text=\""+t.substring(0,40)+"\"":"";
  }catch(e){return "";}
}
function size(v){try{var p=String(v.frame()).split(",");return [parseFloat(p[2]),parseFloat(p[3])];}catch(e){return [0,0];}}
function hasWindow(v){try{return !!v.window();}catch(e){return false;}}
var printed=0;
function dump(v,d,ind){
  if(!v||d<0||printed>400)return;
  try{
    var s=v.subviews()||[];
    printed++;
    log(ind+cname(v)+" f="+v.frame()+
        " a="+v.alpha()+" hid="+v.isHidden()+" opq="+opaque(v)+
        " bg="+bg(v)+" lbg="+lbg(v)+" r="+corner(v)+
        " clip="+clips(v)+" mask="+masks(v)+" subs="+s.length+txt(v));
    for(var i=0;i<s.length;i++)dump(s[i],d-1,ind+"  ");
  }catch(e){log(ind+"err "+e);}
}
function chain(v,label){
  var cur=v,d=0;
  while(cur&&d<8){
    try{log(label+" up"+d+" "+cname(cur)+" f="+cur.frame()+
            " a="+cur.alpha()+" hid="+cur.isHidden()+" opq="+opaque(cur)+
            " bg="+bg(cur)+" lbg="+lbg(cur)+" r="+corner(cur)+
            " clip="+clips(cur)+" mask="+masks(cur)+txt(cur));}catch(e){break;}
    try{cur=cur.superview();}catch(e){break;}
    d++;
  }
}
function expandedRoots(){
  var out=[],seen=[];
  var classes=["CCUIContentModuleContentContainerView",
               "CCUIContentModuleContainerView",
               "CCUIContinuousSliderView"];
  for(var c=0;c<classes.length;c++){
    var list=[];
    try{list=views(classes[c])||[];}catch(e){}
    for(var i=0;i<list.length;i++){
      var s=size(list[i]);
      var big=(classes[c]==="CCUIContinuousSliderView")?(s[0]>90):(s[0]>250);
      if(!big||!hasWindow(list[i]))continue;
      var dup=false;
      for(var j=0;j<seen.length;j++)if(seen[j]===list[i])dup=true;
      if(!dup){seen.push(list[i]);out.push(list[i]);}
    }
  }
  return out;
}
var captureNo=0;
function dumpStage(stage,root){
  printed=0;
  log("CCProbe ===== BEGIN "+stage+" #"+captureNo+" =====");
  var roots=expandedRoots();
  if(root){
    var found=false;
    for(var i=0;i<roots.length;i++)if(roots[i]===root)found=true;
    if(!found)roots.unshift(root);
  }
  if(!roots.length)log("CCProbe no expanded slider/Focus sheet found");
  for(var r=0;r<roots.length;r++){
    chain(roots[r],"ROOT"+r);
    dump(roots[r],14,"ROOT"+r+" ");
  }
  log("CCProbe ===== END "+stage+" #"+captureNo+" printed="+printed+" =====");
}
var capturing=false;
function startCapture(root,via){
  if(capturing)return;
  capturing=true;
  captureNo++;
  log("CCProbe expand capture #"+captureNo+" via "+via+" root="+cname(root)+" f="+root.frame());
  dumpStage("FIRST",root);
  after(0.3,function(){dumpStage("300ms",root);});
  after(1.2,function(){
    dumpStage("1200ms",root);
    capturing=false;
  });
}
var HOOK_CLASSES=[
  "CCUIContinuousSliderView",
  "CCUIContentModuleContentContainerView",
  "CCUIContentModuleContainerView"
];
for(var h=0;h<HOOK_CLASSES.length;h++){
  (function(name){
    try{
      hook(name,"didMoveToWindow",function(self,orig){
        orig();
        try{
          if(!hasWindow(self))return;
          var s=size(self);
          // Expanded only: sheet ~317 wide, expanded slider pill >90
          // wide. Main CC tile 151 / slider 68 ignored.
          if(name==="CCUIContinuousSliderView"){if(s[0]<=90)return;}
          else if(s[0]<=250)return;
          startCapture(self,name);
        }catch(e){log("CCProbe hook err "+name+" "+e);}
      });
    }catch(e){log("CCProbe hook skip "+name+" "+e);}
  })(HOOK_CLASSES[h]);
}
log("CC Probe 1.0.9 loaded; expand brightness, volume, Focus one at a time, wait 2s each, send log, disable after.");
