// Echo Pop: shaping a buddy's sound ON Record, where he stands (Asher, 27 Dec: "Having a whole nother area is just overcomplicating it").
// THREE SAMPLES, nothing picked. Off unless window.RECORD_SHAPE is set:
//   'fresh'  the newest buddy lands big and stays big until you do something else: pull him while he's big
//   'gum'    ASHER'S PICK, 27 Dec: pull any buddy, any time. His feet stick and he stretches until the finger lifts; past his limit he resists and holds.
//            To move or bin him: hold still, he rises and lifts off, then carry him (crt-edit.js, riseUp)
//   'pinch'  two fingers on any buddy; one finger does exactly what it does today
// Up = higher, down = lower, out = longer, in = shorter, through himself (pinch: a half turn) = backwards, a flick = wobbly.
// The sound is bent by toys/bend-core.js and kept by tuneSound(), so every mode plays it.
(()=>{
const C=window.CRT;if(!C||!window.BEND)return;
const MODE=()=>window.RECORD_SHAPE||'',L=()=>C.L(),now=C.now,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),PLAIN=()=>({w:1,h:1,back:false,wob:0});
const tuneOf=i=>{const p=S.pads[i];return p&&p.tune?{...PLAIN(),...p.tune}:PLAIN()};
const Z={fresh:2.1,gum:1.55,pinch:1.7};
// ---------- one buddy in any shape: feet at 0, 200 units to a buddy, so the rim never gets fat or thin ----------
function body(hw,hh,wob){wob*=Math.min(1,hw/80)**2;const r=Math.min(44,hw*.62,hh*.62),px=clamp((hh/80-1)*9,0,9)+wob,py=clamp((hw/80-1)*7,0,9)-wob,f=v=>v.toFixed(1);
  return `M${f(-hw+r)} ${f(-hh)} Q0 ${f(-hh+2*py)} ${f(hw-r)} ${f(-hh)} Q${f(hw)} ${f(-hh)} ${f(hw)} ${f(-hh+r)} Q${f(hw-2*px)} 0 ${f(hw)} ${f(hh-r)} Q${f(hw)} ${f(hh)} ${f(hw-r)} ${f(hh)} H${f(-hw+r)} Q${f(-hw)} ${f(hh)} ${f(-hw)} ${f(hh-r)} Q${f(-hw+2*px)} 0 ${f(-hw)} ${f(-hh+r)} Q${f(-hw)} ${f(-hh)} ${f(-hw+r)} ${f(-hh)}Z`}
function shapeSVG(ci,s,ek,mk,wob=0,glow=false){const hw=80*s.w,hh=80*s.h,col=COLORS[ci%8][0],d=body(hw,hh,wob),fy=Math.min(s.h**.75,(hh-11)/60)*1.12,fx=Math.min(s.w**(s.w>1?.4:.75),(hw-13)/58,fy)*1.12;
  return `<g transform="translate(0 ${(-hh).toFixed(1)})">${glow?`<path d="${d}" fill="none" stroke="${col}" stroke-width="40" opacity=".13"/><path d="${d}" fill="none" stroke="${col}" stroke-width="26" opacity=".2"/>`:''}<path d="${d}" fill="#1E1D20" stroke="${col}" stroke-width="13"/><path d="${d}" fill="${col}" fill-opacity=".32"/>`+
    `<g transform="translate(0 -6) scale(${((s.back?-1:1)*fx).toFixed(3)} ${fy.toFixed(3)})">${CRTD.EY[ek]+CRTD.MO[mk]}</g></g>`}
// standing in the row he keeps a hint of his shape, small enough never to push his neighbours
const small=s=>({...s,w:s.w>1?1+(s.w-1)*.25:1-(1-s.w)*.6,h:s.h>1?1+(s.h-1)*.45:1-(1-s.h)*.7});
const last={};
function spriteFor(i,ek,mk){const p=S.pads[i];if(!p||!p.tune)return null;const s=small(tuneOf(i)),ci=colOf(i),size=L().bud,id=[ci%8,s.w.toFixed(2),s.h.toFixed(2),s.back?1:0,s.wob?1:0,size].join('|'),m=size*.62+40;
  const sp=C.tubeSprite('sh'+id+'|'+ek+'|'+mk,`<g transform="translate(0 ${(size*.4).toFixed(2)}) scale(${(size/200).toFixed(4)})">${shapeSVG(ci,s,ek,mk,s.wob?6:0)}</g>`,size,m);
  if(sp)last[id]=sp;return sp||last[id]||null}
// ---------- his sound, bending live under the finger ----------
let live=null;
const liveOn=E=>{liveOff();const a=ac(),r=rawSound(S.pads[E.i]),g=a.createGain();g.connect(master);live={E,r,xr:BEND.flipped(r.y),g,t:a.currentTime+.01,n:0};live.s=null;live.tick=setInterval(feed,25);feed()};
const liveOff=()=>{if(!live)return;clearInterval(live.tick);const g=live.g,t=ac().currentTime;g.gain.setTargetAtTime(0,t,.012);setTimeout(()=>g.disconnect(),200);live=null};
function feed(){const v=live;if(!v)return;const a=ac();if(v.t<a.currentTime)v.t=a.currentTime+.01;
  while(v.t<a.currentTime+.09){if(!v.s)v.s=new BEND.Slices(v.r.y,v.xr,v.r.rate,()=>BEND.bendOf(v.E.s));const y=v.s.next();if(!y){v.s=null;v.t+=.14;v.E.beat=now();continue}
    const b=a.createBuffer(1,y.length,v.r.rate),q=a.createBufferSource();b.getChannelData(0).set(y);q.buffer=b;q.connect(v.g);q.start(v.t);v.t+=BEND.GH/v.r.rate}}
// ---------- the one buddy being shaped, drawn over the row ----------
let E=null;
const hide=(i,on)=>{C.arrivedSet(on?S.pads.map((_,j)=>j!==i):null);C.drawBuddies()};
function start(i,z,fresh){if(E)finish(true);const s=tuneOf(i),r=small(s);E={i,s,z:1,zT:z,d:{w:r.w,h:r.h},v:{w:0,h:0,z:0},dx:0,fresh,held:null,beat:-9,t:now(),t0:now(),out:false};hide(i,true);E.fx=C.addFx(9999,(k,t)=>paint(t));return E}
function finish(hard){if(!E)return;const e=E;if(hard){e.fx.dur=1e-6;E=null;liveOff();if(e.i<S.pads.length||C.dbgArrived())hide(e.i,false);C.draw();return}e.out=true;e.zT=1;e.outT=now()}
function paint(t){const e=E;if(!e)return '';if(C.M.mode!=='rest'||e.i>=S.pads.length||typeof cur!=='undefined'&&cur!=='record'){setTimeout(()=>finish(true));return ''}
  if(!e.held&&!e.demo)e.s=tuneOf(e.i);const dt=Math.min(.04,Math.max(0,t-e.t)),to=e.out?small(e.s):e.s;e.t=t;
  const wv=e.s.wob?1+e.s.wob*.07*Math.sin(t*34):1,T={w:to.w*(e.held?1:wv),h:to.h*(e.held?1:2-wv)};
  for(const q of ['w','h']){if(e.held&&e.held.moved)e.d[q]=T[q],e.v[q]=0;else{e.v[q]+=((T[q]-e.d[q])*620-e.v[q]*20)*dt;e.d[q]=clamp(e.d[q]+e.v[q]*dt,.3,2.6)}}
  e.v.z+=((e.zT-e.z)*700-e.v.z*30)*dt;e.z+=e.v.z*dt;if(!e.held)e.dx*=Math.exp(-dt*16);
  if(e.out&&t-e.outT>.42){setTimeout(()=>{if(E===e)finish(true)});}
  const l=L(),u=l.bud*.8*e.z,[x0,y0]=l.slots[e.i],half=u*e.d.w/2+8,x=(e.strain||0)*1.6*Math.sin(t*70)+clamp(x0+e.dx,half,Math.max(half,l.W-half)),y=y0+l.bud*.4,sing=t-e.beat<.2||t<(e.singT||0);e.x=x;e.y=y;e.half=half;e.top=y-u*e.d.h;
  const s=e.s,[e0,m0]=C.faceKeys(e.i),f=e.held&&e.held.moved?(e.strain>.35?['squeeze','O']:s.back?['spiral','wobble']:s.h>1.25?['big','o']:s.h<.8?['half','o']:s.w>1.3?['squeeze','o']:s.w<.75?['round','o']:['big','laugh']):sing?['big','laugh']:[e0,m0];
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(l.bud/200*e.z).toFixed(4)})">${shapeSVG(colOf(e.i),{w:e.d.w,h:e.d.h,back:s.back},f[0],f[1],s.wob?7*Math.sin(t*34):0,true)}</g>`}
const word=s=>s.back?'BACKWARDS!':[s.h>1.04?'HIGH':s.h<.96?'LOW':'',s.w>1.04?'LONG':s.w<.96?'SHORT':''].filter(Boolean).join(' + ')||'JUST YOU!';
let said='';const tell=w=>{if(w!==said){said=w;C.bubble(w)}};
// ---------- pulling ----------
const soft=(v,lo,hi)=>v>hi?hi+(1-1/(1+v-hi))*.25:v<lo?lo-(1-1/(1+lo-v))*.12:v,snapTo=v=>Math.abs(v-1)<.08?1:v,near1=(v,lo,hi)=>snapTo(soft(v,lo,hi));
const unit=()=>L().bud*.8*E.zT;
function hold(e,p,ids){e.held={ids,x:p.x,y:p.y,s0:{...e.s},moved:false,hist:[]};e.out=false}
function begin(e){e.held.moved=true;said='';C.react('looking',60000);C.SFX.pop();liveOn(e)}
function pull1(p){const e=E,h=e.held,u=unit(),dx=p.x-h.x,dy=p.y-h.y;
  if(!h.side){const off=(h.x-e.x)/(e.half*2||1);h.side=Math.abs(off)>.2?Math.sign(off):Math.abs(dx)>4?Math.sign(dx):0}
  const w=h.s0.w+(h.side||0)*dx/u,H_=h.s0.h-dy/u;
  // a stretch stays a stretch until the finger lifts (Asher, 27 Dec). Past his limit he only pushes back: no snap, no change of mode
  e.strain=clamp(Math.max(Math.abs(w)-2.2,H_-1.75,.5-H_)/.5,0,1);
  e.s.back=w<0?!h.s0.back:h.s0.back;e.s.w=near1(Math.abs(w),.4,2.2);e.s.h=near1(H_,.5,1.75);e.dx=h.side*(w-h.s0.w)/2*u;tell(word(e.s))}
function pull2(){const e=E,h=e.held,[a,b]=h.ids.map(id=>P.get(id));if(!a||!b)return;const u=unit(),X=Math.abs(a.x-b.x),Y=Math.abs(a.y-b.y),an=Math.atan2(b.y-a.y,b.x-a.x);let turn=an-h.an;while(turn>Math.PI)turn-=2*Math.PI;while(turn<-Math.PI)turn+=2*Math.PI;h.turn+=turn;h.an=an;
  if(Math.abs(h.turn)>2){h.turn=0;h.flip=!h.flip;h.X=X;h.Y=Y;h.s0={...h.s0,w:e.s.w,h:e.s.h};C.SFX.hop()}
  if(Math.abs(h.turn)<.6||h.flip){e.s.w=near1(h.s0.w+(X-h.X)/u,.4,2.2);e.s.h=near1(h.s0.h+(Y-h.Y)/u,.5,1.75)}e.s.back=h.flip?!h.s0.back:h.s0.back;tell(word(e.s))}
function letGo(ts){const e=E,h=e.held;e.held=null;e.strain=0;liveOff();
  if(!h.moved){hit(e.i);e.singT=now()+.35;e.v.h=6;return}
  const a=h.hist[0],z=h.hist[h.hist.length-1],v=a&&z&&z[0]>a[0]&&ts-z[0]<60?Math.hypot(z[1]-a[1],z[2]-a[2])/((z[0]-a[0])/1000)/(L().bud/52):0;
  if(v>900)e.s.wob=clamp(v/2200,.5,1);e.s.w=clamp(e.s.w,.4,2.2);e.s.h=clamp(e.s.h,.5,1.75);
  const s={...e.s};tuneSound(e.i,s);for(const f of [C.faceKeys(e.i),['squeeze','O'],['big','laugh'],['arcs','laugh']])spriteFor(e.i,f[0],f[1]);
  tell(s.wob&&v>900?'WOBBLY!':word(s));setTimeout(()=>{if(C.M.mode==='rest'&&!E?.held&&!C.holding())C.bubble(S.pads.length>=8?'FULL HOUSE!':'AGAIN?')},1500);
  e.v.w+=3;e.v.h-=3;hit(e.i);C.lipSync(e.i);e.singT=now()+Math.min(1.5,bufs[e.i]?bufs[e.i].duration:.4);C.shock(e.x,e.y,.4,1400,e.i);C.sparks(e.x,e.top,COLORS[colOf(e.i)][0]);
  if(!e.fresh)setTimeout(()=>{if(E===e&&!e.held)finish()},180)}
// ---------- fingers ----------
const P=new Map(),onBud=(p,r=.6)=>{for(let i=0;i<Math.min(8,S.pads.length);i++){const [x,y]=L().slots[i];if(C.near(p,x,y,L().bud*r))return i}return -1};
C.root.addEventListener('pointerdown',e=>P.set(e.pointerId,C.pt(e)),true);
addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;const p=C.pt(e);P.set(e.pointerId,p);const h=E&&E.held;if(!h||!h.ids.includes(e.pointerId))return;
  if(!h.moved){if(Math.hypot(p.x-(h.p0?h.p0.get(e.pointerId).x:h.x),p.y-(h.p0?h.p0.get(e.pointerId).y:h.y))<7)return;begin(E)}
  h.hist.push([e.timeStamp,p.x,p.y]);while(h.hist.length>2&&e.timeStamp-h.hist[0][0]>80)h.hist.shift();h.ids.length>1?pull2():pull1(p)});
for(const t of ['pointerup','pointercancel'])addEventListener(t,e=>{P.delete(e.pointerId);if(E&&E.held&&E.held.ids.includes(e.pointerId))letGo(e.timeStamp)},true);
window.CRTSHAPE={sprite:spriteFor,on:()=>!!E&&!!E.held,state:()=>E&&{i:E.i,s:E.s,z:E.z,held:!!E.held,fresh:E.fresh,x:E.x,y:E.y,top:E.top,half:E.half},
  // true = this touch is ours
  down(p,e){const m=MODE();if(!m)return false;if(E&&E.held)return true;                     // one buddy at a time; every other finger waits, the mic too
    if(E&&E.fresh){if(p.x>E.x-E.half-6&&p.x<E.x+E.half+6&&p.y>E.top-12&&p.y<E.y+12){hold(E,p,[e.pointerId]);return true}finish(true);return false}
    if(E)finish(true);
    if(m==='pinch'&&P.size===2){const [[ia,a],[ib,b]]=[...P],mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};let i=onBud(mid,.7);if(i<0)i=onBud(a);if(i<0)i=onBud(b);const [x,y]=i<0?[0,0]:L().slots[i],R=L().bud*2.6;
      if(i>=0&&C.near(a,x,y,R)&&C.near(b,x,y,R)&&C.H.take()){start(i,Z.pinch,false);hold(E,mid,[ia,ib]);Object.assign(E.held,{X:Math.abs(a.x-b.x),Y:Math.abs(a.y-b.y),an:Math.atan2(b.y-a.y,b.x-a.x),turn:0,flip:false,p0:new Map([[ia,a],[ib,b]])});return true}}
    return false},
  // today's drag is about to start: in 'gum' he stretches instead
  pull(i,p,id,x0,y0){if(MODE()!=='gum')return false;const e=start(i,Z.gum,false),[x,y]=L().slots[i];e.x=x;e.y=y;e.half=L().bud*.4;hold(e,{x:x0,y:y0},[id]);begin(e);pull1(p);return true},
  // a new buddy has just come down. true = we draw his landing
  landed(i,free){const m=MODE();if(!m||!free)return false;if(m==='fresh'){start(i,Z.fresh,true);E.d={w:1.3,h:.68};if(i<2)setTimeout(()=>{if(E&&E.i===i&&E.fresh&&!E.held)C.bubble('PULL HIM!')},700);return true}
    if(i<2)setTimeout(()=>{if(E||P.size||MODE()!==m||i>=S.pads.length)return;start(i,1.25,false);const e=E;e.demo=true;e.s={...PLAIN(),h:1.45};C.bubble(m==='gum'?'PULL HIM!':'PINCH HIM!');setTimeout(()=>{e.s={...PLAIN(),w:1.4,h:.8}},300);setTimeout(()=>{if(E===e&&!e.held){e.demo=false;finish()}},600)},800);return false},
  settle(){if(E&&!E.held)finish(true)}};
addEventListener('ep-hold',()=>CRTSHAPE.settle());
})();
