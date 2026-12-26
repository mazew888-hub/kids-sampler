'use strict';
// ECHO POP, BUILD A SONG. A sample, not in the app. A brick is a loop a buddy already plays. Snap bricks on the plate: left to right is time, up is more buddies at once.
// Buddies, bottom bar, speed meter, glow and old-TV glass are the Paint sample's own code (taken from the app); the background is the live Beats page's picture.
{
const $=i=>document.getElementById(i),cv=$('c'),PZ=parseFloat(getComputedStyle($('pz')).paddingTop)||0;
const COL=['#8B7FE8','#2FB6A8','#F07B4F','#E8679A','#5DA9E9','#8CC63F','#F2B233','#A56BD6'].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const INK=[[150,130,255],[60,220,200],[255,140,80],[255,110,170],[100,185,255],[155,225,70],[255,200,60],[190,120,255]];   // the buddies' colours as light
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
function dot(x,y,c,k=1){x|=0;y|=0;if(x<0||y<0||x>=L.W||y>=L.H)return;const i=(y*L.W+x)*4;for(let q=0;q<3;q++){const v=c[q]*k;if(v>I[i+q])I[i+q]=v}}
let veil=false;   // veil: draw every other pixel, so the hint brick is see-through
function put(x,y,r,g,b){if(veil&&(x+y&1)||x<0||y<0||x>=L.W||y>=L.H)return;const i=(y*L.W+x)*4;I[i]=r;I[i+1]=g;I[i+2]=b;I[i+3]=255}
function rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c[0],c[1],c[2])}
function lightOn(B,x,y,r,c,k){x/=2;y/=2;r/=2;const a=Math.max(0,Math.floor(x-r)),b=Math.min(L.gw-1,Math.ceil(x+r)),e=Math.max(0,Math.floor(y-r)),f=Math.min(L.gh-1,Math.ceil(y+r));
  for(let j=e;j<=f;j++)for(let i=a;i<=b;i++){if((i-x)*(i-x)+(j-y)*(j-y)>r*r+.3)continue;const o=(j*L.gw+i)*4;for(let q=0;q<3;q++){const v=Math.min(255,c[q]*k);if(v>B[o+q])B[o+q]=v}}}
// ---------- the loops the bricks hold. Stand-ins: in the app these are the kid's own, from Beats, Tunes, Paint and Jam. 8 steps, step -> notes ----------
const LOOPS=[
  {v:'c',n:{0:[48],3:[48],4:[45],6:[43]},len:1.6,vol:.4},                                  // purple: low tune
  {v:'m',n:{0:[76],2:[79],3:[81],5:[79],6:[76],7:[74]},len:1.4,vol:.34},                     // teal: the tune
  {v:'boom',n:{0:[0],3:[0],4:[0]},vol:.46},                                                  // orange: boom
  {v:'clap',n:{2:[0],6:[0],7:[0]},vol:.5},                                                 // pink: clap
  {v:'o',n:{0:[60,64,67],4:[57,60,64]},len:3.7,vol:.17},                                    // blue: singing
  {v:'h',n:{0:[72],1:[76],2:[79],3:[84],4:[81],5:[79],6:[76],7:[79]},len:1.2,vol:.27}],     // green: sparkle
 N=6,PARTS=8,REP=2,STEPS=8,PLAN=[1,2,3,4,1,6,6,1];   // PLAN: the shape of a song. Start small, grow, hush, BIG, one buddy says goodbye. Any buddy fits any slot
const SET={plan:1};
// ---------- layout ----------
const L={};let I,G;
function layout(){
  const h=innerHeight,w=Math.min(innerWidth,Math.round(h*.78)),phone=w<600,dpr=Math.min(devicePixelRatio||1,phone?3:2),st=$('stage').style;st.width=w+'px';st.height=h+'px';st.left=Math.round((innerWidth-w)/2)+'px';st.top=0;
  L.w=w;L.h=h;L.dpr=dpr;L.cell=Math.max(1,Math.round((phone?1.5:2)*dpr));L.p=L.cell/dpr;L.W=Math.ceil(w/L.p);L.H=Math.ceil(h/L.p);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  const u=L.u=L.H/563;L.cw=Math.floor((L.W-14)/PARTS);L.x0=Math.round((L.W-L.cw*PARTS)/2);L.bw=L.cw-2;L.bh=Math.round(32*u);L.y0=Math.round(374*u);
  L.sz=Math.min(Math.round(38*u),Math.floor((L.W-12)/N)-5);L.pitch=Math.min(Math.round(L.sz*1.35),Math.floor((L.W-10)/N));L.px=Math.round((L.W-L.pitch*(N-1)-L.sz)/2);L.py=Math.round(395*u);L.th=Math.round(17*u);L.ty=L.py+L.sz+2;
  I=new Uint8Array(L.W*L.H*4);L.gw=L.W>>1;L.gh=L.H>>1;G=new Uint8Array(L.gw*L.gh*4);barKey='';if(gl)sizeGL();for(const c of song)c.forEach((q,i)=>{q.y=i*L.bh;q.vy=0;q.down=true})}
const colX=c=>L.x0+c*L.cw+1,colAt=x=>clamp(Math.floor((x-L.x0)/L.cw),0,PARTS-1);
// ---------- sound: everything leaves through the app's ear guard ----------
const Snd=(()=>{let ctx=null,out=null,hush=null,noise=null,an=null,err='';const buf={},live=new Set(),FILES={c:[41,45,48],m:[72,75,78,81],o:[60,66],h:[65,72,79]};
  const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const files=Object.entries(FILES).flatMap(([v,l])=>l.map(m=>fetch(`../sounds/${v}${m}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>[v+m,b])));for(const f of files)f.catch(()=>{err='a sound did not load'});
  function graph(a){const o=a.createGain();o.gain.value=.62;const g=earGuard(a);o.connect(g.in);g.out.connect(a.destination);noise=a.createBuffer(1,a.sampleRate*.3,a.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return [o,g.out]}
  const decode=a=>Promise.all(files.map(f=>f.then(([k,b])=>new Promise((y,n)=>a.decodeAudioData(b.slice(0),y,n)).then(q=>{const d=q.getChannelData(0);let pk=0,s=0;for(const v of d)pk=Math.max(pk,Math.abs(v));while(s<d.length&&Math.abs(d[s])<pk*.05)s++;buf[k]={q,at:s/q.sampleRate,k:.8/pk}}))));
  function on(){if(!ctx){try{ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})}catch(e){err='no audio';return null}const [o,g]=graph(ctx);out=o;an=ctx.createAnalyser();an.fftSize=1024;g.connect(an);decode(ctx).catch(()=>{err='a sound did not load'})}if(ctx.state!=='running')ctx.resume().catch(()=>{});return ctx}
  // iPhones only allow sound from a finished tap, and the silent switch mutes web sound unless something plays on the media channel
  function hushStart(){if(!IOS)return;if(!hush){const n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),s=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));s(0,'RIFF');v.setUint32(4,36+n,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,'data');v.setUint32(40,n,true);b.fill(128,44);let q='';for(const c of b)q+=String.fromCharCode(c);hush=new Audio('data:audio/wav;base64,'+btoa(q));hush.loop=true;hush.setAttribute('playsinline','')}if(hush.paused)hush.play().catch(()=>{})}
  for(const t of ['touchend','pointerup','click'])addEventListener(t,()=>{on();hushStart()},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();hush&&hush.pause()}else hush&&hush.play().catch(()=>{})});
  function env(a,o,t,vol,len,dst){const g=a.createGain();g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+Math.max(.01,len-.12));g.gain.linearRampToValueAtTime(0,t+len);o.connect(g);g.connect(dst);if(a===ctx){live.add(g);o.onended=()=>live.delete(g)}return g}
  function drum(a,dst,k,t,vol){const g=a.createGain();g.connect(dst);if(a===ctx){live.add(g);setTimeout(()=>live.delete(g),900)}
    if(k==='boom'){const o=a.createOscillator();o.frequency.setValueAtTime(210,t);o.frequency.exponentialRampToValueAtTime(62,t+.12);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g);o.start(t);o.stop(t+.3);return}
    const n=a.createBufferSource(),f=a.createBiquadFilter();n.buffer=noise;f.type='bandpass';f.frequency.value=1500;f.Q.value=.9;g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol*.25,t+.012);g.gain.setValueAtTime(vol,t+.022);g.gain.exponentialRampToValueAtTime(.001,t+.17);n.connect(f);f.connect(g);n.start(t);n.stop(t+.2)}
  function note(a,dst,v,m,t,vol,len){const near=FILES[v].reduce((p,q)=>Math.abs(q-m)<Math.abs(p-m)?q:p),b=buf[v+near];if(!b)return;const s=a.createBufferSource();s.buffer=b.q;s.playbackRate.value=Math.pow(2,(m-near)/12);env(a,s,t,vol*b.k,len,dst);s.start(t,b.at);s.stop(t+len+.05)}
  function loop(a,dst,b,s,t,step,ring){const l=LOOPS[b],n=l.n[s];if(!n)return false;if(l.v==='boom'||l.v==='clap')drum(a,dst,l.v,t,l.vol);else for(const m of n)note(a,dst,l.v,m,t,l.vol,ring||l.len*step);return true}
  const play=(b,s,t,step,ring)=>on()&&ctx.state==='running'?loop(ctx,out,b,s,t,step,ring):false;
  // the snap: two bits of plastic. Higher up the stack, higher the snap
  function snap(h,vol=.5){if(!on()||ctx.state!=='running')return;const t=ctx.currentTime,f=420*Math.pow(2,[0,2,4,7,9,12][Math.min(5,h)]/12);for(const [k,d,v] of [[1,0,1],[2.1,.018,.45]]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(f*k*1.25,t+d);o.frequency.exponentialRampToValueAtTime(f*k,t+d+.02);g.gain.setValueAtTime(vol*v,t+d);g.gain.exponentialRampToValueAtTime(.001,t+d+.07);o.connect(g);g.connect(out);o.start(t+d);o.stop(t+d+.09)}}
  function stop(){if(!ctx)return;for(const g of live){g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setTargetAtTime(0,ctx.currentTime,.02)}live.clear()}
  const now=()=>ctx&&ctx.state==='running'?ctx.currentTime:null;
  return {on,play,snap,stop,now,graph,decode,loop,err:()=>err,peak:()=>{if(!an)return 0;const b=new Float32Array(1024);an.getFloatTimeDomainData(b);return Math.max(...b.map(Math.abs))}}})();
// ---------- the song ----------
const song=Array.from({length:PARTS},()=>[]),fly=[],junk=[],rings=[];let pick=2,clock=0,tempo=110,tf=110,playing=false,finished=false,lastTouch=-9,paused=false,glowT=-9,bowT=-9,lv=0,cheer=-9;
const step=()=>30/tempo,has=(c,b)=>song[c].some(q=>q.b===b),planOn=()=>SET.plan&&!finished,planDone=()=>planOn()&&PLAN.every((n,c)=>song[c].length>=n);
function add(c,b,yTop,quiet){if(has(c,b)){const q=song[c].find(q=>q.b===b);q.wig=clock;return false}const s=song[c],base=s.length*L.bh,h=yTop===undefined?base+L.bh*1.5:Math.max(base+6,L.y0-yTop-L.bh);s.push({b,y:h,vy:0,down:false,hit:-9,wig:-9,bump:0});if(!quiet)hear(c);return true}
function landed(c,i){const q=song[c][i];Snd.snap(i,.42);q.hit=clock;for(let k=0;k<=i;k++)song[c][k].bump=Math.min(3,1+(i-k)*.4);rings.push({x:colX(c)+L.bw/2,y:L.y0-i*L.bh,t:clock,c:INK[q.b],s:.35});if(planOn()&&song[c].length===PLAN[c])q.good=clock;if(planDone()&&cheer<0)cheer=clock}
function home(b,x,y){fly.push({b,x,y,t:clock})}
// ---------- playing. Song: every part twice round. Listening: the part you just touched keeps going round until you leave it alone ----------
let run=null;const Q=[];
const lastPart=()=>{for(let c=PARTS-1;c>=0;c--)if(song[c].length)return c;return -1},firstPart=()=>song.findIndex(c=>c.length);
function hear(c){if(playing)return;const t=Snd.now();if(t===null){if(Snd.on())waiting=c;return}if(!run)run={k:0,t:t+.12,c,until:STEPS};else{run.c=c;run.until=(Math.floor(run.k/STEPS)+2)*STEPS}}
let waiting=-1;
function start(){Snd.stop();run=null;Q.length=0;const a=firstPart();if(a<0){for(let i=0;i<N;i++)hopAt[i]=clock+i*.07;Snd.snap(2);return}const t=Snd.now();if(t===null){Snd.on();waiting=-2;return}playing=true;run={song:1,k:a*REP*STEPS,t:t+.12,end:(lastPart()+1)*REP*STEPS,prev:0}}
function halt(){playing=false;run=null;Q.length=0;Snd.stop()}
function sched(){const t=Snd.now();if(t===null)return;if(waiting!==-1){const w=waiting;waiting=-1;w===-2?start():hear(w)}
  while(run&&run.t<t+.12){const k=run.k,s=k%STEPS;
    if(run.song){run.end=(lastPart()+1)*REP*STEPS;if(k>=run.end){finale(run.t);return}}else if(k>=run.until){run=null;return}
    const c=run.song?Math.floor(k/(REP*STEPS)):run.c,hits=[];for(const q of song[c]||[])if(Snd.play(q.b,s,run.t,step()))hits.push(q.b);
    Q.push({t:run.t,k,c,s,hits,part:run.song&&k%(REP*STEPS)===0});run.t+=step();run.k++}}
// the last word: whoever is left plays its first note once more and lets it ring, then the whole build lights up and the buddies take a bow
function finale(t){const c=lastPart();for(const q of song[c]||[])Snd.play(q.b,0,t,step(),q.b===4?2.2:1.8);run={rest:1,t:1e9,k:0};Q.push({t,end:1,c,hits:(song[c]||[]).map(q=>q.b)})}
let cur=null,tray={b:-1};
function events(){const t=Snd.now();if(t===null)return;while(Q.length&&Q[0].t<=t){const e=Q.shift();if(e.solo!==undefined){tray={b:e.solo,s:e.s,t:clock};continue}
    if(e.end){playing=false;run=null;cur=null;glowT=clock;bowT=clock+.95;if(planOn()&&cheer>0)finished=true;for(const b of e.hits)sings(b);continue}
    if(e.part){const n=song[e.c].length,was=cur&&playing?cur.n:0,up=n-was;cur={n};if(up>=2){for(let i=0;i<Math.min(3,up);i++)rings.push({x:colX(e.c)+L.bw/2,y:L.y0-n*L.bh/2,t:clock+i*.13,c:INK[song[e.c][n-1-i].b],s:.35+up*.12})}}   // the bigger the jump, the bigger the wave. A wall of all-the-time-everybody never makes one
    cur=Object.assign(cur||{},{c:e.c,s:e.s,k:e.k,at:e.t,n:song[e.c].length});for(const b of e.hits){const q=song[e.c].find(q=>q.b===b);if(q){q.hit=clock;q.bump=Math.min(2,q.bump+1.3)}sings(b)}}
  if(!run&&!playing&&cur&&t-cur.at>step())cur=null}
function wipe(){halt();cur=null;for(let c=0;c<PARTS;c++)for(const q of song[c])junk.push({b:q.b,x:colX(c),y:L.y0-q.y-L.bh,vx:(c-3.5)*16+(Math.random()-.5)*60,vy:-120-Math.random()*160});if(junk.length){Snd.snap(4);setTimeout(()=>Snd.snap(2,.35),90);setTimeout(()=>Snd.snap(0,.3),190)}for(const c of song)c.length=0;cheer=-9}
// ---------- the buddies ----------
const src=[],sprites=new Map(),pulse=new Array(8).fill(-9),hopAt=new Array(8).fill(-9),SETP={pace:2};
const MOUTH={2:[.655,['##.....##','.##...##.','..#####..','...#.#...','...#.#...','...###...']],7:[.70,['#...#...#','##.###.##','.###.###.']]};
function sprite(i,w,h,on,sing){const key=[i,w,h,on,sing].join();let s=sprites.get(key);if(s)return s;s=new Uint8Array(w*h*4);const d=src[i][sing?1:0],N=260,c0=COL[i];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let R=0,V=0,B=0,A=0,n=0;const a=Math.floor(x/w*N),b=Math.floor((x+1)/w*N),e=Math.floor(y/h*N),f=Math.floor((y+1)/h*N);for(let j=e;j<f;j++)for(let q=a;q<b;q++){const k=(j*N+q)*4,z=d[k+3];R+=d[k]*z;V+=d[k+1]*z;B+=d[k+2]*z;A+=z;n++}
    if(A/n<128)continue;const o=(y*w+x)*4;let c=[R/A,V/A,B/A];if(on){c=c.map((v,q)=>Math.min(255,v+c0[q]*(sing?.18:.3)))}s[o]=c[0];s[o+1]=c[1];s[o+2]=c[2];s[o+3]=255}
  if(!sing&&MOUTH[i]){const [ty,p]=MOUTH[i],X=Math.round(w/2-4.5),Y=Math.round(h*ty);p.forEach((l,b)=>{for(let a=0;a<9;a++)if(l[a]==='#'){const o=((Y+b)*w+X+a)*4;s[o]=246;s[o+1]=211;s[o+2]=161}})}
  if(on){const e=s.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4;if(!e[o+3])continue;if(x<1||y<1||x>=w-1||y>=h-1||!e[o-1]||!e[o+7]||!e[o-w*4+3]||!e[o+w*4+3]){s[o]=255;s[o+1]=244;s[o+2]=222}}}
  if(sprites.size>500)sprites.clear();sprites.set(key,s);return s}
// FACE PACE, one rule for every page: a singing face is held at least 2 beats and 0.8 s, then rests as long. The app-wide limit is still being picked
const face=Array.from({length:8},()=>({at:-9,free:-9,hold:0,nod:-9,seen:-9}));let lastFace=-9;
function pace(i){const f=face[i],q=pulse[i],beat=60/tempo;if(q>clock||q===f.seen)return f;f.seen=q;if(clock>=f.free&&clock-lastFace>.1){let h=SETP.pace*beat;while(h<.8)h*=2;f.at=lastFace=clock;f.hold=h;f.free=clock+2*h}else if(clock-Math.max(f.nod,f.at)>=beat*.95)f.nod=clock;return f}
const sings=b=>{pulse[b]=clock};
function drawBuddies(){const bow=clock-bowT;for(let i=0;i<N;i++){const fc=pace(i),since=clock-fc.at,p=Math.floor(since*12)/12,nd=Math.floor((clock-fc.nod)*12)/12,h0=Math.floor((clock-hopAt[i])*12)/12;let sq=0,hop=0;if(nd<.3)sq+=.07*Math.exp(-9*nd);if(since<.5){sq+=.2*Math.exp(-7*p)*Math.cos(22*p);hop+=3*Math.max(0,Math.sin(p*9))*Math.exp(-4*p)}
    if(h0>=0&&h0<.4){hop+=9*Math.sin(Math.min(1,h0/.33)*Math.PI);if(h0>.3)sq+=.14}if(bow>0&&bow<.55){const q=Math.floor(bow*12)/12;hop+=16*L.u*Math.max(0,Math.sin(q/.42*Math.PI));if(q>.4)sq+=.2}
    const on=playing&&cur&&song[cur.c]?has(cur.c,i):i===pick,w=Math.max(8,Math.round(L.sz*(1-sq*.5))),h=Math.max(8,Math.round(L.sz*(1-sq))),x=Math.round(L.px+i*L.pitch+(L.sz-w)/2),y=Math.round(L.py+L.sz-h-hop),s=sprite(i,w,h,on,since<fc.hold);
    brick(L.px+i*L.pitch,L.ty,L.sz,L.th,i,on?1.1:.85,tray.b===i&&clock-tray.t<.16?tray.s:-1);
    for(let b=0;b<h;b++)for(let a=0;a<w;a++){const o=(b*w+a)*4;if(s[o+3])put(x+a,y+b,s[o],s[o+1],s[o+2])}
    if(on)for(let a=0;a<w;a+=2){lightOn(G,x+a,y,1.5,COL[i],.8);lightOn(G,x+a,y+h,1.5,COL[i],.8)}if(on)for(let b=6;b<h-6;b+=2){lightOn(G,x,y+b,1.5,COL[i],.8);lightOn(G,x+w,y+b,1.5,COL[i],.8)}}}
// ---------- a brick: Beats' lit squares inside a Lego brick. The little lights are the loop: when it plays, and how high ----------
const pitch=LOOPS.map(l=>{const v=Object.values(l.n).map(n=>n[0]),lo=Math.min(...v),hi=Math.max(...v);return s=>hi>lo?(l.n[s][0]-lo)/(hi-lo):-1});
function studs(x,y,w,c,h){const n=3,sw=Math.max(3,Math.round(w/6)),g=(w-n*sw)/(n+1);for(let i=0;i<n;i++)rect(Math.round(x+g*(i+1)+sw*i),Math.round(y)-h,sw,h,c)}
function brick(x,y,w,h,b,k,s,top=true,flash=0){x=Math.round(x);y=Math.round(y);const c=INK[b],body=c.map(v=>v*(b?.42:.6)*k+255*.30*flash),hi=c.map(v=>Math.min(255,v*.9*k+90*flash)),lo=c.map(v=>v*.2*k);
  if(top)studs(x,y,w,c.map(v=>v*.62*k+60*flash),Math.max(2,Math.round(h*.1)));rect(x,y,w,h,body);rect(x,y,w,1,hi);rect(x,y+h-2,w,2,lo);
  const p=Math.max(2,Math.floor((w-4)/STEPS)),cw=Math.max(1,p-1),x1=x+Math.round((w-p*STEPS+1)/2),a=Math.round(h*.24),H=h-a*2,l=LOOPS[b].n;
  for(let i=0;i<STEPS;i++){const X=x1+i*p;if(!l[i]){rect(X,y+a+(H>>1)-1,cw,2,c.map(v=>v*.24*k));continue}const f=pitch[b](i),now=i===s,nw=f<0?p-1||1:p<4?p:p-1,ch=f<0?H:Math.max(3,Math.min(Math.round(H*.4),nw+1)),Y=y+a+(f<0?0:Math.round((H-ch)*(1-f)));rect(X,Y,nw,ch,now?[255,250,235]:mix(c,[255,255,255],.3).map(v=>v*Math.min(1,k*1.05)));if(now)lightOn(G,X+cw/2,Y+ch/2,4,c,.9)}}
function drawPlan(){if(!planOn())return;const a=planDone()?0:1;for(let c=0;c<PARTS;c++)for(let r=song[c].length;r<PLAN[c];r++){const x=colX(c),y=L.y0-(r+1)*L.bh,next=r===song[c].length,k=a*(next?.7+.15*Math.sin(clock*3-c*.5):.42),C=[243,217,176];
    const side=c<PARTS-1&&PLAN[c+1]>r&&song[c+1].length<=r;for(let i=1;i<L.bw-1;i++)if(i%4<2)dot(x+i,y,C,k);for(let j=1;j<L.bh;j++)if(j%4<2){dot(x-1,y+j,C,k);if(!side)dot(x+L.bw,y+j,C,k)}}}
function drawPlate(){const C=[243,217,176],h=Math.round(7*L.u);for(let c=0;c<PARTS;c++){const on=cur&&cur.c===c,k=on?.62:.26,x=colX(c);if(!song[c].length)studs(x,L.y0,L.bw,C.map(v=>v*k*1.15),2);rect(x,L.y0,L.bw,h,C.map(v=>v*k));rect(x,L.y0,L.bw,1,C.map(v=>v*k*1.5));if(on)for(let i=2;i<L.bw;i+=3)lightOn(G,x+i,L.y0+2,2.5,C,.3)}}
function wave(x,y){let d=0;for(const r of rings){const a=clock-r.t;if(a<0)continue;const R=a*300*L.u,q=(Math.hypot(x-r.x,y-r.y)-R)/22;d+=r.s*3.2*Math.exp(-q*q)*Math.exp(-a*1.8)}return Math.min(5,d)}
function drawSong(){const lit=clock-glowT;for(let c=0;c<PARTS;c++){const on=cur&&cur.c===c,x=colX(c),sweep=lit>=0&&lit<1.6?Math.exp(-Math.pow((lit*9-c)/1.3,2)):0,after=lit>=0&&lit<3?1-lit/3:0;song[c].forEach((q,i)=>{const a=clock-q.hit,f=Math.max(0,1-a/.22),good=q.good?Math.max(0,1-(clock-q.good)/.5):0,wt=clock-q.wig,wx=wt<.35?Math.sin(wt*45)*2.5*(1-wt/.35):0,k=playing?(on?1.15:.7):Math.min(1.2,(cur&&!on?.85:1)+.2*after);
      const up=wave(x+L.bw/2,L.y0-q.y-L.bh/2);brick(x+wx,L.y0-q.y-L.bh-Math.round(up)+Math.round(q.bump),L.bw,L.bh-1,q.b,k,on&&cur.s!==undefined&&LOOPS[q.b].n[cur.s]?cur.s:-1,!song[c][i+1]||song[c][i+1].y>q.y+L.bh+1,Math.min(1,f*.55*(on||!playing?1:0)+sweep*.9+good*.6));
      if(on||sweep>.1)lightOn(G,x+L.bw/2,L.y0-q.y-L.bh/2,L.bw*.62,INK[q.b],on?.2+.35*f:.6*sweep)})}}
function drawRings(){for(const r of rings){const a=clock-r.t;if(a<0)continue;const R=a*300*L.u,k=r.s*Math.exp(-a*1.9),n=Math.floor(R*3);if(k<.03)continue;for(let i=0;i<n;i++){const z=i/n*6.2832,x=Math.round((r.x+Math.cos(z)*R)/3)*3,y=Math.round((r.y+Math.sin(z)*R)/3)*3;if(y>L.y0+2)continue;dot(x,y,r.c,Math.min(1,k*1.3));dot(x+1,y,r.c,Math.min(1,k*1.3));if(!(i%6))lightOn(G,x,y,2,r.c,Math.min(.28,k*.3))}}}
// no words: while hands are off, the picked buddy's brick shows the way up to the next empty slot, then comes back
let hintT=0;function drawHint(){if(!planOn()||planDone()||playing||F.size||clock-lastTouch<3.2||junk.length){hintT=clock;return}const t=(clock-hintT)%3.4/1.7;if(t>1)return;let c=PLAN.findIndex((n,c)=>song[c].length<n&&!has(c,pick));if(c<0){c=PLAN.findIndex((n,c)=>song[c].length<n);const b=[0,1,2,3,4,5].find(b=>!has(c,b));if(b!==undefined)pick=b;return}
  const e=t<.12?0:Math.min(1,(t-.12)/.62),q=e*e*(3-2*e),x0=L.px+pick*L.pitch,y0=L.ty,x1=colX(c),y1=L.y0-(song[c].length+1)*L.bh,x=x0+(x1-x0)*q,y=y0+(y1-y0)*q-Math.sin(q*Math.PI)*26*L.u,w=Math.round(L.sz+(L.bw-L.sz)*q),h=Math.round(L.th+(L.bh-1-L.th)*q),k=t>.86?(1-t)/.14:1;if(k<.5&&Math.floor(clock*24)%2)return;for(let i=0;i<L.bw;i+=2)lightOn(G,x1+i,y1+L.bh-1,2.5,INK[pick],.7);veil=true;brick(x,y,w,h,pick,1.15,-1);veil=false}
// ---------- bottom bar: the live Beats page's own drawing (beats.html), on a sharper layer ----------
const bc=document.createElement('canvas'),g=bc.getContext('2d');let barKey='',barTop=0,wig=-9;
const CREAM=[243,217,176],Y0=507,Y1=550,SK=8,BTN=[[8,54,'play'],[172,207,'menu'],[220,248,'bin']],RX=[61,165];
const METER=[[255,92,70],[255,150,60],[242,178,51],[140,198,63],[47,182,168],[75,155,232],[108,99,224],[163,91,214]];
const rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`,exx=(xb,y)=>xb+SK/(Y1-Y0)*(Y1-y);
function drawBar(){const wt=clock-wig,wx=wt<.45?Math.round(Math.sin(wt*42)*4*(1-wt/.45)):0,key=[wx,tempo,playing,cv.width,cv.height,document.fonts.check('8px EPPixel')].join();if(key===barKey)return;barKey=key;
  const d=Math.min(2,L.dpr),sx=L.w/260,sy=L.h/563,u=Math.min(sx,sy);barTop=Math.floor(L.h*500/563);const H=L.h-barTop;if(bc.width!==Math.round(L.w*d)||bc.height!==Math.round(H*d)){bc.width=Math.round(L.w*d);bc.height=Math.round(H*d)}
  const X=x=>x*sx,Y=y=>y*sy-barTop;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,L.w,H);const f=(tempo-60)/110,c=Mt.col(tempo);
  const poly=p=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(X(q[0]),Y(q[1])):g.moveTo(X(q[0]),Y(q[1])));g.closePath()},ym=(Y0+Y1)/2,EDGE=CREAM.map(v=>v*.5);
  [[60,170,255],[255,190,40],[255,110,40]].forEach((q,i)=>{g.shadowColor=rgb(q,.9);g.shadowBlur=u*3*d;g.fillStyle=rgb(q);g.fillRect(0,Y(ym-3+i*2),L.w,Math.max(1,2*sy))});g.shadowBlur=0;
  for(const [xa,xb,name] of [...BTN,[RX[0],RX[1],'readout']]){poly([[exx(xa,Y0),Y0],[exx(xb,Y0),Y0],[exx(xb,Y1),Y1],[exx(xa,Y1),Y1]]);g.fillStyle='rgb(10,8,14)';g.fill();g.strokeStyle=rgb(EDGE);g.lineWidth=2*u;g.stroke();if(name==='readout')continue;
    const cx=(exx(xa,ym)+exx(xb,ym))/2+(name==='menu'?wx:0),cy=ym,q=name==='play'?[40,230,90]:CREAM.map(v=>v*.85),P=p=>{poly(p.map(([x,y])=>[x+(cy-y)*SK/(Y1-Y0),y]));g.fill()},B=(x,y,w,h)=>P([[cx+x,cy+y],[cx+x+w,cy+y],[cx+x+w,cy+y+h],[cx+x,cy+y+h]]);g.fillStyle=rgb(q);g.shadowColor=rgb(q,.9);g.shadowBlur=u*4*d;
    if(name==='play'){if(playing){B(-9,-11,6,22);B(3,-11,6,22)}else P([[cx-8,cy-12],[cx-8,cy+12],[cx+12,cy]])}
    if(name==='menu')for(const a of [-12,-3,6])for(const b of [-9,2])B(a,b,6,6);
    if(name==='bin'){P([[cx-8,cy-5],[cx+8,cy-5],[cx+6,cy+12],[cx-6,cy+12]]);B(-11,-10,22,3);B(-3,-13,6,3)}g.shadowBlur=0}
  const T1=516,lab=tempo<=72?'CHILL':tempo>=158?'TURBO':'SPEED',lc=c.map(v=>Math.min(255,v*.6+102));g.strokeStyle=rgb(CREAM,.3);g.lineWidth=u;g.beginPath();g.moveTo(X(exx(RX[0],T1+1)+4),Y(T1+1));g.lineTo(X(exx(RX[1],T1+1)-4),Y(T1+1));g.stroke();
  g.setTransform(d,0,-.15*d,d,0,0);g.font=`${7*u}px EPPixel`;g.textBaseline='middle';g.textAlign='right';g.fillStyle=rgb(lc);g.shadowColor=rgb(lc,.8);g.shadowBlur=u*2*d;const ty=Y((Y0+T1)/2+1);g.fillText(lab,X(exx(RX[0],Y0)+52)+ty*.15,ty);
  for(let k=0;k<8;k++){g.fillStyle=rgb(k<Math.round(f*8)?c:c.map(v=>v*.22));g.fillRect(X(exx(RX[0],Y0)+55+k*3.6)+ty*.15,Y(Y0+4),Math.max(1,2.5*sx),Y(T1-3)-Y(Y0+4))}
  g.font=`${21*u}px EPPixel`;g.textAlign='center';g.fillStyle=rgb(c);g.shadowColor=rgb(c,.9);g.shadowBlur=u*5*d;const ny=Y((518+Y1)/2+1);g.fillText(tempo,(X(exx(RX[0],534))+X(exx(RX[1],534)))/2+ny*.15,ny);g.shadowBlur=0;
  if(gl){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T.bar);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bc);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)}}
// ---------- WebGL: background, glow, old-TV glass ----------
let gl=null;const T={},FB={},PR={};
const HEAD=`#version 300 es
precision highp float;precision highp sampler2D;out vec4 o;uniform vec2 size;`;
const VS=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}`;
const FS={back:HEAD+`uniform sampler2D uBg,uL;uniform float lv;
void main(){vec2 q=floor(vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)),p=(q+.5)/size;float d=mod(q.x+q.y*2.,4.)/4.;vec3 a=texture(uBg,p).rgb*(.62+.75*lv);a+=texture(uL,p).rgb*(.35+.4*lv);a=floor(a*255./5.+d)*5./255.;o=vec4(min(a,vec3(.86)),1);}`,   // the sky gets brighter with more buddies playing, and goes dark in a hush
blur:HEAD+`uniform sampler2D uT;uniform vec2 d;void main(){vec2 u=gl_FragCoord.xy/size;vec3 c=texture(uT,u).rgb*.2;for(int i=1;i<5;i++){float w=i==1?.17:i==2?.12:i==3?.075:.035;c+=(texture(uT,u+d*float(i)).rgb+texture(uT,u-d*float(i)).rgb)*w;}o=vec4(c,1);}`,
glass:HEAD+`uniform sampler2D uS,uI,uA,uB,uBar;uniform vec2 res;uniform float barY;
float band(float x){return floor(x)*.34+min(fract(x),.34);}
vec3 at(vec2 p){ivec2 q=ivec2(clamp(floor(p),vec2(0),size-1.));vec4 k=texelFetch(uI,q,0);return k.a>.5?k.rgb:max(texelFetch(uS,ivec2(q.x,int(size.y)-1-q.y),0).rgb,k.rgb);}
void main(){vec2 n=vec2(gl_FragCoord.x/res.x,1.-gl_FragCoord.y/res.y)*2.-1.;float r=n.x*n.x*.6+n.y*n.y*.4;vec2 m=n*(1.+.022*r);if(abs(m.x)>1.||abs(m.y)>1.){o=vec4(0,0,0,1);return;}
 vec2 v=(m+1.)*.5,p=v*size,s=vec2(.33,0);vec3 c=vec3(at(p+s).r,at(p).g,at(p-s).b);vec2 w=vec2(v.x,v.y);
 vec3 g1=texture(uA,w).rgb,g2=texture(uB,w).rgb;c+=g1*.95+g2*.5;
 float by=(v.y-barY)/(1.-barY);if(by>0.){vec2 e=vec2(v.x,by),z=vec2(.0012,0);vec4 b=texture(uBar,e);c=c*(1.-b.a)+vec3(texture(uBar,e+z).r,b.g,texture(uBar,e-z).b)*1.12;}
 float fw=max(fwidth(p.y),1e-3),dk=(band(p.y+fw*.5)-band(p.y-fw*.5))/fw;   // scan lines measured across the whole screen dot, so they never make ripples of their own
 float vg=clamp(1.12-.62*clamp(max(pow(abs(n.x),7.),pow(abs(n.y),14.))+.18*r,0.,1.),0.,1.);
 o=vec4(c*vg*(1.-.36*dk),1);}`};
function prog(f){const mk=(t,s)=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));return h},p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,VS));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return {p,u}}
function tex(w,h,f,fmt){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(w)fmt?gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,w,h,0,gl.RED,gl.UNSIGNED_BYTE,null):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return t}
function target(w,h,f,hf){const t=tex(hf?0:w,h,f);if(hf)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);const _=0,b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return {t,b,w,h}}
function pass(p,to,texs,un){const q=PR[p];gl.useProgram(q.p);gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.b:null);gl.viewport(0,0,to?to.w:cv.width,to?to.h:cv.height);let i=0;for(const k in texs){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texs[k]);gl.uniform1i(q.u[k],i++)}for(const k in un){const v=un[k];v instanceof Float32Array?gl.uniform4fv(q.u[k+'[0]'],v):v.length?gl.uniform2f(q.u[k],v[0],v[1]):gl.uniform1f(q.u[k],v)}gl.drawArrays(gl.TRIANGLES,0,3)}
function initGL(){gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return false;gl.bindVertexArray(gl.createVertexArray());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);for(const k in FS)PR[k]=prog(FS[k]);return true}
const BG={};
function sizeGL(){for(const k in T)gl.deleteTexture(T[k]);for(const k in FB){gl.deleteTexture(FB[k].t);gl.deleteFramebuffer(FB[k].b)}
  T.ink=tex(L.W,L.H,gl.NEAREST);T.glow=tex(L.gw,L.gh,gl.LINEAR);T.bar=tex(0,0,gl.LINEAR);T.bg=tex(0,0,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,L.w/L.h>.6?BG.pad:BG.phone);
  FB.s=target(L.W,L.H,gl.NEAREST);FB.a=target(L.gw,L.gh,gl.LINEAR);FB.b=target(L.gw,L.gh,gl.LINEAR);const w=L.gw>>1,h=L.gh>>1;for(const k of 'cdgh')FB[k]=target(w,h,gl.LINEAR)}
function render(){const up=(t,w,h,a)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a)};up(T.ink,L.W,L.H,I);up(T.glow,L.gw,L.gh,G);
  const bl=(f,t,x,y)=>pass('blur',t,{uT:f},{size:[t.w,t.h],d:[x/t.w,y/t.h]});bl(T.glow,FB.a,1,0);bl(FB.a.t,FB.b,0,1);bl(FB.b.t,FB.c,1.3,0);bl(FB.c.t,FB.d,0,1.3);bl(FB.d.t,FB.g,2.4,0);bl(FB.g.t,FB.h,0,2.4);bl(FB.h.t,FB.g,3.4,0);bl(FB.g.t,FB.h,0,3.4);
  pass('back',FB.s,{uBg:T.bg,uL:FB.h.t},{size:[L.W,L.H],lv});pass('glass',null,{uS:FB.s.t,uI:T.ink,uA:FB.b.t,uB:FB.d.t,uBar:T.bar},{size:[L.W,L.H],res:[cv.width,cv.height],barY:barTop/L.h})}
const Mt=SpeedMeter({fire:()=>1.35,puff(){},put,dot,light:(x,y,r,c,k)=>lightOn(G,x,y,r,c,k),size:()=>[L.W,L.H],wall(){},bub(){}});
// ---------- touch ----------
const F=new Map();
function at(e){const nx=(e.clientX-$('stage').offsetLeft)/L.w*2-1,ny=e.clientY/L.h*2-1,k=1+.022*(nx*nx*.6+ny*ny*.4);return [(nx*k+1)/2*L.W,(ny*k+1)/2*L.H]}   // follow the curved glass
const setTempo=x=>{tf=Mt.at(x);tempo=Math.round(tf)};
cv.addEventListener('pointerdown',e=>{if(paused)return;const [x,y]=at(e);lastTouch=clock;try{cv.setPointerCapture(e.pointerId)}catch(_){}const uy=y/L.H*563,ux=x/L.W*260;
  if(x>L.W-56/L.p&&y<62/L.p+PZ/L.p){setPause(true);return}
  if(y<L.y0+8*L.u){const c=colAt(x),r=Math.floor((L.y0-y)/L.bh);if(r>=0&&r<song[c].length){F.set(e.pointerId,{k:'lift',c,r,x,y,x0:x,y0:y,b:song[c][r].b});return}
    F.set(e.pointerId,{k:'sweep',c,y});add(c,pick,y);return}
  if(y<L.ty+L.th+5){const i=clamp(Math.floor((x-L.px+(L.pitch-L.sz)/2)/L.pitch),0,N-1);pick=i;hopAt[i]=clock;F.set(e.pointerId,{k:'tray',b:i,x,y,x0:x,y0:y});return}
  if(uy<502){F.set(e.pointerId,{k:'meter'});setTempo(x);return}
  for(const [a,b,n] of BTN)if(ux>=a-3&&ux<=b+SK+3){F.set(e.pointerId,{k:n});return}});
cv.addEventListener('pointermove',e=>{const f=F.get(e.pointerId);if(!f)return;lastTouch=clock;const [x,y]=at(e);
  if(f.k==='sweep'){const c=colAt(x);while(f.c!==c){f.c+=Math.sign(c-f.c);add(f.c,pick,y)}}
  if(f.k==='tray'||f.k==='lift'){f.x=x;f.y=y;if(Math.hypot(x-f.x0,y-f.y0)>7){if(f.k==='lift'){const i=song[f.c].findIndex(q=>q.b===f.b);if(i>=0)song[f.c].splice(i,1);for(let k=Math.max(0,i);k<song[f.c].length;k++)song[f.c][k].down=false;Snd.snap(f.r,.25)}f.k='carry'}}
  if(f.k==='carry'){f.x=x;f.y=y}if(f.k==='meter')setTempo(x)});
function solo(b){const t=Snd.now();if(t===null){Snd.on();return}if(playing)return;Snd.stop();run=null;Q.length=0;for(let s=0;s<STEPS;s++)if(LOOPS[b].n[s]){Snd.play(b,s,t+.03+s*step(),step());Q.push({t:t+.03+s*step(),c:-1,s,hits:[],solo:b})}sings(b)}
function up(e){const f=F.get(e.pointerId);if(!f)return;F.delete(e.pointerId);lastTouch=clock;const [x,y]=at(e),ok=e.type==='pointerup';
  if(f.k==='carry'){const Y=y-L.bh*.7;if(ok&&y<L.y0+12*L.u&&add(colAt(x),f.b,Y))return;home(f.b,x-L.bw/2,Y-L.bh/2);Snd.snap(0,.2);return}
  if(!ok)return;if(f.k==='tray')solo(f.b);if(f.k==='lift'){const q=song[f.c].find(q=>q.b===f.b);if(q)q.wig=clock;pick=f.b;solo(f.b)}
  if(f.k==='play')playing?halt():start();if(f.k==='bin')wipe();if(f.k==='menu'){wig=clock;Snd.snap(3)}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
function setPause(on){paused=on;$('pmenu').classList.toggle('on',on);if(on){halt();F.clear();cur=null}}
$('pcont').onclick=()=>setPause(false);$('pclear').onclick=()=>{setPause(false);wipe()};$('pchan').onclick=e=>{Snd.snap(3);const b=e.currentTarget;b.classList.remove('wig');void b.offsetWidth;b.classList.add('wig')};
for(const b of document.querySelectorAll('#lab button'))b.onclick=()=>{SET.plan=+b.dataset.v;finished=false;cheer=-9;tabs()};
const tabs=()=>document.querySelectorAll('#lab button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===(planOn()?1:0)));
// ---------- each frame ----------
function tick(dt){clock+=dt;sched();events();
  for(let c=0;c<PARTS;c++)song[c].forEach((q,i)=>{const to=i*L.bh;if(!q.down){q.vy-=2600*L.u*dt;q.y+=q.vy*dt;const under=i?song[c][i-1].y+L.bh:0;if(q.y<=Math.max(to,under)){q.y=Math.max(to,under);if(q.y===to){q.down=true;q.vy=0;landed(c,i)}else q.vy=i?song[c][i-1].vy:0}}q.bump*=Math.exp(-dt*16)});
  for(let i=rings.length-1;i>=0;i--)if(clock-rings[i].t>2)rings.splice(i,1);
  const want=playing&&cur?cur.n/6:clock-glowT<2.6?.8:cur&&cur.n?.2+cur.n/14:.3;lv+=(want-lv)*Math.min(1,dt*(want>lv?9:5));
  I.fill(0);G.fill(0);drawPlan();drawRings();drawPlate();drawSong();
  for(let i=junk.length-1;i>=0;i--){const j=junk[i];j.vy+=900*L.u*dt;j.x+=j.vx*dt;j.y+=j.vy*dt;brick(j.x,j.y,L.bw,L.bh-1,j.b,.9,-1);if(j.y>L.H)junk.splice(i,1)}
  drawBuddies();drawHint();
  for(let i=fly.length-1;i>=0;i--){const f=fly[i],t=Math.min(1,(clock-f.t)/.24),q=t*t,X=L.px+f.b*L.pitch;brick(f.x+(X-f.x)*q,f.y+(L.ty-f.y)*q,L.bw+(L.sz-L.bw)*q,L.bh-1+(L.th-L.bh+1)*q,f.b,1,-1);if(t>=1){fly.splice(i,1);hopAt[f.b]=clock}}
  for(const f of F.values())if(f.k==='carry'){const Y=f.y-L.bh*.7,c=colAt(f.x),okc=f.y<L.y0+12*L.u&&!has(c,f.b);if(okc){const y=L.y0-song[c].length*L.bh;for(let i=0;i<L.bw;i+=2)lightOn(G,colX(c)+i,y-1,2.5,INK[f.b],.8);rect(colX(c),y-2,L.bw,2,INK[f.b])}brick(f.x-L.bw/2,Y-L.bh/2,L.bw,L.bh-1,f.b,1.1,-1,true,.12);lightOn(G,f.x,Y,L.bw*.7,INK[f.b],.35)}
  if(cheer>0&&!playing&&!finished){const k=.4+.4*Math.sin(clock*5);for(let i=0;i<46;i+=3)lightOn(G,(10+i)/260*L.W,528/563*L.H,8,[40,230,90],k)}
  Mt.draw(dt,tf,[...F.values()].some(f=>f.k==='meter'));drawBar()}
let then=0;const fr=[];
function frame(ms){requestAnimationFrame(frame);const dt=clamp((ms-then)/1000,0,.05);fr.push(ms-then);if(fr.length>40)fr.shift();then=ms;if(paused)return;tick(dt);render();if(was!==(planOn()?1:0)){was=planOn()?1:0;tabs()}if(Snd.err()&&!$('note').textContent)$('note').textContent='Sound: '+Snd.err()}
let was=-1;
async function boot(){if(!initGL()){$('err').style.display='grid';return}
  await new FontFace('EPPixel','url(data:font/woff2;base64,'+FONT64+')').load().then(f=>document.fonts.add(f)).catch(()=>{});
  for(const [k,f] of [['phone','beats-bg-phone.jpg'],['pad','beats-bg-pad.jpg']]){const i=new Image();i.src=f;await i.decode();BG[k]=i}
  for(let i=0;i<N;i++){const two=[];for(const k of ['rest','sing']){const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(BUD_ART[k][i]);await im.decode();const c=document.createElement('canvas');c.width=c.height=260;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,260,260);two.push(x.getImageData(0,0,260,260).data)}src.push(two)}
  song[0].push({b:2,y:0,vy:0,down:true,hit:-9,wig:-9,bump:0});layout();let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{F.clear();layout()},120)});
  cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>location.reload());
  if(self.SONG_TEST)self.SONG_TEST({tick,render,L,song,add,start,wipe,LOOPS,PLAN,Snd,colX,get:()=>({playing,cur,clock,finished,cheer,lv,Q:Q.length,run,pick,tempo}),fps:()=>1000*fr.length/fr.reduce((a,b)=>a+b,0),set:o=>{if('playing'in o)playing=o.playing;if('cur'in o)cur=o.cur;if(o.sing)o.sing.forEach(sings)}});if(!self.SONG_STILL)requestAnimationFrame(frame)}
boot();
}
