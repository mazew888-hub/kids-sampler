// Echo Pop: the TV guide (approved Dec 2026). The channel tag opens it; tiles are drawn in light, the current
// channel wears the diagonal rainbow band. Picking a channel switches the old TV off and on into it.
(()=>{
const GD=window.CRTG;if(!GD)return;
const NS='http://www.w3.org/2000/svg';
const el=document.createElement('div');el.id='crtguide';el.className='hide';
el.innerHTML=`<style>
#crtguide{position:fixed;inset:0;z-index:70;background:radial-gradient(ellipse at 50% 50%,#2E2D31 0%,#232226 55%,#151417 100%);touch-action:pan-y;-webkit-user-select:none;user-select:none;overflow-y:auto;transform-origin:50% 50%;padding:calc(env(safe-area-inset-top) + 6px) 0 calc(env(safe-area-inset-bottom) + 10px);box-sizing:border-box}
#crtguide.hide{display:none}#crtguide svg.cls{position:sticky;bottom:calc(-10px - env(safe-area-inset-bottom));padding-bottom:env(safe-area-inset-bottom);z-index:2;max-width:none;height:84px;background:linear-gradient(rgba(21,20,23,0),#151417 45%)}#crtguide svg{display:block;margin:0 auto;width:100%;max-width:520px;height:auto}
#crtguide .scan,#crtsw .scan{position:fixed;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.26) 0 2px,transparent 2px 5px);mix-blend-mode:multiply;pointer-events:none}
#crtguide .vig{position:fixed;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.6) 100%);pointer-events:none}
#crtsw{position:fixed;inset:0;z-index:80;pointer-events:none;display:none}
#crtsw .h{position:absolute;left:0;right:0;height:50.5%;background:#0B0A0C}#crtsw .t{top:0}#crtsw .b{bottom:0}#crtsw .t::after,#crtsw .b::before{content:'';position:absolute;left:0;right:0;height:46px}#crtsw .t::after{top:100%;background:linear-gradient(#0B0A0C,rgba(11,10,12,0))}#crtsw .b::before{bottom:100%;background:linear-gradient(rgba(11,10,12,0),#0B0A0C)}#crtsw .fl{position:fixed;inset:0;background:#FFF1DE;opacity:0;mix-blend-mode:screen}
#crtsw .ln{position:absolute;left:0;right:0;top:50%;height:4px;margin-top:-2px;background:#FFF6E6;box-shadow:0 0 18px 6px rgba(255,236,210,.8),0 0 60px 20px rgba(255,200,160,.35)}
</style><svg viewBox="0 0 390 810" xmlns="${NS}"><defs>${CRTD.DEFS}</defs><g id="gdS"></g></svg><div class="scan"></div><div class="vig"></div><svg class="cls" viewBox="0 722 390 80" xmlns="${NS}"><g data-close="1">${GD.close}</g></svg>`;
document.body.append(el);
const sw=document.createElement('div');sw.id='crtsw';sw.innerHTML='<div class="fl"></div><div class="h t"></div><div class="h b"></div><div class="ln"></div><div class="scan"></div>';document.body.append(sw);
const S=el.querySelector('#gdS'),svg=el.querySelector('svg');
// the guide art was drawn for these ten channels, in this order; a channel that's no longer in MODES (Silly Voices,
// removed 18 Dec) is skipped and the tiles after it slide up into the free slots
const SOON=[];   // greyed-out channels: shown, but can't be opened. None since 24 Dec: every channel is open
const ART=['record','beats','tunes','piano','drums','voices','copy','paint','song','dj'];
// four more channels (24 Dec), drawn with the same tile, line weight and colour fringe as the ten above
const F='fill="none" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"',MORE=[
  ['marble','MARBLE ICE',`<path d="M-17 -8 L2 -2 M17 3 L-3 10" ${F}/><circle cx="-11" cy="-13" r="3.8" ${F}/><circle cx="10" cy="-1.5" r="2.6" stroke="none"/><path d="M-13 9 V15 H-3 V9" ${F}/>`],
  ['bounce','BOUNCE',`<path d="M-16 -8 Q-8 -10 -5 8" ${F} stroke-dasharray="1 5"/><path d="M-16 13 L0 10 M1 9 L16 13" ${F}/><circle cx="11" cy="-8" r="5.2" ${F}/>`],
  ['blocks','BUILD A SONG',`<rect x="-16" y="3" width="15" height="11" rx="2.5" ${F}/><rect x="1" y="3" width="15" height="11" rx="2.5" ${F}/><rect x="-7.5" y="-10" width="15" height="11" rx="2.5" ${F}/><path d="M-4 -13 H-2 M2 -13 H4" ${F}/>`],
  ['bend','BEND A BUDDY',`<rect x="-7.5" y="-15" width="15" height="30" rx="6" ${F}/><circle cx="-3" cy="-5" r="1.7" stroke="none"/><circle cx="3" cy="-5" r="1.7" stroke="none"/><path d="M-2.6 1 Q0 4 2.6 1" ${F}/><path d="M-13 -6 L-16 -10 L-19 -6 M-16 -9 V9 M-19 6 L-16 10 L-13 6" ${F}/>`]];
for(const [id,name,,g] of window.LEVELS||[])MORE.push([id,name,g]);   // the play-test levels (levels/list.js)
for(const [id,name,g] of MORE){const n=ART.push(id)-1,x=n%2?202:14,y=104+124*(n>>1),cx=x+87,bx=`x="${x}" y="${y}" width="174" height="110" rx="16"`;GD.pos[n]=[x,y,174,110];
  const lay=(dx,dy,c)=>`<g transform="translate(${dx} ${dy})" fill="${c}" stroke="${c}">${g}</g>`,band=[['#3BA7D3',-28.5],['#F6B41C',-9.5],['#E5571F',9.5]].map(([c,o])=>`<rect x="${cx-160}" y="${y+55+o}" width="320" height="19" fill="${c}" opacity=".55"/>`).join('');
  const tile=on=>`<g filter="url(#glow)"><rect ${bx} fill="#1E1D20"/>${on?`<defs><clipPath id="clband${n}"><rect ${bx}/></clipPath></defs><g clip-path="url(#clband${n})"><g transform="rotate(-28 ${cx} ${y+55})">${band}</g></g>`:''}<rect ${bx} fill="none" stroke="#F6D3A1" stroke-width="${on?4.5:2.8}"/><g transform="translate(${cx} ${y+46})"><g transform="scale(1.55)"><g style="mix-blend-mode:screen" opacity=".7">${lay(-1.1,-.3,'#3BA7D3')}${lay(1.1,.3,'#FF5A3C')}</g>${lay(0,0,'#F6D3A1')}</g></g><text x="${cx}" y="${y+95}" font-family="SP" font-size="13" text-anchor="middle" fill="#F6D3A1">${name}</text></g>`;
  GD.off[n]=tile(false);GD.on[n]=tile(true)}
const RANK=id=>{const i=(window.LEVEL_ORDER||[]).indexOf(id);return i<0?999:i};   // likeliest fun first
const live=ART.map((id,j)=>({id,j})).filter(o=>MODES.some(m=>m.id===o.id)).sort((a,b)=>RANK(a.id)-RANK(b.id));
const ids=live.map(o=>o.id);
const WIDE=live[0]&&live[0].id==='record'&&live.length%2===1;   // odd count: Record goes WIDE across the top, the rest drop down two by two (user 21:20)
function slot(n){const P=GD.pos;if(WIDE)return n===0?P[0]:P[n+1];if(n===live.length-1&&live.length%2===1){const a=P[n];return [(390-a[2])/2,a[1]]}return P[n]}
const ROWS=Math.ceil((live.length+(WIDE?1:0))/2),LOW=(ROWS-5)*124;   // the ten-tile screen was five rows: each row more pushes CLOSE down
if(LOW>0)svg.setAttribute('viewBox',`0 0 390 ${810+LOW}`);
function widen(svg){return svg.replace(/rotate\(-28 101\.0 159\.0\)/g,'rotate(-13 195.0 159.0)').replace(/x="-59\.0"/g,'x="-125.0"').replace(/width="320"/g,'width="640"')   // the rainbow stripe runs the full width (flatter, longer)
  .replace(/width="174"/g,'width="362"').replace(/translate\(101\.0 /g,'translate(195.0 ').replace(/x="101\.0"/g,'x="195.0"')}
function draw(){const k=ids.indexOf(cur);
  const tiles=live.map((o,n)=>{const from=GD.pos[o.j],to=slot(n),dx=to[0]-from[0],dy=to[1]-from[1];
    let art=n===k?GD.on[o.j]:GD.off[o.j];if(WIDE&&n===0)art=widen(art);
    if(SOON.includes(o.id)){const P=GD.pos[o.j];art=`<g opacity=".28">${art}</g><g transform="translate(${P[0]+P[2]/2} ${P[1]+P[3]/2}) rotate(-8)"><rect x="-62" y="-13" width="124" height="26" rx="4" fill="#1E1D20" stroke="#F6B41C" stroke-width="2"/><text y="6" text-anchor="middle" font-family="SP" font-size="14" fill="#F6B41C">COMING SOON</text></g>`}
    return `<g data-i="${n}" transform="translate(${dx} ${dy})">${art}</g>`}).join('');
  S.innerHTML=GD.title+tiles;
  // centre each picture on its own drawing (the mockups do the same)
  S.querySelectorAll('g[transform^="translate"]').forEach(g=>{const inner=g.firstElementChild;if(!inner||!(inner.getAttribute('transform')||'').startsWith('scale'))return;
    const core=inner.lastElementChild;try{const b=core.getBBox(),s=parseFloat(inner.getAttribute('transform').match(/scale\(([\d.]+)/)[1]);inner.setAttribute('transform',`scale(${s}) translate(${-(b.x+b.width/2)} ${-(b.y+b.height/2)})`)}catch(e){}})}
const tone=(...a)=>{try{CRT.tone(...a)}catch(e){}},noise=(...a)=>{try{CRT.noise(...a)}catch(e){}};
// the guide itself never scales (Safari kept a blurry squashed copy); the TV effects happen on a cover in front of it
const swT=()=>sw.querySelector('.t'),swB=()=>sw.querySelector('.b'),swL=()=>sw.querySelector('.ln');
function coverOpen(after){  // black halves part from a bright line: the tube switching on
  sw.style.display='block';const ln=swL(),t=swT(),b=swB();sw.getAnimations({subtree:true}).forEach(a=>a.cancel());
  ln.animate([{transform:'scaleX(0)',opacity:1},{transform:'scaleX(1)',opacity:1}],{duration:120,easing:'ease-out',fill:'forwards'}).onfinish=()=>{
    t.animate([{transform:'translateY(0)'},{transform:'translateY(-101%)'}],{duration:240,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'});
    b.animate([{transform:'translateY(0)'},{transform:'translateY(101%)'}],{duration:240,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'});
    ln.animate([{opacity:1,transform:'scaleX(1) scaleY(1)'},{opacity:0,transform:'scaleX(1) scaleY(40)'}],{duration:240,fill:'forwards'}).onfinish=()=>{sw.style.display='none';sw.getAnimations({subtree:true}).forEach(a=>a.cancel());after&&after()}}}
function coverClose(after){  // black halves slam together into a bright line that shrinks to a dot: the tube switching off
  sw.style.display='block';const ln=swL(),t=swT(),b=swB();sw.getAnimations({subtree:true}).forEach(a=>a.cancel());
  t.animate([{transform:'translateY(-101%)'},{transform:'translateY(0)'}],{duration:170,easing:'ease-in',fill:'forwards'});
  b.animate([{transform:'translateY(101%)'},{transform:'translateY(0)'}],{duration:170,easing:'ease-in',fill:'forwards'});
  sw.querySelector('.fl').animate([{opacity:0},{opacity:.45,offset:.55},{opacity:0}],{duration:300,fill:'forwards'});
  ln.animate([{opacity:0,transform:'scaleX(1) scaleY(30)'},{opacity:1,transform:'scaleX(1) scaleY(1)',offset:.6},{opacity:1,transform:'scaleX(0) scaleY(1)'}],{duration:300,easing:'ease-in',fill:'forwards'}).onfinish=()=>after&&after()}
let at=0;
function open(){at=performance.now();ac();el.classList.remove('hide');draw();el.scrollTop=0;tone(900,1400,.06,.08,'square');sw.style.display='block';coverOpen()}
const back=()=>{try{const w=document.getElementById('np').contentWindow;w.levelBack&&w.levelBack()}catch(e){}};   // a play-test level holds its sound while the menu is open
// closing (or picking the channel you're already on) JUST CLOSES: no tube switch-off (your v31 note; the switch-off is only for changing channel)
function closeG(){tone(1400,700,.06,.06,'square');sw.style.display='none';try{CRT.sync()}catch(e){}
  const a=el.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.985)'}],{duration:170,easing:'ease-in'});a.onfinish=()=>{el.classList.add('hide');back()}}
// the old TV switching off and on into the picked channel
function switchTo(id,tileEl){if(id===cur){closeG();return}tone(320,60,.28,.18,'sawtooth');noise(.25,.06,4000);
  if(tileEl)tileEl.animate([{transform:'scale(1)'},{transform:'scale(.94)'},{transform:'scale(1)'}],{duration:120,transformOrigin:'center'});
  coverClose(()=>{el.classList.add('hide');if(id!==cur)show(id);try{CRT.sync()}catch(e){}
    setTimeout(()=>{tone(80,140,.35,.12,'sine');noise(.2,.04,7000);coverOpen()},120)})}
el.addEventListener('click',e=>{if(performance.now()-at<450)return;   // the tap that opened the menu: its click must not land on whatever the menu put there (CLOSE sits right over the LEVELS tag)
  const c=e.target.closest('[data-close]');if(c){closeG();return}const g=e.target.closest('[data-i]');if(!g)return;const id=ids[+g.dataset.i];if(SOON.includes(id)){tone(220,160,.12,.08,'square');g.animate([{transform:'translateX(0)'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}],{duration:180});return}switchTo(id,g)});
// the channel tag opens the guide on every screen
const dk=document.getElementById('dkMode');if(dk)dk.onclick=()=>{open()};
window.CRTGUIDE={open,close:closeG,switchTo};
})();
