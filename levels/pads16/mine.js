// The kid's own recordings. Way 3 is the one in use: eight big pads, one for each buddy, each at its own pitch, from the lowest to the highest.
// With fewer than eight, buddies already there come back lower or higher until the pads are full. The first three ways are earlier ideas for sixteen pads, kept but not used.
//   0 four sizes  each buddy fills a column and comes in four sizes: a giant at the bottom, a tiny one at the top
//   1 pieces      every recording is cut where it goes loud, and the pieces line up from the deepest to the brightest
//   2 drum jobs   each buddy does all four jobs: its sound squeezed into a boom, a knock, a crack and a sparkle
// Copies only. Nothing here changes what is saved.
'use strict';
const Mine=(()=>{
  const SR=44100,BASE=['#8B7FE8','#2FB6A8','#F07B4F','#E8679A','#5DA9E9','#8CC63F','#F2B233','#A56BD6'].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
  let P=null;try{if(parent!==window&&parent.colOf)P=parent}catch(e){}
  // ---------- the recordings: the app's own buddies ----------
  function fromApp(){const out=[];try{const get=x=>P.eval(x);if(!get('bufs').length&&get('S').pads.length)P.rebuild();const b=get('bufs'),n=Math.min(8,get('S').pads.length);for(let i=0;i<n;i++){if(!b[i]||b[i].length<800)continue;const y=b[i].getChannelData(0).slice();if(env(y).top>.004)out.push({y:rate(y,b[i].sampleRate/SR),c:P.colOf(i)%8})}   // an empty or silent one would only make dead pads
    }catch(e){}return out}
  // ---------- small tools ----------
  const at=(y,p)=>{const k=Math.floor(p),f=p-k;return k+1<y.length?y[k]+(y[k+1]-y[k])*f:0};
  // r is how fast to read: 2 is an octave up. It may change along the way. A gentle low-pass first keeps sped-up sounds from turning to grit
  function rate(y,r,cap=1e9){const f=typeof r==='function'?r:()=>r,r0=f(9);if(r0>1.05){const k=Math.min(.999,1.25/r0),z=new Float32Array(y.length);let a=0,b=0;for(let i=0;i<y.length;i++){a+=k*(y[i]-a);b+=k*(a-b);z[i]=b}y=z}
    const o=[];for(let p=0,i=0;p<y.length-1&&i<cap;i++){o.push(at(y,p));p+=f(i/SR)}return Float32Array.from(o)}
  function env(y,ms=8){const n=Math.round(SR*ms/1000),e=[];for(let i=0;i<y.length;i+=n){let s=0;const z=Math.min(y.length,i+n);for(let j=i;j<z;j++)s+=y[j]*y[j];e.push(Math.sqrt(s/n))}return {e,n,top:Math.max(...e,1e-6)}}
  const fade=(y,a=.002,z=.03)=>{const A=Math.min(y.length>>1,SR*a|0),Z=Math.min(y.length>>1,SR*z|0);for(let i=0;i<A;i++)y[i]*=i/A;for(let i=0;i<Z;i++)y[y.length-1-i]*=i/Z;return y};
  // where the sound really begins, so a pad answers the finger at once
  function start(y,k=.12){const {e,n,top}=env(y,4);let i=0;while(i<e.length&&e[i]<top*k)i++;return y.slice(Math.max(0,i*n-n))}
  const bright=y=>{let a=1e-9,b=0;for(let i=1;i<y.length;i++){const d=y[i]-y[i-1];a+=y[i]*y[i];b+=d*d}return Math.log2(Math.sqrt(b/a)*SR/6.2832)};
  function note(y){const q=6,m=Math.floor(y.length/q),z=new Float32Array(Math.min(m,2600));const {e,n,top}=env(y,10),from=Math.max(0,Math.min(y.length-z.length*q,e.indexOf(top)*n));for(let i=0;i<z.length;i++){let s=0;for(let j=0;j<q;j++)s+=y[from+i*q+j]||0;z[i]=s/q}
    let best=0,lag=0;const w=Math.floor(z.length*.5);let e0=1e-9;for(let i=0;i<w;i++)e0+=z[i]*z[i];for(let L=8;L<105&&L+w<z.length;L++){let s=0,k=1e-9;for(let i=0;i<w;i++){s+=z[i]*z[i+L];k+=z[i+L]*z[i+L]}const c=s/Math.sqrt(e0*k);if(c>best+.02){best=c;lag=L}}return best>.5?SR/q/lag:0}
  // as loud as the real drums on the same row. Then never past full scale
  const LOUD=[.27,.19,.17,.09];
  function level(y,row){const {top}=env(y,40);let k=LOUD[row]/top,pk=0;for(const v of y)pk=Math.max(pk,Math.abs(v));if(pk*k>.95){k=Math.min(k,2.2*.95/pk);for(let i=0;i<y.length;i++)y[i]=Math.tanh(y[i]*k/.95)*.95}else for(let i=0;i<y.length;i++)y[i]*=k;return y}
  // which buddy sits on a pad: a column each while there are four or fewer, two rows of four above that
  const who=(p,n)=>n<=4?(n===1?0:p%4%n):((p>>2)%2*4+p%4)%n;
  const pow=s=>Math.pow(2,s/12);
  // ---------- 0: four sizes ----------
  const STEP=[-17,-14,-12,-9,-7,-5,-2,0,3,5,7,10,12,15,17,19];
  function sizes(L){const n=L.length,Y=L.map(b=>start(b.y)),R=n<=4?[-12,0,7,14]:[-14,-10,4,8];return [...Array(16)].map((_,p)=>{const r=p>>2,w=who(p,n),again=n===2?(p%4>>1)*3:n===3&&p%4===3?4:0,s=n===1?STEP[p]:R[r]+again;
    return {w,y:fade(rate(Y[w],pow(s),SR*[1.3,1.1,.7,.5][r]|0),.001,.09),size:n===1?1-.55*p/15:[1,.78,.6,.46][r]}})}
  // ---------- 1: pieces ----------
  function cut(y){const {e,n,top}=env(y,10),out=[];let on=-1,low=0,hi=0;for(let i=0;i<=e.length;i++){const v=i<e.length?e[i]:0;if(on<0){if(v>top*.16){on=i;hi=v;low=v}continue}
      hi=Math.max(hi,v);if(v<low||v>=hi*.98)low=v;const gone=v<top*.07,again=v>low*2.2&&v>top*.25&&i-on>9;if(gone||again||i===e.length){if(i-on>3)out.push([on*n,i*n]);on=again?i:-1;hi=low=v}}
    // one long sound is more than one piece: its front, its middle and its tail are different noises
    return out.flatMap(([a,z])=>{const k=Math.min(3,Math.max(1,Math.round((z-a)/SR/.26)));return [...Array(k)].map((_,i)=>[a+(z-a)*i/k|0,a+(z-a)*(i+1)/k|0])}).map(([a,z])=>y.slice(Math.max(0,a-150),Math.min(y.length,z)))}
  function pieces(L){let all=[];L.forEach((b,w)=>{const c=cut(b.y);(c.length?c:[start(b.y)]).forEach((y,k)=>all.push({w,k,y:fade(y.slice(0,SR*.42|0),.002,.05),semi:0,b:bright(y),t:env(y,20).top}))});
    // too many: every buddy keeps its first piece, then the loudest win. Too few: the same pieces again, lower and higher
    if(all.length>16)all=all.sort((a,b)=>a.k-b.k||b.t-a.t).slice(0,16);const base=all.slice();for(let i=0;all.length<16;i++){const q=base[i%base.length],s=[-12,12,-7,7,-17,17,-4,4,-9,9,-14,14,-2,2,10][Math.floor(i/base.length)];all.push({...q,semi:s,b:q.b+s/12})}
    all.sort((a,b)=>a.b-b.b);return all.map((q,p)=>({w:q.w,y:q.semi?fade(rate(q.y,pow(q.semi),SR*.6|0),.001,.04):q.y.slice(),size:1-.55*p/15}))}
  // ---------- 2: drum jobs ----------
  const decay=(y,t,hold=0)=>{for(let i=0;i<y.length;i++){const s=i/SR-hold;if(s>0)y[i]*=Math.exp(-s/t)}return y};
  function hp(y,f){const k=Math.exp(-6.2832*f/SR),o=new Float32Array(y.length);for(let q=0,a=y;q<2;q++,a=o.slice()){let x=0,v=0;for(let i=0;i<a.length;i++){v=k*(v+a[i]-x);x=a[i];o[i]=v}}return o}
  function lp(y,f){const k=1-Math.exp(-6.2832*f/SR),o=new Float32Array(y.length);let a=0,b=0;for(let i=0;i<y.length;i++){a+=k*(y[i]-a);b+=k*(a-b);o[i]=b}return o}
  function longer(y,s){const need=SR*s|0;if(y.length>=need)return y.slice(0,need);const o=new Float32Array(need),m=Math.max(400,Math.min(y.length,SR*.09|0)),x=m>>2;o.set(y);for(let p=y.length-x;p<need;p+=m-x)for(let i=0;i<m&&p+i<need;i++){const k=Math.min(1,i/x);o[p+i]=o[p+i]*(i<x?1-k:0)+y[y.length-m+i]*k}return o}   // a short sound is held on by its own tail
  function jobs(L){const n=L.length,D=L.map(b=>{const y=start(b.y,.4),f=note(y);return {y,f}});return [...Array(16)].map((_,p)=>{const r=p>>2,c=p%4,w=who(p,n),{y,f}=D[w],v=n<=4?(n===1?c:n===2?(c>>1)*2:c===3&&n===3?2:0):(r%2);let o;
      const to=(hz,free)=>f?hz/f:free;   // sung sounds are tuned to the job, noises are just slowed or sped up
      if(r===0){const k=to([88,104,78,118][v],[.36,.43,.3,.52][v]);o=rate(longer(y,Math.min(1.2,.5*Math.max(k,.5)+.35)),t=>k*(1+1.5*Math.exp(-t/.028)),SR*.55|0);const l=lp(o,300),e=env(o,6);let a=0,b=0;const wq=6.2832*[74,88,66,98][v]/SR,g=Math.exp(-1/(SR*.13));for(let i=0;i<o.length;i++){const s=l[i]+.012*o[i]*(i<SR*.03?1:0),t=s+2*g*Math.cos(wq)*a-g*g*b;b=a;a=t;o[i]=Math.tanh((l[i]*.55+t*.045+o[i]*.4)/e.top*1.6)}decay(o,.17,.05)}
      if(r===1){const k=to([270,330,230,390][v],[.8,1,.64,1.24][v]);o=rate(longer(y,.5*Math.max(1,k)),t=>k*(1+.5*Math.exp(-t/.012)),SR*.3|0);decay(o,.055,.02)}
      if(r===2){const k=[1.25,1.55,1.05,1.85][v];const h=hp(rate(longer(y,.7),k,SR*.4|0),700),t=env(h,8).top;o=new Float32Array(h.length);for(const [d,a] of [[0,.7],[.011,.8],[.023,1]]){const q=d*SR|0;for(let i=0;i+q<o.length;i++){const s=i/SR;o[i+q]+=Math.tanh(h[i]/t*2.4)*a*(d<.02?Math.exp(-s/.006):Math.exp(-s/.075))}}}
      if(r===3){const k=[2.3,2.9,2,3.4][v],h=hp(rate(longer(y,1),k,SR*.3|0),2600),m=SR*.024|0;o=new Float32Array(SR*[.13,.26,.09,.34][v]|0);const src=h.slice(0,m),t=env(src,4).top;for(let i=0;i<o.length;i++){const s=i/SR;o[i]=src[i%m]/t*Math.min(1,(i%m)/40,(m-i%m)/200)*Math.exp(-s/[.04,.09,.028,.13][v])}}
      return {w,y:fade(o,.0008,.02),size:.5}})}
  // ---------- 3: eight big pads ----------
  function eight(L){const n=L.length,a=L.map((b,w)=>{const y=fade(start(b.y).slice(0,SR*2.5|0),.001,.06);return {w,y,b:bright(y),size:.88}});
    for(let i=0;a.length<8;i++){const q=a[i%n],s=[7,-7,12,-12,4,-4,16][Math.floor(i/n)];a.push({w:q.w,y:fade(rate(q.y,pow(s),SR*2.5|0),.001,.06),b:q.b+s/12,size:s>0?.7-s*.008:.94})}
    return a.sort((x,y)=>x.b-y.b)}
  function make(way){const L=list.slice(0,count);if(!L.length)return null;const f=[sizes,pieces,jobs,eight][way](L),off=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,SR);
    return f.map((q,p)=>{const y=level(q.y,way===3?1:p>>2),b=off.createBuffer(1,Math.max(1,y.length),SR);b.getChannelData(0).set(y);return {buf:b,who:q.w,c:BASE[L[q.w].c],size:q.size}})}
  let list=[],count=8;
  // ---------- the buddies: the approved faces from Beats and Tunes, dot for dot, twelve drawings a second ----------
  const F={"hit":{"calm>calm":[0,1,2,3,4,5,6,7,8],"calm>cheer":[0,1,9,10,11,12,13,14,15],"calm>squeeze":[0,1,16,17,18,19,20,21,22],"calm>wow":[0,1,23,24,25,26,27,28,29],"cheer>calm":[30,31,6,32,8],"cheer>cheer":[30,33,9,10,11,12,13,14,15],"cheer>squeeze":[30,33,16,17,18,19,20,21,22],"cheer>wow":[30,33,23,24,25,26,27,28,29],"squeeze>calm":[34,31,6,32,8],"squeeze>cheer":[34,35,9,10,11,12,13,14,15],"squeeze>squeeze":[34,35,16,17,18,19,20,21,22],"squeeze>wow":[34,35,23,24,25,26,27,28,29],"wow>calm":[36,31,6,32,8],"wow>cheer":[36,37,9,10,11,12,13,14,15],"wow>squeeze":[36,37,16,17,18,19,20,21,22],"wow>wow":[36,37,23,24,25,26,27,28,29]},"hold":{"calm":[8,8,8,8,8,8,8,8,65,65,65,65,65,65,66,66,8,8,8,8,8,8,8,8],"cheer":[15,15,15,67,68,68,68,69,15,15,15,67,68,68,68,69],"squeeze":[70,70,71,71,70,70,71,71,70,70,71,71,70,70,71,71,70,70,71,71,22,22,22,22],"wow":[72,72,29,29,29,29,29,29,73,73,73,29,29,29,29,29,29,29,29]}},N=132,X0=0,sheet=new Image(),pix={};let S=null;sheet.onload=()=>{const c=document.createElement('canvas');c.width=sheet.width;c.height=sheet.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(sheet,0,0);S=x.getImageData(0,0,c.width,c.height)};sheet.src='buddies.png';
  const mx=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),W=[255,243,220];
  function draw(c,f,lit){if(!S)return null;const id=c+'|'+f+'|'+lit;if(pix[id])return pix[id];const o=document.createElement('canvas');o.width=o.height=N;const x=o.getContext('2d'),I=x.createImageData(N,N),D=I.data,A=S.data,ox=f%16*132+X0,oy=(f/16|0)*132+X0,edge=lit?mx(c,W,.75):mx(c,W,.18),inn=lit?mx(c,W,.12):mx(c,[9,8,16],.6);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=((oy+j)*S.width+ox+i)*4,e=A[a]/255,b=A[a+1]/255,m=A[a+2]/255,al=Math.max(e,b,m);if(al<.02)continue;const q=(j*N+i)*4,p=mx(mx(inn,edge,Math.min(1,e*(1-b)+e*b)),lit?[255,252,242]:W,m);D[q]=p[0];D[q+1]=p[1];D[q+2]=p[2];D[q+3]=al*255}x.putImageData(I,0,0);return pix[id]=o}
  // one actor per pad. A hit always moves the body; the face changes at most every four fifths of a second, the app's speed limit
  function actor(){return {mood:'calm',q:[],f:8,n:Math.random()*20|0,turn:-9,last:-9,k:-1}}
  function sing(a,t,row){a.last=t;const m=t-a.turn<.8?a.mood:['wow','cheer','squeeze','cheer'][row];if(m!==a.mood)a.turn=t;const k=a.mood+'>'+m;a.q=F.hit[k].slice(1);a.mood=m;a.k=-1}
  function act(a,t){const k=Math.floor(t*12);if(k===a.k)return a.f;a.k=k;if(a.mood!=='calm'&&t-a.last>1.1&&t-a.turn>.8&&!a.q.length){a.q=F.hit[a.mood+'>calm'].slice();a.mood='calm';a.turn=t}if(a.q.length)a.f=a.q.shift();else{const h=F.hold[a.mood];a.f=a.mood==='calm'||a.mood==='wow'?h[a.n++%h.length]:h[0]}return a.f}
  return {make,draw,actor,sing,act,N,BASE,app:()=>P,load(done){if(P){list=fromApp();done();return}done()},
    get n(){return Math.min(count,list.length)},set n(v){count=v},first:()=>list.length&&count?BASE[list[0].c]:null}})();
