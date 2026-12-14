import math,base64
F='/tmp/fonts/node_modules/@fontsource/'
ab=base64.b64encode(open(F+'archivo-black/files/archivo-black-latin-400-normal.woff2','rb').read()).decode()
INK='#241A12';CR='#F2E2C0';W='#FFF8EA';RED='#E5484D';PK='#FF8FA3'
def halftone(cid,col,cx,cy,r,lx=-.6,ly=-.7,step=7.5,maxr=2.6):
  d=[]
  for i in range(-int(r/step)-2,int(r/step)+3):
    for j in range(-int(r/step/.87)-2,int(r/step/.87)+3):
      x=cx+i*step+(j%2)*step/2;y=cy+j*step*.87
      t=max(0,min(1,(((x-cx)/r*(-lx)+(y-cy)/r*(-ly))-.15)/.9))
      if t<.05:continue
      d.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{maxr*math.sqrt(t):.2f}" fill="{col}"/>')
  return f'<g clip-path="url(#{cid})">{"".join(d)}</g>'
def wl(d,w=9):return f'<path d="{d}" stroke="{W}" stroke-width="{w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
def il(d,w=6,c=INK):return f'<path d="{d}" stroke="{c}" stroke-width="{w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
def eyes(kind,style,body,deep):
  pc={'ink':INK,'body':body,'deep':deep}.get(style,body)
  def O(x,y=4,rx=17,ry=20,pr=8,px=0,py=2):
    if style=='ring':return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{W}"/><ellipse cx="{x}" cy="{y+1}" rx="{rx-6.5}" ry="{ry-7}" fill="{body}"/>'
    if style=='plain':return f'<ellipse cx="{x}" cy="{y}" rx="{rx-3}" ry="{ry-2}" fill="{W}"/>'
    if style=='hole':return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{W}"/><ellipse cx="{x+px}" cy="{y+py}" rx="{pr*.85}" ry="{pr}" fill="{body}"/><circle cx="{x+px+3}" cy="{y+py-4}" r="2.4" fill="{W}"/>'
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{W}"/><ellipse cx="{x+px}" cy="{y+py}" rx="{pr*.85}" ry="{pr}" fill="{pc}"/>'
  if kind=='round':return O(-32)+O(32)
  if kind=='angry':
    p='' if style=='plain' else f'<circle cx="-30" cy="14" r="6" fill="{pc if style!="ring" else body}"/><circle cx="30" cy="14" r="6" fill="{pc if style!="ring" else body}"/>'
    return f'<path d="M-50 -4 L-14 8 Q-16 24 -32 24 Q-48 24 -50 -4z" fill="{W}"/><path d="M50 -4 L14 8 Q16 24 32 24 Q48 24 50 -4z" fill="{W}"/>'+p
  if kind=='happy':return wl('M-46 8 q14-18 28 0')+wl('M18 8 q14-18 28 0')
  if kind=='shut':return wl('M-46 6 h28')+wl('M18 6 h28')
  if kind=='squeeze':return wl('M-44 -6 l22 12 l-22 12')+wl('M44 -6 l-22 12 l22 12')
  if kind=='side':return O(-30,4,17,20,8,7,2)+O(34,4,17,20,8,7,2)
Mth={'none':'','w':wl('M-10 34 q5 6 10 0 q5 6 10 0',6),'smirk':wl('M-12 34 q12 8 22 -4',6),'o':f'<ellipse cx="0" cy="36" rx="7" ry="8" fill="{W}"/>',
 'open':f'<path d="M-20 28 h40 q0 26 -20 26 q-20 0 -20 -26z" fill="{W}"/><path d="M-11 44 q11-8 22 0 q-11 9 -22 0z" fill="{PK}"/>','flat':wl('M-8 36 h16',6)}
S={'ticks':il('M70 -100 l10 -18')+il('M90 -90 l18 -10')+il('M96 -66 l20 -2'),
 'bang':f'<g fill="{INK}"><path d="M84 -126 h14 l-4 50 h-6z"/><circle cx="91" cy="-62" r="7"/><path d="M108 -120 h14 l-4 50 h-6z"/><circle cx="115" cy="-56" r="7"/></g>',
 'vein':f'<g transform="translate(92 -96)" stroke="{RED}" stroke-width="7" fill="none" stroke-linecap="round"><path d="M-14 -4 q10 0 10 -10"/><path d="M14 -4 q-10 0 -10 -10"/><path d="M-14 4 q10 0 10 10"/><path d="M14 4 q-10 0 -10 10"/></g>',
 'q':f'<text x="86" y="-70" font-family="AB" font-size="52" fill="{INK}">?</text>'}
HANDSHADE=False
STRICT=True
HT={'dark':'#3B2D78','dmax':2.3,'lop':.42,'lmax':2.3}
def handtone(cid,col,step=7.5,maxr=2.8):
  d=[]
  for j in range(0,24):
    y=90+j*step*.87
    for i in range(-6,7):
      x=i*step+(j%2)*step/2
      half=30-12*(y-92)/158   # handle tapers from 30 to 18
      t=max(0,min(1,(x/half-.05)/.85))
      if t<.06:continue
      d.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{maxr*math.sqrt(t):.2f}" fill="{col}"/>')
  return f'<g clip-path="url(#{cid})">{"".join(d)}</g>'
HANDLE='M-30 92 L30 92 L18 236 Q18 250 0 250 Q-18 250 -18 236 Z'
def defs(u):return f'<defs><clipPath id="hd{u}"><circle r="88"/></clipPath><clipPath id="hcl{u}"><path d="{HANDLE}"/></clipPath><clipPath id="ccl{u}"><rect x="-44" y="76" width="88" height="22" rx="11"/></clipPath><clipPath id="pd{u}"><rect x="-80" y="-80" width="160" height="160" rx="44"/></clipPath></defs>'
def mic(u,ek,mk,sym,style,body='#4B3A8C',deep='#2E2357'):
  sil=f'<circle r="88"/><g transform="rotate(6)"><path d="{HANDLE}"/><rect x="-44" y="76" width="88" height="22" rx="11"/></g>'
  hand=f'<g transform="rotate(6)"><path d="{HANDLE}" fill="{body if HANDSHADE else deep}"/><rect x="-44" y="76" width="88" height="22" rx="11" fill="{deep}"/><g clip-path="url(#ccl{u})">'+(halftone(f'ccl{u}','#1A1335',0,87,44,lx=-1,ly=0) if HANDSHADE else '')+f'</g><g clip-path="url(#hcl{u})">'+(handtone(f'hcl{u}',deep) if HANDSHADE else '')+''.join(f'<rect x="-40" y="{168+i*6}" width="80" height="6" fill="{c}"/>' for i,c in enumerate(['#2E86C1','#8DBE3F','#F2B51D','#EB6B26','#D9406E']))+'</g></g>'
  head=f'<circle r="88" fill="{body}"/>'+halftone(f'hd{u}',HT['dark'] or deep,0,0,88,maxr=HT['dmax'])+halftone(f'hd{u}',CR,0,0,88,lx=.42,ly=.9,maxr=HT['lmax']).replace('<g clip-path',f'<g opacity="{HT["lop"]}" clip-path',1)
  return f'<svg viewBox="-150 -150 300 420" width="200" height="280">{defs(u)}<g fill="{W}" stroke="{W}" stroke-width="22" stroke-linejoin="round">{sil}</g>{hand}<g clip-path="url(#hd{u})">{head}</g>{eyes(ek,style,body,deep)}{Mth[mk].replace(PK,body) if STRICT else Mth[mk]}{S.get(sym,"")}</svg>'
def pad(u,col,deep,ek,mk,sym,style):
  sil='<rect x="-80" y="-80" width="160" height="160" rx="44"/>'
  return f'<svg viewBox="-150 -150 300 300" width="150" height="150">{defs(u)}<g fill="{W}" stroke="{W}" stroke-width="20" stroke-linejoin="round">{sil}</g><g fill="{col}">{sil}</g>{halftone(f"pd{u}",deep,0,0,92)}<g transform="translate(0 -6) scale(.9)">{eyes(ek,style,col,deep)}{Mth[mk].replace(PK,col) if STRICT else Mth[mk]}</g><g transform="translate(-6 30) scale(.85)">{S.get(sym,"")}</g></svg>'
def page(rows,title):
  grain='<svg class="gr"><filter id="nz"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="5"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#nz)" opacity=".35"/></svg>'
  return f'''<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap" rel="stylesheet"><style>
@font-face{{font-family:AB;src:url(data:font/woff2;base64,{ab})}}
body{{margin:0;background:#fff}}.sheet{{position:relative;width:1180px;padding:20px;background:{CR};background-image:linear-gradient(rgba(36,26,18,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(36,26,18,.06) 1px,transparent 1px);background-size:22px 22px;overflow:hidden}}
.row{{display:flex;align-items:center;gap:6px;border-bottom:2px solid rgba(36,26,18,.15);padding:6px 0}}.lab{{width:210px;font:16px AB;letter-spacing:1.4px;color:{INK}}}.lab small{{display:block;font:500 15px Fredoka;letter-spacing:0;color:#7A6250;margin-top:4px}}
.gr{{position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:multiply;pointer-events:none}}</style></head><body><div class="sheet">{rows}{grain}</div></body></html>'''
