// CC Probe 1.0.3 - log only. Dumps expanded/music/slider hierarchy with
// alpha, hidden, frame, backgroundColor, cornerRadius, clips, subview count.
// Enable, expand connectivity + music, wait 6s, send jinsb log. Then disable.
function cname(v){try{return String(v.class()||"?");}catch(e){return "?";}}
function bg(v){try{var b=v.backgroundColor();return b?String(b):"nil";}catch(e){return "?";}}
function corner(v){try{return v.layer().cornerRadius();}catch(e){return "?";}}
function clips(v){try{return v.clipsToBounds();}catch(e){return "?";}}
function area(v){try{var p=String(v.frame()).split(",");return parseFloat(p[2])*parseFloat(p[3]);}catch(e){return 0;}}
var nodes=0;
function dump(v,d,ind){
  if(!v||d<0||nodes>240)return;
  nodes++;
  try{
    var s=v.subviews()||[];
    log(ind+cname(v)+" a="+v.alpha()+" hid="+v.isHidden()+" f="+v.frame()+
        " bg="+bg(v)+" r="+corner(v)+" clip="+clips(v)+" subs="+s.length);
    for(var i=0;i<s.length;i++)dump(s[i],d-1,ind+"  ");
  }catch(e){log(ind+"err "+e);}
}
function largest(cls){
  var list=[];try{list=views(cls)||[];}catch(e){}
  log("CCProbe "+cls+" x"+list.length);
  var best=null,ba=-1;
  for(var i=0;i<list.length;i++){var a=area(list[i]);if(a>ba){ba=a;best=list[i];}}
  return best;
}
every(6,function(){
  nodes=0;
  var c=largest("CCUIContentModuleContentContainerView");
  if(c)dump(c,8,"C ");
  var m=largest("MRUControlCenterView");
  if(m)dump(m,8,"M ");
  var s=largest("CCUIContinuousSliderView");
  if(s)dump(s,8,"S ");
  log("CCProbe done nodes="+nodes);
});
log("CC Probe 1.0.3 loaded; expand connectivity/music, wait 6s, send log.");
