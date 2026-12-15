// Echo Pop: the CRT Record screen (approved design, Dec 2026). Draws Record as glowing light on the tube screen:
// the mic in his corner, the rainbow track the recording sits on, the chopped sounds, buddies on the shelf,
// the heart tile (Library) and the bottom row. It reads the app's own state (S, bufs) and calls its own actions.
(()=>{
const D=window.CRTD;if(!D)return;
const NS='http://www.w3.org/2000/svg',G='filter="url(#glow)"',INK=D.INK,PK='#FF5FA2',PKL='#FF9CC8',PKW='#FFF3F8',HP='M0 9 C-14 -1 -11 -13 0 -6 C11 -13 14 -1 0 9Z';
let L=D.phone;
// ---------- path helpers ----------
let CUM=[];
function prep(){CUM=[0];for(let i=1;i<L.pts.length;i++){const a=L.pts[i-1],b=L.pts[i];CUM.push(CUM[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}}
function idx(v){let lo=0,hi=CUM.length-1;while(lo<hi){const m=(lo+hi)>>1;if(CUM[m]<v)lo=m+1;else hi=m}return lo}
function lane(i0,i1,d){const P=L.pts,o=[];for(let i=i0;i<=i1;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1;o.push((P[i][0]+dy/n*d).toFixed(1)+' '+(P[i][1]-dx/n*d).toFixed(1))}return 'M'+o.join(' L')}
function bundle(i0,i1,cols,w=9,gap=1.5,op=1){if(i1-i0<1)return '';return cols.map((c,k)=>`<path d="${lane(i0,i1,(1-k)*(w+gap))}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" opacity="${op}"/>`).join('')}
// ---------- the recording on the rows ----------
function xyOf(f){for(const r of L.rows)if(f>=r.f0&&f<=r.f1)return {x:r.x0+(f-r.f0)/(r.f1-r.f0)*(r.x1-r.x0),y:r.y,row:r};return null}
let ENV=null,envFor=null;
function env(){if(!S.take)return null;if(envFor===S.take)return ENV;const d=S.take.data,n=660,k=Math.max(1,Math.floor(d.length/n)),e=[];
  for(let i=0;i<n;i++){let s=0;for(let j=i*k;j<Math.min(d.length,(i+1)*k);j++)s+=d[j]*d[j];e.push(Math.sqrt(s/k))}
  const so=[...e].sort((a,b)=>a-b),m=so[Math.floor(n*.9)]||1;ENV=e.map(v=>Math.min(1,v/m));envFor=S.take;return ENV}
const dur=()=>S.take?S.take.data.length/S.take.rate:1;
function partAt(f){const T=f*dur();return S.pads.findIndex(p=>!p.lib&&T>=p.s&&T<=p.e)}
function bars(){const E=env();if(!E)return '';let on='',off='';
  for(const r of L.rows){const n=Math.abs(r.x1-r.x0);for(let k=0;k<n;k+=3){const x=r.x0+Math.sign(r.x1-r.x0)*k,f=r.f0+k/n*(r.f1-r.f0),v=E[Math.min(E.length-1,Math.floor(f*E.length))],h=Math.max(2,v*80);
    const s=`M${x.toFixed(1)} ${(r.y-h/2).toFixed(1)}v${h.toFixed(1)}`;if(partAt(f)>=0)on+=s;else off+=s}}
  return `<path d="${on}" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity=".8"/><path d="${off}" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity=".28"/>`}
function segsOf(i){const p=S.pads[i],fa=p.s/dur(),fb=Math.min(1,p.e/dur()),out=[];
  for(const r of L.rows){const a=Math.max(fa,r.f0),b=Math.min(fb,r.f1);if(b<=a)continue;
    out.push({i,r,cy:r.y,xa:r.x0+(a-r.f0)/(r.f1-r.f0)*(r.x1-r.x0),xb:r.x0+(b-r.f0)/(r.f1-r.f0)*(r.x1-r.x0),starts:a===fa,ends:b===fb})}
  return out}
function light(c,a){const n=parseInt(c.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255,m=v=>Math.round(v+(255-v)*a);return `rgb(${m(r)},${m(g)},${m(b)})`}
function parts(){let cov='',wash='',hand='';
  S.pads.forEach((p,i)=>{if(p.lib||!S.take)return;const col=COLORS[i%8][0];
    for(const g of segsOf(i)){const Lx=Math.min(g.xa,g.xb),Rx=Math.max(g.xa,g.xb),w=Rx-Lx,cy=g.cy;if(w<3)continue;const e=Math.min(.45,12/w),u=`${i}_${g.r.y}`;
      cov+=`<defs><linearGradient id="cv${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#141316" stop-opacity="0"/><stop offset="${e.toFixed(3)}" stop-color="#141316"/><stop offset="${(1-e).toFixed(3)}" stop-color="#141316"/><stop offset="1" stop-color="#141316" stop-opacity="0"/></linearGradient></defs><rect x="${Lx.toFixed(1)}" y="${cy-34}" width="${w.toFixed(1)}" height="68" fill="url(#cv${u})"/>`;
      wash+=`<defs><linearGradient id="wh${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset=".5" stop-color="${col}" stop-opacity=".75"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><rect class="part" data-i="${i}" x="${Lx.toFixed(1)}" y="${cy-58}" width="${w.toFixed(1)}" height="116" fill="url(#wh${u})"/>`;
      for(const [x,side,real] of [[Lx,-1,Lx===g.xa?g.starts:g.ends],[Rx,1,Rx===g.xb?g.ends:g.starts]])if(real)hand+=handle(x,cy,side,col,`${u}_${side}`)}});
  return [cov,wash,hand]}
function handle(x,cy,side,col,u){const lc=light(col,.35),h=54,w=3.5;
  return `<defs><linearGradient id="hd${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lc}" stop-opacity="0"/><stop offset=".24" stop-color="${lc}"/><stop offset=".43" stop-color="#FFFFFF"/><stop offset=".57" stop-color="#FFFFFF"/><stop offset=".76" stop-color="${lc}"/><stop offset="1" stop-color="${lc}" stop-opacity="0"/></linearGradient></defs>`+
    `<rect x="${(x-w/2).toFixed(1)}" y="${cy-h}" width="${w}" height="${2*h}" rx="${w/2}" fill="url(#hd${u})" ${G}/>`+
    `<g style="mix-blend-mode:screen" opacity=".65"><ellipse cx="${(x+side*3).toFixed(1)}" cy="${cy-10.5}" rx="7.5" ry="3" fill="url(#ca0)"/><ellipse cx="${(x+side*3).toFixed(1)}" cy="${cy}" rx="7.5" ry="3" fill="url(#ca1)"/><ellipse cx="${(x+side*3).toFixed(1)}" cy="${cy+10.5}" rx="7.5" ry="3" fill="url(#ca2)"/><ellipse cx="${x.toFixed(1)}" cy="${cy}" rx="6" ry="10" fill="url(#core)"/></g>`}
// ---------- characters ----------
function budFace(ci,size,ek,mk){const b=D.BUD[ci%8],col=COLORS[ci%8][0],face=D.EY[ek||b[1]]+D.MO[mk||b[2]],sil='<rect x="-80" y="-80" width="160" height="160" rx="44"/>';
  return `<svg x="${-size/2}" y="${-size/2}" width="${size}" height="${size}" viewBox="-100 -100 200 200" overflow="visible"><g fill="#1E1D20" stroke="${col}" stroke-width="13">${sil}</g><g fill="${col}" fill-opacity=".32">${sil}</g><g transform="translate(0 -6) scale(1.12)">${face}</g></svg>`}
function budOf(i,size,ek,mk){const f=faceOf(i)%8;return budFace(i,size,ek||D.BUD[f][1],mk||D.BUD[f][2])}
// the mic: his dark parts are the screen's own background, pinned to the screen, so they always match what's behind him
function screenGrad(id,inv){const W=L.W,H=L.H,k=Math.sqrt(1+(.58/.42)**2),cx=W/2,cy=.42*H,rx=k*W/2,ry=k*.42*H;
  return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${rx.toFixed(2)}" gradientTransform="${inv} translate(${cx} ${cy}) scale(1 ${(ry/rx).toFixed(5)}) translate(${-cx} ${-cy})"><stop offset="0" stop-color="#2A282C"/><stop offset=".55" stop-color="#1B1A1D"/><stop offset="1" stop-color="#121114"/></radialGradient>`}
let micN=0;
function mic(x,y,s,face,sx=1,sy=1,rot=0){const tr=`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s}) translate(0 80) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(0 -80)`,
  inv=`translate(0 80) scale(${(1/sx).toFixed(5)} ${(1/sy).toFixed(5)}) rotate(${(-rot).toFixed(1)}) translate(0 -80) scale(${(1/s).toFixed(5)}) translate(${-x.toFixed(1)} ${-y.toFixed(1)})`,id='mbg'+(++micN),k=s/.743;
  const body=`<g fill="#1E1D20" stroke="${INK}" stroke-width="7" stroke-linejoin="round"><circle r="88"/><g transform="rotate(6)"><path d="${D.HANDLE}"/><rect x="-44" y="76" width="88" height="22" rx="11"/></g></g>${D.MICF[face]||D.MICF.happy}`;
  const crisp=body.split('#1E1D20').join(`url(#${id})`),glow=body.split('fill="#1E1D20"').join('fill="none"').split('#1E1D20').join('none');
  return `<defs>${screenGrad(id,inv)}</defs><g transform="${tr}">${crisp}</g><g style="filter:blur(${(4.3*k).toFixed(2)}px) saturate(2) hue-rotate(-20deg);mix-blend-mode:screen;opacity:.30"><g transform="${tr}">${glow}</g></g><g style="filter:blur(${(18.4*k).toFixed(2)}px) saturate(2.2) hue-rotate(-20deg) brightness(1.2);mix-blend-mode:screen;opacity:.41"><g transform="${tr}">${glow}</g></g>`}
function bubble(txt,s=1){const w=150,B=L.bubble;
  return `<g transform="translate(${B.x} ${B.y}) translate(75 23) scale(${s.toFixed(3)}) translate(-75 -23)"><g ${G}><path d="M14 0 h${w} a14 14 0 0 1 14 14 v18 a14 14 0 0 1 -14 14 h-${w} a14 14 0 0 1 -14 -14 v-3 l-11 -6 l11 -6 v-3 a14 14 0 0 1 14 -14z" fill="#141316" stroke="${INK}" stroke-width="2.5"/><text x="${14+w/2}" y="30" text-anchor="middle" font-family="SP" font-size="18" fill="${INK}">${txt}</text></g>${txt.trim()==='REC'?`<circle cx="56" cy="23" r="6" fill="#FF4B4B" ${G}/>`:''}</g>`}
function tile(glow=.18,heart=1){const T=L.tile,x=T.x,y=T.y,r=T.s/2;
  return `<circle cx="${x}" cy="${y}" r="${44+16*glow}" fill="${PK}" opacity="${glow}" ${G}/><g ${G}><rect x="${x-r}" y="${y-r}" width="${T.s}" height="${T.s}" rx="15" fill="${PK}" opacity=".45"/><rect x="${x-r}" y="${y-r}" width="${T.s}" height="${T.s}" rx="15" fill="none" stroke="${PKW}" stroke-width="3.4"/><path d="${HP}" transform="translate(${x} ${y+1}) scale(${(.9*heart).toFixed(3)})" fill="#FFFFFF"/></g>`}
// ---------- the screen ----------
const root=document.createElement('div');root.id='crt';root.className='hide';
root.innerHTML=`<style>
@font-face{font-family:SP;src:url(fonts/league-spartan-900.woff2) format('woff2')}
#crt{position:fixed;inset:0;z-index:60;background:radial-gradient(ellipse at 50% 42%,#2A282C 0%,#1B1A1D 55%,#121114 100%);touch-action:none;-webkit-user-select:none;user-select:none}
#crt.hide{display:none}#crt svg{position:absolute;inset:0;width:100%;height:100%}
#crt .scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px);pointer-events:none}
#crt .vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.55));pointer-events:none}
</style><svg id="crtsvg" xmlns="${NS}" preserveAspectRatio="xMidYMid meet"><defs>${D.DEFS}</defs><g id="crtg"></g></svg><div class="scan"></div><div class="vig"></div>`;
document.body.append(root);
const svg=root.querySelector('svg'),G0=root.querySelector('#crtg');
let say='AGAIN?';
function draw(){if(root.classList.contains('hide'))return;svg.setAttribute('viewBox',`0 0 ${L.W} ${L.H}`);
  const [cov,wash,hand]=parts();const empty=!S.take;
  G0.innerHTML=
    `<g ${G}>${bundle(0,idx(empty?CUM[idx(L.LA)]:L.LEND),D.LANES)}</g>`+cov+wash+bars()+hand+
    bubble(say)+mic(L.mic.x,L.mic.y,L.mic.s,'happy')+
    S.pads.map((p,i)=>i<8?`<g class="bud" data-i="${i}" transform="translate(${L.slots[i][0]} ${L.slots[i][1]})" ${G}>${budOf(i,L.bud)}</g>`:'').join('')+
    tile()+L.ui;
  try{(0,eval)(D.CENTER.replaceAll('#s ','#crtg '))}catch(e){}}
// ---------- taps: hand off to the app's own actions ----------
function pt(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
function near(p,x,y,r){return Math.hypot(p.x-x,p.y-y)<r}
root.addEventListener('pointerdown',e=>{ac();const p=pt(e);
  if(near(p,L.mic.x,L.mic.y+12,46)){$('recbtn').onclick();return}
  for(let i=0;i<Math.min(8,S.pads.length);i++)if(near(p,L.slots[i][0],L.slots[i][1],30)){hit(i);if(window.singEl)try{}catch(_){}return}
  if(S.take){for(const r of L.rows)if(Math.abs(p.y-r.y)<56){const f=r.f0+(p.x-r.x0)/(r.x1-r.x0)*(r.f1-r.f0);if(f>=r.f0&&f<=r.f1){const i=partAt(f);if(i>=0){hit(i);return}}}}
  if(near(p,72,788,30)){applyChop(true);toast('✨ Magic split!');return}
  if(near(p,340,163,26)){$('undo').onclick();return}
  if(near(p,318,788,30)){$('dkFx').click();return}
  if(p.x>100&&p.x<290&&Math.abs(p.y-788)<30){$('dkMode')?$('dkMode').click():null;return}
});
// ---------- follow the app ----------
function sync(){const on=typeof cur!=='undefined'&&cur==='record'&&!document.getElementById('boot');root.classList.toggle('hide',!on);if(on){prep();draw()}}
window.CRT={sync,draw,setSay:t=>{say=t;draw()}};
const wrap=(n,after)=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(){const r=f.apply(this,arguments);try{after()}catch(e){console.warn(e)}return r}};
wrap('show',sync);wrap('renderRecord',draw);wrap('drawWave',draw);
const sayF=window.say;if(typeof sayF==='function')window.say=function(a){sayF(a);say=String(a).toUpperCase();draw()};
prep();setTimeout(sync,0);setInterval(()=>{if(!root.classList.contains('hide')!==(cur==='record'&&!document.getElementById('boot')))sync()},300);
})();
