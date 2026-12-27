// One lightning strike, drawn the way an effects animator draws it. Timing and behaviour were taken frame by frame from the owner's VFX board (vfx-011, 018, 020); every shape here is our own.
// A strike is a handful of separate drawings, each held for 40 ms, never one line that wiggles:
//   0 the tip breaks out of the cloud   1 it is down, whole   2 the peak: thickest, with holes burnt in it   3 the peak eaten away   4 a second, thinner bolt in a new shape
//   5, 6 that one breaks into lozenges, then dots   7 to 10 a last spark on the floor   Splash, rings and the light in the clouds outlive it.
// A drawing is ribbons of [sideways, down, thickness]. Sideways is in bolt heights, down runs 0 (cloud) to 1 (floor). Thick parts outlast thin ones when it burns away.
const STRIKE=(()=>{const R={many:1,STEP:.04,LIFE:1.3};   // many: 18 ground sparks, the owner's pick (B, 27 Dec 2026)

const rn=(a,b=0)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)},STEP=.04;
const TIP=[{r:[[0,0,1.7],[.045,.07,2.2],[-.07,.13,2.6],[-.12,.2,1.5],[.02,.205,1.2],[-.02,.3,1.9],[.05,.35,1],[.035,.43,0]]},{r:[[-.12,.2,1.2],[-.17,.27,0]]},{r:[[.02,.205,.9],[.1,.17,0]]}];
const DOWN=[{r:[[0,0,1.2],[-.05,.09,1.7],[.02,.16,.8],[-.015,.31,1.8],[.1,.36,.9],[.085,.5,1.5],[.19,.57,3.1],[.1,.66,1.1],[.12,.8,2.3],[.03,.87,.9],[0,1,.4]]},
  {r:[[.19,.57,1.8],[.28,.515,0]]},{r:[[-.05,.09,1.1],[-.115,.125,0]]},{r:[[.12,.8,1.5],[.18,.885,0]]},{r:[[-.015,.31,1.1],[-.085,.335,0]]},{r:[[.02,.16,.22],[.075,.21,.2],[.065,.27,.2],[-.02,.29,.2]],h:1},{r:[[.085,.5,.22],[.03,.55,.2],[.045,.64,.2],[.1,.66,.2]],h:1},{r:[[-.015,.31,.22],[-.01,.42,.2],[.04,.46,.2],[.085,.5,.2]],h:1},{r:[[.19,.57,.22],[.215,.68,.2],[.16,.74,.2],[.12,.8,.2]],h:1}];
const PEAK=[{r:[[0,0,2.1],[.03,.055,1.2],[.065,.12,3.3],[-.045,.2,2.2],[-.015,.27,1.2],[-.05,.37,2.9],[-.17,.46,1.9],[-.14,.565,4.2],[-.05,.63,5.4],[.045,.7,2.4],[.01,.82,3.3],[0,1,.8]]},
  {r:[[.065,.12,2],[.18,.175,1.3],[.165,.25,.8],[.27,.33,1.2],[.255,.42,0]]},{r:[[-.14,.565,2],[-.245,.585,0]]},{r:[[.27,.33,.8],[.325,.315,0]]},{r:[[-.17,.46,1.5],[-.25,.415,0]]},{r:[[.045,.7,1.8],[.125,.76,0]]},{r:[[.01,.82,1.7],[-.075,.875,0]]},
  {r:[[-.115,.575,0],[-.075,.61,1.5],[-.03,.645,0]],o:1},{r:[[.035,.09,0],[.052,.13,.8],[.03,.165,0]],o:1},{r:[[-.045,.2,.24],[-.1,.27,.2],[-.085,.35,.2],[-.05,.37,.2]],h:1},{r:[[.165,.25,.22],[.1,.3,.2],[.08,.4,.2],[-.05,.37,.2]],h:1},{r:[[-.05,.63,.22],[-.03,.74,.2],[-.09,.79,.2],[-.05,.86,.2]],h:1}];
const AGAIN=[{r:[[0,0,1.6],[.07,.1,2.4],[-.025,.19,.9],[-.05,.33,3],[.065,.41,1.1],[.045,.54,2.5],[.15,.65,3.2],[.05,.755,1.2],[.065,.87,2.5],[0,1,.5]]},{r:[[-.05,.33,1.6],[-.135,.385,1],[-.15,.47,0]]},{r:[[.15,.65,1.7],[.245,.69,0]]},{r:[[.045,.54,1.3],[-.035,.6,0]]},{r:[[.07,.1,1.2],[.14,.085,0]]},{r:[[.065,.87,1.2],[.14,.93,0]]},
  {r:[[-.05,.33,.22],[-.005,.42,.2],[-.045,.5,.2],[.045,.54,.2]],h:1},{r:[[.045,.54,.22],[.09,.62,.2],[.01,.69,.2],[.05,.755,.2]],h:1},{r:[[.15,.65,.22],[.165,.75,.2],[.11,.8,.2],[.065,.87,.2]],h:1}];
// the last spark has two poses, a leap and a flat crackle, in dots
const SPARK=[[[-7,-26,0],[-10,-15,1.3],[-3,-11,1.8],[-6,-5,.8],[0,0,.6]],[[-16,0,0],[-9,-5,1],[-4,-1,.7],[5,-13,1.7],[12,-3,.9],[21,-6,0]],[[11,-25,0],[5,-17,1.2],[9,-10,1.8],[2,-6,.8],[0,0,.6]],[[-19,-9,0],[-10,-3,.9],[-3,-12,1.6],[4,-1,.8],[11,-4,1],[18,0,0]]];
// solid shapes only, on the dot grid: no soft edges
function quad(q,P,skip){let a=1e9,b=-1e9;for(const p of P){a=Math.min(a,p[1]);b=Math.max(b,p[1])}for(let y=Math.floor(a);y<=b;y++){if(skip&&skip(y))continue;const c=y+.5;let l=1e9,r=-1e9;for(let i=0;i<4;i++){const A=P[i],B=P[(i+1)%4];if((A[1]<=c)!==(B[1]<=c)){const x=A[0]+(B[0]-A[0])*(c-A[1])/(B[1]-A[1]);l=Math.min(l,x);r=Math.max(r,x)}}if(r-l>.35)q.fillRect(Math.round(l),y,Math.max(1,Math.round(r)-Math.round(l)),1)}}
// the drawings are given as a few points. Necks bend, fat elbows stay sharp, and thick and thin are pushed apart
function shape(N,hair){const n=N.length,o=[],sharp=i=>i>0&&i<n-1&&N[i][2]>N[i-1][2]&&N[i][2]>N[i+1][2]&&!hair,T=i=>sharp(i)||!i||i===n-1?null:[(N[i+1][0]-N[i-1][0])*.36,(N[i+1][1]-N[i-1][1])*.36];
  for(let i=0;i<n-1;i++){const A=N[i],B=N[i+1],a=T(i)||[(B[0]-A[0])*.7,(B[1]-A[1])*.7],b=T(i+1)||[(B[0]-A[0])*.7,(B[1]-A[1])*.7],K=6;for(let k=0;k<K;k++){const u=k/K,v=u*u,w=v*u,h1=2*w-3*v+1,h2=w-2*v+u,h3=3*v-2*w,h4=w-v,P=hair?1:B[2]?2.7:1.2,Q=hair?1:A[2]?2.7:1.2;o.push([A[0]*h1+a[0]*h2+B[0]*h3+b[0]*h4,A[1]*h1+a[1]*h2+B[1]*h3+b[1]*h4,Math.max(B[2]?Math.min(A[2],B[2],.75):0,A[2]*Math.pow(1-u,P)+B[2]*Math.pow(u,Q))])}}o.push(N[n-1]);return o}
function ribbon(q,N,add,eat,seed,hair,skip){N=shape(N,hair);const n=N.length,nm=N.map((p,i)=>{const a=N[Math.max(0,i-1)],b=N[Math.min(n-1,i+1)];let x0=p[0]-a[0],y0=p[1]-a[1],x1=b[0]-p[0],y1=b[1]-p[1],l0=Math.hypot(x0,y0)||1,l1=Math.hypot(x1,y1)||1;let nx=-(y0/l0+y1/l1),ny=x0/l0+x1/l1;const l=Math.hypot(nx,ny)||1,k=1/Math.max(.55,l/2*(i&&i<n-1?1:2));return [nx/l*Math.min(k,1.5),ny/l*Math.min(k,1.5)]});
  for(let i=1;i<n;i++){const A=N[i-1],B=N[i],len=Math.hypot(B[0]-A[0],B[1]-A[1]),S=Math.max(2,Math.ceil(len/3)),at=j=>{const u=j/S,w0=A[2]+(B[2]-A[2])*u,bite=eat*(.55+1.9*rn(seed+(i>>1)*31,3));let w=Math.max(0,w0-bite);return [A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,w>0?w/2+add*Math.min(1,w/1.6+.12):0,nm[i-1][0]+(nm[i][0]-nm[i-1][0])*u,nm[i-1][1]+(nm[i][1]-nm[i-1][1])*u]};
    let a=at(0);for(let j=1;j<=S;j++){const b=at(j);if(a[2]||b[2]){if(hair||a[2]+b[2]<1.3){const st=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),1));for(let k=0;k<=st;k++){const y=Math.round(a[1]+(b[1]-a[1])*k/st);if(!skip||!skip(y))q.fillRect(Math.round(a[0]+(b[0]-a[0])*k/st),y,1,1)}}if(!hair)quad(q,[[a[0]+a[3]*a[2],a[1]+a[4]*a[2]],[b[0]+b[3]*b[2],b[1]+b[4]*b[2]],[b[0]-b[3]*b[2],b[1]-b[4]*b[2]],[a[0]-a[3]*a[2],a[1]-a[4]*a[2]]],skip)}a=b}}}
// light in the clouds: one swell and a long fall, so a strike is one flash and never a flicker
const LIGHT=[.3,.8,1,.9,.74,.6,.48,.38,.3,.23,.17,.12,.08,.05,.03],light=u=>u<0?0:LIGHT[Math.floor(u/STEP)]||0;
// ground sparks. Learned from the board (004, 039, 050): they leave as long streaks in a low fan, the streak breaks to a dash and then a dot as they slow,
// they skip once or twice off the wet floor, going flat for a moment where they touch, and they die by shrinking, never by fading
function sparks(q,{x1,y1,t,seed,a,C},k){const u=Math.floor(t/STEP+.001)*STEP,N=R.many?18:9;q.globalAlpha=1;
  for(let j=0;j<N;j++){const second=j%4===3,b=u-(second?.16:.04)-(j%3)*.012;if(b<0)continue;const life=(j%6!==2?.34:.26)+rn(seed+j,51)*.36;if(b>life)continue;
    const side=j%2?1:-1,low=j%6!==2,an=low?.14+rn(seed+j,52)*.42:.75+rn(seed+j,52)*.3,sp=(low?215+rn(seed+j,53)*170:170+rn(seed+j,53)*150)*k*(second?.75:1);let x=side*(low?9:5)*k,y=0,vx=Math.cos(an)*sp*side,vy=-Math.sin(an)*sp,hit=-1,skips=0;const T=[[x,0]],dt=.01;
    for(let z=0;z<b;z+=dt){vx*=1-3.4*dt;vy=vy*(1-1.2*dt)+560*k*dt;x+=vx*dt;y+=vy*dt;if(y>0){y=0;if(skips<2&&vy>26*k){vy*=-.55;vx*=.75;hit=z;skips++}else{vy=0;vx*=.8}}T.push([x,y])}
    const left=1-b/life,v=Math.hypot(vx,vy),n=T.length-1,len=Math.min(n,Math.max(0,Math.round(v/(40*k)*Math.min(1,left*1.6)))),c=b<.13&&y<-2&&!second?C.core:left>.3?C.mid:C.hug,ground=y>-.6&&(b-hit<.06||v<40*k);
    const X=p=>Math.round(x1+p[0]),Y=p=>Math.round(y1+p[1]+(j%5-2)*k);
    // the tail is the path it really took, one dot wide and a shade cooler
    q.fillStyle=left>.62?C.mid:C.hug;for(let z=n-len;z<n;z++){const A=T[z],B=T[z+1],st=Math.ceil(Math.max(Math.abs(B[0]-A[0]),Math.abs(B[1]-A[1]),1));for(let w=0;w<st;w++)q.fillRect(X([A[0]+(B[0]-A[0])*w/st,0]),Y([0,A[1]+(B[1]-A[1])*w/st]),1,1)}
    q.fillStyle=c;const P=T[n],big=k>.6&&left>.45&&j%3===0;if(ground&&left>.2)q.fillRect(X(P)-2,Y(P),left>.5?5:3,1);else{q.fillRect(X(P),Y(P),big?2:1,big?2:1);if(len>2)q.fillRect(X(T[n-1]),Y(T[n-1]),1,1)}
    // each touch leaves a wink of light on the water
    if(hit>=0&&b-hit<.13){const w=Math.max(2,Math.round((3+(b-hit)*34)*k)),h=T[Math.min(n,Math.round(hit/dt)+1)],x=X(h),y=Y(h)+1;q.fillStyle=C.water;if(b-hit<.045)q.fillRect(x-w,y,w*2+1,1);else{q.fillRect(x-w,y,2,1);q.fillRect(x+w-1,y,2,1);q.fillRect(x-1,y+1,3,1);q.fillRect(x-1,y-1,3,1)}}}}
// one strike. a: size (echoes are smaller), sc: phone scale, C: {core, mid, hug}
function draw(q,o){const {x0,x1,y1,G,B,t,seed,a,sc,C}=o,u=t,f=Math.floor(u/STEP);if(u<0||u>1.3)return;const H=y1+6,flip=rn(seed,1)<.5?-1:1,W=4.1*(.42+sc*.58)*(.55+.45*a),k=.35+sc*.65;
  const place=(p,n,j)=>[x0+(x1-x0)*p[1]+flip*p[0]*H*.95+(n&&p[1]<1?(rn(seed+j,n+9)-.5)*H*.022:0),-6+H*p[1]+(n&&p[1]<1?(rn(seed+j,n+30)-.5)*H*.018:0),Math.pow(p[2],1.25)*.72*W];
  const lay=(D,sd,big)=>D.map((r,j)=>({...r,N:r.r.map((p,n)=>{const z=j&&n===0?D[0].r.findIndex(v=>v[0]===p[0]&&v[1]===p[1]):-1,v=z>=0?place(p,z,sd):place(p,r.o?0:n,sd+(j?j*7:0));v[2]*=big;return v})}));
  // on the wet floor: short dashes under the bolt, swaying and torn, never a slab
  const mirror=(N,al)=>{for(let y=Math.round(y1)+3;y<B;y++){if(rn(y+f*3,seed+2)<.36)continue;const yy=y1-(y-y1)*4.2;let i=1;while(i<N.length-1&&N[N.length-1-i][1]>yy)i++;const b=N[N.length-i],c=N[N.length-1-i],u=cl((b[1]-yy)/((b[1]-c[1])||1)),x=b[0]+(c[0]-b[0])*u*.6+Math.sin(y*1.7+f)*2*k,l=(2+rn(y,seed+f)*7)*k;q.globalAlpha=al*(1-(y-y1)/(B-y1)*.55);q.fillStyle=rn(y,f+9)<.3?C.mid:C.hug;q.fillRect(Math.round(x-l),y,Math.max(1,Math.round(l*2)),1)}};
  const cl=v=>v<0?0:v>1?1:v;
  const show=(D,eat,sd,big)=>{const R=lay(D,sd,big);mirror(R[0].N,.9);
    q.globalAlpha=.4;q.fillStyle=C.hug;for(const z of [4.2,2.2])for(const r of R)if(!r.o&&!r.h)ribbon(q,r.N,z*k,eat,sd);
    q.globalAlpha=1;q.fillStyle=C.mid;for(const r of R)if(!r.o)ribbon(q,r.N,r.h?0:1,eat,sd,r.h);
    q.fillStyle=C.core;for(const r of R)if(!r.o)ribbon(q,r.N,0,eat+(r.h?.1:0),sd,r.h);
    q.fillStyle=C.mid;if(eat<W*.3)for(const r of R)if(r.o)ribbon(q,r.N,0,0,sd)};
  // breaking up: the same drawing cut into slivers, sharp at both ends, that shrink where they hang
  const slivers=(D,sd,big,cover,fat)=>{const R=lay(D,sd,big);if(cover>.4)mirror(R[0].N,cover*.8);const out=[];R.forEach((r,j)=>{if(r.o||r.h&&cover<.5)return;const N=shape(r.N,r.h),L=[0];for(let i=1;i<N.length;i++)L.push(L[i-1]+Math.hypot(N[i][0]-N[i-1][0],N[i][1]-N[i-1][1]));const T=L[L.length-1],at=d=>{d=Math.max(0,Math.min(T,d));let i=1;while(i<L.length-1&&L[i]<d)i++;const u=(d-L[i-1])/((L[i]-L[i-1])||1);return [0,1,2].map(z=>N[i-1][z]+(N[i][z]-N[i-1][z])*u)};
      for(let d=0,i=0;d<T;i++){const p=(j?.05:.085)*H*(.65+.8*rn(i+j*9,sd)),c=at(d+p/2),h=p/2*cover*(.7+.55*rn(i+j*9,sd+4));d+=p;if(rn(i+j*9,sd+7)>cover*1.25+.12)continue;const w=Math.max(1.1,c[2]*fat);out.push([[...at(d-p/2-h).slice(0,2),0],[...at(d-p/2-h*.3).slice(0,2),w],[...at(d-p/2+h*.35).slice(0,2),w*.8],[...at(d-p/2+h).slice(0,2),0]])}});
    q.globalAlpha=.4;q.fillStyle=C.hug;for(const N of out)ribbon(q,N,2*k,0,sd);q.globalAlpha=1;q.fillStyle=C.mid;for(const N of out)ribbon(q,N,.8,0,sd);q.fillStyle=C.core;for(const N of out)ribbon(q,N,0,0,sd)};
  const small=a<.75;
  // how far the trunk reaches sideways on each row, so the sky can keep the cloud beside it dim enough to cut against
  if(o.path){const D=small||f>3?AGAIN:f===1?DOWN:f?PEAK:TIP,big=!small&&f>3?1.15:1,sd=small||f<2?seed:f<4?seed+3:seed+8,N=shape(lay(D.slice(0,1),sd,big)[0].N),n=Math.ceil(y1),lo=new Float32Array(n).fill(1e9),hi=new Float32Array(n).fill(-1e9);for(let i=1;i<N.length;i++){const A=N[i-1],b=N[i],st=Math.ceil(Math.abs(b[1]-A[1]))||1;for(let z=0;z<=st;z++){const x=A[0]+(b[0]-A[0])*z/st,y=Math.round(A[1]+(b[1]-A[1])*z/st);for(let v=Math.max(0,y-4);v<=Math.min(n-1,y+4);v++){if(x<lo[v])lo[v]=x;if(x>hi[v])hi[v]=x}}}return {lo,hi}}
  if(f===0)show(small?AGAIN.slice(0,1).map(r=>({r:r.r.slice(0,5)})):TIP,0,seed,1);else if(small){if(f===1)show(AGAIN,0,seed,1);else if(f<5)slivers(AGAIN,seed,1,[.95,.6,.25][f-2],[.8,.55,.35][f-2])}
  else if(f===1)show(DOWN,0,seed,1);else if(f===2)show(PEAK,0,seed+3,1);else if(f===3)show(PEAK.filter((r,j)=>j!==1&&j!==3),W*.34,seed+3,1);else if(f===4)show(AGAIN,0,seed+8,1.15);else if(f<9)slivers(AGAIN,seed+8,1.15,[.95,.58,.34,.17][f-5],[.85,.6,.45,.3][f-5]);
  // the floor: a hot lens and a blade of light that shoots out flat, then closes to a dull patch
  {const L=[0,.7,1,.8,.62,.5,.45,.34,.27,.2,.15,.1,.06][f]||0;if(L){const w=(9+L*13)*k*(.6+.4*a),b=[0,46,84,60,66,36,0][f]*k*a||0;for(let j=-4;j<=4;j++){const hh=1-(j/4.6)**2;if(hh<=0)continue;const y=Math.round(y1+j*k);q.globalAlpha=Math.min(1,L*1.1);q.fillStyle=Math.abs(j)<(f<6?2:1)?C.core:Math.abs(j)<3?C.mid:C.hug;const ww=w*Math.sqrt(hh);q.fillRect(Math.round(x1-ww),y,Math.round(ww*2),1)}
      if(b){q.globalAlpha=1;for(let x=-Math.round(b);x<=b;x++){const z=Math.abs(x)/b+(rn(x,f+seed)-.5)*.3;if(z>.95)continue;q.fillStyle=z<.4?C.core:z<.68?C.mid:C.hug;const h=Math.abs(x)<b*.22?3:Math.abs(x)<b*.5?2:1;q.fillRect(Math.round(x1+x),Math.round(y1)-(h>2?1:0),1,h)}}}}
  // the last spark, hopping about the spot
  if(f>=8&&f<12&&!small){const N=SPARK[(rn(seed,5)<.5?0:2)+(f>9?1:0)].map(p=>[x1+p[0]*k*1.4*flip,y1+p[1]*k*1.3,p[2]*W*.62]),e=f%2*W*.14;q.globalAlpha=1;q.fillStyle=C.mid;ribbon(q,N,.9,e,seed+f);q.fillStyle=C.core;ribbon(q,N,0,e,seed+f)}
  // the splash: a bowl of water with a torn rim, back wall and front wall. Holes open in it, then only the rim is left, then drops
  if(f>=1&&f<9)for(const back of [1,0]){const g=(f-1)/8,up=[0,9,17,22,24,23,19,14,8][f]*k*(.5+.5*a)*(back?1.12:1),out=(9+g*17)*k,hole=Math.max(0,g-.2)*1.5,Kn=back?5:4,pk=j=>.35+.7*rn(seed+j*3+back*17,90);
    const HL=hole>0?Array.from({length:13},(_,i)=>[(rn(seed+i,60+back)*2-1)*out*1.25,(.12+.8*rn(seed+i,62+back))*up,(1.2+hole*7.5*(.5+rn(seed+i,64+back)))*k]):[];
    for(let dx=-Math.ceil(out*1.9);dx<=out*1.9;dx++)for(let dy=back?0:-Math.round(3*k);dy<=up*1.2;dy++){const fl=dy<0?Math.sqrt(1-(dy/(3.6*k+.4))**2):1+.95*Math.pow(dy/(up+.01),1.5),an=dx/(out*fl);if(Math.abs(an)>1)continue;const c=(an+1)/2*Kn,n=Math.floor(c),e=Math.abs(c-n-.5)*2,tall=up*(.42+pk(n)*Math.pow(1-e,2.4)*.95)*(1-.25*(1-Math.abs(an))*(back?-1:1));if(dy>tall)continue;
      const X=Math.round(x1+dx),Y=Math.round(y1-dy+(back?-3*k:0)),rim=tall-dy<1.6;let H=0;for(const h of HL){const X=dx-h[0],Y=(dy-h[1])*.62,v=h[2]-Math.sqrt(X*X+Y*Y);if(v>H)H=v}if(H>1.15&&(!rim||hole>.75))continue;
      q.globalAlpha=1;q.fillStyle=rim&&back?C.deep:rim?(f<5?C.core:C.water):dy<0&&f<7&&rn(X>>1,Y+f)<.4?C.mid:H>0?(back?C.deep:C.water):back?C.back:(dx+Math.round(dy*.4*Math.sign(dx))+99)%7<2&&dy>up*.12?C.water:C.deep;q.fillRect(X,Y,1,1)}}
  if(f>=1&&u<.75)for(let j=0;j<6;j++){const p=u-.04,vx=(rn(seed+j,41)-.5)*150*k,vy=(65+rn(seed+j,42)*105)*k,y=y1-vy*p+240*k*p*p;if(y>y1+2)continue;const big=rn(seed+j,43)<.35&&u<.4;q.globalAlpha=1;q.fillStyle=u<.4?C.mid:C.water;q.fillRect(Math.round(x1+vx*p),Math.round(y),big?2:1,big?2:1)}
  if(!small)sparks(q,o,k,rn(seed,77));
  // rings run out over the water, each thinner and more broken than the last
  for(let n=0;n<3;n++){const p=u-.08-n*.13;if(p<0||p>.85)continue;const R=(6+p*88)*k*(.65+.35*a),br=p/.85;q.fillStyle=n===0&&p<.2?C.mid:C.water;q.globalAlpha=1-br*.75;const S=Math.ceil(R*5);for(let j=0;j<S;j++){const an=j/S*6.283;if(rn(Math.floor(an*5)+n*9,seed)<br*.85)continue;const x=Math.round(x1+Math.cos(an)*R),y=Math.round(y1+Math.sin(an)*R*.2);if(y>G&&y<B)q.fillRect(x,y,1,1)}}
  q.globalAlpha=1}
// while the key stays down: the patch stays hot, and small drawn sparks keep crawling on it
function held(q,{x1,y1,t,seed,sc,C}){const k=.35+sc*.65,f=Math.floor(t/STEP),c=Math.floor(f/9),p=f%9,W=4*(.42+sc*.58);for(let j=-2;j<=2;j++){const w=(13+Math.sin(t*5)*1.5)*k*Math.sqrt(1-(j/2.7)**2);q.globalAlpha=.85;q.fillStyle=j?C.hug:C.mid;q.fillRect(Math.round(x1-w),Math.round(y1+j*k),Math.round(w*2),1)}q.globalAlpha=1;
  if(p<4){const d=rn(c,seed)<.5?-1:1,N=SPARK[Math.floor(rn(c,seed+2)*4)].map(v=>[x1+v[0]*k*1.2*d,y1+v[1]*k,v[2]*W*.5]),e=[0,0,.35,.8][p]*W*.5;q.fillStyle=C.mid;ribbon(q,N,.8,e,seed+c);q.fillStyle=C.core;ribbon(q,N,0,e,seed+c)}}
// the light in the hand: a knot of live electricity, not a ball. A small torn core, redrawn every 80 ms, with crooked arcs feeling their way out of it. The louder the sound, the more arcs and the longer
function knot(q,{x,y,t,sc,L,big,C}){const k=.45+sc*.55,f=Math.floor(t/.08),R=(5+L*2.4+big*2.5)*k,n=11;const pts=[];for(let j=0;j<n;j++){const a=j/n*6.283+rn(f>>1,3)*.5,r=R*(.7+.5*rn(j,f));pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}
  const arcs=1+(L>.22?1:0);for(let j=0;j<arcs;j++){const life=Math.floor((f+j*2)/4),p=(f+j*2)%4;if(L<.05&&p>1)continue;const a=rn(life,j+20)*6.283,len=(15+L*26+rn(life,j+21)*13)*k*[.6,1,1,.9][p],N=[[x,y,2.6*k]];let b=a;for(let z=1;z<=4;z++){b+=(rn(life*5+z,j+22+(p>1?9:0))-.5)*1.15;const o=N[z-1];N.push([o[0]+Math.cos(b)*len/4,o[1]+Math.sin(b)*len/4,z===4?0:(z===2?2.4:1.1)*k])}
    const e=[0,0,.5,1.1][p]*k;q.globalAlpha=.5;q.fillStyle=C.hug;ribbon(q,N,1.8*k,e,life+j);q.globalAlpha=1;q.fillStyle=C.mid;ribbon(q,N,.8,e,life+j);q.fillStyle=C.core;ribbon(q,N,0,e,life+j)}
  const fill=(m,c,al)=>{q.globalAlpha=al;q.fillStyle=c;for(let j=0;j<n;j++){const A=pts[j],B=pts[(j+1)%n];quad(q,[[x,y],[x+(A[0]-x)*m,y+(A[1]-y)*m],[x+(B[0]-x)*m,y+(B[1]-y)*m],[x,y]])}};fill(2.6,C.hug,.28);fill(1.9,C.hug,.5);fill(1.4,C.mid,.75);fill(1,'#ffd9a0',1);fill(.66,C.core,1);q.globalAlpha=1}
return Object.assign(R,{draw,held,light,knot})})();
