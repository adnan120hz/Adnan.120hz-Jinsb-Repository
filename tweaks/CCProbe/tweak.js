// CC Probe 1.0.8 - log only, changes nothing.
// Music first-frame focus: expanded music opens white ~1s, then dark
// translucent (Blur 1.3.1 session bg hook did not catch it, so the
// white view is NOT the session background). Record the FIRST frame:
// hook didMoveToWindow on MediaControlsModuleSessionView + the CC
// containers, dump the music subtree immediately (0ms, inside the
// hook), then again at 300ms and 1200ms. Compare FIRST vs 1200ms to
// find which view is white first and dark later.
// Markers: ===== BEGIN FIRST/300ms/1200ms ===== ... ===== END ... =====
// Every node: class, frame, alpha, hidden, opaque, backgroundColor,
// layer backgroundColor, cornerRadius, clipsToBounds, masksToBounds.
// Enable probe, expand music once, wait 2s, send jinsb log, disable.
function cname(v){try{return String(v.class()||"?");}catch(e){return "?";}}
function bg(v){try{var b=v.backgroundColor();return b?String(b):"nil";}catch(e){return "?";}}
function lbg(v){try{var b=v.layer().backgroundColor();return b?String(b):"nil";}catch(e){return "?";}}
function corner(v){try{return v.layer().cornerRadius();}catch(e){return "?";}}
function masks(v){try{return v.layer().masksToBounds();}catch(e){return "?";}}
function clips(v){try{return v.clipsToBounds();}catch(e){return "?";}}
function opaque(v){try{return v.isOpaque();}catch(e){return "?";}}
function size(v){try{var p=String(v.frame()).split(",");return [parseFloat(p[2]),parseFloat(p[3])];}catch(e){return [0,0];}}
function hasWindow(v){try{return !!v.window();}catch(e){return false;}}
var printed=0;
function dump(v,d,ind){
  if(!v||d<0||printed>300)return;
  try{
    var s=v.subviews()||[];
    printed++;
    log(ind+cname(v)+" f="+v.frame()+
        " a="+v.alpha()+" hid="+v.isHidden()+" opq="+opaque(v)+
        " bg="+bg(v)+" lbg="+lbg(v)+" r="+corner(v)+
        " clip="+clips(v)+" mask="+masks(v)+" subs="+s.length);
    for(var i=0;i<s.length;i++)dump(s[i],d-1,ind+"  ");
  }catch(e){log(ind+"err "+e);}
}
function chain(v,label){
  var cur=v,d=0;
  while(cur&&d<8){
    try{log(label+" up"+d+" "+cname(cur)+" f="+cur.frame()+
            " a="+cur.alpha()+" hid="+cur.isHidden()+" opq="+opaque(cur)+
            " bg="+bg(cur)+" lbg="+lbg(cur)+" r="+corner(cur)+
            " clip="+clips(cur)+" mask="+masks(cur));}catch(e){break;}
    try{cur=cur.superview();}catch(e){break;}
    d++;
  }
}
function largestSession(){
  var list=[],best=null,bestArea=0;
  try{list=views("MediaControlsModuleSessionView")||[];}catch(e){}
  for(var i=0;i<list.length;i++){
    var s=size(list[i]),area=s[0]*s[1];
    if(area>bestArea){bestArea=area;best=list[i];}
  }
  return best;
}
var captureNo=0;
function dumpStage(stage,root){
  printed=0;
  var live=largestSession();
  log("CCProbe ===== BEGIN "+stage+" #"+captureNo+" =====");
  if(root){
    chain(root,"HOOKROOT");
    dump(root,12,"HOOKROOT ");
  }
  if(live&&live!==root){
    chain(live,"SESSION");
    dump(live,12,"SESSION ");
  }
  if(!root&&!live)log("CCProbe no music session view found");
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
  "MediaControlsModuleSessionView",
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
          // Expanded music only: session ~317x566, sheet ~317x649.
          // Main tile is ~151 wide, ignore it.
          if(s[0]<250)return;
          var session=largestSession();
          if(!session||size(session)[0]<250)return;
          startCapture(session,name);
        }catch(e){log("CCProbe hook err "+name+" "+e);}
      });
    }catch(e){log("CCProbe hook skip "+name+" "+e);}
  })(HOOK_CLASSES[h]);
}
log("CC Probe 1.0.8 loaded; expand music once, wait 2s, send log, disable after.");
