// SAMPLE ONLY, not loaded by the live app. Beats where pulling a hill shapes that one beat's sound.
// parent.BEATS_SHAPE = 1 turns it on. A shaped beat keeps [height, width] in pads[r].shape[step]: height -3..3, width 0..3. No entry = plain beat.
(()=>{const SEMI=[-12,-8,-5,0,4,7,12],LONG=[1,1.8,3,4.5],MAX=2;const kept=new WeakMap,last=[];
// longer without getting lower: the attack is copied as it is, the rest is laid out again in overlapping slices that line up with each other
const stretch=(b,k)=>{const m=kept.get(b)||{};kept.set(b,m);if(m[k])return m[k];const sr=b.sampleRate,x=b.getChannelData(0),n=x.length,N=Math.round(sr*.046)&~1,H=N>>1,A=Math.min(n,Math.round(sr*.04)),R=Math.round(sr*.011),L=Math.min(Math.round(n*k),Math.round(sr*MAX*2)),y=new Float32Array(L+N);
  let prev=Math.max(0,A-H);y.set(x.subarray(0,Math.min(n,prev+H)));let o=prev;              // o: where the next slice's fade in starts
  while(o<L){const want=A-H+(o-(A-H))/k,tgt=prev;let best=0,bs=-1e9;for(let d=-R;d<=R;d+=2){const q=Math.round(want)+d;if(q<0||q+N>n+H)continue;let s=0,e=1e-6;for(let j=0;j<H;j+=6){const u=x[q+j]||0;s+=u*(x[tgt+j]||0);e+=u*u}s/=Math.sqrt(e);if(s>bs){bs=s;best=q}}
    if(bs===-1e9)break;for(let j=0;j<H;j++){const w=.5-.5*Math.cos(Math.PI*j/H);y[o+j]=(x[tgt+j]||0)*(1-w)+(x[best+j]||0)*w}for(let j=H;j<N&&o+j<y.length;j++)y[o+j]=x[best+j]||0;prev=best+H;o+=H}
  const f=Math.min(L,Math.round(sr*.02));for(let j=0;j<f;j++)y[L-1-j]*=j/f;const a=ac().createBuffer(1,L,sr);a.getChannelData(0).set(y.subarray(0,L));return m[k]=a};
// a deep drum pulled lower would drop under what a tablet's speaker can play and just go missing. Those get a little warmth, so the ear still finds the note
const body=(b,k)=>{const d=b.getChannelData(0),n=Math.floor(d.length/k),c=Math.exp(-2*Math.PI*200/b.sampleRate);let y1=0,y2=0,a=0,q=0,m=0;for(let i=0;i<n;i++){const x=d[Math.floor(i*k)];y1=c*(y1+x-a);a=x;y2=c*(y2+y1-q);q=y1;m=Math.max(m,Math.abs(y2))}return m},thin=new WeakMap,weak=b=>{if(!thin.has(b))thin.set(b,body(b,.5)<body(b,1)*.65);return thin.get(b)};
const WARM=new Float32Array(1025);for(let i=0;i<1025;i++)WARM[i]=Math.tanh((i/512-1)*3.2)*.8;
// everything still goes through the app's own master, so the ear guard is always in the way
window.beatHit=(r,i,t,v=1)=>{const sh=window.BEATS_SHAPE&&S.pads[r]&&S.pads[r].shape&&S.pads[r].shape[i],a=ac(),at=t||a.currentTime,p=last[r];
  if(p&&window.BEATS_SHAPE){p.g.gain.setTargetAtTime(0,at,.012);try{p.s.stop(at+.09)}catch(e){}last[r]=null}
  if(!sh)return plain(r,t||0,0,v);if(!a||!bufs[r])return;const s=a.createBufferSource(),g=a.createGain(),rate=Math.pow(2,SEMI[sh[0]+3]/12);
  s.buffer=sh[1]?stretch(bufs[r],LONG[sh[1]]):bufs[r];s.playbackRate.value=rate;g.gain.value=v;const len=s.buffer.duration/rate;if(sh[0]<0&&weak(bufs[r])){const w=a.createWaveShaper();w.curve=WARM;s.connect(w);w.connect(g)}else s.connect(g);g.connect(master);s.start(at);
  if(len>MAX){g.gain.setValueAtTime(v,at+MAX-.25);g.gain.linearRampToValueAtTime(0,at+MAX);s.stop(at+MAX+.01)}last[r]={s,g}};
// the app's own beat clock calls hit(row,time): give that beat its shape
const plain=window.hit;window.hit=function(r,t){return window.BEATS_SHAPE&&arguments.length===2&&t&&S.pads[r]&&S.pads[r].beats[step]?beatHit(r,step,t):plain.apply(this,arguments)}})();
