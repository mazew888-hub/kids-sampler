// Storm, orange into teal. The finger carries the light, and it burns behind the clouds. the owner liked it on film ("Looking slick!", 27 Dec 2026), but the clouds were "mounds of jello", so they are clouds.js now.
// The two takes not used, a still eclipse and a gap in the clouds, are in round-10-domes/. Drawn from the owner's seven pictures, the VFX board and Narita Boy. We borrow how those pictures behave, never what is in them.
// q: the small pixel canvas (one dot = PX on screen); glow, scan lines and grain go on top in base.js.
// s: {t, dt, sc, F: where the keys start, T: top of the open part, two, snd: [Buzz, Wobble, Long, Radio, Echo, Big], L: how loud, hit, lights:[{x,y,main}], keys:[{x,w,row,level,held}]}
const PLACES=(()=>{
const c01=v=>v<0?0:v>1?1:v,rn=(a,b=0)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)},hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const ramp=(list,n)=>{const o=[];for(let i=0;i<n;i++){const u=i/(n-1);let j=0;while(j<list.length-2&&u>list[j+1][0])j++;const a=hex(list[j][1]),b=hex(list[j+1][1]),f=(u-list[j][0])/(list[j+1][0]-list[j][0]);o.push(a.map((v,k)=>v+(b[k]-v)*f))}return o};
const LV=80,HV=9,mixed=(a,b)=>{const o=[];for(let h=0;h<HV;h++)for(let i=0;i<LV;i++)o.push(a[i].map((v,k)=>v+(b[i][k]-v)*h/(HV-1)|0));return o};   // every shade, from all air to all light
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const bgOf=s=>s.snd[5],tip=(m,i)=>[m.land[i].x,m.land[i].y];
const storm=C=>({...C,make(w,h,s){
    const land=s.keys.map((k,i)=>({x:Math.round(k.x),y:Math.round(s.G+(s.B-s.G)*(k.row===1?.72:s.two?.34:.42+rn(i,3)*.2))}));   // the spot on the wet floor above each key where its lightning lands
    return {R:mixed(ramp(C.cool,LV),ramp(C.hot,LV)),land,im:null,odd:0,live:[],shot:[],last:-9,at:s.t,churn:0,sky:CLOUDS.make(w,s.G),stars:Array.from({length:Math.round(w/9)},(_,i)=>[rn(i,60)*w|0,rn(i,61)*s.F*.42|0,rn(i,62)])}},
  draw(q,w,h,s,m){const F=Math.min(h,s.F|0),top=LV-1,sun=!m.on||m.odd||!m.sun?(m.sun={...s.lights[0]}):m.sun,[bz,wb,lg,rd,ec,bg]=s.snd,z=.35+s.sc*.65,rad=(30+lg*62)*s.sc,t=s.t,G0=s.G,G=s.G;if(!m.im||m.im.width!==w){m.im=q.createImageData(w,h);m.cv=document.createElement('canvas');m.on=false}
    // a key going down is a strike (strike.js). It drops out of the cloud over that key, leaning towards the light. Echo strikes again, smaller each time
    const top0=(i)=>{const [x]=tip(m,i);return x+Math.max(-.42*G0,Math.min(.42*G0,(sun.x-x)*.4))};
    s.keys.forEach((k,i)=>{if(k.held&&!m.live[i]){const seed=Math.floor(t*97)%997+i*13,soft=t-m.last<.4;if(!soft)m.last=t;m.live[i]={t0:t,seed};m.push=Math.min(1,(m.push||0)+.2);   // however fast the keys are hit, the sky lights up at most two or three times a second
      const p=STRIKE.p;m.shot.push({i,t0:t,seed,p,a:1,l:(soft?.3:1)*(.5+.5*p)*(1-.65*STRIKE.fine(p)),x0:top0(i)});for(let e=1;ec>.05&&e<4;e++)m.shot.push({i,t0:t+e*.34,seed:seed+e*7,p,a:ec*.7**e*.7,l:ec*.25*.6**e,x0:top0(i)})}else if(!k.held)m.live[i]=null});for(const b of m.shot)if(b.a===1&&t-b.t0<.09&&STRIKE.p>b.p)b.p=STRIKE.p;m.shot=m.shot.filter(b=>t-b.t0<STRIKE.LIFE).slice(-14);   // keys that land together strike together, all as strong as the last one down
    // the more you play, the harder it blows: slow and brooding at rest, and it takes a few seconds to whip up and longer to calm down
    if(!m.on||m.odd){const dt=Math.max(0,Math.min(.2,t-m.at));m.at=t;m.push=(m.push||0)*Math.exp(-dt/2);m.churn+=(m.push-m.churn)*(1-Math.exp(-dt/(m.push>m.churn?.9:1.1)));CLOUDS.step(m.sky,dt,1+m.churn*5+wb*s.L*1.5,{rag:bz*s.L},!m.on)}
    const P=!m.on||m.odd||!m.P?m.P=s.lights.map(l=>[l.x,l.y,1/((l.main?rad*C.reach:rad*.36)**2),l.main?.98:.5]):m.P;
    // the strike lights the clouds from behind: far banks flare in flat steps shaped by their own lumps, near banks go black with a burning rim
    const B=m.on&&!m.odd&&m.B?m.B:m.B=m.shot.map(b=>[b.x0,tip(m,b.i)[0],STRIKE.light(t-b.t0)*b.l,t-b.t0<.32?STRIKE.draw(null,{path:1,x0:b.x0,x1:tip(m,b.i)[0],y1:tip(m,b.i)[1],G:s.G,B:s.B,t:t-b.t0,seed:b.seed,a:b.a,p:b.p,sc:s.sc,C:C.strike}):null]).filter(b=>b[2]>.02).sort((a,b)=>b[2]-a[2]).slice(0,3),LW=1/(w*(s.two?.55:.36));
    const d=m.im.data,first=!m.on;m.on=true;m.odd^=1;const np=P.length,nb=B.length,{banks,mw,H}=m.sky,h0=H|0,FR=[4,3,2,1,0].map(i=>banks[i]),R=m.R;
    for(let y=first?0:m.odd;y<F;y+=first?1:2){const tear=rd>.03&&s.L>.04&&rn(y>>2,t*16|0)<rd*.16?Math.round((rn(y>>2,t*16+3|0)-.5)*18*rd):0,yy=y<h0?y:h0-1,row=yy*mw;
      const haze=C.haze*Math.pow(Math.min(1,y/G),2.4);
      for(let x=0;x<w;x++){const xx=x+tear<0?0:x+tear>=w?w-1:x+tear,th=BAY[(y&3)*4+(x&3)]/16-.5;let g=0,bl=0,bx=0;
        for(let i=0;i<np;i++){const p=P[i],ax=xx-p[0],ay=y-p[1];g+=p[3]/(1+(ax*ax*.62+ay*ay)*p[2]*1.25)}
        for(let i=0;i<nb;i++){const p=B[i],px=p[0]+(p[1]-p[0])*y/G,q0=1-Math.abs(xx-px)*LW*(1.15-.45*Math.min(1,y/G));if(q0>0){let k=1;const W=p[3];if(W&&y<W.lo.length&&W.hi[y]>-1e8){const d=Math.max(0,W.lo[y]-xx,xx-W.hi[y])/34;if(d<1)k=.42+.58*d*d*(3-2*d)}const v=q0*p[2]*k;if(v>bl){bl=v;bx=px>xx?1:-1}}}
        if(y<58*z)for(let i=0;i<nb;i++){const p=B[i];if(p[2]>.25){const ax=(xx-p[0])*.62,k=p[2]*.9*Math.max(0,1-Math.sqrt(ax*ax+y*y)/(58*z));if(k>g)g=k}}if(g>.95)g=.95+(g-.95)*.25;
        // the nearest cloud on this dot hides all the others
        let b=null,n=0;for(let i=0;i<5;i++){const c=FR[i],j=row+xx+c.off;if(c.Z[j]){b=c;n=j;break}}
        let v,hue=g;
        if(!b){v=.07+haze*1.1+g*.62+bl*.62}
        else{const N=b.near,Z=b.Z,zz=Z[n],X=sun.x-xx,Y=sun.y-y,l=1/(Math.sqrt(X*X+Y*Y)+6),lx=X*l,ly=Y*l,nx=b.X[n],ny=b.Y[n],f=nx*lx+ny*ly;
          // an edge burns only where it faces the light: look a dot or two that way, and see if the cloud ends or drops
          const sx=lx>.38?1:lx<-.38?-1:0,sy=ly>.38?1:ly<-.38?-1:0,e1=n+sx+sy*mw,e2=e1+sx+sy*mw,z1=e1<0||e1>=Z.length?zz:Z[e1],z2=e2<0||e2>=Z.length?zz:Z[e2];
          const rim=!z1?1:!z2?.7:N<.5?(zz-z2>3?.45:0):zz-z1>4&&z1>1.5?.22:0,dark=z2-zz>4?.55:1,up=-ny,form=Math.max(0,Math.min(1,.42+up*.62+nx*-.16));
          const thin=N<.5?0:Math.max(0,g-.5)*(1-N*.3)*1.5;   // right at the light a near cloud is thin enough to glow through
          const step=Math.floor(Math.max(0,f+.3)*3.3+th*.45+.3)/4;   // flat steps of light, the way the board's smoke is shaded
          const own=(.17-N*.105)+haze*(1.05-N*.75)+Math.floor(form*3+th*.4+.2)/3*(.085-N*.045+haze*.12);
          const lit=N<.5?g*(.27+step*(1.02-N*.35)*dark+rim*.3):g*(.03+step*.16+rim*(1.15-N*.25))+thin*(.16+step*.4);
          v=own*(N<.5?1:1-g*.4*(1-rim))+lit*.78;hue=N<.5?g*(.5+.7*step+rim*.4):g*(.12+rim*1.1+step*.35)+thin*.75;
          if(bl>.03){const e=n+bx*1,e3=n+bx*2-mw,r2=!Z[e]||!Z[n-mw>0?n-mw:n]?1:!Z[e3>0?e3:n]?.5:0,st=Math.floor(Math.max(0,bl*(2.3+up*1.1+nx*bx*1.2)+th*.7));v=N<.5?v+Math.min(4,st)*(.15-N*.1):v*(1-bl*.5)+r2*bl*.75+Math.min(2,st)*.03}}
        if(nb)v*=1-.3*B[0][2]*Math.max(0,1-bl*2.5);   // away from the strike the sky drops back
        const hq=Math.max(0,Math.min(HV-1,Math.round((hue-.05)*2.7*(HV-1)+th))),c=R[hq*LV+Math.max(0,Math.min(top,Math.round(v*top+th*(b?2.2:C.grain))))],o=(y*w+x)*4;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255}}
    q.fillStyle=C.key[0];q.fillRect(0,0,w,h);if(first||m.odd){m.cv.width=w;m.cv.height=h;m.cv.getContext('2d').putImageData(m.im,0,0,0,0,w,F)}q.drawImage(m.cv,0,0);   // only whole pictures are shown, never half of the next one
    for(const [x,y,r] of m.stars)if(!m.sky.banks.some(b=>b.Z[y*m.sky.mw+x+b.off])&&Math.hypot(x-sun.x,y-sun.y)>rad*1.3){q.globalAlpha=.25+r*.5;q.fillStyle='#cfd8ff';q.fillRect(x,y,1,1)}
    // rain: long slanted streaks that take the colour of whatever lights them
    const rain=(n,seed,len,al)=>{for(let i=0;i<n;i++){const sp=230+rn(i,seed)*190,L=len*(.5+rn(i,seed+1)),y=(rn(i,seed+2)*(G+L)+t*sp)%(G+L)-L,x=((((i*.618+rn(i,seed+3)*.03)%1)*w*1.4-(y+L)*.24-t*0)%w+w)%w,dd=Math.hypot(x-sun.x,(y+L/2-sun.y)*.8),hot=dd<rad*1.9;let fl=0;for(const p of B){const k=p[2]*(1-Math.abs(x-p[0]-(p[1]-p[0])*(y+L)/G)/(w*.2));if(k>fl)fl=k}q.fillStyle=fl>.45?C.strike.core:hot?C.rainHot:C.rain;q.globalAlpha=Math.min(1,al*(.35+rn(i,seed+4)*.65)*(hot?1.25:.45+.75*Math.max(0,y+L)/G)*(1+fl*2.2));for(let j=0;j<L;j++){const yy=y+j;if(yy<G)q.fillRect(Math.round(x-j*.24),Math.round(yy),1,1)}}q.globalAlpha=1};
    rain(w/3.2,70,13*z+5,.36);
    // haze lying on the ground
    {const gr=q.createLinearGradient(0,G-34*z,0,G);gr.addColorStop(0,'rgba('+C.fog+',0)');gr.addColorStop(1,'rgba('+C.fog+',.34)');q.fillStyle=gr;q.fillRect(0,G-34*z,w,34*z)}
    // the wet floor: the whole picture again upside down, squashed, darker and shivering, with rings where the drops land
    const g0=Math.round(G),bot=Math.round(s.B),src=q.canvas;for(let y=g0;y<bot;y++){q.globalAlpha=1;const k=(y-g0)/(bot-g0),sy=Math.max(0,Math.round(g0-1-(y-g0)*2.6)),sh=Math.round(Math.sin(y*1.7+t*2.3)*(1+k*2.2+wb*s.L*3)+Math.sin(y*.6-t*3.1)*k*2+(rn(y,Math.floor(t*5+rn(y,8)))-.5)*(5+k*12));q.drawImage(src,0,sy,w,1,sh,y,w,1);if(sh)q.drawImage(src,sh>0?0:w+sh,sy,Math.abs(sh),1,sh>0?0:w+sh,y,Math.abs(sh),1);q.fillStyle=C.black;q.globalAlpha=.34+k*.3;q.fillRect(0,y,w,1)}q.globalAlpha=1;
    RAIN.draw(q,{w,G,B:s.B,z,t,n:Math.round(w/2.3),C,light:(x,y)=>{let fl=0;for(const p of B){const k=p[2]*(1-Math.abs(x-p[0]-(p[1]-p[0])*y/G)/(w*.2));if(k>fl)fl=k}return fl>.4?C.strike.core:Math.hypot(x-sun.x,(y-sun.y)*.8)<rad*1.7?C.rainHot:null}});
    q.globalAlpha=1;
    q.fillStyle=C.back;q.fillRect(0,g0,w,1);q.fillStyle=C.key[0];q.fillRect(0,bot,w,h-bot)},
  // the strike goes on the layer that glows
  over(q,s,m){const t=s.t,G=s.G;q.save();q.beginPath();q.rect(0,0,9999,s.B);q.clip();
    s.keys.forEach((k,i)=>{const b=m.live[i];if(b&&t-b.t0>.4){const [x1,y1]=tip(m,i);STRIKE.held(q,{x1,y1,t:t-b.t0-.4,seed:b.seed,sc:s.sc*(.5+.5*STRIKE.p),C:C.strike})}});
    for(const b of m.shot){const [x1,y1]=tip(m,b.i);STRIKE.draw(q,{x0:b.x0,x1,y1,G,B:s.B,t:t-b.t0,seed:b.seed,a:b.a,p:b.p,sc:s.sc,C:C.strike})}
    // every light lies on the wet floor as a broken column
    s.lights.forEach((l,i)=>{const c=i?l.c:C.sun,W=(i?4:10)*s.sc;q.fillStyle=c;for(let y=Math.round(G)+2;y<s.B-1;y++){const k=(y-G)/(s.B-G),a=(i?.4:.75)*(1-k*.6);if(rn(y,Math.floor(t*7)+i)<.3)continue;const ww=W*(.35+rn(y,Math.floor(t*7)+i+3)*.9);q.globalAlpha=a;q.fillRect(Math.round(l.x-ww+Math.sin(y*1.9+t*3)*2),y,Math.round(ww*2),1)}});
    {const l=s.lights[0];STRIKE.knot(q,{x:l.x,y:l.y,t,sc:s.sc,L:s.L,big:bgOf(s),C:C.strike})}
    q.restore()}});
const LOOK={grain:4,sun:'#ff7a34',moons:['#ffb060','#3fc4b4','#ff4668','#a9b4ff'],lit:'#ff8a3c',spark:'#ffbe86',key:['#0d0f18','#4d7f86'],tint:'#1f5a5c',haze:.27,reach:.62,
  cool:[[0,'#0b0a12'],[.1,'#131a26'],[.24,'#12303c'],[.42,'#1b5b61'],[.6,'#379a94'],[.8,'#a4dccb'],[1,'#fff6e6']],hot:[[0,'#1a0c10'],[.12,'#40141a'],[.28,'#8a2614'],[.45,'#dc480f'],[.62,'#ff7a2c'],[.8,'#ffb878'],[1,'#fff4de']],hot2:[[0,'#0c1016'],[.12,'#0f2c34'],[.28,'#11575c'],[.45,'#1a908c'],[.62,'#46c6b6'],[.8,'#b0ead0'],[1,'#fff2dc']],
  rain:'#7fd0c6',rainHot:'#ffb27c',back:'#0f2a32',black:'#05060b',fog:'50,150,146',strike:{core:'#fffaf0',mid:'#ff9a48',hug:'#e2500f',water:'#6fd6ca',deep:'#2b979a',back:'#1a636a'}};
return [storm({...LOOK,name:'Storm',teal:true,reach:.92})]})();
