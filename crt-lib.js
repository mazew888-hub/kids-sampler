// Echo Pop: the Library on the CRT screen (approved Dec 2026).
// Tap the heart tile: it squashes, boops and sends out one pink ring that jostles what it passes; when the ring
// strikes the top there's a soft knock and a small shake, and the MOST LOVED panel drops down over the top of the
// screen and lands with a thunk, a small bounce and a jingle. Tap a row to hear it; drag to scroll; press and hold
// a buddy to lift it out, drag it to the pink edge and it jumps onto the next free spot (score +1).
// Tap the tile again: the ring kicks the panel straight up (Newton's cradle), it shuts with a rigid shake and a
// quick CRT glitch.
(()=>{
const C=window.CRT;if(!C)return;
const G='filter="url(#glow)"',INK=CRTD.INK,PK='#FF5FA2',PKL='#FF9CC8',PKW='#FFF3F8',HP='M0 9 C-14 -1 -11 -13 0 -6 C11 -13 14 -1 0 9Z',
  BL='#3BA7D3',OR='#E5571F',GOLD='#F6C94A',SILV='#D5DCE6',BRON='#E0915A',SPEED=1500;
const {now,ease,eout,outback,q12}=C;
const Lay=()=>C.L(),EDGE=()=>Lay().edge,Wd=()=>Lay().W,Hd=()=>Lay().H;
const svg=C.svg,NS='http://www.w3.org/2000/svg';
const g=document.createElementNS(NS,'g');g.id='crtLIB';svg.append(g);
const defs=document.createElementNS(NS,'defs');svg.querySelector('defs').after(defs);
// state
const S2={st:'shut',t0:0,tTap:-9,sel:-1,scroll:0,drag:null,press:null};
let raf=0;
const sfx={boop:()=>{C.tone(520,330,.16,.16,'sine');C.tone(1040,700,.08,.05,'triangle')},knock:()=>{C.tone(140,90,.12,.2);C.noise(.06,.05,1500)},
  thunk:()=>{C.tone(110,55,.22,.3);C.noise(.12,.08,900)},jingle:()=>{[1319,1568,2093].forEach((f,j)=>C.tone(f,f,.25,.05,'triangle',.06+j*.06))},
  click:()=>{C.tone(1800,900,.04,.1,'square')},buzz:()=>{C.tone(60,60,.22,.08,'sawtooth');C.noise(.22,.05,6000)},
  lift:()=>C.tone(400,800,.12,.1,'triangle'),edge:()=>{C.tone(240,180,.1,.15)}};
// ---------- the table ----------
function loved(){return LIB.map((L,j)=>({L,j})).sort((a,b)=>((b.L.score||0)-(a.L.score||0))||((b.L.t||0)-(a.L.t||0)))}
const rankTxt=i=>i<3?['1ST','2ND','3RD'][i]:`${i+1}TH`,rankCol=i=>i<3?[GOLD,SILV,BRON][i]:INK;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TY=86,Y0=150,STEP=44;
function faceKeys(L){const b=CRTD.BUD[(L.face||0)%8];return [b[1],b[2]]}
function rowsSVG(t,tIn){const list=loved(),E=EDGE(),W=Wd();let o='';const cx=W/2;
  // title + hearts
  const k=tIn==null?1:(t-tIn)/.3;
  if(k>0){const s=outback(Math.min(1,k),2.2),beat=1+.08*Math.pow(Math.max(0,Math.sin((t-(tIn||0))*6)),8),hk=tIn==null?1:(t>tIn+.1?outback(Math.min(1,(t-tIn-.1)/.3),2.6):0);
    o+=`<g transform="translate(${cx} ${TY-9}) scale(${s.toFixed(3)}) translate(${-cx} ${-TY+9})"><text x="${cx}" y="${TY}" text-anchor="middle" font-family="SP" font-size="25" letter-spacing="3" fill="#FFFFFF" ${G}>MOST LOVED</text></g>`;
    for(const sg of [-1,1])o+=`<path transform="translate(${cx+sg*116} ${TY-10}) scale(${(1.25*hk*beat).toFixed(3)})" d="${HP}" fill="${PK}" ${G}/>`;
    const h2=tIn==null?1:Math.min(1,Math.max(0,(t-tIn-.15)/.2));
    o+=[[42,'middle','RANK'],[130,'start','NAME'],[W-26,'end','SCORE']].map(([x,a,s_])=>`<text x="${x}" y="${TY+38}" text-anchor="${a}" font-family="SP" font-size="12" letter-spacing="2" fill="${PKL}" opacity="${h2.toFixed(2)}" ${G}>${s_}</text>`).join('')}
  if(!list.length){o+=`<text x="${cx}" y="${Y0+40}" text-anchor="middle" font-family="SP" font-size="16" fill="${INK}" opacity=".8" ${G}>HOLD A BUDDY STILL</text><text x="${cx}" y="${Y0+66}" text-anchor="middle" font-family="SP" font-size="16" fill="${INK}" opacity=".8" ${G}>TO LOVE ITS SOUND</text>`;return o}
  // rows (clipped above the edge, scrollable)
  let r='';const blink=Math.floor(t*3)%2===0;
  list.forEach(({L},i)=>{const y=Y0+i*STEP-S2.scroll;if(y<Y0-30||y>E-10)return;
    const tl=tIn==null?-1:tIn+.22+i*.07;if(tIn!=null&&t<tl)return;const u=tIn==null?1:(t-tl)/.28;
    let dy=0,al=1,sq;const ph=i*1.7,tq=q12(t),rot=4*Math.sin(tq*5+ph);sq=.04*Math.sin(tq*7+ph);
    if(u<1){dy=-34*(1-eout(u))+6*Math.sin(Math.PI*Math.min(1,u*1.4))*(1-u);al=Math.min(1,u*3);sq=.18*Math.sin(Math.PI*Math.min(1,u*1.6))*(1-u)}
    const rc=rankCol(i),sel=S2.sel===i,lifted=S2.drag&&S2.drag.L===L,[ek,mk]=faceKeys(L),dim=lifted?.35:1;
    const nm=esc((L.name||'').toUpperCase()),fs=Math.max(13,Math.min(sel?21:19,(sel?21:19)*13/Math.max(13,nm.length)));
    r+=`<g opacity="${(al*dim).toFixed(2)}" transform="translate(0 ${dy.toFixed(1)})">`;
    if(i<3)r+=`<rect x="14" y="${y-19}" width="${W-28}" height="38" rx="11" fill="${rc}" opacity=".08"/>`;
    if(sel)r+=`<rect x="14" y="${y-24}" width="${W-28}" height="48" rx="14" fill="none" stroke="${PKW}" stroke-width="2.6" ${G}/>`+(blink?`<path d="M2 ${y-8} L14 ${y} L2 ${y+8} Z" fill="${PKW}" ${G}/>`:'');
    const face=lifted?'':(sel?C.budFace(L.c||0,46,'squeeze','O'):C.budFace(L.c||0,36,ek,mk));
    r+=`<text x="42" y="${y+6}" text-anchor="middle" font-family="SP" font-size="16" fill="${rc}" ${G}>${rankTxt(i)}</text>`+
      `<g transform="translate(92 ${y}) rotate(${sel?0:rot.toFixed(1)}) translate(0 18) scale(${(1+sq).toFixed(3)} ${(1-sq).toFixed(3)}) translate(0 -18)" ${G}>${face}</g>`+
      `<text x="130" y="${y+7}" font-family="SP" font-size="${fs.toFixed(1)}" fill="${sel?'#FFFFFF':INK}" ${G}>${nm}</text>`+
      `<text x="${W-26}" y="${y+7}" text-anchor="end" font-family="SP" font-size="19" fill="${rc}" ${G}>${String(L.score||0).padStart(3,'0')}</text></g>`});
  return o+`<g clip-path="url(#libclip)">${r}</g>`}
// ---------- panel ----------
function panelSVG(py,t,tIn){const E=EDGE(),W=Wd();
  return `<g transform="translate(0 ${py.toFixed(1)})">`+
    `<rect x="-30" y="${E-14}" width="${W+60}" height="46" fill="#000" opacity=".5" filter="url(#psh)"/>`+
    `<rect x="-30" y="${E-10}" width="${W+60}" height="30" fill="${PK}" opacity=".28" filter="url(#psh)"/>`+
    `<rect x="0" y="-900" width="${W}" height="${E+900}" fill="url(#pgrad)"/><rect x="0" y="-900" width="${W}" height="${E+900}" fill="url(#pblush)"/>`+
    rowsSVG(t,tIn)+
    `<rect x="0" y="${E-3.5}" width="${W}" height="3" fill="${BL}" opacity=".55"/><rect x="0" y="${E+.5}" width="${W}" height="3" fill="${OR}" opacity=".45"/>`+
    `<rect x="0" y="${E-2}" width="${W}" height="4" fill="${PK}" opacity=".6" filter="url(#pln)"/><rect x="0" y="${E-1.5}" width="${W}" height="3" fill="#FF8DBF"/></g>`}
function setDefs(){const E=EDGE(),W=Wd();
  defs.innerHTML=C.screenGrad('pgrad','')+
    `<linearGradient id="pblush" gradientUnits="userSpaceOnUse" x1="0" y1="${E}" x2="0" y2="0"><stop offset="0" stop-color="${PK}" stop-opacity=".4"/><stop offset=".35" stop-color="${PK}" stop-opacity=".15"/><stop offset="1" stop-color="${PK}" stop-opacity="0"/></linearGradient>`+
    `<filter id="psh" filterUnits="userSpaceOnUse" x="-80" y="${E-120}" width="${W+160}" height="260"><feGaussianBlur stdDeviation="14"/></filter>`+
    `<filter id="pln" filterUnits="userSpaceOnUse" x="-40" y="${E-40}" width="${W+80}" height="80"><feGaussianBlur stdDeviation="3"/></filter>`+
    `<clipPath id="libclip"><rect x="0" y="${Y0-30}" width="${W}" height="${E-Y0+24}"/></clipPath>`+
    `<filter id="jost" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${Hd()}" color-interpolation-filters="sRGB"><feImage id="jimg" x="0" y="0" width="${W}" height="${Hd()}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="-22" xChannelSelector="R" yChannelSelector="G"/></filter>`+
    `<filter id="crtglitch" filterUnits="userSpaceOnUse" x="-20" y="-20" width="${W+40}" height="${Hd()+40}" color-interpolation-filters="sRGB"><feImage id="gimg" x="0" y="0" width="${W}" height="${Hd()}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="44" xChannelSelector="R" yChannelSelector="G" result="torn"/>`+
    `<feColorMatrix in="torn" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/><feOffset id="goR" in="r" dx="0" result="r2"/><feColorMatrix in="torn" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>`+
    `<feColorMatrix in="torn" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/><feOffset id="goB" in="b" dx="0" result="b2"/><feBlend in="r2" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b2" mode="screen"/></filter>`}
setDefs();
const dataSVG=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
function jostle(r){const img=defs.querySelector('#jimg'),W=Wd(),H=Hd();if(r==null||r>1000){C.W.removeAttribute('filter');return}
  const amp=1-Math.min(1,(r-30)/950),T=Lay().tile;
  img.setAttribute('href',dataSVG(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><filter id="b"><feGaussianBlur stdDeviation="16"/></filter></defs><rect width="${W}" height="${H}" fill="rgb(128,128,128)"/><circle cx="${T.x}" cy="${T.y}" r="${r.toFixed(1)}" fill="none" stroke="rgb(128,${Math.round(128+120*amp)},128)" stroke-width="34" filter="url(#b)"/></svg>`));
  C.W.setAttribute('filter','url(#jost)')}
function glitch(k){const img=defs.querySelector('#gimg'),W=Wd(),H=Hd();if(k==null||k>=1){svg.removeAttribute('filter');svg.style.filter='';return}
  const a=Math.pow(1-k,1.5);let b='';for(let j=0;j<5;j++)b+=`<rect x="0" y="${(Math.random()*H).toFixed(0)}" width="${W}" height="${(6+Math.random()*20).toFixed(0)}" fill="rgb(${Math.round(128+(Math.random()<.5?-1:1)*(60+Math.random()*67)*a)},128,128)"/>`;
  img.setAttribute('href',dataSVG(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="rgb(128,128,128)"/>${b}</svg>`));
  defs.querySelector('#goR').setAttribute('dx',(6*a).toFixed(1));defs.querySelector('#goB').setAttribute('dx',(-6*a).toFixed(1));
  C.W.setAttribute('filter','url(#crtglitch)');g.setAttribute('filter','url(#crtglitch)')}
function tileFx(t,tap){const T=Lay().tile;let sx=1,sy=1,heart=1,glow=.18;const v=t-tap;  // pressed squash, then spring
  if(v<.07){const k=ease(v/.07);sx=1+.2*k;sy=1-.24*k;heart=1-.1*k}else{const u=v-.07,w=Math.sin(Math.PI*Math.min(1,u/.35)*2.2)*(1-Math.min(1,u/.35));sx=1-.16*w;sy=1+.22*w;heart=1+.18*Math.exp(-u*8);glow=.18+.25*Math.exp(-u*4)}
  return `<rect x="${T.x-34}" y="${T.y-34}" width="68" height="68" fill="#161518" opacity="0"/>`+C.tileSVG(glow,heart,sx,sy)}
function ringSVG(r){if(r==null||r>950)return '';const T=Lay().tile,k=Math.min(1,(r-30)/900),al=Math.pow(1-k,1.2);
  return `<circle cx="${T.x}" cy="${T.y}" r="${r.toFixed(1)}" fill="none" stroke="${PK}" stroke-width="${(26*(1-k)+6).toFixed(1)}" opacity="${(.35*al).toFixed(2)}" ${G}/><circle cx="${T.x}" cy="${T.y}" r="${r.toFixed(1)}" fill="none" stroke="${PKW}" stroke-width="${(5*(1-k)+1.5).toFixed(1)}" opacity="${(.9*al).toFixed(2)}" ${G}/>`}
// ---------- timeline ----------
function open(){if(S2.st!=='shut')return;setDefs();S2.st='opening';S2.tTap=now();S2.sel=-1;S2.scroll=0;S2.flags={};sfx.click();go()}
function close(){if(S2.st!=='open')return;S2.st='closing';S2.tTap=now();S2.flags={};S2.sel=-1;sfx.click();go()}
function go(){if(!raf)raf=requestAnimationFrame(frame)}
function frame(){raf=0;const t=now(),E=EDGE(),T=Lay().tile,v=t-S2.tTap,rel=.07,f=S2.flags||{};let o='',keep=true;
  const ringR=v<rel?null:30+SPEED*(v-rel);
  if(S2.st==='opening'){
    const tStrike=rel+(T.y-30)/SPEED,tDrop=tStrike+.06,tLand=tDrop+.35;
    if(v>=rel&&!f.boop){f.boop=1;sfx.boop()}
    jostle(ringR);o+=tileFx(t,S2.tTap)+ringSVG(ringR);
    if(v>=tStrike&&!f.knock){f.knock=1;sfx.knock();C.shakeIt(3.5)}
    if(v>=tDrop){let py;if(v<tLand){const u=(v-tDrop)/(tLand-tDrop);py=-(E+40)*(1-u*u)}else{const w=v-tLand;py=12*Math.exp(-w*9)*Math.sin(w*26)}
      if(v>=tLand&&!f.land){f.land=1;sfx.thunk();sfx.jingle()}
      o+=panelSVG(py,t,null)}
    if(v>tLand+.6&&(ringR==null||ringR>1000)){S2.st='open';jostle(null)}}
  else if(S2.st==='open'){o+=panelSVG(0,t,null)+dragSVG(t)}
  else if(S2.st==='closing'){
    const tLift=rel+(T.y-E-10)/SPEED,tShut=tLift+.26;
    if(v>=rel&&!f.boop){f.boop=1;sfx.boop()}
    o+=tileFx(t,S2.tTap);
    // the ring only shows below the edge once it has hit it
    const rs=ringSVG(ringR);o+=v<tLift?rs:`<g clip-path="url(#below)">${rs}</g>`;
    if(v<tShut){const py=v<tLift?0:-(E+60)*(1-Math.pow(1-(v-tLift)/(tShut-tLift),1.25));o+=panelSVG(py,t,null);
      if(v>=tLift){if(!f.lift){f.lift=1;sfx.edge()}const k=(v-tLift)/.22;if(k<1)o+=`<rect x="-20" y="${(E+py-10).toFixed(1)}" width="${Wd()+40}" height="20" fill="${PK}" opacity="${(.8*(1-k)).toFixed(2)}" ${G}/><rect x="0" y="${(E+py-2.5).toFixed(1)}" width="${Wd()}" height="5" fill="#FFFFFF" opacity="${(.9*(1-k)).toFixed(2)}"/>`}}
    else{if(!f.shut){f.shut=1;sfx.thunk();sfx.buzz()}
      const w=v-tShut,k=w/.22;
      // rigid bounce + shake: the whole picture moves as one solid piece
      const a=7*Math.max(0,1-w/.3),b=-7*Math.sin(w*24)*Math.exp(-w*6.5),tr=w<1?`translate(${((Math.random()-.5)*2*a).toFixed(1)} ${((Math.random()-.5)*1.4*a+b).toFixed(1)})`:'';
      C.W.setAttribute('transform',tr);g.setAttribute('transform',tr);
      glitch(k<1?k:null);
      if(k<1){const y=-60+900*k,fl=.12*(1-k)*(Math.floor(t*60)%2?1:.4);o+=`<rect x="0" y="${y.toFixed(0)}" width="${Wd()}" height="70" fill="#FFFFFF" opacity="${(.18*(1-k)).toFixed(2)}" ${G}/><rect width="${Wd()}" height="${Hd()}" fill="#FFFFFF" opacity="${fl.toFixed(2)}"/>`}
      if(w<.25){const kk=w/.25;o+=`<rect x="0" y="0" width="${Wd()}" height="${(40*(1-kk)).toFixed(1)}" fill="${PK}" opacity="${(.45*(1-kk)).toFixed(2)}" ${G}/>`}
      if(w>1){S2.st='shut';glitch(null);g.removeAttribute('transform');keep=false}}}
  else keep=false;
  if(!defs.querySelector('#below')){const cp=document.createElementNS(NS,'clipPath');cp.id='below';cp.innerHTML=`<rect x="0" y="${E+2}" width="${Wd()}" height="${Hd()}"/>`;defs.append(cp)}
  if(S2.st!=='closing')g.setAttribute('transform',C.W.getAttribute('transform')||'');
  g.innerHTML=o;
  if(keep||S2.drag)raf=requestAnimationFrame(frame)}
// ---------- drag a sound out ----------
function freeSlot(){return S.pads.length<MAXPADS?S.pads.length:-1}
function dragSVG(t){const d=S2.drag;if(!d)return '';const col=COLORS[(d.L.c||0)%8][0],[ek,mk]=faceKeys(d.L);let o='';
  const fs=d.slot;if(fs>=0&&d.ph!=='land'){const [sx,sy]=Lay().slots[fs],a=Math.min(1,(t-d.t0)/.15)*(.75+.25*Math.sin(t*12));
    o+=`<rect x="${sx-26}" y="${sy-26}" width="52" height="52" rx="15" fill="${col}" opacity="${(.15*a).toFixed(2)}" ${G}/><rect x="${sx-26}" y="${sy-26}" width="52" height="52" rx="15" fill="none" stroke="${col}" stroke-width="2.6" stroke-dasharray="6 6" opacity="${(.9*a).toFixed(2)}" ${G}/>`}
  const E=EDGE(),s0=1.45;
  if(d.ph==='lift'){const k=outback((t-d.t0)/.15);o+=`<g transform="translate(${d.rx} ${(d.ry-8*k).toFixed(1)}) scale(${(1+.45*k).toFixed(3)})" ${G}>${C.budFace(d.L.c||0,36,'big','laugh')}</g>`;if(t-d.t0>.15)d.ph='hold'}
  else if(d.ph==='hold'){const vx=d.x-(d.px??d.x);d.px=d.x;o+=`<g transform="translate(${(d.x-10-vx*.4).toFixed(1)} ${(d.y-22).toFixed(1)}) rotate(${Math.max(-16,Math.min(16,vx*.9)).toFixed(1)}) scale(${s0})" ${G}>${C.budFace(d.L.c||0,36,'big','laugh')}</g>`}
  else if(d.ph==='hit'){const u=(t-d.tHit)/.14,k=Math.sin(Math.PI*Math.min(1,u)*.5),dip=7*Math.sin(Math.PI*Math.min(1,u));
    o+=`<ellipse cx="${d.hx}" cy="${E}" rx="${(50+40*u).toFixed(1)}" ry="${(10+6*u).toFixed(1)}" fill="${PK}" opacity="${(.55*(1-Math.min(1,u))).toFixed(2)}" ${G}/><path d="M${d.hx-60} ${E} Q${d.hx} ${(E+dip*2).toFixed(1)} ${d.hx+60} ${E}" fill="none" stroke="#FF8DBF" stroke-width="3"/>`+
      `<g transform="translate(${d.hx} ${(E-18*s0*(1-.38*k)).toFixed(1)}) scale(${(s0*(1+.35*k)).toFixed(3)} ${(s0*(1-.38*k)).toFixed(3)})" ${G}>${C.budFace(d.L.c||0,36,'squeeze','O')}</g>`;
    if(u>=1){d.ph='fly';d.tFly=t;C.SFX.hop()}}
  else if(d.ph==='fly'){const u=Math.min(1,(t-d.tFly)/.54),[sx,sy]=Lay().slots[d.slot],x0=d.hx,y0=E-26*s0,x=x0+(sx-x0)*u,y=y0+(sy-y0)*u-190*Math.sin(Math.PI*u),s=(s0+(1-s0)*u)*52/36,st=u<.5?1+.35*(1-u)**2:1+.25*(u-.5)*2;
    o+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(-14+28*u).toFixed(1)}) scale(${(s/Math.sqrt(st)).toFixed(3)} ${(s*st).toFixed(3)})" ${G}>${C.budFace(d.L.c||0,36,'stars','laugh')}</g>`;
    if(u>=1){d.ph='land';land(d)}}
  else if(d.ph==='back'){const u=Math.min(1,(t-d.tB)/.3),x=d.x+(d.rx-d.x)*eout(u),y=d.y+(d.ry-d.y)*eout(u),s=s0+(1-s0)*u;
    o+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})" ${G}>${C.budFace(d.L.c||0,36,ek,mk)}</g>`;if(u>=1)S2.drag=null}
  return o}
function land(d){const i=d.slot,L=d.L;S2.drag=null;
  libUse(L,i);L.score=(L.score||0)+1;libSave();
  C.SFX.land();C.sparks(...Lay().slots[i].map((v,j)=>j?v+20:v),COLORS[(L.c||0)%8][0]);C.arrivedSet(S.pads.map((_,j)=>j!==i));C.draw();C.landSquash(i,()=>{C.arrivedSet(null);C.draw()})}
// ---------- input while open ----------
let P=null;
function down(p,e){const T=Lay().tile,E=EDGE();
  if(S2.st!=='open')return;
  if(Math.abs(p.x-T.x)<34&&Math.abs(p.y-T.y)<34){close();return}
  if(p.y>E)return;
  const list=loved(),i=Math.floor((p.y+S2.scroll-Y0+STEP/2)/STEP);
  P={x0:p.x,y0:p.y,s0:S2.scroll,i:(i>=0&&i<list.length&&p.y>Y0-STEP/2)?i:-1,t0:now(),mode:'?'};
  if(P.i>=0)P.hold=setTimeout(()=>{if(P&&P.mode==='?')lift()},220)}
function lift(){const list=loved(),it=list[P.i];if(!it)return;P.mode='drag';S2.sel=-1;
  const y=Y0+P.i*STEP-S2.scroll;S2.drag={L:it.L,ph:'lift',t0:now(),rx:92,ry:y,x:P.x0,y:P.y0,slot:freeSlot()};sfx.lift();go()}
C.root.addEventListener('pointermove',e=>{if(!P)return;const p=C.pt(e);
  if(P.mode==='?'&&Math.abs(p.y-P.y0)>8){P.mode='scroll';clearTimeout(P.hold)}
  if(P.mode==='scroll'){const n=loved().length,max=Math.max(0,(n-1)*STEP-(EDGE()-Y0-40));S2.scroll=Math.max(0,Math.min(max,P.s0-(p.y-P.y0)));go()}
  if(P.mode==='drag'&&S2.drag){const d=S2.drag;d.x=p.x;d.y=p.y;
    if((d.ph==='hold'||d.ph==='lift')&&p.y>EDGE()-14){
      if(d.slot<0){d.ph='back';d.tB=now();C.bubble('8 IS THE MOST!');P=null;return}
      d.ph='hit';d.tHit=now();d.hx=Math.max(40,Math.min(Wd()-40,p.x));sfx.edge();P=null}
    go()}},{capture:true});
const up=e=>{if(!P)return;clearTimeout(P.hold);const p=P;P=null;
  if(p.mode==='?'&&p.i>=0){const it=loved()[p.i];if(it){S2.sel=p.i;libHear(it.L);go()}}
  if(p.mode==='drag'&&S2.drag&&(S2.drag.ph==='hold'||S2.drag.ph==='lift')){S2.drag.ph='back';S2.drag.tB=now()}};
C.root.addEventListener('pointerup',up);C.root.addEventListener('pointercancel',up);
// idle wiggles on 2s while open
setInterval(()=>{if(S2.st==='open'&&!C.root.classList.contains('hide'))go()},1000/12);
window.CRTLIB={open,close,isOpen:()=>S2.st!=='shut',busy:()=>S2.st==='opening'||S2.st==='closing',down,S:S2};
// leaving Record shuts it quietly
const sh=window.show;if(typeof sh==='function')window.show=function(){const r=sh.apply(this,arguments);if(cur!=='record'&&S2.st!=='shut'){S2.st='shut';S2.drag=null;g.innerHTML='';jostle(null);glitch(null)}return r};
})();
