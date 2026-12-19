"""Screenshot an app page the way a kid reaches it: PRESS START -> record -> Channels -> pick page.
usage: page_shot.py <page id> <out.png> [w h]"""
import sys
from playwright.sync_api import sync_playwright
pid, out = sys.argv[1], sys.argv[2]
W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (810, 1048)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'])
    c = b.new_context(viewport={'width': W, 'height': H}, has_touch=True, permissions=['microphone'], service_workers='block', device_scale_factor=2)
    pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    mode = lambda: pg.evaluate("window.CRT&&CRT.M?CRT.M.mode:''")
    pg.goto('http://localhost:8765/'); pg.wait_for_timeout(3000)
    pg.mouse.click(W/2, H*.56); pg.wait_for_timeout(6000)
    pg.mouse.click(W/2, H*.56); pg.wait_for_timeout(3000)
    for _ in range(25):
        if mode() not in ('intro', 'leap', 'count', 'rec', 'stopped', 'hero'): break
        pg.wait_for_timeout(1000)
    pg.wait_for_timeout(2500)
    if pid == 'beats':
        pg.evaluate("()=>{S.pads.forEach((p,r)=>{p.beats=[[1,0,0,0,1,0,0,0],[0,0,1,0,0,0,1,0],[0,0,0,0,0,0,0,1],[0,1,0,1,0,1,0,1]][r%4].slice()});paint()}")
    pg.evaluate("document.getElementById('dkMode').click()"); pg.wait_for_timeout(1500)
    pg.evaluate(f"CRTGUIDE.switchTo('{pid}')"); pg.wait_for_timeout(2500)
    for f in pg.frames:
        f.on if False else None
    pg.screenshot(path=out)
    fr = [f for f in pg.frames if f != pg.main_frame]
    print('cur', pg.evaluate("cur"), 'pads', pg.evaluate("S.pads.length"), 'np', pg.evaluate("document.getElementById('np').src"), 'errors', errs[:3])
    b.close()
