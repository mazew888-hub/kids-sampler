'use strict';
{
const $=i=>document.getElementById(i),cv=$('c');
const COL=['#8B7FE8','#2FB6A8','#F07B4F','#E8679A','#5DA9E9','#8CC63F','#F2B233','#A56BD6'].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const INK=[[150,130,255],[60,220,200],[255,140,80],[255,110,170],[100,185,255],[155,225,70],[255,200,60],[190,120,255]];   // the buddies' colours as light
Host.tint(COL);Host.tint(INK);   // slot by slot, the kid's own buddies in their own colours
const PZ=parseFloat(getComputedStyle($('pz')).paddingTop)||0,SET={fog:1,push:1,trail:600,look:6,fire:1.35,drag:2,pace:2,handle:1,hint:1,n:Host.kids().length||8};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
function hue(c,dh,dv){const r=c[0]/255,g=c[1]/255,b=c[2]/255,M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let h=d?(M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4)/6:0;h=(h+dh)%1;const s=M?d/M:0,v=M*dv;
  return [5,3,1].map(n=>{const k=(n+h*6)%6;return Math.round(255*(v-v*s*Math.max(0,Math.min(k,4-k,1))))})}
const DUP=INK.map(c=>[0,1,2,3,4,5,6].map(k=>hue(c,.07*k,1-k/8))),ECH=INK.map(c=>[0,1,2,3,4,5,6,7].map(k=>hue(c,.06*k,1-k/10)));   // approved colour drift: hit, drawing
// ---------- layout. "Big pixels" are the pixel grid the page is drawn on ----------
const L={};let I,baseI,G,baseG,M,mT,mC,cols,mDirty=true;
function layout(){
  const h=innerHeight,w=Math.min(innerWidth,Math.round(h*.78)),phone=w<600,dpr=Math.min(devicePixelRatio||1,phone?3:2);
  const st=$('stage').style;st.width=w+'px';st.height=h+'px';st.left=Math.round((innerWidth-w)/2)+'px';st.top=0;
  L.w=w;L.h=h;L.dpr=dpr;L.cell=Math.max(1,Math.round((phone?1.5:2)*dpr));L.p=L.cell/dpr;L.W=Math.ceil(w/L.p);L.H=Math.ceil(h/L.p);
  cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  const u=L.H/563,n=SET.n;L.sz=Math.round(phone?40:44);const g=Math.floor((L.W-10-n*L.sz)/(n-1));L.fits=g>=5;L.gap=L.fits?Math.min(14,g):9;
  const tot=n*L.sz+(n-1)*L.gap;L.px=L.fits?Math.round((L.W-tot)/2):8;L.max=L.fits?0:tot+16-L.W;L.py=Math.round(457*u)-L.sz;
  L.x0=4;L.x1=L.W-5;L.y1=L.py-13;scroll=clamp(scroll,0,L.max);
  const N=L.W*L.H*4;I=new Uint8Array(N);baseI=new Uint8Array(N);L.gw=L.W>>1;L.gh=L.H>>1;G=new Uint8Array(L.gw*L.gh*4);baseG=new Uint8Array(L.gw*L.gh*4);
  L.mw=Math.ceil(L.W/4);L.mh=Math.ceil(L.H/4);M=new Uint8Array(L.mw*L.mh);mT=new Float32Array(L.mw*L.mh);mC=new Float32Array(L.mw*L.mh);
  cols=Array.from({length:L.W},()=>[]);barKey='';if(gl)sizeGL();
  for(const s of strokes){s.rawP=s.sm=null;build(s);bake(s)}mC.set(mT);mDirty=true}
// ---------- pixels. Lines are light: they only ever add. Buddies and buttons are solid (alpha 255) ----------
function dot(x,y,c,k=1){x|=0;y|=0;if(x<0||y<0||x>=L.W||y>=L.H)return;const i=(y*L.W+x)*4;for(let q=0;q<3;q++){const v=c[q]*k;if(v>I[i+q])I[i+q]=v}}
function put(x,y,r,g,b){if(x<0||y<0||x>=L.W||y>=L.H)return;const i=(y*L.W+x)*4;I[i]=r;I[i+1]=g;I[i+2]=b;I[i+3]=255}
function rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c[0],c[1],c[2])}
function lightOn(B,x,y,r,c,k){x/=2;y/=2;r/=2;const a=Math.max(0,Math.floor(x-r)),b=Math.min(L.gw-1,Math.ceil(x+r)),e=Math.max(0,Math.floor(y-r)),f=Math.min(L.gh-1,Math.ceil(y+r));
  for(let j=e;j<=f;j++)for(let i=a;i<=b;i++){if((i-x)*(i-x)+(j-y)*(j-y)>r*r+.3)continue;const o=(j*L.gw+i)*4;for(let q=0;q<3;q++){const v=Math.min(255,c[q]*k);if(v>B[o+q])B[o+q]=v}}}
function seg(x,y,X,Y,c){const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));if(n>14)return;for(let i=0;i<n;i++)dot(Math.round(x+(X-x)*i/n),Math.round(y+(Y-y)*i/n),c)}
function clearFog(x,y){const r=5,cx=x/4,cy=y/4;for(let j=Math.max(0,Math.floor(cy-r));j<=Math.min(L.mh-1,cy+r);j++)for(let i=Math.max(0,Math.floor(cx-r));i<=Math.min(L.mw-1,cx+r);i++){const v=1-Math.hypot(i-cx,j-cy)/r,o=j*L.mw+i;if(v>mT[o])mT[o]=v}mDirty=true}
// ---------- strokes ----------
const strokes=[],live=new Map();let pick=0;
const X_=v=>L.x0+v*(L.x1-L.x0),Y_=v=>v*L.y1;
function along(P,ax,ay,bx,by){const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)*2));for(let k=1;k<=n;k++)P.push(ax+(bx-ax)*k/n,ay+(by-ay)*k/n)}
function grow(s,i){const R=s.raw,q=j=>[X_(R[j][0]),Y_(R[j][1])];const [bx,by]=q(i);if(!i){s.pts=[bx,by];return}if(i===1)return;const [ax,ay]=q(i-1),mx=(ax+bx)/2,my=(ay+by)/2,sx=s.pts[s.pts.length-2],sy=s.pts[s.pts.length-1];   // round the corners between touches
  const len=Math.hypot(ax-sx,ay-sy)+Math.hypot(mx-ax,my-ay),n=Math.max(1,Math.ceil(len/3));let px=sx,py=sy;for(let k=1;k<=n;k++){const t=k/n,v=1-t,x=v*v*sx+2*v*t*ax+t*t*mx,y=v*v*sy+2*v*t*ay+t*t*my;along(s.pts,px,py,x,y);px=x;py=y}}
function tail(s){const P=s.pts,r=s.raw[s.raw.length-1];along(P,P[P.length-2],P[P.length-1],X_(r[0]),Y_(r[1]))}
function build(s){for(let i=0;i<s.raw.length;i++)grow(s,i);tail(s)}
// ---------- how a finished line looks. 0 = as before; 1 neon tube, 2 ribbon, 3 strands, 4 string lights ----------
function brush(x,y,r,c,k){const R=r+.6;for(let j=Math.ceil(y-R);j<=y+R;j++)for(let i=Math.ceil(x-R);i<=x+R;i++){const d=Math.hypot(i-x,j-y),a=r+.6-d;if(a>0)dot(i,j,c,k*Math.min(1,a))}}   // soft-edged, so slopes don't turn into stairs
function smooth(P){const m=P.length/2,o=new Array(P.length),X=[0],Y=[0];for(let i=0;i<m;i++){X.push(X[i]+P[i*2]);Y.push(Y[i]+P[i*2+1])}   // takes the wobble out of a hand-drawn line; the ends stay where they were put
  for(let i=0;i<m;i++){const w=Math.min(i,m-1-i,Math.round(11*L.W/260)+4),n=2*w+1;o[i*2]=(X[i+w+1]-X[i-w])/n;o[i*2+1]=(Y[i+w+1]-Y[i-w])/n}return o}
function paintLook(s,P,B,K){const m=P.length/2,c=INK[s.c],U=Math.max(1,L.W/260),V=Math.sqrt(U),look=SET.look,W=[255,255,255],hot=mix(c,W,.72),S2=INK[[3,4,6,0,7,1,2,4][s.c]],S3=INK[[4,5,3,6,1,6,7,3][s.c]],env=i=>Math.pow(Math.sin(Math.PI*(i+.5)/m),.55),end=i=>Math.min(1,.35+Math.min(i,m-1-i)/(16*U));
  const st=Math.max(1,Math.round(U))*(B===G?2:1);
  if(look===0){let lx=-9,ly=-9;for(let i=0;i<m;i++){const x=Math.round(P[i*2]),y=Math.round(P[i*2+1]);if(x===lx&&y===ly)continue;lx=x;ly=y;dot(x,y,c,K);dot(x+1,y,c,K);dot(x,y+1,c,K);dot(x+1,y+1,c,K);lightOn(B,x+1,y+1,2,c,.5*K)}return}
  if(look===1){for(let i=0;i<m;i+=st){const x=P[i*2],y=P[i*2+1],q=end(i);if(!(i%4)){lightOn(B,x,y,5*V*q,c,.16*K);lightOn(B,x,y,2.6*V*q,c,.5*K)}brush(x,y,2.1*U*q,c,K);brush(x,y,.8*U*q,hot,K)}return}
  if(look>4){const [N,sp,al0,core]=[[5,1,.62,2.05],[8,.95,.7,1.6],[12,1.05,.95,1.2]][look-5];   // neon tube with a faint ribbon rising off it: 5 mostly neon, 6 even, 7 mostly ribbon
    for(let k=N;k>0;k--){const q=k/N,col=q<.5?mix(c,S2,q*2):mix(S2,S3,q*2-1),al=al0*Math.pow(1-q,.6)+.13;for(let i=0;i<m;i+=st){const e=env(i);brush(P[i*2]+k*1.4*U*e*sp,P[i*2+1]-k*3.1*U*e*sp,.4*U,col,al*K)}}
    for(let i=0;i<m;i+=st){const x=P[i*2],y=P[i*2+1],q=end(i);if(!(i%4)){lightOn(B,x,y,4.5*V*q,c,.14*K);lightOn(B,x,y,2.5*V*q,c,.46*K)}brush(x,y,core*U*q,c,K);brush(x,y,core*.38*U*q,hot,K)}return}
  if(look===2){const N=10;for(let k=N;k>0;k--){const q=k/N,col=q<.5?mix(c,S2,q*2):mix(S2,S3,q*2-1),al=.78*Math.pow(1-q,.6)+.16;for(let i=0;i<m;i+=st){const e=env(i);brush(P[i*2]+k*1.3*U*e,P[i*2+1]-k*3*U*e,.4*U,col,al*K)}}
    for(let i=0;i<m;i+=st){const x=P[i*2],y=P[i*2+1],q=end(i);if(!(i%4)){lightOn(B,x+7*U*env(i),y-13*U*env(i),12*U*env(i)+1,S2,.09*K);lightOn(B,x,y,2.4*V,c,.45*K)}brush(x,y,1.4*U*q,c,K);brush(x,y,.5*U*q,hot,K)}return}
  if(look===3){const cs=[mix(c,W,.5),c,S2,mix(c,S3,.6),mix(S2,[20,30,60],.35)];for(let k=4;k>=0;k--)for(let i=0;i<m;i+=st){const A=Math.max(0,i-8),b=Math.min(m-1,i+8),dx=P[b*2]-P[A*2],dy=P[b*2+1]-P[A*2+1],l=Math.hypot(dx,dy)||1,o=Math.sin(i/(26*U)*(1+k*.13)+k*1.9)*(k?3.6+k*1.5:0)*U*env(i),x=P[i*2]-dy/l*o,y=P[i*2+1]+dx/l*o;brush(x,y,(k?k<2?.75:.5:1.1)*U,cs[k],(k<2?1:.85)*K);if(!(i%5))lightOn(B,x,y,2*V,cs[k],.28*K)}return}
  for(let i=0;i<m;i+=st){const x=P[i*2],y=P[i*2+1];brush(x,y,.7*U,c,.75*K);if(!(i%4))lightOn(B,x,y,2*V,c,.25*K)}
  for(const [x,y] of lamps(s,P)){lightOn(B,x,y,8*V,c,.2*K);lightOn(B,x,y,4.5*V,c,.6*K);brush(x,y,3.3*U,c,K);brush(x,y,1.7*U,hot,K)}}
function lamps(s,P){const o=[];for(const [k] of s.notes||[]){const X=X_((k+.5)/16);let b=-1,d=99;for(let i=0;i<P.length;i+=4){const e=Math.abs(P[i]-X);if(e<d){d=e;b=i}}if(b>=0&&d<14)o.push([P[b],P[b+1]])}return o}   // one lamp for each note the line will play
function bake(s){if(SET.look){s.rawP=s.rawP||s.pts;s.pts=smooth(s.rawP)}else if(s.rawP)s.pts=s.rawP;const P=s.pts,keep=I;I=baseI;paintLook(s,P,baseG,1);I=keep;let lx=-9,ly=-9;for(let i=0;i<P.length;i+=2){const x=Math.round(P[i]),y=Math.round(P[i+1]);if(x===lx&&y===ly)continue;lx=x;ly=y;clearFog(x,y);if(cols[x]&&!s.ring)cols[x].push([y,s.c])}}
function rebake(){baseI.fill(0);baseG.fill(0);cols.forEach(c=>c.length=0);for(const s of strokes)if(!live.has(s))bake(s)}
let flare=null,flareAt=2;   // now and then one small spot on one line catches the light, swells and sinks back. Only ever one at a time.
function glints(){if(!SET.look)return;if(!flare&&clock>flareAt){const o=strokes.filter(s=>!live.has(s)&&s.pts.length>120);if(o.length){const s=o[Math.floor(Math.random()*o.length)];flare={s,i:Math.floor(s.pts.length/2*(.12+.76*Math.random())),t:clock}}else flareAt=clock+1}
  if(!flare)return;const {s,i,t}=flare,a=clock-t,U=L.W/260;if(a>1.7||!strokes.includes(s)){flare=null;flareAt=clock+1.6+2.4*Math.random();return}
  const k=a<.55?Math.sin(a/.55*Math.PI/2):Math.pow(Math.cos((a-.55)/1.15*Math.PI/2),1.4),P=s.pts,m=P.length/2,R=Math.round(58*U*(.5+.5*k));for(let q=-R;q<=R;q+=2){const j=i+q;if(j<0||j>=m)continue;const e=Math.pow(1-Math.abs(q)/(R+1),1.6)*k;brush(P[j*2],P[j*2+1],(.35+1.25*e)*U,[255,255,255],Math.min(1,e*1.1));if(!(q%4))lightOn(G,P[j*2],P[j*2+1],(2.5+3.5*e)*Math.sqrt(U),mix(INK[s.c],[255,255,255],.4),.4*e)}}
const SCALE=[0,2,4,7,9,12,14,16,19,21,24],note=y=>Math.round((1-y)*10);   // the app's own Paint notes: happy scale, 16 slices a loop
function notes(s){const by={};for(const [x,y] of s.raw)(by[Math.min(15,Math.floor(x*16))]=by[Math.min(15,Math.floor(x*16))]||[]).push(y);   // fill slices a fast stroke jumped over
  for(let i=1;i<s.raw.length;i++){const [ax,ay]=s.raw[i-1],[bx,by_]=s.raw[i],a=Math.min(15,Math.floor(ax*16)),b=Math.min(15,Math.floor(bx*16));for(let k=Math.min(a,b)+1;k<Math.max(a,b);k++)(by[k]=by[k]||[]).push(ay+(by_-ay)*((k+.5)/16-ax)/((bx-ax)||1))}
  s.vol=.45+1.1*s.pr/Math.max(1,s.pn);s.notes=Object.entries(by).map(([k,v])=>[+k,SCALE[note(v.reduce((a,b)=>a+b,0)/v.length)]])}
function drawLive(s,down){   // the approved drawing look: white-hot fresh line, wide glow, seven colour-shifting echoes that settle back in
  const n0=s.pts.length;if(!s.done)tail(s);let P=s.pts;const into=s.done&&SET.look?1-Math.min(1,s.e/(s.e0||1)):0;if(into){s.sm=s.sm||smooth(s.pts);P=s.pts.map((v,i)=>v+(s.sm[i]-v)*into);paintLook(s,P,G,into)}const m=P.length/2,c=INK[s.c],LEN=Math.min(SET.trail,m),a0=m-LEN,UP=Math.min(84,LEN*.3),HOT=200,e=s.e;
  for(let i=0;i<m;i++){const x=Math.round(P[i*2]),y=Math.round(P[i*2+1]),v=1-into;dot(x,y,c,v);dot(x+1,y,c,v);dot(x,y+1,c,v);dot(x+1,y+1,c,v);if(!(i%3))lightOn(G,x+1,y+1,2,c,.5)}
  if(!s.side||m<30)s.side=P[m*2-2]<P[0]?-1:1;
  if(e>.02){const ox=[],oy=[];for(let i=a0;i<m;i++){const back=m-1-i,q=back<UP?0:(back-UP)/Math.max(1,LEN-UP),w=1.3*Math.pow(Math.min(1,back/UP),.45)*(1+Math.cos(Math.PI*q))/2*e,A=Math.max(0,i-28),B=Math.min(m-1,i+28),k=2*s.side/Math.max(1,B-A);   // always the same side of the line, so the echoes stay open on steep parts; tight scribbles average out and stay small
      const nx=(P[B*2+1]-P[A*2+1])*k,ny=-(P[B*2]-P[A*2])*k;ox.push(nx*3.6*w);oy.push(ny*3.6*w)}
    for(let k=7;k>0;k--)for(let i=a0+3;i<m;i+=3){const j=i-a0;seg(P[i*2-6]+ox[j-3]*k,P[i*2-5]+oy[j-3]*k,P[i*2]+ox[j]*k,P[i*2+1]+oy[j]*k,ECH[s.c][k])}
    for(let i=a0;i<m;i++){const u=Math.max(0,1-(m-1-i)/HOT),x=Math.round(P[i*2]),y=Math.round(P[i*2+1]),h=mix(c,[255,255,255],Math.pow(u,1.5)*e);dot(x,y,h);dot(x+1,y,h);dot(x,y+1,h);dot(x+1,y+1,h);if(!(i%3))lightOn(G,x,y,2+5.5*u*e,c,.5+1.1*u*e)}}
  if(down){const x=Math.round(P[m*2-2]),y=Math.round(P[m*2-1]),t=[150,255,240];for(let k=1;k<14;k++){const a=Math.pow(1-k/14,1.2);dot(x-k,y,t,a);dot(x+k,y,t,a);dot(x,y-k,t,a);dot(x,y+k,t,a)}
    for(let j=-2;j<3;j++)for(let i=-2;i<3;i++)dot(x+i,y+j,Math.max(Math.abs(i),Math.abs(j))<2?[255,255,255]:[200,255,250]);lightOn(G,x,y,7,[90,220,205],1)}
  s.pts.length=n0}
// ---------- playhead ----------
let playing=false,pos=0,next=0,beatAt=-1,tempo=109,tf=109,grab=null,scratchX=0;const loop=()=>240/tempo;
const headOn=()=>playing||grab,headX=()=>Math.round(X_(grab?scratchX:pos%1));
const handleY=()=>SET.handle?L.y1-2:14;
const hitY=(s,k)=>{const x=X_((k+.5)/16);let b=-1,d=99;for(let i=0;i<s.pts.length;i+=6){const e=Math.abs(s.pts[i]-x);if(e<d){d=e;b=s.pts[i+1]}}return d<14?b:-1};
// the loop keeps time by the sound clock, never by the pictures: on a slow iPad the drawing may stutter but the beat must not
const AHEAD=.14;
function beat(){const t=Sound.time(),was=beatAt;beatAt=t;if(t<0||was<0||!playing||grab||paused||document.hidden)return;pos+=Math.max(0,t-was)/loop();
  for(let w;(w=(next/16-pos)*loop())<AHEAD;next++)if(w>-.04)slice(next%16,Math.max(0,w),next)}   // a note missed by more than a blink is left out, not squashed onto the next one
setInterval(()=>beat(),25);
function slice(k,wait,abs){let any=ringPlay(abs===undefined?Math.floor(pos)*16+k:abs,wait);for(const s of strokes)for(const [c,semi] of s.notes)if(c===k){Sound.hit(s.c,semi,s.vol,wait);pulse[s.c]=clock+(wait||0);any=true;const y=hitY(s,k);if(y>=0)stir(X_((k+.5)/16),y,14,-26,22,70,.16)}return any}
// ---------- LOOPS: a line that comes back to where it began goes round and round by itself, in time. Small ones are quick, big ones slow ----------
function closeUp(s){const P=s.pts,m=P.length/2;let len=0,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=1;i<m;i++){len+=Math.hypot(P[i*2]-P[i*2-2],P[i*2+1]-P[i*2-1]);x0=Math.min(x0,P[i*2]);x1=Math.max(x1,P[i*2]);y0=Math.min(y0,P[i*2+1]);y1=Math.max(y1,P[i*2+1])}
  if(Math.min(x1-x0,y1-y0)<L.W*.06||Math.hypot(P[0]-P[m*2-2],P[1]-P[m*2-1])>len*.16)return;
  s.raw.push(s.raw[0].slice());along(P,P[m*2-2],P[m*2-1],P[0],P[1]);s.ring={n:len<L.W*.9?8:len<L.W*2.1?16:32}}
// one note every second slice, wherever the runner is by then
function ringNotes(s){if(!s.ring)return;const R=s.raw,D=[0];for(let i=1;i<R.length;i++)D.push(D[i-1]+Math.hypot((R[i][0]-R[i-1][0])*(L.x1-L.x0),(R[i][1]-R[i-1][1])*L.y1));const h=s.ring.n/2;s.notes=[];
  s.ring.semi=Array.from({length:h},(_,j)=>{const d=j/h*D[D.length-1];let i=1;while(i<R.length-1&&D[i]<d)i++;const q=(d-D[i-1])/((D[i]-D[i-1])||1);return SCALE[note(R[i-1][1]+(R[i][1]-R[i-1][1])*q)]})}
function ringAt(s,ph){const m=s.pts.length/2,i=Math.min(m-1,Math.floor(ph*m));return i}
function ringPlay(abs,wait){let any=false;if(abs%2)return any;for(const s of strokes)if(s.ring){const h=s.ring.n/2,j=(abs/2)%h,i=ringAt(s,j/h);Sound.hit(s.c,s.ring.semi[j],s.vol,wait);pulse[s.c]=clock+(wait||0);s.ring.hit=clock+(wait||0);any=true;stir(s.pts[i*2],s.pts[i*2+1],0,-26,22,70,.16)}return any}
function runners(){const at=(Math.floor(pos)+(grab?scratchX:pos%1))*16;for(const s of strokes){if(!s.ring||live.has(s))continue;const P=s.pts,m=P.length/2,i0=ringAt(s,(at%s.ring.n)/s.ring.n),T=Math.min(m*.6,L.W*1.2)|0,U=Math.max(1,L.W/260),near=Math.exp(-Math.max(0,clock-(s.ring.hit||-9))*7);
    for(let q=T-T%3;q>=0;q-=3){const i=(i0-q+m)%m,g=Math.pow(1-q/T,1.8);if(g<.06)continue;for(let k=6;k>0;k--)dot(P[i*2]+k*1.5*g,P[i*2+1]-k*3.4*g*(1+.5*near),DUP[s.c][k])}
    for(let q=T-T%4;q>=0;q-=4){const i=(i0-q+m)%m,g=Math.pow(1-q/T,1.3);brush(P[i*2],P[i*2+1],(1+3.2*g)*U,mix(INK[s.c],[255,255,255],.3*g),.35+.65*g);if(!(q%8))lightOn(G,P[i*2],P[i*2+1],3+2*g,INK[s.c],.32*g)}   // the runner is a fat drop of the buddy's own colour with a long tail
    const x=Math.round(P[i0*2]),y=Math.round(P[i0*2+1]),w=4+Math.round(2*near);for(let j=-w;j<=w;j++)for(let i=-w;i<=w;i++)if(Math.abs(i)+Math.abs(j)<w*1.6)dot(x+i,y+j,mix(INK[s.c],[255,255,255],.75))}}
function drawHead(){   // the approved hit: colour-shifting copies pushed upwards, and a crosshair where the line meets the playhead
  const x=headX(),TL=33,T=[160,255,230];
  for(let q=0;q<TL;q+=2){const a=Math.pow(1-q/TL,2.2)*.28;if(x-q>L.x0)for(let y=0;y<L.y1/2;y++){const i=(y*L.gw+((x-q)>>1))*4;if(i>=0){G[i]=Math.max(G[i],120*a);G[i+1]=Math.max(G[i+1],255*a);G[i+2]=Math.max(G[i+2],230*a)}}}
  for(let d=-29;d<30;d++){const cl=cols[x+d];if(!cl)continue;const g=Math.exp(-(d/16)*(d/16)),n=Math.min(cl.length,240);for(let j=0;j<n;j++){const [y,c]=cl[j];for(let k=6;k>0;k--)dot(x+d+k*1.4*g,y-k*3.2*g,DUP[c][k])}}
  for(let y=0;y<L.y1-1;y++){dot(x,y,[220,255,245]);if(!(y&1)){const i=((y>>1)*L.gw+(x>>1))*4;G[i]=160;G[i+1]=255;G[i+2]=230}}
  const ys=(cols[x]||[]).map(v=>v[0]).sort((a,b)=>a-b);let last=-99,cnt=0;for(const y of ys){if(y-last<9||cnt>11)continue;last=y;cnt++;
    for(let k=1;k<34;k++){const a=Math.pow(1-k/34,1.2);dot(x-k,y,[120,255,240],a);dot(x+k,y,[120,255,240],a)}
    for(let j=-3;j<4;j++)for(let i=-3;i<4;i++)dot(x+i,y+j,Math.max(Math.abs(i),Math.abs(j))<2?[255,255,255]:[150,255,240]);lightOn(G,x,y,7,[80,220,205],1)}
  const hy=handleY(),c=[160,255,230],a=[120,200,190];for(let j=-7;j<8;j++)for(let i=-7;i<8;i++){const q=Math.abs(i),w=Math.abs(j);if(q+w>12)continue;const e=q===7||w===7||q+w===12;put(x+i,hy+j,...(e?c:[12,10,20]))}
  for(const j of [-3,0,3])rect(x-3,hy+j,7,1,c);for(let k=0;k<5;k++)for(let j=-k;j<=k;j++){put(x-14+k,hy+j,...a);put(x+14-k,hy+j,...a)}}
// ---------- the buddies ----------
const src=[],sprites=new Map(),pulse=new Array(8).fill(-9);let scroll=0,vel=0,slid=false;
// the buddies are the app's own drawings (Record's cast): same faces, thick bright edge, and the squeeze-and-O face when their sound plays
// two mouths are too fine for this pixel size, so they are set pixel by pixel: orange's tongue keeps its line, purple's keeps its wave
const MOUTH={2:[.655,['##.....##','.##...##.','..#####..','...#.#...','...#.#...','...###...']],7:[.70,['#...#...#','##.###.##','.###.###.']]};
function sprite(i,w,h,on,sing){const key=[i,w,h,on,sing].join();let s=sprites.get(key);if(s)return s;s=new Uint8Array(w*h*4);const d=src[i][sing?1:0],N=260,c0=COL[i];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let R=0,V=0,B=0,A=0,n=0;const a=Math.floor(x/w*N),b=Math.floor((x+1)/w*N),e=Math.floor(y/h*N),f=Math.floor((y+1)/h*N);for(let j=e;j<f;j++)for(let q=a;q<b;q++){const k=(j*N+q)*4,z=d[k+3];R+=d[k]*z;V+=d[k+1]*z;B+=d[k+2]*z;A+=z;n++}
    if(A/n<128)continue;const o=(y*w+x)*4;let c=[R/A,V/A,B/A];if(on){c=c.map((v,q)=>Math.min(255,v+c0[q]*(sing?.18:.3)))}s[o]=c[0];s[o+1]=c[1];s[o+2]=c[2];s[o+3]=255}
  if(!sing&&MOUTH[Host.face(i)]){const [ty,p]=MOUTH[Host.face(i)],X=Math.round(w/2-4.5),Y=Math.round(h*ty);p.forEach((l,b)=>{for(let a=0;a<9;a++)if(l[a]==='#'){const o=((Y+b)*w+X+a)*4;s[o]=246;s[o+1]=211;s[o+2]=161}})}
  if(on){const e=s.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4;if(!e[o+3])continue;if(x<1||y<1||x>=w-1||y>=h-1||!e[o-1]||!e[o+7]||!e[o-w*4+3]||!e[o+w*4+3]){s[o]=255;s[o+1]=244;s[o+2]=222}}}
  if(sprites.size>500)sprites.clear();sprites.set(key,s);return s}
// the bump: a hidden buddy shoulders the row twice and the knock runs down the line. Every 3 s while hands are off, until the row has been slid
let bumpT=-9,hid=8;
function nudge(i,t){let dx=0,sq=0,hop=0;if(t<0||t>2.4)return [0,0,0];for(const [hit,amp] of [[.3,.75],[.8,1]]){const u=t-hit;
    if(i>=hid){const k=i===hid?1:.8;if(u>-.22&&u<=0)dx-=11*amp*k*Math.pow((u+.22)/.22,2);else if(u>0){dx-=11*amp*k*Math.exp(-9*u);if(i===hid)sq+=.2*amp*Math.exp(-9*u)*Math.cos(20*u)}}
    else{const n=hid-1-i,v=u-n*.045,f=Math.pow(.62,n);if(v>0){dx-=12*amp*f*Math.exp(-7*v)*Math.cos(11*v);sq+=.24*amp*f*Math.exp(-8*v)*Math.cos(18*v);hop+=Math.max(0,4*amp*f*Math.exp(-6*v)*Math.sin(12.566*v))}}}return [dx,sq,hop]}
// FACE PACE, one rule for every page. A buddy starts a singing face on a note, holds it, then rests just as long, whatever else is played meanwhile.
// The hold is SET.pace beats, doubled when that would be under .8 s, so fast songs never turn into a machine gun. Notes in between only give the body a small nod, once a beat at most.
const face=Array.from({length:8},()=>({at:-9,free:-9,hold:0,nod:-9,seen:-9}));let lastFace=-9;
function pace(i){const f=face[i],q=pulse[i],beat=60/tempo;if(q>clock||q===f.seen)return f;f.seen=q;if(clock>=f.free&&clock-lastFace>.1){let h=SET.pace*beat;while(h<.8)h*=2;f.at=lastFace=clock;f.hold=h;f.free=clock+2*h}else if(clock-Math.max(f.nod,f.at)>=beat*.95)f.nod=clock;return f}
function drawBuddies(){const now=Math.floor(clock*12)/12;for(let i=0;i<SET.n;i++){let [dx,sq,hop]=nudge(i,now-bumpT);const fc=pace(i),since=clock-fc.at,p=Math.floor(since*12)/12,nd=Math.floor((clock-fc.nod)*12)/12;if(nd<.3)sq+=.07*Math.exp(-9*nd);if(since<.5){sq+=.2*Math.exp(-7*p)*Math.cos(22*p);hop+=3*Math.max(0,Math.sin(p*9))*Math.exp(-4*p)}
    const on=i===pick,w=Math.max(8,Math.round(L.sz*(1-sq))),h=Math.max(8,Math.round(L.sz*(1+sq*.7))),x=Math.round(L.px+i*(L.sz+L.gap)-scroll+dx+(L.sz-w)/2),y=Math.round(L.py+L.sz-h-hop);if(x>=L.W||x+w<=0)continue;
    const s=sprite(i,w,h,on,since<fc.hold);for(let b=0;b<h;b++)for(let a=0;a<w;a++){const o=(b*w+a)*4;if(s[o+3])put(x+a,y+b,s[o],s[o+1],s[o+2])}
    if(on)for(let a=0;a<w;a+=2){lightOn(G,x+a,y,1.5,COL[i],.8);lightOn(G,x+a,y+h,1.5,COL[i],.8)}if(on)for(let b=6;b<h-6;b+=2){lightOn(G,x,y+b,1.5,COL[i],.8);lightOn(G,x+w,y+b,1.5,COL[i],.8)}}}
// ---------- "Draw!" ----------
let words=null,wordsK=1;
function makeWords(){const c=document.createElement('canvas');c.width=140;c.height=48;const x=c.getContext('2d',{willReadFrequently:true});x.font='8px EPPixel';x.fillStyle='#fff';x.textAlign='center';x.textBaseline='top';['DRAW!','','HIGHER UP PLAYS','HIGHER NOTES.'].forEach((s,i)=>x.fillText(s,70,i*12));
  const d=x.getImageData(0,0,140,48).data;words=[];for(let i=0;i<140*48;i++)if(d[i*4+3]>120)words.push([i%140-70,Math.floor(i/140)])}
function drawWords(dt){const want=SET.hint?(strokes.length||live.size||pop.length||headOn()?0:1):1;wordsK+=(want-wordsK)*Math.min(1,dt*8);if(!words||wordsK<.03)return;const cx=Math.round(L.W/2),cy=Math.round(L.y1*.46);for(const [x,y] of words)dot(cx+x,cy+y,[214,204,180],wordsK)}
function drawPop(){const R=(clock-popT)*L.H*1.7;let on=false;for(let i=0;i<pop.length;i++){const [x,y,c,d]=pop[i],a=(R-d)/(L.H*1.7);if(a<0){on=true;const h=a>-.05?[255,255,255]:INK[c];dot(x,y,h);dot(x+1,y,h);dot(x,y+1,h);dot(x+1,y+1,h);if(!(i%5))lightOn(G,x,y,a>-.05?5:2,INK[c],.6)}else if(a<.42&&!(i%9)){on=true;const q=i*2.4,v=Math.sin(a/.42*1.57)*(10+i%4*4),k=1-a/.42;dot(x+Math.cos(q)*v,y+Math.sin(q)*v+30*a*a,INK[c],k);dot(x+Math.cos(q)*v+1,y+Math.sin(q)*v+30*a*a,INK[c],k)}}if(!on)pop=[]}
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
// ---------- WebGL: mist, glow, old-TV glass ----------
let gl=null;const T={},FB={},PR={};
const HEAD=`#version 300 es
precision highp float;precision highp sampler2D;out vec4 o;uniform vec2 size;`;
const VS=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}`;
const FS={mist:HEAD+FOG.NOISE.split('\n')[0]+`uniform float t,base,y1,hx;uniform sampler2D uF,uL;
void main(){vec2 q=floor(vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)),p=(q+.5)/size;float y=q.y/size.y;
 vec3 a=mix(vec3(4,8,28),vec3(12,34,86),pow(min(y*1.35,1.),1.3));vec2 c=floor(q/vec2(34,30));if(y<.6&&q-c*vec2(34,30)==floor(vec2(h(c+3.),h(c+9.))*vec2(33,29)))a=vec3(70,110,160);
 float d=mod(q.x+q.y*2.,4.)/4.;vec3 f=floor(texture(uF,p).rgb*28.+d)/28.;a=mix(a,vec3(22,82,108),f.r);a=mix(a,vec3(44,150,136),f.g);a=mix(a,vec3(100,212,176),f.b*.8);
 vec3 l=texture(uL,p).rgb;float th=clamp(f.r*.5+f.g*.7+f.b*.9,0.,1.);float m=max(l.r,max(l.g,l.b))+1e-4;vec3 lit=l/m*(1.-exp(-m*(1.6+7.*th+12.*th*th)))*(.34+.55*th)*(1.-.6*exp(-pow((q.x-hx)/34.,2.)));lit*=1.-.5*clamp((l.r-l.b)/m,0.,1.);a*=.8;a+=floor(lit*255./6.+d)*6.;
 a*=1.-clamp((y-base-.02)/.05,0.,1.)*.62;
 if(q.y<y1&&q.x>=6.&&q.x<size.x-6.&&(mod(q.x-4.,12.)==8.||mod(q.y,12.)==8.))a=mix(a,vec3(70,130,170),.17);
 o=vec4(min(a,vec3(235))/255.,1);}`,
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
for(const k of ['curl','move','div','press','grad'])FS[k]=HEAD+FOG.HEAD+FOG[k];FS.fog=HEAD+FOG.HEAD+FOG.NOISE+FOG.fog;
function initGL(){gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return false;fogOn=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');gl.bindVertexArray(gl.createVertexArray());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);for(const k in FS)PR[k]=prog(FS[k]);return true}
function sizeGL(){for(const k in T)gl.deleteTexture(T[k]);for(const k in FB)for(const b of [].concat(FB[k])){if(!b.t)continue;gl.deleteTexture(b.t);gl.deleteFramebuffer(b.b)}
  T.ink=tex(L.W,L.H,gl.NEAREST);T.glow=tex(L.gw,L.gh,gl.LINEAR);T.mask=tex(L.mw,L.mh,gl.LINEAR,1);T.bar=tex(0,0,gl.LINEAR);FB.s=target(L.W,L.H,gl.NEAREST);FB.a=target(L.gw,L.gh,gl.LINEAR);FB.b=target(L.gw,L.gh,gl.LINEAR);const w=L.gw>>1,h=L.gh>>1;FB.c=target(w,h,gl.LINEAR);FB.d=target(w,h,gl.LINEAR);FB.g=target(w,h,gl.LINEAR);FB.h=target(w,h,gl.LINEAR);
  const vh=100,vw=Math.round(vh*L.W/L.H),pair=(a,b)=>[target(a,b,gl.LINEAR,1),target(a,b,gl.LINEAR,1)];FB.cu=target(vw,vh,gl.LINEAR,1);FB.di=target(vw,vh,gl.LINEAR,1);FB.v=pair(vw,vh);FB.p=pair(vw,vh);FB.f=pair(L.gw,L.gh);FB.fresh=true;if(fogOn)fogStep(.001)}
function pass(p,to,texs,un){const q=PR[p];gl.useProgram(q.p);gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.b:null);gl.viewport(0,0,to?to.w:cv.width,to?to.h:cv.height);let i=0;for(const k in texs){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texs[k]);gl.uniform1i(q.u[k],i++)}for(const k in un){const v=un[k];v instanceof Float32Array?gl.uniform4fv(q.u[k+'[0]'],v):v.length?gl.uniform2f(q.u[k],v[0],v[1]):gl.uniform1f(q.u[k],v)}gl.drawArrays(gl.TRIANGLES,0,3)}
function render(){const up=(t,w,h,a,r)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,r?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,a)};
  if(mDirty){let far=0;for(let i=0;i<mC.length;i++){const d=mT[i]-mC[i];if(d){mC[i]+=Math.abs(d)<.01?d:d*.09;far=1}M[i]=mC[i]*255}mDirty=!!far;up(T.mask,L.mw,L.mh,M,1)}
  up(T.ink,L.W,L.H,I);up(T.glow,L.gw,L.gh,G);
  const bl=(f,t,x,y)=>pass('blur',t,{uT:f},{size:[t.w,t.h],d:[x/t.w,y/t.h]});bl(T.glow,FB.a,1,0);bl(FB.a.t,FB.b,0,1);bl(FB.b.t,FB.c,1.3,0);bl(FB.c.t,FB.d,0,1.3);bl(FB.d.t,FB.g,2.4,0);bl(FB.g.t,FB.h,0,2.4);bl(FB.h.t,FB.g,3.4,0);bl(FB.g.t,FB.h,0,3.4);
  pass('mist',FB.s,{uF:FB.f[0].t,uL:FB.h.t},{size:[L.W,L.H],t:clock,base:L.y1/L.H,y1:L.y1,hx:headOn()?headX():-999});
  pass('glass',null,{uS:FB.s.t,uI:T.ink,uA:FB.b.t,uB:FB.d.t,uBar:T.bar},{size:[L.W,L.H],res:[cv.width,cv.height],barY:barTop/L.h})}
// ---------- fog and meter ----------
const Mt=SpeedMeter({fire:()=>SET.fire,puff:(x,y)=>stir(x,y,10,-26,20,70,.25),put,dot,light:(x,y,r,c,k)=>lightOn(G,x,y,r,c,k),size:()=>[L.W,L.H],wall:end=>Sound.wall(SET.drag,end),bub:(x,y)=>stir(x,y,0,-10,16,60,.5)});
let fogOn=false,fogSoon=-9;const stirs=[],SP=new Float32Array(48),SQ=new Float32Array(48);
function stir(x,y,vx,vy,r,out,clear,wide=1){if(stirs.length<60)stirs.push([x,y,vx,vy,r,out,clear,wide])}
function fogStep(dt){if(!dt)return;SQ.fill(0);const n=Math.min(12,stirs.length);for(let i=0;i<n;i++){const s=stirs[stirs.length>12?Math.floor(i*stirs.length/12):i];SP.set([s[0],s[1],s[2],s[3]],i*4);SQ.set([s[4],s[5],s[6],s[7]],i*4)}stirs.length=0;
  const V=FB.v,P=FB.p,F=FB.f,res=[L.W,L.H],go=(p,pair,tx,un)=>{pass(p,pair[1],tx,{size:[pair[1].w,pair[1].h],...un});pair.reverse()};
  pass('curl',FB.cu,{uV:V[0].t},{size:[FB.cu.w,FB.cu.h]});go('move',V,{uV:V[0].t,uC:FB.cu.t},{dt,res,sp:SP,sq:SQ});pass('div',FB.di,{uV:V[0].t},{size:[FB.di.w,FB.di.h]});
  for(let i=0;i<10;i++)go('press',P,{uP:P[0].t,uD:FB.di.t},{});go('grad',V,{uP:P[0].t,uV:V[0].t},{});
  go('fog',F,{uV:V[0].t,uF:F[0].t,uM:T.mask},{dt,res,t:clock+40,base:L.y1/L.H,amt:SET.fog,back:FB.fresh?1e6:clock<fogSoon?3:.22,sp:SP,sq:SQ});FB.fresh=false}
// ---------- touch ----------
const F=new Map();let clock=0,lastTouch=-9,paused=false;
function at(e){const nx=(e.clientX-$('stage').offsetLeft)/L.w*2-1,ny=e.clientY/L.h*2-1,k=1+.022*(nx*nx*.6+ny*ny*.4);return [(nx*k+1)/2*L.W,(ny*k+1)/2*L.H]}   // follow the curved glass
const norm=(x,y)=>[clamp((x-L.x0)/(L.x1-L.x0),0,1),clamp(y/L.y1,0,1)];
function sing(f,first){const r=f.s.raw[f.s.raw.length-1],c=Math.min(15,Math.floor(r[0]*16)),n=note(r[1]),now=performance.now();if(!first&&((c===f.c&&n===f.n)||now-f.t<70))return;f.c=c;f.n=n;f.t=now;Sound.hit(f.s.c,SCALE[n],.45+f.pr*1.1);pulse[f.s.c]=clock}
let notch=0,moved=-9;
function setTempo(x,first){const was=tf;tf=Mt.at(x);tempo=Math.round(tf);if(Math.abs(tf-was)>.02)moved=clock;}
function play(on){playing=on;if(on){pos=0;next=0}else{Sound.quiet();grab=null}}
let pop=[],popT=-9;
function wipe(){const bx=L.W*.92,by=L.H*.94;pop=[];popT=clock;for(const s of new Set([...strokes,...live.keys()]))for(let i=0;i<s.pts.length;i+=2){const x=s.pts[i],y=s.pts[i+1];pop.push([x,y,s.c,Math.hypot(x-bx,y-by)])}pop.length&&Sound.blip();strokes.length=0;live.clear();baseI.fill(0);baseG.fill(0);mT.fill(0);mDirty=true;cols.forEach(c=>c.length=0);Sound.quiet()}
function setPause(on){paused=on;$('pmenu').classList.toggle('on',on);if(on){Sound.quiet();F.clear();grab=null;for(const s of live.keys())finish(s)}}
function finish(s){if(s.done)return;tail(s);closeUp(s);s.done=true;s.e0=s.e;notes(s);ringNotes(s);strokes.push(s)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)Sound.quiet()});   // nobody is looking: the music waits where it was
cv.addEventListener('pointerdown',e=>{if(paused)return;const [x,y]=at(e);lastTouch=clock;try{cv.setPointerCapture(e.pointerId)}catch(_){}
  const uy=y/L.H*563,ux=x/L.W*260;
  if(x>L.W-56/L.p&&y<62/L.p+PZ/L.p){setPause(true);return}
  if(headOn()&&!grab&&Math.abs(x-headX())<26/L.p&&Math.abs(y-handleY())<24/L.p){grab=e.pointerId;scratchX=clamp((x-L.x0)/(L.x1-L.x0),0,.999);F.set(e.pointerId,{k:'head',x});return}
  if(y<L.y1+4){const s={c:pick,raw:[norm(x,y)],pr:.5,pn:1,e:1,done:false};grow(s,0);live.set(s,1);stir(x,y,0,0,18,90,.45);const f={k:'draw',s,x,y,lx:x,ly:y,pr:e.pointerType==='pen'&&e.pressure>0?e.pressure:.5};F.set(e.pointerId,f);clearFog(x,y);sing(f,true);return}
  if(y<L.py+L.sz+4){F.set(e.pointerId,{k:'row',x,x0:x,s0:scroll,t:clock});vel=0;return}
  if(uy<502){F.set(e.pointerId,{k:'meter'});setTempo(x,true);return}
  for(const [a,b,n] of BTN)if(ux>=a-3&&ux<=b+SK+3){F.set(e.pointerId,{k:n});return}});
cv.addEventListener('pointermove',e=>{const f=F.get(e.pointerId);if(!f)return;lastTouch=clock;
  if(f.k==='draw'){for(const q of (e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e])){const [x,y]=at(q);if(Math.hypot(x-f.x,y-f.y)<2)continue;f.x=x;f.y=y;if(q.pointerType==='pen'&&q.pressure>0)f.pr=q.pressure;f.s.raw.push(norm(x,y));f.s.pr+=f.pr;f.s.pn++;f.s.e=Math.min(1,f.s.e+.12);grow(f.s,f.s.raw.length-1);{const n=Math.min(6,1+Math.floor(Math.hypot(x-f.lx,y-f.ly)/9)),k=SET.push?1:.5;for(let j=1;j<=n;j++)stir(f.lx+(x-f.lx)*j/n,f.ly+(y-f.ly)*j/n,clamp((x-f.lx)*7,-150,150)*k/Math.sqrt(n),clamp((y-f.ly)*7,-150,150)*k/Math.sqrt(n),13,34*k/Math.sqrt(n),(SET.push?.36:.2)/Math.sqrt(n));f.lx=x;f.ly=y}clearFog(X_(f.s.raw[f.s.raw.length-1][0]),Y_(f.s.raw[f.s.raw.length-1][1]));sing(f)}return}
  const [x]=at(e);
  if(f.k==='head'){const a=scratchX,b=clamp((x-L.x0)/(L.x1-L.x0),0,.999);scratchX=b;const i=Math.floor(a*16),j=Math.floor(b*16);for(let k=i;k!==j;){k+=Math.sign(j-i);slice(k,0)}}
  if(f.k==='row'&&L.max){const s=f.s0-(x-f.x0);scroll=s<0?s*.35:s>L.max?L.max+(s-L.max)*.35:s;vel=(f.x-x)/Math.max(.004,clock-f.t+.008);f.x=x;f.t=clock;if(Math.abs(x-f.x0)>14)slid=true}
  if(f.k==='meter')setTempo(x)});
function up(e){const f=F.get(e.pointerId);if(!f)return;F.delete(e.pointerId);lastTouch=clock;const [x,y]=at(e),ok=e.type==='pointerup';
  if(f.k==='draw'){finish(f.s);return}
  if(f.k==='head'){grab=null;pos=Math.floor(pos)+scratchX;next=Math.ceil(pos*16);return}
  if(f.k==='row'){if(Math.abs(x-f.x0)<7&&ok){vel=0;const i=Math.floor((x+scroll-L.px+L.gap/2)/(L.sz+L.gap));if(i>=0&&i<SET.n){pick=i;pulse[i]=clock;face[i].free=-9;lastFace=-9;Sound.hit(i,0,1)}}else if(clock-f.t>.08)vel=0;return}
  if(!ok)return;if(f.k==='play')play(!playing);if(f.k==='bin')wipe();if(f.k==='menu'){wig=clock;Sound.blip()}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
$('pcont').onclick=()=>setPause(false);$('pclear').onclick=()=>{setPause(false);wipe()};$('pchan').onclick=e=>{Sound.blip();const b=e.currentTarget;b.classList.remove('wig');void b.offsetWidth;b.classList.add('wig');Host.channels()};
$('fold').onclick=()=>{const s=$('lab').classList.toggle('shut');$('fold').textContent=s?'Show':'Hide';$('fold').setAttribute('aria-expanded',!s)};
$('beep').onclick=()=>Sound.restart();
for(const [id,k] of [['s-fog','fog'],['s-trail','trail'],['s-look','look'],['s-fire','fire'],['s-drag','drag']]){const bs=$(id).querySelectorAll('button'),show=()=>bs.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===SET[k]));bs.forEach(b=>b.onclick=()=>{SET[k]=+b.dataset.v;show();if(k==='look')rebake();if(k==='fog')fogSoon=clock+1.2;if(k==='n'){pick=Math.min(pick,SET.n-1);scroll=0;slid=false;layout()}skip=performance.now()+500});show()}
// ---------- each frame ----------
const fr=[];let then=0,shown=0,skip=0,lo=999,sum=0,cnt=0;
function meter(ms){const now=performance.now();if(then){fr.push(ms-then);if(fr.length>30)fr.shift()}const busy=clock-lastTouch<1.5||playing;if(!busy||paused||document.hidden)skip=Math.max(skip,now+300);
  if(now-shown>400&&fr.length>9){shown=now;const f=1000*fr.length/fr.reduce((a,b)=>a+b,0);$('fps').textContent=Math.round(f)+' fps';if(now>skip+500){lo=Math.min(lo,f);sum+=f;cnt++;$('sub').textContent=`While playing: average ${Math.round(sum/cnt)}, lowest ${Math.round(lo)}`}
    const [k,t]=Sound.state();$('stxt').className=k;$('stxt').textContent=t}}
function step(dt){clock+=dt;
  beat();
  if(![...F.values()].some(f=>f.k==='row')){scroll+=vel*dt;vel*=Math.exp(-5*dt);if(scroll<0||scroll>L.max){vel=0;scroll+=(clamp(scroll,0,L.max)-scroll)*Math.min(1,dt*12)}}
  hid=SET.n;for(let i=0;i<SET.n;i++)if(L.px+i*(L.sz+L.gap)-scroll+L.sz*.6>L.W){hid=i;break}
  if(L.max&&!slid&&!F.size&&hid<SET.n&&clock-lastTouch>=3&&clock-bumpT>=3)bumpT=clock;if(F.size)bumpT=Math.min(bumpT,clock-3);
  I.set(baseI);G.set(baseG);
  for(const s of live.keys()){const down=!s.done;if(down)s.e=Math.max(.45,s.e-dt*.5);else{s.e-=dt*(.12+1.1*s.e);if(s.e<=.02){live.delete(s);if(strokes.includes(s))bake(s);paintLook(s,s.pts,G,1);continue}}drawLive(s,down)}
  glints();if(pop.length)drawPop();drawWords(dt);if(headOn()){drawHead();runners()}drawBuddies();{const held=[...F.values()].some(f=>f.k==='meter');Sound.machine(SET.drag,(tf-60)/110,held,clock-moved,dt);Mt.draw(dt,tf,held)}drawBar();if(fogOn)fogStep(dt)}
function frame(ms){requestAnimationFrame(frame);meter(ms);const dt=clamp((ms-then)/1000,0,.05);then=ms;if(paused)return;step(dt);render()}
async function start(){if(!initGL()){$('err').style.display='grid';return}
  await new FontFace('EPPixel','url(data:font/woff2;base64,'+FONT64+')').load().then(f=>document.fonts.add(f)).catch(()=>{});makeWords();
  for(let i=0;i<8;i++){const two=[];for(const k of ['rest','sing']){const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(Host.art(BUD_ART[k],i));await im.decode();const c=document.createElement('canvas');c.width=c.height=260;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,260,260);two.push(x.getImageData(0,0,260,260).data)}src.push(two)}
  layout();let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{for(const s of [...live.keys()])finish(s);live.clear();F.clear();grab=null;layout()},120)});
  cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>location.reload());
  $('fold').click();Host.ready();
  if(self.PAINT_TEST)self.PAINT_TEST({step,render,L,SET,strokes,live,flare:(s,i)=>{flare={s,i,t:clock}},get:()=>({faces:face.map(f=>clock-f.at<f.hold?1:0).join(''),pos,playing,scroll,pick,slid,tempo,meter:Mt.state(),fogOn,hid,bumpT,clock,lo,paused})});else requestAnimationFrame(frame)}
start();
}
