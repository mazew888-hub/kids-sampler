// Echo Pop: the CRT Record screen (approved design, Dec 2026).
// Record is glowing light on the tube screen: the mic, the rainbow track the recording sits on, the chopped sounds,
// buddies on the shelf, the heart tile (Library) and the bottom row. It reads the app's own state (S, bufs, LIB)
// and drives the app's own recording, chopping and playback. Characters act "on 2s" (12 fps); anything a finger
// moves directly follows every frame.
(()=>{
const D=window.CRTD;if(!D)return;
const NS='http://www.w3.org/2000/svg',G='filter="url(#glow)"',INK=D.INK,PK='#FF5FA2',PKL='#FF9CC8',PKW='#FFF3F8',HP='M0 9 C-14 -1 -11 -13 0 -6 C11 -13 14 -1 0 9Z';
const BL='#3BA7D3',YE='#F6B41C',OR='#E5571F',REC_MAX=15;
let L=D.phone;
const now=()=>performance.now()/1000;
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},eout=x=>{x=Math.max(0,Math.min(1,x));return 1-(1-x)**3},
  outback=(x,o=1.8)=>{x=Math.max(0,Math.min(1,x));const c=o+1;return 1+c*(x-1)**3+o*(x-1)**2},q12=t=>Math.floor(t*12)/12;
// ---------- path ----------
let CUM=[];
function prep(){CUM=[0];for(let i=1;i<L.pts.length;i++){const a=L.pts[i-1],b=L.pts[i];CUM.push(CUM[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}}
function idx(v){let lo=0,hi=CUM.length-1;while(lo<hi){const m=(lo+hi)>>1;if(CUM[m]<v)lo=m+1;else hi=m}return lo}
function at(v){return L.pts[idx(Math.max(0,Math.min(CUM[CUM.length-1],v)))]}
function Lnear(x,y){let b=0,bd=1e9;L.pts.forEach((p,i)=>{const d=(p[0]-x)**2+(p[1]-y)**2;if(d<bd){bd=d;b=i}});return CUM[b]}
function lane(i0,i1,d){const P=L.pts,o=[];for(let i=i0;i<=i1;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1;o.push((P[i][0]+dy/n*d).toFixed(1)+' '+(P[i][1]-dx/n*d).toFixed(1))}return 'M'+o.join(' L')}
function bundle(i0,i1,cols=[BL,YE,OR],w=L.lane[0],gap=L.lane[1],op=1){if(i1-i0<1)return '';return cols.map((c,k)=>`<path d="${lane(i0,i1,(1-k)*(w+gap))}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" opacity="${op}"/>`).join('')}
function Lof(f){const r0=L.rows[0],r1=L.rows[L.rows.length-1];  // recording fraction -> distance along the rainbow
  if(L.rows.length===1)return L.LA+f*(L.LB-L.LA);
  if(f<=r0.f1)return L.LA+(f/r0.f1)*(L.LE1-L.LA);
  if(f<=r1.f0)return L.LE1+(f-r0.f1)/(r1.f0-r0.f1)*(L.LE2-L.LE1);
  return L.LE2+(f-r1.f0)/(1-r1.f0)*(L.LB-L.LE2)}
// ---------- the recording on the rows ----------
let ENV=null,envFor=null;
function env(){if(!S.take)return null;if(envFor===S.take)return ENV;const d=S.take.data,n=660,k=Math.max(1,Math.floor(d.length/n)),e=[];
  for(let i=0;i<n;i++){let s=0;for(let j=i*k;j<Math.min(d.length,(i+1)*k);j++)s+=d[j]*d[j];e.push(Math.sqrt(s/k))}
  const so=[...e].sort((a,b)=>a-b),m=so[Math.floor(n*.9)]||1;ENV=e.map(v=>Math.min(1,v/m));envFor=S.take;return ENV}
const dur=()=>S.take?S.take.data.length/S.take.rate:1;
function partAt(f){const T=f*dur();return S.pads.findIndex(p=>!p.lib&&T>=p.s&&T<=p.e)}
function barsFrom(E,fmax,pick){let on='',off='';
  for(const r of L.rows){const n=Math.abs(r.x1-r.x0);for(let k=0;k<n;k+=3){const f=r.f0+k/n*(r.f1-r.f0);if(f>fmax)break;const x=r.x0+Math.sign(r.x1-r.x0)*k,v=E(f),h=Math.max(2,v*80*L.k);
    const s=`M${x.toFixed(1)} ${(r.y-h/2).toFixed(1)}v${h.toFixed(1)}`;if(pick(f))on+=s;else off+=s}}
  return `<path d="${on}" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity=".8"/><path d="${off}" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity=".28"/>`}
function bars(){const E=env();if(!E)return '';return barsFrom(f=>E[Math.min(E.length-1,Math.floor(f*E.length))],1,f=>partAt(f)>=0)}
function segsOf(i){const p=S.pads[i],fa=p.s/dur(),fb=Math.min(1,p.e/dur()),out=[];
  for(const r of L.rows){const a=Math.max(fa,r.f0),b=Math.min(fb,r.f1);if(b<=a)continue;
    out.push({i,r,cy:r.y,xa:r.x0+(a-r.f0)/(r.f1-r.f0)*(r.x1-r.x0),xb:r.x0+(b-r.f0)/(r.f1-r.f0)*(r.x1-r.x0),starts:a===fa,ends:b===fb})}
  return out}
function light(c,a){const n=parseInt(c.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255,m=v=>Math.round(v+(255-v)*a);return `rgb(${m(r)},${m(g)},${m(b)})`}
let lit={};  // part i lit while it sings
function parts(){let cov='',wash='',hand='';
  S.pads.forEach((p,i)=>{if(p.lib||!S.take)return;const col=COLORS[colOf(i)][0],k=lit[i]||0;
    for(const g of segsOf(i)){const Lx=Math.min(g.xa,g.xb),Rx=Math.max(g.xa,g.xb),w=Rx-Lx,cy=g.cy;if(w<3)continue;const e=Math.min(.45,12/w),u=`${i}_${g.r.y}`;
      cov+=`<defs><linearGradient id="cv${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#141316" stop-opacity="0"/><stop offset="${e.toFixed(3)}" stop-color="#141316"/><stop offset="${(1-e).toFixed(3)}" stop-color="#141316"/><stop offset="1" stop-color="#141316" stop-opacity="0"/></linearGradient></defs><rect x="${Lx.toFixed(1)}" y="${cy-34*L.k}" width="${w.toFixed(1)}" height="${68*L.k}" fill="url(#cv${u})"/>`;
      wash+=`<defs><linearGradient id="wh${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset=".5" stop-color="${col}" stop-opacity="${Math.min(1,.75+.25*k).toFixed(2)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><rect x="${Lx.toFixed(1)}" y="${(cy-(58+8*k)*L.k).toFixed(1)}" width="${w.toFixed(1)}" height="${((116+16*k)*L.k).toFixed(1)}" fill="url(#wh${u})"/>`;
      for(const [x,side,real] of [[Lx,-1,Lx===g.xa?g.starts:g.ends],[Rx,1,Rx===g.xb?g.ends:g.starts]])if(real)hand+=handle(x,cy,side,col,`${u}_${side}`)}});
  return [cov,wash,hand]}
function handle(x,cy,side,col,u){const lc=light(col,.35),h=54*L.k,w=3.5*Math.sqrt(L.k);
  return `<defs><linearGradient id="hd${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lc}" stop-opacity="0"/><stop offset=".24" stop-color="${lc}"/><stop offset=".43" stop-color="#FFFFFF"/><stop offset=".57" stop-color="#FFFFFF"/><stop offset=".76" stop-color="${lc}"/><stop offset="1" stop-color="${lc}" stop-opacity="0"/></linearGradient></defs>`+
    `<rect x="${(x-w/2).toFixed(1)}" y="${cy-h}" width="${w}" height="${2*h}" rx="${w/2}" fill="url(#hd${u})" ${G}/>`+
    `<g style="mix-blend-mode:screen" opacity=".65"><ellipse cx="${(x+side*3).toFixed(1)}" cy="${cy-10.5}" rx="7.5" ry="3" fill="url(#ca0)"/><ellipse cx="${(x+side*3).toFixed(1)}" cy="${cy}" rx="7.5" ry="3" fill="url(#ca1)"/><ellipse cx="${(x+side*3).toFixed(1)}" cy="${cy+10.5}" rx="7.5" ry="3" fill="url(#ca2)"/><ellipse cx="${x.toFixed(1)}" cy="${cy}" rx="6" ry="10" fill="url(#core)"/></g>`}
// ---------- characters ----------
function budFace(ci,size,ek,mk){const b=D.BUD[ci%8],col=COLORS[ci%8][0],face=D.EY[ek||b[1]]+D.MO[mk||b[2]],sil='<rect x="-80" y="-80" width="160" height="160" rx="44"/>';
  return `<svg x="${-size/2}" y="${-size/2}" width="${size}" height="${size}" viewBox="-100 -100 200 200" overflow="visible"><g fill="#1E1D20" stroke="${col}" stroke-width="13">${sil}</g><g fill="${col}" fill-opacity=".32">${sil}</g><g transform="translate(0 -6) scale(1.12)">${face}</g></svg>`}
function budOf(i,size,ek,mk){const f=faceOf(i)%8;return budFace(colOf(i),size,ek||D.BUD[f][1],mk||D.BUD[f][2])}
function screenGrad(id,inv){const W=L.W,H=L.H,k=Math.sqrt(1+(.58/.42)**2),cx=W/2,cy=.42*H,rx=k*W/2,ry=k*.42*H;
  return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${rx.toFixed(2)}" gradientTransform="${inv} translate(${cx} ${cy}) scale(1 ${(ry/rx).toFixed(5)}) translate(${-cx} ${-cy})"><stop offset="0" stop-color="#2A282C"/><stop offset=".55" stop-color="#1B1A1D"/><stop offset="1" stop-color="#121114"/></radialGradient>`}
let micN=0;
// the mic: his dark parts are the screen's own background pinned to the screen, so they always match what's behind him
function mic(x,y,s,face,sx=1,sy=1,rot=0){const tr=`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)}) translate(0 80) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(0 -80)`,
  inv=`translate(0 80) scale(${(1/sx).toFixed(5)} ${(1/sy).toFixed(5)}) rotate(${(-rot).toFixed(1)}) translate(0 -80) scale(${(1/s).toFixed(5)}) translate(${(-x).toFixed(1)} ${(-y).toFixed(1)})`,id='mbg'+(++micN%9),k=s/.743;
  const body=`<g fill="#1E1D20" stroke="${INK}" stroke-width="7" stroke-linejoin="round"><circle r="88"/><g transform="rotate(6)"><path d="${D.HANDLE}"/><rect x="-44" y="76" width="88" height="22" rx="11"/></g></g>${D.MICF[face]||D.MICF.happy}`;
  const crisp=body.split('#1E1D20').join(`url(#${id})`),glow=body.split('fill="#1E1D20"').join('fill="none"').split('#1E1D20').join('none');
  return `<defs>${screenGrad(id,inv)}</defs><g transform="${tr}">${crisp}</g><g style="filter:blur(${(4.3*k).toFixed(2)}px) saturate(2) hue-rotate(-20deg);mix-blend-mode:screen;opacity:.30"><g transform="${tr}">${glow}</g></g><g style="filter:blur(${(18.4*k).toFixed(2)}px) saturate(2.2) hue-rotate(-20deg) brightness(1.2);mix-blend-mode:screen;opacity:.41"><g transform="${tr}">${glow}</g></g>`}
function bubbleSVG(txt,s=1){if(!txt||s<=0)return '';const w=150,B=M.mode==='hero'?L.heroBubble:L.bubble;
  return `<g transform="translate(${B.x} ${B.y}) scale(${L.bs}) translate(75 23) scale(${s.toFixed(3)}) translate(-75 -23)"><g ${G}><path d="M14 0 h${w} a14 14 0 0 1 14 14 v18 a14 14 0 0 1 -14 14 h-${w} a14 14 0 0 1 -14 -14 v-3 l-11 -6 l11 -6 v-3 a14 14 0 0 1 14 -14z" fill="#141316" stroke="${INK}" stroke-width="2.5"/><text x="${14+w/2}" y="30" text-anchor="middle" font-family="SP" font-size="18" fill="${INK}">${txt}</text></g>${txt.trim()==='REC'?`<circle cx="56" cy="23" r="6" fill="#FF4B4B" ${G}/>`:''}</g>`}
function tileSVG(glow=.18,heart=1,sx=1,sy=1,dx=0,rot=0){const T=L.tile,x=T.x,y=T.y,r=T.s/2,bot=y+r,q=T.s/52;
  return `<circle cx="${x}" cy="${y}" r="${((44+16*glow)*q).toFixed(1)}" fill="${PK}" opacity="${glow.toFixed(2)}" ${G}/><g transform="translate(${(x+dx).toFixed(1)} ${bot}) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-x} ${-bot})"><g ${G}><rect x="${x-r}" y="${y-r}" width="${T.s}" height="${T.s}" rx="${15*q}" fill="${PK}" opacity=".45"/><rect x="${x-r}" y="${y-r}" width="${T.s}" height="${T.s}" rx="${15*q}" fill="none" stroke="${PKW}" stroke-width="${3.4*q}"/><path d="${HP}" transform="translate(${x} ${y+q}) scale(${(.9*heart*q).toFixed(3)})" fill="#FFFFFF"/></g></g>`}
function heartSVG(x,y,s,rot=0,al=1){return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})" opacity="${al.toFixed(2)}"><path d="${HP}" fill="${PK}" opacity=".3" transform="scale(1.6)" ${G}/><path d="${HP}" fill="${BL}" opacity=".7" transform="translate(-2 .6)"/><path d="${HP}" fill="${YE}" opacity=".7" transform="translate(2 -.4)"/><path d="${HP}" fill="${PK}"/><path d="${HP}" fill="#FFB3D4" opacity=".7" transform="translate(0 -1.5) scale(.55)"/><path d="${HP}" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".85"/></g>`}
function ring(x,y,r,col,w,op){return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${Math.max(.1,w).toFixed(1)}" opacity="${Math.max(0,op).toFixed(2)}" ${G}/>`}
// ---------- sound bits ----------
function tone(f0,f1,d,vol=.15,type='sine',t0=0){const a=ac();if(!a||!master)return;const t=a.currentTime+t0,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.05)}
function noise(d,vol=.1,lp=2000,t0=0){const a=ac();if(!a||!master)return;const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n)**2;
  const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();f.type='lowpass';f.frequency.value=lp;g.gain.value=vol;s.buffer=b;s.connect(f);f.connect(g);g.connect(master);s.start(a.currentTime+t0)}
const SFX={tap:()=>tone(900,700,.05,.12),blip:k=>{const f=[523,659,784][k]||880;tone(f,f*1.01,.18,.14,'triangle')},sing:()=>{[784,988,1175,1568].forEach((f,j)=>tone(f,f,.4,.06,'triangle',j*.035))},
  hop:()=>tone(300,900,.18,.12),land:()=>{tone(160,80,.18,.25);noise(.12,.05,3000)},pop:()=>tone(523,1046,.09,.12,'triangle'),crackle:()=>noise(.25,.08,5000),fizz:()=>noise(.3,.09,7000)};
// ---------- the screen ----------
const root=document.createElement('div');root.id='crt';root.className='hide';
root.innerHTML=`<style>
@font-face{font-family:SP;src:url(fonts/league-spartan-900.woff2) format('woff2')}
#crt{position:fixed;inset:0;z-index:60;background:radial-gradient(ellipse at 50% 42%,#2A282C 0%,#1B1A1D 55%,#121114 100%);touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#crt.hide{display:none}#crt svg{position:absolute;inset:0;width:100%;height:100%}
#crt .scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px);pointer-events:none}
#crt .vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.55));pointer-events:none}
#crtmsg{position:fixed;left:50%;bottom:16%;transform:translateX(-50%);font:16px SP;letter-spacing:1px;color:#F6D3A1;text-shadow:0 0 10px rgba(246,211,161,.7);pointer-events:none;opacity:0;transition:opacity .3s;z-index:61;white-space:nowrap}
</style><svg xmlns="${NS}" preserveAspectRatio="xMidYMid meet"><defs>${D.DEFS}</defs><g id="crtw"><g id="crtRB"></g><g id="crtPT"></g><g id="crtUI"></g><g id="crtBD"></g><g id="crtMIC"></g><g id="crtFX"></g><g id="crtTOP"></g></g></svg><div class="scan"></div><div class="vig"></div><div id="crtmsg"></div>`;
document.body.append(root);
const svg=root.querySelector('svg'),W=root.querySelector('#crtw'),Lr={};['RB','PT','UI','BD','MIC','FX','TOP'].forEach(k=>Lr[k]=root.querySelector('#crt'+k));
const set=(k,h)=>{if(Lr[k]._h!==h){Lr[k].innerHTML=h;Lr[k]._h=h}};
function msg(t){const m=root.querySelector('#crtmsg');m.textContent=t;m.style.opacity=1;clearTimeout(m._t);m._t=setTimeout(()=>m.style.opacity=0,1800)}
if(typeof window.toast==='function'){const tf=window.toast;window.toast=function(t){try{tf(t)}catch(e){}if(!root.classList.contains('hide'))msg(String(t).replace(/[^\x20-\x7E]/g,'').trim().toUpperCase())}}
// ---------- state ----------
const M={mode:'rest',t0:0,hop:-9};       // mic: hero | leap | count | rec | stopped | sing | rest
let heroT0=0;function tagFaint(){const due=now()-heroT0>=3;if(!due)setTimeout(()=>{const g=root.querySelector('#crtTag');if(g&&M.mode==='hero')g.style.opacity=.35},Math.max(0,(heroT0+3-now())*1000)+30);return due?.35:0}
let say='AGAIN?',sayT=0,face='happy',arrived=null,fx=[],shake={t:-9,a:0};
function addFx(dur,draw,t0=now()){const e={t0,dur,draw};fx.push(e);loop();return e}
function bubble(t){say=t;sayT=now();loop()}
// ---------- drawing ----------
function drawStatic(){prep();const hero=M.mode==='hero',quiet=hero||M.mode==='count'||M.mode==='leap';
  if(M.mode==='rec'||M.mode==='stopped')return;
  set('RB',S.take&&!quiet?`<g ${G}>${bundle(0,idx(L.LEND))}</g>`:'');
  if(S.take&&!quiet){const [cov,wash,hand]=parts();set('PT',cov+wash+bars()+hand)}else set('PT','');
  // startup = only him + TAP ME! (and his dashed ring); the CHANNELS tag fades in faintly after a few seconds for anyone who came to play something else
  const ring=`<circle cx="${L.hero.x}" cy="${L.hero.y}" r="${(112*L.hero.s/.95).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="6 9" opacity=".55" ${G}/>`;
  set('UI',hero?ring+`<g id="crtTag" style="opacity:${tagFaint()};transition:opacity 1s">${L.tagPlain}</g>`:tileSVG()+L.ui+L.tag);
  try{(0,eval)(D.CENTER.split('#s ').join('#crtUI '))}catch(e){}
  drawBuddies();loop()}
function drawBuddies(){if(M.mode==='hero'||M.mode==='rec'||M.mode==='stopped'||M.mode==='count'||M.mode==='leap'){set('BD','');return}
  const q=L.bud/52;
  set('BD',S.pads.map((p,i)=>{if(i>=8||(arrived&&!arrived[i]))return '';const [x,y]=L.slots[i];
    // a tiny pink heart badge: this one's a favourite
    const fav=typeof libHas==='function'&&libHas(i)&&!(badgePop[i]&&now()-badgePop[i]<.3)?badgeSVG(x,y,q):'';
    return `<g transform="translate(${x} ${y})" ${G}>${budOf(i,L.bud)}</g>`+fav}).join(''))}
const badgePop={};
// favourite badge (approved 15 Dec): pink heart with a cream rim and a soft pink glow, overlapping the buddy's top-right corner
function badgeSVG(x,y,q,k=1){const bx=x+22*q,by=y-22*q,s=.84*q*k;return `<g ${G}><ellipse cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="${(14.5*q*k).toFixed(1)}" ry="${(8*q*k).toFixed(1)}" fill="${PK}" opacity=".35"/><path d="${HP}" transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) scale(${s.toFixed(3)})" fill="${PK}" stroke="#FFF3F8" stroke-width="${(1.3/Math.max(.01,s)).toFixed(2)}"/></g>`}
function popBadge(i){badgePop[i]=now();const [x,y]=L.slots[i],q=L.bud/52;addFx(.3,k=>badgeSVG(x,y,q,Math.max(.01,outback(k,2.4))));setTimeout(drawBuddies,320)}
function micPose(t){const c=L.mic;let x=c.x,y=c.y,s=c.s,sx=1,sy=1,rot=0,f=face;
  if(M.mode==='hero'){const H=L.hero;x=H.x;y=H.y;s=H.s;const b=Math.sin(q12(t)*3.2);y+=-4*Math.max(0,b);sx=1+.02*b;sy=1-.02*b}
  if(M.mode==='leap'&&t-M.t0<1.05)return leapPose(t);
  if(M.mode==='rec'){const v=Math.min(1,LIVE.level*1.8),tq=q12(t);y-=v*6;sx=1+v*.08;sy=1-v*.05;rot=Math.sin(tq*37)*v*6;f='listen'}
  if(t-M.hop<.33){const k=(q12(t)-M.hop)/.33;y-=16*s/.36*Math.sin(Math.PI*k);sx*=1+.05*Math.sin(Math.PI*k*2);sy*=1-.05*Math.sin(Math.PI*k*2)}
  return {x,y,s,sx,sy,rot,f}}
function leapPose(t){const H=L.hero,C=L.mic,u=q12(t-M.t0);  // wind-up squash + shake, stretched launch, shrinking arc, squash landing + settle
  if(u<.25){const k=u/.25;return {x:H.x+Math.sin(u*90)*3*k,y:H.y,s:H.s,sx:1+.14*k,sy:1-.18*k,rot:Math.sin(u*70)*3*k,f:'happy'}}
  if(u<.7){const k=(u-.25)/.45,e=eout(k);return {x:H.x+(C.x-H.x)*e,y:H.y+(C.y-H.y)*e-150*Math.sin(Math.PI*k),s:H.s+(C.s-H.s)*e,sx:.88+.12*k,sy:1.22-.22*k,rot:-12*Math.sin(Math.PI*k),f:'happy'}}
  const k=(u-.7)/.35,w=Math.sin(Math.PI*Math.min(1,k)*2.2)*(1-Math.min(1,k));return {x:C.x,y:C.y,s:C.s,sx:1+.18*w,sy:1-.2*w,rot:0,f:'happy'}}
let raf=0,idleSince=0;
function frame(){raf=0;if(root.classList.contains('hide'))return;const t=now();
  if(M.mode==='rec'||M.mode==='stopped')drawLive(t);
  const p=micPose(t),bk=Math.min(1,(t-sayT)/.16);
  set('MIC',mic(p.x,p.y,p.s,p.f,p.sx,p.sy,p.rot)+bubbleSVG(say,.5+.5*ease(bk)+.12*Math.sin(Math.PI*bk)));
  let o='';fx=fx.filter(e=>{const k=(t-e.t0)/e.dur;if(k<0)return true;if(k>1)return false;o+=e.draw(k,t);return true});
  Lr.FX.innerHTML=o;
  const sk=t-shake.t;if(!(window.CRTLIB&&CRTLIB.S.st==='closing'))W.setAttribute('transform',sk<.3?`translate(${((Math.random()-.5)*2*shake.a*(1-sk/.3)).toFixed(1)} ${((Math.random()-.5)*1.4*shake.a*(1-sk/.3)).toFixed(1)})`:'');
  const busy=fx.length||M.mode!=='rest'||t-sayT<.3||t-M.hop<.4||sk<.3||(window.CRTLIB&&CRTLIB.busy());
  if(busy||M.mode==='hero')raf=requestAnimationFrame(frame)}
function loop(){if(!raf)raf=requestAnimationFrame(frame)}
// ---------- recording: leap, 3-2-1, SING!, the rainbow pours out with your voice ----------
const LIVE={level:0,lev:[],t0:0,stopAt:0,stretch0:0,pulses:[],last:0};
async function startFlow(){if(['leap','count','rec','stopped'].includes(M.mode))return;
  ac();try{stopTransport()}catch(e){}
  if(!navigator.mediaDevices||!window.MediaRecorder){bubble("CAN'T HERE");return}
  let stream;try{try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch(e){}stream=await getMic({echoCancellation:false,noiseSuppression:false,autoGainControl:false})}catch(e){bubble('NEED THE MIC!');return}
  const fromHero=M.mode==='hero';singCancel++;arrived=null;lit={};
  if(fromHero){M.mode='leap';M.t0=now();SFX.crackle();setTimeout(()=>{SFX.land();shake={t:now(),a:3};sparks(L.mic.x,L.mic.y+40,INK)},700)}
  else M.mode='count';
  drawStatic();bubble('');
  const T0=fromHero?1050:150;
  [0,1,2].forEach(k=>setTimeout(()=>{M.mode='count';bubble(String(3-k));SFX.blip(k);const c=[BL,YE,OR][k];addFx(.6,q=>ring(L.mic.x,L.mic.y,30+90*eout(q),c,6*(1-q)+1,1-q))},T0+k*600));
  setTimeout(()=>{bubble('SING!');SFX.sing();[BL,YE,OR].forEach((c,j)=>addFx(.7,q=>ring(L.mic.x,L.mic.y,30+(120+30*j)*eout(q),c,7*(1-q)+1,1-q)));beginRec(stream)},T0+1800)}
function beginRec(stream){recStream=stream;recChunks=[];rec=new MediaRecorder(recStream);rec.ondataavailable=e=>{if(e.data.size)recChunks.push(e.data)};rec.onstop=finishRec;rec.start();
  const a=ac(),an=a.createAnalyser();an.fftSize=1024;a.createMediaStreamSource(recStream).connect(an);const buf=new Float32Array(an.fftSize);
  M.mode='rec';LIVE.t0=now();LIVE.lev=[];LIVE.pulses=[];LIVE.last=0;face='listen';envFor=null;set('PT','');set('BD','');setTimeout(()=>{if(M.mode==='rec')bubble(' REC')},600);
  const tick=()=>{if(M.mode!=='rec')return;an.getFloatTimeDomainData(buf);let m=0;for(const v of buf)m=Math.max(m,Math.abs(v));LIVE.level=m;const el=now()-LIVE.t0;LIVE.lev.push([el,m]);
    if(m>.18&&el-LIVE.last>.14){LIVE.last=el;LIVE.pulses.push({t:now(),v:Math.min(1,m*1.6)})}
    if(el>=REC_MAX){stopRec();return}requestAnimationFrame(tick)};tick();loop()}
function stopRec(){if(M.mode!=='rec'||!rec)return;M.mode='stopped';LIVE.stopAt=now()-LIVE.t0;LIVE.stretch0=now();face='happy';bubble('');SFX.pop();try{rec.stop()}catch(e){}}
function liveLevel(T){const a=LIVE.lev;if(!a.length)return 0;let lo=0,hi=a.length-1;while(lo<hi){const m=(lo+hi)>>1;if(a[m][0]<T)lo=m+1;else hi=m}let v=0;for(let j=Math.max(0,lo-2);j<=Math.min(a.length-1,lo+2);j++)v=Math.max(v,a[j][1]);return Math.min(1,v*2.2)}
function drawLive(t){const el=M.mode==='rec'?t-LIVE.t0:LIVE.stopAt;let span=REC_MAX;  // the rows show 15 s while recording, then stretch to fill
  if(M.mode==='stopped'){const k=eout((t-LIVE.stretch0)/.5);span=REC_MAX+(Math.max(.5,LIVE.stopAt)-REC_MAX)*k}
  const f=Math.min(1,el/span),head=M.mode==='rec'&&t-LIVE.t0<.15?L.LA*(t-LIVE.t0)/.15:Lof(f);
  set('RB',`<g ${G}>${bundle(0,idx(head))}</g>`);
  set('PT',barsFrom(ff=>liveLevel(ff*span),f,()=>true));
  const p=at(head),v=M.mode==='rec'?LIVE.level:0;let o='';
  LIVE.pulses=LIVE.pulses.filter(q=>{const d=(t-q.t)*760;if(d>head)return false;const pp=at(d);o+=`<ellipse cx="${pp[0].toFixed(1)}" cy="${pp[1].toFixed(1)}" rx="${(8+8*q.v).toFixed(1)}" ry="${(8+8*q.v).toFixed(1)}" fill="url(#core)" opacity="${(.5+.5*q.v).toFixed(2)}"/>`;return true});
  if(M.mode==='rec'){const r=14+18*v;o+=`<g style="mix-blend-mode:screen"><ellipse cx="${(p[0]-4).toFixed(1)}" cy="${(p[1]-3).toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r*.7).toFixed(1)}" fill="url(#ca0)"/><ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r*.7).toFixed(1)}" fill="url(#ca1)"/><ellipse cx="${(p[0]+4).toFixed(1)}" cy="${(p[1]+3).toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r*.7).toFixed(1)}" fill="url(#ca2)"/><ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="${(r*.8).toFixed(1)}" ry="${(r*.8).toFixed(1)}" fill="url(#core)"/></g>`}
  Lr.TOP.innerHTML=o}
// ---------- sing-back: he sings each sound back; each buddy rides the rainbow to its spot ----------
let singCancel=0;
function crtSingBack(){const run=++singCancel,a=ac();M.mode='sing';Lr.TOP.innerHTML='';arrived=S.pads.map(()=>false);lit={};drawStatic();bubble('LISTEN!');
  const atT=(t,fn)=>setTimeout(()=>{if(run===singCancel&&!rec)fn()},Math.max(0,(t-a.currentTime)*1000));
  let T=a.currentTime+.35;
  S.pads.forEach((p,i)=>{const b=bufs[i];if(!b||i>=8){if(arrived)arrived[i]=true;return}const col=COLORS[colOf(i)][0],syl=syllables(b),t0=T;hit(i,t0);
    atT(t0,()=>{face='sing';lit[i]=1;drawStatic()});
    syl.forEach((s,k)=>atT(t0+s,()=>{M.hop=q12(now());addFx(.6,q=>ring(L.mic.x,L.mic.y,24+70*eout(q),col,5*(1-q)+1,1-q));
      const g=segsOf(i)[0];if(g){const Lp=Lnear((g.xa+g.xb)/2,g.cy);addFx(Math.max(.2,Lp/760),q=>{const pp=at(q*Lp);return `<ellipse cx="${pp[0]}" cy="${pp[1]}" rx="11" ry="11" fill="${col}" opacity=".8" ${G}/><ellipse cx="${pp[0]}" cy="${pp[1]}" rx="7" ry="7" fill="url(#core)"/>`})}
      if(k===syl.length-1)setTimeout(()=>ride(i,run),180)}));
    atT(t0+b.duration,()=>{lit[i]=0;drawStatic()});
    T=t0+b.duration+.18});
  atT(T+.6,()=>{face='cheer';bubble('YAY!');M.hop=q12(now());SFX.sing();setTimeout(()=>{if(run!==singCancel)return;face='happy';M.mode='rest';arrived=null;drawStatic();bubble('AGAIN?')},1400)})}
function ride(i,run){const g=segsOf(i)[0];if(!g||run!==singCancel){if(arrived)arrived[i]=true;drawBuddies();return}
  const col=COLORS[colOf(i)][0],La=Lnear((g.xa+g.xb)/2,g.cy),Lb=L.lslot[i],dd=Math.max(.35,Math.abs(Lb-La)/1500)+.1,[sx,sy]=L.slots[i];
  SFX.pop();addFx(dd,q=>{const pp=at(La+(Lb-La)*eout(q));return `<ellipse cx="${pp[0].toFixed(1)}" cy="${pp[1].toFixed(1)}" rx="13" ry="13" fill="${col}" opacity=".85" ${G}/><ellipse cx="${pp[0].toFixed(1)}" cy="${pp[1].toFixed(1)}" rx="9" ry="9" fill="url(#core)"/>`});
  const base=at(Lb);   // then it hops up off the rainbow onto its spot: stretched launch, squash landing with sparks, settle
  setTimeout(()=>{if(run!==singCancel)return;SFX.hop();addFx(.38,q=>{const k=q12(q*.38)/.38,x=base[0]+(sx-base[0])*k,y=base[1]+(sy-base[1])*k-60*Math.sin(Math.PI*k);return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(.85 1.2)" ${G}>${budOf(i,L.bud,'big','laugh')}</g>`});
    setTimeout(()=>{if(run!==singCancel)return;SFX.land();sparks(sx,sy+22,col);landSquash(i)},380)},dd*1000)}
function landSquash(i,after){const [x,y]=L.slots[i];
  addFx(.55,q=>{const v=q12(q*.55);let sx,sy;if(v<.1){sx=1.3;sy=.68}else if(v<.3){const u=(v-.1)/.2;sx=1.3-.42*ease(u);sy=.68+.5*ease(u)}else{const u=(v-.3)/.25,w=Math.cos(Math.PI*u*2.5)*(1-u);sx=1+.12*w;sy=1-.14*w}
    return `<g transform="translate(${x} ${y}) translate(0 ${L.bud/2}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(0 ${-L.bud/2})" ${G}>${budOf(i,L.bud,'arcs','laugh')}</g>`});
  setTimeout(()=>{if(arrived)arrived[i]=true;drawBuddies();after&&after()},550)}
function sparks(x,y,col){addFx(.4,q=>{let o=ring(x,y,20+40*q,col,4*(1-q),1-q);for(let j=0;j<9;j++){const a=Math.PI+Math.PI*j/8,r=26+34*q;o+=`<circle cx="${(x+Math.cos(a)*r).toFixed(1)}" cy="${(y+Math.sin(a)*r*.6).toFixed(1)}" r="${(2.6*(1-q)+.6).toFixed(1)}" fill="${[col,'#FFF3DC',PKL][j%3]}" opacity="${(1-q).toFixed(2)}" ${G}/>`}return o})}
// ---------- taps ----------
function pt(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(Lr.MIC.getScreenCTM().inverse())}
function near(p,x,y,r){return Math.hypot(p.x-x,p.y-y)<r}
function hitButton(p){for(const b of L.btn)if(Math.abs(p.x-b.x)<b.w/2+6&&Math.abs(p.y-b.y)<b.h/2+6)return b.id;return null}
const H={};  // extra handlers other parts plug in (editing, Library)
root.addEventListener('pointerdown',e=>{ac();const p=pt(e);
  if(window.CRTLIB&&CRTLIB.isOpen()){CRTLIB.down(p,e);return}
  if(M.mode==='rec'){stopRec();return}
  if(['leap','count','stopped'].includes(M.mode))return;
  const m=M.mode==='hero'?L.hero:L.mic,onMic=near(p,m.x,m.y,104*m.s)||(Math.abs(p.x-m.x)<48*m.s&&p.y>m.y&&p.y<m.y+260*m.s);if(onMic){SFX.tap();startFlow();return}
  const b=hitButton(p);
  if(M.mode==='hero'){if(b==='chan'&&now()-heroT0>=3)$('dkMode').click();return}
  if(b==='wand'){if(S.take){snap();applyChop(true);bubble('MAGIC!')}return}
  if(b==='undo'){$('undo').onclick();return}
  if(b==='fx'){$('dkFx').click();return}
  if(b==='chan'){$('dkMode').click();return}
  if(b==='tile'){window.CRTLIB&&CRTLIB.open();return}
  if(H.down&&H.down(p,e))return;
  for(let i=0;i<Math.min(8,S.pads.length);i++)if(near(p,L.slots[i][0],L.slots[i][1],L.bud*.6)){hit(i);M.hop=q12(now());return}
  if(S.take&&M.mode!=='hero'){for(const r of L.rows)if(Math.abs(p.y-r.y)<56*L.k){const f=r.f0+(p.x-r.x0)/(r.x1-r.x0)*(r.f1-r.f0);if(f>=r.f0&&f<=r.f1){const i=partAt(f);if(i>=0){hit(i);lit[i]=1;drawStatic();setTimeout(()=>{lit[i]=0;drawStatic()},350);return}}}}
});
// ---------- follow the app ----------
function visible(){return typeof cur!=='undefined'&&cur==='record'&&!document.getElementById('boot')}
let wasBoot=true;
function pickLayout(){const n=(typeof LAYOUT!=='undefined'&&LAYOUT.name)||'phonep',nl=n==='padp'?D.upright:(n==='pad'||n==='phonel')?D.sideways:D.phone;
  if(nl!==L||!svg.getAttribute('viewBox')){L=nl;prep();svg.setAttribute('viewBox',`0 0 ${L.W} ${L.H}`);Object.values(Lr).forEach(g=>{g.innerHTML='';g._h=null});envFor=null;if(window.CRTLIB)CRTLIB.relayout&&CRTLIB.relayout()}}
function sync(){pickLayout();const on=visible();root.classList.toggle('hide',!on);if(on){if(wasBoot&&M.mode==='rest'&&typeof recHero!=='undefined'&&recHero){M.mode='hero';heroT0=now();bubble('TAP ME!')}wasBoot=false;drawStatic()}}
window.CRT={setFace:f=>{face=f;loop()},popBadge,tone,noise,screenGrad,COLS:()=>COLORS,W,sync,draw:drawStatic,drawBuddies,M,L:()=>L,H,set,Lr,addFx,bubble,budOf,budFace,heartSVG,tileSVG,ring,sparks,landSquash,partAt,segsOf,Lnear,at,SFX,loop,shakeIt:a=>{shake={t:now(),a}},pt,near,now,ease,eout,outback,q12,svg,root,lit:()=>lit,arrivedSet:v=>{arrived=v}};
const wrap=(n,after)=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(){const r=f.apply(this,arguments);try{after()}catch(e){console.warn(e)}return r}};
wrap('show',sync);wrap('renderRecord',()=>{if(M.mode!=='rec'&&M.mode!=='stopped')drawStatic()});
window.singBack=crtSingBack;
prep();setTimeout(sync,0);addEventListener('resize',()=>setTimeout(sync,60));setInterval(()=>{if(!root.classList.contains('hide')!==visible()){if(document.getElementById('boot'))wasBoot=true;sync()}},250);
})();
