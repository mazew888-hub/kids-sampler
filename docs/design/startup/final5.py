import sys,asyncio
sys.path.insert(0,'/home/claude/test/st');import layouts as Lm;import scene4 as S
from faces2 import EY,MO,B as BPH,W as WH
import charstyle as C
CRM='#F6D3A1'
sil=f'<circle r="88"/><g transform="rotate(6)"><path d="{C.HANDLE}"/><rect x="-44" y="76" width="88" height="22" rx="11"/></g>'
S.MICBODY=f'<g fill="#1E1D20" stroke="{CRM}" stroke-width="7" stroke-linejoin="round">{sil}</g>'
S.FACE={k:v.replace(BPH,'#1E1D20').replace(WH,CRM) for k,v in {'wait':EY['arcs']+MO['grin'],'listen':EY['arcs']+MO['smirk'],'sing':EY['arcs']+MO['O'],'cheer':EY['arcs']+MO['laugh']}.items()}
def lay(name,W,H):
  up=H>W;S.ORDER='mic_last'
  if name.startswith('iPad') or not up:   # A: he's the source, stripes run in behind his head
    R=.64                                   # mic size relative to logo size, the same on every screen
    total=W*(.9 if up else .82)
    LS=total/(442+88*R)
    if 338*R*LS>.8*H:LS=.8*H/(338*R)        # keep him inside short screens
    S.LS=LS;S.MS=R*LS;total=LS*(442+88*R);left=(W-total)/2
    S.MX=left+88*S.MS;S.MY=(H-338*S.MS)/2+88*S.MS
    S.LX=S.MX+70*S.LS
    S.LY=(S.MY+16*S.MS)-(128+36-104)*S.LS
  else:                         # B: one centred lockup, logo over mic
    S.ORDER='logo_last'
    # centre the whole logo (stripes included, units 0..424) over the mic
    S.LS=W*(.9 if up else .52)/424;lh=236*S.LS;S.MS=H*(.3 if up else .4)/338
    block=lh*.75+S.MS*338;top=(H-block)/2
    S.LY=top-20*S.LS;S.LX=(W-424*S.LS)/2+70*S.LS;S.MX=W/2;S.MY=top+lh*.75+88*S.MS
def page(name,W,H,t=3.93):
  lay(name,W,H);k=W/720 if W<H else H/1280*1.6
  c,g=S.scene(t,'c'),S.scene(t,'g')
  return f'''<!doctype html><html><head><meta charset="utf-8"><style>{Lm.fonts}
body{{margin:0;background:#000}}#tv{{position:relative;width:{W}px;height:{H}px;overflow:hidden;background:radial-gradient(ellipse at 50% 50%,#2E2D31 0%,#232226 55%,#151417 100%)}}
.S{{position:absolute;inset:0;width:{W}px;height:{H}px;overflow:visible}}
#g1{{filter:blur({8*k:.1f}px) saturate(2) hue-rotate(-20deg);mix-blend-mode:screen;opacity:.55}}#g2{{filter:blur({34*k:.1f}px) saturate(2.2) hue-rotate(-20deg) brightness(1.2);mix-blend-mode:screen;opacity:.75}}
#scan{{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.26) 0 {2*k:.1f}px,transparent {2*k:.1f}px {5*k:.1f}px);mix-blend-mode:multiply}}#vig{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.6) 100%)}}</style></head><body><div id="tv">
<svg class="S" viewBox="0 0 {W} {H}">{c}</svg><svg id="g1" class="S" viewBox="0 0 {W} {H}">{g.replace('glf','g1f')}</svg><svg id="g2" class="S" viewBox="0 0 {W} {H}">{g.replace('glf','g2f')}</svg><div id="scan"></div><div id="vig"></div></div></body></html>'''
DEV={'iPhone upright':(780,1688),'iPhone sideways':(1688,780),'iPad upright':(1640,2360),'iPad sideways':(2360,1640)}
if __name__=='__main__':
  async def main():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
      for n,(W,H) in DEV.items():
        open('lay.html','w').write(page(n,W,H))
        pg=await b.new_page(viewport={'width':W,'height':H});await pg.goto('file:///home/claude/test/st/lay.html');await pg.evaluate("document.fonts.ready")
        await pg.screenshot(path=f"f4_{n.replace(' ','_')}.png");await pg.close()
      await b.close()
  asyncio.run(main())
  from PIL import Image,ImageDraw,ImageFont
  fn=ImageFont.load_default(size=28);sc={'iPhone upright':.38,'iPhone sideways':.38,'iPad upright':.3,'iPad sideways':.3}
  ims={n:Image.open(f"f4_{n.replace(' ','_')}.png") for n in DEV};ims={n:i.resize((int(i.width*sc[n]),int(i.height*sc[n]))) for n,i in ims.items()}
  pad,lab=40,46;r1=(ims['iPhone upright'],ims['iPhone sideways']);r2=(ims['iPad upright'],ims['iPad sideways'])
  Wd=max(r1[0].width+r1[1].width,r2[0].width+r2[1].width)+pad*3;H1=max(i.height for i in r1)+lab;H2=max(i.height for i in r2)+lab
  sh=Image.new('RGB',(Wd,H1+H2+pad*3),'#E9DAB6');d=ImageDraw.Draw(sh)
  def put(im,x,y,n):d.text((x,y),n.upper()+('  ·  B' if n=='iPhone upright' else '  ·  A'),fill='#241A12',font=fn);sh.paste(im,(x,y+lab))
  put(r1[0],pad,pad,'iPhone upright');put(r1[1],pad*2+r1[0].width,pad,'iPhone sideways');put(r2[0],pad,pad*2+H1,'iPad upright');put(r2[1],pad*2+r2[0].width,pad*2+H1,'iPad sideways')
  sh.save('Startup final frame v2 - all devices.png')
