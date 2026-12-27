// The storm's clouds. A cloud here has weight: it is a heap of lumps of very different sizes on a flat, torn, dark underside, and it only ever slides one way, on the wind.
// What moves inside it is its skin. Small lumps come up on the back of a big one, roll over the top, and either sink in or lift off as a torn crescent that breaks to slivers (VFX board 022, 026, 033).
// Nothing swells, bobs or bounces. A key or a finger never moves a cloud; it only lights it, and makes the wind blow harder.
const CLOUDS=(()=>{
const rn=(a,b=0)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)},PAD=24;
// far to near: base = where the flat underside sits, tall and wide = one heap (all parts of the sky's height), gap = clear sky between heaps, v = speed, near = 0 far to 1 close
const BANKS=[
  {base:.95,tall:1.12,wide:1.05,gap:-.34,v:.8,near:0,lump:.25},
  {base:.88,tall:.62,wide:1.0,gap:-.12,v:1.7,near:.3,lump:.2},
  {base:.60,tall:.24,wide:.85,gap:.5,v:3.2,near:.55,lump:.1},
  {base:.88,tall:.40,wide:1.1,gap:.34,v:5.4,near:.8,lump:.17},
  {base:.15,tall:.60,wide:1.70,gap:-.25,v:8.5,near:1,lump:.2}];
const make=(w,G)=>{const H=G,mw=w+PAD*2;return {w,H,mw,lid:new Float32Array(mw),wind:40,roll:0,next:0,banks:BANKS.map((b,i)=>{
  const heaps=[];let x=0;for(let k=0;x<w+H*2.4||k<3;k++){const W=H*b.wide*(.65+rn(k,i+10)*.8),T=H*b.tall*(.6+rn(k,i+11)*.55),yb=H*(b.base+(b.gap>0?(rn(k,i+12)-.5)*.09:0)),lumps=[],bits=[];
    // the heap: one peak off to a side, fat lumps low, smaller ones up the shoulders
    const peak=.3+rn(k,i+13)*.35,top=u=>{const d=u<peak?(peak-u)/peak:(u-peak)/(1-peak);return T*(1-Math.pow(d,1.25)*.84)*(.8+.2*Math.sin(u*11+k*3+i))};
    for(let u=.04,n=0;u<.97;n++){const h=top(u);let R=H*b.lump*(.55+rn(n,k*7+i+20)*.95);R=Math.min(R,h*.62+2);for(let y=R*.55,j=0;j<9;j++){const last=y+R>=h;const yy=last?Math.max(R*.3,h-R):y;lumps.push({x:(u-.5)*W+(rn(n*9+j,k+i+21)-.5)*R*.9,y:yy,r:R*(last?1:1.12),z:rn(n*9+j,k+i+22)*R*.7+(last?0:R*.35),skin:last||R>H*.08||rn(n*9+j,k+i+23)<.65,s:n*31+j*7+k*101+i*13});if(last)break;y+=R*(.95+rn(n,j+24)*.4);R*=.86}u+=Math.max(.035,R*(.95+rn(n,k+25)*.55)/W)}
    for(let n=0;n<7;n++)bits.push({u:rn(n,k*5+i+30)*1.1-.5,y:rn(n,k*5+i+31),r:H*(.02+rn(n,k*5+i+32)*.045),p:rn(n,k*5+i+33),s:n+k*11+i*5});
    heaps.push({x:x+W/2,W,T,yb,lumps,bits});x+=W+H*b.gap*(.5+rn(k,i+14))}
  return {...b,i,heaps,span:x,Z:new Float32Array(mw*H|0),X:new Float32Array(mw*H|0),Y:new Float32Array(mw*H|0),at:0,off:0}})}};

// one bank, drawn into its own maps: Z how far it stands out (0 = clear sky), X and Y which way its skin faces
const paint=(c,b,o)=>{const {mw,H}=c,h=H|0,{Z,X,Y}=b;Z.fill(0);b.at=c.wind*b.v;const roll=c.roll*(.6+b.near*.6)/(b.lump*8);
  const ball=(cx,cy,r,z,hp,yb,bite,bx,by,soft=.7)=>{const mass=soft<.6?1.9:1.4;const x0=Math.max(0,Math.ceil(cx-r)),x1=Math.min(mw-1,Math.floor(cx+r)),y0=Math.max(0,Math.ceil(cy-r)),y1=Math.min(h-1,yb+6|0,Math.floor(cy+r)),ir=1/r,q2=bite*bite;if(x1<x0)return;
    for(let y=y0;y<=y1;y++){const dy=(y-cy)*ir,ry=1-dy*dy;if(ry<=0)continue;const hy=(y-yb+hp.T*.45)/hp.T,m=y*mw;for(let x=x0;x<=x1;x++){const dx=(x-cx)*ir,k=ry-dx*dx;if(k<=0)continue;if(bite){const ex=dx-bx,ey=dy-by;if(ex*ex+ey*ey<q2)continue}
      const zz=1+z+Math.sqrt(k)*r,n=m+x;if(zz>Z[n]){Z[n]=zz;X[n]=dx*soft+(x-hp.sx)/hp.W*.45*mass;Y[n]=dy*soft+hy*.4*mass}}}};
  for(const hp of b.heaps){let sx=(hp.x+b.at)%b.span;if(sx-hp.W*.7>mw)sx-=b.span;hp.sx=sx+=PAD;if(sx+hp.W*.75<0||sx-hp.W*.75>mw)continue;const yb=hp.yb;
    for(const l of hp.lumps){const x=sx+l.x,y=yb-l.y;if(x+l.r*2<0||x-l.r*2>mw||y-l.r>h)continue;ball(x,y,l.r,l.skin?l.z:l.z*.6,hp,yb,0,0,0,l.skin?.66:.42);if(!l.skin||l.r<3)continue;
      // the skin rolls: up the back, over the top, down the front
      const small=c.H*.052,N=Math.max(4,Math.min(11,Math.round(l.r*5.2/Math.min(l.r*.5,small)/2)));for(let j=0;j<N;j++){const f=(j+rn(j,l.s)*.6)/N+roll*(.8+rn(j,l.s+1)*.4),life=Math.floor(f),p=f-life,s=l.s+life*17+j*3,r0=Math.min(l.r*.5,small)*(.6+rn(s,3)*.75),tear=rn(s,4)<.34,a=-3.5+p*3.9+(rn(s,5)-.5)*.3;   // angles: -3.14 is the back, -1.57 the top, 0 the front
        // a lump never swells: it keeps its size, rolls out from inside the big one, and rolls back in
        const e0=Math.min(1,p*3.6),end=p>.72?(p-.72)/.28:0,ease=e0*e0*(3-2*e0),r=r0;if(r<.9)continue;
        const d=l.r-r*(1.15-(.6+rn(s,6)*.35)*ease*(tear?1:1-end*end))+(tear?end*r*.55:0),cx=x+Math.cos(a)*d,cy=y+Math.sin(a)*d*.97,cz=l.z+l.r*.34;
        if(tear&&end>.05){const q=.5+end*.72;ball(cx,cy,r*(1-end*.25),cz,hp,yb,q,-.75+end*.5,.62-end*.35);continue}
        ball(cx,cy,r,cz,hp,yb,0);if(r>5)for(let g=0;g<3;g++){const e=a-1.15+g*1.05+rn(s,g+7)*.6,rr=r*(.34+rn(s,g+10)*.24);ball(cx+Math.cos(e)*r*.8,cy+Math.sin(e)*r*.8,rr,cz+r*.4,hp,yb,0)}}}}
  // no holes in the middle of a heap: a near cloud is solid. Only its torn rim, near the top, may show sky
  for(const hp of b.heaps){const a=Math.max(0,hp.sx-hp.W*.62|0),e=Math.min(mw,hp.sx+hp.W*.62|0);if(e<=a)continue;const y0=Math.max(0,hp.yb-hp.T*1.2|0),rim=H*.045;c.lid.fill(1e4);
    for(let y=y0;y<Math.min(h,hp.yb);y++){const m=y*mw;let l=a,r=e-1;while(l<r&&!Z[m+l])l++;while(r>l&&!Z[m+r])r--;for(let x=l;x<=r;x++){if(Z[m+x]>0){if(c.lid[x]>y)c.lid[x]=y}else if(y>c.lid[x]+rim){Z[m+x]=2;X[m+x]=(x-hp.sx)/hp.W;Y[m+x]=.1}}}}
  // the underside: flat, torn and dark, with rags hanging off it
  for(let x=0;x<mw;x++){const wx=x-b.at;let n=0;for(const hp of b.heaps)if(hp.sx>-9e5&&(b.gap<0||Math.abs(x-hp.sx)<hp.W*.5+b.span*0+H*b.gap*.24)){n=hp.yb;const u=wx,cut=n+(Math.sin(u*.11+b.i)+Math.sin(u*.043+b.i*2)*1.6)*H*.008+(rn(Math.floor(u/3),b.i)-.5)*H*.014|0;for(let y=Math.max(0,cut);y<Math.min(h,n+8);y++)Z[y*mw+x]=0;const dk=H*(.04+b.near*.03);for(let y=Math.max(0,cut-dk|0);y<Math.min(h,cut);y++){const m=y*mw+x;if(Z[m]){const k=1-(cut-y)/dk;Y[m]+=(1.05-Y[m])*k;X[m]*=1-k*.6}}}}
  for(const hp of b.heaps){const sx=hp.sx;for(const q of hp.bits){const f=q.p+roll*.55*(1+o.rag),life=Math.floor(f),p=f-life,s=q.s+life*7,r=q.r*(.7+rn(s,40)*.9)*(1+o.rag*.5)*Math.min(1,p*5),cx=sx+(rn(s,41)-.5)*hp.W*.95-p*hp.W*.12,cy=hp.yb-H*.012+p*H*.035+rn(s,42)*H*.02;if(cx+r*4<0||cx-r*4>mw)continue;
      const R=r*(2.1+p*1.5),V=r*(.62-p*.3);for(let y=Math.max(0,Math.ceil(cy-V));y<=Math.min(h-1,cy+V);y++)for(let x=Math.max(0,Math.ceil(cx-R));x<=Math.min(mw-1,cx+R);x++){const dx=(x-cx)/R,dy=(y-cy)/V,k=1-dx*dx-dy*dy;if(k<=0)continue;const ex=dx+.35-p*.2,ey=dy-.7+p*.4;if(ex*ex+ey*ey<p*p*1.1)continue;if(p>.55&&rn(Math.floor((x-cx+60)/4),s+Math.floor((y-cy)/2))<(p-.55)*2.2)continue;const n=y*mw+x;if(!Z[n]){Z[n]=1+k*r;X[n]=dx*.6;Y[n]=.35+dy*.5}}}}};
// wind: how hard it blows (1 = at rest). Two banks are redrawn for every picture; in between they only slide
const step=(c,dt,wind,o,all)=>{c.wind+=dt*wind;c.roll+=dt*(.018+.03*(wind-1));for(let k=0;k<(all?5:2);k++){paint(c,c.banks[c.next],o);c.next=(c.next+1)%5}for(const b of c.banks)b.off=PAD-Math.max(-PAD,Math.min(PAD,Math.round(c.wind*b.v-b.at)))};
return {make,step,PAD}})();
