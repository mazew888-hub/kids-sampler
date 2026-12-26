'use strict';
// ECHO POP: TWO ROOMS THAT SHARE ONE BOX OF BRICKS. A sample, not in the app.
// Beats (beats.js) sits on top, Build a Song (song.js) sits under it. A beat you keep becomes a brick in Build. This file holds what both rooms share:
// the kept beats, the saving, sliding between the rooms, and the brick that flies across.
// SHELF is the way to keep a beat (the owner's pick, 24 Dec). Auto ('follow') and Carry live on in round five; their code is still here but switched off:
//   1 'follow'  nothing to do. The beat you are making simply IS a brick, and it is waiting in Build. The bin starts a new brick, the old one stays
//   2 'shelf'   a little live brick of your beat dances over the grid. Tap it (or drag it) and it is kept on your shelf. Every keep is a separate brick
//   3 'carry'   the grid is one big brick. Pull it down and it shrinks into your hand, the room slides away and you snap it straight onto the song
const ROWS4=4,CREAMY=[243,217,176],ROWC=[[150,130,255],[60,220,200],[255,140,80],[255,110,170]];
// A beat as a brick. The front of the brick shows the beat itself, so you can tell bricks apart without reading. Three fronts to choose from:
//   'squares'  the grid in small: who plays (row and colour) and when (left to right)
//   'buddies'  the buddies who play in this beat. Each one sings on its own hits. The ticks underneath are the eight steps
//   'crest'    the grid folded down the middle into an emblem, a bit like a Space Invader. Steps run top to bottom. No two beats make the same one
// The body is deep violet glass with a cream edge: cream belongs to no buddy, so the brick never pretends to be one. s: the step playing now
const FACES=['squares','buddies','crest'],SHELL=[46,34,84];
function beatBrick(rect,x,y,w,h,p,k=1,s=-1,top=true,flash=0,front=rect){x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);const lum=Math.min(1.1,k),edge=CREAMY.map(v=>Math.min(255,v*(.42+.5*lum)+50*flash)),low=CREAMY.map((v,q)=>(v*.45+[90,70,150][q]*.55)*(.35+.4*lum)),body=SHELL.map(v=>v*(.55+.5*lum)+40*flash);
  if(top){const n=3,sw=Math.max(3,Math.round(w/6)),g=(w-n*sw)/(n+1),sh=Math.max(2,Math.round(h*.09));for(let i=0;i<n;i++)rect(Math.round(x+g*(i+1)+sw*i),y-sh,sw,sh,low)}
  rect(x+1,y+1,w-2,h-2,body);rect(x+2,y,w-4,1,edge);rect(x,y+2,1,h-4,edge);rect(x+w-1,y+2,1,h-4,edge);rect(x+2,y+h-1,w-4,1,low);for(const [a,b] of [[1,1],[w-2,1],[1,h-2],[w-2,h-2]])rect(x+a,y+b,1,1,edge);   // round corners, like the buddies
  const ink=(r,hot)=>{const c=ROWC[r],m=Math.min(255/Math.max(...c),hot?1.25:1)*(hot?1:.62+.36*lum);return c.map(v=>Math.min(255,v*m))},hot=r=>s>=0&&!!p[r][s];
  ({squares:frontSquares,buddies:frontBuddies,crest:frontCrest})[ROOM.face()](front,x,y,w,h,p,s,ink,hot)}
// next-door hits come in two close shades, so four in a row still count as four. A hit on its own is always full colour
const shade=(c,l,i)=>{let n=0;while(l[i-1-n])n++;return n%2?c.map(v=>v*.6):c};
// every square is the same whole number of pixels wide, so nothing smears when the brick is small
function frontSquares(rect,x,y,w,h,p,s,ink,hot){const cw=Math.floor((w-(w<30?2:4))/8),ch=Math.min(cw+3,Math.floor((h-4)/4)),X=x+Math.round((w-cw*8)/2),Y=y+Math.round((h-ch*4)/2),g=cw>3?1:0;for(let r=0;r<4;r++)for(let i=0;i<8;i++)if(p[r][i])rect(X+i*cw,Y+r*ch,cw-g,ch-1,shade(ink(r,i===s),p[r],i))}
// each buddy's own face from the app in dots: the happy one, the calm one, the winker, the surprised one. Two sizes, both on the page's own pixel grid.
// The row between eyes and mouth is always empty, singing or not
const LOOK=[['.#...#.','#.#.#.#','.......','..###..','...#...'],['.#...#.','.#...#.','.......','..#.#..','...#...'],['.#.....','.#...##','.......','..###..','...#...'],['.#...#.','.#...#.','.......','...#...','...#...']],
  BIG=[['..#.....#..','.#.#...#.#.','#...#.#...#','...........','...#####...','....###....','...........'],['.##.....##.','.##.....##.','.##.....##.','...........','...#...#...','....###....','...........'],['.##.....##.','.##...##...','.##.....##.','...........','...#####...','.....#.....','.....#.....'],['.##.....##.','.##.....##.','...........','....###....','....###....','....###....','...........']],
  SING=['..###..','..###..'],BIGSING=['...#####...','...#####...','....###....'];
function frontBuddies(rect,x,y,w,h,p,s,ink,hot){const who=[0,1,2,3].filter(r=>p[r].some(Boolean)),n=who.length;if(!n)return;const tw=Math.floor((w-4)/8),th=Math.max(2,Math.round(h*.08)),fy=y+h-th-2,H=fy-y-3,W=w-4,cols=n===1?1:n===2?2:W/H>2.4?n:2,rows=Math.ceil(n/cols);let bw=Math.min(Math.floor((W-(cols-1))/cols),Math.round((H/rows)*1.35));const bh=Math.min(Math.floor((H-(rows-1))/rows),bw+1);bw-=1-bw%2;
  who.forEach((r,i)=>{const row=Math.floor(i/cols),inRow=Math.min(cols,n-row*cols),c=i-row*cols,X=Math.round(x+w/2-(inRow*(bw+1)-1)/2+c*(bw+1)),Y=Math.round(y+2+(H-rows*(bh+1)+1)/2+row*(bh+1)),on=hot(r),C=ink(r,on),rim=bh>8&&bw>=11,D=C.map((v,q)=>v*(rim?.36:.46)+[14,8,26][q]),F=on?[70,24,60]:CREAMY,B=on?C:D;
    if(rim){rect(X+1,Y,bw-2,bh,C);rect(X,Y+1,bw,bh-2,C)}rect(X+1,Y+(rim?1:0),bw-2,bh-(rim?2:0),B);if(!rim)rect(X,Y+1,bw,bh-2,B);
    const big=bw>=15&&bh>=10,m=[...(big?BIG:LOOK)[r]];if(on){const g=m.findIndex((l,k)=>k>0&&!l.includes('#')&&m[k+1]&&m[k+1].includes('#'));(big?BIGSING:SING).forEach((l,k)=>{if(g+1+k<m.length)m[g+1+k]=l})}
    const fw=m[0].length,fh=m.length,fx=X+((bw-fw)>>1),f0=Y+Math.min(bh-fh-(rim?1:0),Math.round((bh-fh)*.55)+(rim?0:0));m.forEach((l,k)=>{for(let a=0;a<fw;a++)if(l[a]==='#')rect(fx+a,f0+k,1,1,F)})});
  const X=x+Math.round((w-tw*8)/2);for(let i=0;i<8;i++){const r=[0,1,2,3].filter(r=>p[r][i]);if(r.length)r.forEach((q,j)=>rect(X+i*tw,fy+Math.floor(j*th/r.length),Math.max(1,tw-1),Math.max(1,Math.ceil(th/r.length)),ink(q,i===s)));else rect(X+i*tw+((tw-1)>>1),fy+th-1,1,1,[92,76,140])}}
// the emblem is always built from square dots, so the same beat is the same picture everywhere
function frontCrest(rect,x,y,w,h,p,s,ink,hot){const z=Math.max(1,Math.min(Math.floor((w-4)/8),Math.floor((h-4)/8))),X=x+Math.floor(w/2)-z*4,Y=y+Math.round((h-z*8)/2);for(let r=0;r<4;r++)for(let i=0;i<8;i++)if(p[r][i]){const c=shade(ink(r,i===s),p[r],i);rect(X+(3-r)*z,Y+i*z,z,z,c);rect(X+(4+r)*z,Y+i*z,z,z,c)}}
const ROOM=(()=>{
  const KEY='echopop-shelf-1',$=i=>document.getElementById(i),fresh=()=>({pads:Array.from({length:ROWS4},()=>Array(8).fill(0)),cur:0,next:8,kept:[],song:[[],[],[],[],[],[],[],[]],tempo:110,loops:null,room:0,done:false}),MAX=6;
  let all={way:'shelf',face:'squares',s:{}};try{const t=JSON.parse(localStorage.getItem(KEY));if(t&&t.s)all={...all,...t,way:'shelf'}}catch(e){}
  const st=()=>all.s[all.way]||(all.s[all.way]=fresh()),any=p=>p.some(r=>r.some(Boolean)),copy=p=>p.map(r=>r.map(Number)),same=(a,b)=>JSON.stringify(copy(a))===JSON.stringify(copy(b));
  let last='',pos=0,from=0,to=0,t0=-9,carry=null;const fly=[],now=()=>performance.now()/1000,DUR=.42;
  function save(){if(!self.SONG||!self.BEATS)return;Object.assign(st(),SONG.dump(),{room:to});const j=JSON.stringify(all);if(j===last)return;last=j;try{localStorage.setItem(KEY,j)}catch(e){}}
  setInterval(save,400);addEventListener('pagehide',save);document.addEventListener('visibilitychange',save);
  const used=id=>SONG.uses(id),find=id=>st().kept.find(k=>k.id===id);
  // room for one more? If the shelf is full, the oldest brick that is not in the song makes way. Bricks in the song are never thrown out
  function make(p){const s=st();if(s.kept.length>=MAX){const i=s.kept.findIndex(k=>!used(k.id));if(i<0)return null;s.kept.splice(i,1)}const k={id:s.next++,p:copy(p)};s.kept.push(k);return k}
  // the beat on the grid changed. In 'follow' its brick changes with it, wherever it is, just like a buddy's phrase does
  let dirty=false;function changed(){const s=st();dirty=true;if(all.way!=='follow')return;let k=find(s.cur);if(!any(s.pads)){if(k){s.kept=s.kept.filter(q=>q!==k);s.cur=0}}else if(k)k.p=copy(s.pads);else{k=make(s.pads);s.cur=k?k.id:0}SONG.sync()}
  function clear(){const s=st();s.cur=0;for(const r of s.pads)r.fill(0);dirty=false}   // the bin empties the grid. The brick that was made from it stays
  function keep(){const s=st();if(!any(s.pads))return null;const k=s.kept.find(q=>same(q.p,s.pads))||make(s.pads);if(k)s.cur=k.id;SONG.sync();return k}
  const isKept=()=>{const s=st();return s.kept.some(k=>same(k.p,s.pads))};
  // tap a brick and it opens where it was made. An unkept beat on the grid is never overwritten in silence: it is kept first
  function openBeat(id){const s=st(),k=find(id);if(!k)return;if(any(s.pads)&&!isKept())keep();s.cur=id;s.pads.forEach((r,i)=>{for(let j=0;j<8;j++)r[j]=k.p[i][j]});dirty=false}
  function go(n){if(to===n)return;const s=st();
    if(n===1){const k=find(s.cur);if(k&&dirty&&all.way==='follow'){const a=BEATS.grid(),b=SONG.spot(k.id);SONG.hide(k.id);fly.push({p:k.p,a,b,t:now(),d:.62,end:()=>{SONG.arrive(k.id)}});BEATS.fold(true);setTimeout(()=>BEATS.fold(false),700)}if(k)SONG.pick(k.id);dirty=false}
    else SONG.leave();
    from=pos;to=n;t0=now();if(!carry)setTimeout(()=>BEATS.halt(),n?200:0);SONG.wake();save()}
  // way 3: the grid in your hand
  function lift(e,x,y){const k=keep();if(!k)return false;carry={id:e.pointerId,b:k.id,p:k.p,x,y,t:now(),a:BEATS.grid(),in:false};dirty=false;BEATS.fold(true);SONG.snap(4);SONG.hide(k.id);go(1);return true}
  addEventListener('pointermove',e=>{if(!carry||e.pointerId!==carry.id)return;carry.x=e.clientX;carry.y=e.clientY;if(carry.in)SONG.hold(e)},true);
  const done=e=>{if(!carry||e.pointerId!==carry.id)return;const c=carry;carry=null;BEATS.halt();BEATS.fold(false);SONG.show(c.b);if(c.in)SONG.drop(e);else{const z=size();fly.push({p:c.p,a:[c.x-z.w/2,c.y-z.h*1.2,z.w,z.h],b:SONG.spot(c.b),t:now(),d:.4,end:()=>SONG.arrive(c.b)});SONG.hide(c.b)}};
  addEventListener('pointerup',done,true);addEventListener('pointercancel',done,true);
  const size=()=>SONG.size(),fx=$('fx'),c2=fx.getContext('2d'),ease=t=>t*t*(3-2*t);
  function paint(p,x,y,w,h){const L=SONG.L,q=L.p,g=c2.createRadialGradient(x+w/2,y+h/2,0,x+w/2,y+h/2,Math.max(w,h)*.9);g.addColorStop(0,'rgba(255,170,110,.34)');g.addColorStop(1,'rgba(255,120,150,0)');c2.fillStyle=g;c2.fillRect(x-w,y-h,w*3,h*3);
    const R=(X,Y,W,H,c)=>{c2.fillStyle=`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;c2.fillRect(X*q,Y*q,W*q,H*q)};beatBrick(R,x/q,y/q,w/q,h/q,p,1,BEATS.step());
    c2.fillStyle='rgba(0,0,0,.3)';for(let Y=Math.floor(y/q)*q;Y<y+h;Y+=q)c2.fillRect(x,Y+q*.66,w,q*.34)}   // the old-TV lines, so a flying brick looks like it is on the same screen
  function frame(){requestAnimationFrame(frame);if(!self.SONG||!self.BEATS||!SONG.L.w)return;const t=now(),k=Math.min(1,(t-t0)/DUR);pos=from+(to-from)*ease(k);const b=$('b-stage').style,s=$('stage').style;b.transform=`translateY(${-pos*100}%)`;s.transform=`translateY(${(1-pos)*100}%)`;b.visibility=pos<1||carry?'visible':'hidden';s.visibility=pos>0?'visible':'hidden';$('lab').style.display='';
    const L=SONG.L,d=L.dpr;if(fx.width!==Math.round(L.w*d)||fx.height!==Math.round(L.h*d)){fx.width=Math.round(L.w*d);fx.height=Math.round(L.h*d);Object.assign(fx.style,{width:L.w+'px',height:L.h+'px',left:$('stage').style.left})}c2.setTransform(d,0,0,d,0,0);c2.clearRect(0,0,L.w,L.h);const ox=$('stage').offsetLeft;
    for(let i=fly.length-1;i>=0;i--){const f=fly[i],q=Math.min(1,(t-f.t)/f.d),e=ease(q),v=f.a.map((a,j)=>a+(f.b[j]-a)*e);v[1]-=Math.sin(q*Math.PI)*(f.up||0);if(q>=1){fly.splice(i,1);f.end&&f.end()}else paint(f.p,...v)}
    if(carry){const z=size(),q=Math.min(1,(t-carry.t)/.24),e=ease(q),b=[carry.x-ox-z.w/2,carry.y-z.h*1.2,z.w,z.h];if(!carry.in&&q>=1&&pos>=1){carry.in=true;SONG.hold({clientX:carry.x,clientY:carry.y,pointerId:carry.id},carry.b)}if(!carry.in)paint(carry.p,...carry.a.map((a,j)=>a+(b[j]-a)*e))}
    BEATS.ghost(t,(x,y,w,h,a)=>{c2.globalAlpha=a;paint(st().pads,x,y,w,h);c2.globalAlpha=1})}
  requestAnimationFrame(frame);
  function load(){last='';const s=st();carry=null;fly.length=0;if(self.BEATS){BEATS.halt();BEATS.fold(false)}SONG.load(s);dirty=false;pos=from=to=s.room;t0=-9;tabs()}
  function setFace(f){if(!FACES.includes(f))return;all.face=f;tabs();save()}
  function over(){all.s[all.way]=fresh();load();save()}
  const tabs=()=>document.querySelectorAll('#lab button[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===all.face));
  for(const b of document.querySelectorAll('#lab button'))b.addEventListener('click',()=>b.dataset.w?setFace(b.dataset.w):over());
  return {st,any,MAX,changed,clear,keep,isKept,openBeat,go,lift,load,find,flying:()=>fly.length>0||!!carry,carrying:()=>!!carry,throwBrick:(f)=>fly.push({t:now(),d:.34,up:30,...f}),way:()=>all.way,face:()=>all.face,at:()=>to,moving:()=>pos!==to,seen:n=>n?pos>0||to===1:pos<1||to===0,touch(){dirty=true},over,setFace,save}})();
