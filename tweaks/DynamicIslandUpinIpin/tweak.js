// Dynamic Island Upin Ipin 1.0.0 by Adnan (adnan120hz).
// Original code. Learned from LSNguyen's repo:
// root SBSystemApertureContainerView, hide the MagiciansCurtain black layer,
// insert a new host view inside the container, re-apply on layout.
// Here the host shows a Upin Ipin photo instead of liquid glass.
var enabled=true, hosts=[], lastLog=0, applied=0;
var TAG=1201215;
var PHOTO_B64=
  "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBAUEBAYFBQUGBgYHCQ4JCQgICRINDQoOFRIWFhUSFBQXGiEcFxgfGRQUHScdHyIj" +
  "JSUlFhwpLCgkKyEkJST/2wBDAQYGBgkICREJCREkGBQYJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQk" +
  "JCQkJCQkJCT/wAARCAEIA3gDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUF" +
  "BAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVW" +
  "V1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi" +
  "4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAEC" +
  "AxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVm" +
  "Z2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq" +
  "8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD2ikIp2KQ16h820MIppFPxSHiqRDRGyhgRVOVCpq8RiopYgwrSLMKsLop00051Knmm1ojj" +
  "asFFFFMQUUUUAFFFFABRRRQAtFFFA0PU1KOlQCpVORUs6KbuSUopKcBUM2Q4dKUCgCnAYqC0KKcKSlFS2MKUUlOApFoehxirSncB" +
  "VQcVNE3as5IpE4FLRShdx4rNspK4oFKqFjgDNTQ2rMeelXI4ljrlqV4xOulh3IqJZsevFSrZgdeaskgUhcVxzxjO2GFSGC1jHYUv" +
  "kIP4RS+YKYZsVi8VI2jh12FMEZ7UnkR+gpPOpPNpfWpFfVo9ga1Q9OK868ceAdX1i/a8tXR1A4TPNei+bThPx1prFSEsOkcZ4B8P" +
  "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" +
  "0fKfWlFNDZp1YDTCijtRQUFFFFAB1rjfGGhsXW9SMOgYbgB2rsqQqGBVgCD2NJjRUitYLrS0hKARMgGMdOK8R8d+CNY0y4uZYszW" +
  "K/OD6CveuAMAAD0FZviC0+2aPdQhdxaM8etaQdjKaPm7w5e6TC6walavNub72eAKLrSRHrci2ChoN25Gz0p2swy/NFDZ7GRiCcdK" +
  "paf9qll8kSMh7811J3Whg4+9rseo+EfEDhRZ3jEt0BNdcQD0rzjQrACA7n/fLyGzXfaPKbiyjZjlhwa0jLQ5akNSV0yKiMeKtstR" +
  "utaqRzuJXK0xhgVKOTikK57VSZDRDikK57VNtx0pCop3JsZ+paUmoQEDAkHQ1x93aSWkhjkBBB/Ou+ZT2qK90q31SDa+Fl6A15mN" +
  "wakuaJ6+Ax0oPlkcFG5Rs1fjuSQMGk1DRbmwch0JXsw6VUTchr56rQaex9NSxEZK5ppcnpmrlrdlTznBrISTJq5E2BmsFRZq6sTQ" +
  "uZxt69ayfs9zqVx5Fspck84HStWw0q51eUJGCEHVu1drpmjW2lRBIkG7+J+5rsw2D5neR5+JxyirR3PMNW0OPSruzglO6WUndmpr" +
  "SyS1kO1cc1b+IM+PFFgCeFFSSKN+4dDzU5hSUWuVGmX1nKL5mZ/ie9+x6PLg/M42itXwdYiw0SEY+aQbmrkPEEx1TXLLS4jkBgz4" +
  "r0CFRDEkajAUACvMx0uSkqfU0fvzuWs0xuaaHzQGB7141jRoiuLaO5jaOVQyMMEGuQvPB99YTtNo1ztRjkxN0rtSRTa6KOKnS2E4" +
  "XOHGheItQPl3MyRR9yO9a2m+DrDTkyEDzHq5610XUUmK1q4+pNW2EqaT1MSbSzESV+7UDQfIynoRiugbGOaqTxJgnvU0ajUkzSSu" +
  "jF8OSeVC8Z/gkIrv9DkNxasOpSvNtPl8u5nUdN9ei+EJfMilWvqMJP3jzMfTvSNHFFSyx7Wpm2va5kfMODQgFOAoApwFHMh8j7Cr" +
  "TptUj0+IFzyelNGBVPWLRLqyYscFDnNc9eaULo7MGv3iTRYOutOoMYwPWrNtqpOFl/OuctpI0UIrA4q0r45rzY1m2e9KirHVo6yK" +
  "GU5pSM1naNIXjbPQVpV3Qd0cNRa2ImWm7akakxWlzncRm36UbafijBoFYaBzUgFNAxTxSLigpMD0p2KTFBdhMVn6kMgCtHFUr5ck" +
  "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" +
  "hiiZ3fgDFFFFdEnqciR//9k=";
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function frameOf(v){try{var p=String(v.frame()).split(",");if(p.length===4)
  return[parseFloat(p[0]),parseFloat(p[1]),parseFloat(p[2]),parseFloat(p[3])];}catch(e){}return[0,0,0,0];}
function photoImage(){
  try{
    var data=cls("NSData").alloc().initWithBase64EncodedString_options_(PHOTO_B64,0);
    return cls("UIImage").imageWithData_(data);
  }catch(e){log("UpinIpinDI photo: "+e);return null;}
}
var IMG=null;
function findHost(container){
  try{var subs=container.subviews()||[];
    for(var i=0;i<subs.length;i++){var t=0;try{t=Number(subs[i].tag());}catch(e){}
      if(t===TAG)return subs[i];}
  }catch(e){}
  return null;
}
function makeHost(w,h){
  var host=cls("UIView").alloc().initWithFrame_([0,0,w,h]);
  host.setTag_(TAG);
  host.setUserInteractionEnabled_(false);
  host.setClipsToBounds_(true);
  try{host.setAutoresizingMask_(18);}catch(e){}
  var iv=cls("UIImageView").alloc().initWithFrame_([0,0,w,h]);
  if(!IMG)IMG=photoImage();
  if(IMG)iv.setImage_(IMG);
  iv.setContentMode_(2); // scaleAspectFill
  iv.setClipsToBounds_(true);
  try{iv.setAutoresizingMask_(18);}catch(e){}
  host.addSubview_(iv);
  return host;
}
function apply(){
  if(!enabled)return;
  applied=0;
  // Hide the black curtain layer that covers the island.
  try{var curtains=views("_SBSystemApertureMagiciansCurtainView")||[];
    for(var i=0;i<curtains.length;i++){
      try{curtains[i].setAlpha_(0);}catch(e){}
      try{curtains[i].setHidden_(true);}catch(e){}
    }}catch(e){}
  var containers=null;
  try{containers=views("SBSystemApertureContainerView");}catch(e){}
  if(!containers)return;
  var pct=Number(pref("photoOpacity"));if(!(pct>=0&&pct<=100))pct=100;
  for(var k=0;k<containers.length;k++){
    var c=containers[k], f=frameOf(c), w=f[2], h=f[3];
    if(w<40||h<20)continue;
    try{c.setHidden_(false);}catch(e){}
    try{c.setAlpha_(1);}catch(e){}
    var host=findHost(c);
    if(!host){
      host=makeHost(w,h);
      try{c.insertSubview_atIndex_(host,0);}catch(e){try{c.addSubview_(host);}catch(e2){}}
      hosts.push(host);
    }
    try{host.setFrame_([0,0,w,h]);}catch(e){}
    try{var subs=host.subviews()||[];if(subs[0])subs[0].setFrame_([0,0,w,h]);}catch(e){}
    try{host.layer().setCornerRadius_(h<60?h/2:32);}catch(e){}
    try{host.setAlpha_(pct/100);}catch(e){}
    try{host.setHidden_(false);}catch(e){}
    applied++;
  }
  var now=Date.now();
  if(now-lastLog>5000){lastLog=now;
    log("UpinIpinDI containers="+(containers?containers.length:0)+" applied="+applied);}
}
function restore(){
  for(var i=0;i<hosts.length;i++){try{hosts[i].removeFromSuperview();}catch(e){}}
  hosts=[];
  try{var curtains=views("_SBSystemApertureMagiciansCurtainView")||[];
    for(var j=0;j<curtains.length;j++){
      try{curtains[j].setAlpha_(1);}catch(e){}
      try{curtains[j].setHidden_(false);}catch(e){}
    }}catch(e){}
}
onSwitch(function(on){enabled=on;if(on)apply();else restore();});
try{onPrefs(function(){apply();});}catch(e){}
try{hook("SBSystemApertureContainerView","layoutSubviews",
  function(self,orig){orig();if(enabled)after(0.02,apply);});}
catch(e){log("UpinIpinDI layout hook: "+e);}
try{hook("SBSystemApertureViewController","viewWillAppear:",
  function(self,orig){orig();if(enabled)after(0.05,apply);});}
catch(e){log("UpinIpinDI vc hook: "+e);}
after(0.1,apply);every(1,apply);
