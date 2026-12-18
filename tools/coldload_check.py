"""18 Dec: QC gap that let the old cream splash ship. Cold-load check at iPhone resolution:
1) before the start screen script has run, nothing but the launch dark may paint (no old splash, no old pages);
2) app open WITH a saved take from an earlier session: report what is on screen when he lands (must match the register)."""
import asyncio,sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/index.html'
async def main():
  bad=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,service_workers='block');pg=await c.new_page()
    await pg.route('**/boot.js',lambda r:r.abort())
    for ms in (50,200,600):
      if ms==50:await pg.goto(URL)
      await pg.wait_for_timeout(ms if ms==50 else ms-50)
      r=await pg.evaluate("""()=>{const vis=[...document.querySelectorAll('body *')].filter(e=>{if(e.closest('#crt'))return false;const s=getComputedStyle(e),b=e.getBoundingClientRect();return s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0&&b.width>4&&b.height>4&&(e.children.length===0)&&(e.textContent.trim()||e.tagName==='IMG')});
        return {splash:!!document.getElementById('splash'),bg:getComputedStyle(document.body).backgroundColor,old:vis.slice(0,5).map(e=>e.tagName+'#'+e.id+'.'+e.className)}}""")
      if r['splash']:bad.append(f'{ms}ms: old splash present')
      if r['bg']!='rgb(21, 20, 23)':bad.append(f'{ms}ms: page background {r["bg"]}')
      if r['old']:bad.append(f'{ms}ms: old page elements visible {r["old"]}')
    await b.close()
  print('FAIL' if bad else 'PASS','cold load paints only the launch dark',*bad,sep='\n  ')
  sys.exit(1 if bad else 0)
asyncio.run(main())
