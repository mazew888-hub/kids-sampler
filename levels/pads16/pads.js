// Sixteen drum pads, iPad first, with three sliders you play. The kids own recordings get eight big pads. The pads are the brightest thing in the room, and they light the room.
'use strict';
// ---------- sound: iPhones only let it start as a tap ends, so a very first tap is heard as the finger lifts ----------
let ctx=null,bus=null,hush=null;const BUF={},IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function hushOn(){if(!IOS)return;if(!hush){const n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),s=(o,t)=>[...t].forEach((k,i)=>b[o+i]=k.charCodeAt(0));s(0,'RIFF');v.setUint32(4,36+n,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,'data');v.setUint32(40,n,true);b.fill(128,44);let q='';for(const k of b)q+=String.fromCharCode(k);hush=new Audio('data:audio/wav;base64,'+btoa(q));hush.loop=true}if(hush.paused)hush.play().catch(()=>{})}
function wake(){if(!ctx){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ctx=new(window.AudioContext||window.webkitAudioContext)();bus=ctx.createGain();bus.gain.value=.8;chain();setFx()}if(ctx.state!=='running')ctx.resume().catch(()=>{});hushOn();return ctx}
for(const n of ['touchend','click'])addEventListener(n,wake,true);
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){hush2();ctx.suspend();hush&&hush.pause()}else{ctx.resume().catch(()=>{});hush&&hush.play().catch(()=>{})}});
let clock=null;const now=()=>clock!==null&&!(ctx instanceof OfflineAudioContext)?clock:ctx?ctx.currentTime:0,log=[];
const KITS=[['L','Real drums'],['M','Drum machine'],['X','Real junk'],['Y','Bare hands'],['Z','Monster orchestra']],IDS=[];for(const [k] of KITS)for(let i=0;i<16;i++)IDS.push(k+i);
KITS.push(['B','My sounds']);const MY=5,way=3;let mine=null;   // the sixth kit is made from the kid's own recordings, see mine.js
{const off=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100);for(const id of IDS)fetch('sounds/'+id+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((y,x)=>off.decodeAudioData(b,y,x))).then(q=>{const d=q.getChannelData(0);let p=0,s=0;for(const v of d)p=Math.max(p,Math.abs(v));while(Math.abs(d[s])<p*.03)s++;BUF[id]={b:q,at:Math.max(0,s/q.sampleRate-.001)}}).catch(()=>{})}
// a pad cuts its own last hit short, and a closed hat shuts the open one, as on a real machine
// ---------- three sliders. Each one treats the four rows differently, so moving it changes who leads, not only how it sounds ----------
//   size: a toy is short, high and quick to play. A giant is deep and slow to fade, so it needs room between hits.
//   echo: the booms stay put, everything else comes back in time with your own hits. The more there is, the less you need to play.
//   push: every boom shoves the rest out of the way and they swell back in. The booms win, the sparkle pays.
const FAM=[0,0,1,1,2,2,3,1,0,3,3,3,2,2,1,0],C1=[255,222,184],JOBS=[{id:'size',name:'Size',home:.5,c:C1},{id:'echo',name:'Echo',home:0,c:C1},{id:'push',name:'Push',home:0,c:C1}],val=JOBS.map(j=>j.home);let fx=null,gapT=.3125;
const big=()=>(val[0]-.5)*2,OCT=[[1.1,.75],[1,.8],[.7,1.5],[1.2,1]],ratio=f=>{const s=big();return Math.pow(2,s<0?-s*OCT[f][0]:-s*OCT[f][1])};
// ---------- the sliders on screen. Set 1 is played, set 2 is four drummers ----------
const SETS=[[{id:'roll',name:'Roll',home:0,c:C1},{id:'scratch',name:'Scratch',home:.5,c:C1},{id:'catch',name:'Catch',home:0,c:C1}],
  [['Booms',[255,84,52]],['Knocks',[255,186,60]],['Cracks',[255,232,200]],['Sparkle',[52,176,255]]].map(([name,c])=>({id:name,name,home:0,c}))];
let set=Math.max(0,Math.min(1,(+new URLSearchParams(location.search).get('s')||1)-1)),SL=SETS[set],sv=SL.map(j=>j.home);const held=[0,0,0,0];
// every hit is written down, and the last two seconds are built again from that when a finger wants them. Nothing is recorded, so a busy iPad can't miss any of it
function source(){const n=ctx.createBufferSource();alive.add(n);n.onended=()=>alive.delete(n);return n}
const TAPE=[];let snap=null,back=null,deck=null,loopSrc=null,marks=[];
function note(i,s,t,v,rate){TAPE.push({i,s,t,v,rate});if(TAPE.length>90)TAPE.splice(0,30)}
const LEN2=2.4;
function take2(){const sr=ctx.sampleRate,all=TAPE.filter(h=>h.t<=ctx.currentTime+.05).sort((a,b)=>a.t-b.t);let hits=all.slice(-48);
  if(!hits.length){const w=[2,4,1,9].map(at=>pads[at%pads.length].i);hits=w.map((i,k)=>({i,s:BUF[KITS[kit][0]+i],t:k*gapT/2,v:.9,rate:1})).filter(h=>h.s);if(!hits.length)return false}   // nothing played yet: a small beat of its own
  // walk back from the newest. Long rests are squeezed, so there is always something under the finger
  const l=hits[hits.length-1];let end=Math.min(1.1,Math.max(gapT*1.5,l.s.b.duration/l.rate)),pos=[];for(let k=hits.length-1,p=0;k>=0;k--){if(k<hits.length-1)p+=Math.min(.7,hits[k+1].t-hits[k].t);pos[k]=p}
  const m=Math.round(LEN2*sr),b=ctx.createBuffer(1,m,sr),r=ctx.createBuffer(1,m,sr),f=b.getChannelData(0),q=r.getChannelData(0);marks=[];
  hits.forEach((h,k)=>{const at=LEN2-end-pos[k];if(at<-1.2)return;if(at>=0)marks.push(at);let stop=LEN2;for(let j=k+1;j<hits.length;j++)if(hits[j].i===h.i){stop=LEN2-end-pos[j]+.012;break}   // a pad still cuts itself short
    const d=h.s.b.getChannelData(0),step=h.rate*h.s.b.sampleRate/sr,off=h.s.at*h.s.b.sampleRate,low=h.v<.8?1-Math.exp(-6.2832*900*Math.pow(16,h.v)/sr):1;let o=Math.max(0,Math.round(at*sr)),x=off+(o-at*sr)*step,y=0;const z=Math.min(m,Math.round(stop*sr)),fade=sr*.012;
    for(;o<z&&x<d.length-1;o++,x+=step){const n=x|0,w=d[n]+(d[n+1]-d[n])*(x-n);y+=low*(w-y);f[o]+=y*h.v*Math.min(1,(z-o)/fade)}});
  for(let i=0;i<m;i++){f[i]=Math.tanh(f[i]*1.02);q[m-1-i]=f[i]}snap=b;back=r;return true}
function deckOut(){if(!deck){deck=ctx.createGain();deck.gain.value=1;deck.connect(fx.pre2)}return deck}
// scratch: the last two seconds are under the finger like a record. Small slices follow the hand, forwards or backwards
let sPos=0,sFrom=0,sTo=0,sT=0;
function scratchStart(){if(!take2()){snap=null;return}sPos=snap.duration*.75;sFrom=sTo=.5;sT=0}
function scratchTick(){if(!snap||!held[1])return;const g=.03,t=Math.max(ctx.currentTime+.012,sT),d=(sTo-sFrom)*-1;sFrom=sTo;if(Math.abs(d)<.0008){sT=0;return}sT=t+g;const len=snap.duration,mv=d*2.6,rate=Math.max(.25,Math.min(3.2,Math.abs(mv)/g));let a=sPos;sPos=((sPos+Math.sign(mv)*rate*g)%len+len)%len;
  const n=source(),v=ctx.createGain();n.buffer=mv>0?snap:back;n.playbackRate.value=rate;n.loop=true;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(1.15,t+.006);v.gain.setValueAtTime(1.15,t+g);v.gain.linearRampToValueAtTime(0,t+g+.008);n.connect(v);v.connect(deckOut());n.start(t,mv>0?a:len-a);n.stop(t+g+.01)}
// catch: the last beat is held and goes round, in smaller and smaller bites the further it is pushed. Let go and it stops
const BITES=[4,2,1,.5,.25,.125];
function bite(){const q=BITES[Math.min(5,Math.floor((sv[2]-.04)/.96*6))]*gapT/2;return Math.max(.03,q)}
let cNext=0,cStart=0;
let cSnap=null;
function catchStart(){if(loopSrc||!take2())return;loopSrc=1;cSnap=snap;cNext=ctx.currentTime+.01;
  // start on a real hit, so the bite has a front
  const ok=marks.filter(t=>t<=LEN2-gapT*2);cStart=ok.length?ok[ok.length-1]:marks[0]||0}
function catchTick(){if(!loopSrc)return;while(cNext<ctx.currentTime+.06){const q=bite(),n=source(),v=ctx.createGain();n.buffer=cSnap;n.playbackRate.value=1+Math.max(0,sv[2]-.72)*1.6;v.gain.setValueAtTime(0,cNext);v.gain.linearRampToValueAtTime(1,cNext+.002);v.gain.setValueAtTime(1,cNext+q*.86);v.gain.linearRampToValueAtTime(0,cNext+q*.98);n.connect(v);v.connect(deckOut());n.start(cNext,cStart);n.stop(cNext+q);const at=cNext;later.push([at,()=>{for(const p of pads)if(at-p.real<3&&p.real>lastHit-gapT*2.2){p.t=T();p.v=.75;if(p.b)Mine.sing(p.a0,p.t,p.at%4)}}]);cNext+=q}}
// roll: the held pads, or the last one played, repeat in time. Further is faster and louder
let rNext=0,lastPad=null;const ROLLS=[1,.5,.375,.25,.1875,.125];
function rollTick(){if(!held[0]||sv[0]<.05){rNext=0;return}const t=now(),who=[...fingers.values()].filter(f=>f.p).map(f=>f.p);if(!who.length&&lastPad)who.push(lastPad);if(!who.length)who.push(pads[9]||pads[1]);if(!rNext||rNext<t-.2)rNext=t+.005;while(rNext<t+.05){const q=Math.max(.034,ROLLS[Math.min(5,Math.floor((sv[0]-.05)/.95*6))]*gapT);for(const p of who)hit(p,.5+.45*sv[0],rNext,1);rNext+=q}}
// ---------- set 2: a drummer for every row. Up a little, it keeps time. Up a lot, it shows off. Pads play on top ----------
// each level is the whole part: [step of 16, which of the row's four pads]
const PART=[[[[0,2],[8,2]],[[0,2],[8,2],[10,2]],[[0,2],[4,2],[8,2],[12,2],[14,3]],[[0,1],[3,2],[6,2],[8,2],[11,3],[14,2],[15,3]]],
  [[[6,2]],[[6,2],[14,2]],[[3,2],[6,0],[11,2],[14,1]],[[2,2],[3,0],[5,2],[6,1],[9,2],[11,0],[13,3],[14,1]]],
  [[[12,1]],[[4,1],[12,1]],[[4,1],[7,0],[12,1],[15,0]],[[4,1],[4,2],[7,0],[9,0],[12,1],[12,2],[14,0],[15,0]]],
  [[[0,2],[4,2],[8,2],[12,2]],[[0,2],[2,2],[4,2],[6,2],[8,2],[10,2],[12,2],[14,2]],[[0,2],[2,2],[3,3],[4,2],[6,1],[8,2],[10,2],[11,3],[12,2],[14,1]],[...Array(16).keys()].map(i=>[i,i%8===6?1:i%4===3?3:2])]];
let step=0,sNext=0,sGap=.15;const lev=r=>sv[r]<.06?-1:Math.min(3,Math.floor((sv[r]-.06)/.94*4));
function bandTick(){if(![0,1,2,3].some(r=>lev(r)>=0)){sNext=0;step=0;return}const t=now();if(!sNext||sNext<t-.3){sGap=lastHit>0?cl(gapT/2,.125,.18):.15;sNext=t+.02;step=0}
  while(sNext<t+.09){for(let r=0;r<4;r++){const L=lev(r);if(L<0)continue;for(const [s,c] of PART[r][L])if(s===step&&pads[r*4+c])hit(pads[r*4+c],(step%4?.62:.82)*(.75+.25*sv[r]),sNext+(step%2?sGap*.1:0),1)}sNext+=sGap;step=(step+1)%16}}
function tickSet(){if(set===0){rollTick();if(ctx&&fx){scratchTick();catchTick()}}else bandTick()}
// played sliders jump home when let go, like the bend on a synth
function letGo(i){held[i]=0;if(set!==0)return;if(i===1)snap=null;if(i===2)loopSrc=null}
function ease(){if(set===0)for(let i=0;i<3;i++)if(!held[i]){sv[i]+=(SL[i].home-sv[i])*.35;if(Math.abs(sv[i]-SL[i].home)<.004)sv[i]=SL[i].home}}
function chain(){const G=v=>{const n=ctx.createGain();n.gain.value=v;return n},F=(t,f)=>{const n=ctx.createBiquadFilter();n.type=t;n.frequency.value=f;return n},fam=[0,1,2,3].map(()=>G(1)),duck=G(1),boom=G(1),pre=G(.34),sh=ctx.createWaveShaper(),post=G(1),room=G(0),rv=ctx.createConvolver(),es=[0,1,2,3].map(()=>G(0)),dl=ctx.createDelay(2),fb=G(0),hi=F('highpass',320),lo=F('lowpass',4200),cv=new Float32Array(2049);
  for(let i=0;i<2049;i++)cv[i]=Math.tanh((i-1024)/1024*3);sh.curve=cv;sh.oversample='2x';const n=Math.round(ctx.sampleRate*2.2),b=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let y=0;for(let i=0;i<n;i++){const t=i/n;y+=(.45-.38*t)*((Math.random()*2-1)-y);d[i]=i<900?0:y*Math.exp(-t*6.5)}}rv.buffer=b;
  fam.forEach((x,f)=>{x.connect(f?duck:boom);x.connect(room);if(f){x.connect(es[f]);es[f].connect(dl)}});dl.connect(hi);hi.connect(lo);lo.connect(fb);fb.connect(dl);lo.connect(duck);room.connect(rv);rv.connect(duck);boom.connect(pre);const pre2=G(1);duck.connect(pre);pre.connect(sh);sh.connect(post);pre2.connect(post);const out=earOut(ctx);post.connect(out);dl.delayTime.value=gapT;fx={fam,duck,boom,pre,pre2,post,room,es,dl,fb}}
function setFx(){if(!fx)return;const t=ctx.currentTime,q=(p,v)=>p.setTargetAtTime(v,t,.015),e=val[1],p=val[2];q(fx.room.gain,Math.max(0,big())*.5);[0,1,.55,.9].forEach((k,f)=>q(fx.es[f].gain,Math.min(1,e*1.6)*.8*k));q(fx.fb.gain,e<.02?0:.18+.5*e);q(fx.pre.gain,.34*(1+2.6*p));q(fx.post.gain,1/(1+1.35*p));q(fx.boom.gain,1+.25*p);for(const k in live)q(live[k].src.playbackRate,ratio(FAM[k])*live[k].det)}
// the echo learns its timing from the hands: the usual gap between hits, folded to a sensible size
const gaps=[];let lastHit=-9;function learn(t){const g0=t-lastHit;lastHit=t;if(g0<.09||g0>1.6)return;let k=g0;while(k<.24)k*=2;while(k>=.48)k/=2;gaps.push(k);if(gaps.length>7)gaps.shift();const m=[...gaps].sort((a,b)=>a-b)[gaps.length>>1];if(Math.abs(m-gapT)/gapT>.05){gapT=m;if(fx)fx.dl.delayTime.setTargetAtTime(m,ctx.currentTime,.05)}}
let shoved=-9;
const live={};function cut(key,t){const o=live[key];if(!o)return;o.g.gain.setTargetAtTime(0,t,.006);delete live[key]}
function play(i,t,v){const id=KITS[kit][0]+i,s=BUF[id],f=FAM[i];log.push([id,+t.toFixed(3),+v.toFixed(2)]);if(log.length>400)log.shift();if(!ctx||!s)return;t=Math.max(t,now());cut(i,t);if(i===4&&kit!==MY)cut(5,t);
  const n=source(),a=ctx.createGain(),det=1+(Math.random()-.5)*.02,b=big();n.buffer=s.b;n.playbackRate.value=ratio(f)*det;a.gain.setValueAtTime(v*(b>0?1+.1*b:1-.45*b),t);if(b<0)a.gain.setTargetAtTime(0,t+.05*(1+b)+.02,.03+.25*(1+b));n.connect(a);if(v<.8){const q=ctx.createBiquadFilter();q.type='lowpass';q.frequency.value=900*Math.pow(16,v);a.connect(q);q.connect(fx.fam[f])}else a.connect(fx.fam[f]);n.start(t,s.at);live[i]={g:a,src:n,det};note(i,s,t,v,ratio(f)*det);
  if(f===0&&val[2]>.02){const g=fx.duck.gain,p=val[2];g.cancelScheduledValues(t);g.setTargetAtTime(1-.96*Math.min(1,p*1.25),t,.004);g.setTargetAtTime(1,t+.05+.09*p,.05+.13*p)}}
// ---------- the picture ----------
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const cv=document.getElementById('v'),g=cv.getContext('2d'),mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c},TAU=Math.PI*2,T=()=>clock!==null?clock:performance.now()/1000;
const CORAL=[255,84,52],AMBER=[255,186,60],BLUE=[52,176,255],CREAM=[255,232,200];
// colour says what a pad is for: coral is deep, amber cracks, blue is metal, cream is the odd ones out. Bottom left first, like the real machines.
// Ways to group the sixteen. Each lists the sounds from the bottom left pad, row by row, and the colour of each pad.
const row=c=>[0,1,2,3].map(()=>c),LAYS=[
  {name:'Low to high',who:[15,1,0,8, 9,10,6,11, 7,2,3,14, 13,5,4,12],hue:[...row(CORAL),...row(AMBER),...row(CREAM),...row(BLUE)]},
  {name:'Four corners',who:[0,1,2,3, 8,15,6,7, 4,5,9,10, 13,14,11,12],hue:[CORAL,CORAL,AMBER,AMBER,CORAL,CORAL,AMBER,AMBER,BLUE,BLUE,CREAM,CREAM,BLUE,BLUE,CREAM,CREAM]},
  {name:'Four columns',who:[0,2,4,12, 1,3,5,9, 8,6,13,10, 15,7,14,11],hue:[0,1,2,3].flatMap(()=>[CORAL,AMBER,BLUE,CREAM])}];let lay=cl(+new URLSearchParams(location.search).get('l')||0,0,2);
// what each sound looks like: rings are booms (wider is deeper), a burst is a crack (more spikes is sharper), scattered dots are shimmer (more dots ring longer), a block is a knock
const LOOK=[['ring',.27,3],['ring',.36,4],['burst',.33,9],['burst',.30,14], ['dots',.13,7],['dots',.27,24],['block',.13,1],['burst',.17,5], ['ring',.23,2],['ring',.18,2],['ring',.13,2],['block',.21,2], ['dots',.18,12],['dots',.31,34],['burst',.42,23],['ring',.43,5]];
function look(x,i,X,Y,s,c,w){const [k,R0,n]=LOOK[i],R=R0*s;x.strokeStyle=x.fillStyle=c;x.lineCap='round';x.lineJoin='miter';x.lineWidth=w;if(k==='ring')for(let j=1;j<=n;j++){x.lineWidth=w*(1.7-.9*j/n);x.beginPath();x.arc(X,Y,R*j/n,0,TAU);x.stroke()}
  if(k==='burst')for(let j=0;j<n;j++){const a=j/n*TAU-TAU/4;x.beginPath();x.moveTo(X+Math.cos(a)*R*.34,Y+Math.sin(a)*R*.34);x.lineTo(X+Math.cos(a)*R*(j%2?.74:1),Y+Math.sin(a)*R*(j%2?.74:1));x.stroke()}
  if(k==='dots')for(let j=0;j<n;j++){const a=j*2.39996,q=R*Math.sqrt((j+.5)/n),z=w*(1.5-.8*q/R/1);x.fillRect(X+Math.cos(a)*q-z/2,Y+Math.sin(a)*q-z/2,z,z)}
  if(k==='block')for(let j=0;j<n;j++){const q=R*(1-j*.45);x.beginPath();x.moveTo(X,Y-q);x.lineTo(X+q,Y);x.lineTo(X,Y+q);x.lineTo(X-q,Y);x.closePath();x.stroke()}}
const HUE=[CORAL,CORAL,AMBER,AMBER, BLUE,BLUE,AMBER,AMBER, CORAL,CORAL,CORAL,CREAM, CREAM,BLUE,BLUE,CREAM];
const NAME=['Kick','Deep kick','Snare','Clap','Closed hat','Open hat','Rim','Snap','Low tom','Middle tom','High tom','Cowbell','Shaker','Ride','Crash','Boom'];
const rich=c=>c===CORAL?[255,62,44]:c===AMBER?[255,170,20]:c===BLUE?[24,150,255]:c;
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),rgb=(c,a=1)=>`rgba(${c.map(v=>Math.round(v)).join(',')},${a})`,INK=[9,8,16],WHITE=[255,250,236];
let W=1,H=1,D=1,bg=null,take=0,kit=0,pads=[],keys=[],slab=null,bars=[],bar0=0,world=null,touched=false;const spr={};
// each kit has its own pad: soft skins for real drums, hard squares for the machine, clipped tin for the junkyard
const padR=s=>s*[.27,.045,-.15,.42,.14,.27][kit];
function rr(x,X,Y,w,h,r){if(r<0){r=-r;x.beginPath();x.moveTo(X+r,Y);x.lineTo(X+w-r*.45,Y);x.lineTo(X+w,Y+r*.45);x.lineTo(X+w,Y+h-r);x.lineTo(X+w-r,Y+h);x.lineTo(X+r*.45,Y+h);x.lineTo(X,Y+h-r*.45);x.lineTo(X,Y+r);x.closePath();return}x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function rad(x,X,Y,R,stops){const q=x.createRadialGradient(X,Y,0,X,Y,R);stops.forEach(([p,c])=>q.addColorStop(p,c));return q}
// every pad's rest and lit pictures are drawn once, so a hit costs one stamp
function dress(){const on=kit===MY;for(const k in spr)delete spr[k];pads.forEach(p=>{const m=on&&mine?mine[p.at]:null;p.c=m?m.c:on?DIM:LAYS[lay].hue[p.at];p.b=m;p.a0=p.a0||Mine.actor()});sprites(pads[0].s,pads[0].h)}
// the recordings become sixteen pads. Done again whenever they change
function fill(){mine=Mine.make(way);for(let at=0;at<8;at++){const id='B'+LAYS[lay].who[at];if(mine)BUF[id]={b:mine[at].buf,at:0};else delete BUF[id]}if(pads.length)dress()}
const DIM=[150,140,172];
function sprites(s,h=s){for(const c of new Set(pads.map(p=>p.c))){if(spr[c])continue;const m=s*.62,n=s+2*m,nh=h+2*m,r=padR(s),make=f=>{const k=mk(n*D,nh*D),x=k.getContext('2d');x.scale(D,D);f(x);return k},spill=(x,a)=>{x.fillStyle=rad(x,n/2,nh/2,n/2,[[0,rgb(c,a)],[.45,rgb(c,a*.55)],[.7,rgb(c,a*.18)],[1,rgb(c,0)]]);x.fillRect(0,0,n,nh)};
  const o=spr[c]={m,n,nh};o.spill=make(x=>spill(x,.75));
  o.rest=[make(x=>{rr(x,m,m,s,h,r);x.fillStyle=rad(x,n/2,nh/2,s*.75,[[0,rgb(mix(rich(c),INK,c===CREAM?.66:.56))],[.55,rgb(mix(rich(c),INK,c===CREAM?.72:.65))],[1,rgb(mix(rich(c),INK,c===CREAM?.8:.78))]]);x.fill()}),
    make(x=>{for(const [d,a] of [[.05,.05],[.032,.12],[.016,.27]]){rr(x,m-s*d,m-s*d,s*(1+2*d),h+2*s*d,r+s*d);x.fillStyle=rgb(c,a);x.fill()}rr(x,m,m,s,h,r);const q=x.createLinearGradient(0,m,0,m+s);q.addColorStop(0,'#201d2b');q.addColorStop(1,'#12101a');x.fillStyle=q;x.fill()}),
    make(x=>{rr(x,m,m,s,h,r);x.fillStyle=rad(x,n/2,nh/2,s*.8,[[0,rgb(mix(mix([128,122,140],rich(c),.6),INK,.42))],[1,rgb(mix(mix([128,122,140],rich(c),.55),INK,.62))]]);x.fill()})];
  o.lit=[make(x=>{rr(x,m,m,s,h,r);x.fillStyle=rad(x,n/2,nh/2,s*.72,[[0,rgb(mix(c,WHITE,c===CREAM?.6:.88))],[.38,rgb(mix(c,WHITE,.26))],[1,rgb(c===CREAM?[236,196,150]:c)]]);x.fill()}),
    make(x=>{for(const [d,a] of [[.10,.35],[.07,.6],[.045,1]]){rr(x,m-s*d,m-s*d,s*(1+2*d),h+2*s*d,r+s*d);x.fillStyle=rgb(mix(c,WHITE,a>.9?.45:.05),a);x.fill()}rr(x,m,m,s,h,r);x.fillStyle='#0e0c15';x.fill();x.save();x.clip();for(const [vx,vy] of [[0,1],[0,-1],[1,0],[-1,0]]){const q=x.createLinearGradient(n/2-vx*s/2,n/2-vy*s/2,n/2,n/2);q.addColorStop(0,rgb(c,.62));q.addColorStop(.35,rgb(c,.26));q.addColorStop(1,rgb(c,0));x.fillStyle=q;x.fillRect(m,m,s,s)}x.restore()}),null];
  o.drop=make(x=>{x.fillStyle=rad(x,n/2,nh/2,n/2,[[0,rgb(WHITE)],[.09,rgb(mix(c,WHITE,.7))],[.24,rgb(mix(c,WHITE,.12))],[.48,rgb(c,.85)],[.75,rgb(c,.25)],[1,rgb(c,0)]]);x.fillRect(0,0,n,nh)})}}
function layout(){const wide=W>H*1.05,safe=Math.max(10,Math.min(W,H)*.022);let P,x0,y0,k;
  if(wide){P=Math.min(H-safe*2,W*.72,(W-66-safe*1.8)/1.312);k=Math.max(46,P*.092);slab={w:P+3.36*k+safe*.8,h:P};slab.x=W-68-slab.w;slab.y=(H-P)/2;x0=slab.x+3.36*k+safe*.8;y0=slab.y}
  else{P=Math.min(W-safe*2,H*.7);k=Math.max(44,P*.088);slab={w:P,h:P+3*k+safe*.8};slab.x=(W-P)/2;slab.y=H-safe-slab.h;x0=slab.x;y0=slab.y+3*k+safe*.8}
  const pad=P*.026,gap=P*.024,s=(P-2*pad-3*gap)/4;const N8=kit===MY,h=N8?2*s+gap:s,was=pads;pads=[];for(let i=0;i<(N8?8:16);i++)pads.push({i:LAYS[lay].who[i],at:i,x:x0+pad+(i%4)*(s+gap),y:N8?y0+pad+(1-(i>>2))*(h+gap):y0+pad+(3-(i>>2))*(s+gap),s,h,c:LAYS[lay].hue[i],t:-9,v:0,fx:.5,fy:.5,held:0});   // the kid's own sounds get eight tall pads, everything else sixteen square ones
  if(was.length){for(const f of fingers.values())if(f.p)f.p=null;lastPad=null}

  const kx=slab.x+safe*.8,ks=k*1.02;const ki=[0,1,2,3,4,5].map(i=>[i%3,i/3|0]);keys=ki.map(([c,q])=>wide?{x:kx+c*(ks+k*.09),y:slab.y+P-pad-ks-(1-q)*(ks+k*.09),s:ks}:{x:slab.x+pad+q*k*1.02,y:slab.y+pad+c*k*1.02,s:k*.95});
  const nb=SL.length,lw=(3.24*k-(nb-1)*k*.1)/nb,lh=(3*k-(nb-1)*k*.08)/nb;bars=SL.map((_,i)=>wide?{i,up:true,x:kx+i*(lw+k*.1),y:slab.y+pad,w:lw,h:P-2*pad-2*ks-k*.09-gap*1.6}:{i,up:false,x:slab.x+pad+2*k+gap,y:slab.y+pad+i*(lh+k*.08),w:P-2*pad-2*k-gap,h:lh});
  world=wide?{x:slab.x*.1,y:H*.62,R:H*.36}:{x:W*.36,y:slab.y*.72,R:Math.min(W*.42,slab.y*.62)};dress();
  [...document.getElementById('kits').children].forEach((b,i)=>Object.assign(b.style,{left:keys[i].x+'px',top:keys[i].y+'px',width:keys[i].s+'px',height:keys[i].s+'px'}))}
function ridge(x,y,a,f,p){x.beginPath();x.moveTo(-5,H+5);for(let X=-5;X<=W+5;X+=4)x.lineTo(X,y-a*(.6*Math.sin(X/H*f+p)+.3*Math.sin(X/H*f*2.3+p*2)+.1*Math.sin(X/H*f*5+p)));x.lineTo(W+5,H+5);x.closePath()}
let hills=null;
function size(){W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1,Math.sqrt(3.4e6/(W*H)));cv.width=Math.round(W*D);cv.height=Math.round(H*D);layout();bg=mk(W*D,H*D);const x=bg.getContext('2d');x.scale(D,D);
  let q=x.createLinearGradient(0,0,0,H);q.addColorStop(0,'#07060f');q.addColorStop(.6,'#141027');q.addColorStop(1,'#1d1530');x.fillStyle=q;x.fillRect(0,0,W,H);let sd=7;const r=()=>(sd=sd*16807%2147483647)/2147483647;for(let i=0;i<120;i++){x.fillStyle=`rgba(255,240,220,${.08+.3*r()})`;x.fillRect(r()*W,r()*H*.8,1.3,1.3)}
  const w=world,lx=w.x-w.R*.7,ly=w.y-w.R*.72;x.fillStyle=rad(x,lx,ly,w.R*1.7,[[0,'rgba(255,196,150,.5)'],[.3,'rgba(214,120,130,.2)'],[1,'rgba(120,70,140,0)']]);x.fillRect(0,0,W,H);
  x.fillStyle=rad(x,w.x+w.R*.35,w.y+w.R*.35,w.R*1.4,[[0,'#0b0916'],[.7,'#17122a'],[1,'#3b2748']]);x.beginPath();x.arc(w.x,w.y,w.R,0,TAU);x.fill();
  x.save();x.beginPath();x.arc(w.x,w.y,w.R,0,TAU);x.clip();x.translate(w.x,w.y);x.rotate(-.35);for(const [y,h,a] of [[-.7,.16,.10],[-.38,.12,.08],[-.1,.22,.09],[.3,.13,.07],[.58,.2,.06]]){q=x.createLinearGradient(0,w.R*y,0,w.R*(y+h));q.addColorStop(0,'rgba(255,190,170,0)');q.addColorStop(.2,`rgba(255,190,170,${a})`);q.addColorStop(1,'rgba(255,190,170,0)');x.fillStyle=q;x.fillRect(-w.R,w.R*y,w.R*2,w.R*h)}x.restore();
  x.fillStyle='rgba(255,226,196,.95)';x.beginPath();x.arc(w.x,w.y,w.R,0,TAU);x.arc(w.x+w.R*.014,w.y+w.R*.015,w.R*.984,0,TAU,true);x.fill('evenodd');
  // the ground, two layers sinking into haze
  const gy=W>H?H*.86:slab.y+slab.h*.05;for(const [dy,c0,p] of [[0,'#2a1c38',.4],[H*.06,'#130d1f',2.1]]){ridge(x,gy+dy,H*.022,3.2,p);x.fillStyle=c0;x.fill()}
  // the machine
  const S=slab,R0=Math.min(S.w,S.h)*.03;x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=30*D;x.shadowOffsetY=10*D;rr(x,S.x,S.y,S.w,S.h,R0);q=x.createLinearGradient(S.x,S.y,S.x+S.w,S.y+S.h);q.addColorStop(0,'#1b1726');q.addColorStop(1,'#0c0a13');x.fillStyle=q;x.fill();x.restore();rr(x,S.x+.75,S.y+.75,S.w-1.5,S.h-1.5,R0);q=x.createLinearGradient(S.x,S.y,S.x+S.w*.7,S.y+S.h*.7);q.addColorStop(0,'rgba(255,210,180,.42)');q.addColorStop(.6,'rgba(255,210,180,.05)');q.addColorStop(1,'rgba(255,210,180,0)');x.strokeStyle=q;x.lineWidth=1.5;x.stroke();
  const im=x.getImageData(0,0,bg.width,bg.height),d=im.data;for(let i=0;i<d.length;i+=4){const n=(Math.random()-.5)*11;d[i]+=n;d[i+1]+=n;d[i+2]+=n}x.putImageData(im,0,0)}
const ICON={0:["##............##", ".##..........##.", "...##......##...", ".....##..##.....", "..############..", ".##...####...##.", ".##..........##.", "..############..", ".##############.", ".##############.", ".##############.", ".##############.", ".##############.", "..############..", "................"],
1:[".####.####.####.", ".####.####.####.", ".####.####.####.", ".####.####.####.", "................", ".####.####.####.", ".####.####.####.", ".####.####.####.", ".####.####.####.", "................", ".####.####.####.", ".####.####.####.", ".####.####.####.", ".####.####.####.", "................"],
2:["..........##....",".......####.#...","....####..###...",".####..####.....",".#.####.........",".###............","..############..","..############..","..##.##..##.##..","..##.##..##.##..","..##.##..##.##..","..##.##..##.##..","..##.##..##.##..","...##########...","...##########..."],
3:["................","......##........","......##.##.....","...##.##.##.....","...##.##.##.....","...##.##.##.##..","...##.##.##.##..","...##.##.##.##..","...########.##..","##.###########..","##############..",".#############..","..###########...","...#########....","....#######....."],
4:["################", "################", ".##....##....##.", ".##....##....##.", ".##..######..##.", ".##.########.##.", ".##.########.##.", ".##.########.##.", ".##.########.##.", ".##..######..##.", ".##...####...##.", ".##..........##.", ".##..........##.", "####........####", "####........####"]};
function mic(x,X,Y,u,c){x.strokeStyle=x.fillStyle=c;x.lineWidth=u*.2;x.lineCap='round';rr(x,X-u*.42,Y-u*1.15,u*.84,u*1.45,u*.42);x.fill();x.beginPath();x.arc(X,Y-u*.1,u*.78,.12,Math.PI-.12);x.moveTo(X,Y+u*.7);x.lineTo(X,Y+u*1.15);x.stroke()}
function glyph(k,on){const {x,y,s}=keys[k],a=on?1:.78,c=rgb(on?WHITE:[190,184,205],a);rr(g,x,y,s,s,s*.16);g.fillStyle=on?'#4a3658':'#231d2d';g.fill();if(on){g.fillStyle=rgb(CORAL);g.fillRect(x+s*.3,y+s*.86,s*.4,Math.max(2,s*.045))}
  if(k===MY){const c0=Mine.first();if(!c0){mic(g,x+s/2,y+s*.47,s*.2,c);return}const im=Mine.draw(c0,8,0);if(im){const z=s*1.29;g.imageSmoothingEnabled=true;g.globalAlpha=on?1:.85;g.drawImage(im,x+s/2-z*.5,y+s*.47-z*.636,z,z);g.globalAlpha=1}return}
  g.fillStyle=c;
  {const u2=Math.max(1,Math.round(s*.62*D/16))/D,X0=Math.round((x+s/2-8*u2)*D)/D,Y0=Math.round((y+s*.46-7.5*u2)*D)/D;ICON[k].forEach((l,j)=>[...l].forEach((c,i)=>{if(c==='#')g.fillRect(X0+i*u2,Y0+j*u2,u2+.02,u2+.02)}));}}
// ---------- the hand ----------
const fingers=new Map(),ROLL=.15;
function at(X,Y){let b=null,m=1e9;for(const p of pads){const d=Math.max(Math.abs(X-p.x-p.s/2),Math.abs(Y-p.y-p.h/2)-(p.h-p.s)/2);if(d<m){m=d;b=p}}return m<b.s*.56?b:null}
// nothing recorded yet: the pads sleep and one of them is a mic. In the app it opens Record
function toRecord(){const P=Mine.app();if(P)setTimeout(()=>P.show('record'),0);else if(window.pretend)window.pretend()}
const asleep=()=>kit===MY&&!mine;
function hit(p,v,t,auto){if(asleep())return;play(p.i,t,v);if(!auto){lastPad=p;p.real=t;if(t-lastHit>.03)learn(t)}const e=val[1];if(e>.03&&FAM[p.i])for(let k=1,w=v*Math.min(1,e*1.6)*.8;k<9&&w>.06;k++,w*=.18+.5*e){const u=w;later.push([t+k*gapT,()=>{p.et=T();p.ev=u}])}if(!FAM[p.i])later.push([t,()=>shoved=T()]);const f=()=>{p.t=T();p.v=v;p.a=Math.random()*4;if(p.b)Mine.sing(p.a0,p.t,p.at%4)};if(t>now()+.012)later.push([t,f]);else f();touched=true}
const later=[];
// the menu opened, or the app was left: let go of everything, also what is already lined up to sound
const alive=new Set();
function hush2(){[...fingers.keys()].forEach(drop);fingers.clear();for(let i=0;i<4;i++){held[i]=0}loopSrc=null;snap=null;later.length=0;if(set===1)sv.fill(0);for(const n of alive)try{n.stop()}catch(e){}alive.clear()}
window.echoPlay={pause:hush2,resume(){}};
// a slider moves by as much as the finger does, from wherever it was, so a stray touch never makes the sound jump. A plain tap on the track glides there.
const ends=b=>b.up?{e:b.w*.3,i:b.w*1.06}:{e:b.h*.3,i:b.h*1.05};   // i is the room its picture takes
function span(b){const {e,i}=ends(b);return b.up?{a:b.y+b.h-e,z:b.y+i+e}:{a:b.x+i+e,z:b.x+b.w-e}}
function grab(id,X,Y){const b=bars.find(b=>X>=b.x-3&&X<=b.x+b.w+3&&Y>=b.y-3&&Y<=b.y+b.h+3);if(!b)return false;const {a,z}=span(b),q=b.up?Y:X;fingers.set(id,{p:null,bar:b.i});const k=(q-a)/(z-a),near=Math.abs(k-sv[b.i])*Math.abs(z-a)<Math.min(b.w,b.h)*.55;fingers.get(id).off=near?sv[b.i]-k:0;held[b.i]=1;drag(id,X,Y);if(set===0&&ctx){if(b.i===1){sFrom=sTo=sv[1];scratchStart();sFrom=sTo=sv[1]}}return true}
function drag(id,X,Y){const f=fingers.get(id),b=bars[f.bar],{a,z}=span(b);let v=cl(((b.up?Y:X)-a)/(z-a)+f.off);const h=SL[b.i].home;if(set===1&&Math.abs(v-h)<.045)v=h;sv[b.i]=v;moved[b.i]=T();if(set===0){if(b.i===1)sTo=v;if(b.i===2&&ctx&&v>.04)catchStart()}}
const moved=[-9,-9,-9,-9];function drop(id){const f=fingers.get(id);if(f&&f.bar!==undefined)letGo(f.bar);fingers.delete(id)}
function press(id,X,Y){if(grab(id,X,Y))return;const p=at(X,Y);if(!p||asleep()){if(p)toRecord();fingers.set(id,{p:null});return}const fx=cl((X-p.x)/p.s),fy=cl((Y-p.y)/p.h);let v=.95;if(take===2){const d=Math.max(Math.abs(fx-.5),Math.abs(fy-.5))*2;v=.95-.68*d*d}p.fx=fx;p.fy=fy;const t=now();hit(p,v,t);fingers.set(id,{p,next:t+2*ROLL,n:0});p.held=T()}
function slide(id,X,Y){const f=fingers.get(id);if(!f)return;if(f.bar!==undefined){drag(id,X,Y);return}const p=at(X,Y);if(p&&p!==f.p){press(id,X,Y);return}if(p){p.fx=cl((X-p.x)/p.s);p.fy=cl((Y-p.y)/p.h)}}
setInterval(()=>{if(!ctx||ctx.state!=='running')return;tickSet();if(take!==1)return;for(const f of fingers.values())if(f.p)while(f.next<now()+.05){hit(f.p,.45+.5*cl(f.n/7),f.next);f.next+=ROLL;f.n++}},20);
cv.addEventListener('pointerdown',e=>{e.preventDefault();wake();const a=[e.pointerId,e.clientX,e.clientY];if(ctx.state==='running')press(...a);else{fingers.set(a[0],{p:null});ctx.onstatechange=()=>{if(ctx.state==='running'){ctx.onstatechange=null;const still=fingers.has(a[0]);press(...a);if(!still)fingers.delete(a[0])}}}});
addEventListener('pointermove',e=>{if(fingers.has(e.pointerId))slide(e.pointerId,e.clientX,e.clientY)});for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>drop(e.pointerId));addEventListener('blur',()=>[...fingers.keys()].forEach(drop));
const KEYS='zxcvasdfqwer1234';addEventListener('keydown',e=>{const i=KEYS.indexOf(e.key.toLowerCase());if(i<0||e.repeat||e.metaKey||e.ctrlKey)return;wake().resume().then(()=>{const p=pads[i];if(p)press('k'+i,p.x+p.s/2,p.y+p.s/2)})});addEventListener('keyup',e=>fingers.delete('k'+KEYS.indexOf(e.key.toLowerCase())));
// ---------- drawing ----------
const calm=matchMedia('(prefers-reduced-motion:reduce)');
function paint(){ease();const t=T(),a=now();for(let i=0;i<later.length;i++)if(later[i][0]<=a){const f=later.splice(i--,1)[0];if(a-f[0]<.3)f[1]()}
  g.setTransform(1,0,0,1,0,0);g.drawImage(bg,0,0);g.setTransform(D,0,0,D,0,0);const w=world;
  // the pads light the world: the side of the planet that faces them, and the ground
  const lamp=[];for(const p of pads){const L=p.v*Math.exp(-(t-p.t)/.24);if(L>.02)lamp.push([L,p])}
  g.globalCompositeOperation='lighter';if(lamp.length){g.save();g.beginPath();g.rect(0,0,W,H);g.rect(slab.x,slab.y,slab.w,slab.h);g.clip('evenodd');g.save();g.beginPath();g.arc(w.x,w.y,w.R,0,TAU);g.clip();for(const [L,p] of lamp){const ang=Math.atan2(p.y+p.s/2-w.y,p.x+p.s/2-w.x),X=w.x+Math.cos(ang)*w.R,Y=w.y+Math.sin(ang)*w.R;g.fillStyle=rad(g,X,Y,w.R*1.5,[[0,rgb(p.c,.62*L)],[.4,rgb(p.c,.22*L)],[1,rgb(p.c,0)]]);g.fillRect(w.x-w.R,w.y-w.R,w.R*2,w.R*2)}g.restore();
    g.lineWidth=3;for(const [L,p] of lamp){const ang=Math.atan2(p.y+p.s/2-w.y,p.x+p.s/2-w.x);g.strokeStyle=rgb(mix(p.c,WHITE,.35),L);g.beginPath();g.arc(w.x,w.y,w.R-1.5,ang-.5,ang+.5);g.stroke()}g.restore()}
  g.globalCompositeOperation='source-over';
  const glowK=1,size=1.35+.45*big(),spill=()=>{g.globalCompositeOperation='lighter';for(const p of pads)if(p.L>.03){const o=spr[p.c];g.globalAlpha=cl(p.L*[.55,1,.5][take]*glowK);const n=o.n*size,nh=n+(p.h-p.s)*size;g.drawImage(o.spill,p.x+p.s/2-n/2,p.y+p.h/2-nh/2,n,nh)}g.globalAlpha=1;g.globalCompositeOperation='source-over'};if(take===1)spill();
  for(const p of pads){const o=spr[p.c],age=t-p.t;const s=big();let L=p.v*Math.exp(-Math.max(0,age-.03)/([.17,.2,.3][take]*(p.b?1.9:1)*(s>0?1+2.2*s:1+.6*s)));L=Math.max(L,(p.ev||0)*.8*Math.exp(-(t-(p.et||-9))/.12));p.dim=FAM[p.i]?val[2]*cl(1-(t-shoved-.12-.16*val[2])/(.14+.3*val[2]))*(t-shoved<.9?1:0):0;const down=[...fingers.values()].some(f=>f.p===p);if(down)L=Math.max(L,[.34,.3,.3][take]);if(!touched&&p.i===0&&!asleep()){const u=(t%1.5);L=Math.max(L,.6*Math.exp(-u/.13)*(u>=0)+(u>.26?.45*Math.exp(-(u-.26)/.16):0))}
    p.L=L;const k=1-(calm.matches?0:(down?.03:0)+.045*Math.exp(-age/.05)*p.v),n=o.n*k,nh=o.nh*k,X=p.x+p.s/2-n/2,Y=p.y+p.h/2-nh/2;g.drawImage(o.rest[take],X,Y,n,nh);
    if(L>.015){if(take<2){g.globalAlpha=cl(L*1.08)*(p.b?.8:1);g.drawImage(o.lit[take],X,Y,n,nh);g.globalAlpha=1}else{g.save();rr(g,p.x,p.y,p.s,p.h,padR(p.s));g.clip();const z=o.n*(.75+.75*p.v)*(1+.25*cl(age*4));g.globalAlpha=cl(L*1.15);g.drawImage(o.drop,p.x+p.fx*p.s-z/2,p.y+p.fy*p.h-z/2,z,z);g.globalAlpha=1;g.restore()}}}
  if(take!==1)spill();
  const rest=1+.42*big();for(const p of pads){if(p.dim>.02){rr(g,p.x-1,p.y-1,p.s+2,p.s+2,padR(p.s));g.fillStyle=rgb(INK,.82*p.dim);g.fill()}const age=t-p.t,k=rest*(1-.45*(p.dim||0))*(1+.22*p.v*Math.exp(-age/.12)*(calm.matches?0:1)),X=p.x+p.s/2,Y=p.y+p.s/2;g.save();if(kit===MY){g.restore();continue}rr(g,p.x,p.y,p.s,p.h,padR(p.s));g.clip();look(g,p.i,X,Y,p.s*k,p.L>.32&&take!==1?rgb(mix(rich(p.c),INK,.72),.95):rgb(mix(p.c,WHITE,.22+.4*cl(p.L*2)),(.82+.18*cl(p.L*2))*(1-.6*(p.dim||0))),p.s*.026);
    const ea=t-(p.et||-9);if(ea<.3){const u=ea/.3,q=p.s*(.2+.36*u);rr(g,X-q,Y-q,2*q,2*q,p.s*.08);g.strokeStyle=rgb(WHITE,(1-u)*cl(p.ev*1.6));g.lineWidth=p.s*.022;g.stroke()}g.restore()}
  if(kit===MY){for(const p of [...pads].reverse())if(p.b){const q=p.s*.92*p.b.size,a=(t-p.t)/.34,up=calm.matches||a<0||a>1?0:4*a*(1-a)*p.v;buddy(p,p.x+p.s/2,p.y+p.h-q/2-p.s*.09-up*(p.h-q-p.s*.27),t)}}   // last, so a jump can leave its pad
  if(asleep()){const a=pads[1],b=pads[6],q=(a.x+b.x+b.s)/2,r=(a.y+b.y+b.h)/2;const u=a.s*.42,k=.5+.5*Math.sin(t*2.2);g.fillStyle=rad(g,q,r,u*3,[[0,rgb(CORAL,.22+.16*k)],[1,rgb(CORAL,0)]]);g.fillRect(q-u*3,r-u*3,u*6,u*6);mic(g,q,r,u,rgb(mix(INK,WHITE,.82+.18*k)))}
  bars.forEach(b=>slider(b,t));keys.forEach((_,k)=>glyph(k,k===kit))}
// a buddy on its pad: as big as its sound is deep. Whole steps of the pixel grid when there is room, so its edges stay clean
function buddy(p,X,Y,t){if(!p.b)return;const f=Mine.act(p.a0,t),on=cl(p.L*1.9),u=p.s*D/72*Math.min(.96,p.b.size*.92*(1+.3*big()));let z=u;if(u>=2.6)z=Math.min(Math.round(u),Math.floor(p.s*D/72*.88));const w=Mine.N*z/D,dx=Math.round((X-w*.5)*D)/D,dy=Math.round((Y-w*.636)*D)/D;g.imageSmoothingEnabled=z!==Math.round(z);
  if(p.dim>.02){const q=66*z/D;rr(g,X-q/2,Y-q/2,q,q,q*.2);g.fillStyle=rgb(INK);g.fill()}   // solid behind a dimmed buddy
  g.globalAlpha=1-.6*(p.dim||0);const a=Mine.draw(p.c,f,0),b=on>.03&&Mine.draw(p.c,f,1);if(a)g.drawImage(a,dx,dy,w,w);if(b){g.globalAlpha=on;g.drawImage(b,dx,dy,w,w)}g.globalAlpha=1;g.imageSmoothingEnabled=true}
function slider(b,t){const v=sv[b.i],h=SL[b.i].home,HC=SL[b.i].c,{a:sa,z:sz}=span(b),P=u=>b.up?[b.x+b.w/2,sa+(sz-sa)*u]:[sa+(sz-sa)*u,b.y+b.h/2],th=Math.min(b.w,b.h)*.15,lit=cl(1-(t-moved[b.i])/.6);icon(b,Math.abs(v-h)>.005);
  const [x0,y0]=P(0),[x1,y1]=P(1),[hx,hy]=P(h),[X,Y]=P(v);g.lineCap='round';g.strokeStyle='#050409';g.lineWidth=th;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
  const NT=set?4:10;for(let i=0;i<=NT;i++){const [a,c]=P(set?(i?.06+.94*(i-1)/4+.04:0):i/10),on=set?i===0:Math.abs(i/10-h)<.02,q=Math.min(b.w,b.h)*(on?.42:.32),q0=Math.min(b.w,b.h)*.2;g.strokeStyle=on?'rgba(255,240,215,.75)':'rgba(255,240,215,.2)';g.lineWidth=2;g.lineCap='butt';g.beginPath();for(const m of [-1,1]){if(b.up){g.moveTo(a+m*q0,c);g.lineTo(a+m*q,c)}else{g.moveTo(a,c+m*q0);g.lineTo(a,c+m*q)}}g.stroke()}
  if(Math.abs(v-h)>.005){g.lineCap='round';g.strokeStyle=rgb(HC);g.lineWidth=th*.55;g.beginPath();g.moveTo(hx,hy);g.lineTo(X,Y);g.stroke();g.globalCompositeOperation='lighter';g.strokeStyle=rgb(HC,.18+.2*lit);g.lineWidth=th*2;g.stroke();g.globalCompositeOperation='source-over'}
  const m=Math.min(b.w,b.h),cw=b.up?m*.92:m*.56,ch=b.up?m*.56:m*.92;rr(g,X-cw/2,Y-ch/2,cw,ch,m*.09);g.fillStyle='#0a0810';g.save();g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=10*D;g.shadowOffsetY=4*D;g.fill();g.restore();rr(g,X-cw/2,Y-ch/2,cw,ch,m*.09);g.fillStyle='#4a3b58';g.fill();g.strokeStyle=rgb(mix(CREAM,HC,lit));g.lineWidth=Math.max(3,m*.05);g.lineCap='round';g.beginPath();if(b.up){g.moveTo(X-cw*.32,Y);g.lineTo(X+cw*.32,Y)}else{g.moveTo(X,Y-ch*.32);g.lineTo(X,Y+ch*.32)}g.stroke()}
// what each slider does, drawn: a small drum by a big one, a wave with its top bitten off, a sound with rings around it
function icon(b,on){const m=Math.min(b.w,b.h),X=b.x+(b.up?b.w/2:m*.5),Y=b.y+(b.up?m*.45:b.h/2),u=m*.3,c=on?rgb(SL[b.i].c):set?rgb(mix(SL[b.i].c,INK,.35)):'rgba(215,205,225,.6)';if(set===1){look(g,[8,11,2,12][b.i],X,Y,m*[1.5,1.5,1.05,1.9][b.i],c,Math.max(2,m*.045));return}
  g.strokeStyle=g.fillStyle=c;g.lineCap='butt';g.lineWidth=Math.max(2,m*.055);g.beginPath();
  if(b.i===0)for(const [x,q] of [[-1.0,.44],[-.13,.27],[.42,.17],[.8,.11],[1.08,.07]]){g.beginPath();g.arc(X+x*u,Y,q*u,0,TAU);g.fill()}   // one drum, hit again and again, closer and closer
  if(b.i===1){const R=u*1.05;g.arc(X,Y,R,0,TAU);g.fill();g.strokeStyle=g.fillStyle='#17131f';g.lineWidth=Math.max(1.5,m*.03);g.beginPath();g.arc(X,Y,R*.76,0,TAU);g.stroke();g.beginPath();g.arc(X,Y,R*.42,0,TAU);g.fill();g.fillStyle=c;g.beginPath();g.arc(X,Y,R*.27,0,TAU);g.fill();g.fillStyle='#17131f';g.beginPath();g.arc(X,Y,R*.08,0,TAU);g.fill();
    g.strokeStyle='#17131f';g.lineWidth=m*.13;g.beginPath();g.moveTo(X+R*1.2,Y-R*1.05);g.lineTo(X+R*.62,Y+R*.35);g.stroke();g.strokeStyle=c;g.lineWidth=m*.06;g.lineCap='round';g.stroke()}   // a record with the arm on it
  if(b.i===2){g.lineWidth=Math.max(2,m*.06);const n=60;for(let k=0;k<=n;k++){const w=k/n,a2=.4+w*TAU*1.7,q=u*(1.12-.86*w);g.lineTo(X+Math.cos(a2)*q,Y+Math.sin(a2)*q)}g.lineJoin='round';g.stroke()}   // round and round, tighter and tighter
  return}
function oldIcon(b,on){const m=Math.min(b.w,b.h),X=b.x+(b.up?b.w/2:m*.5),Y=b.y+(b.up?m*.45:b.h/2),u=m*.3,c=on?rgb(JOBS[b.i].c):'rgba(215,205,225,.6)';g.strokeStyle=c;g.fillStyle=c;g.lineWidth=Math.max(2,m*.05);g.lineCap='butt';g.lineJoin='miter';g.beginPath();
  if(b.i===0){const d=(x,y,r)=>{g.moveTo(x+r,y);g.ellipse(x,y,r,r*.4,0,0,TAU);g.moveTo(x-r,y);g.lineTo(x-r,y+r*.9);g.ellipse(x,y+r*.9,r,r*.4,0,Math.PI,0,true);g.lineTo(x+r,y)};if(b.up){d(X,Y-u*.85,u*.85);d(X,Y+u*.72,u*.34)}else{d(X-u*.95,Y+u*.25,u*.32);d(X+u*.35,Y-u*.2,u*.8)}}
  if(b.i===1)for(let k=0;k<4;k++){const q=u*(.62-.14*k),x=X-u*1.05+u*.78*k;g.globalAlpha=1-.2*k;g.rect(x-q/2-u*.1,Y-q/2,q,q);g.stroke();g.beginPath()}g.globalAlpha=1;
  if(b.i===2){g.strokeStyle=on?rgb(CORAL):c;g.lineWidth*=1.5;g.arc(X,Y-u*.42,u*.72,0,TAU);g.moveTo(X+u*.3,Y-u*.42);g.arc(X,Y-u*.42,u*.3,0,TAU);g.stroke();g.fillStyle=c;for(const [k,h] of [[-1.05,.75],[-.35,.22],[.35,.22],[1.05,.75]])g.fillRect(X+k*u-u*.24,Y+u*(1.15-h),u*.48,u*h);g.beginPath()}g.stroke()}
// the four drummers stay ready: open the page with ?s=2
function pick(i){set=i;SL=SETS[i];sv=SL.map(j=>j.home);held.fill(0);fingers.clear();loopSrc=null;size()}
function go(i){take=i;fingers.clear()}
const kd=document.getElementById('kits');KITS.forEach(([,n],i)=>{const b=document.createElement('button');b.setAttribute('aria-label',n);const f=()=>{if((kit===MY)!==(i===MY)){kit=i;layout()}else{kit=i;dress()}[...kd.children].forEach((c,k)=>c.setAttribute('aria-pressed',String(k===i)));wake().resume().then(()=>{if(!asleep())hit(pads.find(p=>i===MY?p.at===0:p.i===2),.9,now())})};b.addEventListener('click',f);b.setAttribute('aria-pressed',String(i===0));kd.append(b)});
Mine.load(fill);addEventListener('resize',size);size();go(Math.max(0,Math.min(2,(+new URLSearchParams(location.search).get('i')||1)-1)));(function loop(){requestAnimationFrame(loop);paint()})();
