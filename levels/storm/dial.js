// Storm: one hand plays the keys, the other pushes big controls, and the notes change while they ring.
// Buzz: round to gritty. Long: a plink to a slow swell that rings on. Wobble: still to wild.
// Echo: it answers back.
// Wobble, Radio (the owner's own settings) and Big (a crowd playing the same note, with a deep one underneath) are the three smaller extras.
// Sky: the open space is the control. A light has a place in it; further right is more of one control, higher is more of another.
// One light for all of it (the owner, 27 Dec 2026: "4 balls at once is getting crowded let's just have the orb shift when you select what you are editing").
// Four tiles, two controls each. Tap one and the light glides to where that pair is set; the other pairs keep their sound. Drop the light on its own tile to switch that pair off.
// Throw a light and it keeps drifting, changing the sound by itself, so both hands can play. Touch it to stop it.
// Each key: the lights shape only the last key played. Off to begin with, because the owner liked all keys tuned together.
// The places are in places.js.
// Keep it: the sound in hand becomes a small light in the row. Tap one to get that sound back, throw it off the row to let it go. Nothing is kept by itself.
{const N=[60,62,64,65,67,69,71,72,74,76,77,79,81,83,84],NM='CDEFGABCDEFGABC',CTL=[['Buzz','#ff4fa8'],['Wobble','#3aa8ff'],['Long','#ffb52e'],['Radio','#4fe0b0'],['Echo','#7d7cff'],['Big','#ff6a3d'],['Talk','#ff8fd0'],['Bell','#bfe8ff'],['Arcade','#8dff6a']],START=[.25,0,.35,0,0,0,0,0,0],
  RADIO=new URLSearchParams(location.search).get('radio')==='keep';   // the picture with a fifth tile, a stronger Radio on its own   // two whole octaves, white keys only
let one=[...START],own=[],each=false,spot=0,now_=0,tick_=0,lt=[],last=0,kept=[],fingers={},voices=[],level=[],shown=[],glow=START.map(()=>0),hitAt=-9,phase=0,ghosts=[],wave=new Float32Array(2048),E=null,room=6;
const rnd=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};   // the same jumble for the same numbers, so static can stand still
// ---------- where things sit ----------
const wide=()=>W>=700,low=()=>H<440,two=()=>W<900&&!low(),count=()=>two()?14:15,KH=()=>cl(H*(two()?.31:.27),92,wide()?300:230),FY=()=>H-KH()-10,Y0=()=>wide()?68:128;
const PAIR=[[0,2],[4,5],[1,6],[7,8],...(RADIO?[[3]]:[])],TILES=PAIR.map((_,i)=>i),SKY=()=>({l:low()?164:34,r:W-34,t:Y0()+(low()?6:wide()?20:40),b:FY()-(low()?16:84)}),
  nest=i=>low()?{x:4,y:Y0()+i*(FY()-Y0()-4)/TILES.length,w:122,h:(FY()-Y0()-4)/TILES.length-4}:{x:i*W/TILES.length+5,y:FY()-58,w:W/TILES.length-10,h:46};
const out=i=>lt[i].out||PAIR[i].some(j=>cur()[j]>.02);   // is this pair of controls doing anything?
const at_=i=>{const q=SKY(),[a,b]=PAIR[i],s=cur();return [q.l+s[a]*(q.r-q.l),q.b-(b===undefined?.5:s[b])*(q.b-q.t)]};
const cur=()=>each?own[last]:one,shape=k=>each?own[k]:one;
const hue=s=>{const a=[s[0]+.04,s[1]+.02,s[2]*.7+.04,s[3]*1.2,s[4]*.6,s[5]*.6,s[6],s[7],s[8]],n=a.reduce((p,q)=>p+q,0);return '#'+[1,3,5].map(j=>Math.round(CTL.reduce((q,c,i)=>q+parseInt(c[1].slice(j,j+2),16)*a[i]/n,0)).toString(16).padStart(2,'0')).join('')};   // a sound's own colour, mixed from its controls
// where a key sits: one long row, or on an upright phone two rows, high notes above low ones, so a thumb still fits
const box=k=>{const n=two()?7:15,w=(W-6)/n,h=two()?KH()/2:KH();return {x:3+(k%n)*w,y:FY()+(two()&&k<7?h:0),w,h}};
const keyAt=(x,y)=>{const n=two()?7:15,i=cl(Math.floor((x-3)/(W-6)*n),0,n-1);return two()&&y<FY()+KH()/2?i+7:i};
// ---------- sound ----------
const ring=l=>.09*2**(l*5.3),rate=w=>1.4+w*6.6,rise=l=>.006+Math.max(0,l-.65)*1.1;   // ring: 0.09 to 3.5 seconds
const lift=k=>2**(Math.max(0,N[k]-60)/12*.7);   // the filter opens a little for higher keys, or they are buried when Buzz is down
// Talk and the strong Radio first open the note up: a soft note has nothing in it for a mouth or a radio to shape
const set=([b,w,l,rd,,,tk],k)=>{const o=Math.max(tk*.75,rd*.62)*(1-b),z=Math.min(1,tk*3),y=Math.min(1,rd*3);return {cut:380*2**((b+o)*3.6)*lift(k)**(1-b),tri:.25*(1-b*.6)*(1-z*.75),saw:.004+b*.095+Math.max(z*.11,y*.07)*(1-b),sub:Math.max(0,b-.45)*.11,rate:rate(w),pitch:w*w*140,wah:w*1700,beat:w*.34,hall:.1+l*l*.65}};   // Buzz, Wobble and Long
const fat=b=>({side:b*.06,deep:b*.17,apart:6+b*20});   // Big: two copies pulled out of tune either side, and one an octave down
function rig(){if(E&&E.c===ctx)return E;const mix=ctx.createGain(),send=ctx.createGain(),conv=ctx.createConvolver(),an=ctx.createAnalyser(),len=Math.floor(ctx.sampleRate*2.4),ir=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let s=0;for(let i=0;i<len;i++){const u=i/len;s+=((Math.random()*2-1)-s)*(.5-.4*u);d[i]=s*(1-u)**2.6*Math.min(1,i/700)}}
  conv.buffer=ir;an.fftSize=2048;mix.connect(bus);mix.connect(an);send.connect(conv);conv.connect(bus);return E={c:ctx,mix,send,an,echo:echoes(mix),radios:[]}}
// Echo: every sound that asks for it comes back about three times a second, softer and duller each time
function echoes(mix){const i=ctx.createGain(),d=ctx.createDelay(1),f=ctx.createBiquadFilter(),b=ctx.createGain();f.type='lowpass';f.frequency.value=2600;f.Q.value=.5;d.delayTime.value=.34;b.gain.value=.56;i.connect(d);d.connect(f);f.connect(b);b.connect(d);f.connect(mix);return i}
// the radio a key plays through. One for the whole keyboard; with Each key, four shared out between the keys, because one each is a lot for an old iPad
const STRONG={bass:520,top:2300,tone:1150,box:9,warm:.6,squash:.6,grit:.62,crackle:.8,static:.75,wobble:.7,fade:0},MATCH=.3;   // much harder than the radio in the app today, then turned down to match
const slotOf=s=>s[6]>.01||RADIO&&s[3]>.01?1:0;
function radio(k){const r=rig(),used=voices.filter(v=>!v.fading&&v.wet&&v.wet.gain.value>.01),mine=used.find(v=>v.k===k),i=!each?0:mine?r.radios.indexOf(mine.radio):Math.max(-1,[k%4,0,1,2,3].find(j=>!r.radios[j]||!used.some(v=>v.radio===r.radios[j]))??k%4);let q=r.radios[i];if(!q){const m=EXTRA.mouth(ctx),o=RADIO?myRadio(ctx,m.out,true):m;q=r.radios[i]={in:m.in,m,o,k:'',hall:ctx.createGain()};q.hall.gain.value=0;q.echo=ctx.createGain();q.echo.gain.value=0;q.o.out.connect(q.echo);q.echo.connect(r.echo);q.o.out.connect(r.mix);q.o.out.connect(q.hall);q.hall.connect(r.send)}return q}
function dialRadio(q,s,fast){const id=[s[6],s[3],s[2],s[7],s[8]].join('/');if(q.k===id)return;const t=now(),v=s[3];q.k=id;q.m.dial(s[6],EXTRA.keep(s),t,fast?.004:.04);q.hall.gain.setTargetAtTime(.1+s[2]*s[2]*.65,t,.04);if(RADIO){q.o.set(at(STRONG,v),1,t,fast?.004:.04);q.o.out.gain.setTargetAtTime(1+(MATCH-1)*v,t,.03)}}
const hold=l=>Math.max(.34,l*.7);   // how loud a held key stays after its first hit. It never drops to nothing while a finger is on it
const dialing=()=>Object.values(fingers).some(f=>f.c!==undefined)||lt.some(l=>l.go);   // a held key keeps singing for as long as the other hand is on a control
// the bell and arcade voices are only made for a note that uses them, to spare an old iPad
function extra(v,s,t,tc){if(!v.alt){if(v.gone||s[7]+s[8]<.005)return;const k=v.k;v.alt=EXTRA.voice(ctx,hz(N[k]),[2,4].map(j=>(N[k+j]??N[k+j-7]+12)-N[k]),t);v.alt.out.connect(v.trem);const less=ctx.createGain();less.gain.value=.25;v.pitch.connect(less);for(const p of v.alt.pitch)less.connect(p);   // a full Wobble bends a bell or a chord right off its note, so these two bend a quarter as far
  for(const o of v.alt.os){o.start(t);live.add(o);v.os.push(o)}}v.alt.dial(s[7],s[8],t,tc)}
function tune(v){const p=set(shape(v.k),v.k),t=now(),to=(q,x)=>q.setTargetAtTime(x,t,.025);to(v.f.frequency,p.cut);to(v.tri.gain,p.tri);to(v.saw.gain,p.saw);to(v.sub.gain,p.sub);to(v.lf.frequency,p.rate);to(v.pitch.gain,p.pitch);to(v.wah.gain,p.wah);to(v.beat.gain,p.beat);{const s=shape(v.k),w=slotOf(s);extra(v,s,t,.025);to(v.f2.gain,EXTRA.plain(s[7],s[8]));to(v.hall.gain,p.hall*(1-w));if(w)dialRadio(v.radio,s);to(v.clean.gain,1-w);to(v.wet.gain,w);const e=shape(v.k)[4]*.75,b=fat(shape(v.k)[5]);to(v.echo.gain,e*(1-w));if(w)to(v.radio.echo.gain,e);to(v.side.gain,b.side);to(v.deep.gain,b.deep);to(v.lo.detune,-b.apart);to(v.hi.detune,b.apart)}
  if(!v.gone){const up=v.drone||dialing(),l=shape(v.k)[2],T=Math.max(t,v.top+.001);v.a.gain.cancelScheduledValues(T);v.a.gain.setTargetAtTime(up?.75:hold(l),T,up?.06:Math.max(.08,ring(l)*.35))}}   // T: a slow note is left to finish swelling first
function play(k,drone=false,soft=false){const r=rig(),t=now(),s=shape(k),p=set(s,k),G=x=>{const n=ctx.createGain();n.gain.value=x;return n},O=(type,m)=>{const o=ctx.createOscillator();o.type=type;o.frequency.value=hz(m);return o};
  for(const v of voices)if(v.k===k&&!v.fading){v.fading=true;end(v,.03,true)}const busy=voices.filter(v=>!v.fading);if(busy.length>=8){const o=busy.find(v=>v.gone)||busy[0];o.fading=true;end(o,.03,true)}   // a note under a finger is the last to go
  const v={k,drone,a:G(0),trem:G(1),f:ctx.createBiquadFilter(),tri:G(p.tri),saw:G(p.saw),sub:G(p.sub),lf:O('sine',0),pitch:G(p.pitch),wah:G(p.wah),beat:G(p.beat),hall:G(p.hall),gone:false},os=[[O('triangle',N[k]),v.tri],[O('sawtooth',N[k]+.06),v.saw],[O('square',N[k]-12),v.sub]],b=fat(s[5]);v.side=G(b.side);v.deep=G(b.deep);v.lo=O('sawtooth',N[k]);v.hi=O('sawtooth',N[k]);v.lo.detune.value=-b.apart;v.hi.detune.value=b.apart;os.push([v.lo,v.side],[v.hi,v.side],[O('sine',N[k]-12),v.deep]);
  v.lf.frequency.value=p.rate;v.f.type='lowpass';v.f.Q.value=2.5;v.f.frequency.setValueAtTime(p.cut*2,t);v.f.frequency.setTargetAtTime(p.cut,t,.05);v.lf.connect(v.pitch);v.lf.connect(v.wah);v.wah.connect(v.f.detune);v.lf.connect(v.beat);v.beat.connect(v.trem.gain);
  for(const [o,g] of os){v.pitch.connect(o.detune);o.connect(g);g.connect(v.f)}v.f2=G(EXTRA.plain(s[7],s[8]));v.f.connect(v.f2);v.f2.connect(v.trem);v.trem.connect(v.a);v.radio=radio(k);if(slotOf(s)||!voices.some(q=>q.radio===v.radio))dialRadio(v.radio,s,true);{const x=slotOf(s);v.clean=G(1-x);v.wet=G(x)}v.hall.gain.value=p.hall*(1-slotOf(s));v.echo=G(s[4]*.75*(1-v.wet.gain.value));if(slotOf(s))v.radio.echo.gain.setTargetAtTime(s[4]*.75,t,.01);v.a.connect(v.echo);v.echo.connect(r.echo);v.a.connect(v.clean);v.clean.connect(r.mix);v.a.connect(v.wet);v.wet.connect(v.radio.in);v.a.connect(v.hall);v.hall.connect(r.send);
  const up=soft?.05:rise(s[2]);v.top=t+up;v.a.gain.setValueAtTime(0,t);v.a.gain.linearRampToValueAtTime(soft?.75:1,t+up);v.a.gain.setTargetAtTime(drone||dialing()?.75:hold(s[2]),t+up+.012,Math.max(.03,ring(s[2])*.35));v.os=[...os.map(q=>q[0]),v.lf];for(const o of v.os){o.start(t);live.add(o)}extra(v,s,t,.002);
  v.os[0].onended=()=>{v.a.disconnect();v.hall.disconnect();v.clean.disconnect();v.echo.disconnect();v.wet.disconnect();for(const o of v.os)live.delete(o);voices=voices.filter(q=>q!==v)};voices.push(v);level[k]=1;hitAt=t;if(!drone&&!soft)THUNDER.hit(hz(N[k]),STRIKE.press(s,voices.filter(q=>!q.gone&&!q.fading&&!q.drone).length,t));thump(hue(s),.4);return v}
function end(v,g,cut){if(v.gone&&!cut)return;v.gone=true;const t=now(),p=v.a.gain,slow=!cut&&!g&&v.top>t+.02;g=g||Math.max(.05,ring(shape(v.k)[2])*.33);if(slow){p.cancelScheduledValues(v.top+.001);p.setTargetAtTime(0,v.top+.002,g);for(const o of v.os)o.stop(v.top+g*7);return}   // a quick tap on a slow sound still swells all the way up
  if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{const x=p.value;p.cancelScheduledValues(t);p.setValueAtTime(x,t)}p.setTargetAtTime(0,t,g);for(const o of v.os)o.stop(t+g*7)}
// ---------- hands ----------
// where a finger is asking its light to go. A light lifted from its nest wakes once the finger is above the nest
const when=()=>window.event&&window.event.timeStamp||performance.now();   // when the finger really moved, even if the screen is running late
function aim(f){const q=SKY(),n=nest(f.li),t=when(),[a,b]=PAIR[f.li],x=f.x+f.ox,y=f.y+f.oy,dt=Math.max(4,t-f.pt);if(f.pt){f.vx+=((f.x-f.px)/dt*1000-f.vx)*Math.min(1,dt/45);f.vy+=((f.y-f.py)/dt*1000-f.vy)*Math.min(1,dt/45)}f.pt=t;f.px=f.x;f.py=f.y;
  f.in=low()?f.x<n.x+n.w+8:f.y>n.y-4;if(f.asleep){if(f.in)return;f.asleep=false;lt[f.li].out=true;lt[f.li].go=false;f.moved=now();f.ox=f.oy=0;return aim(f)}f.want={[a]:cl((x-q.l)/(q.r-q.l))};if(b!==undefined)f.want[b]=cl((q.b-y)/(q.b-q.t))}
function turn(i,v){v=cl(v);const s=cur();if(Math.abs(s[i]-v)<.0002)return;s[i]=v;glow[i]=1;for(const q of Object.values(fingers))if(q.want&&i in q.want)q.moved=now();for(const q of voices)if(!each||q.k===last)tune(q)}
const seat=i=>W>=700?[W-104-(room-1-i)*54,34]:[34+i*54,96];   // where each kept sound sits
function keepIt(){room=W>=700?Math.min(6,Math.floor((W-400)/54)):6;if(kept.length>=room){say('Full row. Throw one off to make room.');return}const s=[...cur()];kept.push({s,x:W/2,y:Y0()+30,born:now()});say('');for(const f of Object.values(fingers))if(f.v&&f.v.drone)return;if(!sung())end(play(last))}
const sung=()=>voices.some(v=>!v.gone);   // is any note still under a finger?
// a tap on a tile puts its pair of controls in your hand: its light wakes in the sky, at a place where you can hear it, and the sky then moves that light
const WAKE=[[.3,.4],[.6,.25],[.3,.7],[.78,.55],[.7]];   // far apart, so the light clearly moves
function pick(i){const l=lt[i],o=lt[now_];if(i!==now_){l.x=o.x;l.y=o.y;l.trail=[...o.trail];l.slide=now()}now_=i;if(!out(i)){l.out=true;PAIR[i].forEach((c,j)=>turn(c,WAKE[i][j]))}for(const c of PAIR[i])glow[c]=1;l.hot=1;if(!sung())end(play(last));say('')}
const NP=PLACES.length>1?PLACES.length:0;   // with one place there is nothing to switch, so no buttons for it
const tools=()=>{const b=$('tools').children;for(let i=0;i<NP;i++)b[i].setAttribute('aria-pressed',String(spot===i));b[NP].setAttribute('aria-pressed',String(each))};
const flip=n=>()=>{spot=n;made=null;tools();return true};let made=null;
PLAY.dial={name:'Synth',hue:'#ff6a3d',place:'away',top:0,help:'Hold a key. Drag the light. Then throw it.',
tools:[...PLACES.slice(0,NP).map((p,i)=>[p.name,flip(i)]),['Each key',()=>{each=!each;for(const v of voices)tune(v);say(each?'You shape the last key you played.':'You shape every key.');return each}],['Keep it',()=>{keepIt();return false}]],
open(){one=[...START];own=N.map(()=>[...START]);each=false;spot=now_=0;made=null;lt=TILES.map(i=>({out:i===0,go:false,vx:0,vy:0,x:0,y:0,hot:0,trail:[]}));last=2;kept=[];fingers={};level=N.map(()=>0);shown=[...START];tools();
  // an iPhone or iPad sends no click for a second finger, so a button tapped while a key is held answers to the finger lifting instead
  for(const b of $('tools').children){let was=0;const go=b.onclick;b.onclick=()=>{if(performance.now()-was>500){go();setTimeout(tools)}};b.addEventListener('pointerup',e=>{if(!e.isPrimary&&ctx&&ctx.state==='running'){go();was=performance.now();setTimeout(tools)}})}},shut(){for(const v of voices)end(v,.02,true);fingers={};ghosts=[];if(E)for(const q of E.radios)if(q)q.o.out.disconnect();E=null},
down(x,y,id){const f={x0:x,y0:y,x,y};
  if(y>=FY()){fingers[id]=f;f.k=last=keyAt(x,y);for(const i in fingers)if(fingers[i].v&&fingers[i].v.drone)end(fingers[i].v,.08);f.v=play(f.k);return}   // your own playing takes over from the held note
  const h=kept.findIndex((_,i)=>{const [a,b]=seat(i);return Math.hypot(a-x,b-y)<30});if(h>=0){fingers[id]=f;f.kept=kept[h];const s=cur();for(let i=0;i<START.length;i++)s[i]=kept[h].s[i];for(const i of TILES)lt[i].out=false;for(const l of lt)l.go=false;for(const v of voices)tune(v);f.v=play(last);return}
  if(y<Y0()-6)return;
  // a tile hands the light over at once, and the same finger can carry on up into the sky. Anywhere else in the sky, the light comes to the finger
  if(Object.values(fingers).some(q=>q.li!==undefined))return;   // one light, one finger
  const n=TILES.find(i=>{const q=nest(i);return x>=q.x-6&&x<q.x+q.w+6&&y>=q.y-4&&y<=q.y+q.h+6});if(n!==undefined)pick(n);const i=now_;
  const [lx,ly]=at_(i),near=n===undefined&&Math.hypot(lx-x,ly-y)<=46;fingers[id]=f;f.li=i;f.pair=PAIR[i];f.c=f.pair[0];f.from=[lx,ly];f.asleep=n!==undefined;f.ox=near?lx-x:0;f.oy=near?ly-y:0;f.vx=f.vy=0;f.pt=0;f.want={};f.moved=-9;f.next=now()+.75;f.long=cur()[2];if(f.asleep)return;lt[i].go=false;aim(f);
  f.moved=now();if(!sung())f.v=play(last,true,true);f.next=now()+.75;f.long=cur()[2];for(const v of voices)if(!v.gone)tune(v)},
move(x,y,id){const f=fingers[id];if(!f)return;f.x=x;f.y=y;if(f.k!==undefined){const k=keyAt(x,y);if(k!==f.k&&y>FY()-30){end(f.v);f.k=last=k;f.v=play(k)}return}if(f.c!==undefined)aim(f)},
up(id){const f=fingers[id];if(!f)return;delete fingers[id];if(f.asleep){if(!dialing())for(const v of voices)if(!v.gone)tune(v);return}
  if(f.k!==undefined&&f.k===last&&!dialing()){const o=Object.values(fingers).filter(q=>q.k!==undefined).pop();if(o)last=o.k}if(f.v)end(f.v);
  if(f.li!==undefined&&!f.asleep){const l=lt[f.li],v=Math.hypot(f.vx,f.vy),still=when()-f.pt>130;
    if(f.in&&f.x>=nest(f.li).x&&f.x<=nest(f.li).x+nest(f.li).w){l.out=false;for(const i of f.pair)turn(i,0)}   // back in its nest: off
    else{for(const i in f.want)turn(+i,f.want[i]);if(!still&&v>320){const k=cl(v*.22,70,300)/v;l.go=true;l.vx=f.vx*k;l.vy=f.vy*k}else if(f.pair.every(i=>cur()[i]<.03)){l.out=false;for(const i of f.pair)turn(i,0)}}}   // thrown: it goes on by itself
  if(f.c!==undefined&&!dialing())for(const v of voices)if(!v.gone)tune(v);if(f.kept&&Math.hypot(f.x-f.x0,f.y-f.y0)>60)kept=kept.filter(q=>q!==f.kept)},
tick(){const t=now(),dt=Math.min(.1,t-(tick_||t));tick_=t;const q=SKY();
  lt.forEach((l,i)=>{if(!l.go)return;if(!out(i)){l.go=false;return}let [x,y]=at_(i);x+=l.vx*dt;y+=l.vy*dt;if(x<q.l||x>q.r){l.vx*=-1;l.hot=1}if(y<q.t||y>q.b){l.vy*=-1;l.hot=1}l.out=true;turn(PAIR[i][0],(cl(x,q.l,q.r)-q.l)/(q.r-q.l));if(PAIR[i][1]!==undefined)turn(PAIR[i][1],(q.b-cl(y,q.t,q.b))/(q.b-q.t))});
  for(const i in fingers){const f=fingers[i];if(f.c===undefined)continue;if(!sung()&&t-f.moved<.2&&t-hitAt>.15)f.v=play(last,true,true);   // pushing a control always has a note to push
  for(const i in f.want){const v=cur()[i],w=f.want[i];turn(+i,Math.abs(w-v)<.004?w:v+(w-v)*.45)}
  if(2 in f.want&&f.v&&f.v.drone&&!f.v.gone&&t>f.next&&Math.abs(cur()[2]-f.long)>.03){f.next=t+Math.max(.75,Math.min(1.6,ring(cur()[2])*.6));f.long=cur()[2];end(f.v);f.v=play(last,true)}}}};   // Long can only be heard on a fresh note, so it strikes again while you push it
// ---------- picture ----------
let world=null;const scale=()=>cl(Math.min(W,(FY()-Y0())*1.5)/800,.42,1);   // on a phone everything the light does is smaller, or it fills the screen
Object.assign(PLAY.dial,{world(t,dt){const w=lo.width,h=lo.height,n=count(),P=PLACES[spot];if(!world)world=mk();if(world.width!==w||world.height!==h){world.width=w;world.height=h;made=null}
  const held=new Set(Object.values(fingers).map(f=>f.v&&!f.v.gone?f.v.k:-1)),s={t,dt,sc:scale(),F:FY()/PX,G:(low()?FY()-26:FY()-61-cl((FY()-Y0())*.14,30,90))/PX,B:(low()?FY():FY()-61)/PX,T:Y0()/PX,two:two(),snd:shown,L:Math.max(...level.slice(0,n)),hit:t-hitAt,lights:[{x:lt[now_].x/PX,y:lt[now_].y/PX,main:true}],
    keys:[...Array(n)].map((_,k)=>{const b=box(k);return {x:(b.x+b.w/2)/PX,w:b.w/PX,row:two()&&k>6?1:0,level:level[k],held:held.has(k)}})};
  const q=world.getContext('2d'),id=[spot,w,h].join();if(!made||made.id!==id)made={id,m:P.make(w,h,s)};P.draw(q,w,h,s,made.m);made.s=s;q.fillStyle=P.key[0];q.fillRect(0,Math.floor(s.F),w,h);return world},
draw(t,dt){const s=cur(),n=count(),P=PLACES[spot],held=new Set(Object.values(fingers).map(f=>f.v&&!f.v.gone?f.v.k:-1)),e=1-Math.exp(-dt*26),q=SKY();for(let i=0;i<START.length;i++)shown[i]+=(s[i]-shown[i])*e;tint=P.tint;
  for(let k=0;k<n;k++)level[k]=held.has(k)?Math.max(.45+.55*shape(k)[2],level[k]-dt*2):level[k]*Math.exp(-dt/(ring(shape(k)[2])*.5+.03));const L=Math.max(...level.slice(0,n));phase+=dt*rate(shown[1])*2*Math.PI;
  if(E&&L>.004)E.an.getFloatTimeDomainData(wave);
  // nests
  for(const i of TILES){const {x:X,y:Y,w,h}=nest(i),o=out(i),me=i===now_,z=Math.min(20,(w-46)/6.6);bar(X,Y,w,h,P.key[0],.78);if(me)bar(X,Y,w,h,P.sun,.3);bar(X,Y+h-3,w,3,me?P.sun:P.key[1],me?.9:.5);{const [a,b]=PAIR[i],ww=Math.min(38,w*.24),hh=Math.min(28,h-14),X0=X+8,Y0_=Y+(h-hh)/2-1,on=PAIR[i].some(j=>shown[j]>.02);bar(X0,Y0_,ww,hh,'#04060c',.6);bar(X0,Y0_+hh-2,ww,2,P.key[1],.7);bar(X0,Y0_,2,hh,P.key[1],.7);   // a tiny copy of the sky: the dot is where this pair is set
      if(on)bar(X0+2+shown[a]*(ww-10),Y0_+(1-(b===undefined?.5:shown[b]))*(hh-10),8,8,me?P.sun:'#cfe3dc',me?1:.75)}{const [a,b]=PAIR[i].map(j=>CTL[j][0]),mid=X+(w+34)/2,al=me||o?1:.8;if(!b)put(a,mid,Y+h/2-1,Math.min(20,z+4),al);else if(w<(low()?150:200)){const z=w>=150?17:14;put(a,mid,Y+h/2-9,z,al);put(b,mid,Y+h/2+9,z,al)}else put(a+' + '+b,mid,Y+h/2-1,z,al)}}
  // the names of what the light in hand does
  {const [a,b]=PAIR[now_],z=low()?18:26,f=Object.values(fingers).find(f=>f.li===now_),l=lt[now_];{const by=FY()-(low()?26:61+cl((FY()-Y0())*.14,30,90))-z;put(CTL[a][0],q.r-34,by,z,.92);if(b!==undefined)put(CTL[b][0],q.l+58,q.t+6,z,.92);if(f&&!f.asleep)for(let j=0;j<8;j++){const a=.3*(1-j/8);bar(l.x+(q.r-l.x)*j/8,l.y-1,(q.r-l.x)/8,2,P.sun,a);bar(l.x-1,l.y-(l.y-q.t)*(j+1)/8,2,(l.y-q.t)/8,P.sun,a)}if(f&&f.from)light(f.from[0],f.from[1],22,22,()=>1,P.sun,{lw:3,fill:0,a:.45})}}
  // the lights. Each one's edge is the real sound wave, wrapped round it
  for(const i of TILES){const l=lt[i],[x,y]=at_(i),hand=Object.values(fingers).some(f=>f.li===i&&!f.asleep);if(!l.x&&!l.y){l.x=x;l.y=y}const m=1-Math.exp(-dt*(hand||l.go&&!(t-l.slide<.5)?40:9));l.x+=(x-l.x)*m;l.y+=(y-l.y)*m;l.hot=Math.max(hand?.7:0,l.hot-dt*3);if(i!==now_)continue;
    l.trail.unshift([l.x,l.y]);l.trail.length=Math.min(l.trail.length,30);if(l.go||t-l.slide<.7){const r=24*cl(scale()*1.25,.58,1)+l.hot*4;for(let j=28;j>3;j-=4){const p=l.trail[j];if(p)disc(p[0],p[1],r*.55*(1-j/34),P.sun,.3*(1-j/30))}}}   // the light itself is drawn by the storm, behind its clouds
  if(P.over&&made)P.over(g,made.s,made.m);
  // keys
  for(let k=0;k<n;k++){const {x:X,y:Y,w,h}=box(k),v=level[k],d=held.has(k)?5:0,c=P.lit,me=k===last&&each;bar(X+2,Y+3,w-4,h-5,'#050208',1);bar(X+2,Y+d,w-4,h-8,P.key[0],1);for(let j=0;j<6;j++){const a=Math.round((Y+d+(h-8)*j/6)/PX)*PX,z=Math.round((Y+d+(h-8)*(j+1)/6)/PX)*PX-a;bar(X+2,a,w-4,z,P.key[1],(5-j)*.05);if(v>.02)bar(X+2,a,w-4,z,c,v*(.12+j*.11))}bar(X+2,Y+d,w-4,3,me?INK:P.key[1],me?1:.8);
    if(each)token(X+w/2,Y+h*.34+d,Math.min(w*.27,h*.17,22)*(1+v*.35),shape(k),t,0);put(NM[k],X+w/2,Y+h*(each?.72:.62)+d,Math.min(28,w*.5,h*.26),.95,INK)}
  {const k=s.some((v,i)=>Math.abs(v-START[i])>.02)&&!kept.some(q=>q.s.every((v,i)=>Math.abs(v-s[i])<.002)),b=$('tools').children[NP+1];if(b.dataset.hot!==String(k))b.dataset.hot=k}   // Keep it lights up once there is a new sound to keep
  kept.forEach((q,i)=>{let [a,b]=seat(i);for(const f of Object.values(fingers))if(f.kept===q){a+=f.x-f.x0;b+=f.y-f.y0}const m=1-Math.exp(-dt*9);q.x+=(a-q.x)*m;q.y+=(b-q.y)*m;token(q.x,q.y,17+22*Math.max(0,1-(t-q.born)*1.6),q.s,t,s.every((z,j)=>Math.abs(z-q.s[j])<.002)?1:0)})}});
// a sound drawn as one small light: spikes are Buzz, waves are Wobble, rings inside are Long, broken edges are Radio, a second one behind is Echo, a bigger one is Big. A mouth is Talk, four glints are Bell, steps are Arcade
function token(x,y,r,s,t,L){const c=hue(s);r*=.85+s[5]*.3;if(s[4]>.1)light(x+r*.35,y-r*.25,r*.85,r*.85,()=>1,c,{lw:3,fill:0,a:.25+s[4]*.45});light(x,y,r,r,u=>1+s[0]*.34*(Math.abs((u*9)%1-.5)*4-1)*.6+s[1]*.2*Math.sin(u*2*Math.PI*4+t*(1+s[1]*7))-s[3]*.36*rnd(Math.floor(u*18),3),c,{lw:4,fill:.3+L*.6,a:1});if(s[7]>.05)for(const q of [0,1,2,3])bar(x+Math.cos(q*1.571)*r*.95-2,y+Math.sin(q*1.571)*r*.95-2,4,4,'#ffffff',s[7]);if(s[8]>.05)for(let q=0;q<4;q++)bar(x-r*.55+q*r*.3,y+r*(.3-q*.24),r*.24,3,'#ffffff',.4+s[8]*.6);if(s[6]>.05)light(x,y+r*.1,r*.5,r*(.1+s[6]*.3),()=>1,'#ffffff',{lw:3,fill:0,a:.4+s[6]*.5});for(let j=1;j<=Math.floor(s[2]*2.99);j++)light(x,y,r*(1-j*.3),r*(1-j*.3),()=>1,c,{lw:3,fill:0,a:.8})}
// on a computer the letters play, so the mouse is free for the controls
const LET='asdfghjqwertyui',id=k=>'key'+k;addEventListener('keydown',e=>{const k=LET.indexOf(e.key.toLowerCase());if(k<0||k>=count()||e.repeat||e.metaKey||e.ctrlKey||!it||held)return;wake();if(ctx.state==='running'){{const b=box(k);it.down(b.x+b.w/2,b.y+b.h/2,id(k))};say('')}});
addEventListener('keyup',e=>{const k=LET.indexOf(e.key.toLowerCase());if(k>=0&&it)it.up(id(k))});addEventListener('blur',()=>{for(const i in fingers)it&&it.up(i)});
window.__d={mix(v){own=own.map((s,k)=>k%3===2?s:[...v[(k*5)%3]])},names:()=>NM.slice(0,count()),cur:()=>[...cur()],own:()=>own.map(q=>[...q]),force(s){now_=0;lt.forEach((l,i)=>{l.out=i===0;l.go=false});s=[...s,...START.map(()=>0)].slice(0,START.length);one=[...s];own=N.map(()=>[...s])},key:k=>{const b=box(k);return {x:b.x+b.w/2,y:b.y+b.h/2}},tiles:()=>PAIR.map(p=>p.map(j=>CTL[j][0])),ctl:i=>{const q=SKY(),a=PAIR.findIndex(p=>p.includes(i)),[x,y]=at_(a);return {li:a,flat:PAIR[a][0]===i,x,y,l:q.l,r:q.r,top:q.t,bot:q.b,out:out(a)}},lights:()=>lt.map((l,i)=>({out:out(i),go:l.go,at:at_(i),home:[nest(i).x+nest(i).w/2,nest(i).y+nest(i).h/2],nest:nest(i)})),still(){for(const l of lt)l.go=false},spot:()=>spot,now:()=>now_,count,kept:()=>kept.length,seat,voices:()=>voices.length,last:()=>last}}
