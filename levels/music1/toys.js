// Five rough toys. Plain shapes on purpose: this tests whether the idea is fun, not how it looks.
{
const $=i=>document.getElementById(i),C={gold:'#f6b41c',or:'#ee6a34',blue:'#3ba7d3',mint:'#5fd0a5',pink:'#e8679a',ink:'#f8ead2'};
const cv=$('c'),g=cv.getContext('2d');let W=0,H=0,cur='chop',ctx=null,bus,noise,hush=null;
const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)};
// ---------- sound: our own instruments, out through the app's ear guard ----------
const FILES={m:[57,60,63,66,69,72,75,78,81,84,87],c:[41,45,48],v:[60,66,72,78,84]},raw={},buf={};
for(const v in FILES)for(const n of FILES[v])raw[v+n]=fetch(`../sounds/${v}${n}.mp3`).then(r=>r.arrayBuffer());
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function hushOn(){if(!IOS)return;if(!hush){const n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),s=(o,t)=>[...t].forEach((k,i)=>b[o+i]=k.charCodeAt(0));   // keeps the silent switch from muting web sound
  s(0,'RIFF');v.setUint32(4,36+n,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,'data');v.setUint32(40,n,true);b.fill(128,44);let q='';for(const k of b)q+=String.fromCharCode(k);hush=new Audio('data:audio/wav;base64,'+btoa(q));hush.loop=true}
  if(hush.paused)hush.play().catch(()=>{})}
function wake(){if(!ctx){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ctx=new(window.AudioContext||window.webkitAudioContext)();const e=earGuard(ctx);bus=ctx.createGain();bus.gain.value=.8;bus.connect(e.in);e.out.connect(ctx.destination);window.__an=ctx.createAnalyser();e.out.connect(__an);
    noise=ctx.createBuffer(1,ctx.sampleRate*.4,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    for(const k in raw)raw[k].then(b=>new Promise((y,n)=>ctx.decodeAudioData(b.slice(0),y,n))).then(q=>{const d=q.getChannelData(0);let p=0,s=0;for(const v of d)p=Math.max(p,Math.abs(v));while(s<d.length&&Math.abs(d[s])<p*.05)s++;buf[k]={q,at:s/q.sampleRate,k:.8/p}}).catch(()=>{})}
  if(ctx.state!=='running')ctx.resume().catch(()=>{});hushOn()}
for(const n of ['touchend','click'])addEventListener(n,wake,true);
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){ctx.suspend();hush&&hush.pause()}else{ctx.resume().catch(()=>{});hush&&hush.play().catch(()=>{})}});
const now=()=>ctx?ctx.currentTime:0,live=new Set();
function note(v,m,t,vol=.4,len=1,out=bus){const n=FILES[v].reduce((p,q)=>Math.abs(q-m)<Math.abs(p-m)?q:p),b=buf[v+n];if(!b)return;const x=out.context;t=Math.max(t,x.currentTime);const s=x.createBufferSource(),a=x.createGain();s.buffer=b.q;s.playbackRate.value=2**((m-n)/12);a.gain.setValueAtTime(vol*b.k,t);a.gain.setValueAtTime(vol*b.k,t+len*.7);a.gain.linearRampToValueAtTime(0,t+len);s.connect(a);a.connect(out);s.start(t,b.at);s.stop(t+len+.05);if(x===ctx)live.add(s);s.onended=()=>live.delete(s)}
function drum(k,t,vol,out=bus){const x=out.context;t=Math.max(t,x.currentTime);const a=x.createGain();a.connect(out);if(k==='kick'){const o=x.createOscillator();o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(48,t+.12);a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(a);o.start(t);o.stop(t+.32);return}
  const n=x.createBufferSource(),f=x.createBiquadFilter(),l={clap:.18,hat:.05,crash:.38}[k];n.buffer=noise;f.type=k==='clap'?'bandpass':'highpass';f.frequency.value={clap:1500,hat:6000,crash:3000}[k];a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.001,t+l);n.connect(f);f.connect(a);n.start(t);n.stop(t+l+.02)}
const quiet=()=>{for(const s of live)try{s.stop()}catch(e){}live.clear()};
const dot=(x,y,r,c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1},box=(x,y,w,h,c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;g.fillRect(x,y,w,h);g.globalAlpha=1},text=(s,x,y,z,c=C.ink,al='center')=>{g.fillStyle=c;g.font=`900 ${z}px "League Spartan",sans-serif`;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y)};
const say=s=>{if($('say').textContent!==s)$('say').textContent=s};

// ---------- 1. FILL THE GAPS. You tap; the partner plays only in the holes you leave ----------
const gaps=(()=>{const N=16,D=.165,P=[60,62,64,67,69,72,74,76],LAPS=3;let t0=0,next=0,mine={},his={},two=false,lastTap=-99,flash=[],k=0;
  const slotAt=t=>Math.round((t-t0)/D);
  function tap(x,y){const t=now();if(!t0){t0=t;next=1}const r=Math.max(0,Math.min(7,Math.floor((1-y/H)*8))),q=two&&x>W/2;let s=((slotAt(t)%N)+N)%N;
    if(q){for(const d of [0,1,-1,2,-2])if(!mine[(s+d+N)%N]){s=(s+d+N)%N;break}his[s]={r,left:LAPS,skip:slotAt(t)};note('v',P[r]+12,t,.34,.8)}
    else{mine[s]={r,left:LAPS,skip:slotAt(t)};delete his[s];note('m',P[r],t,.5,.8)}
    lastTap=t;flash.push([x,y,t,q?C.blue:C.gold])}
  function answer(s){let b=null;for(let d=1;d<=N;d++){const m=mine[(s-d+N)%N];if(m){b=m.r;break}}return b===null?null:Math.max(0,Math.min(7,b+[1,-1,2,0][k++%4]))}   // it follows the last note you played
  return {name:'gaps',buttons:()=>[[two?'Play with the app':'Two people',()=>{two=!two;mine={};his={};t0=0}],['Clear',()=>{mine={};his={};t0=0}]],
    tick(){if(!t0)return;while(t0+next*D<now()+.09){const s=next%N,t=t0+next*D;if(t<now()-.1){next++;continue}if(s===0)note('c',48,t,.34,1.8);if(s%4===0)drum('hat',t,.05);
        const m=mine[s];if(m){if(m.skip!==next)note('m',P[m.r],t,.42,.7);if(next>m.skip&&--m.left<=0)delete mine[s]}
        if(two){const h=his[s];if(h){if(h.skip!==next)note('v',P[h.r]+12,t,.3,.7);if(next>h.skip&&--h.left<=0)delete his[s]}}
        else if(!m){const r=answer(s);if(r!==null){his[s]={r};note('v',P[r]+12,t,.24,.5)}else delete his[s]}
        next++}},
    down:tap,stop(){t0=0;mine={};his={}},
    draw(){const cx=W/2,cy=H/2,R=Math.min(W,H)*.46,ph=t0?((now()-t0)/D%N+N)%N:0;if(two)box(W/2-1,0,2,H,C.ink,.25);
      const pt=(s,r)=>{const a=s/N*2*Math.PI-Math.PI/2,q=R*(.36+.64*r/7);return [cx+Math.cos(a)*q,cy+Math.sin(a)*q]};
      for(let s=0;s<N;s++)for(const r of [0,7]){const [x,y]=pt(s,r);dot(x,y,2,C.ink,.25)}
      if(t0){const [x,y]=pt(ph,7.4),[x0,y0]=pt(ph,-1.5);g.strokeStyle=C.ink;g.lineWidth=3;g.beginPath();g.moveTo(x0,y0);g.lineTo(x,y);g.stroke()}
      const z=R*.062;for(const [set,c] of [[his,C.blue],[mine,C.gold]])for(const s in set){const o=set[s],[x,y]=pt(+s,o.r),near=t0&&(ph-s+N)%N<1.2;dot(x,y,z*(near?1.6:1)*(c===C.gold?1.25:1),c,o.left?.4+.2*o.left:1)}
      flash=flash.filter(f=>now()-f[2]<.4);for(const [x,y,t,c] of flash)dot(x,y,20+160*(now()-t),c,.5*(1-(now()-t)/.4));
      say(two?'One of you each side. Tap up high, tap down low.':Object.keys(mine).length?'Gold is you. Blue only plays in the holes you leave.':'Tap anywhere, over and over. High is high, low is low.')},
    state:()=>({mine,his,t0})}})();

// ---------- 2. PASS IT ON. Whatever you play back becomes the tune ----------
const pass=(()=>{const D=.24,K=[60,62,64,67,69,72],COLS=[C.pink,C.or,C.gold,'#d8d06a',C.mint,C.blue],START=[[[0,0],[2,1],[4,2],[6,4],[8,2]],[[0,3],[2,2],[4,0],[8,2],[10,3]],[[0,5],[2,4],[4,2],[6,2],[8,3]]],MAX=7;
  let rows=[],st='idle',play=null,take=null,lit={},timers=[],si=0,ear=false,t00=0;
  const later=(f,t)=>timers.push([t,f]);
  function sing(i,v,t,then){play={i,t};for(const [s,r] of rows[i].n){note(v,v==='v'?K[r]+12:K[r],t+s*D,.42,.9);later(()=>{play&&(play.at=s);if(!ear||st==='journey')lit[r]=now()},t+s*D)}const end=t+(Math.max(...rows[i].n.map(q=>q[0]))+2.5)*D;later(then,end);return end}
  function begin(){timers=[];quiet();rows=[{n:START[si++%3].map(q=>[...q]),who:'START'}];st='listen';sing(0,'v',now()+.35,mineNow)}
  function mineNow(){play=null;take={n:[],last:0};st='you'}
  function done(){if(!take||!take.n.length)return;rows.push({n:take.n,who:'YOU'});take=null;if(rows.length>=MAX)return journey();st='friend';later(friend,now()+.5)}
  function friend(){const n=rows[rows.length-1].n.map(q=>[...q]),i=Math.floor(Math.random()*n.length),free=n.length>3&&Math.random()<.3;if(free)n.splice(Math.max(1,i),1);else{const o=n[i][1];n[i][1]=Math.max(0,Math.min(5,o+(Math.random()<.5?-1:1)));if(n[i][1]===o)n[i][1]=o?o-1:1}
    rows.push({n,who:'FRIEND'});sing(rows.length-1,'v',now()+.1,mineNow)}
  function journey(){timers=[];st='journey';let i=0;const go=()=>{if(i>=rows.length){st='end';play=null;return}const j=i++;sing(j,j%2?'m':'v',now()+.12,go)};later(go,now()+.7)}
  const top=()=>H*.6;
  return {name:'pass',buttons:()=>[[ear?'Show the lights':'By ear only',()=>{ear=!ear}],['Hear its journey',()=>{if(rows.length>1){take=null;quiet();journey()}}],['New tune',begin]],
    tick(){const t=now();for(const q of timers.filter(q=>q[0]<=t)){timers.splice(timers.indexOf(q),1);q[1]()}if(st==='you'&&take&&take.n.length){const len=rows[rows.length-1].n.length;if(t-take.last>(take.n.length>=len?.9:2.2))done()}},
    down(x,y){if(st==='idle'||st==='end')return begin();if(y<top())return;const r=Math.max(0,Math.min(5,Math.floor(x/W*6))),t=now();note('m',K[r],t,.5,1);lit[r]=t;if(st!=='you')return;if(!take.n.length)t00=t;const s=Math.min(15,Math.round((t-t00)/D));if(!take.n.some(q=>q[0]===s&&q[1]===r))take.n.push([s,r]);take.last=t;if(take.n.length>=12)done()},
    stop(){timers=[];st='idle';rows=[];take=play=null},
    draw(){const t=now(),all=[...rows,...(take?[{n:take.n,who:'YOU'}]:[])],rh=Math.min(74,(top()-16)/MAX),lx=78,cw=(W-lx-14)/16;
      all.forEach((R,j)=>{const y=8+j*rh,on=play&&play.i===j,prev=all[j-1];if(on)box(0,y,W,rh-4,C.ink,.1);text(R.who,12,y+rh/2,14,R.who==='YOU'?C.gold:C.ink,'left');for(const [s,r] of R.n){const kept=!prev||prev.n.some(q=>q[1]===r&&Math.abs(q[0]-s)<2),hot=on&&play.at===s;box(lx+s*cw,y+4+(5-r)*(rh-16)/6,cw*1.6,Math.max(5,(rh-16)/6),kept?COLS[r]:'#fff',hot?1:.8);if(!kept){g.strokeStyle=C.or;g.lineWidth=2;g.strokeRect(lx+s*cw-3,y+1+(5-r)*(rh-16)/6,cw*1.6+6,Math.max(5,(rh-16)/6)+6)}}});
      const w=W/6;for(let r=0;r<6;r++){const l=lit[r]?Math.max(0,1-(t-lit[r])/.45):0;box(r*w+4,top()+8+r*6,w-8,H-top()-16-r*6,COLS[r],(st==='you'?.62:.3)+l*.38)}
      if(st==='idle')text('TAP TO START',W/2,top()/2,28);
      say({idle:'A tune goes round. Play back what you heard.',listen:'Listen first.',you:'Your turn. Play what you heard. Whatever comes out is the tune now.',friend:'Your friend heard it nearly right. White notes are the ones that changed.',journey:'Here is everywhere your tune has been.',end:'It started as theirs and ended as yours. Tap to pass on another.'}[st])},
    state:()=>({st,rows,ear})}})();

// ---------- 3. TAKE IT AWAY. The whole band is playing. You make the song by pulling parts out ----------
const away=(()=>{const D=.15,NM=['BEAT','HATS','BASS','CHORDS','TUNE'],CO=[C.or,C.gold,C.blue,C.mint,C.pink],ROOT=[45,41,48,43],CH=[[69,72,76],[69,72,77],[67,72,76],[67,71,74]],TU={0:76,3:79,6:81,8:79,11:76,14:74,16:72,19:76,22:79,24:76,32:79,35:76,38:74,40:72,44:74,48:74,51:76,54:79,56:81,60:79};
  let on=[1,1,1,1,1],due=[0,0,0,0,0],t0=0,next=0,log=[],mix=null,G=null,dly,hit=-9,pulse=[0,0,0,0,0];
  function wire(){if(G)return;dly=ctx.createDelay(2);dly.delayTime.value=D*3;const fb=ctx.createGain(),lp=ctx.createBiquadFilter(),wet=ctx.createGain();fb.gain.value=.55;lp.frequency.value=1800;wet.gain.value=.6;dly.connect(lp);lp.connect(fb);fb.connect(dly);lp.connect(wet);wet.connect(bus);G=NM.map(()=>{const d=ctx.createGain(),s=ctx.createGain(),i=ctx.createGain();s.gain.value=0;i.connect(d);d.connect(bus);i.connect(s);s.connect(dly);return {i,d,s}})}
  function out(p,t){on[p]=0;due[p]=0;G[p].s.gain.setTargetAtTime(.9,t,.005);G[p].d.gain.setTargetAtTime(0,t+.05,.02);G[p].s.gain.setTargetAtTime(0,t+.3,.05)}   // it leaves an echo behind, the way dub does
  function back(p,t){on[p]=1;due[p]=0;G[p].s.gain.cancelScheduledValues(t);G[p].s.gain.setValueAtTime(0,t);G[p].d.gain.cancelScheduledValues(t);G[p].d.gain.setValueAtTime(1,t)}
  function start(){wire();t0=now()+.1;next=0;log=[];mix=null;for(let p=0;p<5;p++)back(p,now())}
  const bh=()=>H*.52,strip=()=>H*.76;
  return {name:'away',buttons:()=>[['Play my mix back',()=>{if(log.length>8){quiet();mix=log.slice();t0=now()+.15;next=0;for(let p=0;p<5;p++)mix[0][p]?back(p,now()):out(p,now())}}],['Start again',()=>{if(ctx){quiet();start()}}]],
    tick(){if(!t0)return;while(t0+next*D<now()+.09){const t=t0+next*D,s=next%16,b=Math.floor(next/16)%4,q=next%64;if(t<now()-.1){next++;continue}
        if(mix){if(next%4===0){const m=mix[next/4];if(!m){mix=null;t0=0;for(let p=0;p<5;p++)out(p,t);return}let c=0;for(let p=0;p<5;p++)if(m[p]!==on[p])m[p]?(back(p,t),c++):out(p,t);if(c>=3&&next)big(t)}}
        else{if(s===0){const c=due.filter(Boolean).length;for(let p=0;p<5;p++)if(due[p])back(p,t);if(c>=3)big(t)}if(next%4===0&&log.length<160)log.push(on.slice())}
        if(s%8===0||s===6)drum('kick',t,.5,G[0].i);if(s%8===4)drum('clap',t,.3,G[0].i);if(s%2===0)drum('hat',t,s%4===2?.12:.06,G[1].i);
        if([0,3,6,10,12].includes(s))note('c',ROOT[b],t,.42,D*2.4,G[2].i);if(s===2||s===8||s===11)for(const m of CH[b])note('v',m,t,.13,D*3,G[3].i);if(TU[q])note('m',TU[q],t,.36,.7,G[4].i);
        const f=[s%4===0,s%2===0,[0,3,6,10,12].includes(s),[2,8,11].includes(s),!!TU[q]];f.forEach((v,p)=>{if(v)pulse[p]=t});next++}
      function big(t){drum('crash',t,.22);drum('kick',t,.5);hit=t}},
    down(x,y){if(!ctx||!Object.keys(buf).length)return;if(!t0)return start();if(mix){mix=null;log=log.slice(0,Math.floor(next/4))}
      if(y<bh()){const p=Math.max(0,Math.min(4,Math.floor(x/W*5)));if(on[p])out(p,now());else due[p]=due[p]?0:1}else if(y<strip())for(let p=0;p<5;p++)if(!on[p])due[p]=1},
    stop(){t0=0;mix=null;on=[1,1,1,1,1];due=[0,0,0,0,0]},
    draw(){const t=now(),w=W/5,left=t0?16-((t-t0)/D%16):0;for(let p=0;p<5;p++){const l=t0&&on[p]?Math.max(0,1-(t-pulse[p])/.18)*(t>=pulse[p]?1:0):0,bl=due[p]&&Math.floor(t*6)%2;
        if(on[p]||!t0)box(p*w+5,8+(on[p]?0:12)-l*4,w-10,bh()-16,CO[p],.72+.28*l);else{g.strokeStyle=CO[p];g.lineWidth=bl?6:3;g.strokeRect(p*w+8,11,w-16,bh()-22)}text(NM[p],p*w+w/2,bh()/2,Math.min(22,w*.2),on[p]||!t0?'#17161a':CO[p])}
      const gone=on.filter(v=>!v).length,wait=due.some(Boolean);box(5,bh(),W-10,strip()-bh()-10,C.ink,!t0?.9:gone?(wait?.4+.5*(1-left/16):.9):.12);text(!t0?'START THE BAND':wait?String(Math.max(1,Math.ceil(left/4))):'BRING IT ALL BACK',W/2,(bh()+strip()-10)/2,Math.min(30,W*.06),!t0||gone?'#17161a':'#8d8474');
      const y0=strip(),h=(H-y0-8)/5,src=mix||log,n=Math.max(48,src.length),cw=(W-10)/n;src.forEach((m,i)=>m.forEach((v,p)=>{if(v)box(5+i*cw,y0+(4-p)*h,cw+.5,h-2,CO[p],mix&&i>next/4?.3:.9)}));
      const d=t-hit;if(d>=0&&d<.5)box(0,0,W,H,C.ink,.35*(1-d/.5));
      say(!t0?(log.length>8?'That was your mix.':'Everyone is playing. Your job is to take things away.'):mix?'This is the song you just made.':wait?'Hold on. They land together on the next bar.':gone?'Hear the space? Pull more out, or bring them back.':'Tap someone to pull them out.')},
    state:()=>({on,due,log:log.length,mix:!!mix,t0})}})();


// ---------- 4. CHOP IT UP, the sampler. A record is cut into eight; tapping a piece drops it in where the music is now ----------
const chop=(()=>{const B=.6,N=8,HUE=['#e8679a','#ee6a34','#f6b41c','#c9d45a','#5fd0a5','#3ba7d3','#7f8df0','#b57be0'];
  const REC=[{b:[45,45,48,43,45,41,43,48],c:[[69,72],[69,76],[67,72],[67,74],[69,72],[69,77],[67,74],[72,76]],m:[[76,79],[81,79],[76,74],[72],[69,72],[74,76],[79],[76,72]],k:[1,2,1,2,1,2,3,2]},{b:[48,48,41,43,45,45,41,43],c:[[64,67],[67,72],[65,69],[67,71],[64,69],[69,72],[65,72],[67,74]],m:[[72],[76,74],[72,69],[67,69],[72,76],[79],[77,76],[74,72,74]],k:[1,2,1,2,3,2,1,2]}];
  let ri=0,rec=null,making=false,wave=[],order=[0,1,2,3,4,5,6,7],t0=0,next=0,src=null,cur=-1,hits=[],lit={},q=[];
  async function make(){if(making||!Object.keys(buf).length)return;making=true;const R=REC[ri],sr=ctx.sampleRate,oc=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,Math.ceil(sr*B*N),sr),o=oc.createGain();o.gain.value=.9;o.connect(oc.destination);
    for(let i=0;i<N;i++){const t=i*B;note('c',R.b[i],t,.42,.5,o);for(const c of R.c[i])note('v',c,t+(i%2?B/2:0),.15,.45,o);R.m[i].forEach((m,j)=>note('m',m,t+j*B/R.m[i].length,.36,.4,o));if(R.k[i]&1)drum('kick',t,.55,o);if(R.k[i]===2)drum('clap',t,.32,o);if(R.k[i]===3)drum('kick',t+B*.5,.45,o);for(const h of [0,.5,.75])drum('hat',t+B*h,h===.5?.12:.06,o)}
    rec=await new Promise(y=>{oc.oncomplete=e=>y(e.renderedBuffer);oc.startRendering()});const d=rec.getChannelData(0),n=Math.floor(d.length/N/22);wave=Array.from({length:N},(_,i)=>Array.from({length:22},(_,j)=>{let p=0;for(let k=0;k<n;k+=7)p=Math.max(p,Math.abs(d[i*22*n+j*n+k]||0));return p}));making=false;start()}
  function start(){order=[0,1,2,3,4,5,6,7];hits=[];q=[];t0=now()+.08;next=0}
  function play(p,t,len){if(src)try{src.g.gain.setValueAtTime(1,t);src.g.gain.linearRampToValueAtTime(0,t+.008);src.s.stop(t+.02)}catch(e){}const s=ctx.createBufferSource(),a=ctx.createGain();s.buffer=rec;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(1,t+.003);a.gain.setValueAtTime(1,t+len-.012);a.gain.linearRampToValueAtTime(0,t+len);s.connect(a);a.connect(bus);s.start(t,p*B,len);live.add(s);s.onended=()=>live.delete(s);src={s,g:a};q.push([t,p])}
  const grid=()=>({y:H*.36,w:W/4,h:(H*.64-6)/2});
  return {name:'chop',buttons:()=>[['Put it back in order',()=>{if(rec){quiet();start()}}],['Another record',()=>{if(rec){ri=1-ri;rec=null;t0=0;quiet();make()}}]],
    tick(){if(!rec)return;while(t0&&t0+next*B<now()+.09){const t=t0+next*B;if(t>now()-.1)play(order[next%N],Math.max(t,now()),B);next++}},
    down(x,y){if(!rec)return make();const G=grid();if(y<G.y)return;const p=Math.min(3,Math.floor(x/G.w))+4*Math.min(1,Math.floor((y-G.y)/G.h)),t=now(),ph=(t-t0)/B,s=Math.floor(ph),f=ph-s;lit[p]=t;
      if(f>.6||s<0){order[(s+1)%N]=p;hits.push([(s+1)%N,t]);if(next>s+1)play(p,t0+(s+1)*B,B)}   // nearly at the next beat: it goes there
      else{const g=f<.12?t:t0+(s+Math.ceil(f*4)/4)*B;order[s%N]=p;hits.push([s%N,t]);play(p,g,Math.max(.1,t0+(s+1)*B-g));if(next>s+1)play(order[(s+1)%N],t0+(s+1)*B,B)}},
    stop(){t0=0;rec=null;q=[];src=null},
    draw(){const t=now(),G=grid(),sw=(W-12)/N,sl=t0?Math.floor((t-t0)/B)%N:-1;while(q.length&&q[0][0]<=t)cur=q.shift()[1];if(!rec)cur=-1;
      const wv=(p,x,y,w,h,c,a)=>{const W_=wave[p]||[];g.globalAlpha=a;g.fillStyle=c;for(let j=0;j<22;j++){const v=Math.max(.06,(W_[j]||.3)*1.15);g.fillRect(x+j*w/22,y+h/2-v*h/2,w/22-1,v*h)}g.globalAlpha=1};
      for(let i=0;i<N;i++){const p=order[i],on=i===sl;box(6+i*sw,8,sw-2,G.y-22,HUE[p],on?.42:.16);wv(p,8+i*sw,14,sw-6,G.y-34,HUE[p],on?1:.75)}
      if(sl>=0)box(6+((t-t0)/B%N)*sw-1,2,3,G.y-10,C.ink);
      hits=hits.filter(h=>t-h[1]<.4);for(const [s,ht] of hits){g.strokeStyle=C.ink;g.globalAlpha=1-(t-ht)/.4;g.lineWidth=5;g.strokeRect(6+s*sw,8,sw-2,G.y-22);g.globalAlpha=1}
      for(let p=0;p<N;p++){const x=p%4*G.w,y=G.y+Math.floor(p/4)*G.h,l=lit[p]?Math.max(0,1-(t-lit[p])/.3):0,on=cur===p,m=5+l*5;box(x+m,y+m,G.w-m*2,G.h-m*2,HUE[p],on?1:.6);wv(p,x+G.w*.16,y+G.h*.28,G.w*.68,G.h*.44,'#17161a',.75)}
      if(!rec){box(W*.14,G.y+G.h-32,W*.72,64,'#17161a');text(making?'PRESSING THE RECORD':'TAP TO START',W/2,G.y+G.h+2,Math.min(28,W*.06))}
      say(!rec?'A finished record, cut into eight.':order.some((p,i)=>p!==i)?'That’s your version now. It keeps looping, so keep going.':'Tap any piece. It jumps in right where the music is.')},
    state:()=>({order,rec:!!rec,cur,t0})}})();

// ---------- 5. SQUISH THE SOUND, the synth. The riff plays itself; your hands are on what it sounds like ----------
const squish=(()=>{const D=.15,ROOT=[45,48,50,52,43],CO=[C.pink,C.or,C.gold,C.mint,C.blue],RIFF=[0,12,0,7,null,12,10,0,3,null,12,7,0,10,12,null];
  let t0=0,next=0,root=0,want=0,x=.3,y=.35,wob=0,wx=0,wy=0,w0=0,held=null,last=[],f=null,a=0,beat=-9,o=null,o2=null,amp=null;
  function wire(){f=ctx.createBiquadFilter();f.type='lowpass';f.Q.value=6;amp=ctx.createGain();amp.gain.value=0;f.connect(amp);amp.connect(bus);o=ctx.createOscillator();o.type='sawtooth';o2=ctx.createOscillator();o2.type='square';const h=ctx.createGain();h.gain.value=.4;o.connect(f);o2.connect(h);h.connect(f);o.start();o2.start()}
  const pos=t=>{const s=wob&&held===null?Math.sin((t-w0)/(D*8)*2*Math.PI):0,c=v=>Math.max(0,Math.min(1,v));return [c(x+wx*s),c(y+wy*s)]};
  const ky=()=>H*.8,pad=()=>H*.78;
  function begin(){if(!f)wire();t0=now()+.08;next=0}
  const set=(px,py)=>{x=Math.max(0,Math.min(1,(px-W*.26)/(W*.48)));y=Math.max(0,Math.min(1,1-(py-H*.24)/(pad()-H*.46)))};
  return {name:'squish',buttons:()=>[['Calm it down',()=>{wob=0;x=.3;y=.35}]],
    tick(){if(!t0)return;while(t0+next*D<now()+.09){const t=Math.max(t0+next*D,now()),s=next%16;if(t0+next*D<now()-.1){next++;continue}if(s%4===0)root=want;const r=RIFF[s],[px,py]=pos(t),len=D*(.35+px*1.6);
        if(r!==null){const m=ROOT[root]+r,hz=440*2**((m-69)/12);o.frequency.setTargetAtTime(hz,t,.004+px*.03);o2.frequency.setTargetAtTime(hz/2,t,.004+px*.03);const cut=180*2**(py*4.3);f.frequency.cancelScheduledValues(t);f.frequency.setValueAtTime(Math.min(5200,cut*(1.4+py)),t);f.frequency.exponentialRampToValueAtTime(cut,t+len);
          const v=.3-.13*py;amp.gain.cancelScheduledValues(t);amp.gain.setTargetAtTime(v,t,.004);amp.gain.setTargetAtTime(0,t+len*.75,.02+px*.06);beat=t}
        if(s%4===0)drum('kick',t,.42);if(s%4===2)drum('hat',t,.08);next++}},
    down(px,py,id){if(!t0){begin();if(py<pad()){held=id;set(px,py)}return}if(py>ky()){want=Math.max(0,Math.min(4,Math.floor(px/W*5)));return}if(held===null){held=id;wob=0;set(px,py);last=[[px,py,now()]]}},
    move(px,py,id){if(id!==held)return;set(px,py);last.push([px,py,now()]);last=last.filter(l=>now()-l[2]<.12)},
    up(id){if(id!==held)return;held=null;if(last.length>1){const A=last[0],Z=last[last.length-1],dt=Math.max(.02,now()-A[2]),vx=(Z[0]-A[0])/dt/W,vy=-(Z[1]-A[1])/dt/H;if(Math.hypot(vx,vy)>.9){const m=.3/Math.hypot(vx,vy);wob=1;wx=vx*m;wy=vy*m;w0=now();x=Math.max(.3,Math.min(.7,x));y=Math.max(.3,Math.min(.7,y))}}last=[]},   // a flick keeps it rocking in time, so your hand is free
    stop(){t0=0;wob=0;held=null;if(amp){amp.gain.cancelScheduledValues(now());amp.gain.setTargetAtTime(0,now(),.01)}},
    draw(){const t=now(),[px,py]=pos(t),cx=W*.26+px*W*.48,cy=H*.24+(1-py)*(pad()-H*.46),hit=t0&&t>=beat?Math.max(0,1-(t-beat)/.16):0,R=Math.min(W,H*.8)*.12*(1+hit*.16),n=96,sp=9;g.fillStyle=CO[root];g.beginPath();for(let i=0;i<=n;i++){const an=i/n*2*Math.PI,z=Math.abs((an/(2*Math.PI)*sp)%1-.5)*2,r=R*(1+py*.95*(z**(1+py*2))-.12*py);g.lineTo(cx+Math.cos(an)*r*(.72+px*.72),cy+Math.sin(an)*r)}g.fill();   // spiky is bright, wide is long: the shape is the sound
      if(wob){const L=v=>Math.max(0,Math.min(1,v)),X=v=>W*.26+L(v)*W*.48,Y=v=>H*.24+(1-L(v))*(pad()-H*.46);g.strokeStyle=C.ink;g.globalAlpha=.5;g.lineWidth=3;g.beginPath();g.moveTo(X(x-wx),Y(y-wy));g.lineTo(X(x+wx),Y(y+wy));g.stroke();g.globalAlpha=1}
      for(let i=0;i<5;i++)box(i*W/5+4,ky()+(want===i?0:8),W/5-8,H-ky()-6-(want===i?0:8),CO[i],want===i?1:.45);
      if(!t0)text('TAP TO START',W/2,H*.2,28);
      say(!t0?'One sound. Squash it, stretch it, make it spiky.':wob?'It’s rocking by itself now. Your hands are free for the colours.':'Drag the blob. Spiky is bright, wide is long. Now try flicking it. A friend can play the colours.')},
    state:()=>({x,y,wob,root,want,t0})}})();

// ---------- the page around them ----------
const T={chop,squish,gaps,pass,away},WHY={chop:['Chop it up','A sampler. Hip-hop producers cut old records into pieces, put the pieces on pads and tapped out something new. Nothing gets warped, only moved.'],squish:['Squish the sound','A synthesizer. In 1980s Chicago, Phuture let one little pattern loop and twisted the knobs while it played. That became acid house.'],gaps:['Fill the gaps','In Bali, two players split one tune. Each plays only where the other doesn’t, and together it sounds faster than any one person could play.'],pass:['Pass it on','Old folk songs were never written down. Each singer heard it, sang it back a bit wrong, and the good mistakes stayed.'],away:['Take it away','In 1970s Jamaica, King Tubby made new songs out of finished ones by pulling parts out on the mixing desk. That was the start of the remix.']};
function buttons(){$('btns').innerHTML='';for(const [t,f] of T[cur].buttons()){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{wake();f();buttons()};$('btns').append(b)}}
function pick(k){if(ctx)quiet();T[cur].stop();cur=k;document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));$('why').textContent=WHY[k][1];buttons()}
$('tabs').innerHTML=Object.keys(T).map(k=>`<button data-k="${k}" aria-pressed="false">${WHY[k][0]}</button>`).join('');$('tabs').onclick=e=>{const k=e.target.dataset.k;if(k)pick(k)};
cv.addEventListener('pointerdown',e=>{e.preventDefault();wake();const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(ctx.state==='running')T[cur].down(x,y,e.pointerId);else{const up=()=>{removeEventListener('pointerup',up);ctx.resume().then(()=>{T[cur].down(x,y,-1);T[cur].up&&T[cur].up(-1)}).catch(()=>{})};addEventListener('pointerup',up)}});
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();T[cur].move&&T[cur].move(e.clientX-r.left,e.clientY-r.top,e.pointerId)});for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>T[cur].up&&T[cur].up(e.pointerId));
cv.addEventListener('touchstart',e=>{if(e.cancelable&&ctx&&ctx.state==='running')e.preventDefault()},{passive:false});
addEventListener('resize',size);size();pick(window.FIRST||'chop');setInterval(()=>{if(ctx&&ctx.state==='running')T[cur].tick()},20);
(function loop(){g.clearRect(0,0,W,H);T[cur].draw();requestAnimationFrame(loop)})();
window.__t={T,pick,get cur(){return cur},buf,now};
}
