import sys,json,asyncio,os
sys.path.insert(0,'/home/claude/test/st')
import final5 as F;S=F.S
W,H=1180,820;name='iPad sideways'
F.lay(name,W,H);S.LAYOUT='A'
k=H/1280*1.6;FPS=30;N=int(4.1*FPS)
frames=[[S.scene(n/FPS,'c'),S.scene(n/FPS,'g')] for n in range(N)]
html=f'''<!doctype html><html><head><meta charset="utf-8"><style>{F.Lm.fonts}
body{{margin:0;background:#000}}#tv{{position:relative;width:{W}px;height:{H}px;overflow:hidden;background:radial-gradient(ellipse at 50% 50%,#2E2D31 0%,#232226 55%,#151417 100%)}}
.S{{position:absolute;inset:0;width:{W}px;height:{H}px;overflow:visible}}
#g1{{filter:blur({8*k:.1f}px) saturate(2) hue-rotate(-20deg);mix-blend-mode:screen;opacity:.55}}#g2{{filter:blur({34*k:.1f}px) saturate(2.2) hue-rotate(-20deg) brightness(1.2);mix-blend-mode:screen;opacity:.75}}
#maskp{{position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,60,60,.10) 0 1px,rgba(60,255,90,.10) 1px 2px,rgba(60,120,255,.10) 2px 3px);mix-blend-mode:screen}}
#scan{{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.26) 0 {2*k:.1f}px,transparent {2*k:.1f}px {5*k:.1f}px);mix-blend-mode:multiply}}
#roll{{position:absolute;left:0;right:0;height:{180*k:.0f}px;background:linear-gradient(180deg,transparent,rgba(255,255,255,.05),transparent)}}
#vig{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.6) 100%)}}
#grain{{position:absolute;inset:0;mix-blend-mode:overlay;opacity:.35}}</style></head><body><div id="tv">
<svg id="crisp" class="S" viewBox="0 0 {W} {H}"></svg><svg id="g1" class="S" viewBox="0 0 {W} {H}"></svg><svg id="g2" class="S" viewBox="0 0 {W} {H}"></svg>
<div id="maskp"></div><div id="roll"></div><div id="scan"></div><svg id="grain" width="{W}" height="{H}"><filter id="nz"><feTurbulence id="tb" type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="1"/><feColorMatrix type="saturate" values="0"/></filter><rect width="{W}" height="{H}" filter="url(#nz)"/></svg><div id="vig"></div></div>
<script>const F={json.dumps(frames)};function fix(s,p){{return s.replace(/glf/g,p+'f').replace(/ghd/g,p+'hd').replace(/ghcl/g,p+'hcl').replace(/gsc/g,p+'sc').replace(/ghg/g,p+'hg')}}
function setT(t,n){{const f=F[n];document.getElementById('crisp').innerHTML=f[0];document.getElementById('g1').innerHTML=fix(f[1],'g1');document.getElementById('g2').innerHTML=fix(f[1],'g2');
document.getElementById('roll').style.top=((t*{260*k:.0f})%{H+180*k:.0f}-{180*k:.0f})+'px';document.getElementById('tb').setAttribute('seed',(n%8)+1)}}</script></body></html>'''
open('clip5.html','w').write(html)
async def main():
  from playwright.async_api import async_playwright
  os.makedirs('f5',exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    pg=await b.new_page(viewport={'width':W,'height':H})
    await pg.goto('file:///home/claude/test/st/clip5.html');await pg.evaluate("document.fonts.ready")
    for n in range(N):
      await pg.evaluate(f"setT({n/FPS},{n})");await pg.screenshot(path=f'f5/{n:04d}.jpg',type='jpeg',quality=88)
    await b.close()
asyncio.run(main())
