// Bass: four fat low strings. Touch to pluck, slide along to bend the note, lift to stop it.
{const OPEN=[28,33,38,43],NAME=['E','A','D','G'],HU=['#c96bff','#7d7cff','#3aa8ff','#4fe0b0'],CUE=[[0,3],[1,5],[0,0],[1,3]],CN=['G','D','E','C'],F=6;let at={},hitT=[-9,-9,-9,-9],pos=[0,0,0,0],amp=null;
const SY=i=>TOP()+(i+.5)*(H-TOP()-12)/4,L=()=>W<500?14:30,FW=()=>(W-L()-8)/F,fret=x=>cl(Math.floor((x-L())/FW()),0,F-1);
function out(){if(!amp||amp.context!==ctx){amp=ctx.createWaveShaper();const c=new Float32Array(1024);for(let i=0;i<1024;i++){const v=i/511.5-1;c[i]=Math.tanh(v*2.6)*.5}amp.curve=c;amp.connect(bus)}return amp}   // a little growl, so a small iPad speaker can still carry the low notes
function pluck(id,s,f){const o=at[id];if(o&&o.n)o.n.stop(.03);for(const k in at)if(k!=id&&at[k].s===s&&at[k].n)at[k].n.stop(.03);hitT[s]=now();pos[s]=f;at[id]={s,f,t:now(),n:hit('b',OPEN[s]+f,.62,{out:out()})};thump(HU[s],.7)}
PLAY.bass={name:'Bass',hue:'#7d7cff',place:'away',files:{b:[28,31,34,37,40,43,46,49]},help:'Pluck a string. Slide to bend it.',tools:[['Play along',toggleBeat]],open(){at={}},shut(){at={};amp=null},
down(x,y,id){pluck(id,near([0,1,2,3],i=>Math.abs(SY(i)-y)),fret(x))},
move(x,y,id){const a=at[id];if(!a)return;const s=near([0,1,2,3],i=>Math.abs(SY(i)-y)),f=fret(x);if(s!==a.s&&Math.abs(SY(s)-y)<(H-TOP())/4*.36){pluck(id,s,f);return}if(f!==a.f&&s===a.s){a.f=pos[a.s]=f;a.n&&a.n.bend(OPEN[a.s]+f)}},
up(id){const a=at[id];delete at[id];if(a&&a.n){const w=Math.max(0,.35-(now()-a.t));setTimeout(()=>a.n.stop(.07),w*1000)}},
draw(t){const x0=L(),fw=FW(),w=want(t),y0=TOP(),h=H-y0-8;for(let f=0;f<F;f++)bar(x0+f*fw,y0,fw-5,h,f%2?'#3c1a4e':'#4a2160',.85);for(const f of [3,5])for(const u of f===5?[.25,.75]:[.5])bar(x0+(f+.5)*fw-9,y0+h*u-9,18,18,'#c23a78',.8);
if(w)for(const [k,a] of [[w.now,w.soon?.35:1],[w.next,w.soon?1:0]])if(a){const [s,f]=CUE[k],b=blink(w.b)*a;bar(x0+f*fw+4,SY(s)-h*.1,fw-13,h*.2,HU[s],b*.8);put(CN[k],x0+(f+.5)*fw-2,SY(s)-2,30,.4+b*.6)}
for(let s=0;s<4;s++){const a=t-hitT[s],l=Object.values(at).some(q=>q.s===s)?Math.max(.35,1-a/2):Math.max(0,1-a/.6),p=[],from=pos[s]*fw/(W-x0);for(let j=0;j<=40;j++){const u=j/40,q=u<from?0:(u-from)/(1-from);p.push([x0+u*(W-x0),SY(s)+Math.sin(q*Math.PI)*Math.cos(t*(34+s*6))*l*h*.05])}ln(p,HU[s],15-s*2.6,.55+l*.45);for(const q of Object.values(at))if(q.s===s)bar(x0+(q.f+.5)*fw-16,SY(s)-16,30,30,INK)}}}}
