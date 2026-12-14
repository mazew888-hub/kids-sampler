import json,math,sys
sys.path.insert(0,'/home/claude/test')
import charstyle as C
from faces2 import EY,MO,B as BPH
ev=json.load(open('events2.json'))
FPS=30;DUR=4.1
BL='#3BA7D3';YE='#F6B41C';OR='#E5571F';INK='#F6D3A1'
def clamp(x):return max(0.0,min(1.0,x))
def outc(x):x=clamp(x);return 1-(1-x)**3
def outBack(x,o=1.7):x=clamp(x);c=o+1;return 1+c*(x-1)**3+o*(x-1)**2
def pulse(t,arr,d=.16):return min(1.3,sum(math.exp(-(t-e)/d) for e in arr if t>=e))
# ---------- logo (unchanged), placed in the top part of a 720x1280 screen ----------
LS=1.935;LY=250;LX=0;ORDER='logo_last'
def L(x,y):return (LX+(x-70)*LS,LY+(y-104)*LS)
y0=128;h=24
STR=[f'<path d="M0 {y0+i*h} H{216-i*6} l-6 {h-3} H0z" fill="{c}"/>' for i,c in enumerate((BL,YE,OR))]
WORD=f'<g transform="translate(226 {y0+60}) skewX(-12)"><text font-family="Spartan" font-size="82" fill="{INK}" letter-spacing="-3">Echo</text></g>'
TAGIN=f'<g transform="skewX(-12)"><rect x="-96" y="-20" width="192" height="40" rx="3" fill="{INK}"/><text x="0" y="11" text-anchor="middle" font-family="Spartan" font-size="32" fill="#2B2A2D" letter-spacing="1">POP!</text></g>'
TAG_HOME=(328,218)  # tag centre in logo units (its approved spot)
# ---------- the CRT mic buddy: same shape and face, drawn in light (no paper sticker edge) ----------
body='#8C72E8';deep='#5B47B8'
sil=f'<circle r="88"/><g transform="rotate(6)"><path d="{C.HANDLE}"/><rect x="-44" y="76" width="88" height="22" rx="11"/></g>'
hand=f'<g transform="rotate(6)"><path d="{C.HANDLE}" fill="{deep}"/><rect x="-44" y="76" width="88" height="22" rx="11" fill="{deep}"/><g clip-path="url(#PFXhcl)">'+''.join(f'<rect x="-40" y="{168+i*6}" width="80" height="6" fill="{c}"/>' for i,c in enumerate([BL,'#8DBE3F',YE,OR,'#D9406E']))+'</g></g>'
head=f'<circle r="88" fill="{body}"/>'+C.halftone('PFXhd','#6A55C9',0,0,88,maxr=2.3).replace('<g clip-path','<g opacity=".8" clip-path',1)
MICDEFS=f'<clipPath id="PFXhd"><circle r="88"/></clipPath><clipPath id="PFXhcl"><path d="{C.HANDLE}"/></clipPath>'
MICBODY=f'{hand}<g clip-path="url(#PFXhd)">{head}</g>'
FACE={k:(v).replace(BPH,body) for k,v in {'wait':EY['arcs']+MO['grin'],'listen':EY['arcs']+MO['smirk'],'sing':EY['arcs']+MO['O'],'cheer':EY['arcs']+MO['laugh']}.items()}
MX,MY,MS=360,900,1.18   # mic head centre on screen, scale
def mic_pose(t):
  # characters move on 2s: 12 drawings a second
  t=math.floor(t*12)/12
  dy=0;sx=sy=1;rot=0;face='wait';op=clamp(t/.4);K=MS/1.18
  if t<1.0:   # waiting, bobbing to the kick
    ph=(t%.5)/.5;dy=-8*math.sin(ph*math.pi);rot=2*math.sin(ph*2*math.pi)
  elif t<2.0: # listening to the call: eyes shut, little nod on each note
    face='listen';nod=pulse(t,ev['mel'],.12);dy=4*nod;rot=-4+3*nod
  elif t<3.0: # singing the answer back: hop on each note
    face='sing';hp=pulse(t,ev['answer'],.11);dy=-22*hp;sx,sy=1-.05*hp,1+.07*hp
  else:       # the final hit: one confident hop, lands on cheering, stays upright
    face='cheer';x=(t-3.0)/.42
    if x<1:dy=-60*math.sin(x*math.pi)
    land=max(0,1-abs((t-3.42)/.08));sx,sy=1+.08*land,1-.08*land
  return dy,sx,sy,rot,face,op
def ripples(t):
  out=''
  cols=[BL,YE,OR,BL]
  for i,e in enumerate(ev['answer']):
    a=t-e
    if a<0 or a>.7:continue
    K=MS/1.18;k=a/.7;r=(100+230*outc(k))*K;w=(14*(1-k)+3)*K;o=(1-k)**1.4
    out+=f'<circle cx="{MX}" cy="{MY}" r="{r:.1f}" fill="none" stroke="{cols[i]}" stroke-width="{w:.1f}" opacity="{o:.2f}"/>'
  return out
def tag_state(t):
  # the last ripple carries POP! from the mic up into its spot, landing on the final hit
  e=ev['answer'][-1];hit=ev['pop'][0]
  if t<e:return None
  hx,hy=L(*TAG_HOME)
  k=clamp((t-e)/(hit-e));ke=k*k*(3-2*k)
  x=MX+(hx-MX)*ke;y=MY+(hy-MY)*ke-60*(MS/1.18)*math.sin(k*math.pi)
  s=(.35+.65*ke)*LS
  return x,y,s,k
LAYOUT='A'
def scene(t,layer):
  P='c' if layer=='c' else 'g'
  defs=''
  parts=[]
  sounds=[ev['kick'],ev['bass'],ev['mel']+ev['answer']]
  for i in range(3):
    on_t=sounds[i][0]
    if t<on_t:continue
    k=clamp((t-on_t)/.32);on=outc(k);ent=math.exp(-(t-on_t)/.28);pl=pulse(t,sounds[i],.15)
    if LAYOUT=='A':
      # 1: the stripe streams out from behind his head (grows from his side outward)
      w=4+212*outBack(k,.6);cid=f'{P}sc{i}'
      defs+=f'<clipPath id="{cid}"><rect x="-20" y="{y0+i*h-6}" width="{w+20:.1f}" height="{h+8}"/></clipPath>'
      el=f'<g clip-path="url(#{cid})">{STR[i]}</g>';blur=0
    else:
      # B: slides in from the left edge on its sound
      dx=-300*(1-outc(k));el=f'<g transform="translate({dx:.1f} 0)">{STR[i]}</g>';blur=0
    op=on if layer=='c' else min(1.6,on*(.45+.55*pl)+1.3*ent)
    parts.append((blur,op,el))
  # Echo forms with the call
  c0=ev['mel'][0];k=clamp((t-c0)/.95);on=outc(k)
  if t>=c0:
    pl=pulse(t,ev['mel'],.18)
    parts.append(((1-on)*14, on if layer=='c' else on*(.5+.45*pl)+.9*math.exp(-(t-c0)/.4), WORD))
  g=''
  for j,(bl,op,el) in enumerate(parts):
    fid=f'{P}lf{j}'
    g+=f'<filter id="{fid}" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="{bl:.2f}"/></filter><g filter="url(#{fid})" opacity="{min(1,op) if layer=="c" else op:.3f}">{el}</g>'
  # 2: on each answer note a pulse of light runs out of his mouth along the stripes; 3: the last one runs on through Echo
  if LAYOUT=='A':
    hi=''
    for n,e in enumerate(ev['answer']):
      last=n==len(ev['answer'])-1
      span=ev['pop'][0]-e if last else .32
      a=(t-e)/span
      if a<0 or a>1.15:continue
      xend=440 if last else 232
      x=-10+(xend+10)*clamp(a);fade=1 if a<=1 else 1-(a-1)/.15
      gid=f'{P}hg{n}';cid=f'{P}hc{n}'
      clip=''.join(f'<path d="M0 {y0+i*h} H{216-i*6} l-6 {h-3} H0z"/>' for i in range(3))
      if last:clip+=f'<text transform="translate(226 {y0+60}) skewX(-12)" font-family="Spartan" font-size="82" letter-spacing="-3">Echo</text>'
      defs+=f'<clipPath id="{cid}">{clip}</clipPath><linearGradient id="{gid}" x1="0" x2="1"><stop offset="0" stop-color="#FFF6E2" stop-opacity="0"/><stop offset=".5" stop-color="#FFF6E2" stop-opacity="1"/><stop offset="1" stop-color="#FFF6E2" stop-opacity="0"/></linearGradient>'
      hi+=f'<g clip-path="url(#{cid})"><rect x="{x-60:.1f}" y="{y0-30}" width="120" height="140" fill="url(#{gid})" opacity="{(.8 if layer=="c" else 1.4)*fade:.2f}"/></g>'
    g+=hi
  logo=f'<g transform="translate({LX} {LY}) scale({LS}) translate(-70 -104)">{g}</g>'
  # POP!
  tag='';hit=ev['pop'][0]
  if LAYOUT=='A':
    if t>=hit-.02:
      k=clamp((t-hit+.02)/.28);s=(.55+.45*outBack(k,2.2))*LS;pl=pulse(t,ev['pop'],.25)
      hx,hy=L(*TAG_HOME);op=clamp(k*4) if layer=='c' else (.5*clamp(k*4)+1.1*pl)
      tag=f'<g transform="translate({hx:.1f} {hy:.1f}) scale({s:.3f})" opacity="{op:.3f}">{TAGIN}</g>'
  else:
    ts=tag_state(t)
    if ts:
      x,y,s,k=ts;pl=pulse(t,ev['pop'],.25);op=clamp(k*3) if layer=='c' else (.5*clamp(k*3)+.9*pl)
      tag=f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.3f})" opacity="{op:.3f}">{TAGIN}</g>'
  dy,sx,sy,rot,face,mop=mic_pose(t)
  mop=1
  micg=f'<g transform="translate({MX} {MY+dy:.1f}) scale({MS}) translate(0 250) scale({sx:.3f} {sy:.3f}) rotate({rot:.2f}) translate(0 -250)" opacity="{mop if layer=="c" else mop*.55:.3f}">{MICBODY}{FACE[face]}</g>'
  # 2: small, soft rings behind the logo (A) or full rings (B)
  rip=''
  for i,e in enumerate(ev['answer']):
    a=t-e
    if a<0 or a>.6:continue
    K=MS/1.18;kk=a/.6
    if LAYOUT=='A':r=(96+70*outc(kk))*K;w=(6*(1-kk)+2)*K;o=.45*(1-kk)**1.4
    else:r=(100+230*outc(kk))*K;w=(14*(1-kk)+3)*K;o=(1-kk)**1.4
    col='#F6D3A1' if LAYOUT=='A' else [BL,YE,OR,BL][i]
    rip+=f'<circle cx="{MX}" cy="{MY+dy:.1f}" r="{r:.1f}" fill="none" stroke="{col}" stroke-width="{w:.1f}" opacity="{o:.2f}"/>'
  body=(logo+micg) if ORDER=='mic_last' else (micg+logo)
  return (f'<defs>{MICDEFS}{defs}</defs>'+rip+body+tag).replace('PFX',P)
