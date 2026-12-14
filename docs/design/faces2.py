import sys;sys.path.insert(0,'/home/claude/test')
from charstyle import *
import charstyle as C
B='{B}'  # body colour placeholder inside features
def w(d,sw=9):return wl(d,sw)
def dotE(x,y=4,rx=12,ry=15):return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{W}"/>'
EY={
 'round':dotE(-32)+dotE(32),'big':dotE(-32,2,17,22)+dotE(32,2,17,22),'small':dotE(-36,4,8,10)+dotE(36,4,8,10),
 'arcs':w('M-46 8 q14-18 28 0')+w('M18 8 q14-18 28 0'),'down':w('M-46 0 q14 16 28 0')+w('M18 0 q14 16 28 0'),
 'lines':w('M-46 6 h28')+w('M18 6 h28'),'squeeze':w('M-44 -6 l22 12 l-22 12')+w('M44 -6 l-22 12 l22 12'),
 'winkR':dotE(-32)+w('M44 -6 l-22 12 l22 12'),
 'stars':''.join(f'<path transform="translate({x} 4) scale(1.25)" d="M0 -16 Q3 -3 16 0 Q3 3 0 16 Q-3 3 -16 0 Q-3 -3 0 -16z" fill="{W}"/>' for x in (-32,32)),
 'hearts':''.join(f'<path transform="translate({x} 6) scale(1.3)" d="M0 10 C-14 0 -14 -12 -6 -12 C-2 -12 0 -9 0 -7 C0 -9 2 -12 6 -12 C14 -12 14 0 0 10z" fill="{W}"/>' for x in (-32,32)),
 'sad':''.join(f'<path d="M{x-13} 0 Q{x} -6 {x+13} -10 L{x+13} 8 Q{x+13} 20 {x} 20 Q{x-13} 20 {x-13} 8z" fill="{W}"/>' for x in (-32,))+''.join(f'<path d="M{x+13} 0 Q{x} -6 {x-13} -10 L{x-13} 8 Q{x-13} 20 {x} 20 Q{x+13} 20 {x+13} 8z" fill="{W}"/>' for x in (32,)),
 'teary':dotE(-32,2,14,17)+dotE(32,2,14,17)+f'<path d="M-22 16 q8 12 4 18 q-5 5 -10 0 q-4 -6 6 -18z" fill="{W}"/><path d="M42 16 q8 12 4 18 q-5 5 -10 0 q-4 -6 6 -18z" fill="{W}"/>',
 'spiral':''.join(w(f'M{x} 4 m-3 0 a3.5 3.5 0 1 1 7 0 a8.5 8.5 0 1 1 -15 0 a13 13 0 1 1 25 2',5.5) for x in (-32,32)),
}
MO={
 'smile':w('M-10 32 q10 9 20 0',6),'w':w('M-10 34 q5 6 10 0 q5 6 10 0',6),'smirk':w('M-12 34 q12 8 22 -4',6),
 'o':f'<ellipse cx="0" cy="36" rx="7" ry="8" fill="{W}"/>','O':f'<ellipse cx="0" cy="38" rx="11" ry="13" fill="{W}"/><ellipse cx="0" cy="44" rx="6" ry="4" fill="{B}"/>',
 'grin':f'<path d="M-16 28 h32 q0 20 -16 20 q-16 0 -16 -20z" fill="{W}"/><path d="M-8 41 q8-6 16 0 q-8 7 -16 0z" fill="{B}"/>',
 'laugh':f'<path d="M-22 26 h44 q0 30 -22 30 q-22 0 -22 -30z" fill="{W}"/><path d="M-12 45 q12-9 24 0 q-12 10 -24 0z" fill="{B}"/>',
 'tongue':w('M-14 30 q14 10 28 0',6)+f'<path d="M-6 35 v6 q0 9 6 9 q6 0 6 -9 v-6z" fill="{W}"/><path d="M0 39 v6" stroke="{B}" stroke-width="2.5" stroke-linecap="round"/>',
 'blep':w('M-12 32 h24',6)+f'<path d="M-2 32 v5 q0 7 5 7 q5 0 5 -7 v-5z" fill="{W}"/>',
 'kiss':w('M-3 28 q8 4 0 8 q8 4 0 8',6),'wobble':w('M-16 36 q4 -5 8 0 q4 5 8 0 q4 -5 8 0 q4 5 8 0',5.5),
 'frown':w('M-11 40 q11 -9 22 0',6),'tiny':w('M-5 36 h10',6),'none':''}
CHEEK=w('M-56 30 l6 -8 M-46 30 l6 -8',4.5)+w('M40 30 l6 -8 M50 30 l6 -8',4.5)
def sweat(x,y,s=1):return f'<path transform="translate({x} {y}) scale({s})" d="M0 -16 Q12 0 10 8 Q8 16 0 16 Q-8 16 -10 8 Q-12 0 0 -16z" fill="#7CC4F2" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
def star(x,y,s,c='#F2B51D'):return f'<path transform="translate({x} {y}) scale({s})" d="M0 -16 Q3 -3 16 0 Q3 3 0 16 Q-3 3 -16 0 Q-3 -3 0 -16z" fill="{c}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
def heart(x,y,s):return f'<path transform="translate({x} {y}) scale({s})" d="M0 10 C-14 0 -14 -12 -6 -12 C-2 -12 0 -9 0 -7 C0 -9 2 -12 6 -12 C14 -12 14 0 0 10z" fill="{RED}" stroke="{INK}" stroke-width="2.5"/>'
SY={'none':'','ticks':S['ticks'],'ticks2':S['ticks']+il('M-70 -100 l-10 -18')+il('M-90 -90 l-18 -10'),
 'bang':S['bang'],'one':f'<g fill="{INK}"><path d="M96 -126 h15 l-4 50 h-7z"/><circle cx="103" cy="-62" r="7.5"/></g>',
 'zzz':f'<g font-family="AB" fill="{INK}"><text x="78" y="-84" font-size="34">Z</text><text x="106" y="-112" font-size="24">Z</text><text x="124" y="-132" font-size="16">Z</text></g>',
 'sparkles':star(-104,-96,1.3)+star(104,-84,1)+star(116,-36,.7),'star1':star(100,-92,1.1),
 'heart':heart(100,-96,2),'heart2':heart(100,-96,1.5)+heart(-100,-80,1),
 'sweat':sweat(100,-86,1.3),'sweat2':sweat(100,-86,1.3)+sweat(-104,-60,.9),
 'dots3':f'<g fill="{INK}"><circle cx="70" cy="-104" r="6"/><circle cx="92" cy="-104" r="6"/><circle cx="114" cy="-104" r="6"/></g>',
 'orbit':f'<ellipse cx="0" cy="-104" rx="70" ry="16" fill="none" stroke="{INK}" stroke-width="4" stroke-dasharray="10 10"/>'+star(-60,-110,.8)+star(54,-96,.7),
 'note':f'<g fill="{INK}"><ellipse cx="96" cy="-60" rx="9" ry="7"/><path d="M104 -60 v-40 l14 6" stroke="{INK}" stroke-width="5" fill="none" stroke-linejoin="round"/></g>',
 'cloud':f'<path d="M-34 -118 q-10 -14 4 -20 q4 -14 18 -6 q12 -8 18 6 q14 2 6 16 z" fill="{W}" stroke="{INK}" stroke-width="5" stroke-linejoin="round" transform="translate(110 30)"/>',
 'q':S['q'],'vein':S['vein']}
COLS=[('#8E7FE8','#6A59C4'),('#2FB6A8','#1F8C81'),('#EB6B26','#BF4D12'),('#D9406E','#A92A50'),('#F2B51D','#C98B22'),('#2E86C1','#1F6CA3')]
def face_pad(u,ci,feat,sym):
  col,deep=COLS[ci%6];sil='<rect x="-80" y="-80" width="160" height="160" rx="44"/>'
  ht=halftone(f'pd{u}',deep,0,0,92,maxr=2.3)
  return f'<svg viewBox="-150 -150 300 300" width="160" height="160">{defs(u)}<g fill="{W}" stroke="{W}" stroke-width="20" stroke-linejoin="round">{sil}</g><g fill="{col}">{sil}</g>{ht}<g transform="translate(0 -10) scale(1.08)">{feat.replace(B,col)}</g><g transform="translate(-6 30) scale(.85)">{SY[sym]}</g></svg>'
def sheet(items,title):
  cards=''.join(f'<div class="c">{face_pad("f"+str(i),i,f,s)}<b>{n}</b></div>' for i,(n,f,s) in enumerate(items))
  rows=f'<style>.g{{display:grid;grid-template-columns:repeat(5,1fr);justify-items:center;gap:4px 0}}.c{{display:flex;flex-direction:column;align-items:center}}.c b{{font:14px AB;letter-spacing:1.3px;color:{INK};text-transform:uppercase;margin-top:-10px}}h2{{font:20px AB;letter-spacing:2px;color:{INK};margin:4px 0 8px 8px}}</style><h2>{title}</h2><div class="g">{cards}</div>'
  return page(rows,'').replace('width:1180px','width:960px')

# ---- symbols v2: every symbol is its own little sticker (solid fill + cream die-cut edge, no ink outline), floating clear of the head ----
import math as _m
def stk(inner,edge=9):
  return f'<g><g stroke="{W}" stroke-width="{edge*2}" stroke-linejoin="round" stroke-linecap="round" fill="{W}">{inner}</g>{inner}</g>'
def wedge(ang,r0=114,r1=140,w0=6,w1=12,col='#EB6B26'):
  a=_m.radians(ang);ca,sa=_m.cos(a),_m.sin(a);px,py=-sa,ca
  p=[(r0*ca+px*w0/2,r0*sa+py*w0/2),(r1*ca+px*w1/2,r1*sa+py*w1/2),(r1*ca-px*w1/2,r1*sa-py*w1/2),(r0*ca-px*w0/2,r0*sa-py*w0/2)]
  return f'<path d="M{p[0][0]:.1f} {p[0][1]:.1f} L{p[1][0]:.1f} {p[1][1]:.1f} Q{(r1+5)*ca:.1f} {(r1+5)*sa:.1f} {p[2][0]:.1f} {p[2][1]:.1f} L{p[3][0]:.1f} {p[3][1]:.1f}z" fill="{col}"/>'
def star2(x,y,s,c='#F2B51D'):return f'<path transform="translate({x} {y}) scale({s})" d="M0 -16 Q3 -3 16 0 Q3 3 0 16 Q-3 3 -16 0 Q-3 -3 0 -16z" fill="{c}"/>'
def heart2(x,y,s):return f'<path transform="translate({x} {y}) scale({s})" d="M0 10 C-14 0 -14 -12 -6 -12 C-2 -12 0 -9 0 -7 C0 -9 2 -12 6 -12 C14 -12 14 0 0 10z" fill="{RED}"/>'
def drop(x,y,s):return f'<path transform="translate({x} {y}) scale({s})" d="M0 -16 Q12 0 10 8 Q8 16 0 16 Q-8 16 -10 8 Q-12 0 0 -16z" fill="#5BB3EC"/>'
TICKS=stk(wedge(-62)+wedge(-40)+wedge(-18))
SY2={'none':'','ticks':TICKS,'ticks2':TICKS+stk(wedge(-118)+wedge(-140)+wedge(-162)),
 'bang':stk(f'<g fill="{INK}"><path d="M96 -150 h16 l-4 46 h-8z"/><circle cx="104" cy="-90" r="8"/><path d="M122 -140 h16 l-4 46 h-8z"/><circle cx="130" cy="-80" r="8"/></g>'),
 'one':stk(f'<g fill="{INK}"><path d="M106 -146 h17 l-4 48 h-9z"/><circle cx="114.5" cy="-84" r="8.5"/></g>'),
 'zzz':stk(f'<g font-family="AB" fill="{INK}"><text x="92" y="-104" font-size="34">Z</text><text x="120" y="-130" font-size="24">Z</text><text x="140" y="-150" font-size="16">Z</text></g>',7),
 'sparkles':stk(star2(-118,-112,1.3)+star2(122,-100,1)+star2(138,-52,.7)),'star1':stk(star2(116,-108,1.15)),
 'heart':stk(heart2(116,-112,2)),'heart2':stk(heart2(116,-112,1.6)+heart2(-120,-100,1.05)),
 'sweat':stk(drop(118,-104,1.3)),'sweat2':stk(drop(118,-104,1.3)+drop(-122,-70,.95)),
 'dots3':stk(f'<g fill="{INK}"><circle cx="86" cy="-128" r="7"/><circle cx="110" cy="-128" r="7"/><circle cx="134" cy="-128" r="7"/></g>'),
 'orbit':stk(star2(-70,-128,.85)+star2(0,-142,1)+star2(70,-128,.85)),
 'note':stk(f'<g fill="{INK}"><ellipse cx="114" cy="-86" rx="10" ry="8"/><path d="M120 -88 v-46 q8 4 16 6 v8 q-8 -2 -16 -6z"/><rect x="119.5" y="-134" width="6" height="48"/></g>'),
 'cloud':stk('<path d="M84 -100 q-12 -16 4 -24 q4 -16 20 -8 q14 -10 22 6 q16 2 8 20 z" fill="#B9C9DA"/>'),
 'q':stk(f'<text x="100" y="-90" font-family="AB" font-size="56" fill="{INK}">?</text>',7),
 'vein':stk(f'<g transform="translate(116 -112)" stroke="{RED}" stroke-width="8" fill="none" stroke-linecap="round"><path d="M-14 -4 q10 0 10 -10"/><path d="M14 -4 q-10 0 -10 -10"/><path d="M-14 4 q10 0 10 10"/><path d="M14 4 q-10 0 -10 10"/></g>',6)}
EY['teary']=dotE(-32,2,14,17)+dotE(32,2,14,17)+f'<path d="M-42 16 q-8 12 -4 18 q5 5 10 0 q4 -6 -6 -18z" fill="{W}"/><path d="M42 16 q8 12 4 18 q-5 5 -10 0 q-4 -6 6 -18z" fill="{W}"/>'
def face_pad2(u,ci,feat,sym):
  col,deep=COLS[ci%6];sil='<rect x="-80" y="-80" width="160" height="160" rx="44"/>'
  ht=halftone(f'pd{u}',deep,0,0,92,maxr=2.3)
  return f'<svg viewBox="-160 -170 320 320" width="170" height="170">{defs(u)}<g fill="{W}" stroke="{W}" stroke-width="20" stroke-linejoin="round">{sil}</g><g fill="{col}">{sil}</g>{ht}<g transform="translate(0 -10) scale(1.08)">{feat.replace(B,col)}</g>{SY2[sym]}</svg>'
def sheet2(items,title):
  cards=''.join(f'<div class="c">{face_pad2("f"+str(i),i,f,s)}<b>{n}</b></div>' for i,(n,f,s) in enumerate(items))
  rows=f'<style>.g{{display:grid;grid-template-columns:repeat(5,1fr);justify-items:center;gap:4px 0}}.c{{display:flex;flex-direction:column;align-items:center}}.c b{{font:14px AB;letter-spacing:1.3px;color:{INK};text-transform:uppercase;margin-top:-8px}}h2{{font:20px AB;letter-spacing:2px;color:{INK};margin:4px 0 8px 8px}}</style><h2>{title}</h2><div class="g">{cards}</div>'
  return page(rows,'').replace('width:1180px','width:960px')

# ---- page 2 vocabulary ----
def halfE(x,y=6,rx=13,ry=13):return f'<path d="M{x-rx} {y-2} h{2*rx} q0 {ry+4} -{rx} {ry+4} q-{rx} 0 -{rx} -{ry+4}z" fill="{W}"/>'
EY.update({
 'half':halfE(-32)+halfE(32),
 'up':dotE(-26,-6,11,14)+dotE(38,-6,11,14),
 'sidehalf':halfE(-16,6,11,12)+halfE(50,6,12,13),
 'cur':f'<ellipse cx="-4" cy="2" rx="10" ry="18" fill="{W}"/><ellipse cx="54" cy="2" rx="11" ry="19" fill="{W}"/>',
 'xx':w('M-41 -5 l18 18 M-23 -5 l-18 18',7)+w('M23 -5 l18 18 M41 -5 l-18 18',7),
 'angry':f'<path d="M-50 -4 L-14 8 Q-16 24 -32 24 Q-48 24 -50 -4z" fill="{W}"/><path d="M50 -4 L14 8 Q16 24 32 24 Q48 24 50 -4z" fill="{W}"/>',
 'arcsT':w('M-46 8 q14-18 28 0')+w('M18 8 q14-18 28 0')+f'<path d="M-48 12 q-6 12 -2 18 q5 4 9 -1 q3 -6 -7 -17z" fill="{W}"/><path d="M48 12 q6 12 2 18 q-5 4 -9 -1 q-3 -6 7 -17z" fill="{W}"/>',
})
MO.update({
 'hmm':w('M8 36 q4 -4 8 0 q4 4 8 0',5.5),'pout':w('M-7 40 q7 -7 14 0',6),
 'yum':w('M-14 30 q12 10 24 2',6)+f'<path d="M6 34 q6 -2 10 -6 l6 6 q3 6 -3 9 q-6 2 -9 -3z" fill="{W}"/><path d="M13 34 l5 5" stroke="{B}" stroke-width="2.5" stroke-linecap="round"/>',
 'drool':f'<ellipse cx="0" cy="36" rx="6" ry="6.5" fill="{W}"/><path d="M5 39 q4 8 1 13 q-4 3 -6 -1 q-1 -5 5 -12z" fill="{W}"/>',
 'oSide':f'<ellipse cx="14" cy="36" rx="6" ry="7" fill="{W}"/>','ws':w('M-7 35 q3.5 4 7 0 q3.5 4 7 0',5),
 'flat':w('M-8 36 h16',6),'flatR':w('M22 36 h16',6),'smirkR':w('M18 32 q12 8 22 -4',6),
 'eek':w('M-18 38 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5',5),
})
PUFF=w('M-66 8 q-10 14 0 28',5)+w('M66 8 q10 14 0 28',5)
CHEEK3=w('M-58 30 l6 -8 M-49 30 l6 -8 M-40 30 l6 -8',4.5)+w('M34 30 l6 -8 M43 30 l6 -8 M52 30 l6 -8',4.5)
CHEEKLOW=w('M-58 34 l6 -8 M-48 34 l6 -8',4.5)+w('M42 34 l6 -8 M52 34 l6 -8',4.5)
SY2.update({
 'bulb':stk('<g transform="translate(116 -116)"><circle r="17" fill="#F2B51D"/><rect x="-8" y="14" width="16" height="12" rx="3" fill="#B9C9DA"/></g>'+wedge(-70,140,154,5,8)+wedge(-35,140,154,5,8)),
 'spray':stk(drop(110,-84,.8)+drop(132,-60,.6)+drop(128,-104,.55)),
 'shock':stk(wedge(-30)+wedge(-150)+wedge(-60,118,140)+wedge(-120,118,140)),
 'hearts3':stk(heart2(-118,-104,1.1)+heart2(118,-110,1.4)),
 'stars3':stk(star2(-112,-104,.9)+star2(116,-112,1.1)+star2(0,-138,.8)),
 'xstars':stk(star2(-74,-128,.8)+star2(70,-128,.8))+stk(f'<path d="M-10 -150 q10 -12 20 0" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>',5),
})
def ray(cx,cy,ang,r0=22,r1=32):
  a=_m.radians(ang);return f'<path d="M{cx+r0*_m.cos(a):.1f} {cy+r0*_m.sin(a):.1f} L{cx+r1*_m.cos(a):.1f} {cy+r1*_m.sin(a):.1f}" stroke="#EB6B26" stroke-width="6" stroke-linecap="round"/>'
SY2['bulb']=stk('<g><circle cx="116" cy="-118" r="17" fill="#F2B51D"/><rect x="108" y="-104" width="16" height="12" rx="3" fill="#B9C9DA"/></g>'+''.join(ray(116,-118,a) for a in (-150,-90,-30)),7)
def steam(x,y,s,flip=1):return f'<path transform="translate({x} {y}) scale({s*flip} {s})" d="M-14 6 q-10 -2 -6 -12 q-2 -10 10 -10 q4 -8 14 -2 q12 -2 10 10 q8 6 0 14 z" fill="#DCE5EE"/>'
SY2['huff']=stk(steam(-120,-8,1.2,-1)+steam(120,-8,1.2))
SY2['huffvein']=SY2['huff']+SY2['vein']
SY2['huff']=stk(steam(-126,40,1.05,-1)+steam(126,40,1.05))
SY2['huffvein']=SY2['huff']+SY2['vein']
