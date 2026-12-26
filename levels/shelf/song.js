'use strict';
// ECHO POP, BUILD A SONG, with bricks that come from Beats (see room.js). A sample, not in the app. A brick is a loop a buddy already plays. Snap bricks on the plate: left to right is time, up is more buddies at once.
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
// ---------- the loops the bricks hold. The sounds are stand-ins for the kid's own tuned buddies ----------
const LOOPS=[   // n: step -> the note to play, r: step -> which row it sits on. Empty until the kid makes a phrase. Rows are one friendly scale, so any two phrases fit
  {v:'c',row:[43,45,48,50,52],len:1.6,vol:.4},{v:'m',row:[72,74,76,79,81],len:1.4,vol:.34},{v:'boom',row:[.75,.88,1,1.35,1.8],len:1,vol:.46},
  {v:'clap',row:[.6,.8,1,1.35,1.8],len:1,vol:.5},{v:'o',row:[60,62,64,67,69],len:2,vol:.3},{v:'h',row:[72,76,79,81,84],len:1.2,vol:.27}].map(l=>({...l,n:{},r:{},shape:Array(8).fill(2)})),
 N=6,PARTS=8,REP=2,STEPS=8,PLAN=[1,2,3,4,1,6,6,1];   // PLAN: the shape of a song. Start small, grow, hush, BIG, one buddy says goodbye. Any buddy fits any slot
const SET={plan:1,way:'mix',who:'both'},ROWS=5;   // who: 'own' = buddies in their own recorded sounds, 'inst' = instruments on plain bricks with no face, 'both' = three of each in one song
// RULE (the owner, 23 Dec 2026): anything shaped like a buddy sounds like that buddy. So an instrument never wears a buddy's face or colours
const own=b=>SET.who==='own'||(SET.who==='both'&&b<3),tone=b=>LOOPS[SET.who==='both'?b-3:b],gone=new Set(),PLAIN=[[243,217,176],[70,185,225],[250,190,50],[235,105,60],[80,225,190],[190,185,200]],BUDDY=INK.map(c=>[...c]);
// kept beats live at 8 and up: LOOPS[id].p is the beat, four buddies by eight steps
const isBeat=b=>b>=8,ids=()=>[0,1,2,...ROOM.st().kept.map(k=>k.id)];let hidden=-1,landT={};
let VOX=[];   // each buddy's sound on its five rows, ready to play
const made=b=>Object.keys(LOOPS[b].n).length>0,madeN=()=>LOOPS.filter((_,b)=>made(b)).length,need=c=>Math.min(PLAN[c],madeN());   // the song shape only asks for as many buddies as have phrases
function setNote(b,s,r){const l=LOOPS[b];if(r===null){delete l.n[s];delete l.r[s]}else{l.shape[s]=r;l.r[s]=r;l.n[s]=[l.row[r]]}}
// ---------- layout ----------
const L={};let I,G;
function layout(){
  const h=innerHeight,w=Math.min(innerWidth,Math.round(h*.78)),phone=w<600,dpr=Math.min(devicePixelRatio||1,phone?3:2),st=$('stage').style;st.width=w+'px';st.height=h+'px';st.left=Math.round((innerWidth-w)/2)+'px';st.top=0;
  L.w=w;L.h=h;L.dpr=dpr;L.cell=Math.max(1,Math.round((phone?1.5:2)*dpr));L.p=L.cell/dpr;L.W=Math.ceil(w/L.p);L.H=Math.ceil(h/L.p);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  const u=L.u=L.H/563;L.cw=Math.floor((L.W-14)/PARTS);L.x0=Math.round((L.W-L.cw*PARTS)/2);L.bw=L.cw-2;L.bh=Math.round(32*u);L.y0=Math.round(374*u);
  L.sz=Math.min(Math.round(38*u),Math.floor((L.W-12)/N)-5);L.pitch=Math.min(Math.round(L.sz*1.35),Math.floor((L.W-10)/N));L.px=Math.round((L.W-L.pitch*(N-1)-L.sz)/2);L.py=Math.round(395*u);L.th=Math.round(17*u);L.ty=L.py+L.sz+2;L.ec=Math.floor((L.W-22)/STEPS);L.er=Math.round(24*u);L.ew=L.ec*STEPS+6;L.eh=L.er*ROWS+8;pileFit();L.ex=Math.round((L.W-L.ew)/2);L.es=Math.round(L.sz*1.3);L.ey=Math.round(178*u);
  I=new Uint8Array(L.W*L.H*4);L.gw=L.W>>1;L.gh=L.H>>1;G=new Uint8Array(L.gw*L.gh*4);barKey='';if(gl)sizeGL();for(const c of song)c.forEach((q,i)=>{q.y=i*L.bh;q.vy=0;q.down=true})}
// the pile of kept beats: three across, two high, where the instruments were
// up to three kept beats stand at song size; from the fourth on they stack two high and shrink to fit
const pileFit=()=>{L.kh=ROOM.st().kept.length>3?Math.floor((L.sz+2+L.th-6)/2):Math.min(L.bh,L.sz+L.th-4)};
const pile=k=>[L.px+(3+k%3)*L.pitch,L.ty+L.th-L.kh-(k>2?L.kh+6:0)],homeXY=b=>isBeat(b)?pile(Math.max(0,ROOM.st().kept.findIndex(k=>k.id===b))):[L.px+b*L.pitch,L.ty],homeWH=b=>[L.sz,isBeat(b)?L.kh:L.th];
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
  for(const t of ['touchend','pointerup','click'])addEventListener(t,()=>{on();if(!rec)hushStart()},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();hush&&hush.pause()}else hush&&hush.play().catch(()=>{})});
  function env(a,o,t,vol,len,dst){const g=a.createGain();g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+Math.max(.01,len-.12));g.gain.linearRampToValueAtTime(0,t+len);o.connect(g);g.connect(dst);if(a===ctx){live.add(g);o.onended=()=>live.delete(g)}return g}
  function drum(a,dst,k,t,vol,m=1){const g=a.createGain();g.connect(dst);if(a===ctx){live.add(g);setTimeout(()=>live.delete(g),900)}
    if(k==='boom'){const o=a.createOscillator();o.frequency.setValueAtTime(210*m,t);o.frequency.exponentialRampToValueAtTime(62*m,t+.12);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g);o.start(t);o.stop(t+.3);return}
    const n=a.createBufferSource(),f=a.createBiquadFilter();n.buffer=noise;f.type='bandpass';f.frequency.value=1500*m;f.Q.value=.9;g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol*.25,t+.012);g.gain.setValueAtTime(vol,t+.022);g.gain.exponentialRampToValueAtTime(.001,t+.17);n.connect(f);f.connect(g);n.start(t);n.stop(t+.2)}
  function note(a,dst,v,m,t,vol,len){const near=FILES[v].reduce((p,q)=>Math.abs(q-m)<Math.abs(p-m)?q:p),b=buf[v+near];if(!b)return;const s=a.createBufferSource();s.buffer=b.q;s.playbackRate.value=Math.pow(2,(m-near)/12);env(a,s,t,vol*b.k,len,dst);s.start(t,b.at);s.stop(t+len+.05)}
  // a kept beat plays the buddies exactly as Beats does: the recordings as they are, no notes added
  function raw(r,t,a=ctx,dst=out){const v=VOX[r];if(!v||!v.raw)return;let q=pads.get(v.raw);if(!q){q=a.createBuffer(1,v.raw.length,VR);q.getChannelData(0).set(v.raw);pads.set(v.raw,q)}const s=a.createBufferSource(),at=Math.max(a.currentTime,t-v.raw.hit),k=Math.max(0,at-(t-v.raw.hit)),len=q.duration-k;if(len<=.02)return;s.buffer=q;env(a,s,at,v.vol,len,dst);s.start(at,k)}
  function loop(a,dst,b,s,t,step,ring){if(isBeat(b)){const p=LOOPS[b]&&LOOPS[b].p;if(!p)return false;let hit=false;p.forEach((r,i)=>{if(r[s]){raw(i,t,a,dst);hit=true}});return hit}const l=LOOPS[b],n=l.n[s]&&(own(b)?[0]:[tone(b).row[l.r[s]]]),i=tone(b);if(!n)return false;if(own(b)){let g=1;while(g<STEPS&&!l.n[(s+g)%STEPS])g++;self1(a,dst,b,l.r[s],t,ring?9:g*step);return true}if(i.v==='boom'||i.v==='clap')drum(a,dst,i.v,t,i.vol,n[0]);else for(const m of n)note(a,dst,i.v,m,t,i.vol,ring||i.len*step);return true}
  // a buddy's own sound. It starts a touch early so the part the ear calls the hit lands on the beat, and stops when its next note comes
  const pads=new WeakMap();
  function self1(a,dst,b,r,t,max){const v=VOX[b];if(!v)return;const z=v.rows[r];let q=pads.get(z);if(!q){q=a.createBuffer(1,z.length,VR);q.getChannelData(0).set(z);pads.set(z,q)}const s=a.createBufferSource(),at=Math.max(a.currentTime,t-z.hit),skip=Math.max(0,at-(t-z.hit)),len=Math.min(q.duration-skip,max+z.hit-skip);if(len<=.02)return;s.buffer=q;const g=env(a,s,at,v.vol,len,dst);if(skip>.01){g.gain.cancelScheduledValues(at);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v.vol,at+.004);g.gain.setValueAtTime(v.vol,at+Math.max(.005,len-.05));g.gain.linearRampToValueAtTime(0,at+len)}s.start(at,skip);s.stop(at+len+.05)}
  const play=(b,s,t,step,ring)=>on()&&ctx.state==='running'?loop(ctx,out,b,s,t,step,ring):false;
  // one note, right now, under the finger. And a quiet tick to tap along to
  function one(b,r){if(!on()||ctx.state!=='running')return;const i=tone(b),t=ctx.currentTime;if(own(b))self1(ctx,out,b,r,t,1);else if(i.v==='boom'||i.v==='clap')drum(ctx,out,i.v,t,i.vol,i.row[r]);else note(ctx,out,i.v,i.row[r],t,i.vol,i.len*30/tempo)}
  function tick(t,big){const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=big?660:495;g.gain.setValueAtTime(big?.1:.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g);g.connect(out);o.start(t);o.stop(t+.06)}
  // the snap: two bits of plastic. Higher up the stack, higher the snap
  function snap(h,vol=.5){if(!on()||ctx.state!=='running')return;const t=ctx.currentTime,f=420*Math.pow(2,[0,2,4,7,9,12][Math.min(5,h)]/12);for(const [k,d,v] of [[1,0,1],[2.1,.018,.45]]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(f*k*1.25,t+d);o.frequency.exponentialRampToValueAtTime(f*k,t+d+.02);g.gain.setValueAtTime(vol*v,t+d);g.gain.exponentialRampToValueAtTime(.001,t+d+.07);o.connect(g);g.connect(out);o.start(t+d);o.stop(t+d+.09)}}
  function stop(){if(!ctx)return;for(const g of live){g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setTargetAtTime(0,ctx.currentTime,.02)}live.clear()}
  // the microphone. Up to 7 s, stops by itself after a second of quiet
  let rec=null,level=0;const sess=m=>{try{if(navigator.audioSession)navigator.audioSession.type=m}catch(e){}};
  async function record(done,fail,quiet=1,most=7){level=0;on();if(hush)hush.pause();sess('play-and-record');let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){sess('playback');return fail('No microphone here')}
    on();const c=ctx,sr=c.sampleRate,src=c.createMediaStreamSource(st),nd=c.createScriptProcessor(1024,1,1),got=[];let n=0,floor=.01,loud=0,heard=false;rec={stop(){if(!rec)return;rec=null;nd.disconnect();src.disconnect();st.getTracks().forEach(q=>q.stop());sess('playback');const x=new Float32Array(n);let o=0;for(const q of got){x.set(q,o);o+=q.length}
      const t0=c.currentTime;setTimeout(()=>{if(c===ctx&&(c.state!=='running'||c.currentTime===t0)){ctx=null;c.close().catch(()=>{})}},500);done(x,sr)}};   // some iPads kill the sound engine after the mic: the next tap builds a new one
    nd.onaudioprocess=e=>{if(!rec)return;const x=Float32Array.from(e.inputBuffer.getChannelData(0));got.push(x);n+=x.length;let s=0;for(const v of x)s+=v*v;const r=Math.sqrt(s/x.length),sec=n/sr;level=Math.max(r,level*.8);if(sec<.25)floor=Math.max(.004,r);if(r>Math.max(.015,Math.min(.05,floor*3))){heard=true;loud=sec}if((heard&&sec-loud>quiet)||sec>most)rec.stop()};src.connect(nd);nd.connect(c.destination)}
  const now=()=>ctx&&ctx.state==='running'?ctx.currentTime:null;
  return {raw,record,level:()=>level,recording:()=>!!rec,stopRec:()=>rec&&rec.stop(),on,play,one,tick,snap,stop,now,graph,decode,loop,err:()=>err,peak:()=>{if(!an)return 0;const b=new Float32Array(1024);an.getFloatTimeDomainData(b);return Math.max(...b.map(Math.abs))}}})();
// ---------- the song ----------
const song=Array.from({length:PARTS},()=>[]),fly=[],junk=[],rings=[];let pick=2,clock=0,tempo=110,tf=110,playing=false,finished=false,lastTouch=-9,paused=false,glowT=-9,bowT=-9,lv=0,cheer=-9;
const step=()=>30/tempo,has=(c,b)=>song[c].some(q=>q.b===b),planOn=()=>SET.plan&&!finished,planDone=()=>planOn()&&madeN()>1&&PLAN.every((_,c)=>song[c].length>=need(c));
function add(c,b,yTop,quiet){if(GD.on)return false;if(!made(b)){hopAt[b]=clock;return false}if(has(c,b)){const q=song[c].find(q=>q.b===b);q.wig=clock;return false}const s=song[c],base=s.length*L.bh,h=yTop===undefined?base+L.bh*1.5:Math.max(base+6,L.y0-yTop-L.bh);s.push({b,y:h,vy:0,down:false,hit:-9,wig:-9,bump:0});if(!quiet)hear(c);return true}
function landed(c,i){const q=song[c][i];Snd.snap(i,.42);q.hit=clock;for(let k=0;k<=i;k++)song[c][k].bump=Math.min(3,1+(i-k)*.4);rings.push({x:colX(c)+L.bw/2,y:L.y0-i*L.bh,t:clock,c:INK[q.b],s:.35});if(planOn()&&song[c].length===need(c))q.good=clock;if(planDone()&&cheer<0)cheer=clock}
function home(b,x,y){if(isBeat(b)&&!LOOPS[b])return;fly.push({b,x,y,t:clock})}
// ---------- playing. Song: every part twice round. Listening: the part you just touched keeps going round until you leave it alone ----------
let run=null;const Q=[];
const lastPart=()=>{for(let c=PARTS-1;c>=0;c--)if(song[c].length)return c;return -1},firstPart=()=>song.findIndex(c=>c.length);
function hear(c){if(playing)return;const t=Snd.now();if(t===null){if(Snd.on())waiting=c;return}if(!run)run={k:0,t:t+.12,c,until:STEPS};else{run.c=c;run.until=(Math.floor(run.k/STEPS)+2)*STEPS}}
let waiting=-1;
function start(){if(GD.on){if(guideDone())guide(false);else{for(let i=0;i<4;i++)hopAt[i]=clock+i*.07;return}}if(ed)close();Snd.stop();run=null;Q.length=0;const a=firstPart();if(a<0){for(let i=0;i<N;i++)hopAt[i]=clock+i*.07;Snd.snap(2);return}const t=Snd.now();if(t===null){Snd.on();waiting=-2;return}playing=true;run={song:1,k:a*REP*STEPS,t:t+.12,end:(lastPart()+1)*REP*STEPS,prev:0}}
function halt(){playing=false;run=null;Q.length=0;Snd.stop()}
function sched(){const t=Snd.now();if(t===null)return;if(waiting!==-1){const w=waiting;waiting=-1;w===-2?start():hear(w)}
  while(run&&run.t<t+.12){const k=run.k,s=k%STEPS;
    if(run.ed){const b=run.ed-1;if(skip===k)skip=-1;else Snd.play(b,s,run.t,step());if(clock-padT<4&&!(k%2))Snd.tick(run.t,!s);Q.push({t:run.t,k,s,ed:run.ed});run.t+=step();run.k++;continue}
    if(run.song){run.end=(lastPart()+1)*REP*STEPS;if(k>=run.end){finale(run.t);return}}else if(!run.mix&&k>=run.until){run=null;return}
    if(run.mix){const hits=[];for(let b=0;b<4;b++)if(made(b)&&!GD.mute.has(b)&&Snd.play(b,s,run.t,step()))hits.push(b);Q.push({t:run.t,k,s,mix:hits});run.t+=step();run.k++;continue}
    const c=run.song?Math.floor(k/(REP*STEPS)):run.c,hits=[];for(const q of song[c]||[])if(Snd.play(q.b,s,run.t,step()))hits.push(q.b);
    Q.push({t:run.t,k,c,s,hits,part:run.song&&k%(REP*STEPS)===0});run.t+=step();run.k++}}
// the last word: whoever is left plays its first note once more and lets it ring, then the whole build lights up and the buddies take a bow
function finale(t){const c=lastPart();for(const q of song[c]||[])Snd.play(q.b,0,t,step(),q.b===4?2.2:1.8);run={rest:1,t:1e9,k:0};Q.push({t,end:1,c,hits:(song[c]||[]).map(q=>q.b)})}
let cur=null,tray={b:-1};
function events(){const t=Snd.now();if(t===null)return;while(Q.length&&Q[0].t<=t){const e=Q.shift();if(e.mix){GD.s=e.s;GD.t=clock;for(const b of e.mix){GD.hit[b]=clock;sings(b)}continue}if(e.ed){if(ed&&ed.b===e.ed-1){edS={s:e.s,t:clock,at:e.t};if(LOOPS[ed.b].n[e.s])sings(ed.b);if(!(e.s%2)&&made(ed.b)&&clock-edTouch>4&&Math.floor(e.k/STEPS)%2){const [x,y]=rider();rings.push({x:x+L.es/2,y:y+L.es/2,t:clock,c:INK[ed.b],s:.45})}}continue}if(e.solo!==undefined){tray={b:e.solo,s:e.s,t:clock};continue}
    if(e.end){playing=false;run=null;cur=null;glowT=clock;bowT=clock+.95;if(planOn()&&cheer>0)finished=true;for(const b of e.hits)sings(b);continue}
    if(e.part){const n=song[e.c].length,was=cur&&playing?cur.n:0,up=n-was;cur={n};if(up>=2){for(let i=0;i<Math.min(3,up);i++)rings.push({x:colX(e.c)+L.bw/2,y:L.y0-n*L.bh/2,t:clock+i*.13,c:INK[song[e.c][n-1-i].b],s:.35+up*.12})}}   // the bigger the jump, the bigger the wave. A wall of all-the-time-everybody never makes one
    cur=Object.assign(cur||{},{c:e.c,s:e.s,k:e.k,at:e.t,n:song[e.c]?song[e.c].length:0,solo:e.solo});for(const b of e.hits){const q=song[e.c].find(q=>q.b===b);if(q){q.hit=clock;q.bump=Math.min(2,q.bump+1.3)}sings(b)}}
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
function drawBuddies(){const bow=clock-bowT;for(let i=0;i<3;i++){if(own(i)&&gone.has(i))continue;const fc=pace(i),since=clock-fc.at,p=Math.floor(since*12)/12,nd=Math.floor((clock-fc.nod)*12)/12,h0=Math.floor((clock-hopAt[i])*12)/12;let sq=0,hop=0;if(nd<.3)sq+=.07*Math.exp(-9*nd);if(since<.5){sq+=.2*Math.exp(-7*p)*Math.cos(22*p);hop+=3*Math.max(0,Math.sin(p*9))*Math.exp(-4*p)}
    if(h0>=0&&h0<.4){hop+=9*Math.sin(Math.min(1,h0/.33)*Math.PI);if(h0>.3)sq+=.14}if(bow>0&&bow<.55){const q=Math.floor(bow*12)/12;hop+=16*L.u*Math.max(0,Math.sin(q/.42*Math.PI));if(q>.4)sq+=.2}
    const isBig=ed&&ed.b===i,out=GD.on&&!ed&&GD.mute.has(i),on=isBig||(GD.on&&!ed?!out&&clock-GD.hit[i]<.25:playing&&cur&&song[cur.c]?has(cur.c,i):!ed&&i===pick),Z=isBig?big(i):L.sz,w=Math.max(8,Math.round(Z*(1-sq*.5))),h=Math.max(8,Math.round(Z*(1-sq))),[X,Y]=isBig?rider():[L.px+i*L.pitch,L.py],x=Math.round(X+(Z-w)/2),y=Math.round(Y+Z-h-hop),s=sprite(i,w,h,on,!out&&since<fc.hold),dim=out?.36:1;   // its floor is out of the tower, so it waits in the dark
    if(isBig||!made(i))slot(i);else if(!(shut&&shut.b===i))brick(L.px+i*L.pitch,L.ty,L.sz,L.th,i,out?.3:on?1.1:.85,tray.b===i&&clock-tray.t<.16?tray.s:-1);
    if(!own(i)){if(!isBig)block(X,Y-hop,i,on);continue}
    for(let b=0;b<h;b++)for(let a=0;a<w;a++){const o=(b*w+a)*4;if(s[o+3])put(x+a,y+b,s[o]*dim,s[o+1]*dim,s[o+2]*dim)}
    if(on)for(let a=0;a<w;a+=2){lightOn(G,x+a,y,1.5,COL[i],.8);lightOn(G,x+a,y+h,1.5,COL[i],.8)}if(on)for(let b=6;b<h-6;b+=2){lightOn(G,x,y+b,1.5,COL[i],.8);lightOn(G,x+w,y+b,1.5,COL[i],.8)}}}
// ---------- a buddy becomes a phrase: its brick, big. Eight steps across, five notes up. The buddy walks along the studs to show where we are ----------
let padT=-99,ed=null,shut=null,edS=null,skip=-1,edTouch=-9;
function open(b){if(isBeat(b)){ROOM.openBeat(b);ROOM.go(0);return}if(ed&&ed.b===b)return;if(ed)close();if(playing)halt();Snd.stop();Q.length=0;run=null;cur=null;pick=b;ed={b,t:clock,x:L.px+b*L.pitch,y:L.py,seed:null,n:0};edS=null;skip=-1;edTouch=clock;Snd.snap(1,.3)}
function close(){if(!ed)return;const b=ed.b;run=null;Q.length=0;Snd.stop();if(made(b)){shut={b,t:clock};finished=false;cheer=-9}else for(const c of song)for(let i=c.length-1;i>=0;i--)if(c[i].b===b)c.splice(i,1);ed=null;edS=null;hopAt[b]=clock+.2}
// the glow comes off the square's own edges, so the square keeps its buddy's colour
function glowBox(x,y,w,h,c,k){const r=3.2*L.u;for(let i=0;i<=w;i+=4){lightOn(G,x+i,y,r,c,k);lightOn(G,x+i,y+h,r,c,k)}for(let j=4;j<h;j+=4){lightOn(G,x,y+j,r,c,k);lightOn(G,x+w,y+j,r,c,k)}}
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
// the buddy stands on the stud while its square plays, then hops in the second half of the step, so it lands as the next square lights
function rider(){const e=ease((clock-ed.t)/.22),s=edS?edS.s:0,ph=edS&&run?clamp((clock-edS.t)/step(),0,1):0,q=Math.floor(clamp((ph-.45)/.55,0,1)*5)/5,n=(s+1)%STEPS,cx=c=>L.ex+3+(c+.5)*L.ec-big(ed.b)/2,x1=cx(s)+(cx(n)-cx(s))*q,y1=L.ey-Math.round(4*L.u)-big(ed.b)-Math.sin(q*Math.PI)*(LOOPS[ed.b].n[n]?13:5)*L.u;return [ed.x+(x1-ed.x)*e,ed.y+(y1-ed.y)*e]}
// an instrument: a plain brick, no face
function block(X,Y,i,on){const c=INK[i],k=on?.95:.62,h=Math.round(L.sz*.74),y=Math.round(Y+L.sz-h),x=Math.round(X);studs(x,y,L.sz,c.map(v=>v*k*.8),Math.max(3,Math.round(4*L.u)));rect(x,y,L.sz,h,c.map(v=>v*k*.55));rect(x,y,L.sz,2,c.map(v=>v*k));rect(x,y+h-3,L.sz,3,c.map(v=>v*k*.25));if(on)glowBox(x,y,L.sz,h,c,.3)}
function slot(i){if(ed&&ed.b===i&&made(i)&&clock-edTouch>1){const k=.5+.5*Math.sin(clock*4),X=L.px+i*L.pitch;for(let a=2;a<L.sz;a+=3){lightOn(G,X+a,L.ty,2.5,INK[i],k*.5);lightOn(G,X+a,L.ty+L.th,2.5,INK[i],k*.5)}}const C=INK[i],x=L.px+i*L.pitch,k=(ed?.4:.6+.14*Math.sin(clock*3-i*.6))*(i===4||i===5?1.25:1)*(ed&&ed.b===i&&made(i)?2.2:1);for(let a=0;a<L.sz;a++)if(a%4<2){dot(x+a,L.ty,C,k);dot(x+a,L.ty+L.th-1,C,k)}for(let a=0;a<L.th;a++)if(a%4<2){dot(x,L.ty+a,C,k);dot(x+L.sz-1,L.ty+a,C,k)}}
// the kept beats, waiting. Dotted places are for the ones still to come: tap one and it takes you to where beats are made
function drawPile(){const K=ROOM.st().kept,dimmed=ed?.4:1;for(let k=0;k<Math.max(3,K.length);k++){const [x,y]=pile(k),q=K[k];if(!q||q.id===hidden){const g=(.34+.12*Math.sin(clock*3-k*.8))*dimmed;for(let i=0;i<L.sz;i++)if(i%5<3){dot(x+i,y,CREAM,g);dot(x+i,y+L.kh-1,CREAM,g)}for(let i=0;i<L.kh;i++)if(i%5<3){dot(x,y+i,CREAM,g);dot(x+L.sz-1,y+i,CREAM,g)}continue}
    const a=clock-(landT[q.id]??-9),hop=clock-(hopAt[q.id]??-9),bump=a<.3?3*Math.sin(a*30)*(1-a/.3):hop>=0&&hop<.33?-7*Math.sin(hop/.33*Math.PI):0,on=q.id===pick&&!ed,s=cur&&cur.b===undefined&&cur.solo===q.id?cur.s:-1;brick(x,y+bump,L.sz,L.kh,q.id,(on?1.1:.8)*dimmed,s,k>2||!K[k+3],a<.25?.5*(1-a/.25):0);if(on)glowBox(x,y+bump,L.sz,L.kh,CREAM,.3)}}
function between(b,q){const X=L.px+b*L.pitch;brick(X+(L.ex-X)*q,L.ty+(L.ey-L.ty)*q,Math.round(L.sz+(L.ew-L.sz)*q),Math.round(L.th+(L.eh-L.th)*q),b,1.1,-1)}
function drawEd(){if(shut){const t=(clock-shut.t)/.24;if(t<1)between(shut.b,1-t*t);else{const b=shut.b;shut=null;Snd.snap(3,.42);rings.push({x:L.px+b*L.pitch+L.sz/2,y:L.ty,t:clock,c:INK[b],s:.6});brick(L.px+b*L.pitch,L.ty,L.sz,L.th,b,1.2,-1)}}
  if(!ed)return;const b=ed.b,t=(clock-ed.t)/.22;if(t<1){between(b,ease(t));return}const c=INK[b],l=LOOPS[b],s=edS&&clock-edS.t<step()*1.3?edS.s:-1,sh=Math.round(4*L.u),sw=Math.round(L.ec*.5);
  for(let i=0;i<STEPS;i++)rect(L.ex+3+i*L.ec+Math.round((L.ec-sw)/2),L.ey-sh,sw,sh,c.map(v=>v*(i===s?1:.55)));
  rect(L.ex,L.ey,L.ew,L.eh,c.map(v=>v*(b?.26:.36)));rect(L.ex,L.ey,L.ew,1,c.map(v=>v*.9));rect(L.ex,L.ey+L.eh-3,L.ew,3,c.map(v=>v*.14));
  for(let i=0;i<STEPS;i++)for(let r=0;r<ROWS;r++){const x=L.ex+3+i*L.ec+1,y=L.ey+3+(ROWS-1-r)*L.er+1,w=L.ec-2,h=L.er-2,on=l.r[i]===r,now=i===s;
    if(!on){const mem=l.r[i]===undefined&&l.shape[i]===r&&made(b)?.17:0;rect(x,y,w,h,c.map(v=>v*((now?.24:.13)+(i%2?0:.035)+mem)));continue}const a=now?clamp(1-(clock-edS.t)/.3,0,1):0;rect(x,y,w,h,mix(c.map(v=>v*(.8+.2*a)),[255,250,235],.2*a));glowBox(x,y,w,h,c,.16+.6*a)}
  for(let j=3;j<L.eh-4;j+=1)dot(L.ex+3+4*L.ec-1,L.ey+j,c,.42);
  if(clock-edTouch>2.6&&!made(b))coax(b)}
// nothing yet: a line of light runs across, no words. Once there is a tune and hands are off, rings leave the buddy on the beat: tap along
function coax(b){const c=INK[b],t=((clock-edTouch-2.6)%2.4)/1.5;if(t>1)return;for(let i=0;i<14;i++){const q=t-i*.018;if(q<0)continue;const x=L.ex+8+q*(L.ew-16),y=L.ey+L.eh*(.5-.3*Math.sin(q*6.28)),k=1-i/14;rect(Math.round(x),Math.round(y),3,3,mix(c,[255,250,235],.5).map(v=>v*k));if(!(i%3))lightOn(G,x,y,3,c,k*.8)}}
const inEd=(x,y)=>ed&&x>=L.ex-4&&x<=L.ex+L.ew+4&&y>=70*L.u&&y<=L.ey+L.eh+4,edCol=x=>clamp(Math.floor((x-L.ex-3)/L.ec),0,STEPS-1),edRow=y=>clamp(ROWS-1-Math.floor((y-L.ey-3)/L.er),0,ROWS-1);
// One brick, two halves of a phrase. Slide on the brick: the shape. Tap along up on the buddy: the rhythm, played with the shape you drew. The first tap after a rest starts a new rhythm
function pad(){const b=ed.b,l=LOOPS[b],t=Snd.now(),k=t===null||!run||!run.ed?0:Math.round(run.k-(run.t-t)/step()),s=(k%STEPS+STEPS)%STEPS;if(clock-padT>STEPS*step()*1.25){l.n={};l.r={}}padT=clock;const r=l.shape[s];sings(b);hopAt[b]=clock;Snd.one(b,r);setNote(b,s,r);if(run&&run.ed&&k>=run.k)skip=k;rings.push({x:L.ex+3+(s+.5)*L.ec,y:L.ey+3+(ROWS-1-r+.5)*L.er,t:clock,c:INK[b],s:.35})}
// pull the buddy down for low, up for high: the same move as on the tuning page. Instruments stay where they are
const octave=b=>own(b)&&VOX[b]?VOX[b].oct:0,big=b=>Math.round(L.es*(1-.2*octave(b)));
function pull(b,d){if(!own(b))return;const v=VOX[b],o=clamp(v.oct+d,-1,1);if(o===v.oct)return;const n=voice(v.src,VR,o*12);VOX[b]=Object.assign(n,{src:v.src,oct:o,vol:v.vol});Snd.one(b,2);sings(b);hopAt[b]=clock}
function edDown(e,x,y){edTouch=clock;const s=edCol(x),r=edRow(y),b=ed.b,l=LOOPS[b],f={k:'ed',s,r,pad:y<L.ey-2*L.u,moved:false};F.set(e.pointerId,f);if(f.pad){f.y0=y;f.keep=[{...l.n},{...l.r},padT];pad();return}padT=-99;f.was=l.r[s]===r;if(!f.was){setNote(b,s,r);Snd.one(b,r);sings(b)}}
function edMove(f,x,y){if(!ed)return;if(f.pad){if(own(ed.b)&&Math.abs(y-f.y0)>30*L.u){const l=LOOPS[ed.b];if(!f.pulled){[l.n,l.r,padT]=f.keep;f.pulled=true}pull(ed.b,y<f.y0?1:-1);f.y0=y}return}const b=ed.b,s=edCol(x),r=edRow(y);if(s===f.s&&r===f.r)return;f.moved=true;const n=Math.max(1,Math.abs(s-f.s));for(let i=1;i<=n;i++)setNote(b,f.s+Math.sign(s-f.s)*i,Math.round(f.r+(r-f.r)*i/n));Snd.one(b,r);f.s=s;f.r=r}
function edUp(f){if(!ed)return;edTouch=clock;if(!f.pad&&f.was&&!f.moved)setNote(ed.b,f.s,null)}
// ---------- the guide, only when switched on. A song is a tower: something deep to stand on, a beat, a tune, something high on top. Every sound the kid makes lands on the floor it fits, so nothing is wrong ----------
const GD={on:false,mute:new Set(),hit:Array(4).fill(-9),s:0,t:-9,msg:'',msgT:-9,busy:false,tried:0,land:Array(4).fill(-9)},
 FLOOR=[{ask:'MAKE A DEEP SOUND',play:'A FEW DEEP STEPS',gone:'NOTHING TO STAND ON',w:.86,oct:-1},{ask:'MAKE A SHORT, SHARP SOUND',play:'TAP A BEAT',gone:'NOTHING TO DANCE TO',w:.74,oct:0},{ask:'SING A LONG AAAH',play:'SWIPE A TUNE',gone:'NOTHING TO HUM',w:.62,oct:0},{ask:'MAKE A TINY HIGH SOUND',play:'JUST A FEW SPARKLES',gone:'NO SPARKLE ON TOP',w:.5,oct:1}];
const has2=f=>!gone.has(f)&&!!VOX[f],nextFloor=()=>[0,1,2,3].find(f=>!has2(f)||!made(f)),guideDone=()=>nextFloor()===undefined;
function floorBox(f){const h=Math.round(50*L.u),w=Math.round(L.W*FLOOR[f].w);return [Math.round((L.W-w)/2),L.y0-(f+1)*h,w,h-3]}
function guide(on){if(ed)close();halt();cur=null;GD.on=on;GD.mute.clear();GD.tried=0;GD.msg='';for(const c of song)c.length=0;if(on){who('own');for(let i=0;i<N;i++){gone.add(i);drop(i)}GD.mine=false}else{for(let i=0;i<4;i++)hopAt[i]=clock+i*.1;pick=0}finished=false;cheer=-9}
const tell=m=>{GD.msg=m;GD.msgT=clock};
function land(f,y){const v=Object.assign(voice(y,VR,FLOOR[f].oct*12),{src:y,oct:FLOOR[f].oct});v.vol=v.sings?.85:1.2;VOX[f]=v;gone.delete(f);GD.land[f]=clock;hopAt[f]=clock+.15;Snd.snap(f+1,.4);const [x,Y,w,h]=floorBox(f);rings.push({x:x+w/2,y:Y+h/2,t:clock,c:INK[f],s:.7});setTimeout(()=>{Snd.one(f,2);sings(f)},220)}
// which floor does it fit? A noise is a beat. A held note can be deep, a tune or high
function sort(f,y){const v=voice(y,VR),free=q=>!has2(q);if(f===1)return !v.sings||y.length<VR*.4||!free(2)?1:2;if(v.sings)return f;return free(1)?1:-1}
function guideHear(f){halt();GD.busy=true;GD.f=f;tell('');Snd.record((x,sr)=>{GD.busy=false;const p=chop(x,sr);if(!p.length){tell('A BIT LOUDER!');return}const y=to441(p.sort((a,b)=>b.y.length-a.y.length)[0].y,sr),g=sort(f,y);if(g<0){tell('HOLD IT LONGER: AAAH');return}land(g,y);if(g!==f)tell(g===1?"THAT'S A BEAT! IT GOES HERE":"THAT'S A TUNE! IT GOES HERE")},()=>{GD.busy=false;say('No microphone here, so these are our sounds');land(f,makeWord(WORDS[[7,2,3,6][f]],VR))},.5,3)}
function guideDown(x,y){if(Snd.recording()){Snd.stopRec();return}if(GD.busy)return;const f=[0,1,2,3].find(f=>{const [X,Y,w,h]=floorBox(f);return y>=Y&&y<=Y+h+3&&x>=X-14&&x<=X+w+14});if(f===undefined)return;
  if(guideDone()){if(GD.mute.has(f)){GD.mute.delete(f);tell('THERE IT IS')}else{GD.mute.add(f);tell(FLOOR[f].gone);GD.tried++}Snd.snap(f,.3);return}
  if(has2(f)){open(f);return}guideHear(f)}
function guideUndo(){const f=[3,2,1,0].find(has2);if(f===undefined)return;gone.add(f);drop(f);GD.mute.clear();Snd.snap(0,.35);tell('')}
// what each floor sounds like, drawn as light: one big slow wave, four knocks, a hill, a tiny fast wiggle
function shapeOf(f,x,y,w,h,k){const c=mix(INK[f],[255,250,235],.25),n=w-16;if(f===1){for(let i=0;i<4;i++){const X=x+8+Math.round((i+.5)*n/4),b=Math.max(0,Math.cos((clock*2-i*.5)*Math.PI))**6,H=Math.round(h*(.3+.3*b));rect(X-2,Math.round(y+(h-H)/2),4,H,c.map(v=>v*k*(.6+.4*b)))}return}
  const [cy,am]=[[1.5,.32],0,[2.5,.26],[13,.13]][f]||[2,.2];for(let i=0;i<n;i++){const q=i/n,e=Math.sin(q*Math.PI)**.5,Y=y+h/2-Math.sin(q*cy*6.283-clock*[2,0,3,8][f])*am*h*e*(f===2?.6+.4*Math.sin(q*9):1);rect(x+8+i,Math.round(Y)-1,1,f?2:3,c.map(v=>v*k))}}
function drawGuide(){const nx=nextFloor(),done=nx===undefined,rec=Snd.recording();for(let f=0;f<4;f++){const [x,y,w,h]=floorBox(f),here=f===nx,off=GD.mute.has(f),c=INK[f];
    if(has2(f)&&!off){const a=clock-GD.hit[f],q=clock-GD.land[f],dy=q<.18?-Math.round((1-q/.18)**2*60*L.u):0,on=made(f)&&a<.25;brick(x,y+dy,w,h,f,on?1.2:.95,made(f)&&clock-GD.t<step()?GD.s:-1,f===3||!has2(f+1)||GD.mute.has(f+1),Math.max(0,.4*(1-a/.25)));if(on)glowBox(x,y,w,h,c,.35*(1-a/.25));if(!made(f)&&here)glowBox(x,y,w,h,c,.25+.2*Math.sin(clock*5));continue}
    const k=off?.6:here?.75+.25*Math.sin(clock*4):.3;for(let i=0;i<w;i++)if(i%6<3){dot(x+i,y,c,k);dot(x+i,y+h-1,c,k)}for(let i=0;i<h;i++)if(i%6<3){dot(x,y+i,c,k);dot(x+w-1,y+i,c,k)}
    if(here||off||!done){const r=rec&&GD.f===f;if(r){const lv=Math.min(1,Snd.level()*7),W=Math.round((w-8)*lv);rect(x+Math.round((w-W)/2),y+4,W,h-8,c.map(v=>v*.55));glowBox(x,y,w,h,c,.4)}shapeOf(f,x,y,w,h,here?1:off?.6:.4)}
    if(here&&!rec)for(let i=0;i<w;i+=5)lightOn(G,x+i,y+h/2,5,c,.12)}}
let cap='';function caption(){let m='';if(GD.on){const f=nextFloor();if(Snd.recording())m="I'M LISTENING";else if(clock-GD.msgT<2.6&&GD.msg)m=GD.msg;else if(ed)m=made(ed.b)?'':FLOOR[ed.b]?FLOOR[ed.b].play:'';else if(f===undefined)m=GD.tried>1?'PRESS PLAY TO BUILD YOUR SONG':'TAKE A FLOOR OUT. HEAR IT?';else m=has2(f)?FLOOR[f].play:FLOOR[f].ask}if(m!==cap){cap=m;$('cap').textContent=m}}
// ---------- a brick: Beats' lit squares inside a Lego brick. The little lights are the loop: when it plays, and how high ----------
const pitch=LOOPS.map(l=>s=>l.r[s]/(ROWS-1));
function studs(x,y,w,c,h){const n=3,sw=Math.max(3,Math.round(w/6)),g=(w-n*sw)/(n+1);for(let i=0;i<n;i++)rect(Math.round(x+g*(i+1)+sw*i),Math.round(y)-h,sw,h,c)}
function brick(x,y,w,h,b,k,s,top=true,flash=0){if(isBeat(b)){if(LOOPS[b])beatBrick(rect,x,y,w,h,LOOPS[b].p,k,s,top,flash);return}x=Math.round(x);y=Math.round(y);const c=INK[b],body=c.map(v=>v*(b?.42:.6)*k+255*.30*flash),hi=c.map(v=>Math.min(255,v*.9*k+90*flash)),lo=c.map(v=>v*.2*k);
  if(top)studs(x,y,w,c.map(v=>v*.62*k+60*flash),Math.max(2,Math.round(h*.1)));if(own(b)){const n=h>14?2:1,rim=c.map(v=>Math.min(255,v*.78*k+90*flash));   // a buddy's brick keeps the buddy's own shape: stepped corners and a lit rim all the way round. An instrument's is square with a lip on top
    for(let i=0;i<=n;i++){const d=n-i;rect(x+d,y+i,w-2*d,1,i?body:rim);rect(x+d,y+h-1-i,w-2*d,1,i?body:rim)}rect(x,y+n,w,h-2*n,body);rect(x,y+n,1,h-2*n,rim);rect(x+w-1,y+n,1,h-2*n,rim);for(let i=1;i<=n;i++){const d=n-i;for(const X of [x+d,x+w-1-d])for(const Y of [y+i,y+h-1-i])rect(X,Y,1,1,rim)}}
  else{rect(x,y,w,h,body);rect(x,y,w,1,hi);rect(x,y+h-2,w,2,lo)}
  const p=Math.max(2,Math.floor((w-4)/STEPS)),cw=Math.max(1,p-1),x1=x+Math.round((w-p*STEPS+1)/2),a=Math.round(h*.24),H=h-a*2,l=LOOPS[b].n;
  for(let i=0;i<STEPS;i++){const X=x1+i*p;if(!l[i]){rect(X,y+a+(H>>1)-1,cw,2,c.map(v=>v*.24*k));continue}const f=pitch[b](i),now=i===s,nw=f<0?p-1||1:p<4?p:p-1,ch=f<0?H:Math.max(3,Math.min(Math.round(H*.4),nw+1)),Y=y+a+(f<0?0:Math.round((H-ch)*(1-f)));rect(X,Y,nw,ch,now?[255,250,235]:mix(c,[255,255,255],.3).map(v=>v*Math.min(1,k*1.05)));if(now)lightOn(G,X+cw/2,Y+ch/2,4,c,.9)}}
function drawPlan(){if(!planOn())return;const a=planDone()?0:1;for(let c=0;c<PARTS;c++)for(let r=song[c].length;r<need(c);r++){const x=colX(c),y=L.y0-(r+1)*L.bh,next=r===song[c].length,k=a*(next?.7+.15*Math.sin(clock*3-c*.5):.42),C=[243,217,176];
    const side=c<PARTS-1&&need(c+1)>r&&song[c+1].length<=r;for(let i=1;i<L.bw-1;i++)if(i%4<2)dot(x+i,y,C,k);for(let j=1;j<L.bh;j++)if(j%4<2){dot(x-1,y+j,C,k);if(!side)dot(x+L.bw,y+j,C,k)}}}
function drawPlate(){const C=[243,217,176],h=Math.round(7*L.u);for(let c=0;c<PARTS;c++){const on=cur&&cur.c===c,k=on?.62:.26,x=colX(c);if(!song[c].length)studs(x,L.y0,L.bw,C.map(v=>v*k*1.15),2);rect(x,L.y0,L.bw,h,C.map(v=>v*k));rect(x,L.y0,L.bw,1,C.map(v=>v*k*1.5));if(on)for(let i=2;i<L.bw;i+=3)lightOn(G,x+i,L.y0+2,2.5,C,.3)}}
function wave(x,y){let d=0;for(const r of rings){const a=clock-r.t;if(a<0)continue;const R=a*300*L.u,q=(Math.hypot(x-r.x,y-r.y)-R)/22;d+=r.s*3.2*Math.exp(-q*q)*Math.exp(-a*1.8)}return Math.min(5,d)}
function drawSong(){const lit=clock-glowT;for(let c=0;c<PARTS;c++){const on=cur&&cur.c===c,x=colX(c),sweep=lit>=0&&lit<1.6?Math.exp(-Math.pow((lit*9-c)/1.3,2)):0,after=lit>=0&&lit<3?1-lit/3:0;song[c].forEach((q,i)=>{const a=clock-q.hit,f=Math.max(0,1-a/.22),good=q.good?Math.max(0,1-(clock-q.good)/.5):0,wt=clock-q.wig,wx=wt<.35?Math.sin(wt*45)*2.5*(1-wt/.35):0,k=playing?(on?1.15:.7):Math.min(1.2,(cur&&!on?.85:1)+.2*after);
      const up=wave(x+L.bw/2,L.y0-q.y-L.bh/2);brick(x+wx,L.y0-q.y-L.bh-Math.round(up)+Math.round(q.bump),L.bw,L.bh-1,q.b,k,on&&cur.s!==undefined&&LOOPS[q.b].n[cur.s]?cur.s:-1,!song[c][i+1]||song[c][i+1].y>q.y+L.bh+1,Math.min(1,f*.55*(on||!playing?1:0)+sweep*.9+good*.6));
      if(isBeat(q.b)){if(on||sweep>.1)glowBox(x,L.y0-q.y-L.bh-Math.round(up)+Math.round(q.bump),L.bw,L.bh-1,CREAM,on?.12+.2*f:.4*sweep)}else if(on||sweep>.1)lightOn(G,x+L.bw/2,L.y0-q.y-L.bh/2,L.bw*.62,INK[q.b],on?.2+.35*f:.6*sweep)})}}
function drawRings(){for(const r of rings){const a=clock-r.t;if(a<0)continue;const R=a*300*L.u,k=r.s*Math.exp(-a*1.9),n=Math.floor(R*3);if(k<.03)continue;for(let i=0;i<n;i++){const z=i/n*6.2832,x=Math.round((r.x+Math.cos(z)*R)/3)*3,y=Math.round((r.y+Math.sin(z)*R)/3)*3;if(y>L.y0+2)continue;dot(x,y,r.c,Math.min(1,k*1.3));dot(x+1,y,r.c,Math.min(1,k*1.3));if(!(i%6))lightOn(G,x,y,2,r.c,Math.min(.28,k*.3))}}}
// no words: while hands are off, the picked buddy's brick shows the way up to the next empty slot, then comes back
let hintT=0;function drawHint(){if(GD.on||ed||!madeN()||!planOn()||planDone()||playing||F.size||clock-lastTouch<3.2||junk.length){hintT=clock;return}const t=(clock-hintT)%3.4/1.7;if(t>1)return;if(!LOOPS[pick]||!made(pick)){pick=ids().find(made);return}let c=PLAN.findIndex((_,c)=>song[c].length<need(c)&&!has(c,pick));if(c<0){c=PLAN.findIndex((_,c)=>song[c].length<need(c));const b=ids().find(b=>made(b)&&!has(c,b));if(b!==undefined)pick=b;return}
  const e=t<.12?0:Math.min(1,(t-.12)/.62),q=e*e*(3-2*e),[x0,y0]=homeXY(pick),x1=colX(c),y1=L.y0-(song[c].length+1)*L.bh,x=x0+(x1-x0)*q,y=y0+(y1-y0)*q-Math.sin(q*Math.PI)*26*L.u,w=Math.round(L.sz+(L.bw-L.sz)*q),h=Math.round(homeWH(pick)[1]+(L.bh-1-homeWH(pick)[1])*q),k=t>.86?(1-t)/.14:1;if(k<.5&&Math.floor(clock*24)%2)return;for(let i=0;i<L.bw;i+=2)lightOn(G,x1+i,y1+L.bh-1,2.5,INK[pick],.7);veil=true;brick(x,y,w,h,pick,1.15,-1);veil=false}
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
const Mt=SpeedMeter({shine:false,fire:()=>1.35,puff(){},put,dot,light:(x,y,r,c,k)=>lightOn(G,x,y,r,c,k),size:()=>[L.W,L.H],wall(){},bub(){}});
// ---------- touch ----------
const F=new Map();
function at(e){const nx=(e.clientX-$('stage').offsetLeft)/L.w*2-1,ny=e.clientY/L.h*2-1,k=1+.022*(nx*nx*.6+ny*ny*.4);return [(nx*k+1)/2*L.W,(ny*k+1)/2*L.H]}   // follow the curved glass
const setTempo=x=>{tf=Mt.at(x);tempo=Math.round(tf)};
cv.addEventListener('pointerdown',e=>{if(paused)return;const [x,y]=at(e);lastTouch=clock;try{cv.setPointerCapture(e.pointerId)}catch(_){}const uy=y/L.H*563,ux=x/L.W*260;
  if(x>L.W-56/L.p&&y<62/L.p+PZ/L.p){setPause(true);return}
  if(inEd(x,y)){edDown(e,x,y);return}
  if(ed&&y<L.py-6*L.u){close();return}
  if(GD.on&&!ed&&y<L.y0+8*L.u){guideDown(x,y);return}
  if(y<L.y0+8*L.u){const c=colAt(x),r=Math.floor((L.y0-y)/L.bh);if(r>=0&&r<song[c].length){F.set(e.pointerId,{k:'lift',c,r,x,y,x0:x,y0:y,b:song[c][r].b});return}
    F.set(e.pointerId,{k:'sweep',c,y});add(c,pick,y);return}
  if(y<L.ty+L.th+5){let i=clamp(Math.floor((x-L.px+(L.pitch-L.sz)/2)/L.pitch),0,N-1);if(own(i)&&gone.has(i))return;if(i>2){const q=ROOM.st().kept,up=q[i]&&y<L.ty+L.th-L.kh-3,k=q[up?i:i-3];if(!k||k.id===hidden){if(!k)F.set(e.pointerId,{k:'door',x,y});return}i=k.id}if(!ed)pick=i;hopAt[i]=clock;F.set(e.pointerId,{k:'tray',b:i,x,y,x0:x,y0:y});return}
  if(uy<502){F.set(e.pointerId,{k:'meter'});setTempo(x);return}
  for(const [a,b,n] of BTN)if(ux>=a-3&&ux<=b+SK+3){F.set(e.pointerId,{k:n});return}});
cv.addEventListener('pointermove',e=>{const f=F.get(e.pointerId);if(!f)return;lastTouch=clock;const [x,y]=at(e);
  if(f.k==='sweep'){const c=colAt(x);while(f.c!==c){f.c+=Math.sign(c-f.c);add(f.c,pick,y)}}
  if(f.k==='tray'||f.k==='lift'){f.x=x;f.y=y;if(Math.hypot(x-f.x0,y-f.y0)>7){if(f.k==='tray'){if(!made(f.b)){F.delete(e.pointerId);open(f.b);return}if(ed)close();pick=f.b}if(f.k==='lift'){const i=song[f.c].findIndex(q=>q.b===f.b);if(i>=0)song[f.c].splice(i,1);for(let k=Math.max(0,i);k<song[f.c].length;k++)song[f.c][k].down=false;Snd.snap(f.r,.25)}f.k='carry'}}
  if(f.k==='ed')edMove(f,x,y);if(f.k==='carry'){f.x=x;f.y=y}if(f.k==='meter')setTempo(x)});
function solo(b){const t=Snd.now();if(t===null){Snd.on();return}if(playing)return;Snd.stop();run=null;Q.length=0;for(let s=0;s<STEPS;s++)if(LOOPS[b].n[s]){Snd.play(b,s,t+.03+s*step(),step());Q.push({t:t+.03+s*step(),c:-1,s,hits:[],solo:b})}sings(b)}
function up(e){const f=F.get(e.pointerId);if(!f)return;F.delete(e.pointerId);lastTouch=clock;const [x,y]=at(e),ok=e.type==='pointerup';
  if(f.k==='door'){if(ok){Snd.snap(1,.3);ROOM.go(0)}return}
  if(f.k==='carry'){const Y=y-L.bh*.7;if(ok&&y<L.y0+12*L.u&&add(colAt(x),f.b,Y))return;home(f.b,x-L.bw/2,Y-L.bh/2);Snd.snap(0,.2);return}
  if(f.k==='ed'){if(ok)edUp(f);return}if(!ok)return;if(f.k==='tray'){ed&&ed.b===f.b?close():open(f.b);return}if(f.k==='lift'){const q=song[f.c].find(q=>q.b===f.b);if(q)q.wig=clock;pick=f.b;solo(f.b)}
  if(f.k==='play')playing?halt():start();if(f.k==='bin'){if(ed){LOOPS[ed.b].n={};LOOPS[ed.b].r={};LOOPS[ed.b].shape.fill(2);padT=-99;edTouch=clock;Snd.stop();Snd.snap(0,.35)}else if(GD.on)guideUndo();else wipe()}if(f.k==='menu'){Snd.snap(3);ROOM.go(0)}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){halt();cur=null}});
function setPause(on){paused=on;if(on)Snd.stopRec();if(on&&ed)close();$('pmenu').classList.toggle('on',on);if(on){halt();F.clear();cur=null}}
$('pcont').onclick=()=>setPause(false);$('pclear').onclick=()=>{setPause(false);wipe()};$('pchan').onclick=()=>{Snd.snap(3);setPause(false);ROOM.go(0)};
const labs=()=>[],say=s=>{$('note').textContent=s};
let mine=false;
function who(w){if(playing)halt();if(ed)close();Snd.stop();run=null;Q.length=0;cur=null;SET.who=w;for(let i=0;i<N;i++){const c=own(i)?BUDDY[i]:PLAIN[w==='both'?[0,5,2][i-3]:i];if(own(i)&&gone.has(i))drop(i);for(let k=0;k<3;k++)INK[i][k]=c[k]}sprites.clear()}
const VR=44100,to441=(y,sr)=>{if(sr===VR)return y;const z=sr/VR;return Float32Array.from({length:Math.floor(y.length/z)},(_,i)=>{const a=i*z,b=Math.floor(a);return y[b]+((y[b+1]||0)-y[b])*(a-b)})};
// give the first buddies these sounds. Any buddy left without one steps out, so nobody wears a voice that is not theirs
function drop(i){LOOPS[i].n={};LOOPS[i].r={};for(const c of song)for(let k=c.length-1;k>=0;k--)if(c[k].b===i){c.splice(k,1);c.forEach(q=>q.down=false)}}
// the recording itself, evened out in loudness, with the moment the ear hears the hit
function plain(y){const h=441,e=[];let pk=1e-6;for(let i=0;i+h<y.length;i+=h){let s=0;for(let j=0;j<h;j++)s+=y[i+j]**2;e.push(Math.sqrt(s/h))}for(const v of y)pk=Math.max(pk,Math.abs(v));const top=Math.max(...e,1e-6),k=Math.min(.22/top,.75/pk),z=y.map(v=>v*k);z.hit=Math.max(0,Math.min(.09,e.findIndex(v=>v>top*.5)*.01));return z}
async function cast(list){const vs=[];for(const y of list.slice(0,N)){vs.push(Object.assign(voice(y,VR),{src:y,oct:0}));await new Promise(r=>setTimeout(r))}vs.forEach(v=>{v.vol=v.sings?.85:1.2;v.raw=plain(v.src)});if(ed)close();halt();VOX=vs;gone.clear();for(let i=vs.length;i<N;i++){gone.add(i);if(own(i))drop(i)}finished=false;cheer=-9;pick=0;vs.forEach((_,i)=>hopAt[i]=clock+i*.12)}
const ours=()=>cast(WORDS.slice(0,N).map(w=>makeWord(w,VR)));
async function pickSet(w){if(w!=='inst'&&!mine)await ours();who(w)}   // after the guide, or for the example voices
function mic(){if(Snd.recording()){Snd.stopRec();return}if(SET.who==='inst')who('both');halt();say('Make a few sounds, with gaps');Snd.record(async(x,sr)=>{say('');const parts=chop(x,sr);if(!parts.length){say('Too quiet, try again');return}say('One moment');mine=true;await cast(parts.map(p=>to441(p.y,sr)));say(parts.length>=N?'':parts.length+(parts.length===1?' sound, 1 buddy':' sounds, '+parts.length+' buddies'))},say)}
for(const b of labs())b.onclick=()=>{const v=b.dataset.v;if(v==='guide')guide(!GD.on);else{if(GD.on)guide(false);v==='mic'?mic():pickSet(v)}tabs()};
const tabs=()=>labs().forEach(b=>{const m=b.dataset.v==='mic',r=Snd.recording();b.setAttribute('aria-pressed',m?r&&!GD.on:b.dataset.v==='guide'?GD.on:!GD.on&&!r&&b.dataset.v===SET.who);if(m)b.textContent=r&&!GD.on?'Stop':'Record'});
// ---------- each frame ----------
function tick(dt){clock+=dt;if(ed&&!run&&clock-ed.t>.22){const t=Snd.now();if(t!==null)run={ed:ed.b+1,k:0,t:t+.05}}
  if(!ed&&!GD.on&&!madeN()&&!playing&&clock-lastTouch>2&&Math.floor(clock/.35)!==Math.floor((clock-dt)/.35)){const i=Math.floor(clock/.35)%N;if(!own(i)||!gone.has(i))hopAt[pick=i]=clock}if(GD.on&&!ed&&!run&&!Snd.recording()&&!GD.busy&&madeN()){const t=Snd.now();if(t!==null)run={mix:1,k:0,t:t+.05}}sched();events();
  for(let c=0;c<PARTS;c++)song[c].forEach((q,i)=>{const to=i*L.bh;if(!q.down){q.vy-=2600*L.u*dt;q.y+=q.vy*dt;const under=i?song[c][i-1].y+L.bh:0;if(q.y<=Math.max(to,under)){q.y=Math.max(to,under);if(q.y===to){q.down=true;q.vy=0;landed(c,i)}else q.vy=i?song[c][i-1].vy:0}}q.bump*=Math.exp(-dt*16)});
  for(let i=rings.length-1;i>=0;i--)if(clock-rings[i].t>2)rings.splice(i,1);
  const want=playing&&cur?cur.n/6:clock-glowT<2.6?.8:cur&&cur.n?.2+cur.n/14:.3;lv+=(want-lv)*Math.min(1,dt*(want>lv?9:5));
  I.fill(0);G.fill(0);if(GD.on&&!ed)drawGuide();else{if(!ed)drawPlan();drawPlate();drawSong()}caption();if(ed)for(let i=0,n=L.W*L.y0*4+L.W*36;i<n;i++)if(i%4<3)I[i]*=.3;drawEd();drawRings();
  for(let i=junk.length-1;i>=0;i--){const j=junk[i];j.vy+=900*L.u*dt;j.x+=j.vx*dt;j.y+=j.vy*dt;brick(j.x,j.y,L.bw,L.bh-1,j.b,.9,-1);if(j.y>L.H)junk.splice(i,1)}
  drawBuddies();drawPile();drawHint();
  for(let i=fly.length-1;i>=0;i--){const f=fly[i],t=Math.min(1,(clock-f.t)/.24),q=t*t,[X,Y]=homeXY(f.b),hh=homeWH(f.b)[1];brick(f.x+(X-f.x)*q,f.y+(Y-f.y)*q,L.bw+(L.sz-L.bw)*q,L.bh-1+(hh-L.bh+1)*q,f.b,1,-1);if(t>=1){fly.splice(i,1);hopAt[f.b]=landT[f.b]=clock}}
  for(const f of F.values())if(f.k==='carry'){const Y=f.y-L.bh*.7,c=colAt(f.x),okc=f.y<L.y0+12*L.u&&!has(c,f.b);if(okc){const y=L.y0-song[c].length*L.bh;for(let i=0;i<L.bw;i+=2)lightOn(G,colX(c)+i,y-1,2.5,INK[f.b],.8);rect(colX(c),y-2,L.bw,2,INK[f.b])}brick(f.x-L.bw/2,Y-L.bh/2,L.bw,L.bh-1,f.b,1.1,-1,true,.12);if(isBeat(f.b))glowBox(f.x-L.bw/2-2,Y-L.bh/2-2,L.bw+4,L.bh+3,CREAM,.28);else lightOn(G,f.x,Y,L.bw*.7,INK[f.b],.35)}
  if(cheer>0&&!playing&&!finished){const k=.4+.4*Math.sin(clock*5);for(let i=0;i<46;i+=3)lightOn(G,(10+i)/260*L.W,528/563*L.H,8,[40,230,90],k)}
  Mt.draw(dt,tf,[...F.values()].some(f=>f.k==='meter'));drawBar()}
let then=0;const fr=[];
function frame(ms){requestAnimationFrame(frame);if(!ROOM.seen(1)){then=ms;return}const dt=clamp((ms-then)/1000,0,.05);fr.push(ms-then);if(fr.length>40)fr.shift();then=ms;if(paused)return;tick(dt);render();if(Snd.err()&&SET.who!=='own'&&!$('note').textContent)say('Sound: '+Snd.err())}
let was=-1;
async function boot(){if(!initGL()){$('err').style.display='grid';return}
  await new FontFace('EPPixel','url(data:font/woff2;base64,'+FONT64+')').load().then(f=>document.fonts.add(f)).catch(()=>{});
  for(const [k,f] of [['phone','beats-bg-phone.jpg'],['pad','beats-bg-pad.jpg']]){const i=new Image();i.src=f;await i.decode();BG[k]=i}
  for(let i=0;i<N;i++){const two=[];for(const k of ['rest','sing']){const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(BUD_ART[k][i]);await im.decode();const c=document.createElement('canvas');c.width=c.height=260;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,260,260);two.push(x.getImageData(0,0,260,260).data)}src.push(two)}
  layout();let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{F.clear();layout()},120)});
  cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>location.reload());
  await cast(WORDS.slice(0,N).map(w=>makeWord(w,VR)));
  who('both');
  // ---------- what the rest of the sample may ask of this room ----------
  const seed=[[[0,2],[2,3],[4,4],[6,3]],[[0,1],[3,1],[4,3],[6,2]],[[2,2],[6,3]]];   // the buddies arrive with a phrase each, so the beat has something to join. Round four is where a kid makes them
  self.SONG={L,snap:(h,v)=>Snd.snap(h,v),raw:(r,t)=>Snd.raw(r,t),now:()=>Snd.now(),on:()=>Snd.on(),tempo:()=>tempo,setTempo(v){tempo=v;if(Math.round(tf)!==v)tf=v},
    uses:id=>song.some(c=>c.some(q=>q.b===id)),pick(b){if(LOOPS[b])pick=b},
    spot(b){const [x,y]=homeXY(b);return [x,y,L.sz,L.kh].map(v=>v*L.p)},size:()=>({w:L.bw*L.p,h:(L.bh-1)*L.p}),hide(b){hidden=b},show(b){if(hidden===b)hidden=-1},arrive(b){hidden=-1;landT[b]=clock;Snd.snap(2,.4)},
    wake(){lastTouch=clock;layout()},leave(){if(ed)close();halt();cur=null;F.clear()},
    hold(e,b){const [x,y]=at(e);let f=F.get('hand');if(!f){f={k:'carry',b};pick=b;F.set('hand',f)}f.x=x;f.y=y;lastTouch=clock},
    drop(e){up({pointerId:'hand',type:e.type,clientX:e.clientX,clientY:e.clientY})},
    sync(){pileFit();const K=ROOM.st().kept,have=new Set(K.map(k=>k.id));for(let i=8;i<LOOPS.length;i++)if(LOOPS[i]&&!have.has(i))delete LOOPS[i];for(const k of K){const n={};for(let s=0;s<8;s++)if(k.p.some(r=>r[s]))n[s]=[1];LOOPS[k.id]={p:k.p,n,r:{},shape:[]};INK[k.id]=[190,140,130]}
      for(const c of song)for(let i=c.length-1;i>=0;i--)if(isBeat(c[i].b)&&!have.has(c[i].b)){c.splice(i,1);c.forEach(q=>q.down=false)}if(isBeat(pick)&&!have.has(pick))pick=0;finished=false;cheer=-9},
    dump:()=>({song:song.map(c=>c.map(q=>q.b)),tempo,loops:LOOPS.slice(0,3).map(l=>({r:{...l.r},shape:[...l.shape]})),done:finished}),
    load(s){if(ed)close();halt();cur=null;F.clear();hidden=-1;junk.length=fly.length=rings.length=0;for(const c of song)c.length=0;LOOPS.slice(0,3).forEach((l,b)=>{l.n={};l.r={};const q=s.loops&&s.loops[b];l.shape=q?[...q.shape]:Array(8).fill(2);for(const [k,r] of q?Object.entries(q.r):seed[b])setNote(b,+k,r)});SONG.sync();s.song.forEach((c,i)=>c.forEach((b,h)=>{if(LOOPS[b])song[i].push({b,y:h*L.bh,vy:0,down:true,hit:-9,wig:-9,bump:0})}));tempo=tf=s.tempo;finished=!!s.done;pick=s.kept.length?s.kept[s.kept.length-1].id:0;lastTouch=clock},
    peek:()=>({playing,cur,pick,song:song.map(c=>c.map(q=>q.b)),fly:fly.length,F:F.size,ed:ed&&ed.b,L,pile:ROOM.st().kept.map(k=>[k.id,...homeXY(k.id)]),clock,peak:Snd.peak(),finished})};
  ROOM.load();
  if(self.SONG_TEST)self.SONG_TEST({guide,GD,guideDown,floorBox,nextFloor,land,sort,who,own,pull,cast,mic,VOX:()=>VOX,gone,tick,render,L,song,add,start,wipe,LOOPS,PLAN,Snd,colX,open,close,setNote,made,SET,getEd:()=>ed,edS:s=>{edS={s,t:clock}},edDown,get:()=>({playing,cur,clock,finished,cheer,lv,Q:Q.length,run,pick,tempo}),fps:()=>1000*fr.length/fr.reduce((a,b)=>a+b,0),set:o=>{if('playing'in o)playing=o.playing;if('cur'in o)cur=o.cur;if(o.sing)o.sing.forEach(sings)}});if(!self.SONG_STILL)requestAnimationFrame(frame)}
boot();
}
