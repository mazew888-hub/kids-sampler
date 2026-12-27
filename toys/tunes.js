'use strict';
// TUNES: fly a comet through the sky to make a melody. Shares the app's sound engine, ear guard and pause menu through host.js; kids' older saved tunes are never touched
// which drawing of the buddy sheet (art/buddies.png) to show, 12 a second. Taken from the Beats page.
const FACES={"hit":{"calm>calm":[0,1,2,3,4,5,6,7,8],"calm>cheer":[0,1,9,10,11,12,13,14,15],"calm>squeeze":[0,1,16,17,18,19,20,21,22],"calm>wow":[0,1,23,24,25,26,27,28,29],"cheer>calm":[30,31,6,32,8],"cheer>cheer":[30,33,9,10,11,12,13,14,15],"cheer>squeeze":[30,33,16,17,18,19,20,21,22],"cheer>wow":[30,33,23,24,25,26,27,28,29],"squeeze>calm":[34,31,6,32,8],"squeeze>cheer":[34,35,9,10,11,12,13,14,15],"squeeze>squeeze":[34,35,16,17,18,19,20,21,22],"squeeze>wow":[34,35,23,24,25,26,27,28,29],"wow>calm":[36,31,6,32,8],"wow>cheer":[36,37,9,10,11,12,13,14,15],"wow>squeeze":[36,37,16,17,18,19,20,21,22],"wow>wow":[36,37,23,24,25,26,27,28,29]},"lift":[0,0,5,7,3,0,0,1,0,4,5,2,0,0,0,0,4,6,2,0,0,0,0,5,7,3,0,0,1,0,0,2,0,0,0,0,0,0,0,0,10,15,6,0,0,0,0,10,16,7,0,0,0,0,12,18,8,0,0,1,0,0,0,0,0,0,0,0,4,0,0,0,0,0,0,0,0,0,0,0,0,0,10,13,5,0,0,0,0,13,5,0,0,0,0,1,2,0,0,0,0,0,0,5,2,0,0,13,6,0,0,0,0,13,6,0,0,0,1,4],"cols":16,"hold":{"calm":[8,8,8,8,8,8,8,8,65,65,65,65,65,65,66,66,8,8,8,8,8,8,8,8],"cheer":[15,15,15,67,68,68,68,69,15,15,15,67,68,68,68,69],"squeeze":[70,70,71,71,70,70,71,71,70,70,71,71,70,70,71,71,70,70,71,71,22,22,22,22],"wow":[72,72,29,29,29,29,29,29,73,73,73,29,29,29,29,29,29,29,29]}};
// one voice per buddy, from the app's own sounds folder. have: the notes used, the rest are bent from the nearest; gain: what makes them all equally loud
const VOICES=[{"v": "oohs", "base": 60, "have": [60, 63, 66, 69, 72, 75], "gain": [3.2, 3.39, 3.27, 3.39, 3.16, 3.31]},
 {"v": "harp", "base": 60, "have": [59, 62, 65, 69, 72, 76], "gain": [0.86, 1.2, 0.69, 2.0, 2.32, 0.84]},
 {"v": "marimba", "base": 60, "have": [60, 63, 66, 69, 72, 75], "gain": [5.62, 5.37, 4.9, 5.43, 5.25, 5.62]},
 {"v": "trumpet", "base": 60, "have": [60, 63, 67, 70, 74, 77], "gain": [0.82, 0.86, 0.66, 0.81, 0.61, 0.45]},
 {"v": "flute", "base": 72, "have": [72, 76, 81, 84, 88], "gain": [0.54, 0.5, 0.46, 0.46, 0.46]},
 {"v": "videogame", "base": 60, "have": [60, 63, 66, 69, 72, 75], "gain": [2.16, 2.11, 2.04, 2.04, 2.02, 1.97]},
 {"v": "vibraphone", "base": 72, "have": [72, 75, 78, 81, 84, 87], "gain": [7.85, 7.76, 7.85, 16.6, 14.29, 12.3]},
 {"v": "choir", "base": 48, "have": [48, 51, 54, 57, 60, 63], "gain": [2.85, 2.04, 2.66, 3.43, 3.09, 4.22]}];
// ---- sound: eight voices on one friendly scale, through the app's own engine and its shared ear guard
const SCALE=[0,2,4,7,9,12,14,16];
let ac=null,out=null;const BUF={},OFF=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100);
// the app can swap its engine for a new one while we play: follow it
function awake(){const a=Host.ctx();if(!a)return false;if(a!==ac){ac=a;const to=Host.guard().in;out=ac.createGain();out.gain.value=.8;out.connect(to);
    // one shared, gentle echo, so a short tune has some air around it
    const d=ac.createDelay(1),f=ac.createGain(),w=ac.createGain(),lp=ac.createBiquadFilter();d.delayTime.value=.29;f.gain.value=.3;w.gain.value=.16;lp.type='lowpass';lp.frequency.value=2400;out.connect(d);d.connect(lp);lp.connect(f);f.connect(d);lp.connect(w);w.connect(to)}
  return ac.state==='running'}
async function load(r){const V=VOICES[r];await Promise.all(V.have.map(async(n,i)=>{const a=await(await fetch(`../sounds/${V.v}/${n}.mp3`)).arrayBuffer(),b=await new Promise((y,x)=>OFF.decodeAudioData(a,y,x)),d=b.getChannelData(0);
  let k=0;while(k<d.length&&Math.abs(d[k])*V.gain[i]<.004)k++;BUF[V.v+n]={b,g:V.gain[i],at:Math.max(0,k/b.sampleRate-.002)}}))}   // the file format adds a little silence in front
// r: which buddy, l: 0 low to 7 high, v: loudness, at: how many seconds from now, len: seconds
function say(r,l,v=1,at=0,len=.5){if(!awake())return;
  const V=VOICES[r],m=V.base+SCALE[l];let n=V.have[0];for(const k of V.have)if(Math.abs(k-m)<Math.abs(n-m))n=k;const q=BUF[V.v+n];if(!q)return;
  const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+Math.max(.002,at),e=t+Math.max(.12,len);s.buffer=q.b;s.playbackRate.value=Math.pow(2,(m-n)/12);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*q.g*.62,t+.006);g.gain.setValueAtTime(v*q.g*.62,e);g.gain.setTargetAtTime(0,e,.09);
  s.connect(g);g.connect(out);s.start(t,q.at);s.stop(e+.6);say.n++}
say.n=0;
// before anything is made: a plain heartbeat, two soft hits and a pause
function thump(v,at){if(!awake())return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+Math.max(.002,at);o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(46,t+.12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(out);o.start(t);o.stop(t+.32)}
// a finished tap is what an iPhone wants before it lets sound start again
for(const e of['touchend','click'])addEventListener(e,()=>{if(!still)awake()},true);
// ---- the picture: drawn flat on one canvas, its light on a second small one, then a shader lays the old TV over both
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,u)=>a+(b-a)*u,smooth=(a,b,v)=>{const u=cl((v-a)/(b-a));return u*u*(3-2*u)},TAU=Math.PI*2;
const rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`,mixc=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)];
const BUDDY=[[150,136,255],[24,224,186],[255,122,48],[255,64,138],[48,160,255],[140,232,50],[255,196,30],[186,90,255]];
const NOTE=[[255,62,72],[255,122,44],[255,192,46],[150,226,58],[30,214,178],[54,164,255],[112,104,255],[196,92,255]];   // low to high, the app's rainbow
const HOT=[255,90,56],WHITE=[242,251,255];
let W=390,H=844,S=2,play=0,TOP=34;   // the picture's own size; play = where the touchable picture ends and the buddies begin
const cv=document.getElementById('play'),art=document.createElement('canvas'),lamp=document.createElement('canvas'),g=art.getContext('2d'),lg=lamp.getContext('2d');
const plain=(()=>{try{return sessionStorage.getItem('comet-flat')}catch(e){}})(),gl=plain?null:cv.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true}),flat=gl?null:cv.getContext('2d');
let P,TA,TL;
if(gl){const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
  P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,`#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`));
  gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D art,lamp;uniform vec2 sz;uniform float tm;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 c=v*2.-1.,q=(c*(1.+.010*dot(c,c))+1.)*.5;
 // colour bleeds sideways, as on a tape
 vec2 k=vec2(1.1/sz.x,0.);vec3 w=vec3(texture(art,q-k).r,texture(art,q).g,texture(art,q+k).b);
 vec3 b=textureLod(lamp,q,.6).rgb*.34+textureLod(lamp,q,2.2).rgb*.42+textureLod(lamp,q,3.7).rgb*.5+textureLod(lamp,q,5.).rgb*.34;
 w=1.-(1.-w)*(1.-clamp(b,0.,1.));
 vec2 p=q*sz;w*=.93+.07*cos(p.y*3.14159);
 float n=h(floor(p*1.5)+floor(tm*14.)*17.)-.5;w+=n*(.115-.05*dot(w,vec3(.33)));
 w*=1.-.30*pow(clamp(dot(c,c)*.5,0.,1.),2.);
 o=vec4(w,1.);}`));
  gl.bindAttribLocation(P,0,'a');gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const tex=m=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,m?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);return t};
  TA=tex(0);TL=tex(1);gl.uniform1i(gl.getUniformLocation(P,'art'),0);gl.uniform1i(gl.getUniformLocation(P,'lamp'),1);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)}
function fit(){const b=document.getElementById('stage').getBoundingClientRect(),a=b.width/Math.max(1,b.height);
  if(a<=.8){H=844;W=Math.max(390,Math.round(844*a));if(a<.462)H=Math.round(390/a)}else{H=640;W=Math.round(640*Math.min(a,1.9))}
  play=H-126;const k=Math.min(b.width/W,b.height/H);TOP=62/k+(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))||0)/k;   // the highest notes stay under the pause button's corner
  cv.style.width=W*k+'px';cv.style.height=H*k+'px';
  art.width=Math.round(W*S);art.height=Math.round(H*S);lamp.width=W>>1;lamp.height=H>>1;cv.width=art.width;cv.height=art.height;
  if(gl){gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(gl.getUniformLocation(P,'sz'),W,H)}}
function show(t){if(flat){flat.globalCompositeOperation='copy';flat.drawImage(art,0,0);flat.globalCompositeOperation='screen';flat.drawImage(lamp,0,0,cv.width,cv.height);return}
  gl.uniform1f(gl.getUniformLocation(P,'tm'),t);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,TA);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,art);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,TL);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,lamp);gl.generateMipmap(gl.TEXTURE_2D);gl.drawArrays(gl.TRIANGLES,0,3)}
// draw something and let it shine too: fn runs once on the picture, once on the light
const shine=(a,fn)=>{fn(g);if(a>.01){lg.save();lg.globalAlpha=cl(a);fn(lg);lg.restore()}};
const disc=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()};
const ring=(c,x,y,rx,ry,f,w)=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,TAU);c.stroke()};
const grad=(c,x0,y0,x1,y1,st)=>{const q=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,f])=>q.addColorStop(o,f));return q};
const pool=(c,x,y,r,col,a)=>{const q=c.createRadialGradient(x,y,0,x,y,Math.max(1,r));q.addColorStop(0,rgb(col,a));q.addColorStop(.45,rgb(col,a*.34));q.addColorStop(1,rgb(col,0));c.fillStyle=q;c.fillRect(x-r,y-r,r*2,r*2)};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// ---- pictures loaded once
const pic=src=>new Promise((y,x)=>{const i=new Image;i.onload=()=>y(i);i.onerror=x;i.src=src});let CLOUD,SHEET;
const pixels=i=>{const c=canvas(i.width,i.height),q=c.getContext('2d',{willReadFrequently:true});q.drawImage(i,0,0);return q.getImageData(0,0,i.width,i.height)};
// the Beats planet: the same cloud picture wrapped round a ball, in five blues. day: sunlit. night: only a few soft bands
function planet(R,ramp,light){const n=Math.ceil(R*2),c=canvas(n,n),q=c.getContext('2d'),I=q.createImageData(n,n),D=I.data,K=CLOUD.data,cw=CLOUD.width,ch=CLOUD.height;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)/R-1,y=(j+.5)/R-1,r=Math.hypot(x,y);if(r>1)continue;const z=Math.sqrt(1-r*r),y1=y*.985+x*.17,x1=x*.985-y*.17;
    const u=((Math.atan2(x1,z)/TAU+.62)%1)*cw,v=cl(Math.asin(cl(y1,-1,1))/Math.PI+.5,0,.998)*ch,b=K[((v|0)*cw+(u|0))*4]/255,k=cl(b)*(ramp.length-1),m=Math.min(k|0,ramp.length-2),C=mixc(ramp[m],ramp[m+1],k-m),s=light(x,y,z),o=(j*n+i)*4;
    const e=.42*(1-Math.min(1,s));D[o]=C[0]*s+12*e;D[o+1]=C[1]*s+46*e;D[o+2]=C[2]*s+102*e;D[o+3]=255*smooth(1,1-1.6/R,r)}
  q.putImageData(I,0,0);return c}
// ---- the buddies: the approved faces from Beats, as holograms, dot for dot
const HOLO={};
function holo(r,f){const id=r*200+f;if(HOLO[id])return HOLO[id];const c=canvas(132,132),q=c.getContext('2d'),I=q.createImageData(132,132),D=I.data,A=SHEET.data,ox=f%16*132,oy=(f/16|0)*132,C=BUDDY[r],E=mixc(C,WHITE,.45);
  for(let j=0;j<132;j++)for(let i=0;i<132;i++){const a=((oy+j)*SHEET.width+ox+i)*4,e=A[a]/255,b=A[a+1]/255,m=A[a+2]/255,o=(j*132+i)*4,al=Math.max(e,b*.8,m);if(al<.02)continue;
    const line=j%3===0?.86:1,t=mix(.72,.40,j/132)*line;let p=[C[0]*t,C[1]*t,C[2]*t];p=mixc(p,E,e);p=mixc(p,WHITE,m);D[o]=p[0];D[o+1]=p[1];D[o+2]=p[2];D[o+3]=al*255}
  q.putImageData(I,0,0);return HOLO[id]=c}
// ---- COMET: hold the sky and fly. Higher is higher. Let go and the comet keeps going round, singing everything you flew.
// Nothing a kid plays goes away by itself: every flight stays. Fly more on top.
// The longest tune sets the loop, and shorter ones repeat inside it, evenly, never chopped. A small light crosses the sea to show where the loop is
// One way to touch it, no modes:
//   fly    move a finger through open sky
//   tap    a press that stays put lays one note in, in the picked buddy's newest tune. Held longer, it lasts longer. Never a new layer, unless that buddy has none
//   grab   a finger on or near a dot takes hold of it: move it, pull its bracket to make it last, drop it in the sea to be rid of it.
//          Only the picked buddy's dots can be grabbed. Everyone else's fade back and you fly straight through them
// Notes are free in time, no grid; only the pitch is kept on the scale, so it always sounds right.
// Every tune has a float on the sea. Tap it, or pull it under: it sinks and goes quiet; tap it again and it's back.
// Fling it, or drop it on the bin: it's gone, and leaves an ember for a few seconds, tap that to get it back. The bin's wipe leaves one too
const Comet=(()=>{
  let key='',since=-9,lastP=0,ghosts=[],rings=[];const PALE=[214,246,240];
  // loop: how many steps the whole sky is
  let loop=16,was=-1;
  // many: past three repeats only the first keeps its dots, so the sky stays open to fly in; the others are faint trails that light up as they sing
  // V: how many steps the width of the sky stands for. copies: how many times a tune is heard in one loop
  const V=t=>loop||t.n,many=t=>copies(t)>3,copies=t=>loop?Math.max(1,Math.round(loop/t.n)):1;
  const MAX=16,LONG=128;let tunes=[],L0={x:0,y:0},bg,sea=[],own=0,L=null,sky,sunAt,half=-1,cur=null,sel=null,embers=[],flung=[],knows=false;
  const top=()=>TOP,yOf=l=>mix(sky-34,top()+14,l/7),lev=y=>cl(Math.round((sky-34-y)/(sky-48-top())*7),0,7),M=20,mod=(p,n)=>((p%n)+n)%n,xOf=(p,t,j=0)=>M+mod((t.o||0)+p+j*t.n,V(t))/V(t)*(W-2*M),pace=t=>(W-2*M)/(t?V(t):16),ph=t=>mod(pos-(t.o||0),t.n);
  tunes.push({who:0,n:16,p:16,o:0,at:-9,notes:[[0,0,1.5],[2,2,1],[3,4,1],[4,5,2.5],[8,4,1],[9,2,1],[10,3,1.5],[12,1,3]].map(([s,l,n])=>({s,l,len:n})),pts:[]});
  // the path is one smooth line through the notes, so what you see is what sings. raw: where the finger really went, for the moment it lets go
  const trace=(t,raw)=>{const n=t.n,N=t.notes.slice().sort((a,b)=>a.s-b.s);let gap=-1,k=0;N.forEach((a,i)=>{const e=N[(i+1)%N.length],d=N.length>1?mod(e.s-a.s,n):n;if(d>gap){gap=d;k=(i+1)%N.length}});
    const Q=N.map((_,i)=>N[(k+i)%N.length]),s0=Q[0].s,K=[];for(const a of Q)K.push({p:s0+mod(a.s-s0,n),l:a.l});t.from=s0;const z=Q[Q.length-1];t.span=Math.min(n-.01,K[K.length-1].p+Math.max(.5,Math.min(z.len,4)*.8)-s0);
    K.push({p:s0+t.span,l:K[K.length-1].l},{p:s0+n,l:K[0].l});
    // drawn like a hand would: it flows through each note, and only levels out at the top of a hill or the foot of a dip
    K.forEach((k,i)=>{const a=K[i-1],b=K[i+1];if(!a||!b||(k.l-a.l)*(b.l-k.l)<=0||b.p<=k.p||k.p<=a.p){k.m=0;return}const u=(k.l-a.l)/(k.p-a.p),v=(b.l-k.l)/(b.p-k.p);k.m=2*u*v/(u+v)});t.knots=K;t.pts=[];   // the last stretch is the quiet way home to the first note
    for(let p=s0;p<=s0+t.span+.001;p+=.2){const o={p,l:curve(t,p)};if(raw&&raw.length){let b=raw[0],d=99;for(const c of raw){const e=Math.abs(mod(c.p-p+n/2,n)-n/2);if(e<d){d=e;b=c}}o.x=b.x;o.y=b.y}t.pts.push(o)}};
  const curve=(t,p)=>{const K=t.knots;if(p<=K[0].p)return K[0].l;for(let i=1;i<K.length;i++)if(p<=K[i].p){const a=K[i-1],b=K[i],h=b.p-a.p,u=(p-a.p)/h,v=u*u,w=v*u;return(2*w-3*v+1)*a.l+(w-2*v+u)*h*a.m+(3*v-2*w)*b.l+(w-v)*h*b.m}return K[K.length-1].l};
  trace(tunes[0]);
  function world(){sky=Math.round(play*.76);sunAt=[W*.66,sky];bg=canvas(W*S,H*S);const c=bg.getContext('2d');c.scale(S,S);
    // Narita's low sun: teal air, one red light on the horizon
    c.fillStyle=grad(c,0,0,0,sky,[[0,'#0a3a52'],[.35,'#13666f'],[.7,'#2f9a90'],[1,'#86cbb0']]);c.fillRect(0,0,W,sky);const[sx,sy]=sunAt;
    let q=c.createRadialGradient(sx,sy,8,sx,sy,W*.5+90);q.addColorStop(0,'rgba(255,120,92,.95)');q.addColorStop(.18,'rgba(248,92,84,.6)');q.addColorStop(.5,'rgba(196,84,96,.22)');q.addColorStop(1,'rgba(196,84,96,0)');c.fillStyle=q;c.fillRect(0,0,W,sky);
    // long flat clouds, lit from below
    let k=11;const rnd=()=>(k=k*16807%2147483647)/2147483647;for(let i=0;i<11;i++){const y=sky*(.3+.66*Math.sqrt(rnd())),x=rnd()*W,w=W*(.2+.4*rnd()),h=3+8*rnd(),warm=cl(1-Math.hypot((x-sx)/W,(y-sy)/sky)*1.3);c.fillStyle=rgb(warm>.25?[255,146,116]:[150,220,200],warm>.25?.2+.4*warm:.16);c.save();c.translate(x,y);c.scale(1,h*1.5/w);const v=c.createRadialGradient(0,0,0,0,0,w);v.addColorStop(0,c.fillStyle);v.addColorStop(.45,rgb(warm>.25?[255,146,116]:[150,220,200],warm>.25?.12+.24*warm:.09));v.addColorStop(1,rgb(warm>.25?[255,146,116]:[150,220,200],0));c.fillStyle=v;c.fillRect(-w,-w,w*2,w*2);c.restore();c.fillStyle=rgb(mixc([60,140,136],[255,190,150],warm),.35*warm+.08);if(warm>.3)c.fillRect(x-w*.45,y+h*.3,w*.9,1)}
    // rocks a long way off, half in the haze
    for(let i=0;i<2;i++){c.fillStyle=i?'rgba(20,70,78,.85)':'rgba(46,112,112,.7)';c.beginPath();c.moveTo(0,sky+2);for(let x=0;x<=W;x+=2){const u=x/W,v=(i?26:40)*Math.max(0,Math.sin(u*9+i*2.4)*.6+Math.sin(u*23+i)*.32-1.1*(1-smooth(W*.14,W*.42,Math.abs(x-sx))));c.lineTo(x,sky-v)}c.lineTo(W,sky+2);c.fill()}
    c.fillStyle=grad(c,0,sky,0,play+40,[[0,'#58aaa0'],[.16,'#1c7078'],[.6,'#0c4050'],[1,'#051820']]);c.fillRect(0,sky,W,H-sky);
    q=grad(c,0,sky,0,play+10,[[0,'rgba(255,128,96,.85)'],[.4,'rgba(236,84,84,.4)'],[1,'rgba(236,84,84,0)']]);c.fillStyle=q;for(let y=sky;y<play+10;y+=3){const u=(y-sky)/(play-sky),w=(14+46*u)*(.7+.5*Math.sin(y*1.7)*Math.sin(y*.31));c.fillRect(sx-w,y,w*2,1.6)}
    c.fillStyle='rgba(255,214,190,.8)';c.fillRect(0,sky-.6,W,1.2)}
  // between its last note and its first a comet coasts, dimmer, but it never disappears
  const into=(t,p)=>mod(p-t.from,t.n),busy=t=>{const u=into(t,ph(t));return Math.max(.5,1-smooth(t.span,t.span+.7,u)*(1-smooth(t.n-.5,t.n,u)))};
  const yAt=(t,p)=>yOf(curve(t,t.from+into(t,p))),live=t=>t.f?{x:t.f.x,y:t.f.y,on:1}:{x:M+mod(pos,V(t))/V(t)*(W-2*M),y:yAt(t,ph(t)),on:busy(t)};
  const splash=(x,l,v)=>sea.push({x,y:mix(sky+10,play-14,1-l/7),t:now,c:NOTE[l],a:v});
  function note(l,p){const s=Math.round((p??pos)*2)/2;end(s);L.cur={s,l,len:.5};L.notes.push(L.cur);if(p!==undefined)return;say(own,l,.95,0,dur()*2.2);sing(own,l);L.e=1;splash(L.x,l,1)}   // p: already heard when the finger came down
  function end(s){if(L.cur){L.cur.len=Math.max(.5,Math.min(4,s-L.cur.s));L.cur=null}}
  function finish(){if(!L)return;end(pos);settle()}
  // move the clock back k steps without anyone hearing it
  const shift=k=>{if(!k)return;next-=k;pos-=k;half-=2*k;if(L){L.notes.forEach(a=>a.s-=k);L.pts.forEach(a=>a.p-=k);if(L.off)L.off-=k}for(const i in F)if(F[i].w)F[i].w.p-=k};
  // the longest tune sets the loop, and every other repeats an even number of steps apart that fits it exactly. p: a tune's own length. n: how far apart it repeats
  // a loop a few beats longer is taken only if that leaves less silence in all
  const fits=(D,p)=>{for(let k=Math.floor(D/p);k>0;k--)if(D%k===0)return D/k;return D};
  function relay(){if(!tunes.length)return;const top=Math.max(...tunes.map(t=>t.p));let D=top,best=1e9;for(let d=top;d<=Math.min(LONG,top+8);d+=2){let c=0;for(const t of tunes){const q=fits(d,t.p);c+=(q-t.p)*(t.p===top?2:1)+(q%2?2:0)}if(c<best){best=c;D=d}}
    if(loop)shift(Math.floor(pos/loop)*loop);loop=D;for(const t of tunes){const q=fits(D,t.p);t.o=mod(t.o||0,q);if(q!==t.n){t.n=q;trace(t)}}}
  function settle(){const z0=L.f===null&&L.off?L.off:pos;L0={x:L.x,y:L.y};const last0=L.notes[L.notes.length-1].s,ns=L.notes;let z=z0,k=Math.floor(ns[0].s);
    const len=k=>{let p=Math.max(4,2*Math.ceil((z-k-.3)/2));while(last0-k>=p)p+=2;return Math.min(LONG,p)};let p=len(k),o=0;
    if(!tunes.length||p>loop){if(tunes.length){k=2*Math.floor(k/2);p=len(k)}shift(k);z-=k;for(const t of tunes)t.o=mod((t.o||0)-k,t.n);loop=0}   // the new longest: the loop starts where it did
    else{o=mod(k,loop);ns.forEach(a=>a.s-=k);z-=k;L.pts.forEach(a=>a.p-=k)}
    const at={};ns.forEach(a=>at[a.s]=a);const t={who:own,n:p,p,o,at:now,notes:Object.values(at).map(a=>({s:Math.max(0,a.s),l:a.l,len:a.len})),pts:[]},raw=L.pts.filter(q=>q.p>=0).map(q=>({p:q.p,x:L.x-(z-q.p)*pace()*1.6,y:yOf(q.l)}));trace(t,raw);
    room();t.bx=L0.x;t.by=sky;tunes.push(t);cur=t;sel=null;L=null;relay();if(!t.pts.some(a=>a.x!=null))trace(t,raw);
    const w=mod(next-t.o,t.n);if(w<1.5)for(const a of t.notes)if(a.s<w)say(own,a.l,.9,0,a.len*dur()*.92);save()}   // let go a hair late: the start still sounds
  // tunes made before there was a shared loop were rounded up to whole bars of 8 steps, up to 64, with silence at the end. v marks them until they're made snug
  function carry(d){return(Array.isArray(d)?d:[]).map(t=>{if(!t)return t;const n=cl(Math.round((t.n||16)/8)*8,8,64);return{...t,n,p:n,o:0,v:1,notes:(t.notes||[]).filter(a=>a&&isFinite(a.s)).map(a=>({...a,s:mod(+a.s,n)}))}})}
  // snug: it begins where the singing begins, after its longest silence, and comes round on the beat as soon as the singing stops. No note is dropped
  function snug(t){const N=t.notes.slice().sort((a,b)=>a.s-b.s);let k=0,most=-1;N.forEach((a,i)=>{const e=N[(i+1)%N.length],d=N.length>1?mod(e.s-a.s,t.p):t.p,q=d-Math.min(a.len,d);if(q>most){most=q;k=Math.floor(e.s)}});
    t.notes.forEach(a=>a.s=mod(a.s-k,t.p));const last=Math.max(...t.notes.map(a=>a.s));let p=Math.max(4,2*Math.ceil((Math.max(...t.notes.map(a=>a.s+a.len))-.3)/2));while(last>=p)p+=2;t.o=mod(t.o+k,loop||t.p);t.n=t.p=Math.min(t.p,p);t.v=0}
  // ---- floats: one for each tune, side by side on the water, two rows of eight at most
  const spot2=(t,low=t.low)=>{const i=tunes.indexOf(t),n=tunes.length,row=i>>3,c=Math.min(8,n-row*8),w=Math.min(48,(W-44)/8);return[W/2+((i&7)-(c-1)/2)*w,sky+(play-sky)*((low?.66:.2)+row*.2)]};
  const chirp=(t,a)=>a.forEach((l,i)=>say(t.who,l,.6,i*.09,.16)),splat=(x,y,c)=>{for(let i=0;i<3;i++)sea.push({x,y,t:now+i*.1,c,a:1})};
  const next1=()=>{sel=null;if(!cur||!tunes.includes(cur)||cur.low||cur.who!==own){cur=null;for(const t of tunes)if(t.who===own&&!t.low)cur=t;}};
  const next2=()=>{const s=sel;next1();sel=s};
  const sink=(t,v)=>{if(!!t.low!==v){t.low=v;chirp(t,v?[4,2,0]:[0,2,4]);if(!v&&t.who===own)cur=t}splat(t.bx,sky+16,BUDDY[t.who]);next1()};
  const lose=(a,x,y)=>{if(!a.length)return;a.forEach(t=>t.b=t.f=null);tunes=tunes.filter(t=>!a.includes(t));embers=embers.slice(-3);x=cl(x,30,W-30);y=cl(y,40,play-24);while(embers.some(e=>Math.hypot(e.x-x,e.y-y)<56))x+=x>W/2?-60:60;embers.push({a,x,y,t:now,loop});relay();next1()};
  const regain=e=>{if(!tunes.length)loop=e.loop;embers=embers.filter(q=>q!==e);for(const t of e.a)if(tunes.length<MAX){t.at=-9;t.bx=e.x;t.by=e.y;tunes.push(t)}relay();chirp(e.a[0],[0,2,4]);next1()};
  const room=()=>{if(tunes.length>=MAX){const t=tunes.find(t=>t.low)||tunes[0];lose([t],t.bx,t.by)}};
  const onBin=f=>f.y>H-80&&f.x>Math.min(W-90,W/2+215);
  // true if the finger took hold of a float or an ember
  function hold(f){for(const e of embers)if(Math.hypot(e.x-f.x,e.y-f.y)<30){regain(e);f.done=1;return true}
    if(f.y<sky+4)return false;let best=null,d=28;for(const t of tunes){const k=Math.hypot(t.bx-f.x,t.by-f.y);if(k<d&&!t.b){d=k;best=t}}
    if(best){f.b=best;best.b=f;best.dx=best.bx-f.x;best.dy=best.by-f.y;f.v=[[performance.now(),f.x,f.y]];return true}
    f.done=1;sea.push({x:f.x,y:f.y,t:now,c:BUDDY[own],a:.8});return true}   // bare water just ripples
  function letGo(f){const t=f.b;t.b=null;if(Math.hypot(f.x-f.x0,f.y-f.y0)<14&&f.far<60){sink(t,!t.low);return}if(onBin(f)){lose([t],W-60,play-30);chirp(t,[2,0]);return}
    // a throw: still moving fast when let go, or carried right to the edge, for small hands that don't throw
    const V=f.v,b=V[V.length-1],i=V.findIndex(q=>b[0]-q[0]<130),a=V[Math.max(0,Math.min(i,V.length-2))],dt=Math.max(16,b[0]-a[0])/1000,still=performance.now()-b[0]>120,edge=f.y<36||((f.x<14||f.x>W-14)&&f.y<play);
    let vx=still?0:(b[1]-a[1])/dt,vy=still?0:(b[2]-a[2])/dt,v=Math.hypot(vx,vy);if(edge&&v<400){vx=f.x-f.x0;vy=Math.min(0,f.y-f.y0);v=Math.hypot(vx,vy)||1}
    if((v>400||edge)&&vy<v*.6){let x=t.bx,y=t.by,k=Math.min(vx>0?(W-x)/vx:vx<0?-x/vx:9,vy<0?-y/vy:9);flung.push({t,x,y,vx:vx/v*Math.max(v,900),vy:vy/v*Math.max(v,900),at:now});lose([t],x+vx*k,y+vy*k);chirp(t,[2,4,7]);return}
    sink(t,t.by>sky+(play-sky)*.5)}
  // ---- notes: every one can be picked up
  const tail=(t,a,j=0)=>xOf(a.s,t,j)+Math.max(30,a.len*pace(t)),lies=f=>f.y>sky-12;
  // wherever you put it, that's when it sings. j: in which of its repeats. keep: the repeat to stay in
  const place=(t,x,keep)=>{const v=V(t),A=Math.round(cl((x-M)/pace(t),0,v-.05)*50)/50;let q=mod(A-(t.o||0),v);if(keep!==undefined&&many(t)){q=mod(q-keep*t.n+v/2-t.n/2,v)-v/2+t.n/2;const s=cl(q,0,t.n-.05);if(s>=t.p)t.p=Math.min(t.n,2*Math.ceil((s+1)/2));return{s:Math.round(s*50)/50,j:keep}}
    const j=Math.min(copies(t)-1,Math.floor(q/t.n)),s=Math.round((q-j*t.n)*50)/50;if(s>=t.p)t.p=Math.min(t.n,2*Math.ceil((s+1)/2));return{s,j}};
  // the picked buddy's dot under a fingertip, even a fat one a bit to the side; the chosen dot wins a close call, then the newest tune
  const FAT=26,WIDE=44,STILL=16,nearest=(f,r)=>{let b=null,d=r;for(const t of tunes)if(!t.low&&t.who===own)for(const a of t.notes)for(let j=copies(t)-1;j>=0;j--){if(j&&many(t)&&!(sel&&sel.a===a&&sel.j===j))continue;const k=Math.hypot(xOf(a.s,t,j)-f.x0,yOf(a.l)-f.y0);if(k>=r)continue;const e=k-(sel&&sel.a===a&&sel.j===j?10:t===cur?5:0);if(e<d){d=e;b={t,a,j}}}return b};
  const picked=()=>sel&&tunes.includes(sel.t)&&!sel.t.low;
  const ping=({t,a})=>{say(t.who,a.l,.9,0,Math.max(.25,a.len*dur()*.92));sing(t.who,a.l);a.e=1};
  const hang=(f,b)=>{sel={...b,late:now};cur=b.t;f.e={...b,dx:xOf(b.a.s,b.t,b.j)-f.x0,dy:yOf(b.a.l)-f.y0,move:1};ping(b)};
  // true if the finger has hold of a dot or its bracket
  function take(f){if(picked()){const{t,a,j}=sel,x=tail(t,a,j),y=yOf(a.l);if(Math.hypot(x-f.x,y-f.y)<24&&Math.hypot(xOf(a.s,t,j)-f.x,y-f.y)>Math.hypot(x-f.x,y-f.y)){f.e={t,a,j};sel.late=now;return true}}
    const b=nearest(f,FAT);if(!b){sel=null;return false}hang(f,b);return true}
  // a finger in open sky sings at once, but what it is only shows when it moves (a flight) or lifts (one note)
  function press(f){f.w={p:pos,l:lev(f.y),t:now};say(own,f.w.l,.95,0,dur()*2.2);sing(own,f.w.l);splash(f.x,f.w.l,1)}
  // it stayed put. Close to one of this buddy's dots it was a near miss, so choose that dot; otherwise lay one note in, right where it is
  function lay(f){const w=f.w,b=nearest(f,WIDE);f.w=null;if(L)finish();if(b){sel={...b,late:now};cur=b.t;ping(b);return}
    next1();let t=cur;if(!t){room();if(!tunes.length)loop=16;t={who:own,n:loop,p:loop,o:0,at:-9,notes:[],pts:[],bx:f.x0,by:sky};tunes.push(t);cur=t}
    const w1=place(t,f.x0);
    const a={s:w1.s,l:w.l,len:cl(Math.round((now-w.t)/dur()*10)/10,1,4),e:1};t.notes.push(a);trace(t);sel={t,a,j:w1.j,late:now}}
  function pull(f){const{t,a,move,dx,dy}=f.e;if(!move){const len=cl(Math.round((f.x-xOf(a.s,t,f.e.j))/pace(t)*10)/10,.4,Math.min(8,t.n));sel.late=now;if(len!==a.len){knows=true;a.len=len;trace(t)}return}
    if(sel)sel.late=now;if(!f.e.go&&Math.hypot(f.x-f.x0,f.y-f.y0)<9)return;f.e.go=1;knows=true;f.e.out=lies(f);if(f.e.out)return;const l=lev(f.y+dy);let s=a.s;if(Math.abs(f.x-f.x0)>12||f.e.side){f.e.side=1;const q=place(t,f.x+dx,f.e.j||0);s=q.s;f.e.j=q.j;if(sel&&sel.a===a)sel.j=q.j}
    if(l!==a.l||s!==a.s){const heard=l!==a.l;a.l=l;a.s=s;trace(t);if(heard)ping(f.e)}}
  function drop1({t,a,j}){t.notes=t.notes.filter(b=>b!==a);sel=null;const x=xOf(a.s,t,j);for(let i=0;i<3;i++)sea.push({x,y:sky+26,t:now+i*.1,c:NOTE[a.l],a:1});if(t.notes.length)trace(t);else{tunes=tunes.filter(q=>q!==t);cur=null;relay()}}
  return{
    // let go of everything, keeping what was flown: for the pause menu, or when the page is left
    rest(){if(L){L.f=null;L.off=0;finish()}for(const t of tunes)t.f=t.b=null;sel=null},
    world,heads:()=>tunes.map(live),any:()=>!!L||tunes.some(t=>!t.low),held:()=>{const t=tunes.find(t=>t.b);return t?{bin:onBin(t.b)}:null},floats:()=>tunes.map(t=>[t.bx,t.by,!!t.low]),embers:()=>embers.map(e=>[e.x,e.y]),singer(r){if(L&&r!==own){L.f=null;finish()}own=r;if(sel&&sel.t.who!==r)sel=null;next2()},peek:()=>tunes.map(t=>({n:t.n,notes:t.notes.map(a=>[a.s,a.l,a.len])})),where:(i,j,k=0)=>{const t=tunes[i],a=t.notes[j];return[xOf(a.s,t,k),yOf(a.l),tail(t,a,k)]},clear(){L=null;lose(tunes.slice(),W-60,play-30);cur=sel=null},
    // many tunes at once each sing a little softer
    at(){const o=[],v=.9/Math.sqrt(Math.max(1,tunes.filter(t=>!t.low).length*.6));for(const t of tunes){if(t.f||t.low)continue;const s=mod(next-(t.o||0),t.n);for(const a of t.notes)if(a.s>=s&&a.s<s+1)o.push({who:t.who,l:a.l,v,off:a.s-s,len:Math.min(a.len,8),t,a})}return o},
    hit(a,v){a.t.e=v;if(a.a)a.a.e=v;splash(live(a.t).x,a.l,v)},
    down(f){if(!hold(f)&&!take(f))press(f)},
    fly(f){const w=f.w;f.w=null;if(L&&L.f)return;if(!run){setRun(true);w.p=0}if(!L)L={notes:[],pts:[],e:0};L.f=f;L.x=f.x;L.y=L.to=f.y;L.up=L.off=0;half=Math.floor(pos*2);L.down=w.t;L.pts.push({p:w.p,l:cl((sky-34-f.y0)/(sky-48-top())*7,-.3,7.3)});note(w.l,w.p);f.l0=L.notes.length},
    move(f){if(f.done)return;if(f.b){f.v.push([performance.now(),f.x,f.y]);if(f.v.length>30)f.v.shift();return}if(f.e){pull(f);return}if(f.w){if(Math.hypot(f.x-f.x0,f.y-f.y0)>STILL)this.fly(f);return}if(f.t0){if(f.far>8)f.t0.f=f;return}if(L&&L.f===f){L.x=f.x;L.to=f.y}},
    up(f){if(f.done)return;if(f.w){lay(f);return}if(f.b){letGo(f);return}if(f.e){if(f.e.out)drop1(f.e);else if(!f.e.move)ping(f.e);return}const t=f.t0;if(t){t.f=null;if(f.y>sky-6)sink(t,true);else{t.pop=now;t.e=1}return}
      // a flight is done the moment you let go; quick strokes within a breath of each other join up
      if(L&&L.f===f){
        // a quick tap that slid a little is still a tap
        if(now-L.down<.3&&Math.hypot(f.x-f.x0,f.y-f.y0)<30&&f.far<40&&f.l0===1){f.w={l:L.notes[0].l,t:L.down};L=null;lay(f);return}
        end(pos);L.f=null;L.off=pos;L.up=now;if(now-L.down>.35)finish()}},
    data(d){if(d){L=null;sel=cur=null;tunes=(Array.isArray(d)?d:[]).slice(0,MAX).map(t=>({who:t.who|0,n:cl(Math.round(t.n||16),2,LONG),low:!!t.low,o:t.o|0,p:cl(t.p||t.n||16,2,LONG),v:t.v?1:0,at:-9,notes:(t.notes||[]).filter(a=>a&&isFinite(a.s)&&isFinite(a.l)).map(a=>({s:+a.s,l:cl(a.l|0,0,7),len:cl(+a.len||1,.4,8)}))})).filter(t=>t.notes.length&&t.who>=0&&t.who<8);if(tunes.some(t=>t.v)){tunes.forEach(t=>t.v&&snug(t));const b=tunes.reduce((a,t)=>t.p>a.p?t:a).o;tunes.forEach(t=>t.o=mod(t.o-b,loop||t.p));loop=0;relay()}else if(!loop||tunes.some(t=>loop%t.n))relay();tunes.forEach(t=>trace(t));next1()}else return tunes.map(t=>({who:t.who,n:t.n,o:t.o,p:t.p,v:t.v,low:t.low,notes:t.notes.map(a=>({s:a.s,l:a.l,len:a.len}))}))},
    loop(v){if(v!==undefined)loop=cl(v|0,0,LONG);return loop},carry,time,
    knows(v){if(v!==undefined)knows=!!v;return knows},picked:()=>sel?[tunes.indexOf(sel.t),sel.t.notes.indexOf(sel.a)]:null,
    draw(dt){if(sel&&now-sel.late>6&&!Object.values(F).some(f=>f.e))sel=null;
      if(L){L.y=mix(L.y,L.to,1-Math.exp(-dt*30));const fy=(sky-34-L.y)/(sky-48-top())*7;if(L.f){L.pts.push({p:pos,l:cl(fy,-.3,7.3)});const h=Math.floor(pos*2);if(h!==half){half=h;const l=lev(L.y);if(!L.cur||l!==L.cur.l||h/2-L.cur.s>=4)note(l)}}
        // a short breath between taps is still the same tune
        else if((now-L.up)/dur()>2.2)finish();if(L&&L.f&&pos-Math.floor(L.notes[0].s)>=LONG-1.5){L.f.done=1;L.f=null;L.off=pos;finish()}   // as long as a tune gets: it lands by itself, whole, with its beginning
      }
      g.drawImage(bg,0,0,W,H);const[sx,sy]=sunAt;const half2=c=>{c.save();c.beginPath();c.rect(0,0,W,sky);c.clip();disc(c,sx,sy,30+2*pulse,'#ffd9c4');c.restore()};shine(.75,half2);pool(lg,sx,sy,90,HOT,.5);
      for(let i=0;i<9;i++){const u=i/8,y=sky+6+u*u*(play-sky-10),w=30+70*u,x=((i*97+now*(4+9*u))%(W+w*2))-w;g.fillStyle=`rgba(150,214,206,${.10+.10*u})`;g.fillRect(x,y,w,1.2)}
      wake1();
      // every note lands on the sea as a ring, high ones far out, low ones close
      sea=sea.filter(r=>now-r.t<1.5);for(const r of sea){const u=(now-r.t)/1.5,e=(1-u)*r.a,z=mix(.5,1.3,(r.y-sky)/(play-sky));for(let j=0;j<2;j++){const q=(u*1.5-j*.18)*46*z;if(q>0)shine(.6*e,c=>ring(c,r.x,r.y,q,q*.2,rgb(mixc(r.c,WHITE,.3),.95*e),1.7))}
        g.fillStyle=grad(g,0,sky,0,r.y+10,[[0,rgb(r.c,0)],[1,rgb(r.c,.35*e)]]);g.fillRect(r.x-5*z,sky,10*z,r.y+10-sky)}
      for(const k in F){const e=F[k].e;if(!e||!e.move||e.out)continue;   // no chart: only the height under your finger lights up
        const y=yOf(e.a.l),x=xOf(e.a.s,e.t,e.j);shine(.3,c=>{c.fillStyle=grad(c,x-150,0,x+150,0,[[0,rgb(NOTE[e.a.l],0)],[.5,rgb(NOTE[e.a.l],.8)],[1,rgb(NOTE[e.a.l],0)]]);c.fillRect(x-150,y-.7,300,1.4)})}
      if(L&&L.f)for(let l=0;l<8;l++){const on=L.cur&&L.cur.l===l;g.fillStyle=rgb(on?mixc(NOTE[l],WHITE,.3):[170,220,214],on?.75:.15);g.fillRect(0,yOf(l)-.5,W,on?1.6:1)}
      // until a kid has moved a dot once, one of them shows it can be: a ring closes on it and it bobs up and down
      let show=null,su=0;if(!knows&&!L&&!sel&&!Object.keys(F).length){const ts=tunes.filter(t=>!t.low&&t.who===own&&t.notes.length&&now-t.at>1.5),t=ts.includes(cur)?cur:ts[ts.length-1];su=(now%4.5)/1.9;if(t&&su<1)show=t.notes[t.notes.length>>1]}
      const up=tunes.find(t=>t.b);for(const t of [...tunes.filter(t=>t.who!==own),...tunes.filter(t=>t.who===own)]){t.q=mix(t.q??1,t.low?0:1,1-Math.exp(-dt*7));if(!t.pts.length||t.q<.02)continue;const p=ph(t),n=t.n,u=smooth(0,.55,now-t.at),C=BUDDY[t.who],mine=up?t===up:t.who===own;t.m=mix(t.m??(mine?1:0),mine?1:0,1-Math.exp(-dt*8));const al=mix(.26,.95,t.m)*t.q;   // the picked buddy's stand out, the rest are far off in the haze
        t.e=(t.e||0)*Math.exp(-dt*3);
        const N=copies(t),J=N>1?Math.floor(mod(pos-(t.o||0),loop)/n):0,all=[...Array(N)].map((_,j)=>t.pts.map(a=>({x:j||a.x==null||u>=1?xOf(a.p,t,j):mix(a.x,xOf(a.p,t),u),y:j||a.y==null||u>=1?yOf(a.l):mix(a.y,yOf(a.l),u)}))),pts=all[0],lit=j=>(j===J?1:N>3&&j?.26:.5)*(j?u:1);   // the repeat that's singing is bright, the others wait
        // the path it flew stays in the sky
        const path=c=>all.forEach((pts,j)=>{c.lineWidth=3.2;c.strokeStyle=rgb(mixc(C,WHITE,.3),al*lit(j)*(c===g?.8:.5));c.beginPath();pts.forEach((a,i)=>{const b=pts[i-1];b&&Math.abs(a.x-b.x)<W*.4?c.lineTo(a.x,a.y):c.moveTo(a.x,a.y)});c.stroke()});shine(.3,path);
        const r0=(V(t)>24?6.4:8.6)*mix(.5,1,t.m);for(const a of t.notes){a.e=(a.e||0)*Math.exp(-dt*4);for(let j=0;j<N;j++){const here=sel&&sel.a===a&&(sel.j||0)===j,out=here&&Object.values(F).find(f=>f.e&&f.e.a===a&&f.e.out),e=j===J?a.e:0,ghost=j&&N>3&&!here,x=out?out.x:xOf(a.s,t,j),skip=ghost&&e<.06,bob=a===show&&!j?-20*Math.sin(TAU*smooth(.3,.92,su)):0,y=(out?out.y:yOf(a.l))+bob,c=mixc(NOTE[a.l],WHITE,.15+.6*e),k=mix(.34+.4*e,1,t.m)*t.q*(ghost?Math.min(1,e*1.6):lit(j));
          if(skip)continue;
          // its tail is how long it lasts
          if(!out&&!ghost&&t.m>.3&&a.len>.3){const w=Math.min(a.len*pace(t),W-x);shine(.25*k,q=>{q.strokeStyle=rgb(c,.7*k);q.lineWidth=5.5*t.m;q.lineCap='round';q.beginPath();q.moveTo(x,y);q.lineTo(x+w-3,y);q.stroke();q.lineCap='butt'})}
          disc(g,x,y,(out?6:r0)+4*e,rgb(c,k));pool(lg,x,y,20+10*e,NOTE[a.l],(.22+.6*e)*k);
          if(a===show&&!j){const v=smooth(0,.2,su)*(1-smooth(.9,1,su)),r=mix(34,17,smooth(0,.3,su));shine(.5,q=>{ring(q,x,y,r,r,rgb(WHITE,.95*v),2.2);q.strokeStyle=rgb(WHITE,.9*v);q.lineWidth=2.4;q.beginPath();for(const d of[-1,1]){q.moveTo(x-6,y+d*(r+7));q.lineTo(x,y+d*(r+13));q.lineTo(x+6,y+d*(r+7))}q.stroke()})}
          if(here&&!out){const X=tail(t,a,j),got=Object.values(F).some(f=>f.e&&f.e.a===a&&f.e.move);a.g=mix(a.g||0,got?1:0,1-Math.exp(-dt*18));shine(.4,q=>{ring(q,x,y,r0+7+22*a.g,r0+7+22*a.g,rgb(WHITE,.95),2+a.g);q.strokeStyle=rgb(WHITE,.9);q.lineWidth=2.4;q.beginPath();q.moveTo(X-4,y-11);q.lineTo(X+3,y-11);q.lineTo(X+3,y+11);q.lineTo(X-4,y+11);q.stroke()})}}}
        if(t.pop&&now-t.pop<.7){const k=(now-t.pop)/.7;pts.forEach((a,i)=>{if(i%6===0)shine(.4*(1-k),c=>ring(c,a.x,a.y,3+k*22,3+k*22,rgb(C,.8*(1-k)),1.4))})}
        const h=live(t),m=1-smooth(.0,.55,now-t.at);if(m>0&&!t.f&&pts.length){const x0=t.x0??(t.x0=L0.x),y0=t.y0??(t.y0=L0.y);h.x=mix(h.x,x0,m);h.y=mix(h.y,y0,m)}   // it glides from your finger onto its path
        const sink=t.f&&h.y>sky-6;head(h.x,h.y,sink?mixc(C,HOT,.7):C,h.on*mix(.45,1,t.m)*t.q,(sink?6:8)*mix(.7,1,t.m)+3*t.e,k=>t.f?{x:h.x,y:h.y-k*6}:{x:h.x-k*7,y:mix(yAt(t,p-k*7/pace(t)),h.y,m)});
        if(t.f)shine(.4,c=>{ring(c,h.x,h.y,24,24,rgb(WHITE,.9),2);if(!sink){c.strokeStyle=rgb(WHITE,.4);c.lineWidth=1.4;c.setLineDash([3,6]);c.beginPath();c.moveTo(h.x,h.y+26);c.lineTo(h.x,sky+20);c.stroke();c.setLineDash([])}})}
      for(const k in F){const f=F[k],w=f.w;if(!w)continue;const y=yOf(w.l),c=mixc(NOTE[w.l],WHITE,.35),ln=cl((now-w.t)/dur(),1,4);disc(g,f.x0,y,9,rgb(c));pool(lg,f.x0,y,34,NOTE[w.l],.7);shine(.4,q=>{ring(q,f.x0,y,30,30,rgb(WHITE,.8),2);q.strokeStyle=rgb(c,.8);q.lineWidth=5.5;q.lineCap='round';q.beginPath();q.moveTo(f.x0,y);q.lineTo(f.x0+ln*pace(),y);q.stroke();q.lineCap='butt'})}
      if(L){const n=L.pts,q=[];for(let i=n.length-1;i>=0;i-=1){const x=L.x-(pos-n[i].p)*pace()*1.6;if(x<-20)break;q.push([x,yOf(n[i].l)])}const C=BUDDY[own];
        if(q.length>2)shine(.6,c=>{c.lineWidth=3;c.strokeStyle=grad(c,Math.max(0,L.x-260),0,L.x,0,[[0,rgb(C,0)],[1,rgb(mixc(C,WHITE,.35),.95)]]);c.beginPath();q.forEach((a,i)=>i&&Math.abs(a[0]-q[i-1][0])<14?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke()});
        for(const m of L.notes){const x=L.x-(pos-m.s)*pace()*1.6;if(x>-10)disc(g,x,yOf(m.l),7.5,rgb(mixc(NOTE[m.l],WHITE,.2),.95))}L.e*=Math.exp(-dt*3);const left=LONG-1.5-(pos-Math.floor(L.notes[0].s));if(L.f&&left<16)shine(.4,c=>{c.strokeStyle=rgb(mixc(C,WHITE,.4),.95);c.lineWidth=3;c.beginPath();c.arc(L.x,L.y,30,-Math.PI/2,-Math.PI/2+TAU*Math.max(0,left/16));c.stroke()});   // the last eight beats: a ring runs out, like an ember's
        if(L.f)head(L.x,L.y,C,1,11+5*L.e,k=>({x:L.x-k*7,y:q.length?q[Math.min(q.length-1,k*2)][1]:L.y}))}
      for(const o of flung){const u=now-o.at,x=o.x+o.vx*u,y=o.y+o.vy*u;head(x,y,BUDDY[o.t.who],1,10,k=>({x:x-o.vx*k*.012,y:y-o.vy*k*.012}))}flung=flung.filter(o=>now-o.at<.9);
      for(const t of tunes)if(!t.b)buoy(t,dt)},
    // the one in your fingers and the embers sit on top of everything
    over(dt){for(const t of tunes)if(t.b)buoy(t,dt);
      embers=embers.filter(e=>now-e.t<9);for(const e of embers){const u=(now-e.t)/9,C=BUDDY[e.a[0].who],r=14+1.5*Math.sin(now*5);disc(g,e.x,e.y,6,rgb(mixc(C,WHITE,.5),.95));pool(lg,e.x,e.y,34,C,.6*(1-u*.5));
        shine(.5,c=>{c.strokeStyle=rgb(mixc(C,WHITE,.4),.95);c.lineWidth=2.6;c.beginPath();c.arc(e.x,e.y,r,-Math.PI/2,-Math.PI/2+TAU*(1-u));c.stroke()})}}};   // its ring is the time left to catch it
  // ---- showing the time
  // where the loop is now. first: the tune being flown will set the loop, so it's still growing
  function time(){if(L&&(!tunes.length||(L.f&&pos-L.notes[0].s>loop))){const p=pos-Math.floor(L.notes[0].s);return{n:2*Math.floor(p/2)+2,p:Math.max(0,p),first:true}}return tunes.length&&loop?{n:loop,p:mod(pos,loop)}:null}
  // the sea itself never moves: only what the light touches shows
  // no jump at the end: it fades as it slides off one side while the next one is already rising at the other
  function passes(q){if(q.first)return[{x:L.x,a:1}];const{n,p}=q,k=Math.min(3.2,n/3),o=[];for(const v of[p-n,p,p+n]){const a=smooth(-k,k*.8,v)*(1-smooth(n-k*.8,n+k,v));if(a>.004)o.push({x:M+v/n*(W-2*M),a})}return o}
  // when a new tune changes the loop, the old light melts where it is and the new one comes up in its own place
  function lights(){const q=time(),k=q?[q.first?1:0,q.n*(q.first?0:1)].join():'';const hop=q&&!q.first&&Math.min(mod(q.p-lastP,q.n),mod(lastP-q.p,q.n))>1.5;
    if(k!==key||hop){if(lights.now)for(const o of lights.now)if(o.a>.05)ghosts.push({...o,t:now});since=now;key=k;was=-1}lastP=q?q.p:0;const up=smooth(0,.9,now-since),now1=q?passes(q).map(o=>({x:o.x,a:o.a*up})):[];lights.now=now1;
    ghosts=ghosts.filter(o=>now-o.t<.9);return[now1.concat(ghosts.map(o=>({x:o.x,a:o.a*(1-smooth(0,.9,now-o.t))}))),q]}
  // near the low sun the light is warm, further off it is the sky's own pale teal
  function tone(x){return mixc(PALE,[255,196,164],.85*Math.exp(-(((x-sunAt[0])/70)**2)))}
  // the horizon gathers light round the start of the loop, slowly in and slowly out
  function brim(q){if(!q||q.first)return;const d=Math.min(q.p,q.n-q.p),e=Math.exp(-d*d/3.2);if(e<.02)return;shine(.5*e,c=>{c.fillStyle=grad(c,0,0,W*.8,0,[[0,rgb(PALE,.85*e)],[1,rgb(PALE,0)]]);c.fillRect(0,sky-1,W*.8,2)})}
  // one small light skims the water, as if something too far off to see were pulling it, and thin straight lines trail behind it and sink
  function wake1(){const[P,q]=lights(),y0=mix(sky,play,.5),hit=q?Math.exp(-mod(q.p,2)*1.4):0;for(const o of P){const c=tone(o.x);pool(lg,o.x,y0,34+10*hit,c,(.5+.3*hit)*o.a);
      for(const[dy,len,v,off]of[[-13,70,.32,20],[-6,118,.6,8],[0,168,.95,0],[8,128,.55,10],[19,86,.32,26],[33,60,.2,44]]){const x=o.x-off;shine(.2*v,k=>{k.fillStyle=grad(k,x-len,0,x,0,[[0,rgb(c,0)],[.75,rgb(c,.55*v*o.a)],[1,rgb(c,v*o.a)]]);k.beginPath();k.moveTo(x-len,y0+dy);k.lineTo(x-8,y0+dy-1.1);k.quadraticCurveTo(x,y0+dy-1,x+3,y0+dy);k.quadraticCurveTo(x,y0+dy+1,x-8,y0+dy+1.1);k.fill()})}
      shine(.7,k=>{k.fillStyle=rgb(mixc(c,WHITE,.6),o.a);k.beginPath();k.ellipse(o.x,y0,7+5*hit,1.8+hit,0,0,TAU);k.fill()})}
    if(q){const b=Math.floor(q.p/2);if(b!==was){was=b;const x=q.first?L.x:M+mod(b*2,q.n)/q.n*(W-2*M);rings.push({x,t:now})}}rings=rings.filter(r=>now-r.t<1.3);for(const r of rings){const u=(now-r.t)/1.3,rx=mix(6,24,1-(1-u)**2);shine(.2*(1-u),k=>ring(k,r.x,y0,rx,rx*.2,rgb(tone(r.x),.55*(1-u)),1.3))}
    brim(q)}
  function buoy(t,dt){const f=t.b,C=BUDDY[t.who],[X,Y]=spot2(t),k=1-Math.exp(-dt*(f?40:7));if(t.bx==null){t.bx=X;t.by=Y}t.bx=mix(t.bx,f?f.x+t.dx:X,k);t.by=mix(t.by,f?f.y+t.dy-10:Y,k);
    const x=t.bx,y=t.by+(f?0:Math.sin(now*1.7+x*.05)*(t.low?1:2.2)),e=t.e||0;
    if(f){const[dx,dy]=spot2(t,true),b=onBin(f);if(!b&&y<dy-14)shine(.35,c=>{c.strokeStyle=rgb(mixc(C,WHITE,.3),.8);c.lineWidth=1.6;ring(c,dx,dy,11,11,rgb(mixc(C,WHITE,.3),.8),1.6);c.setLineDash([3,6]);c.beginPath();c.moveTo(x,y+20);c.lineTo(dx,dy-13);c.stroke();c.setLineDash([])});
      pool(lg,x,y,60,C,.8);disc(g,x,y,b?8:13,rgb(mixc(C,WHITE,.35)));shine(.5,c=>ring(c,x,y,20,20,rgb(WHITE,.95),2));return}
    if(t.low){pool(lg,x,y,24,C,.3);disc(g,x,y,7,rgb(C,.35));shine(.25,c=>ring(c,x,y,8,8,rgb(C,.75),1.8));const u=(now*.35+x*.13)%1;disc(g,x+3*Math.sin(u*9),y-8-u*22,1.6,rgb(mixc(C,WHITE,.5),.6*(1-u)));return}
    // afloat: a lamp in its buddy's colour, a streak of its light on the water, swelling when its tune sings
    g.fillStyle=grad(g,0,y,0,y+34,[[0,rgb(C,.5)],[1,rgb(C,0)]]);g.fillRect(x-5,y,10,34);pool(lg,x,y,34+14*e,C,.45+.4*e);shine(.3+.4*e,c=>disc(c,x,y,12+3*e,rgb(mixc(C,WHITE,.15+.5*e))));shine(.2,c=>ring(c,x,y+8,19+4*e,4,rgb(mixc(C,WHITE,.4),.7),1.4))}
  function head(x,y,C,a,r,back){for(let k=7;k>0;k--){const b=back(k);if(Math.abs(b.y-y)>160||b.x<0)continue;g.globalAlpha=a*(1-k/8)*.7;disc(g,b.x,b.y,r*(1-k/9),rgb(mixc(C,WHITE,.2)))}g.globalAlpha=1;pool(lg,x,y,r*4.5,C,.8*a);shine(.9*a,c=>disc(c,x,y,r,rgb(WHITE,a)))}})();
// ---- one clock, one bar of buttons and one row of buddies, under the sky
const T=Comet;let run=false,bpm=110,who=0;
let lost=0,still=0;   // still: when the picture was frozen for the pause menu; lost: how long it has stood still in all
const LOOP=16,secs=()=>performance.now()/1000-lost,dur=()=>30/bpm*(run?1:2);   // one step is an eighth note; stopped, the tune hums at half speed
let next=0,nextAt=secs()+.2,now=secs(),pos=0;const queue=[];
const retime=()=>{nextAt=now+(next-pos)*dur()};
const setRun=v=>{if(run===v)return;run=v;if(v){pos=0;next=0;queue.length=0;nextAt=now+.03}else retime()};
const phase=()=>((pos%LOOP)+LOOP)%LOOP;
function clock(){now=secs();if(now-nextAt>.5)nextAt=now+.02;
  while(nextAt<now+.09){const s=((next%LOOP)+LOOP)%LOOP,d=dur(),at=nextAt,vol=run?1:.2;
    if(T.any())for(const n of T.at(s)){say(n.who,n.l,(n.v||1)*vol,at-now+(n.off||0)*d,(n.len||1)*d*.92);queue.push({t:at+(n.off||0)*d,n,v:run?1:.4})}
    else if(s%8<2){thump(.5,at-now);queue.push({t:at,beat:1})}
    next++;nextAt+=d}
  pos=next-(nextAt-now)/dur();
  for(let i=queue.length-1;i>=0;i--)if(queue[i].t<=now){const q=queue.splice(i,1)[0];if(q.beat)pulse=1;else{sing(q.n.who,q.n.l);T.hit(q.n,q.v)}}}
let pulse=0;
// ---- buddies
const B=BUDDY.map((_,r)=>({r,mood:'calm',q:[],f:0,n:r*3,last:-9,turn:-9,hop:0,hv:0,lit:0}));
function sing(r,l){const b=B[r],gap=60/bpm*(bpm<=75?1:bpm<=150?2:4);b.lit=1;b.last=now;b.hv=-90;if(now-b.turn<gap)return;const m=l>5?'wow':l%2?'squeeze':'cheer';b.turn=now;b.q=FACES.hit[b.mood+'>'+m].slice();b.mood=m;b.n=0}
let frame=-1;
function acting(dt){for(const b of B){b.hv+=(-b.hop*420-b.hv*16)*dt;b.hop+=b.hv*dt;b.lit*=Math.exp(-dt*3)}const k=Math.floor(now*12);if(k===frame)return;frame=k;
  for(const b of B){if(b.mood!=='calm'&&now-b.last>1.2&&!b.q.length){b.q=FACES.hit[b.mood+'>calm'].slice();b.mood='calm'}if(b.q.length)b.f=b.q.shift();else{const h=FACES.hold[b.mood];b.f=b.mood==='calm'||b.mood==='wow'?h[b.n++%h.length]:h[0]}}}
const seat=r=>{const w=Math.min(W,620)/8;return W/2+(r-3.5)*w};
function drawBuddies(){const y=H-98;for(const b of B){const x=seat(b.r),on=b.r===who,a=on?1:mix(.86,1,b.lit),C=BUDDY[b.r];
    // the beam it stands in: bright for whoever sings next
    const beam=c=>{c.fillStyle=grad(c,0,y,0,H-74,[[0,rgb(C,0)],[1,rgb(C,(on?.85:.34)+.3*b.lit)]]);c.beginPath();c.moveTo(x-15,y);c.lineTo(x+15,y);c.lineTo(x+7,H-74);c.lineTo(x-7,H-74);c.fill()};shine(on?.5:.15,beam);
    g.globalAlpha=a;const s=66,h=y-37+b.hop+(on?-3:0);g.imageSmoothingEnabled=false;g.drawImage(holo(b.r,b.f),x-s/2,h,s,s);g.imageSmoothingEnabled=true;g.globalAlpha=1;
    pool(lg,x,y,34,C,(on?.3:.07)+.35*b.lit)}}
// ---- the bar from Beats
const ticks=25,trackL=()=>W/2-72,trackR=()=>W/2+72;
function drawBar(){const y0=H-74,c=rgb(HOT);g.fillStyle='#07060b';g.fillRect(0,y0,W,74);shine(.5,q=>{q.fillStyle=c;q.fillRect(0,y0,W,1.5)});
  const px=Math.max(28,W/2-280);shine(.35,q=>{q.fillStyle=c;if(run){q.beginPath();q.roundRect?q.roundRect(px,y0+21,33,33,4):q.rect(px,y0+21,33,33);q.fill()}else{q.beginPath();q.moveTo(px,y0+19);q.lineTo(px+34,y0+37);q.lineTo(px,y0+56);q.fill()}});
  shine(.3,q=>{q.fillStyle=c;q.font='900 34px Spartan,system-ui,sans-serif';q.textAlign='center';q.fillText(bpm,W/2,y0+39)});
  const at=(bpm-50)/120;for(let i=0;i<ticks;i++){const x=mix(trackL(),trackR(),i/(ticks-1));g.fillStyle=rgb(HOT,i/(ticks-1)<=at?.95:.35);g.fillRect(x-.75,y0+52,1.5,10)}
  const kx=mix(trackL(),trackR(),at);shine(.4,q=>{q.fillStyle=c;q.beginPath();q.rect(kx-7,y0+48,14,17);q.fill()});
  const bx=Math.min(W-61,W/2+247);const hd=T.held(),up=hd?(hd.bin?12:6):0;   // it lifts its lid for a tune you're carrying
  shine(hd?.7:.25,q=>{q.fillStyle=c;q.fillRect(bx,y0+23-up,33,4);q.fillRect(bx+11,y0+18-up,11,3);q.beginPath();q.moveTo(bx+4,y0+30);q.lineTo(bx+29,y0+30);q.lineTo(bx+26,y0+57);q.lineTo(bx+7,y0+57);q.fill()})}
// ---- fingers
const pickBuddy=r=>{who=r},F={},spot=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)/b.width*W,(e.clientY-b.top)/b.height*H]};
const speed=x=>{const v=Math.round(mix(50,170,cl((x-trackL())/(trackR()-trackL())))/5)*5;if(v!==bpm){bpm=v;retime();save()}};
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(still)return;const[x,y]=spot(e),f=F[e.pointerId]={id:e.pointerId,x,y,x0:x,y0:y,t:now,far:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(y>H-74){if(x<Math.max(85,W/2-220)){setRun(!run);f.on='btn'}else if(x>Math.min(W-85,W/2+220)){T.clear();save();f.on='btn'}else{f.on='speed';speed(x)}}
  else if(y>play){f.on='buddy';let r=0;for(let i=0;i<8;i++)if(Math.abs(seat(i)-x)<Math.abs(seat(r)-x))r=i;pickBuddy(r);sing(r,2);say(r,2,.9,0,.6);T.singer(r);save()}
  else{f.on='take';T.down(f)}});
cv.addEventListener('pointermove',e=>{const f=F[e.pointerId];if(!f)return;const[x,y]=spot(e);f.far+=Math.hypot(x-f.x,y-f.y);f.x=x;f.y=y;if(f.on==='speed')speed(x);else if(f.on==='take')T.move(f)});
const lift=e=>{const f=F[e.pointerId];if(!f)return;if(e.type==='pointercancel')f.w=null;delete F[e.pointerId];if(f.on==='take')T.up(f);save()};
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);cv.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
// ---- keep it: the tunes stay on this device, under a key of their own. BEFORE: where tunes made before the shared loop were kept. They are read once,
// made snug and carried over; that copy is never written to, so it's still there if the page ever has to go back
const save=()=>{try{localStorage.setItem(KEEP,JSON.stringify({loop:T.loop(),bpm,who,comet:T.data(),knows:T.knows()}))}catch(e){}};
const recall=()=>{try{let d=JSON.parse(localStorage.getItem(KEEP)||'null');if(!d){d=BEFORE&&JSON.parse(localStorage.getItem(BEFORE)||'null');if(d)d={...d,loop:0,comet:T.carry(d.comet)}}if(!d)return;
  if(d.bpm>=50&&d.bpm<=170)bpm=d.bpm;if(d.who>=0&&d.who<8)who=d.who|0;if(d.comet){T.loop(d.loop||0);T.data(d.comet)}T.knows(d.knows)}catch(e){}};
// let go of everything, keep what was flown
const rest=()=>{T.rest();for(const k in F)delete F[k];save()};
const freeze=on=>{if(on&&!still){rest();still=performance.now();queue.length=0;paint()}else if(!on&&still){lost+=(performance.now()-still)/1000;still=0;last=now=secs();nextAt=now+.05;next=Math.ceil(pos)}};
let last=0,hold=false;const cost=[];
function paint(){const dt=Math.min(.05,now-last)||.016;last=now;pulse*=Math.exp(-dt*5);acting(dt);
  g.setTransform(S,0,0,S,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';lg.setTransform(.5,0,0,.5,0,0);lg.globalCompositeOperation='source-over';lg.globalAlpha=1;lg.fillStyle='#000';lg.fillRect(0,0,W,H);lg.globalCompositeOperation='lighter';
  T.draw(dt);drawBar();drawBuddies();T.over(dt);show(now)}
// an old iPad that can't keep up gets a slightly softer picture. If that buys no speed (a phone saving its battery runs at 30 whatever we draw), it goes back
const ease={at:0,n:[],was:0,from:0,done:false};
function easeUp(t){const d=t-ease.at;ease.at=t;if(ease.done||d>400)return;ease.n.push(d);if(ease.n.reduce((a,b)=>a+b,0)<2500)return;const m=ease.n.sort((a,b)=>a-b)[ease.n.length>>1];ease.n=[];
  const size=s=>{S=s;fit();T.world()};
  if(ease.was&&m>ease.was*.88){size(ease.from);ease.done=true;return}
  if(m>24&&S>1){ease.was=m;ease.from=S;size(S>1.5?1.5:1)}else ease.done=true}
const gone=()=>!cv.parentNode.clientWidth;   // the page is being taken away: nothing left to draw on
function tick(t){requestAnimationFrame(tick);if(document.hidden||still||gone())return;const a=performance.now();clock();if(!hold)paint();cost.push(performance.now()-a);if(cost.length>240)cost.shift();easeUp(t)}
let sizeT;addEventListener('resize',()=>{clearTimeout(sizeT);sizeT=setTimeout(()=>{if(gone())return;fit();T.world();if(still)paint()},120)});
addEventListener('pagehide',rest);document.addEventListener('visibilitychange',()=>{if(document.hidden)rest()});
async function begin(at){const f=document.fonts?document.fonts.load('900 30px Spartan').catch(()=>{}):0;const[a,b]=await Promise.all([pic(at+'cloud.jpg'),pic(at+'buddies.png')]);await f;CLOUD=pixels(a);SHEET=pixels(b);
  recall();fit();T.singer(who);T.world();last=now=secs();nextAt=now+.2;tick(0);for(let r=0;r<8;r++)load((who+r)%8).catch(()=>{})}
// ---- in the app: it plays from the moment it opens; the pause bars and menu are the app's shared ones
const KEEP='echo-pop-comet-2',BEFORE='echo-pop-comet';
Host.page({pause:freeze,clear(){T.clear();save()}});
// if the picture memory is taken away while playing (old iPads), start again without the old-TV layer
let leaving=false;addEventListener('pagehide',()=>{leaving=true},true);cv.addEventListener('webglcontextlost',()=>{if(leaving)return;try{sessionStorage.setItem('comet-flat','1')}catch(e){}rest();location.reload()});
begin('art/comet-').then(()=>setRun(true));
