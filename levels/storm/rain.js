// Rain that lands. Learned from the owner's VFX board (023, 042, 059) and the two Spider-Verse rain sheets; every shape is our own.
// Each drop has one life: it falls as a tapered streak, bright at the head, hits its own spot on the wet floor, throws a small crown for three drawings, and leaves a ring that tears as it grows.
const RAIN=(()=>{const rn=(a,b=0)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};
// the crown, one drawing every 40 ms: [sideways, up]
const CROWN=[[[-1,0],[0,0],[1,0]],[[-1,1],[1,1],[0,0]],[[-2,2],[2,2],[0,1]],[[-3,2],[3,3],[0,3]],[[4,2],[-4,1],[0,2]],[[0,1]]];
// o: {w,G,B,z, t, n, light(x,y) -> colour or null, C}
function draw(q,o){const {w,G,B,z,t,C}=o;
  for(let i=0;i<o.n;i++){const near=((i*.7549)%1),fast=(300+near*230),fall=G*1.12/fast,rest=.6+rn(i,11)*1.5,T=fall+rest,c=(t+rn(i,12)*T)/T,k=Math.floor(c),u=(c-k)*T,yl=G+2+(B-G-4)*(.06+near*.9);
    let x=((i*.618+rn(i,k+13)*.37)%1)*(w*1.1);
    // gusts: whole sheets of rain come and go across the picture
    if(rn(i,k+15)>.62+.42*Math.sin(x/(58*z)+t*.9-Math.floor(i/40)))continue;
    if(u<fall){const y=yl-(fall-u)*fast,L=(12+near*near*64)*z*(.7+rn(i,k+14)*.6),big=near>.6&&z>.6,lit=o.light(x+ (yl-y)*.24,y-L/2);
      for(let j=0;j<L;j++){const yy=Math.round(y-j),e=j/L;if(yy>=yl||yy<0)continue;q.fillStyle=lit||C.rain;q.globalAlpha=(.32+near*.55)*(lit?1.35:1)*(e<.3?1:e<.65?.55:.25);const X=Math.round(x+(yl-(y-j))*.24);q.fillRect(X,yy,big&&e<.4&&e>.04?2:1,1)}}
    else{const a=u-fall,f=Math.floor(a/.04),s=near>.6?1.5*z+.2:1,X=Math.round(x),Y=Math.round(yl),lit=o.light(x,G-2);if(f>13||near<.5&&i%3)continue;q.fillStyle=lit||C.rain;
      if(f<6){q.globalAlpha=.65+near*.35;for(const [dx,dy] of CROWN[f])q.fillRect(Math.round(X+dx*s),Math.round(Y-dy*s),f<3&&near>.7&&z>.6?2:1,1)}
      if(f>1){const R=(2+a*24)*(.3+near*1.05)*z*1.2+1,br=a/.56;q.globalAlpha=.75*(1-br*.6);const S=Math.ceil(R*5);for(let j=0;j<S;j++){const an=j/S*6.283;if(Math.sin(an*2+i)+Math.sin(an*5+k*2+i*3)*.8<br*3.4-2.3)continue;const yy=Math.round(Y+Math.sin(an)*R*.24);if(yy>G&&yy<B)q.fillRect(Math.round(X+Math.cos(an)*R),yy,1,1)}}}}
  q.globalAlpha=1}
return {draw}})();
