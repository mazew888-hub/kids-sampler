// The one link between the app and the pages in this folder (new Piano, new Paint, Marble run, Bounce, Build a song, Bend a buddy).
// They started life as separate samples. Here they share the app's sound engine, its ear guard and the kid's own buddies, and tidy up when they close.
'use strict';
const Host=(()=>{
  const P=parent,get=x=>P.eval(x);let bus=null,tap=null,to=null,A=null,made=null,opt=null,ready=false,paused=false;
  const $=i=>document.getElementById(i);
  // ---------- sound: the app's own engine, one ear guard for everything ----------
  function ctx(){const a=P.ac();if(a&&a!==A){A=a;bus=tap=to=null;track()}return a}
  function plug(){const o=get('OUT');if(!o||o===to||!bus)return;try{bus.disconnect()}catch(e){}bus.connect(o.sum);o.ceil.connect(tap);to=o}   // the app may rebuild its output while we play
  function guard(){ctx();if(!bus){bus=A.createGain();tap=A.createGain();plug()}return {in:bus,out:tap}}
  // anything still ringing is stopped when the page closes, so nothing keeps humming underneath the next one
  function track(){made=new Set();for(const k of ['createOscillator','createBufferSource'])A[k]=function(){const n=Object.getPrototypeOf(A)[k].call(A);made.add(n);n.addEventListener('ended',()=>made&&made.delete(n));return n}}
  setInterval(plug,1000);
  addEventListener('pagehide',()=>{
    if(A){delete A.createOscillator;delete A.createBufferSource;for(const n of made)try{n.stop()}catch(e){}made=null;
      try{bus&&bus.disconnect()}catch(e){}try{to&&to.ceil.disconnect(tap)}catch(e){}if(A.state==='suspended')A.resume().catch(()=>{})}
    // old iPads run out of picture memory: hand it back now, not whenever the browser gets round to it
    for(const c of document.querySelectorAll('canvas')){let g=null;try{g=c.getContext('webgl2')||c.getContext('webgl')}catch(e){}if(g){const x=g.getExtension('WEBGL_lose_context');x&&x.loseContext()}c.width=c.height=1}});
  // ---------- the kid's own buddies: copies to play with. What is saved is never touched ----------
  let list=null;
  function kids(rate){if(!list){list=[];try{if(!get('bufs').length&&get('S').pads.length){ctx();P.rebuild()}const b=get('bufs'),n=Math.min(8,get('S').pads.length);for(let i=0;i<n;i++)if(b[i])list.push({y:b[i].getChannelData(0).slice(),sr:b[i].sampleRate,c:P.colOf(i),f:P.faceOf(i)%8})}catch(e){list=[]}}
    return rate?list.map(b=>b.sr===rate?b:{...b,sr:rate,y:Float32Array.from({length:Math.floor(b.y.length*rate/b.sr)},(_,i)=>{const p=i*b.sr/rate,k=Math.floor(p);return b.y[k]+((b.y[k+1]||0)-b.y[k])*(p-k)})}):list}
  const BASE=['#8B7FE8','#2FB6A8','#F07B4F','#E8679A','#5DA9E9','#8CC63F','#F2B233','#A56BD6'];
  const face=i=>kids()[i]?kids()[i].f:i;
  function tint(a){const was=a.slice(),n=kids().length;for(let i=0;i<n;i++)a[i]=was[kids()[i].c]}
  const art=(set,i)=>{const k=kids()[i];return k?set[k.f].split(BASE[k.f]).join(BASE[k.c]):set[i]};
  // ---------- the pause bars and menu, for the pages that had none. Same drawing as Paint's ----------
  // a drawn button answers when the finger lifts, but the tap's click comes a moment later and would land on whatever Channels put there: let it pass first
  function channels(){ctx();let gone=false;const go=()=>{if(gone)return;gone=true;setTimeout(()=>P.newPageChannels(),0)};if(window.event&&window.event.type==='click')return go();addEventListener('click',go,{once:true,capture:true});setTimeout(go,350)}
  function pause(on){if(on===paused||(on&&opt.busy&&opt.busy()))return;paused=on;$('hmenu').classList.toggle('on',on);document.body.classList.toggle('hpaused',on);opt.pause(on)}
  function page(o){opt=o;ready=true;const st=document.createElement('style');st.textContent=`
.hpaused #crt{z-index:9!important}   /* the old-TV lines lie over the menu too */
#hmenu{position:fixed;left:0;right:0;bottom:0;min-height:42vh;z-index:8;background:linear-gradient(180deg,rgba(14,8,28,.9),rgba(10,6,20,.97));display:none;flex-direction:column;align-items:center;gap:2.4vmin;padding:calc(max(3.6vmin,24px) + min(6.4vw,36px)) 4vw calc(env(safe-area-inset-bottom,0px) + 16px);box-sizing:border-box}
#hmenu::before{content:'';position:absolute;left:0;right:0;top:0;height:max(3.6vmin,24px);background:linear-gradient(180deg,#3BA7D3 0 33.3%,#F6B41C 33.3% 66.6%,#E5571F 66.6%);box-shadow:0 0 14px rgba(246,180,28,.45)}
#hmenu.on{display:flex;animation:hmUp .32s cubic-bezier(.2,.9,.3,1)}@keyframes hmUp{from{transform:translateY(100%)}to{transform:none}}
#hmenu .ttl{margin-bottom:calc(min(6.4vw,36px)*.3);font:min(6.4vw,36px) EPPixel;color:#F6F0D8;letter-spacing:.08em;text-shadow:0 0 8px rgba(246,240,216,.55)}
#hmenu .big2{display:grid;grid-template-columns:1fr 1fr;gap:2.4vmin;width:100%;max-width:720px}#hmenu .sm2{display:grid;grid-template-columns:1fr 1fr;gap:3vmin;width:84%;max-width:600px}
#hmenu button{cursor:pointer;touch-action:manipulation;background:none;transform:skewX(-8deg)}
#hmenu .big{font:min(3.4vw,20px) EPPixel;color:#BFF2E6;padding:2.6vmin 0;min-height:52px;border:3px solid #3FD9B5;box-shadow:0 0 10px rgba(63,217,181,.45),inset 0 0 10px rgba(63,217,181,.25);text-shadow:0 0 1px currentColor,0 0 6px currentColor}
#hmenu .big.gold{position:relative;color:rgba(255,231,176,.28);border-color:rgba(232,181,58,.28);box-shadow:none;text-shadow:none}
#hmenu .big.gold::after{content:'COMING SOON';position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) skewX(8deg) rotate(-8deg);padding:3px 8px;background:#1E1D20;border:2px solid #F6B41C;border-radius:4px;color:#F6B41C;font:12px system-ui,sans-serif;font-weight:900;letter-spacing:.04em;white-space:nowrap}
#hmenu .sm{font:min(2.8vw,16px) EPPixel;color:#EDE3CF;padding:0;min-height:48px;border:2px solid rgba(237,227,207,.7);text-shadow:0 0 1px currentColor,0 0 6px currentColor}
#hpz{position:fixed;top:0;right:6px;width:56px;height:calc(62px + env(safe-area-inset-top,0px));border:0;padding:0;background:none;z-index:7;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#hpz::before,#hpz::after{content:'';position:absolute;top:calc(env(safe-area-inset-top,0px) + 24px);width:6px;height:20px;border-radius:2px;background:rgba(255,243,220,.28)}#hpz::before{right:24px}#hpz::after{right:14px}`;
    document.head.append(st);const pz=document.createElement('button');pz.id='hpz';pz.setAttribute('aria-label','Pause');pz.onclick=()=>pause(true);
    const m=document.createElement('div');m.id='hmenu';m.innerHTML='<div class="ttl">PAUSED</div><div class="big2"><button class="big" id="hcont">CONTINUE</button><button class="big gold">PHOTO MODE</button></div><div class="sm2"><button class="sm" id="hchan">'+(parent.MENU_WORD||'LEVELS')+'</button><button class="sm" id="hclear">CLEAR</button></div>';
    document.body.append(pz,m);$('hcont').onclick=()=>pause(false);$('hchan').onclick=channels;$('hclear').onclick=()=>{pause(false);opt.clear()}}
  // ---------- never trap a kid: if a page can't start, it still shows the way back ----------
  setTimeout(()=>{if(ready)return;const b=document.createElement('button');b.textContent=(parent.MENU_WORD||'LEVELS');b.style.cssText='position:fixed;left:50%;bottom:12%;transform:translateX(-50%) skewX(-8deg);z-index:99;min-height:56px;padding:0 28px;border:3px solid #F6D3A1;background:#1E1D20;color:#F6D3A1;font:18px EPPixel,monospace';b.onclick=channels;document.body.append(b)},8000);
  return {ctx,guard,kids,face,tint,art,page,channels,ready:()=>{ready=true}}})();
