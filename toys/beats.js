'use strict';
{
// BEATS, redrawn. Everything, the bottom bar included, is drawn on one grid of big pixels; then one treatment goes over all of it: glow, haze, tape and old-TV glass.
// Shared with Paint: the buddies' art (paint-art.js) and the finished speed bar (paint-meter.js).
// The app underneath plays the sounds, keeps the beat and saves: this page shows it and passes on what the kid taps.
const $=i=>document.getElementById(i),cv=$('c'),P=parent,PS=()=>P.eval('S'),PZ=parseFloat(getComputedStyle($('pz')).paddingTop)||0;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const COL=['#8B7FE8','#2FB6A8','#F07B4F','#E8679A','#5DA9E9','#8CC63F','#F2B233','#A56BD6'].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const INK=[[140,112,255],[52,224,204],[255,138,72],[255,104,172],[92,180,255],[152,226,66],[255,200,56],[178,92,255]];   // the same colours as light
const CREAM=[243,217,176],SET={n:clamp(PS().pads.length,1,8)};
Host.tint(COL);Host.tint(INK);   // row by row, the kid's own buddies in their own colours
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
  const lay=(x,y,c,k,f)=>{if(x<0||x>=L.W||y<0||y>=L.H||k<=0)return;const o=(y*L.W+x)*4;for(let q=0;q<3;q++)bgPix[o+q]=Math.min(255,bgPix[o+q]*(1-k)+c[q]*k);bgPix[o+3]=Math.max(bgPix[o+3],255*f*Math.min(1,k*2.2))};
  for(let r=0;r<SET.n;r++)STYLE[SET.style].off(r,COL[r],lay)}
// ---------- the step squares: flat colour and light only, no edge, no outline. Three ways to draw them, the owner picks ----------
// off(row,colour,lay) paints the empty steps into the backdrop once; on(u,v,w,h,k) says how full a lit step is at each pixel (k is the hit, 1 to 0)
const soft=(x,a)=>{x=clamp(x/a,0,1);return x*x*(3-2*x)},cells=(r,f)=>{const [y0,y1]=L.row(r);for(let s=0;s<8;s++){const [x0,x1]=L.x(s);f(x0,y0,x1,y1)}};
const blob=(x,y,cx,cy,rx,ry)=>Math.pow(Math.pow(Math.abs(x-cx)/rx,3)+Math.pow(Math.abs(y-cy)/ry,3),1/3);
const STYLE={
  lamp:{off:(r,c,lay)=>cells(r,(x0,y0,x1,y1)=>{const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2+2.5,ry=(y1-y0)/2+2.5;for(let y=y0-2;y<=y1+2;y++)for(let x=x0-2;x<=x1+2;x++)lay(x,y,c,.46*soft(1-blob(x,y,cx,cy,rx,ry),.62),.7)}),
    on:(x,y,w,h)=>{const d=blob(x,y,(w-1)/2,(h-1)/2,w/2+.5,h/2+.5);return d>1?0:1}},
  tape:{off:(r,c,lay)=>cells(r,(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0-1;x<=x1+1;x++){const e=soft(Math.min(x-x0+2,x1-x+2),5);lay(x,y,c,((y-y0)%4===1?.62:.1)*e,.5)}}),
    on:(x,y,w,h)=>-(y%4===0&&y>0?.62:1)*(blob(x,y,(w-1)/2,(h-1)/2,w/2+.5,h/2+.8)>1?0:1)},
  ember:{off:(r,c,lay)=>cells(r,(x0,y0,x1,y1)=>{const cx=(x0+x1)/2,cy=(y0+y1)/2,R=Math.min(x1-x0,y1-y0)*.2;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const d=Math.hypot(x-cx,y-cy);if(d<=R+.3)lay(x,y,c,.8,.8);else lay(x,y,c,.24*soft(1-d/(R*3.4),1),.5)}}),
    on:(x,y,w,h)=>{const m=Math.min(w,h)/2,dx=Math.max(0,Math.abs(x-(w-1)/2)-(w/2-m)),dy=Math.max(0,Math.abs(y-(h-1)/2)-(h/2-m)),d=Math.hypot(dx,dy)/m;return d>1?0:1}}};
SET.style=STYLE[self.BEATS_STYLE]?self.BEATS_STYLE:'lamp';
// ---------- pixels ----------
function dot(x,y,c,k=1){x|=0;y|=0;if(x<0||y<0||x>=L.W||y>=L.H)return;const i=(y*L.W+x)*4;for(let q=0;q<3;q++){const v=c[q]*k;if(v>I[i+q])I[i+q]=v>255?255:v}}
function put(x,y,r,g,b){if(x<0||y<0||x>=L.W||y>=L.H)return;const i=(y*L.W+x)*4;I[i]=r;I[i+1]=g;I[i+2]=b;I[i+3]=255}
function rect(x,y,w,h,c){const r=clamp(c[0],0,255),g=clamp(c[1],0,255),b=clamp(c[2],0,255);for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,r,g,b)}
function light(x,y,r,c,k){x/=2;y/=2;r/=2;const a=Math.max(0,Math.floor(x-r)),b=Math.min(L.gw-1,Math.ceil(x+r)),e=Math.max(0,Math.floor(y-r)),f=Math.min(L.gh-1,Math.ceil(y+r));for(let j=e;j<=f;j++)for(let i=a;i<=b;i++){if((i-x)*(i-x)+(j-y)*(j-y)>r*r+.3)continue;const o=(j*L.gw+i)*4;for(let q=0;q<3;q++){const v=Math.min(255,c[q]*k);if(v>G[o+q])G[o+q]=v}}}
function lightRect(x,y,X,Y,c,k){for(let j=Math.max(0,y>>1);j<=Math.min(L.gh-1,Y>>1);j++)for(let i=Math.max(0,x>>1);i<=Math.min(L.gw-1,X>>1);i++){const o=(j*L.gw+i)*4;for(let q=0;q<3;q++){const v=Math.min(255,c[q]*k);if(v>G[o+q])G[o+q]=v}}}
// ---------- hits ----------
const hits=[],flash=Array.from({length:8},()=>new Float32Array(8).fill(-9)),pulse=new Array(8).fill(-9);let clock=0,seedN=1;
function hit(r,s,quiet){const y=(L.row(r)[0]+L.row(r)[1])/2,x=s<0?L.bx+L.bs/2:(L.x(s)[0]+L.x(s)[1])/2;let z=seedN=(seedN*16807+r*97+s)%2147483647;const rnd=()=>{z=(z*16807)%2147483647;return z/2147483647};for(let i=0;i<4;i++)rnd();
  hits.push({r,s,x,y,t:clock,c:INK[r],py:(20+58*(SET.n>1?r/(SET.n-1):.5)+6*(rnd()-.5))*L.u});if(hits.length>48)hits.shift();if(s>=0)flash[r][s]=clock;pulse[r]=clock}
// ---------- the sky is a still pond: each hit drops in at one spot, over the step that played, and its rings spread from that spot at one slow, even speed (drawn in the POND shader) ----------
const LIFE=2.4,drops=()=>{const d=[];for(let i=hits.length-1;i>=0&&d.length<9;i--){const h=hits[i],a=clock-h.t;if(a>LIFE)break;d.push([h.x,h.py,a,Math.pow(1-a/LIFE,.85)*Math.min(1,(9-d.length)/4),h.c,.72+.4*h.py/(84*L.u)])}return d};
function sky(){for(const h of hits){const a=clock-h.t;if(a>.4)continue;const e=Math.pow(1-a/.4,2),n=Math.round(5*L.u);light(h.x,h.py,13*L.u,h.c,e);
  for(let x=-n;x<=n;x++){const v=Math.round(Math.sqrt(n*n-x*x)*.4);for(let y=-v;y<=v;y++)dot(h.x+x,h.py+y,mix(h.c,W1,.55),e*1.1)}}}
// ---------- buddies: the app's own drawings, body and face moving together at 12 pictures a second ----------
const src=[],sprites=new Map(),MOUTH={2:[.655,['##.....##','.##...##.','..#####..','..ooooo..','..ooooo..','...ooo...']],7:[.70,['#...#...#','##.###.##','.###.###.']]};
function sprite(i,w,h,glow,sing){const key=[i,w,h,glow,sing].join();let s=sprites.get(key);if(s)return s;s=new Uint8Array(w*h*4);const d=src[i][sing?1:0],N=260,drop=Host.face(i)===5&&!sing?17:0,c0=INK[i];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let R=0,V=0,B=0,A=0,n=0;const a=Math.floor(x/w*N),b=Math.floor((x+1)/w*N),e=Math.floor(y/h*N),f=Math.floor((y+1)/h*N);for(let j=e;j<f;j++)for(let q=a;q<b;q++){const k=((drop&&q>88&&q<172&&j>158&&j<232?j<158+drop?159:j-drop:j)*N+q)*4,z=d[k+3];R+=d[k]*z;V+=d[k+1]*z;B+=d[k+2]*z;A+=z;n++}
    if(A/n<128)continue;const o=(y*w+x)*4,c=[R/A,V/A,B/A].map((v,q)=>Math.min(255,v+c0[q]*(.10+.09*glow)));s[o]=c[0];s[o+1]=c[1];s[o+2]=c[2];s[o+3]=255}
  if(!sing&&MOUTH[Host.face(i)]&&w>32){const [ty,p]=MOUTH[Host.face(i)],X=Math.round(w/2-4.5),Y=Math.round(h*ty);p.forEach((l,b)=>{for(let a=0;a<9;a++)if(l[a]!=='.'){const o=((Y+b)*w+X+a)*4,q=l[a]==='#'?[246,211,161]:c0;s[o]=q[0];s[o+1]=q[1];s[o+2]=q[2]}})}
  if(sprites.size>700)sprites.clear();sprites.set(key,s);return s}
// how often a face may change is still the owner's call: this is Paint's stand-in rule (sing for two beats, rest as long). The body answers every hit.
const face=Array.from({length:8},()=>({at:-9,free:-9,hold:0,seen:-9}));
function pace(i){const f=face[i],q=pulse[i];if(q===f.seen)return f;f.seen=q;if(clock>=f.free){let h=120/tempo;while(h<.8)h*=2;f.at=clock;f.hold=h;f.free=clock+2*h}return f}
function buddies(){const now=Math.floor(clock*12)/12;for(let i=0;i<SET.n;i++){const f=pace(i),a=clock-pulse[i],p=Math.max(0,Math.floor(a*12)/12),k=a<.5?Math.exp(-6*p):0,sq=k>.02?.24*k*Math.cos(19*p):0,gl_=k>.6?4:k>.35?2:k>.15?1:0;
    const w=Math.round(L.bs*(1+sq*.55)),h=Math.round(L.bs*(1-sq*.8)),[y0,y1]=L.row(i),foot=Math.round((y0+y1)/2+L.bs/2),x=Math.round(L.bx+(L.bs-w)/2),y=foot-h,s=sprite(i,w,h,gl_,clock-f.at<f.hold);
    for(let b=0;b<h;b++)for(let c=0;c<w;c++){const o=(b*w+c)*4;if(s[o+3])put(x+c,y+b,s[o],s[o+1],s[o+2])}
    const g=(.26+.9*k)*(PINK(INK[i])?.6:1),e=2+3*k;lightRect(x-e,y+6,x+1,foot-6,INK[i],g);lightRect(x+w-1,y+6,x+w+e,foot-6,INK[i],g);lightRect(x+6,y-e,x+w-6,y+1,INK[i],g);lightRect(x+6,foot-1,x+w-6,foot+e,INK[i],g)}}
// pink light spreads furthest on this page, so it is held back or it paints its neighbours
const PINK=c=>c[0]>220&&c[2]>130;
// ---------- steps ----------
function steps(){for(let r=0;r<SET.n;r++){const [y0,y1]=L.row(r),h=y1-y0+1;for(let s=0;s<8;s++){if(!on(r,s))continue;const [x0,x1]=L.x(s),w=x1-x0+1,a=clock-flash[r][s],k=a<.45?Math.pow(1-a/.45,1.6):0,c=INK[r];
    const dim=PINK(c)?.36:1,fill=STYLE[SET.style].on,body=mix(c,W1,.12*k);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const f=fill(x,y,w,h,k);if(!f)continue;const o=((y0+y)*L.W+x0+x)*4;
      if(f<0){const m=Math.min(1,-f+.3*k);for(let q=0;q<3;q++)I[o+q]=body[q]*m+Math.max(bgPix[o+q],[27,18,58][q])*(1-m);I[o+3]=130+70*m}   // see-through where it is less than full
      else{const q=body;I[o]=q[0];I[o+1]=q[1];I[o+2]=q[2];I[o+3]=200}}
    lightRect(x0,y0,x1,y1,c,(.5+.4*k)*dim);if(k>.05){for(const [m,v] of [[38,.12],[32,.2],[27,.32],[22,.48]])light((x0+x1)/2,(y0+y1)/2,m*L.u*Math.sqrt(k),c,v*k*dim)}}}
  if(playing&&step>=0){const [x0,x1]=L.x(step),k=1-.45*Math.min(1,(clock-stepAt)/(30/tempo));rect(x0,L.top-7,x1-x0+1,3,[255,242,226].map(v=>v*k));lightRect(x0,L.top-8,x1,L.top-4,[255,226,200],.7*k)}}
// ---------- the app's own beat: it plays the recordings, we light what it plays ----------
let playing=false,tempo=PS().tempo,tf=tempo,step=-1,stepAt=0;
const act=id=>P.document.getElementById(id).onclick(),sing=r=>P.hit(r);
function follow(){playing=!!P.eval('timer');const t=PS().tempo;if(Math.round(tf)!==t)tf=t;tempo=t;
  const s=playing?P.eval('now'):-1;if(s!==step){step=s;if(s>=0){stepAt=clock;for(let r=0;r<SET.n;r++)if(on(r,s))hit(r,s)}}}
// ---------- bottom bar: on the same pixels as everything else, so the same light, haze, grain and tape go over it ----------
let barKey='',barI=null,barG=null,barTop=0;const glyphs=new Map();
const Y0=507,Y1=550,SK=8,BTN=[[8,54,'play'],[172,207,'menu'],[220,248,'bin']],RX=[61,165],PLAY=[40,240,96],exx=(xb,y)=>xb+SK/(Y1-Y0)*(Y1-y);
// one line of the pixel font as a grid of dots
function glyph(t){let m=glyphs.get(t);if(m)return m;const c=document.createElement('canvas');c.width=t.length*8;c.height=8;const x=c.getContext('2d',{willReadFrequently:true});x.font='8px EPPixel';x.textBaseline='top';x.fillStyle='#fff';x.fillText(t,0,0);const d=x.getImageData(0,0,c.width,8).data;m=[];for(let j=0;j<8;j++)for(let i=0;i<c.width;i++)if(d[(j*c.width+i)*4+3]>110)m.push([i,j]);if(document.fonts.check('8px EPPixel'))glyphs.set(t,m);return m}
function drawBar(){const key=[tempo,playing,L.W,L.H,document.fonts.check('8px EPPixel')].join();if(key!==barKey){barKey=key;barTop=Math.floor(L.H*500/563)&~1;const keepI=I,keepG=G;I=new Uint8Array(keepI.length);G=new Uint8Array(keepG.length);paintBar();barI=I.slice(barTop*L.W*4);barG=G;I=keepI;G=keepG}
  I.set(barI,barTop*L.W*4);G.set(barG);
  // play and pause breathe when still and jump with each beat
  const k=playing?.45+.55*Math.exp(-5*(clock-stepAt)):.55+.2*Math.sin(clock*2.4),[x,y]=barAtXY(31,528);for(const [r,v] of [[46,.07],[38,.14],[31,.25],[23,.38],[12,.65]])light(x,y,r*L.u,PLAY,v*k)}
const barAtXY=(x,y)=>[(L.barX+x*L.barK)/L.p+SK/2*L.barK/L.p,y*L.H/563];
function paintBar(){const sx=L.barK/L.p,sy=L.H/563,ox=L.barX/L.p,yy=y=>Math.round(y*sy),y0=yy(Y0),y1=yy(Y1),lean=y=>Math.round(SK*sx*(y1-y)/(y1-y0)),f=(tempo-60)/110,c=Mt.col(tempo);
  const px=(x,y,q,a=135)=>{if(x<0||y<0||x>=L.W||y>=L.H)return;const i=(y*L.W+x)*4;I[i]=clamp(q[0],0,255);I[i+1]=clamp(q[1],0,255);I[i+2]=clamp(q[2],0,255);I[i+3]=a};
  const glow=(x,y,q,k)=>{const i=((y>>1)*L.gw+(x>>1))*4;if(i<0||x<0||x>=L.W||i>=G.length)return;for(let z=0;z<3;z++)G[i+z]=Math.max(G[i+z],Math.min(255,q[z]*k))};
  // a lit shape: hot in the middle, its own colour at the edge, light all round
  const lit=(set,q,hot,k)=>{const has=new Set(set.map(([x,y])=>y*4096+x));for(const [x,y] of set){const inside=has.has(y*4096+x-1)&&has.has(y*4096+x+1)&&has.has((y-1)*4096+x)&&has.has((y+1)*4096+x);px(x,y,inside?mix(q,[255,255,240],hot):q);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)glow(x+a,y+b,q,k)}};
  const ym=yy((Y0+Y1)/2),th=Math.max(1,Math.round(2*sy));[[60,170,255],[255,190,40],[255,110,40]].forEach((q,i)=>{for(let j=0;j<th;j++)for(let x=0;x<L.W;x++){px(x,ym+(i-1)*th+j-(th>>1),q.map(v=>v*.92));glow(x,ym+(i-1)*th+j,q,.62)}});
  for(const [xa,xb,name] of [...BTN,[RX[0],RX[1],'readout']]){const a=Math.round(ox+xa*sx),b=Math.round(ox+xb*sx),q=name==='play'?PLAY:name==='readout'?c:[255,206,140],cy=(y0+y1)>>1;
    for(let y=y0;y<=y1;y++){const d=lean(y);for(let x=a+d;x<=b+d;x++){const rim=y===y0||y===y1||x===a+d||x===b+d;px(x,y,rim?mix([64,48,110],q,.38):[24,15,46].map((v,z)=>v+q[z]*(name==='play'?.05+.24*Math.max(0,1-Math.hypot(x-(a+b)/2-SK/2*sx,y-cy)/(34*sy)):.05)));if(!rim)glow(x,y,[0,0,0],0);else glow(x,y,q,.1)}}
    if(name==='readout')continue;
    const cx=(a+b)/2,s=Math.min(sx,sy*1.15),set=[],block=name==='menu',B=(x,y,w,h)=>{const W=Math.max(1,Math.round(w*s)),H=Math.max(1,Math.round(h*s)),X=Math.round(cx+x*s),Y=Math.round(cy+y*s);const z=block?lean(Y+(H>>1)):0;for(let j=0;j<H;j++)for(let i=0;i<W;i++)set.push([X+i+(block?z:lean(Y+j)),Y+j])};
    if(name==='play'){if(playing){B(-9,-11,7,22);B(3,-11,7,22)}else{const h=Math.round(12*s);for(let j=-h;j<=h;j++){const w=Math.round(20*s*(1-Math.abs(j)/(h+.5)));for(let i=0;i<w;i++)set.push([Math.round(cx-7*s)+i+lean(cy+j),cy+j])}}lit(set,q,.72,1)}
    if(name==='menu'){for(const x of [-12,-3,6])for(const y of [-9,2])B(x,y,6,7);lit(set,q,.45,.42)}
    if(name==='bin'){const cut=new Set();for(const x of [-4,0,4]){const X=Math.round(cx+x*s);for(let j=Math.round(-1*s);j<=8*s;j++)cut.add((cy+j)*4096+X+lean(cy+j))}const top=Math.round(-5*s),h=Math.round(17*s);for(let j=0;j<h;j++){const w=Math.round((8-2*j/h)*s);for(let i=-w;i<=w;i++){const X=Math.round(cx)+i+lean(cy+top+j),Y=cy+top+j;if(!cut.has(Y*4096+X))set.push([X,Y])}}B(-10,-10,21,3);B(-3,-12,7,3);lit(set,q,.35,.42)}}
  // the readout: word, eight small lights, and the big number in the speed's colour
  const mid=(ox+(RX[0]+RX[1])/2*sx),lab=tempo<=72?'CHILL':tempo>=158?'TURBO':'SPEED',big=Math.max(1,Math.round(2.9*Math.min(sx,sy))),sm=Math.max(1,Math.round(.9*Math.min(sx,sy))),pitch=3*sm,wide=40*sm+4*sm+8*pitch;
  const write=(t,x,y,k)=>glyph(t).flatMap(([i,j])=>{const o=[];for(let b=0;b<k;b++)for(let a=0;a<k;a++)o.push([x+i*k+a+lean(y+j*k+b),y+j*k+b]);return o}),X=Math.round(mid-wide/2),ly=y0+Math.round(3*sy);
  lit(write(lab,X,ly,sm),mix(c,W1,.35),0,.4);
  for(let k=0;k<8;k++)for(let j=0;j<6*sm;j++)for(let i=0;i<pitch-sm;i++){const x=X+44*sm+k*pitch+i+lean(ly+j),on=k<Math.round(f*8);px(x,ly+j,on?c:mix([40,28,72],c,.12));if(on)glow(x,ly+j,c,.5)}
  const t=String(tempo),h=8*big,top=ly+8*sm,ny=Math.round((top+y1-h)/2)+(big>1?1:0);lit(write(t,Math.round(mid-t.length*4*big),ny,big),c,.5,.85)}
// the speed bar lives in the same centred box as the bottom bar
const mx=()=>Math.round(L.barX/L.p),Mt=SpeedMeter({fire:()=>1.35,put:(x,y,r,g,b)=>put(x+mx(),y,r,g,b),dot:(x,y,c,k)=>dot(x+mx(),y,c,k),light:(x,y,r,c,k)=>light(x+mx(),y,r,c,k),shine:false,even:true,unlit:[70,58,132],ballGlow:.6,size:()=>[260*L.barK/L.p,L.H],wall:()=>{},bub:()=>{}});
// ---------- WebGL ----------
let gl=null;const T={},FB={},PR={},HEAD=`#version 300 es
precision highp float;precision highp sampler2D;out vec4 o;uniform vec2 size;`,VS=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}`;
// water: a drop lands, a crest runs out at one speed with two smaller ones behind it, flattened because we look across the pond. Where rings cross, the brighter keeps its colour
const POND=`uniform vec4 drop[18],tint[18];uniform float ku,gridY;uniform vec2 quiet;
vec3 pond(vec2 q,out vec2 bend){bend=vec2(0);vec3 c=vec3(0);float top=0.;if(q.y>gridY+70.*ku)return c;
 for(int i=0;i<18;i++){vec4 d=drop[i];if(d.w<=0.)continue;float z=tint[i].w*ku;vec2 e=(q-d.xy)*vec2(1.,2.6);float D=length(e)+.01,R=(4.+40.*d.z)*z,b=(R-D)/(15.*z);if(b<-.5||b>3.2)continue;
  float w=cos(6.2832*b),v=smoothstep(-.5,-.05,b)*exp(-max(b,0.)*1.05)*d.w;bend+=e/D*w*v*vec2(2.4,1.);v*=pow(max(w,0.),1.5);if(v>top){top=v;c=mix(tint[i].rgb,vec3(1),.3*v);}}
 float far=smoothstep(gridY-2.,gridY-16.*ku,q.y),calm=smoothstep(8.,34.,length((q-quiet)*vec2(1,1.2))/ku);return c*top*mix(.16,1.,far)*mix(.25,1.,calm);}
`,FS={scene:HEAD+POND+`uniform sampler2D uP,uL;uniform float t,barY;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 q=floor(vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)),bend;vec3 wave=pond(q,bend);ivec2 at=ivec2(clamp(q+bend*step(q.y,gridY-8.),vec2(0),size-1.));vec4 b=texelFetch(uP,at,0);vec3 a=b.rgb*255.;float y=q.y/size.y,d=mod(q.x+q.y*2.,4.)/4.;vec2 p=q/size.y*vec2(4.,8.);
 float f=n(p+vec2(t*.07,0))*.6+n(p*2.1-vec2(t*.11,t*.03))*.4,floorFog=smoothstep(barY-.13,barY+.05,y);
 f=smoothstep(.28,.86,f)*(.55+.45*exp(-pow((y-.42)/.25,2.)))+floorFog*(.22+.4*n(p*vec2(.8,1.6)+vec2(-t*.16,0)));f=floor(f*14.+d)/14.;float g=1.-.55*b.a;
 a=mix(a,max(a,vec3(27,18,58)),.85);                                    // nothing on this page is black: the dark is indigo
 a+=mix(vec3(44,44,160),vec3(150,44,150),smoothstep(.25,.65,n(p*.6+9.)))*f*.40*g;
 vec3 l=texture(uL,vec2(q.x+.5,size.y-q.y-.5)/size*vec2(1,-1)+vec2(0,1)).rgb;a+=floor((l*255.*(.2+.3*f+.28*floorFog)*g)/5.+d)*5.;   // the haze catches the light of each hit, and of the bar
 a+=floor(wave*265.*g/9.+d)*9.;o=vec4(min(a,vec3(250))/255.,1);}`,
// the pond's rings give off light too
lamp:HEAD+POND+`uniform sampler2D uT;void main(){vec2 q=vec2(gl_FragCoord.x,gl_FragCoord.y)*2.,bend;o=vec4(max(texture(uT,gl_FragCoord.xy/size).rgb,pond(q,bend)*.8),1);}`,
blur:HEAD+`uniform sampler2D uT;uniform vec2 d;void main(){vec2 u=gl_FragCoord.xy/size;vec3 c=texture(uT,u).rgb*.2;for(int i=1;i<5;i++){float w=i==1?.17:i==2?.12:i==3?.075:.035;c+=(texture(uT,u+d*float(i)).rgb+texture(uT,u-d*float(i)).rgb)*w;}o=vec4(c,1);}`,
// drawing over backdrop, still on the pixel grid
join:HEAD+`uniform sampler2D uS,uI;void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 k=texelFetch(uI,q,0);vec3 s=texelFetch(uS,ivec2(q.x,int(size.y)-1-q.y),0).rgb;o=vec4(k.a>.5?k.rgb:s+k.rgb*(1.-s*.6),k.a);}`,
// one glass over the whole page: tape (colour that bleeds sideways, lines that slip), light, haze, grain, tube
glass:HEAD+`uniform sampler2D uM,uA,uB,uC;uniform vec2 res;uniform float k,gx,t;uniform vec4 hits[8];
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.);}
float band(float x){return floor(x)*.34+min(fract(x),.34);}
vec4 at(vec2 p){return texelFetch(uM,ivec2(clamp(floor(p),vec2(0),size-1.)),0);}
const vec3 Y=vec3(.3,.55,.15);
void main(){vec2 n=vec2(gl_FragCoord.x/res.x,1.-gl_FragCoord.y/res.y)*2.-1.;float r=n.x*n.x*.6+n.y*n.y*.4;vec2 m=n*(1.+.022*r);if(abs(m.x)>1.||abs(m.y)>1.){o=vec4(0,0,0,1);return;}
 vec2 v=(m+1.)*.5,p=v*size,dp=vec2(0);float lift=0.,f12=floor(t*12.);
 for(int i=0;i<8;i++){vec4 q=hits[i];if(q.w<=0.)continue;vec2 e=p-q.xy;float D=length(e)+.01,R=q.z*300.*k,g=exp(-pow((D-R)/(34.*k),2.))*exp(-R/(200.*k))*q.w;dp+=e/D*g*1.2*k;lift+=g;}
 float keep=smoothstep(gx-4.,gx+6.,p.x)*(1.-smoothstep(.785,.81,v.y));p-=dp*keep;
 // tape: every line sits a hair off, a worn stretch rolls through now and then, and the last lines at the foot tear
 float row=floor(p.y),faces=mix(1.,.25,step(gx*.0+v.y,.80)*step(.185,v.y)),roll=(fract(t/7.)*1.5-.25)*size.y,worn=exp(-pow((row-roll)/(7.*k),2.)),foot=smoothstep(size.y-9.*k,size.y,row);
 p.x+=(h(vec2(row,f12))-.5)*.28*faces+worn*faces*(1.+2.2*h(vec2(row,f12+7.)))+foot*foot*(7.+5.*h(vec2(row,f12)))*k;
 vec4 own=at(p);vec3 c=own.rgb;float lum=dot(c,Y);vec3 tint=c-lum,run=vec3(0);
 for(int i=-2;i<6;i++){vec3 q=at(p-vec2(float(i)*1.15*k,0)).rgb;run+=(q-dot(q,Y))*(i<0?.09:.15-.012*float(i));}
 float a=length(tint),b=length(run);if(b>a)c=max(c,lum+run*.8);                    // colour runs out of bright things, never darkens or drains them, so no edges
 float solid=own.a;vec3 g1=texture(uA,v).rgb,g2=texture(uB,v).rgb,g3=texture(uC,v).rgb;float bar=smoothstep(.86,.89,v.y);
 c+=(g1*.62+g2*.55+g3*(.62+.22*bar))*(solid>.95?.42:mix(1.,.08,smoothstep(.62,.78,solid)));c*=1.+.12*min(lift,1.)*keep;
 float M=max(c.r,max(c.g,c.b));if(M>1.)c=mix(c/M,vec3(1),min((M-1.)*.28,.42));   // too bright turns hot, but keeps its colour
 c+=vec3(.016,.008,.034)*(1.-M);
 float dash=step(.982,h(vec2(floor(p.x/7.)+f12*3.,row)))*(worn*faces+foot*.6);c*=1.+worn*.35*faces;c+=dash*vec3(.34,.32,.42)*step(.5,faces+foot);
 float fw=max(fwidth(v.y*size.y),1e-3),yy=v.y*size.y,dk=(band(yy+fw*.5)-band(yy-fw*.5))/fw;lum=clamp(dot(c,Y),0.,1.);
 float vg=clamp(1.12-.62*clamp(max(pow(abs(n.x),7.),pow(abs(n.y),14.))+.18*r,0.,1.),0.,1.);
 vec2 gp=floor(gl_FragCoord.xy/max(1.,floor(res.x/size.x*.5)));float g0=h(gp+f12*17.3)-.5,g9=h(gp*.5+f12*9.1+40.)-.5;
 vec3 grain=(vec3(g0)+.35*vec3(g9,-g9*.4,g0*g9))*(.05+.10*smoothstep(0.,.35,lum)*(1.-.55*lum));
 o=vec4(c*vg*(1.-mix(.34,.2,lum)*dk)*1.1+grain*vg,1);}`};
function prog(f){const mk=(t,s)=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));return h},p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,VS));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return {p,u}}
function tex(w,h,f){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(w)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return t}
function target(w,h,f){const t=tex(w,h,f),b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {t,b,w,h}}
function initGL(){gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:!!self.BEATS_TEST});if(!gl)return false;gl.bindVertexArray(gl.createVertexArray());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);for(const k in FS)PR[k]=prog(FS[k]);return true}
const up=(t,w,h,a)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a)};
function sizeGL(){for(const k in T)gl.deleteTexture(T[k]);for(const k in FB){gl.deleteTexture(FB[k].t);gl.deleteFramebuffer(FB[k].b)}
  T.ink=tex(L.W,L.H,gl.NEAREST);T.back=tex(L.W,L.H,gl.NEAREST);T.glow=tex(L.gw,L.gh,gl.LINEAR);up(T.back,L.W,L.H,bgPix);
  FB.s=target(L.W,L.H,gl.NEAREST);FB.m=target(L.W,L.H,gl.NEAREST);FB.l=target(L.gw,L.gh,gl.LINEAR);FB.a=target(L.gw,L.gh,gl.LINEAR);FB.b=target(L.gw,L.gh,gl.LINEAR);const w=L.gw>>1,h=L.gh>>1;for(const k of 'cdef')FB[k]=target(w,h,gl.LINEAR)}
function pass(p,to,texs,un){const q=PR[p];gl.useProgram(q.p);gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.b:null);gl.viewport(0,0,to?to.w:cv.width,to?to.h:cv.height);let i=0;for(const k in texs){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texs[k]);gl.uniform1i(q.u[k],i++)}for(const k in un){const v=un[k];v instanceof Float32Array?q.u[k+'[0]']&&gl.uniform4fv(q.u[k+'[0]'],v):v.length?gl.uniform2f(q.u[k],v[0],v[1]):gl.uniform1f(q.u[k],v)}gl.drawArrays(gl.TRIANGLES,0,3)}
const HU=new Float32Array(32),DR=new Float32Array(72),TI=new Float32Array(72);
function render(){up(T.ink,L.W,L.H,I);up(T.glow,L.gw,L.gh,G);const bl=(f,t,x,y)=>pass('blur',t,{uT:f},{size:[t.w,t.h],d:[x/t.w,y/t.h]});
  DR.fill(0);drops().forEach((d,i)=>{DR.set(d.slice(0,4),i*4);TI.set([d[4][0]/255,d[4][1]/255,d[4][2]/255,d[5]],i*4)});const water={drop:DR,tint:TI,ku:L.u,gridY:L.top,quiet:[L.W-22/L.p,(34+PZ)/L.p]};
  pass('lamp',FB.l,{uT:T.glow},{size:[L.gw,L.gh],...water});bl(FB.l.t,FB.a,1,0);bl(FB.a.t,FB.b,0,1);bl(FB.b.t,FB.c,1.3,0);bl(FB.c.t,FB.d,0,1.3);bl(FB.d.t,FB.e,2.6,0);bl(FB.e.t,FB.f,0,2.6);bl(FB.f.t,FB.e,3.6,0);bl(FB.e.t,FB.f,0,3.6);
  pass('scene',FB.s,{uP:T.back,uL:FB.f.t},{size:[L.W,L.H],t:clock,barY:500/563,...water});
  HU.fill(0);let k=0;for(let i=hits.length-1;i>=0&&k<8;i--){const h=hits[i],a=clock-h.t;if(a>.9)break;HU.set([h.x,h.y,a,1-a/.9],k++*4)}
  pass('join',FB.m,{uS:FB.s.t,uI:T.ink},{size:[L.W,L.H]});
  pass('glass',null,{uM:FB.m.t,uA:FB.b.t,uB:FB.d.t,uC:FB.f.t},{size:[L.W,L.H],res:[cv.width,cv.height],k:L.u,gx:L.x(0)[0],t:clock,hits:HU})}
// ---------- touch ----------
const F=new Map();let paused=false;
function at(e){const nx=(e.clientX-$('stage').offsetLeft)/L.w*2-1,ny=e.clientY/L.h*2-1,k=1+.022*(nx*nx*.6+ny*ny*.4);return [(nx*k+1)/2*L.W,(ny*k+1)/2*L.H]}
function cell(x,y){for(let r=0;r<SET.n;r++){const [a,b]=L.row(r);if(y<a-3||y>b+3)continue;if(x<L.x(0)[0]-4)return{r,s:-1};for(let s=0;s<8;s++){const [c,d]=L.x(s);if(x>=c-3&&x<=d+3)return{r,s}}}return null}
const barAt=(x,y)=>{const ux=(x*L.p-L.barX)/L.barK,uy=y/L.H*563;if(uy<Y0-5)return null;for(const [a,b,n] of BTN)if(ux>=a-3&&ux<=b+SK+3)return n;return null};
function setTempo(x){tf=Mt.at(x-mx());const t=P.document.getElementById('tempo');t.value=Math.round(tf);t.oninput({target:t})}
cv.addEventListener('pointerdown',e=>{if(paused)return;P.ac();const [x,y]=at(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(x>L.W-56/L.p&&y<(62+PZ)/L.p){setPause(true);return}const c=cell(x,y);
  if(c){if(c.s<0){sing(c.r);hit(c.r,-1);return}const p=PS().pads[c.r];if(!p)return;p.beats[c.s]^=1;P.paint();if(p.beats[c.s]){sing(c.r);hit(c.r,c.s)}P.save();return}
  const uy=y/L.H*563;if(uy>456&&uy<503){F.set(e.pointerId,{k:'meter'});setTempo(x);return}const b=barAt(x,y);if(b)F.set(e.pointerId,{k:b})});
cv.addEventListener('pointermove',e=>{const f=F.get(e.pointerId);if(!f)return;const [x,y]=at(e);if(f.k==='meter')setTempo(x)});
function lift(e){P.ac();const f=F.get(e.pointerId);if(!f)return;F.delete(e.pointerId);if(e.type!=='pointerup')return;const [x,y]=at(e);if(barAt(x,y)!==f.k)return;if(f.k==='play')act('play');if(f.k==='bin')act('clear');if(f.k==='menu')Host.channels()}
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);document.addEventListener('touchend',()=>P.ac());document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
let resume=false;function setPause(v){if(v===paused)return;paused=v;$('pmenu').classList.toggle('on',v);if(v){resume=playing;if(playing)act('play');F.clear()}else if(resume&&!P.eval('timer'))act('play')}
$('pcont').onclick=()=>setPause(false);$('pclear').onclick=()=>{act('clear');setPause(false)};$('pchan').onclick=()=>Host.channels();
// ---------- each frame ----------
let then=0,noGL=false;function draw(dt){clock+=dt;follow();I.fill(0);G.fill(0);drawBar();sky();Mt.draw(dt,tf,[...F.values()].some(f=>f.k==='meter'));steps();buddies();if(!noGL)render()}
function frame(ms){requestAnimationFrame(frame);const dt=clamp((ms-then)/1000,0,.05);then=ms;if(!paused)draw(dt)}
async function start(){if(!initGL()){$('err').style.display='grid';return}
  await document.fonts.load('8px EPPixel').catch(()=>{});
  for(const k of ['phone','pad']){const im=new Image();im.src=`../beats-bg-${k}.jpg`;await im.decode();plate[k]=im}
  for(let i=0;i<8;i++){const two=[];for(const k of ['rest','sing']){const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(Host.art(BUD_ART[k],i));await im.decode();const c=document.createElement('canvas');c.width=c.height=260;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,260,260);two.push(x.getImageData(0,0,260,260).data)}src.push(two)}
  layout();let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(layout,120)});cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>location.reload());
  self.beatsStyle=k=>{SET.style=k;layout()};   // until the owner picks one, the sample can flip between the three
  Host.ready();if(self.BEATS_TEST)self.BEATS_TEST({L,SET,layout,hits,tick:draw,dry:v=>{noGL=v},state:()=>({clock,step,playing,tempo,hits:hits.length})});else requestAnimationFrame(frame)}
start();
}
