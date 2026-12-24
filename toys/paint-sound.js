'use strict';
// SOUND. In the app each buddy plays the kid's own recording, moved up and down in pitch. A sample has no recordings, so each buddy
// gets a small made-up voice here. Everything leaves through the app's ear guard (ear-guard.js, copied unchanged).
const Sound=(()=>{
  let ctx=null,out=null,mix=null,an=null,buf=null,voices=[],hush=null,err='',lastT=-1,lastAt=0;const live=[];
  const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const BASE=220;   // semitone 0 = A below middle C
  // [loudness of each overtone], attack s, fade s, wobble depth, pitch drop at the start
  const V=[[[1,.5,.25,.12],.012,.5,.004,0],[[1,0,.33,0,.12],.006,.38,0,0],[[1,.7,.5,.35,.2,.1],.01,.3,0,.12],[[1,.15,.05],.03,.6,.012,0],
           [[1,0,0,.35],.003,.45,0,0],[[.7,1,.3,.2],.008,.32,0,-.1],[[1,.3,0,.2,0,.1],.004,.28,.006,.2],[[1,.6,.1,.3],.04,.55,.008,0]];
  function voice([h,at,fade,wob,drop]){const sr=ctx.sampleRate,n=Math.floor(sr*(at+fade*2.2)),b=ctx.createBuffer(1,n,sr),d=b.getChannelData(0);let ph=0,pk=0;
    for(let i=0;i<n;i++){const t=i/sr;ph+=2*Math.PI*BASE*(1+drop*Math.exp(-t*40)+wob*Math.sin(t*34))/sr;let v=0;for(let k=0;k<h.length;k++)if(h[k])v+=h[k]*Math.exp(-t*k*3)*Math.sin(ph*(k+1));
      d[i]=v*Math.min(1,t/at)*Math.exp(-t*3/fade)*Math.min(1,(n-i)/(sr*.02));pk=Math.max(pk,Math.abs(d[i]))}
    for(let i=0;i<n;i++)d[i]*=.5/pk;return b}
  // the kid's own buddies exactly as recorded: same sound, same loudness as on Record and Drums. The made-up voices only stand in when there are none
  function own(){const k=Host.kids();return k.length?k.map(({y,sr})=>{const b=ctx.createBuffer(1,y.length,sr);b.getChannelData(0).set(y);return b}):V.map(voice)}
  function on(){if(!ctx){try{ctx=Host.ctx()}catch(e){err='no audio';return null}
      out=ctx.createGain();out.gain.value=.55;const g=Host.guard();out.connect(g.in);mix=ctx.createDynamicsCompressor();mix.connect(g.in);   // the same gentle squeeze the app puts on every buddy
      an=ctx.createAnalyser();an.fftSize=1024;buf=new Float32Array(1024);g.out.connect(an);voices=own()}
    if(ctx.state!=='running')ctx.resume().catch(()=>{});return ctx}
  // iPhones only allow sound from a finished tap, and the silent switch mutes web sound unless something plays on the media channel
  function hushStart(){if(!IOS)return;if(!hush){const n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),s=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));s(0,'RIFF');v.setUint32(4,36+n,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,'data');v.setUint32(40,n,true);b.fill(128,44);
      let q='';for(const c of b)q+=String.fromCharCode(c);hush=new Audio('data:audio/wav;base64,'+btoa(q));hush.loop=true;hush.setAttribute('playsinline','')}if(hush.paused)hush.play().catch(()=>{})}
  function wake(){on();hushStart();if(ctx&&(ctx.state!=='running'||!ctx.currentTime)){ctx.resume().catch(()=>{});try{const b=ctx.createBufferSource();b.buffer=ctx.createBuffer(1,1,ctx.sampleRate);b.connect(ctx.destination);b.start(0)}catch(_){}}}
  for(const t of ['touchend','pointerup','click'])addEventListener(t,wake,true);
  document.addEventListener('visibilitychange',()=>{if(!hush)return;document.hidden?hush.pause():hush.play().catch(()=>{})});
  // play buddy i at a pitch; wait = seconds from now
  function hit(i,semi,vol,wait){if(!on()||ctx.state!=='running')return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=voices[i];s.base=Math.pow(2,semi/12);s.playbackRate.value=s.base*bend;g.gain.value=Math.max(0,Math.min(2,vol));s.connect(g);g.connect(mix);s.start(ctx.currentTime+Math.max(0,wait||0));
    live.push(s);s.onended=()=>{const k=live.indexOf(s);if(k>=0)live.splice(k,1)};}
  // SOUND OF DRAGGING THE SPEED. The rule: moving more never means more hits. Every earlier try answered movement with knocks, and fast hands turned them into clanging.
  // 1 tape: no added sound, the music itself bends like a record under a finger (so with no music it is silent).
  // 2 and 3 put a quiet motor under the bend. It plays only while a finger is sliding the bar, revs going up, winds down going down, shifts a little
  // with how fast the hand moves, and is silent the moment the finger stops or lifts. Reaching either end gives one soft bump (wall, called by the meter so sound and picture land together). 2 soft, 3 fuller. 0 none.
  let bend=1,from=0,wasHeld=false,motor=null,lastF=0,sp=0,thud=null,wallAt=-9;
  function purr(){const N=(t,v)=>{const g=ctx['create'+t]();if(v!==undefined)g.gain.value=v;return g},o=N('Oscillator'),o2=N('Oscillator'),o3=N('Oscillator'),m2=N('Gain',.42),m3=N('Gain',.2),lp=N('BiquadFilter'),th=N('Gain',.7),lfo=N('Oscillator'),dep=N('Gain',.26),g=N('Gain',0);
    o.type='triangle';o2.type='sine';o3.type='sawtooth';lp.type='lowpass';lp.Q.value=.6;lfo.connect(dep);dep.connect(th.gain);o.connect(lp);o2.connect(m2);m2.connect(lp);o3.connect(m3);m3.connect(lp);lp.connect(th);th.connect(g);g.connect(out);for(const x of [o,o2,o3,lfo])x.start();return {o,o2,o3,lp,lfo,g}}
  function bump(){const sr=ctx.sampleRate,N=Math.floor(sr*.2),b=ctx.createBuffer(1,N,sr),d=b.getChannelData(0);let ph=0,pk=0;for(let i=0;i<N;i++){const t=i/sr;ph+=6.2832*(230+90*Math.exp(-t/.015))/sr;d[i]=(Math.sin(ph)+.3*Math.sin(2*ph)*Math.exp(-t/.025))*Math.min(1,t/.004)*Math.exp(-t/.045)*Math.min(1,(N-i)/500);pk=Math.max(pk,Math.abs(d[i]))}for(let i=0;i<N;i++)d[i]/=pk;return b}
  function wall(kind,end){if(kind<2||!ctx||ctx.state!=='running')return;const now=ctx.currentTime,gap=now-wallAt;if(gap<.3)return;wallAt=now;thud=thud||bump();const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=thud;s.playbackRate.value=end>0?1.2:.9;g.gain.value=(kind===3?.5:.36)*Math.min(1,.45+gap*.4);s.connect(g);g.connect(out);s.start()}   // hands going back and forth fast get softer bumps, never a rattle
  function machine(kind,f,held,still,dt){if(!ctx||ctx.state!=='running'){wasHeld=held;return}const now=ctx.currentTime,tempo=60+110*f;
    if(held&&!wasHeld)from=tempo;
    const want=kind&&held?Math.pow(2,Math.max(-7,Math.min(7,12*Math.log2(tempo/(from||tempo))))/12):1,old=bend;bend+=(want-bend)*Math.min(1,dt*(held?14:4));if(Math.abs(bend-1)<.002&&want===1)bend=1;
    if(held&&still>.5)from+=(tempo-from)*Math.min(1,dt*2.5);   // hold still and the music settles back to its own pitch
    if(bend!==old)for(const s of live)s.playbackRate.setTargetAtTime(s.base*bend,now,.02);
    const v=held?Math.max(-1,Math.min(1,(f-lastF)/Math.max(dt,.004)*1.1)):0;lastF=f;sp+=(v-sp)*Math.min(1,dt*(Math.abs(v)>Math.abs(sp)?16:4.5));   // which way, and how hard: catches quickly, lets go slowly, so a push blooms into a rev
    if(kind>1){motor=motor||purr();const full=kind===3?1:.6,up=Math.max(0,sp)*full,dn=Math.max(0,-sp)*full,go=held&&still<.13,set=(p,x,k)=>p.setTargetAtTime(x,now,k),k=.05,hz=150*Math.pow(2,.95*f+.42*up-.42*dn);
      set(motor.g.gain,go?(kind===3?.34:.2)*(1+.3*up-.3*dn):0,go?.035:.03);
      if(go){set(motor.o.frequency,hz,k);set(motor.o2.frequency,hz*2.004,k);set(motor.o3.frequency,hz*.998,k);set(motor.lp.frequency,800+800*f+700*up-350*dn,k);set(motor.lfo.frequency,12+12*f+8*up-7*dn,k)}}
    else if(motor)motor.g.gain.setTargetAtTime(0,now,.05);
    wasHeld=held}
  const blip=()=>{on();try{parent.clunk()}catch(_){}};   // buttons make the app's own click, never a buddy's voice
  const time=()=>ctx&&ctx.state==='running'?ctx.currentTime:-1;
  function quiet(){for(const s of live.splice(0))try{s.stop()}catch(_){}}
  function state(){if(!ctx)return [err?'bad':'',err||'Sound: tap the screen'];if(ctx.currentTime!==lastT){lastT=ctx.currentTime;lastAt=performance.now()}
    if(ctx.state!=='running'||performance.now()-lastAt>900)return ['bad','Sound: blocked. Tap Test.'];return ['ok','Sound: on']}
  function restart(){if(ctx&&(ctx.state!=='running'||performance.now()-lastAt>900)){ctx=null;motor=null;thud=null;live.length=0}wake();setTimeout(()=>hit(0,0,1,0),60)}
  const peak=()=>{if(!an)return 0;an.getFloatTimeDomainData(buf);let p=0;for(const v of buf)p=Math.max(p,Math.abs(v));return p};
  return {time,machine,wall,hit,blip,quiet,state,restart,peak}})();
