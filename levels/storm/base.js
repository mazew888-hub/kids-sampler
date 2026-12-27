// Rough instruments: what they all share (look, sound, touch). Each instrument is one small file that adds itself to PLAY.
let ctx=null,bus,noise,hush=null;
const $=i=>document.getElementById(i),cv=$('c'),m=cv.getContext('2d'),INK='#f8ead2',HUE=['#ff4fa8','#ff6a3d','#ffb52e','#d6e05a','#4fe0b0','#3aa8ff','#7d7cff','#c96bff'];
// ---------- the look: draw small on one pixel grid, then lay light, scan lines and grain over it ----------
const PX=3,fog=document.createElement('canvas'),fc=[125,90,220],mk=()=>document.createElement('canvas'),lo=mk(),g=lo.getContext('2d'),b0=mk(),b1=mk(),b2=mk(),grain=mk(),over=mk();let W=0,H=0,DP=1;
grain.width=grain.height=128;{const q=grain.getContext('2d'),d=q.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=26}q.putImageData(d,0,0)}
function size(){const r=cv.getBoundingClientRect();DP=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*DP;cv.height=H*DP;lo.width=Math.ceil(W/PX);lo.height=Math.ceil(H/PX);b0.width=Math.ceil(W/6);b0.height=Math.ceil(H/6);b1.width=Math.ceil(W/12);b1.height=Math.ceil(H/12);b2.width=Math.ceil(W/24);b2.height=Math.ceil(H/24);
  over.width=cv.width;over.height=cv.height;const q=over.getContext('2d');q.fillStyle='rgba(8,2,16,.26)';for(let y=0;y<over.height;y+=PX*DP)q.fillRect(0,y,over.width,DP);const v=q.createRadialGradient(over.width/2,over.height/2,over.height*.3,over.width/2,over.height/2,Math.hypot(over.width,over.height)*.56);v.addColorStop(0,'rgba(8,2,16,0)');v.addColorStop(1,'rgba(8,2,16,.42)');q.fillStyle=v;q.fillRect(0,0,over.width,over.height)}
function show(kick,tint,t,place,words){fog.width=48;fog.height=48;{const q=fog.getContext('2d');[1,3,5].forEach((k,i)=>{fc[i]+=(parseInt(tint.slice(k,k+2),16)-fc[i])*.03});for(const [n,y,a,sp] of [[5,34,.17,.5],[4,43,.24,-.9]])for(let i=0;i<n;i++){const x=((i/n*64+t*sp+n*7)%64+64)%64-8,yy=y+Math.sin(t*.15+i*2.1)*2,G_=q.createRadialGradient(x,yy,0,x,yy,13);G_.addColorStop(0,`rgba(${fc.map(v=>v*.72|0).join()},${a+kick*.12})`);G_.addColorStop(1,`rgba(${fc.map(v=>v*.72|0).join()},0)`);q.fillStyle=G_;q.fillRect(0,0,48,48)}}for(const [c,s] of [[b0,lo],[b1,b0],[b2,b1]]){const q=c.getContext('2d');q.clearRect(0,0,c.width,c.height);q.drawImage(s,0,0,c.width,c.height)}
  const w=cv.width,h=cv.height;m.globalCompositeOperation='source-over';m.globalAlpha=1;m.imageSmoothingEnabled=false;m.drawImage(place,0,0,lo.width*PX*DP,lo.height*PX*DP);if(!(it&&it.world)){m.fillStyle='rgba(16,7,30,.34)';m.fillRect(0,0,w,h)}
  m.globalCompositeOperation='lighter';m.imageSmoothingEnabled=true;m.drawImage(fog,0,0,w,h);if(it&&it.mist)it.mist(m,w,h,false);m.globalAlpha=.75+kick*.25;m.drawImage(b2,0,0,w,h);m.globalAlpha=.7;m.drawImage(b1,0,0,w,h);m.globalCompositeOperation='source-over';m.imageSmoothingEnabled=false;m.globalAlpha=1;m.drawImage(lo,0,0,lo.width*PX*DP,lo.height*PX*DP);
  m.globalCompositeOperation='lighter';m.globalAlpha=.16;m.drawImage(lo,-2*DP,0,lo.width*PX*DP,lo.height*PX*DP);m.drawImage(lo,2*DP,0,lo.width*PX*DP,lo.height*PX*DP);if(it&&it.mist)it.mist(m,w,h,true);m.globalCompositeOperation='source-over';m.globalAlpha=1;words();m.drawImage(over,0,0);
  const ox=Math.random()*128|0,oy=Math.random()*128|0;m.globalCompositeOperation='overlay';for(let y=-oy;y<h;y+=256)for(let x=-ox;x<w;x+=256)m.drawImage(grain,x,y,256,256);m.globalCompositeOperation='source-over'}
// a ring of light with a drop of colour hanging inside it. f(angle 0..1) gives the edge, so the shape is the sound
function light(x,y,rx,ry,f,c,{a=1,lw=5,fill=.3,core=0,t=0}={}){g.save();g.scale(1/PX,1/PX);g.beginPath();for(let i=0;i<=72;i++){const u=i/72,an=u*2*Math.PI-Math.PI/2,r=f(u%1);g.lineTo(x+Math.cos(an)*rx*r,y+Math.sin(an)*ry*r)}g.closePath();g.fillStyle=c;g.globalAlpha=a*fill;g.fill();g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=lw;g.lineJoin='round';g.stroke();
  if(core>0){const an=t*1.7,px=x+Math.cos(an)*rx*.25,py=y+Math.sin(an)*ry*.25,k=Math.min(rx,ry)*.36*core;g.beginPath();g.moveTo(x+Math.cos(an+3.14)*rx*.86,y+Math.sin(an+3.14)*ry*.86);g.quadraticCurveTo(px+Math.sin(an)*k*.7,py-Math.cos(an)*k*.7,px+Math.sin(an)*k,py-Math.cos(an)*k);g.arc(px,py,k,an-Math.PI/2,an+Math.PI/2);g.quadraticCurveTo(px-Math.sin(an)*k*.7,py+Math.cos(an)*k*.7,x+Math.cos(an+3.14)*rx*.86,y+Math.sin(an+3.14)*ry*.86);g.fill()}g.restore()}
const bar=(x,y,w,h,c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;g.fillRect(Math.round(x/PX),Math.round(y/PX),Math.max(1,Math.round(w/PX)),Math.max(1,Math.round(h/PX)));g.globalAlpha=1};
const word=(s,x,y,z,c=INK)=>{m.fillStyle=c;m.font=`900 ${z*DP}px "League Spartan",sans-serif`;m.textAlign='center';m.textBaseline='middle';m.fillText(s,x*DP,y*DP)};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),say=s=>{if($('say').textContent!==s)$('say').textContent=s};
// ---------- the places: dim pixel silhouettes in layers with haze between, drawn once per game and size ----------
const PLACE={pass:['#1b1440','#3b2f86','#6a5bd0','#130b2a'],away:['#2a0f35','#6b1c55','#c23a78','#1c0a26'],gaps:['#0f1c45','#235a8c','#3f9db0','#0b1230']},scenes={};
function scene(k){const w=lo.width,h=lo.height,id=k+w+'x'+h;if(scenes[id])return scenes[id];const c=mk(),q=c.getContext('2d'),[sky,mid,haze,near]=PLACE[k];c.width=w;c.height=h;let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,mix=(a,b,u)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-u)+parseInt(b.slice(i,i+2),16)*u).toString(16).padStart(2,'0')).join('');
  const R=(x,y,a,b,f)=>{q.fillStyle=f;q.fillRect(x|0,y|0,Math.max(1,a|0),Math.max(1,b|0))},mist=(y,b,a)=>{const G=q.createLinearGradient(0,y-b,0,y+b*.7);G.addColorStop(0,haze+'00');G.addColorStop(.6,haze+a);G.addColorStop(1,haze+'00');q.fillStyle=G;q.fillRect(0,y-b,w,b*2)};
  for(let i=0;i<9;i++)R(0,h*i/9,w,h/9+1,mix(sky,mid,(i/8)*.75));
  if(k==='pass'){const fl=h*.7;for(let L=0;L<3;L++){const u=L/2,n=[9,6,3][L];for(let i=0;i<n;i++){const x=(i+.15+rnd()*.7)/n*w,tw=w*(.02+.026*L)*(.7+rnd()*.6),col=mix(mix(mid,haze,.12),near,.3+u*.6);for(let y=0;y<fl+L*5;y+=2){const j=rnd()<.25?1:0,f=Math.max(0,(y-fl*.86)*.12);R(x-j-f,y,tw+j*2+f*2,2,col)}for(let b=0;b<10+L*5;b++)R(x+(rnd()-.5)*w*.24,rnd()*h*(.1+.05*L),3+rnd()*9,2+rnd()*3,col)}mist(fl*(.92+L*.05),h*(.22-.04*L),['66','55','33'][L])}R(0,fl+8,w,h,near)}
  if(k==='away'){for(let i=0;i<4;i++){const x=(i+.12)/4*w,pw=w*.19;R(x,0,pw,h,mix(sky,near,.55));R(x,0,1,h,mix(sky,haze,.35));for(let y=5;y<h*.7;y+=4)if(rnd()<.55)R(x+3,y,2+rnd()*3,1,mix(sky,haze,.3+rnd()*.4))}for(let i=0;i<9;i++){let x=rnd()*w,y=h*(.12+rnd()*.5);const col=mix(sky,haze,.38);for(let s=0;s<4;s++){const d=(8+rnd()*22)*(rnd()<.5?-1:1);if(s%2){R(x,Math.min(y,y+d),1,Math.abs(d),col);y+=d}else{R(Math.min(x,x+d),y,Math.abs(d),1,col);x+=d}}R(x-1,y-1,3,3,mix(sky,haze,.75))}mist(h*.68,h*.24,'55');R(0,h*.7,w,h,near);R(0,h*.7,w,1,mix(sky,haze,.7))}
  if(k==='gaps'){for(let L=0;L<3;L++){const col=mix(mix(mid,haze,.15),near,.25+L*.33),b=h*(.4+.2*L);let y=b;for(let x=0;x<w;x+=2){y=b+Math.sin(x/w*(7+L*4)+L*2)*h*.055+Math.sin(x/w*(19-L*3)+L)*h*.022;R(x,Math.round(y/2)*2,2,h,col)}mist(h*(.56+.2*L),h*.16,['55','44','22'][L])}for(let i=0;i<26;i++)R(rnd()*w,rnd()*h*.3,1,1,mix(mid,haze,.7))}
  return scenes[id]=c}
// ---------- sound: our own instruments, out through the app's ear guard ----------
const buf={},asked={};
const OFF=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100);   // unpacks sounds before the first tap, so the very first hit is heard
function load(files){for(const v in files)for(const n of files[v]){const k=v+n;if(asked[k])continue;asked[k]=1;fetch(`sounds/${k}.mp3`).then(r=>r.arrayBuffer()).then(b=>new Promise((y,n)=>OFF.decodeAudioData(b,y,n))).then(q=>{const d=q.getChannelData(0);let p=0,s=0;for(const v of d)p=Math.max(p,Math.abs(v));while(s<d.length&&Math.abs(d[s])<p*.05)s++;buf[k]={q,at:s/q.sampleRate,k:.8/p}}).catch(()=>{asked[k]=0})}}
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function hushOn(){if(!IOS)return;if(!hush){const n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),s=(o,t)=>[...t].forEach((k,i)=>b[o+i]=k.charCodeAt(0));   // keeps the silent switch from muting web sound
  s(0,'RIFF');v.setUint32(4,36+n,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,'data');v.setUint32(40,n,true);b.fill(128,44);let q='';for(const k of b)q+=String.fromCharCode(k);hush=new Audio('data:audio/wav;base64,'+btoa(q));hush.loop=true}
  if(hush.paused)hush.play().catch(()=>{})}
let held=false;
function wake(){if(held)return;if(!ctx){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ctx=new(window.AudioContext||window.webkitAudioContext)();const e=earGuard(ctx);bus=ctx.createGain();bus.gain.value=.8;bus.connect(e.in);e.out.connect(ctx.destination);window.__an=ctx.createAnalyser();e.out.connect(__an);
    noise=ctx.createBuffer(1,ctx.sampleRate*.4,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }
  if(ctx.state!=='running'&&!held)ctx.resume().catch(()=>{});hushOn()}
for(const n of ['touchend','click'])addEventListener(n,wake,true);
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){ctx.suspend();hush&&hush.pause()}else if(!held){ctx.resume().catch(()=>{});hush&&hush.play().catch(()=>{})}});
const now=()=>ctx?ctx.currentTime:0,live=new Set();
function drum(k,t,vol,out=bus){const x=out.context;t=Math.max(t,x.currentTime);const a=x.createGain();a.connect(out);if(k==='kick'){const o=x.createOscillator();o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(48,t+.12);a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(a);o.start(t);o.stop(t+.32);return}
  const n=x.createBufferSource(),f=x.createBiquadFilter(),l={clap:.18,hat:.05,crash:.38,shake:.09}[k];n.buffer=noise;f.type=k==='clap'?'bandpass':'highpass';f.frequency.value={clap:1500,hat:6000,crash:3000,shake:4200}[k];a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.001,t+l);n.connect(f);f.connect(a);n.start(t);n.stop(t+l+.02)}
const quiet=()=>{for(const s of live)try{s.stop()}catch(e){}live.clear()};
const ln=(p,c,w,a=1)=>{g.save();g.scale(1/PX,1/PX);g.strokeStyle=c;g.globalAlpha=a;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();for(const q of p)g.lineTo(q[0],q[1]);g.stroke();g.restore()};

// play a recorded note. Returns a handle, so an instrument can bend it or stop it
function hit(v,mi,vol=.4,{t=now(),out=bus,len=0}={}){if(!ctx)return null;let k=v+mi,n=mi;if(!buf[k]){const c=Object.keys(buf).filter(q=>q[0]===v).map(q=>+q.slice(1));if(!c.length)return null;n=c.reduce((p,q)=>Math.abs(q-mi)<Math.abs(p-mi)?q:p);k=v+n}const b=buf[k],s=ctx.createBufferSource(),a=ctx.createGain();t=Math.max(t,now());s.buffer=b.q;s.playbackRate.value=2**((mi-n)/12);a.gain.setValueAtTime(vol*b.k,t);if(len)a.gain.setTargetAtTime(0,t+len,.06);s.connect(a);a.connect(out);s.start(t,b.at);live.add(s);s.onended=()=>live.delete(s);return {s,a,n,vol:vol*b.k,bend:(q,g=.03)=>s.playbackRate.setTargetAtTime(2**((q-n)/12),now(),g),stop:(g=.05)=>{a.gain.cancelScheduledValues(now());a.gain.setTargetAtTime(0,now(),g);try{s.stop(now()+g*7)}catch(e){}}}}
const hz=q=>440*2**((q-69)/12);
// a made-up tone that rings and fades: parts are [times the pitch, loudness, seconds]
function ting(mi,vol,parts,{t=now(),type='sine',soft=.003,out=bus}={}){if(!ctx)return;t=Math.max(t,now());for(const [k,l,s] of parts){const o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.value=hz(mi)*k;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(vol*l,t+soft);a.gain.exponentialRampToValueAtTime(.0008,t+soft+s);o.connect(a);a.connect(out);o.start(t);o.stop(t+soft+s+.03);live.add(o);o.onended=()=>live.delete(o)}}
function tom(f,vol,t=now(),len=.35){const o=ctx.createOscillator(),a=ctx.createGain();o.frequency.setValueAtTime(f*1.6,t);o.frequency.exponentialRampToValueAtTime(f,t+.07);a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(a);a.connect(bus);o.start(t);o.stop(t+len+.03)}
// ---------- one soft beat, the same speed on every instrument, so they fit together. The next chord is the guitar's: G D Em C ----------
const BEAT=.6,TURN=8;let song=null;
function toggleBeat(){song=song?null:{t0:now()+.15,k:0};return !!song}
function beatTick(){if(!song)return;while(song.t0+song.k*BEAT/2<now()+.1){const t=song.t0+song.k*BEAT/2,b=song.k/2;if(t>now()-.05){if(song.k%2)drum('hat',t,.05);else{drum(b%2?'clap':'kick',t,b%2?.16:.4);if(b%2===0)tom(230,.13,t,.09)}}song.k++}}
const want=t=>{if(!song)return null;const b=(t-song.t0)/BEAT;if(b<0)return {now:0,b:0};const s=Math.floor(b/TURN);return {now:s%4,next:(s+1)%4,soon:b%TURN>TURN-2,b}};
const blink=b=>.5+.5*Math.cos(b*Math.PI*2);
// ---------- drawing helpers ----------
const TOP=()=>H<440?64:112,near=(list,f)=>{let b=0;list.forEach((v,i)=>{if(f(v)<f(list[b]))b=i});return b};
function poly(p,c,a=1){g.save();g.scale(1/PX,1/PX);g.fillStyle=c;g.globalAlpha=a;g.beginPath();for(const q of p)g.lineTo(q[0],q[1]);g.fill();g.restore()}
const disc=(x,y,r,c,a=1)=>light(x,y,r,r,()=>1,c,{lw:.1,fill:a,a:1});
function frame(x,y,w,h,a=1){bar(x,y,w,5,INK,a);bar(x,y+h-5,w,5,INK,a);bar(x,y,5,h,INK,a);bar(x+w-5,y,5,h,INK,a)}
let words=[];const DARK='#130b2a',put=(s,x,y,z,a=1,c=INK)=>words.push([s,x,y,z,a,c]);
let kick=0,tint='#7d7cff',it=null,key=null;const thump=(c,k=.5)=>{kick=Math.max(kick,k);if(c)tint=c};
// ---------- the shell: opens one instrument at a time, and hands it the fingers ----------
const PLAY={},ask=new URLSearchParams(location.search),only=ask.get('play');
function open_(k){shut();it=PLAY[k];key=k;tint=it.hue;kick=0;load(it.files||{});$('menu').hidden=true;$('back').hidden=!!only;$('tools').innerHTML='';for(const [label,fn] of it.tools||[]){const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed','false');b.onclick=()=>{const go=()=>b.setAttribute('aria-pressed',String(!!fn()));wake();if(!ctx)return;if(ctx.state==='running')go();else ctx.resume().then(go).catch(()=>{})};$('tools').append(b)}cv.setAttribute('aria-label',it.name);it.open&&it.open();say(it.help)}
function shut(){song=null;if(it&&it.shut)it.shut();quiet();it=key=null}
const pt=(e,q=e)=>{const r=cv.getBoundingClientRect();return [q.clientX-r.left,q.clientY-r.top,e.pointerId]};
const press=(x,y,id)=>{if(!it||y<(it.top??TOP()-10))return;if(it.help&&$('say').textContent===it.help&&!it.keep)say('');it.down(x,y,id)};
// iPhone only lets sound start when a tap ends, so the engine is made then (wake, on touchend or click), and the very first touch plays as it lifts
let first=null;
const firstPlay=()=>{const q=first;if(!q||!q.up||!ctx||ctx.state!=='running')return;first=null;clearTimeout(q.w);if($('say').textContent.startsWith('Lift your'))say(it?it.help:'');press(...q.p);setTimeout(()=>it&&it.up&&it.up(q.p[2]),550)};
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(!it||held)return;const p=pt(e);try{cv.setPointerCapture(e.pointerId)}catch(x){}if(!ctx&&parent!==window&&parent.levelSoundAwake&&parent.levelSoundAwake())wake();if(ctx&&ctx.state==='running')press(...p);else first={p,up:false,w:setTimeout(()=>{if(!ctx||ctx.state!=='running')say('Lift your finger to wake the sound.')},250)}});
addEventListener('pointerup',e=>{if(first&&first.p[2]===e.pointerId){first.p=pt(e);first.up=true;firstPlay()}});
for(const n of ['touchend','click'])addEventListener(n,()=>{if(ctx){ctx.onstatechange=firstPlay;firstPlay()}},true);
cv.addEventListener('pointermove',e=>{if(!it||!it.move||!ctx||ctx.state!=='running')return;const c=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const q of c.length?c.filter((_,i)=>i===c.length-1||i%3===0):[e])it.move(...pt(e,q))});
for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>it&&it.up&&it.up(e.pointerId));
for(const n of ['touchstart','touchmove'])cv.addEventListener(n,e=>{if(e.cancelable&&ctx&&ctx.state==='running')e.preventDefault()},{passive:false});addEventListener('contextmenu',e=>e.preventDefault());
function start(){addEventListener('resize',size);size();setInterval(()=>{if(!ctx||ctx.state!=='running'||!it)return;beatTick();it.tick&&it.tick()},20);
  for(const k in PLAY){const b=document.createElement('button');b.innerHTML=`<i style="background:${PLAY[k].hue}"></i>`;b.append(PLAY[k].name);b.onclick=()=>open_(k);$('grid').append(b)}
  $('back').onclick=()=>{shut();say('');$('tools').innerHTML='';$('back').hidden=true;$('menu').hidden=false};
  if(PLAY[only])open_(only);else $('menu').hidden=false;
  let last=0;(function loop(){requestAnimationFrame(loop);if(held||!it||document.hidden)return;const t=now(),p=performance.now(),dt=Math.min(.05,(p-last)/1000);last=p;g.clearRect(0,0,lo.width,lo.height);words=[];it.draw(t,dt);if(song){const b=(t-song.t0)/BEAT,w=(W-12)/4;for(let i=0;i<4;i++){const on=b>=0&&Math.floor(b)%4===i;bar(6+i*w,TOP()-10,w-6,7,INK,on?1-(b%1)*.45:.18)}}kick=Math.max(0,kick-dt*2);show(kick,tint,t,it.world?it.world(t,dt):scene(it.place),()=>{for(const [s,x,y,z,a,c] of words){m.globalAlpha=a;word(s,x,y+z*.06,z,c)}m.globalAlpha=1})})()}
// for the app around it: pause before the pause menu opens, resume after, close when the child leaves
window.echoPlay={list:()=>Object.entries(PLAY).map(([k,v])=>[k,v.name]),open:open_,pause(){held=true;it&&it.shut&&it.shut();quiet();song=null;for(const b of $('tools').children)b.setAttribute('aria-pressed','false');ctx&&ctx.suspend();hush&&hush.pause()},resume(){held=false;ctx&&ctx.resume().catch(()=>{});hush&&hush.play().catch(()=>{})},close(){shut();held=true;ctx&&ctx.close();ctx=null;hush&&hush.pause()}};
