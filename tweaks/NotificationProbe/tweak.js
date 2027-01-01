// Notification Probe 1.0.0 - log only, changes nothing.
// Solarium off makes lock-screen notifications solid black with no
// blur (device screenshot 2027-01-01). This probe dumps the view
// subtree of notification platter classes so the exact background
// layer can be identified before any fix is written.
// Enable, lock the phone with a notification visible, wait 2s,
// unlock, send jinsb log, disable after.
function cname(v){try{return String(v.class()||"?");}catch(e){return "?";}}
function bg(v){try{var b=v.backgroundColor();return b?String(b):"nil";}catch(e){return "?";}}
function lbg(v){try{var b=v.layer().backgroundColor();return b?String(b):"nil";}catch(e){return "?";}}
function describe(v){
  var s=[];try{s=v.subviews()||[];}catch(e){}
  var t="";try{var x=v.text();if(x)t=' text="'+String(x).substring(0,40)+'"';}catch(e){}
  return cname(v)+" f="+v.frame()+" a="+v.alpha()+" hid="+v.isHidden()+
    " bg="+bg(v)+" lbg="+lbg(v)+" r="+v.layer().cornerRadius()+
    " clip="+v.clipsToBounds()+" subs="+s.length+t;
}
var printed=0;
function dump(v,d,ind){
  if(!v||d<0||printed>400)return;
  try{
    printed++;log(ind+describe(v));
    var s=v.subviews()||[];
    for(var i=0;i<s.length;i++)dump(s[i],d-1,ind+"  ");
  }catch(e){log(ind+"err "+e);}
}
var CLASSES=[
  "NCNotificationShortLookView",
  "NCNotificationLongLookView",
  "NCNotificationListCell",
  "PLPlatterView",
  "NCNotificationViewControllerView",
  "NCNotificationListView",
  "CSNotificationAdjunctListViewController",
  "NCNotificationStructuredListViewController"
];
var lastSig="";
function scan(){
  var found=[];
  for(var c=0;c<CLASSES.length;c++){
    var list=[];try{list=views(CLASSES[c])||[];}catch(e){}
    for(var i=0;i<list.length;i++)found.push({cls:CLASSES[c],view:list[i]});
  }
  if(!found.length){if(lastSig){log("NotifProbe gone");lastSig="";}return;}
  var sig="";
  for(var j=0;j<found.length;j++)sig+=found[j].cls+"|"+found[j].view.frame()+"|"+bg(found[j].view)+";;";
  if(sig===lastSig)return;
  lastSig=sig;printed=0;
  log("NotifProbe ===== BEGIN hits="+found.length+" =====");
  for(var k=0;k<found.length;k++){
    log("NotifProbe ROOT "+found[k].cls);
    dump(found[k].view,8,"NotifProbe ");
    var cur=found[k].view;
    for(var d=0;d<6;d++){
      try{cur=cur.superview();}catch(e){cur=null;}
      if(!cur)break;
      log("NotifProbe up"+(d+1)+" "+describe(cur));
    }
  }
  log("NotifProbe ===== END printed="+printed+" =====");
}
every(2,scan);
after(0.5,scan);
log("Notification Probe 1.0.0 loaded; lock phone with notification visible, wait 2s, send log, disable after.");
