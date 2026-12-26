{const $=i=>document.getElementById(i),KEY='epRadioBench1';
const SL=[['bass','Lows start at',40,1200,1,'Hz'],['top','Highs stop at',900,12000,1,'Hz'],['box','Boxiness',0,12,0,'dB'],['tone','Box pitch',300,3500,1,'Hz'],['warm','Tape warmth'],['squash','Squash'],['wobble','Wobble'],['grit','Grit'],['crackle','Crackle'],['static','Static'],['fade','Fade in, out']];
let P={...STARTS.garage.p},breathe=0,start='garage',knob=1,mode='mine',src='band',favs=[],fav=-1,whoosh=false;
try{const s=JSON.parse(localStorage.getItem(KEY))||{};if(s.P)P={...CLEAN,...s.P};if(s.start in STARTS||s.start==='')start=s.start;breathe=s.breathe?1:0;if(s.knob>=0&&s.knob<=1)knob=s.knob;if(['band','piano','voice','drums'].includes(s.src))src=s.src;if(Array.isArray(s.favs))favs=s.favs.filter(f=>f&&f.P).map(f=>({...f,P:{...CLEAN,...f.P}}));whoosh=!!s.whoosh}catch(e){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({P,breathe,start,knob,src,favs,whoosh}))}catch(e){}};
// ---------- sound ----------
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let ctx=null,G=null,playing=false,loops=null,hush=null,err='',missing='';const files={},wavs={};
// the recordings are plain numbers in a file, read by hand, so no phone can refuse to decode them
async function wav(n){if(wavs[n])return wavs[n];const r=await fetch('sounds/'+n+'.wav');if(!r.ok)throw Error(n);const ab=await r.arrayBuffer(),v=new DataView(ab);let o=12,rate=32000;while(o+8<=ab.byteLength){const id=v.getUint32(o),len=v.getUint32(o+4,true);if(id===0x666d7420)rate=v.getUint32(o+12,true);if(id===0x64617461){const m=Math.min(len,ab.byteLength-o-8)>>1,d=new Float32Array(m);for(let i=0;i<m;i++)d[i]=v.getInt16(o+8+i*2,true)/32768;return wavs[n]={d,rate}}o+=8+len+(len&1)}throw Error(n)}
const buf=w=>{const b=ctx.createBuffer(1,w.d.length,w.rate);b.getChannelData(0).set(w.d);return b};
const LOOPS=['piano','voice','drums'],NOTES=[60,63,66,69,72],all=[...LOOPS,...NOTES.flatMap(m=>['piano-'+m,'oohs-'+m])];
const got=Promise.all(all.map(n=>wav(n).catch(()=>wav(n)).catch(()=>{missing=n})));
const parts=()=>src==='band'?LOOPS:[src];
function hushStart(){   // a silent loop moves iPhone web sound to the media channel, so the silent switch can't mute it
  if(!IOS)return;if(!hush){const n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),s=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));s(0,'RIFF');v.setUint32(4,36+n,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,'data');v.setUint32(40,n,true);b.fill(128,44);
    let q='';for(const c of b)q+=String.fromCharCode(c);hush=new Audio('data:audio/wav;base64,'+btoa(q));hush.loop=true;hush.setAttribute('playsinline','')}hush.play().catch(()=>{})}
function wake(){if(!ctx||(ctx.state==='running'&&ctx.currentTime>0))return;ctx.resume().then(()=>{err=''}).catch(x=>{err=String(x&&x.name||x)});try{const b=ctx.createBufferSource();b.buffer=ctx.createBuffer(1,1,ctx.sampleRate);b.connect(ctx.destination);b.start(0)}catch(_){}}
for(const t of ['touchend','pointerup','click'])addEventListener(t,wake,true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();if(hush)document.hidden?hush.pause():hush.play().catch(()=>{})});
function ac(){if(ctx)return ctx;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})}catch(e){err='no audio engine';return null}
  const V=v=>{const g=ctx.createGain();g.gain.value=v;return g};G={input:V(1),loop:V(0),part:{},trim:{dry:V(.3),today:V(.3),mine:V(.3)},sel:{dry:V(0),today:V(0),mine:V(0)},an:ctx.createAnalyser()};
  G.loop.connect(G.input);G.input.connect(G.trim.dry);todayRadio(ctx,G.input,true).connect(G.trim.today);G.my=myRadio(ctx,G.input,true);G.my.out.connect(G.trim.mine);
  const ear=earGuard(ctx);for(const k in G.trim){G.trim[k].connect(G.sel[k]);G.sel[k].connect(ear.in)}ear.out.connect(ctx.destination);G.an.fftSize=2048;G.an.smoothingTimeConstant=.75;ear.out.connect(G.an);
  G.my.set(at(P,knob),breathe,0,0);G.sel[mode].gain.value=1;return ctx}
async function play(on){if(on){hushStart();if(!ac())return say();wake();playing=true;ui();await got;if(!playing)return;
    if(!loops){loops={};const t=ctx.currentTime+.06;for(const n of LOOPS)if(wavs[n]){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf(wavs[n]);s.loop=true;g.gain.value=0;s.connect(g);g.connect(G.loop);s.start(t);loops[n]=g}match()}
    mix();G.loop.gain.setTargetAtTime(1,ctx.currentTime,.02)}
  else{playing=false;if(G)G.loop.gain.setTargetAtTime(0,ctx.currentTime,.02)}ui()}
function mix(){if(!loops)return;const p=parts();for(const n in loops)loops[n].gain.setTargetAtTime(p.includes(n)?(p.length>1?({piano:.75,voice:.6,drums:.7})[n]:1):0,ctx.currentTime,.015)}
// ---------- same loudness for all three. Rendered silently in the background, at four spots along the knob ----------
const GOAL=()=>src==='drums'?-29:-21,MAX=16,trims={dry:-8,today:-8,mine:[-8,-8,-8,-8]};let job=0,busy=false,again=false,base='';
const mineTrim=()=>{const x=knob*3,i=Math.min(2,Math.floor(x)),a=trims.mine;return a[i]+(a[i+1]-a[i])*(x-i)},lin=d=>Math.pow(10,d/20);
function applyTrim(tc=.04){if(!G)return;const t=ctx.currentTime;G.trim.dry.gain.setTargetAtTime(lin(trims.dry),t,tc);G.trim.today.gain.setTargetAtTime(lin(trims.today),t,tc);G.trim.mine.gain.setTargetAtTime(lin(mineTrim()),t,tc)}
function match(ms=120){clearTimeout(job);job=setTimeout(async()=>{if(!ctx||!wavs[parts()[0]])return;if(busy){again=true;return}busy=true;
    const mixed=()=>{const p=parts().filter(n=>wavs[n]),b=buf(wavs[p[0]]),o=b.getChannelData(0),lv={piano:.75,voice:.6,drums:.7};if(p.length>1){o.fill(0);for(const n of p){const d=wavs[n].d;for(let i=0;i<o.length&&i<d.length;i++)o[i]+=d[i]*lv[n]}}return [b]};
    try{const s=mixed(),tr=l=>Math.max(-30,Math.min(MAX,GOAL()-l)),was=src;
      if(base!==src){const d=tr(await measure(s,(a,i)=>i)),y=tr(await measure(s,(a,i)=>todayRadio(a,i,false)));if(was===src){trims.dry=d;trims.today=y;base=src;applyTrim()}}
      const m=[];for(const k of [0,1/3,2/3,1]){const q=at(P,k);m.push(tr(await measure(s,(a,i)=>{const o=myRadio(a,i,false);o.set({...q,fade:0,wobble:0},0,0,0);return o.out})))}
      if(was===src){trims.mine=m;applyTrim()}}catch(e){console.log('match',e&&e.message)}
    busy=false;if(again){again=false;match(0)}},ms)}
function push(tc=.03){if(G)G.my.set(at(P,knob),breathe,ctx.currentTime,tc);applyTrim();keep()}
function setMode(m){mode=m;if(G)for(const k in G.sel)G.sel[k].gain.setTargetAtTime(k===m?1:0,ctx.currentTime,.006);ui()}
// ---------- keys ----------
const KM=[60,62,64,65,67,69,71,72],KC=['#E5484D','#F07B3F','#F2B233','#8CC63F','#3FB8A5','#4B9BE8','#A35BD6','#E5669B'],on={};
async function down(id,m){up(id);hushStart();if(!ac())return;wake();const v=on[id]={};const i=src==='voice'?'oohs':'piano';let s=NOTES[0];for(const n of NOTES)if(Math.abs(n-m)<Math.abs(s-m))s=n;const w=await wav(i+'-'+s).catch(()=>null);if(on[id]!==v||!w)return;if(base===''&&!busy)match(0);
  const n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=buf(w);n.playbackRate.value=Math.pow(2,(m-s)/12);n.connect(g);g.connect(G.input);n.start();v.n=n;v.g=g}
function up(id){const v=on[id];if(!v)return;delete on[id];if(v.g){v.g.gain.setTargetAtTime(0,ctx.currentTime,.09);v.n.stop(ctx.currentTime+.8)}}
const kf={};const lit=()=>[...$('keys').children].forEach((b,i)=>b.classList.toggle('d',Object.values(kf).includes(i)));
KM.forEach((m,i)=>{const b=document.createElement('button');b.textContent='CDEFGABC'[i];b.style.background=`linear-gradient(${KC[i]}88,${KC[i]})`;b.setAttribute('aria-label','Key '+'CDEFGABC'[i]);$('keys').append(b);
  b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();down('k'+i,m)}});b.addEventListener('keyup',()=>up('k'+i))});
const which=e=>{const r=$('keys').getBoundingClientRect();return e.clientY<r.top-20||e.clientY>r.bottom+20?-1:Math.max(0,Math.min(7,Math.floor((e.clientX-r.left)/r.width*8)))};
$('keys').addEventListener('pointerdown',e=>{e.preventDefault();try{$('keys').setPointerCapture(e.pointerId)}catch(_){}const i=which(e);kf[e.pointerId]=i;down(e.pointerId,KM[i]);lit()});
$('keys').addEventListener('pointermove',e=>{if(!(e.pointerId in kf))return;const i=which(e);if(i<0||i===kf[e.pointerId])return;kf[e.pointerId]=i;down(e.pointerId,KM[i]);lit()});
for(const t of ['pointerup','pointercancel'])$('keys').addEventListener(t,e=>{delete kf[e.pointerId];up(e.pointerId);lit()});
// ---------- controls ----------
const els={},pos=([k,,a=0,b=1,log])=>log?Math.log(P[k]/a)/Math.log(b/a):(P[k]-a)/(b-a),val=([,,a=0,b=1,log],x)=>log?a*Math.pow(b/a,x):a+(b-a)*x;
const show=([k,,,,,u])=>u==='Hz'?(P[k]>=1000?(P[k]/1000).toFixed(1)+' kHz':Math.round(P[k])+' Hz'):u==='dB'?'+'+P[k].toFixed(1)+' dB':Math.round(P[k]*100)+'';
function edited(){start='';fav=-1;knob=1;if(P.top<P.bass*1.6)P.top=P.bass*1.6;push();match();if(mode!=='mine')setMode('mine');else ui()}
for(const d of SL){const r=document.createElement('div');r.className='s';r.innerHTML=`<label for="i-${d[0]}">${d[1]}</label><div class="t"><i></i><b></b><input type="range" id="i-${d[0]}" min="0" max="100" step="1"></div><output></output>`;$('sl').append(r);
  const t=r.querySelector('.t'),n=r.querySelector('input'),go=x=>{P[d[0]]=val(d,Math.max(0,Math.min(1,x)));edited()};els[d[0]]={r,t,n,d};let id=null,x0=0;const f=e=>{const b=t.getBoundingClientRect();return (e.clientX-b.left)/b.width};
  t.addEventListener('pointerdown',e=>{id=e.pointerId;x0=e.clientX;try{t.setPointerCapture(id)}catch(_){}});
  t.addEventListener('pointermove',e=>{if(e.pointerId===id&&(x0===null||Math.abs(e.clientX-x0)>4)){x0=null;go(f(e))}});
  t.addEventListener('pointerup',e=>{if(e.pointerId===id)go(f(e));id=null});t.addEventListener('pointercancel',()=>{id=null});n.addEventListener('input',()=>go(n.value/100))}
for(const k in STARTS){const b=document.createElement('button');b.dataset.v=k;b.textContent=STARTS[k].n;b.addEventListener('click',()=>{P={...STARTS[k].p};breathe=STARTS[k].breathe;start=k;fav=-1;push(.05);match(0);setMode('mine')});$('starts').append(b)}
for(const b of $('ab').children)b.addEventListener('click',()=>setMode(b.dataset.v));
for(const b of $('src').children)b.addEventListener('click',()=>{src=b.dataset.v;mix();match(0);keep();ui();if(!playing)play(true)});
$('play').addEventListener('click',()=>play(!playing));
$('breathe').addEventListener('change',e=>{breathe=e.target.checked?1:0;edited()});$('whoosh').addEventListener('change',e=>{whoosh=e.target.checked;keep()});
// ---------- the big knob: 270 degrees, follows the finger round, with the needle never jumping across the gap ----------
let turn=null,wt=0;const ang=e=>{const r=$('knob').getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)};
function setKnob(v){const was=knob;knob=Math.max(0,Math.min(1,v));if(whoosh&&G&&knob!==was){const t=ctx.currentTime;G.my.tb.frequency.setTargetAtTime(500*Math.pow(6,knob),t,.03);G.my.tn.gain.cancelScheduledValues(t);G.my.tn.gain.setTargetAtTime(Math.min(.1,Math.abs(knob-was)*3)*(.35+.65*knob),t,.02);G.my.tn.gain.setTargetAtTime(0,t+.09,.07)}
  push(.02);if(mode!=='mine')setMode('mine');else ui()}
$('knob').addEventListener('pointerdown',e=>{turn={id:e.pointerId,a:ang(e),k:knob};try{$('knob').setPointerCapture(e.pointerId)}catch(_){}});
$('knob').addEventListener('pointermove',e=>{if(!turn||turn.id!==e.pointerId)return;const a=ang(e);let d=a-turn.a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;turn.a=a;turn.k=Math.max(-.08,Math.min(1.08,turn.k+d/(1.5*Math.PI)));setKnob(turn.k)});
for(const t of ['pointerup','pointercancel'])$('knob').addEventListener(t,()=>{turn=null});
$('knob').addEventListener('keydown',e=>{const d={ArrowUp:.05,ArrowRight:.05,ArrowDown:-.05,ArrowLeft:-.05,Home:-1,End:1}[e.key];if(d){e.preventDefault();setKnob(knob+d)}});
// ---------- favourites ----------
const words=(n,p,b,k)=>`${n}: `+[`lows start at ${Math.round(p.bass)} Hz`,`highs stop at ${Math.round(p.top)} Hz`,`boxiness ${p.box.toFixed(1)} dB at ${Math.round(p.tone)} Hz`,...[['warm','warmth'],['squash','squash'],['wobble','wobble'],['grit','grit'],['crackle','crackle'],['static','static'],['fade','fade']].map(([q,w])=>`${w} ${Math.round(p[q]*100)}`),b?'static breathes':'static steady',`knob ${Math.round(k*100)}`].join(', ');
const nameNow=()=>fav>=0?favs[fav].n:start?STARTS[start].n:'Yours',report=()=>['Echo Pop Radio',words('Now ('+nameNow()+')',P,breathe,knob),...favs.map(f=>words(f.n,f.P,f.b,f.k))].join('\n');
$('save').addEventListener('click',()=>{const n=1+Math.max(0,...favs.map(f=>+(/\d+$/.exec(f.n)||[0])[0]));favs.push({n:'Favourite '+n,P:{...P},b:breathe,k:knob});fav=favs.length-1;keep();favUI();ui()});
$('copy').addEventListener('click',async()=>{const t=report();let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){try{const r=document.createRange();r.selectNodeContents($('txt'));const s=getSelection();s.removeAllRanges();s.addRange(r);ok=document.execCommand('copy')}catch(_){}}$('copy').textContent=ok?'Copied':'Select the text below';setTimeout(()=>$('copy').textContent='Copy settings',2200)});
function favUI(){$('favs').replaceChildren(...favs.map((f,i)=>{const r=document.createElement('div'),b=document.createElement('button'),c=document.createElement('canvas'),x=document.createElement('button'),s=document.createElement('span');r.className='fav';s.textContent=f.n;b.append(c,s);b.dataset.i=i;x.textContent='×';x.setAttribute('aria-label','Remove '+f.n);
  b.addEventListener('click',()=>{P={...f.P};breathe=f.b;knob=f.k;start='';fav=i;push(.05);match(0);setMode('mine')});x.addEventListener('click',()=>{favs.splice(i,1);fav=fav===i?-1:fav>i?fav-1:fav;keep();favUI();ui()});
  c.width=184;c.height=68;const g=c.getContext('2d');g.fillStyle='#8CC63F';for(let q=0;q<46;q++){const h=Math.max(0,1+shape(f.P,FQ(q/45))/36)*52;g.fillRect(q*4,68-h,3,h)}r.append(b,x);return r}))}
// ---------- pictures ----------
const FQ=x=>50*Math.pow(240,x),XF=f=>Math.log(f/50)/Math.log(240),TODAY={one:1,bass:320,top:3600,tone:1100,box:4,warm:0};
let spec=null,drag=null;
const fit=c=>{const r=c.getBoundingClientRect(),d=Math.min(3,devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}return [c.getContext('2d'),r.width,r.height,d]};
const Y=(db,H)=>H-30-Math.max(0,Math.min(1.12,1+db/36))*(H-60);
function screen(){const [g,W,H,d]=fit($('scr'));if(!W)return;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
  const q=mode==='dry'?CLEAN:mode==='today'?TODAY:at(P,knob),n=Math.floor(W/6),glow=g.createRadialGradient(W/2,H,10,W/2,H,W*.6);glow.addColorStop(0,'#1f3d1b');glow.addColorStop(1,'#0a1410');g.fillStyle=glow;g.fillRect(0,0,W,H);
  let s=null;if(G&&ctx.state==='running'){spec=spec||new Float32Array(G.an.frequencyBinCount);G.an.getFloatFrequencyData(spec);s=spec}
  for(let i=0;i<n;i++){const f=FQ((i+.5)/n),top=Y(mode==='dry'?0:shape(q,f),H),x=i*6;g.fillStyle='#8cc63f38';for(let y=H-30;y>top;y-=6)g.fillRect(x+1,y-5,4,4);
    if(s){const a=Math.max(1,Math.floor(FQ(i/n)/ctx.sampleRate*2048)),b=Math.max(a+1,Math.ceil(FQ((i+1)/n)/ctx.sampleRate*2048));let m=-140;for(let j=a;j<b&&j<s.length;j++)m=Math.max(m,s[j]);const lv=Math.max(0,Math.min(1,(m+92+6*Math.log2(f/200+.5))/62))*(H-60);g.fillStyle='#c9f58a';for(let y=H-30;y>H-30-lv;y-=6)g.fillRect(x+1,y-5,4,4)}}
  g.fillStyle='#e9ffc4';for(let i=0;i<n;i++){const y=Y(mode==='dry'?0:shape(q,FQ((i+.5)/n)),H);if(y<H-31)g.fillRect(i*6+1,Math.round(y/3)*3-2,5,3)}
  g.font='600 13px -apple-system,system-ui,sans-serif';g.fillStyle='#a9c98a';g.textBaseline='alphabetic';g.textAlign='left';g.fillText('Low',10,H-10);g.textAlign='right';g.fillText('High',W-10,H-10);
  g.textAlign='center';g.fillStyle='#e9ffc4';g.fillText(mode==='dry'?'No effect':mode==='today'?"Today's Radio":nameNow(),W/2,H-10);
  if(mode==='mine'){for(const [k,x,y] of grips(q,W,H)){g.fillStyle=drag===k?'#fff':'#f3ddb4';g.shadowColor='#f3ddb4';g.shadowBlur=10;g.fillRect(x-6,y-6,12,12);g.shadowBlur=0}}
  g.fillStyle='#00000030';for(let y=0;y<H;y+=3)g.fillRect(0,y,W,1)}
const grips=(q,W,H)=>[['bass',Math.max(10,XF(q.bass)*W),H-60],['box',XF(q.tone)*W,Math.max(12,Y(shape(q,q.tone),H))],['top',Math.min(W-10,XF(q.top)*W),H-60]];
$('scr').addEventListener('pointerdown',e=>{const r=$('scr').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(mode!=='mine')setMode('mine');let b=1e9;for(const [k,a,c] of grips(at(P,knob),r.width,r.height)){const m=Math.hypot(a-x,c-y);if(m<b){b=m;drag=k}}if(b>70){drag=null;return}try{$('scr').setPointerCapture(e.pointerId)}catch(_){}});
$('scr').addEventListener('pointermove',e=>{if(!drag)return;const r=$('scr').getBoundingClientRect(),f=FQ(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  if(drag==='bass')P.bass=cl(Math.min(f,P.top/1.6),40,1200);else if(drag==='top')P.top=cl(Math.max(f,P.bass*1.6),900,12000);else{P.tone=cl(f,300,3500);P.box=cl((r.height*.52-(e.clientY-r.top))/r.height*24,0,12)}edited()});
for(const t of ['pointerup','pointercancel'])$('scr').addEventListener(t,()=>{drag=null});
function drawKnob(){const [g,W,,d]=fit($('knob'));if(!W)return;const px=4,n=Math.floor(W/px),c=n/2;g.setTransform(d*W/n,0,0,d*W/n,0,0);g.clearRect(0,0,n,n);const A0=.75*Math.PI,a=A0+knob*1.5*Math.PI;
  const gl=g.createRadialGradient(c,c,n*.2,c,c,n*.5);gl.addColorStop(0,`rgba(140,198,63,${.12+.3*knob})`);gl.addColorStop(1,'rgba(140,198,63,0)');g.fillStyle=gl;g.fillRect(0,0,n,n);
  for(let i=0;i<=27;i++){const t=A0+i/27*1.5*Math.PI,on=i/27<=knob+.001&&knob>0,r=n*.455;g.fillStyle=on?'#c9f58a':'#40364c';const s=i%9?2:3;g.fillRect(Math.round(c+Math.cos(t)*r-s/2),Math.round(c+Math.sin(t)*r-s/2),s,s)}
  const R=n*.365;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x+.5-c,Yy=y+.5-c,r=Math.hypot(X,Yy);if(r>R)continue;const l=(-X-Yy)/(R*1.42),rim=r>R-2.2,cup=r<R*.74;let v=rim?.62+l*.38:cup?.3-l*.07:.4+l*.2;if(!rim&&!cup&&Math.floor((Math.atan2(Yy,X)+Math.PI)*9)%2)v-=.07;g.fillStyle=`rgb(${Math.round(243*v)},${Math.round(221*v*.93)},${Math.round(180*v*.95)})`;g.fillRect(x,y,1.12,1.12)}
  for(let r=R*.3;r<R*.93;r+=.5){g.fillStyle=knob>.01?'#c9f58a':'#f3ddb4';g.fillRect(Math.round(c+Math.cos(a)*r-1.5),Math.round(c+Math.sin(a)*r-1.5),3,3)}}
let knobWas='';
function say(){let t='',bad=false;if(err){t='Sound: '+err;bad=true}else if(missing){t='One recording did not load ('+missing+'). Reload the page.';bad=true}else if(ctx&&playing&&ctx.state!=='running'){t='The phone is holding the sound back. Tap Play again.';bad=true}else if(playing&&!loops)t='Loading the loop';else if(!playing)t='Tap Play or pick a loop.';else t=base===src&&!busy?'No effect, Today\'s and Yours are matched in loudness.':'Matching the loudness';$('say').textContent=t;$('say').className=bad?'bad':''}
function ui(){for(const b of $('ab').children)b.setAttribute('aria-pressed',b.dataset.v===mode);for(const b of $('src').children)b.setAttribute('aria-pressed',b.dataset.v===src);for(const b of $('starts').children)b.setAttribute('aria-pressed',b.dataset.v===start);
  $('favs').querySelectorAll('[data-i]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===fav));$('play').textContent=playing?'Stop':'Play';$('play').setAttribute('aria-pressed',playing);$('breathe').checked=!!breathe;$('whoosh').checked=whoosh;
  for(const k in els){const {t,n,d,r}=els[k],x=Math.max(0,Math.min(1,pos(d)));t.children[0].style.width=x*100+'%';t.children[1].style.left=x*100+'%';n.value=Math.round(x*100);n.setAttribute('aria-valuetext',show(d));r.querySelector('output').textContent=show(d)}
  const K=Math.round(knob*100);$('kv').textContent=K===0?'Clean':K===100?'Full radio':K+' on the way to radio';$('knob').setAttribute('aria-valuenow',K);$('txt').textContent=report();say()}
let tk=0;function frame(){requestAnimationFrame(frame);if(document.hidden)return;screen();const s=knob+'|'+$('knob').clientWidth;if(s!==knobWas){knobWas=s;drawKnob()}if(++tk%30===0)say()}
if(innerWidth>=820)$('left').style.display='grid';addEventListener('resize',()=>{$('left').style.display=innerWidth>=820?'grid':'contents';knobWas=''});
favUI();ui();frame();
window.__bench={get s(){return {P,breathe,start,knob,mode,src,favs,playing,trims,busy,base,state:ctx&&ctx.state}},get G(){return G},setMode,setKnob,get ctx(){return ctx}}}
