// The Radio effect, copied from piano-radio/engine.js: the owner's own settings, and the knob that goes from clean (0) to full radio (1).
// Changed here: several radios share one recording of hiss and crackle. Crackle and static are only heard while a note rings.
const CLEAN={bass:30,top:14000,tone:1000,box:0,warm:0,squash:0,grit:0,crackle:0,static:0,wobble:0,fade:0};
const RADIO_SET={bass:296,top:3921,tone:683,box:0,warm:.77,squash:.11,grit:.38,crackle:.44,static:.38,wobble:.49,fade:0};
// the kid's knob: k 0 is clean, 1 is the full radio. The band closes in first, the character follows, the dirt comes last, so no step on the way is ugly
function at(p,k){const pw=e=>Math.pow(k,e),lg=(a,b,t)=>a*Math.pow(b/a,t);
  return {bass:lg(CLEAN.bass,p.bass,pw(.8)),top:lg(CLEAN.top,p.top,pw(.9)),tone:p.tone,box:p.box*k,warm:p.warm*pw(.7),squash:p.squash*pw(.8),grit:p.grit*pw(1.8),crackle:p.crackle*pw(1.8),static:p.static*pw(1.5),wobble:p.wobble*k,fade:p.fade*pw(1.5)}}
const curve=(k,b)=>{const n=2049,c=new Float32Array(n),z=Math.tanh(k*(1+b))-Math.tanh(k*b);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=(Math.tanh(k*(x+b))-Math.tanh(k*b))/z}return c};
function kit(a){const F=(type,f,q,g)=>{const b=a.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;if(g)b.gain.value=g;return b},V=v=>{const g=a.createGain();g.gain.value=v;return g},
  line=(...n)=>{for(let i=1;i<n.length;i++)n[i-1].connect(n[i]);return n[n.length-1]},lfo=(f,d,p)=>{const o=a.createOscillator(),g=V(d);o.frequency.value=f;o.connect(g);g.connect(p);o.start();return g},
  loop=(sec,fill)=>{const n=Math.floor(a.sampleRate*sec),box=a.__noise||(a.__noise={});if(!box[sec]){box[sec]=a.createBuffer(1,n,a.sampleRate);fill(box[sec].getChannelData(0),n)}const b=box[sec],s=a.createBufferSource();s.buffer=b;s.loop=true;s.start();return s};return {F,V,line,lfo,loop}}
// yours
function myRadio(a,input,noise){const {F,V,line,lfo,loop}=kit(a),o={out:V(1)},DC=F('highpass',20,.7);
  o.h1=F('highpass',30,.7);o.h2=F('highpass',30,.7);o.pk=F('peaking',1000,1.1);o.low=F('lowshelf',260,.7);o.l1=F('lowpass',14000,.7);o.l2=F('lowpass',14000,.7);
  const sat=a.createWaveShaper(),hard=a.createWaveShaper();sat.curve=curve(1.6,.12);hard.curve=curve(5,.18);sat.oversample=hard.oversample='2x';o.wi=V(.05);o.wo=V(1);o.gi=V(.02);o.go=V(1);
  o.sq=a.createDynamicsCompressor();o.sq.knee.value=14;o.sq.attack.value=.012;o.sq.release.value=.2;o.sq.threshold.value=0;o.sq.ratio.value=1;
  o.dl=a.createDelay(.05);o.dl.delayTime.value=.01;o.w1=lfo(.5,0,o.dl.delayTime);o.w2=lfo(5.6,0,o.dl.delayTime);o.fd=V(1);o.f1=lfo(.17,0,o.fd.gain);
  line(input,o.h1,o.h2,o.low,o.pk,o.wi,sat,o.wo,o.gi,hard,o.go,DC,o.sq,o.l1,o.l2,o.dl,o.fd,o.out);
  if(noise){const hiss=loop(4,(d,n)=>{let y=0;for(let i=0;i<n;i++){y+=((Math.random()*2-1)-y)*.35;d[i]=y}}),pops=loop(7,(d,n)=>{for(let k=0;k<30;k++){const at=Math.floor(Math.random()*(n-900)),amp=.25+Math.random()*.75;for(let i=0;i<500;i++)d[at+i]+=amp*Math.exp(-i/45)*Math.sin(i*.16)}});
    o.cr=V(0);const gate=V(0);o.cs=V(1);o.cb=V(0);line(pops,F('lowpass',1800,.5),o.cr,o.cs,o.out);line(o.cr,gate,o.cb,o.out);
    // two kinds of static: always there, or breathing only while a note sounds
    o.nb=F('bandpass',1500,.6);hiss.connect(o.nb);o.st=V(0);line(o.nb,o.st,o.out);o.sf=lfo(.17,0,o.st.gain);
    const ab=a.createWaveShaper(),c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.abs(i-128)/128;ab.curve=c;const air=V(0);o.br=V(0);line(o.fd,ab,F('lowpass',9,.5),o.br,air.gain);line(o.nb,air,o.out);
    // crackle that breathes is open while a note rings and sinks away with its tail
    const op=a.createWaveShaper(),w=new Float32Array(257);for(let i=129;i<257;i++)w[i]=Math.min(1,(i-128)/128*14);op.curve=w;line(ab,F('lowpass',5,.5),op,gate.gain);
    // the whoosh between stations, only while the big knob is moving
    o.tb=F('bandpass',1200,1.6);o.tn=V(0);line(hiss,o.tb,o.tn,o.out)}
  const satf=x=>(Math.tanh(1.6*(x+.12))-Math.tanh(1.6*.12))/(Math.tanh(1.6*1.12)-Math.tanh(1.6*.12)),hardf=x=>(Math.tanh(5*(x+.18))-Math.tanh(.9))/(Math.tanh(5.9)-Math.tanh(.9));
  o.set=(p,breathe,t,tc)=>{const s=(q,v)=>tc?q.setTargetAtTime(v,t,tc):(q.value=v);
    s(o.h1.frequency,p.bass);s(o.h2.frequency,p.bass);s(o.l1.frequency,p.top);s(o.l2.frequency,p.top);s(o.pk.frequency,p.tone);s(o.pk.gain,p.box);s(o.low.gain,p.warm*4.5);
    const wi=.05*Math.pow(44,p.warm),gi=.012*Math.pow(200,p.grit);   // the drive goes up, the level comes back down by the same amount
    s(o.wi.gain,wi);s(o.wo.gain,.35/satf(.35*wi));s(o.gi.gain,gi);s(o.go.gain,.3/hardf(.3*gi));
    s(o.sq.threshold,-40*p.squash);s(o.sq.ratio,1+7*p.squash);
    s(o.w1.gain,.0026*p.wobble);s(o.w2.gain,.0004*p.wobble);s(o.fd.gain,1-.42*p.fade);s(o.f1.gain,.4*p.fade);
    if(noise){s(o.cr.gain,.22*p.crackle);s(o.cs.gain,breathe?0:1);s(o.cb.gain,breathe?1:0);s(o.nb.frequency,Math.sqrt(p.bass*p.top)*1.1);s(o.st.gain,breathe?0:.075*p.static);s(o.sf.gain,breathe?0:-.06*p.static*p.fade);s(o.br.gain,breathe?.75*p.static:0)}};
  return o}
