// Xylophone: long bars are low, short bars are high. Every bar starts on. Lift bars takes some off, the way music teachers do, so what's left fits together.
{const N=[60,62,64,65,67,69,71,72,74,76],NM=['C','D','E','F','G','A','B','C','D','E'],HU=['#ff4fa8','#ff6a3d','#ffb52e','#d6e05a','#7de07a','#4fe0b0','#3aa8ff','#7d7cff','#a874ff','#e06bff'];let on=N.map(()=>true),lift=false,at={},lit=N.map(()=>-9);
const tall=()=>H>W,K=()=>10,A=()=>tall()?(H-TOP()-8)/K():(W-12)/K(),which=(x,y)=>cl(Math.floor(tall()?(H-8-y)/A():(x-6)/A()),0,9);
const box=i=>{const a=A(),u=1-i*.055;if(tall()){const w=(W-16)*u;return [(W-w)/2,H-8-(i+1)*a+3,w,a-6]}const h=(H-TOP()-10)*u;return [6+i*a+3,TOP()+(H-TOP()-10-h)/2,a-6,h]};
function strike(i,v){if(!on[i])return;lit[i]=now();hit('x',N[i],v);thump(HU[i],.4)}
PLAY.xylophone={name:'Xylophone',hue:'#ffb52e',place:'gaps',files:{x:N},help:'Tap a bar. Stay on it for a roll.',tools:[['Play along',toggleBeat],['Lift bars',()=>{lift=!lift;say(lift?'Tap a bar to take it off or put it back.':'');return lift}]],open(){at={};lift=false;on=N.map(()=>true)},shut(){at={};lift=false},
down(x,y,id){const i=which(x,y);if(lift){on[i]=!on[i];if(on[i])strike(i,.3);else ting(48,.06,[[1,1,.08]],{type:'triangle'});return}at[id]={i,next:now()+.36};strike(i,.8)},
move(x,y,id){const f=at[id];if(!f)return;const z=which(x,y),s=Math.sign(z-f.i);if(!s)return;for(let i=f.i;i!==z;){i+=s;strike(i,.55)}f.i=z;f.next=now()+.36},up(id){delete at[id]},
tick(){for(const f of Object.values(at)){if(f.next<now()-.3)f.next=now();if(now()>=f.next){strike(f.i,.36);f.next+=BEAT/6}}},
draw(t){if(tall()){for(const u of [.24,.76])poly([[W*u-8,H-8],[W*u+8,H-8],[W*(.5+(u-.5)*.6)+8,TOP()],[W*(.5+(u-.5)*.6)-8,TOP()]],'#5fb8d0',.55)}else for(const u of [.24,.76]){const y=TOP()+(H-TOP())*u,y2=TOP()+(H-TOP())*(.5+(u-.5)*.6);poly([[6,y-8],[W-6,y2-8],[W-6,y2+8],[6,y+8]],'#5fb8d0',.55)}
N.forEach((n,i)=>{const [x,y,w,h]=box(i);if(!on[i]){if(lift)frame(x,y,w,h,.45);return}const l=Math.max(0,1-(t-lit[i])/.6),q=Math.sin(t*80)*l*3;bar(x,y+q,w,h,HU[i],.62+l*.38);if(l>.75)bar(x,y+q,w,h,INK,(l-.75)*3);if(lift)frame(x,y,w,h);put(NM[i],x+w/2,tall()?y+h/2:y+h-26,Math.min(26,A()*.4),1,DARK)})}}}
