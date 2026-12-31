// Keyboard Probe 1.0.0 by Adnan (adnan120hz). Log only, changes nothing.
var printed=0;
function cname(v){try{return String(v.class()||"");}catch(e){return "";}}
function dump(v,depth){
  if(!v||depth>8||printed>300)return;
  var bg="";try{bg=String(v.backgroundColor()||"");}catch(e){}
  var a="";try{a=String(v.alpha());}catch(e){}
  log("KB "+"  ".repeat(depth)+cname(v)+" f="+String(v.frame())+" a="+a+" bg="+bg);
  printed++;
  var subs=null;try{subs=v.subviews();}catch(e){}
  if(subs)for(var i=0;i<subs.length;i++)dump(subs[i],depth+1);
}
function scan(){
  printed=0;
  var names=["UIKeyboard","UIKBKeyplaneView","UIKeyboardLayoutStar","UIInputWindowController","UIRemoteKeyboardWindow","UIKeyboardBackdropView","UIKBBackdropView"];
  for(var k=0;k<names.length;k++){
    var list=null;try{list=views(names[k]);}catch(e){}
    log("KBROOT "+names[k]+" count="+(list?list.length:0));
    if(list)for(var i=0;i<list.length;i++)dump(list[i],0);
  }
}
after(0.5,scan);every(3,scan);
log("Keyboard Probe 1.0.0 loaded");
