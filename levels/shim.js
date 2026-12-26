// The one link between the app and the play-test levels in this folder. They are rough prototypes with their own sound and their own ear guard.
// This file runs first in each of them: it draws the way back to the menu, holds the sound while the menu is open, and tidies up when the level closes.
// Plain old JavaScript on purpose: on an iPad too old for a level, this still runs and says so instead of leaving a black screen.
(function(){
  'use strict';
  var P=null;try{if(parent!==window&&parent.newPageChannels)P=parent}catch(e){}
  var word=(P&&P.MENU_WORD)||'LEVELS',made=[],held=[],up=false,failed=false,tag=document.currentScript,needs=tag&&tag.getAttribute('data-needs')||'';
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}   // the silent switch must not mute it
  var C=window.AudioContext||window.webkitAudioContext;
  if(C){var A=function(o){var c=null;if(P&&P.takeLevelSound&&!(o&&o.sampleRate))c=P.takeLevelSound();   // the tap on this level's tile already woke an engine for it
    if(!c)c=o?new C(o):new C();made.push(c);return c};A.prototype=C.prototype;window.AudioContext=window.webkitAudioContext=A}
  function hold(){up=true;held=made.filter(function(c){return c.state==='running'});held.forEach(function(c){c.suspend()});own('pause')}
  function own(k){var t=window.echoPlay||window.marbleRun;if(t&&t[k])try{t[k]()}catch(e){}}   // the instruments and the marble run also let go of held notes
  window.levelBack=function(){up=false;held.forEach(function(c){c.resume()});held=[];own('resume')};   // the menu was closed without picking anything
  function menu(){if(up)return;hold();setTimeout(function(){if(P)P.newPageChannels();else window.levelBack()},0)}
  window.levelMenu=menu;
  addEventListener('pagehide',function(){made.forEach(function(c){try{if(c.state!=='closed')c.close()}catch(e){}});made=[];
    [].forEach.call(document.querySelectorAll('canvas'),function(c){var g=null;try{g=c.getContext('webgl2')||c.getContext('webgl')}catch(e){}if(g){var x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}c.width=c.height=1})});
  function start(){
    var st=document.createElement('style');
    st.textContent='#lvb{position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);right:8px;width:52px;height:52px;margin:0;padding:0;border:2px solid rgba(246,211,161,.75);border-radius:14px;background:#1E1D20;z-index:2147483000;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transform:none;min-width:0;min-height:0}'+
      '#lvb i{position:absolute;top:15px;width:6px;height:18px;border-radius:2px;background:#F6D3A1}#lvb i+i{right:15px}#lvb i:first-child{left:15px}'+
      '#lvx{position:fixed;inset:0;z-index:2147482000;background:#151417;color:#F6D3A1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;text-align:center;font:700 22px/1.4 system-ui,sans-serif;padding:30px}'+
      '#lvx button{min-height:60px;padding:0 30px;border:3px solid #F6D3A1;border-radius:14px;background:#1E1D20;color:#F6D3A1;font:700 20px system-ui,sans-serif}';
    document.head.appendChild(st);
    var b=document.createElement('button');b.id='lvb';b.setAttribute('aria-label','Back to '+word);b.innerHTML='<i></i><i></i>';b.onclick=function(e){e.stopPropagation();menu()};
    // a level that listens to the whole window must not play a note for this tap
    ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup'].forEach(function(n){b.addEventListener(n,function(e){e.stopPropagation()},{passive:true})});
    document.body.appendChild(b);
    [].forEach.call(document.querySelectorAll('#pchan,#b-pchan'),function(x){x.textContent=word;x.addEventListener('click',function(e){e.stopImmediatePropagation();menu()},true)});
    if(needs==='webgl2'){var g=null;try{g=document.createElement('canvas').getContext('webgl2')}catch(e){}if(!g)sorry();else{var x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}}
    if(failed)sorry()}
  function sorry(){failed=true;if(!document.body||document.getElementById('lvx'))return;var d=document.createElement('div');d.id='lvx';d.innerHTML='<div>This one needs a newer iPad.</div><button>'+word+'</button>';d.querySelector('button').onclick=menu;document.body.appendChild(d)}
  // code this browser can't read, or a level that falls over before it starts
  var loaded=false;addEventListener('load',function(){setTimeout(function(){loaded=true},1500)});
  addEventListener('error',function(e){if(e.error instanceof SyntaxError||(!loaded&&e.error&&e.filename))sorry()});
  if(document.body)start();else addEventListener('DOMContentLoaded',start);
})();
