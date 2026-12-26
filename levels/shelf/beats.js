'use strict';
{
// BEATS, redrawn. Everything is drawn on one grid of big pixels, then lit: glow, colour-split ripple, old-TV glass.
// Shared with Paint: the buddies' art (paint-art.js) and the finished speed bar (paint-meter.js).
// The app underneath plays the sounds, keeps the beat and saves: this page shows it and passes on what the kid taps.
const $=i=>document.getElementById('b-'+i),cv=$('c'),PS=()=>({pads:ROOM.st().pads.map(beats=>({beats})),tempo:SONG.tempo()}),PZ=parseFloat(getComputedStyle($('pz')).paddingTop)||0;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const COL=['#8B7FE8','#2FB6A8','#F07B4F','#E8679A','#5DA9E9','#8CC63F','#F2B233','#A56BD6'].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const INK=[[140,112,255],[52,224,204],[255,138,72],[255,104,172],[92,180,255],[152,226,66],[255,200,56],[178,92,255]];   // the same colours as light
const CREAM=[243,217,176],SET={n:4};
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),W1=[255,255,255];
const on=(r,s)=>{const p=PS().pads[r];return !!(p&&p.beats[s])};
// ---------- layout ----------
const L={};let I,baseI,G,bgPix,ready=false;const plate={};
function layout(){
  const h=innerHeight,w=Math.min(innerWidth,Math.round(h*.78)),phone=w<600,dpr=Math.min(devicePixelRatio||1,phone?3:2),st=$('stage').style;
  st.width=w+'px';st.height=h+'px';st.left=Math.round((innerWidth-w)/2)+'px';
  L.w=w;L.h=h;L.dpr=dpr;L.cell=Math.max(1,Math.round((phone?1.5:2)*dpr));L.p=L.cell/dpr;L.W=Math.ceil(w/L.p);L.H=Math.ceil(h/L.p);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  const u=L.u=L.H/563,n=SET.n;L.phone=phone;
  L.top=Math.round(104*u);L.bot=Math.round(454*u);L.gapY=n>5?5:6;const pitch=(L.bot-L.top+L.gapY)/n;L.row=r=>[Math.round(L.top+r*pitch),Math.round(L.top+(r+1)*pitch)-L.gapY-1];
  L.bs=Math.min(phone?36:42,Math.floor(pitch)-L.gapY+1);if(n<6)L.bs=phone?40:48;const pad=phone?7:14;L.bx=pad;const gx0=pad+L.bs+(phone?8:16),gx1=L.W-(phone?8:16),gp=phone?4:5,mid=phone?9:14,cw=(gx1-gx0-6*gp-mid)/8;
  L.x=s=>{const a=gx0+s*(cw+gp)+(s>3?mid-gp:0);return [Math.round(a),Math.round(a+cw)-1]};L.div=Math.round((L.x(3)[1]+L.x(4)[0])/2);
  L.barK=Math.min(L.w/260,L.h/563*1.3);L.barX=(L.w-260*L.barK)/2;   // the bottom bar keeps its shape on an iPad instead of stretching
  const N=L.W*L.H*4;I=new Uint8Array(N);L.gw=L.W>>1;L.gh=L.H>>1;G=new Uint8Array(L.gw*L.gh*4);
  back();barKey='';if(gl)sizeGL()}
// the approved city plate with the empty steps laid over it as tinted glass
function back(){const c=document.createElement('canvas');c.width=L.W;c.height=L.H;const x=c.getContext('2d',{willReadFrequently:true}),im=L.w/L.h>.6?plate.pad:plate.phone;x.imageSmoothingEnabled=false;x.drawImage(im,0,0,L.W,L.H);
  const d=x.getImageData(0,0,L.W,L.H).data,t=document.createElement('canvas');t.width=9;t.height=20;t.getContext('2d').drawImage(im,0,0,9,20);x.imageSmoothingEnabled=true;x.drawImage(t,0,0,L.W,L.H);const soft=x.getImageData(0,0,L.W,L.H).data;   // behind the steps the city is blurred, so no slabs or specks cut through them
  bgPix=new Uint8Array(L.W*L.H*4);
  for(let y=0;y<L.H;y++)for(let X=0;X<L.W;X++){const o=(y*L.W+X)*4,k=1.12+.25*Math.exp(-Math.pow((y/L.H-.43)/.16,2));const z=y>=L.top-2&&y<=L.bot+2?.88:0;for(let q=0;q<3;q++)bgPix[o+q]=Math.min(255,(d[o+q]*(1-z)+soft[o+q]*z)*k);bgPix[o+3]=0}
  for(let r=0;r<SET.n;r++){const [y0,y1]=L.row(r);for(let s=0;s<8;s++){const [x0,x1]=L.x(s);for(let y=y0;y<=y1;y++)for(let X=x0;X<=x1;X++){const o=(y*L.W+X)*4,e=X===x0||X===x1||y===y0||y===y1,v=(y-y0)/(y1-y0),k=e?.5:.15+.09*(1-v);for(let q=0;q<3;q++)bgPix[o+q]=bgPix[o+q]*(1-k)+COL[r][q]*k*(e?.95:.9);bgPix[o+3]=255}}}
  for(let y=L.top;y<=L.row(SET.n-1)[1];y++){const o=(y*L.W+L.div)*4;for(let q=0;q<3;q++)bgPix[o+q]=[84,72,148][q]}}
// ---------- pixels ----------
function dot(x,y,c,k=1){x|=0;y|=0;if(x<0||y<0||x>=L.W||y>=L.H)return;const i=(y*L.W+x)*4;for(let q=0;q<3;q++){const v=c[q]*k;if(v>I[i+q])I[i+q]=v>255?255:v}}
function put(x,y,r,g,b){if(x<0||y<0||x>=L.W||y>=L.H)return;const i=(y*L.W+x)*4;I[i]=r;I[i+1]=g;I[i+2]=b;I[i+3]=255}
function rect(x,y,w,h,c){const r=clamp(c[0],0,255),g=clamp(c[1],0,255),b=clamp(c[2],0,255);for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,r,g,b)}
function light(x,y,r,c,k){x/=2;y/=2;r/=2;const a=Math.max(0,Math.floor(x-r)),b=Math.min(L.gw-1,Math.ceil(x+r)),e=Math.max(0,Math.floor(y-r)),f=Math.min(L.gh-1,Math.ceil(y+r));for(let j=e;j<=f;j++)for(let i=a;i<=b;i++){if((i-x)*(i-x)+(j-y)*(j-y)>r*r+.3)continue;const o=(j*L.gw+i)*4;for(let q=0;q<3;q++){const v=Math.min(255,c[q]*k);if(v>G[o+q])G[o+q]=v}}}
function lightRect(x,y,X,Y,c,k){for(let j=Math.max(0,y>>1);j<=Math.min(L.gh-1,Y>>1);j++)for(let i=Math.max(0,x>>1);i<=Math.min(L.gw-1,X>>1);i++){const o=(j*L.gw+i)*4;for(let q=0;q<3;q++){const v=Math.min(255,c[q]*k);if(v>G[o+q])G[o+q]=v}}}
// ---------- hits ----------
const hits=[],flash=Array.from({length:8},()=>new Float32Array(8).fill(-9)),pulse=new Array(8).fill(-9);let clock=0,seedN=1;
function hit(r,s,quiet){const y=(L.row(r)[0]+L.row(r)[1])/2,x=s<0?L.bx+L.bs/2:(L.x(s)[0]+L.x(s)[1])/2;let z=seedN=(seedN*16807+r*97+s)%2147483647;const rnd=()=>{z=(z*16807)%2147483647;return z/2147483647};for(let i=0;i<4;i++)rnd();
  hits.push({r,s,x,y,t:clock,c:INK[r],grow:rnd()});if(hits.length>48)hits.shift();if(s>=0)flash[r][s]=clock;pulse[r]=clock}
// ---------- the sky: rings of light rolling out from the step that played, in that buddy's colour (the owner's pick, 24 Dec) ----------
// where rings cross, the brighter one wins whole: added together they went white and lost whose they were
function ring(x,y,c,k){x|=0;y|=0;if(x<0||y<0||x>=L.W||y>=L.H)return;const i=(y*L.W+x)*4,m=Math.min(1,k);if((c[0]+c[1]+c[2])*m>I[i]+I[i+1]+I[i+2]){I[i]=c[0]*m;I[i+1]=c[1]*m;I[i+2]=c[2]*m}}
function sky(){const u=L.u,W=L.W,H=L.top-Math.round(8*u),life=1.3*Math.min(1,115/tempo),qx=W-22/L.p,qy=(34+PZ)/L.p,qr=34/L.p;   // fast beats: rings leave sooner. They dim around the pause button
  for(const h of hits){const a=clock-h.t;if(a>life)continue;const cx=h.x,cy=H,c=h.c,fan=5;
    for(let k=0;k<fan;k++){const b=a-k*.055;if(b<=0)continue;const R=(10+150*(1-Math.exp(-b*1.75))+h.r*2.5*Math.min(1,b*4))*u*(1+.12*h.grow),f=Math.pow(Math.max(0,1-b/life),1.5)*(1-k/(fan+1.5));if(f<.03)continue;const col=k?mix(c,[60,60,200],k/fan*.75):mix(c,W1,.4*Math.exp(-b*6)),th=k?1:b<.4?3:2,n=Math.ceil(R*Math.PI*1.1);
      for(let i=0;i<=n;i++){const z=Math.PI*i/n,q=.35+.65*Math.sin(z),X=cx-Math.cos(z)*R,Y=cy-Math.sin(z)*R*.82;if(Y<1)continue;const sb=liveBox(),g=(Y>sb[1]-6&&Y<sb[1]+sb[3]+5?.42:1)*(X>qx-qr&&Y<qy+qr?.25+.75*clamp(Math.hypot(X-qx,Y-qy)/qr-.4,0,1):1);for(let w=0;w<th;w++)ring(X-Math.cos(z)*-w,Y+w,col,f*q*g*1.25);if(k<2&&!(i%4))light(X,Y,(k?2.5:4)*u,c,f*q*(k?.25:.7))}}
    if(a<.5){const e=Math.pow(1-a/.5,2);light(cx,cy-2,16*u,c,e);for(let x=-Math.round(20*u);x<=20*u;x++)dot(cx+x,cy-1,mix(c,W1,.7),e*(1-Math.abs(x)/(21*u)))}}}
// ---------- buddies: the app's own drawings, body and face moving together at 12 pictures a second ----------
const src=[],sprites=new Map(),MOUTH={2:[.655,['##.....##','.##...##.','..#####..','..ooooo..','..ooooo..','...ooo...']],7:[.70,['#...#...#','##.###.##','.###.###.']]};
function sprite(i,w,h,glow,sing){const key=[i,w,h,glow,sing].join();let s=sprites.get(key);if(s)return s;s=new Uint8Array(w*h*4);const d=src[i][sing?1:0],N=260,drop=i===5&&!sing?17:0,c0=INK[i];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let R=0,V=0,B=0,A=0,n=0;const a=Math.floor(x/w*N),b=Math.floor((x+1)/w*N),e=Math.floor(y/h*N),f=Math.floor((y+1)/h*N);for(let j=e;j<f;j++)for(let q=a;q<b;q++){const k=((drop&&q>88&&q<172&&j>158&&j<232?j<158+drop?159:j-drop:j)*N+q)*4,z=d[k+3];R+=d[k]*z;V+=d[k+1]*z;B+=d[k+2]*z;A+=z;n++}
    if(A/n<128)continue;const o=(y*w+x)*4,c=[R/A,V/A,B/A].map((v,q)=>Math.min(255,v+c0[q]*(.10+.09*glow)));s[o]=c[0];s[o+1]=c[1];s[o+2]=c[2];s[o+3]=255}
  if(!sing&&MOUTH[i]&&w>32){const [ty,p]=MOUTH[i],X=Math.round(w/2-4.5),Y=Math.round(h*ty);p.forEach((l,b)=>{for(let a=0;a<9;a++)if(l[a]!=='.'){const o=((Y+b)*w+X+a)*4,q=l[a]==='#'?[246,211,161]:c0;s[o]=q[0];s[o+1]=q[1];s[o+2]=q[2]}})}
  if(glow){const e=s.slice(),q=mix(c0,[255,246,226],glow*.25);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4;if(!e[o+3])continue;if(x<1||y<1||x>=w-1||y>=h-1||!e[o-1]||!e[o+7]||!e[o-w*4+3]||!e[o+w*4+3]){s[o]=q[0];s[o+1]=q[1];s[o+2]=q[2]}}}
  if(sprites.size>700)sprites.clear();sprites.set(key,s);return s}
// how often a face may change is still the owner's call: this is Paint's stand-in rule (sing for two beats, rest as long). The body answers every hit.
const face=Array.from({length:8},()=>({at:-9,free:-9,hold:0,seen:-9}));
function pace(i){const f=face[i],q=pulse[i];if(q===f.seen)return f;f.seen=q;if(clock>=f.free){let h=120/tempo;while(h<.8)h*=2;f.at=clock;f.hold=h;f.free=clock+2*h}return f}
function buddies(){const now=Math.floor(clock*12)/12;for(let i=0;i<SET.n;i++){const f=pace(i),a=clock-pulse[i],p=Math.max(0,Math.floor(a*12)/12),k=a<.5?Math.exp(-6*p):0,sq=k>.02?.24*k*Math.cos(19*p):0,gl_=k>.6?4:k>.35?2:k>.15?1:0;
    const w=Math.round(L.bs*(1+sq*.55)),h=Math.round(L.bs*(1-sq*.8)),[y0,y1]=L.row(i),foot=Math.round((y0+y1)/2+L.bs/2),x=Math.round(L.bx+(L.bs-w)/2),y=foot-h,s=sprite(i,w,h,gl_,clock-f.at<f.hold);
    for(let b=0;b<h;b++)for(let c=0;c<w;c++){const o=(b*w+c)*4;if(s[o+3])put(x+c,y+b,s[o],s[o+1],s[o+2])}
    const g=.26+.9*k,e=2+3*k;lightRect(x-e,y+6,x+1,foot-6,INK[i],g);lightRect(x+w-1,y+6,x+w+e,foot-6,INK[i],g);lightRect(x+6,y-e,x+w-6,y+1,INK[i],g);lightRect(x+6,foot-1,x+w-6,foot+e,INK[i],g)}}
// ---------- steps ----------
function steps(){if(fold)return;for(let r=0;r<SET.n;r++){const [y0,y1]=L.row(r),h=y1-y0+1;for(let s=0;s<8;s++){if(!on(r,s))continue;const [x0,x1]=L.x(s),w=x1-x0+1,a=clock-flash[r][s],k=a<.45?Math.pow(1-a/.45,1.6):0,c=INK[r];
    const body=mix(c,W1,.03+.14*k);for(let y=0;y<h;y++){const v=y/h,q=body.map(z=>z*(1.02-.24*v*(1-k)));rect(x0,y0+y,w,1,q)}
    rect(x0,y0,w,1,mix(c,W1,.6));rect(x0,y0,1,h,mix(c,W1,.42));rect(x0,y1,w,1,mix(c,[20,10,50],.3));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)I[(y*L.W+x)*4+3]=200;lightRect(x0,y0,x1,y1,c,.3+.5*k);if(k>.05){const dim=c[0]>220&&c[2]>130?.5:1,g=Math.round(9*L.u*k);for(const [a,b,d,e] of [[x0-g,y0-g,x1+g,y0],[x0-g,y1,x1+g,y1+g],[x0-g,y0,x0,y1],[x1,y0,x1+g,y1]])lightRect(a,b,d,e,c,.62*k*dim);for(const [m,v] of [[34,.13],[27,.2],[20,.3]])light((x0+x1)/2,(y0+y1)/2,m*L.u*Math.sqrt(k),c,v*k*dim)}}}
  if(playing&&step>=0){const [x0,x1]=L.x(step),k=1-.45*Math.min(1,(clock-stepAt)/(30/tempo));rect(x0,L.top-7,x1-x0+1,3,[255,242,226].map(v=>v*k));lightRect(x0,L.top-8,x1,L.top-4,[255,226,200],.7*k)}}
// ---------- the app's own beat: it plays the recordings, we light what it plays ----------
let playing=false,tempo=PS().tempo,tf=tempo,step=-1,stepAt=0;
// a small stand-in for the app underneath: keeps the beat and plays the buddies
let timer=null,heard=-1,due=0,st=0;const q=[],quiet=()=>{clearInterval(timer);timer=null;heard=-1;q.length=0};
const ahead=()=>{const t=SONG.now();if(t===null)return;if(due<t-.3||due>t+2)due=t+.05;while(due<t+.12){ROOM.st().pads.forEach((p,r)=>p[st]&&SONG.raw(r,due));q.push([due,st]);st=(st+1)%8;due+=30/SONG.tempo()}},stepNow=()=>{const t=SONG.now();while(t!==null&&q.length&&q[0][0]<=t)heard=q.shift()[1];return heard};
const act=id=>{if(id==='play'){if(timer)quiet();else{SONG.on();st=0;due=0;timer=setInterval(ahead,25)}}if(id==='clear')wipe()},sing=r=>{SONG.on();const t=SONG.now();if(t!==null)SONG.raw(r,t+.01)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()});
// ---------- keeping the beat ----------
let fold=false,keptT=-9,shakeT=-9,touchT=0,hintT=0;const junk=[];
function wipe(){for(let r=0;r<4;r++)for(let s=0;s<8;s++)if(on(r,s))junk.push({r,x:L.x(s)[0],y:L.row(r)[0],w:L.x(s)[1]-L.x(s)[0],h:L.row(r)[1]-L.row(r)[0],vx:(s-3.5)*14,vy:-60-r*20});if(junk.length)SONG.snap(1,.35);ROOM.clear();touchT=clock}
const bouncing=()=>playing&&step>=0?Math.exp(-(clock-stepAt)*9):0;
// way 2: the live brick, then the ones already kept
const liveBox=()=>{const h=Math.round(35*L.u),w=Math.round(Math.min(h*1.25,L.W*.19));return [L.bx,Math.round(48*L.u),w,h]},places=()=>{const S=ROOM.st();return clamp(S.kept.length+(ROOM.any(S.pads)&&!ROOM.isKept()?1:0),3,ROOM.MAX)},shelfBox=k=>{const [x,y,w,h]=liveBox(),x0=x+w+Math.round(12*L.u),W=Math.min(Math.round(w*.92),Math.floor((L.W-L.bx-x0+4)/places()));return [x0+k*W,y+Math.round(h*.2),W-4,Math.round(h*.8)]};
function dotted(x,y,w,h,k){for(let i=0;i<w;i++)if(i%5<3){dot(x+i,y,CREAM,k);dot(x+i,y+h-1,CREAM,k)}for(let i=0;i<h;i++)if(i%5<3){dot(x,y+i,CREAM,k);dot(x+w-1,y+i,CREAM,k)}}
// the plank the bricks stand on: a lit edge with two brackets. The live brick has its own step, so it reads as a button and not as part of the row
function plank(x,y,w,k){const c=CREAM.map(v=>v*k);rect(x,y,w,1,c);rect(x+1,y+1,w-2,Math.max(1,Math.round(2*L.u)),CREAM.map((v,q)=>v*k*.38+[20,10,34][q]));lightRect(x,y,x+w,y+2,CREAM,.16*k)}
const hop=[];   // the square you just tapped, on its way up into the brick: this is what ties the brick to the grid
function spark(r,s){const [x,y,w,h]=liveBox();hop.push({r,t:clock,a:[(L.x(s)[0]+L.x(s)[1])/2,L.row(r)[0]+10*L.u],b:[x+w*(s+.8)/9.4,y+h*(r+.8)/4.6]})}
function shelf(){const S=ROOM.st(),full=ROOM.any(S.pads),isNew=full&&!ROOM.isKept(),[x,y,w,h]=liveBox(),b=bouncing(),sh=clock-shakeT<.4?Math.round(Math.sin((clock-shakeT)*50)*3):0,s=playing?step:-1,n=places(),[X0]=shelfBox(0),e=shelfBox(n-1),base=y+h;
  // the live brick stands up on a thick lip, like a key on a toy piano. Keep it and the lip is pressed flat until there is something new
  const lip=Math.max(3,Math.round(4*L.u));plank(x-2,base+1,w+4,isNew?.95:.45);plank(X0-2,base+1,e[0]+e[2]-X0+4,.62);
  // hands off for a moment: a see-through copy hops over to the empty place, to show what a tap does
  let demo=-1;if(isNew&&S.kept.length<ROOM.MAX&&!F.size&&!flying&&clock-touchT>2.2){const q=((clock-touchT-2.2)%3.4)/.8;if(q<1.35)demo=Math.min(1,q)}
  if(full&&isNew){const catchUp=hop.some(q=>clock-q.t>.2)?2:0,up=lip+Math.round(5*b*L.u+catchUp+(playing?0:2.5*L.u*Math.max(0,Math.sin(clock*4)))),c=CREAM.map((v,q)=>v*.5+[70,50,130][q]*.5);rect(x+1+sh,base-up-1,w-2,up+1,c.map(v=>v*.8));rect(x+2+sh,base-up-1,w-4,1,c);
    beatBrick(rect,x+sh,y-up,w,h,S.pads,1.1,s);lightRect(x,y-up,x+w,base,CREAM,.1+.16*b)}
  else if(!full)dotted(x,y,w,h,.42);   // a dotted box always means: a brick goes here
  for(let k=0;k<n;k++){const [X,Y,W,H]=shelfBox(k),q=S.kept[k];if(!q||(flying&&flying===q.id)){const next=isNew&&k===S.kept.length;dotted(X,Y,W,H,next?(demo>.8?1:.6+.25*Math.sin(clock*6)):.3);continue}const now=JSON.stringify(q.p)===JSON.stringify(S.pads);beatBrick(rect,X,Y-(now?Math.round(3*b*L.u):0),W,H,q.p,now?1.1:.72,now?s:-1,true,clock-keptT<.25&&k===S.kept.length-1?.5:0);if(now)lightRect(X,Y,X+W,Y+H,CREAM,.14)}
  if(demo>=0){const t=shelfBox(S.kept.length),z=demo*demo*(3-2*demo),W=Math.round(w+(t[2]-w)*z),H=Math.round(h+(t[3]-h)*z),X=Math.round(x+(t[0]-x)*z),Y=Math.round(y+(t[1]-y)*z-Math.sin(demo*Math.PI)*(S.kept.length?20:12)*L.u);beatBrick((a,b,c,d,q)=>{for(let j=0;j<d;j++)for(let i=(j+b)&1;i<c;i+=2)rect(a+i,b+j,1,1,q)},X,Y,W,H,S.pads,.8,-1,false,0,rect)}
  for(let i=hop.length-1;i>=0;i--){const q=hop[i],t=Math.min(1,(clock-q.t)/.3),z=t*t*(3-2*t),X=Math.round(q.a[0]+(q.b[0]-q.a[0])*z),Y=Math.round(q.a[1]+(q.b[1]-q.a[1])*z-Math.sin(t*Math.PI)*14*L.u),g=Math.max(2,Math.round((1-t)*4*L.u)+2);rect(X-(g>>1),Y-(g>>1),g,g,INK[q.r]);light(X,Y,9*L.u,INK[q.r],.7);if(t>=1)hop.splice(i,1)}}
let flying=0;const css=a=>a.map(v=>v*L.p);
function keepIt(from){const S=ROOM.st();if(!ROOM.any(S.pads)||ROOM.isKept())return;const was=S.pads.map(r=>[...r]),k=ROOM.keep();if(!k){shakeT=clock;SONG.snap(0,.3);return}const i=S.kept.indexOf(k);flying=k.id;SONG.snap(1,.3);ROOM.throwBrick({p:was,a:css(from||liveBox()),b:css(shelfBox(i)),end(){flying=0;keptT=clock;SONG.snap(4,.45);cheer(shelfBox(i),was)}})}
// a kept beat is a find, so it gets a small cheer: its own squares burst out of the brick, and the buddies who play it jump and sing
function cheer([x,y,w,h],p){p.forEach((l,r)=>{if(!l.some(Boolean))return;hit(r,-1);l.forEach((v,s)=>{if(v)for(let k=0;k<2;k++){const a=(s-3.5)/3.5+(k-.5)*.35;junk.push({r,x:x+w*(s+.5)/8,y:y+h*.3,w:k?3:2,h:k?3:2,vx:a*95*L.u,vy:-(120+40*((s*7+r*5+k*3)%4))*L.u})}})});lightRect(x-4,y-4,x+w+4,y+h+4,CREAM,1)}
function tapShelf(x,y){if(ROOM.way()!=='shelf')return false;const [X,Y,W,H]=liveBox();if(y<Y-6||y>Y+H+6)return false;if(x<X+W+6){keepIt();return true}for(let k=0;k<places();k++){const [a,,w]=shelfBox(k);if(x>=a-2&&x<a+w+2){const q=ROOM.st().kept[k];if(q){SONG.snap(2,.3);ROOM.openBeat(q.id);for(let r=0;r<4;r++)pulse[r]=clock}else keepIt();return true}}return false}
// way 3: the whole grid is one brick, with studs on top and a lip underneath
function bigBrick(){if(ROOM.way()!=='carry'||fold)return;const x0=L.x(0)[0]-3,x1=L.x(7)[1]+3,y0=L.top-3,y1=L.row(3)[1]+3,n=6,w=Math.round((x1-x0)/14),g=(x1-x0-n*w)/(n+1),full=ROOM.any(ROOM.st().pads),k=full?.62+.25*bouncing():.26,h=Math.round(5*L.u),C=CREAM.map(v=>v*k);for(let i=0;i<n;i++)rect(Math.round(x0+g*(i+1)+w*i),y0-h-1,w,h,C.map(v=>v*.8));rect(x0,y0-1,x1-x0,1,C);rect(x0,y1,x1-x0,3,C.map(v=>v*.6));rect(x0,y0,1,y1-y0,C.map(v=>v*.6));rect(x1-1,y0,1,y1-y0,C.map(v=>v*.6))}
function fall(dt){for(let i=junk.length-1;i>=0;i--){const j=junk[i];j.vy+=900*L.u*dt;j.x+=j.vx*dt;j.y+=j.vy*dt;rect(Math.round(j.x),Math.round(j.y),j.w,j.h,INK[j.r].map(v=>v*.8));if(j.y>L.H)junk.splice(i,1)}}
self.BEATS={grid:()=>css([L.x(0)[0],L.top,L.x(7)[1]-L.x(0)[0],L.row(3)[1]-L.top]),fold(v){fold=v},halt(){quiet();F.clear()},step:()=>playing?step:-1,wake(){touchT=clock},
  // way 3 while hands are off: a see-through brick slides out of the bottom of the grid, to show it can be pulled down
  ghost(t,paint){if(ROOM.way()!=='carry'||fold||paused||!ready2||ROOM.at()!==0||ROOM.moving()||F.size||!ROOM.any(ROOM.st().pads)||clock-touchT<2.5){hintT=clock;return}const p=((clock-hintT)%3.6)/1.5;if(p>1)return;const [x,y,w,h]=BEATS.grid(),e=p*p*(3-2*p),z=SONG.size(),W=w+(z.w*1.5-w)*Math.min(1,e*1.6),H=h+(z.h*1.5-h)*Math.min(1,e*1.6);paint(x+(w-W)/2+w*.26*Math.min(1,e*1.6),y+(h-H)*.6+(L.h-y-h*.6)*e*.9,W,H,.5*Math.sin(p*Math.PI))},
  peek:()=>({L,playing,step,css,live:css(liveBox()),shelf:[0,1,2,3,4,5].map(k=>css(shelfBox(k))),cell:(r,s)=>css([(L.x(s)[0]+L.x(s)[1])/2,(L.row(r)[0]+L.row(r)[1])/2])})};let ready2=false;
function follow(){playing=!!timer;const t=PS().tempo;if(Math.round(tf)!==t)tf=t;tempo=t;
  const s=playing?stepNow():-1;if(s!==step){step=s;if(s>=0){stepAt=clock;for(let r=0;r<SET.n;r++)if(on(r,s))hit(r,s)}}}
// ---------- bottom bar: same drawing as Paint's, on a sharper layer ----------
const bc=document.createElement('canvas'),g=bc.getContext('2d');let barKey='',barTop=0;
const Y0=507,Y1=550,SK=8,BTN=[[8,54,'play'],[172,207,'menu'],[220,248,'bin']],RX=[61,165],rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`,exx=(xb,y)=>xb+SK/(Y1-Y0)*(Y1-y);
function drawBar(){const key=[tempo,playing,cv.width,cv.height,document.fonts.check('8px EPPixel')].join();if(key===barKey)return;barKey=key;
  const d=Math.min(3,L.dpr),sx=L.barK,sy=L.h/563,u=Math.min(sx,sy*1.15),ox=L.barX;barTop=Math.floor(L.h*500/563);const H=L.h-barTop;if(bc.width!==Math.round(L.w*d)||bc.height!==Math.round(H*d)){bc.width=Math.round(L.w*d);bc.height=Math.round(H*d)}
  const X=x=>ox+x*sx,Y=y=>y*sy-barTop;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,L.w,H);const f=(tempo-60)/110,c=Mt.col(tempo);
  const poly=p=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(X(q[0]),Y(q[1])):g.moveTo(X(q[0]),Y(q[1])));g.closePath()},ym=(Y0+Y1)/2,EDGE=CREAM.map(v=>v*.5);
  [[60,170,255],[255,190,40],[255,110,40]].forEach((q,i)=>{g.shadowColor=rgb(q,.9);g.shadowBlur=u*3*d;g.fillStyle=rgb(q);g.fillRect(0,Y(ym-3+i*2),L.w,Math.max(1,2*sy))});g.shadowBlur=0;
  for(const [xa,xb,name] of [...BTN,[RX[0],RX[1],'readout']]){poly([[exx(xa,Y0),Y0],[exx(xb,Y0),Y0],[exx(xb,Y1),Y1],[exx(xa,Y1),Y1]]);g.fillStyle='rgb(10,8,14)';g.fill();g.strokeStyle=rgb(EDGE);g.lineWidth=2*u;g.stroke();if(name==='readout')continue;
    const cx=(exx(xa,ym)+exx(xb,ym))/2,cy=ym,q=name==='play'?[40,230,90]:CREAM.map(v=>v*.85),P=p=>{poly(p.map(([x,y])=>[x+(cy-y)*SK/(Y1-Y0),y]));g.fill()},B=(x,y,w,h)=>P([[cx+x,cy+y],[cx+x+w,cy+y],[cx+x+w,cy+y+h],[cx+x,cy+y+h]]);g.fillStyle=rgb(q);g.shadowColor=rgb(q,.9);g.shadowBlur=u*4*d;
    if(name==='play'){if(playing){B(-9,-11,6,22);B(3,-11,6,22)}else P([[cx-8,cy-12],[cx-8,cy+12],[cx+12,cy]])}
    if(name==='menu')for(const a of [-12,-3,6])for(const b of [-9,2])B(a,b,6,6);
    if(name==='bin'){P([[cx-8,cy-5],[cx+8,cy-5],[cx+6,cy+12],[cx-6,cy+12]]);B(-11,-10,22,3);B(-3,-13,6,3);g.shadowBlur=0;g.fillStyle='rgb(10,8,14)';for(const x of [-4,0,4])B(x-.8,-1,1.6,10)}g.shadowBlur=0}
  const T1=516,lab=tempo<=72?'CHILL':tempo>=158?'TURBO':'SPEED',lc=c.map(v=>Math.min(255,v*.6+102));g.strokeStyle=rgb(CREAM,.3);g.lineWidth=u;g.beginPath();g.moveTo(X(exx(RX[0],T1+1)+4),Y(T1+1));g.lineTo(X(exx(RX[1],T1+1)-4),Y(T1+1));g.stroke();
  g.setTransform(d,0,-.15*d,d,0,0);g.font=`${7*u}px EPPixel`;g.textBaseline='middle';g.textAlign='right';g.fillStyle=rgb(lc);g.shadowColor=rgb(lc,.8);g.shadowBlur=u*2*d;const ty=Y((Y0+T1)/2+1);g.fillText(lab,X(exx(RX[0],Y0)+50)+ty*.15,ty);
  for(let k=0;k<8;k++){g.fillStyle=rgb(k<Math.round(f*8)?c:c.map(v=>v*.22));g.fillRect(X(exx(RX[0],Y0)+56+k*3.6)+ty*.15,Y(Y0+4),Math.max(1,2.5*sx),Y(T1-3)-Y(Y0+4))}
  g.font=`${21*u}px EPPixel`;g.textAlign='center';g.fillStyle=rgb(c);g.shadowColor=rgb(c,.9);g.shadowBlur=u*5*d;const ny=Y((518+Y1)/2+1);g.fillText(tempo,(X(exx(RX[0],534))+X(exx(RX[1],534)))/2+ny*.15,ny);g.shadowBlur=0;
  if(gl){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T.bar);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bc);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)}}
// the speed bar lives in the same centred box as the bottom bar
const mx=()=>Math.round(L.barX/L.p),Mt=SpeedMeter({fire:()=>1.35,put:(x,y,r,g,b)=>put(x+mx(),y,r,g,b),dot:(x,y,c,k)=>dot(x+mx(),y,c,k),light:(x,y,r,c,k)=>light(x+mx(),y,r,c,k),shine:false,size:()=>[260*L.barK/L.p,L.H],wall:()=>{},bub:()=>{}});
// ---------- WebGL ----------
let gl=null;const T={},FB={},PR={},HEAD=`#version 300 es
precision highp float;precision highp sampler2D;out vec4 o;uniform vec2 size;`,VS=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}`;
const FS={scene:HEAD+`uniform sampler2D uP,uL;uniform float t,gridY;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 q=floor(vec2(gl_FragCoord.x,size.y-gl_FragCoord.y));vec4 b=texelFetch(uP,ivec2(q),0);vec3 a=b.rgb*255.;float y=q.y/size.y,d=mod(q.x+q.y*2.,4.)/4.;vec2 p=q/size.y*vec2(5.,9.);
 float f=n(p+vec2(t*.10,0))*.6+n(p*2.1-vec2(t*.16,t*.03))*.4;f=smoothstep(.36,.86,f)*exp(-pow((y-.42)/.22,2.));f=floor(f*12.+d)/12.;float g=b.a>.5?.45:1.;
 a+=mix(vec3(40,44,150),vec3(176,40,140),smoothstep(.25,.6,n(p*.6+9.)))*f*.36*g;
 vec3 l=texture(uL,vec2(q.x+.5,size.y-q.y-.5)/size*vec2(1,-1)+vec2(0,1)).rgb;a+=floor((l*255.*(.2+.3*f)*g)/6.+d)*6.;   // the fog catches the light of each hit
 a*=1.-.55*smoothstep(.80,.86,y);o=vec4(min(a,vec3(240))/255.,1);}`,
blur:HEAD+`uniform sampler2D uT;uniform vec2 d;void main(){vec2 u=gl_FragCoord.xy/size;vec3 c=texture(uT,u).rgb*.2;for(int i=1;i<5;i++){float w=i==1?.17:i==2?.12:i==3?.075:.035;c+=(texture(uT,u+d*float(i)).rgb+texture(uT,u-d*float(i)).rgb)*w;}o=vec4(c,1);}`,
glass:HEAD+`uniform sampler2D uS,uI,uA,uB,uC,uBar;uniform vec2 res;uniform float barY,k,gx;uniform vec4 hits[8];
float band(float x){return floor(x)*.34+min(fract(x),.34);}
vec3 at(vec2 p){ivec2 q=ivec2(clamp(floor(p),vec2(0),size-1.));vec4 k=texelFetch(uI,q,0);vec3 s=texelFetch(uS,ivec2(q.x,int(size.y)-1-q.y),0).rgb;return k.a>.5?k.rgb:s+k.rgb*(1.-s*.6);}
void main(){vec2 n=vec2(gl_FragCoord.x/res.x,1.-gl_FragCoord.y/res.y)*2.-1.;float r=n.x*n.x*.6+n.y*n.y*.4;vec2 m=n*(1.+.022*r);if(abs(m.x)>1.||abs(m.y)>1.){o=vec4(0,0,0,1);return;}
 vec2 v=(m+1.)*.5,p=v*size,dp=vec2(0);float lift=0.;
 for(int i=0;i<8;i++){vec4 q=hits[i];if(q.w<=0.)continue;vec2 e=p-q.xy;float D=length(e)+.01,R=q.z*560.*k,g=exp(-pow((D-R)/(42.*k),2.))*exp(-R/(330.*k))*q.w;dp+=e/D*g*3.2*k;lift+=g;}
 float keep=smoothstep(gx-4.,gx+6.,p.x);keep=mix(.25,1.,keep)*(1.-smoothstep(.785,.81,v.y));dp*=keep;dp+=vec2(.33,0);
 vec3 c=vec3(at(p-dp).r,at(p).g,at(p+dp).b);vec3 g1=texture(uA,v).rgb,g2=texture(uB,v).rgb,g3=texture(uC,v).rgb;float solid=texelFetch(uI,ivec2(clamp(floor(p),vec2(0),size-1.)),0).a;c+=(g1*.62+g2*.5+g3*.55)*(solid>.95?.42:solid>.5?.08:1.);c*=1.+.16*min(lift,1.)*keep;
 float by=(v.y-barY)/(1.-barY);if(by>0.){vec2 e=vec2(v.x,by),z=vec2(.0012,0);vec4 b=texture(uBar,e);c=c*(1.-b.a)+vec3(texture(uBar,e+z).r,b.g,texture(uBar,e-z).b)*1.12;}
 float M=max(c.r,max(c.g,c.b));if(M>1.)c=mix(c/M,vec3(1),min((M-1.)*.28,.42));   // too bright turns hot, but keeps its colour
 float fw=max(fwidth(p.y),1e-3),dk=(band(p.y+fw*.5)-band(p.y-fw*.5))/fw,lum=dot(c,vec3(.3,.5,.2));
 float vg=clamp(1.12-.62*clamp(max(pow(abs(n.x),7.),pow(abs(n.y),14.))+.18*r,0.,1.),0.,1.);
 float gr=fract(sin(dot(floor(gl_FragCoord.xy/2.),vec2(12.9898,78.233)))*43758.5)-.5;
 o=vec4(c*vg*(1.-mix(.36,.2,clamp(lum,0.,1.))*dk)*1.1+gr*.018,1);}`};
function prog(f){const mk=(t,s)=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));return h},p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,VS));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return {p,u}}
function tex(w,h,f){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(w)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return t}
function target(w,h,f){const t=tex(w,h,f),b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {t,b,w,h}}
function initGL(){gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:!!self.BEATS_TEST});if(!gl)return false;gl.bindVertexArray(gl.createVertexArray());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);for(const k in FS)PR[k]=prog(FS[k]);return true}
const up=(t,w,h,a)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a)};
function sizeGL(){for(const k in T)gl.deleteTexture(T[k]);for(const k in FB){gl.deleteTexture(FB[k].t);gl.deleteFramebuffer(FB[k].b)}
  T.ink=tex(L.W,L.H,gl.NEAREST);T.back=tex(L.W,L.H,gl.NEAREST);T.glow=tex(L.gw,L.gh,gl.LINEAR);T.bar=tex(0,0,gl.LINEAR);up(T.back,L.W,L.H,bgPix);
  FB.s=target(L.W,L.H,gl.NEAREST);FB.a=target(L.gw,L.gh,gl.LINEAR);FB.b=target(L.gw,L.gh,gl.LINEAR);const w=L.gw>>1,h=L.gh>>1;for(const k of 'cdef')FB[k]=target(w,h,gl.LINEAR)}
function pass(p,to,texs,un){const q=PR[p];gl.useProgram(q.p);gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.b:null);gl.viewport(0,0,to?to.w:cv.width,to?to.h:cv.height);let i=0;for(const k in texs){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texs[k]);gl.uniform1i(q.u[k],i++)}for(const k in un){const v=un[k];v instanceof Float32Array?gl.uniform4fv(q.u[k+'[0]'],v):v.length?gl.uniform2f(q.u[k],v[0],v[1]):gl.uniform1f(q.u[k],v)}gl.drawArrays(gl.TRIANGLES,0,3)}
const HU=new Float32Array(32);
function render(){up(T.ink,L.W,L.H,I);up(T.glow,L.gw,L.gh,G);const bl=(f,t,x,y)=>pass('blur',t,{uT:f},{size:[t.w,t.h],d:[x/t.w,y/t.h]});
  bl(T.glow,FB.a,1,0);bl(FB.a.t,FB.b,0,1);bl(FB.b.t,FB.c,1.3,0);bl(FB.c.t,FB.d,0,1.3);bl(FB.d.t,FB.e,2.6,0);bl(FB.e.t,FB.f,0,2.6);bl(FB.f.t,FB.e,3.6,0);bl(FB.e.t,FB.f,0,3.6);
  pass('scene',FB.s,{uP:T.back,uL:FB.f.t},{size:[L.W,L.H],t:clock,gridY:L.top});
  HU.fill(0);let k=0;for(let i=hits.length-1;i>=0&&k<8;i--){const h=hits[i],a=clock-h.t;if(a>.75)break;HU.set([h.x,h.y,a,1-a/.75],k++*4)}
  pass('glass',null,{uS:FB.s.t,uI:T.ink,uA:FB.b.t,uB:FB.d.t,uC:FB.f.t,uBar:T.bar},{size:[L.W,L.H],res:[cv.width,cv.height],barY:barTop/L.h,k:L.u,gx:L.x(0)[0],hits:HU})}
// ---------- touch ----------
const F=new Map();let paused=false;
function at(e){const nx=(e.clientX-$('stage').offsetLeft)/L.w*2-1,ny=e.clientY/L.h*2-1,k=1+.022*(nx*nx*.6+ny*ny*.4);return [(nx*k+1)/2*L.W,(ny*k+1)/2*L.H]}
function cell(x,y){for(let r=0;r<SET.n;r++){const [a,b]=L.row(r);if(y<a-3||y>b+3)continue;if(x<L.x(0)[0]-4)return{r,s:-1};for(let s=0;s<8;s++){const [c,d]=L.x(s);if(x>=c-3&&x<=d+3)return{r,s}}}return null}
const barAt=(x,y)=>{const ux=(x*L.p-L.barX)/L.barK,uy=y/L.H*563;if(uy<Y0-5)return null;for(const [a,b,n] of BTN)if(ux>=a-3&&ux<=b+SK+3)return n;return null};
function setTempo(x){tf=Mt.at(x-mx());SONG.setTempo(Math.round(tf))}
cv.addEventListener('pointerdown',e=>{if(paused||ROOM.moving()||ROOM.at())return;SONG.on();touchT=clock;const [x,y]=at(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(x>L.W-56/L.p&&y<(62+PZ)/L.p){setPause(true);return}if(tapShelf(x,y))return;const c=cell(x,y);
  if(c){if(c.s<0){sing(c.r);hit(c.r,-1);return}const p=ROOM.st().pads[c.r];if(!p)return;p[c.s]^=1;if(p[c.s]){sing(c.r);hit(c.r,c.s);spark(c.r,c.s)}if(ROOM.way()==='carry')F.set(e.pointerId,{k:'grid',x,y,c});ROOM.changed();return}
  if(ROOM.way()==='carry'&&y>L.top-14*L.u&&y<L.bot+3){F.set(e.pointerId,{k:'grid',x,y});return}
  const uy=y/L.H*563;if(uy>456&&uy<503){F.set(e.pointerId,{k:'meter'});setTempo(x);return}const b=barAt(x,y);if(b)F.set(e.pointerId,{k:b})});
cv.addEventListener('pointermove',e=>{const f=F.get(e.pointerId);if(!f)return;const [x,y]=at(e);if(f.k==='meter')setTempo(x);
  if(f.k==='grid'&&y-f.y>20*L.u&&y-f.y>Math.abs(x-f.x)){if(f.c){ROOM.st().pads[f.c.r][f.c.s]^=1;f.c=null}F.delete(e.pointerId);if(!ROOM.lift(e,e.clientX,e.clientY)){shakeT=clock}}});
function lift(e){SONG.on();const f=F.get(e.pointerId);if(!f)return;F.delete(e.pointerId);if(e.type!=='pointerup')return;const [x,y]=at(e);if(barAt(x,y)!==f.k)return;if(f.k==='play')act('play');if(f.k==='bin')act('clear');if(f.k==='menu'){SONG.snap(3);ROOM.go(1)}}
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
let resume=false;function setPause(v){if(v===paused)return;paused=v;$('pmenu').classList.toggle('on',v);if(v){resume=playing;if(playing)act('play');F.clear()}else if(resume&&!timer)act('play')}
$('pcont').onclick=()=>setPause(false);$('pclear').onclick=()=>{act('clear');setPause(false)};$('pchan').onclick=()=>{resume=false;setPause(false);ROOM.go(1)};
// ---------- each frame ----------
let then=0,noGL=false;function draw(dt){clock+=dt;follow();I.fill(0);G.fill(0);sky();shelf();bigBrick();Mt.draw(dt,tf,[...F.values()].some(f=>f.k==='meter'));steps();fall(dt);buddies();drawBar();if(ROOM.way()!=='carry'&&!fold&&clock-touchT>1.6&&(ROOM.way()==='follow'?ROOM.any(ROOM.st().pads):ROOM.st().kept.length&&ROOM.isKept())){const k=.35+.35*Math.sin(clock*4),x=(L.barX+194*L.barK)/L.p;for(let i=-16;i<=16;i+=4)light(x+i*L.barK/L.p,528*L.u,8*L.u,CREAM,k)}if(!noGL)render()}
function frame(ms){requestAnimationFrame(frame);if(!ROOM.seen(0)){then=ms;return}const dt=clamp((ms-then)/1000,0,.05);then=ms;if(!paused)draw(dt)}
async function start(){if(!initGL()){$('err').style.display='grid';return}
  await document.fonts.load('8px EPPixel').catch(()=>{});
  for(const k of ['phone','pad']){const im=new Image();im.src=`beats-bg-${k}.jpg`;await im.decode();plate[k]=im}
  for(let i=0;i<8;i++){const two=[];for(const k of ['rest','sing']){const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(BUD_ART[k][i]);await im.decode();const c=document.createElement('canvas');c.width=c.height=260;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,260,260);two.push(x.getImageData(0,0,260,260).data)}src.push(two)}
  layout();let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(layout,120)});cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>location.reload());
  ready2=true;if(self.BEATS_TEST)self.BEATS_TEST({L,SET,layout,hits,tick:draw,state:()=>({clock,step,playing,tempo,hits:hits.length})});else requestAnimationFrame(frame)}
start();
}
