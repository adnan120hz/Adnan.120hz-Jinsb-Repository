// CC Probe 1.1.0 - log only, changes nothing.
// Circles capture: previous probe triggered on any 317-wide container
// and captured VideoEffects/AudioSettings instead of the expanded
// Focus/brightness sheets, so the white circles (New Focus, Dark Mode,
// Night Shift, True Tone) were never in a log. This probe does not
// guess a container class: every 2 seconds it walks every CC root and
// searches label text / accessibility labels for those four exact
// names. For each hit it dumps the label, its ancestor chain (10
// levels), the parent subtree (where the circle sibling lives), and
// the sibling subtrees of every ancestor up to 5 levels - class,
// frame, alpha, hidden, opaque, backgroundColor, layer
// backgroundColor, cornerRadius, clips/masks, text.
// Enable probe, expand Focus, then brightness, wait 2s each, send
// jinsb log, disable after. Blur is not touched by this probe.
function cname(v){try{return String(v.class()||"?");}catch(e){return "?";}}
function bg(v){try{var b=v.backgroundColor();return b?String(b):"nil";}catch(e){return "?";}}
function lbg(v){try{var b=v.layer().backgroundColor();return b?String(b):"nil";}catch(e){return "?";}}
function corner(v){try{return v.layer().cornerRadius();}catch(e){return "?";}}
function masks(v){try{return v.layer().masksToBounds();}catch(e){return "?";}}
function clips(v){try{return v.clipsToBounds();}catch(e){return "?";}}
function opaque(v){try{return v.isOpaque();}catch(e){return "?";}}
function rawText(v){
  var out=[];
  try{var t=v.text();if(t!==null&&t!==undefined&&String(t).length)out.push(String(t));}catch(e){}
  try{var a=v.accessibilityLabel();if(a!==null&&a!==undefined&&String(a).length)out.push(String(a));}catch(e){}
  return out;
}
function txt(v){
  var t=rawText(v);
  return t.length?" text=\""+t.join(" | ").substring(0,60)+"\"":"";
}
function describe(v){
  var s=[];
  try{s=v.subviews()||[];}catch(e){}
  return cname(v)+" f="+v.frame()+
    " a="+v.alpha()+" hid="+v.isHidden()+" opq="+opaque(v)+
    " bg="+bg(v)+" lbg="+lbg(v)+" r="+corner(v)+
    " clip="+clips(v)+" mask="+masks(v)+" subs="+s.length+txt(v);
}
var printed=0;
function dump(v,d,ind){
  if(!v||d<0||printed>700)return;
  try{
    printed++;
    log(ind+describe(v));
    var s=v.subviews()||[];
    for(var i=0;i<s.length;i++)dump(s[i],d-1,ind+"  ");
  }catch(e){log(ind+"err "+e);}
}
var TARGETS=["new focus","dark mode","night shift","true tone"];
function targetOf(v){
  var texts=rawText(v);
  for(var i=0;i<texts.length;i++){
    var t=texts[i].toLowerCase();
    for(var j=0;j<TARGETS.length;j++)
      if(t===TARGETS[j]||t.indexOf(TARGETS[j])>=0)return TARGETS[j];
  }
  return null;
}
var ROOT_CLASSES=[
  "CCUIContentModuleContentContainerView",
  "CCUIContentModuleContainerView",
  "CCUIButtonModuleView",
  "CCUIContinuousSliderView",
  "CCUIRoundButton",
  "CCUIControlTemplateView",
  "CCUITouchPassThroughView",
  "CCUIPodLayoutView",
  "MediaControls.MediaControlsModuleSessionView",
  "MRUNowPlayingView"
];
function findLabels(){
  var hits=[],seen=[];
  function walk(v,d){
    if(!v||d<0)return;
    for(var i=0;i<seen.length;i++)if(seen[i]===v)return;
    seen.push(v);
    var t=null;
    try{t=targetOf(v);}catch(e){}
    if(t)hits.push({target:t,view:v});
    var s=[];
    try{s=v.subviews()||[];}catch(e){}
    for(var j=0;j<s.length;j++)walk(s[j],d-1);
  }
  var roots=0;
  for(var c=0;c<ROOT_CLASSES.length;c++){
    var list=[];
    try{list=views(ROOT_CLASSES[c])||[];}catch(e){}
    for(var i=0;i<list.length;i++){roots++;walk(list[i],16);}
  }
  return {hits:hits,roots:roots,nodes:seen.length};
}
function dumpHit(hit,idx){
  var label=hit.view;
  log("CCProbe TARGET "+idx+" \""+hit.target+"\" "+describe(label));
  // Ancestor chain, collecting the path for sibling dumps.
  var path=[label],cur=label;
  for(var d=0;d<10;d++){
    try{cur=cur.superview();}catch(e){cur=null;}
    if(!cur)break;
    path.push(cur);
    try{log("CCProbe TARGET "+idx+" up"+(d+1)+" "+describe(cur));}catch(e){break;}
  }
  // Parent subtree: the circle is normally a sibling of the label
  // inside this row/column container.
  if(path.length>1){
    log("CCProbe TARGET "+idx+" parent-subtree:");
    dump(path[1],10,"CCProbe T"+idx+" P ");
  }
  // Sibling subtrees of each ancestor (other children of the
  // grandparent etc.), in case the circle sits one level higher.
  for(var lvl=1;lvl<path.length&&lvl<=5;lvl++){
    var parent=path[lvl],child=path[lvl-1],kids=[];
    try{kids=parent.subviews()||[];}catch(e){}
    for(var k=0;k<kids.length;k++){
      if(kids[k]===child)continue;
      log("CCProbe TARGET "+idx+" sibling-of-up"+(lvl-1)+"["+k+"]:");
      dump(kids[k],6,"CCProbe T"+idx+" S"+lvl+" ");
    }
  }
}
var scanNo=0,lastSignature="";
function scan(){
  scanNo++;
  var found;
  try{found=findLabels();}
  catch(e){log("CCProbe scan err "+e);return;}
  if(!found.hits.length){
    if(lastSignature!==""){
      log("CCProbe circles gone (roots="+found.roots+" nodes="+found.nodes+")");
      lastSignature="";
    }
    return;
  }
  // Signature from target + label/parent class+frame+bg: re-dump when
  // the sheet appears or its colours change, not every 2s unchanged.
  var sig="";
  for(var i=0;i<found.hits.length;i++){
    var v=found.hits[i].view,p=null;
    try{p=v.superview();}catch(e){}
    sig+=found.hits[i].target+"|"+cname(v)+"|"+v.frame()+"|"+bg(v)+
         "|"+(p?cname(p)+"|"+p.frame()+"|"+bg(p):"")+";;";
  }
  if(sig===lastSignature)return;
  lastSignature=sig;
  printed=0;
  log("CCProbe ===== BEGIN CIRCLES #"+scanNo+" hits="+found.hits.length+
      " roots="+found.roots+" nodes="+found.nodes+" =====");
  for(var h=0;h<found.hits.length;h++)dumpHit(found.hits[h],h);
  log("CCProbe ===== END CIRCLES #"+scanNo+" printed="+printed+" =====");
}
every(2,scan);
after(0.5,scan);
log("CC Probe 1.1.0 loaded; expand Focus, then brightness, wait 2s each, send log, disable after.");
