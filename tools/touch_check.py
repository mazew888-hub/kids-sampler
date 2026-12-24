#!/usr/bin/env python3
"""24 Dec: kids play Record with many fingers at once. Checks that nothing on Record can vanish or freeze:
two fingers dragging, a palm landing mid-drag, the iPad cancelling a touch, a recording that can't be read or never starts,
a slow start, and drawings thrown away by the iPad. Every one of these except the cancelled touch failed on v66.
Needs the app at http://localhost:8765 and Playwright.   usage: python3 tools/touch_check.py [url]"""
import sys, time
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/'
bad = []
def say(ok, m, d=''): print(('PASS ' if ok else 'FAIL ') + m + (': ' + str(d) if d and not ok else ''), flush=True); (None if ok else bad.append(m))
MISSING = """()=>{const L=CRT.L(),F=CRT.FIT(),out=[],vis=[...document.querySelectorAll('#crtS img')].filter(e=>e.style.display!=='none'&&e.naturalWidth>0).map(e=>e.getBoundingClientRect());
 for(let i=0;i<Math.min(8,S.pads.length);i++){const x=F.ox+L.slots[i][0]*F.s,y=F.oy+L.slots[i][1]*F.s;if(!vis.some(r=>Math.abs((r.left+r.right)/2-x)<L.bud*.45*F.s&&Math.abs((r.top+r.bottom)/2-y)<L.bud*.5*F.s))out.push('buddy '+(i+1))}
 const on=(id,x,y)=>document.getElementById(id).getContext('2d').getImageData(Math.round((F.ox+x*F.s)*F.dpr)-3,Math.round((F.oy+y*F.s)*F.dpr)-3,7,7).data.some((v,k)=>k%4===3&&v>8),p=L.pts[L.pts.length>>1];
 if(!on('crtMICC',L.mic.x,L.mic.y+95*L.mic.s))out.push('mic');if(!on('crtBASE',p[0],p[1]))out.push('rainbow');if(!on('crtBASE',L.tile.x,L.tile.y))out.push('heart');return out}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'])
    def page(recorded=True, before=None):
        c = b.new_context(viewport={'width': 820, 'height': 1180}, device_scale_factor=2, has_touch=True, permissions=['microphone'], service_workers='block')
        pg = c.new_page()
        if recorded:   # start as if a recording was already made
            def crt(r):
                x = r.fetch(); r.fulfill(response=x, body=x.text().replace('let GOTTAKE=false', 'let GOTTAKE=true').replace('let FRESHOPEN=true', 'let FRESHOPEN=false'))
            pg.route('**/crt.js', crt)
        if before: before(pg)
        pg.goto(URL); pg.wait_for_timeout(1200)
        pg.evaluate("()=>{window.__testNoFlow=true;echoPopSkipBoot()}"); pg.wait_for_timeout(1800)
        pg.evaluate("()=>{CRT.M.mode='rest';CRT.draw()}"); pg.wait_for_timeout(1500)
        return pg, c.new_cdp_session(pg)
    def touches(cd):
        t = {}
        def send(kind): cd.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': v[0], 'y': v[1], 'id': k} for k, v in t.items()]})
        def down(i, x, y): t[i] = (x, y); send('touchStart')
        def move(i, x, y): t[i] = (x, y); send('touchMove')
        def up(i): t.pop(i, None); send('touchEnd')
        def cancel(): t.clear(); send('touchCancel')
        return down, move, up, cancel
    pg, cd = page(); down, move, up, cancel = touches(cd)
    slot = lambda i: pg.evaluate("i=>{const L=CRT.L(),F=CRT.FIT();return [F.ox+L.slots[i][0]*F.s,F.oy+L.slots[i][1]*F.s]}", i)
    def drag(i, f):
        x, y = slot(i); down(f, x, y)
        for k in range(1, 7): move(f, x + 4 * k, y - 18 * k); pg.wait_for_timeout(25)
    say(not pg.evaluate(MISSING), 'everything on screen to begin with', pg.evaluate(MISSING))
    drag(0, 0); drag(1, 1); up(1); up(0); pg.wait_for_timeout(4000); say(not pg.evaluate(MISSING), 'two fingers drag two buddies', pg.evaluate(MISSING))
    drag(2, 0); down(1, 400, 1150); up(1); up(0); pg.wait_for_timeout(4000); say(not pg.evaluate(MISSING), 'a palm lands while a buddy is dragged', pg.evaluate(MISSING))
    drag(3, 0); cancel(); pg.wait_for_timeout(4000); say(not pg.evaluate(MISSING), 'the iPad cancels the touch', pg.evaluate(MISSING))
    pg.evaluate("()=>{const P=CRT._pp;for(const c of [...document.querySelectorAll('#crt canvas'),...Object.values(P.SPR).map(s=>s.cv),...Object.values(P.RBG).map(s=>s.cv)])if(c.width)c.getContext('2d').reset();document.dispatchEvent(new Event('visibilitychange'))}")
    pg.wait_for_timeout(4000); say(not pg.evaluate(MISSING), 'drawings thrown away by the iPad come back', pg.evaluate(MISSING)); pg.context.close()
    for name, js in [("a recording that can't be read", "()=>{BaseAudioContext.prototype.decodeAudioData=function(b,ok,no){no(new Error('test'))}}"), ('a recorder that never starts', "()=>{window.MediaRecorder=function(){throw new Error('test')}}")]:
        pg, cd = page(); pg.evaluate(js); pg.evaluate("()=>CRT.startFlow()"); t = time.time()
        while time.time() - t < 9:
            if pg.evaluate("()=>CRT.M.mode") == 'rec': pg.wait_for_timeout(1200); pg.touchscreen.tap(500, 900); break
            pg.wait_for_timeout(100)
        pg.wait_for_timeout(3500); m = pg.evaluate("()=>CRT.M.mode"); x = pg.evaluate(MISSING)
        say(m == 'rest' and not x, name + ' returns to a screen that works', (m, x)); pg.context.close()
    # 24 Dec: pictures thrown away as a second recording starts left a black screen with only the mic for ~20 seconds; same after coming back from a channel
    WIPE = "()=>{const P=CRT._pp;for(const c of [...document.querySelectorAll('#crt canvas'),...Object.values(P.SPR).map(s=>s.cv),...Object.values(P.RBG).map(s=>s.cv)])if(c.width>1)c.getContext('2d').reset()}"
    LIT = "()=>{const L=CRT.L(),F=CRT.FIT(),p=L.pts[60],g=document.getElementById('crtBASE').getContext('2d').getImageData(Math.round((F.ox+p[0]*F.s)*F.dpr),Math.round((F.oy+p[1]*F.s)*F.dpr),3,3).data;return g.some((v,i)=>i%4===3&&v>8)}"
    pg, cd = page(); pg.evaluate("()=>CRT.startFlow()"); t = time.time()
    while pg.evaluate("()=>CRT.M.mode") != 'count' and time.time() - t < 9: pg.wait_for_timeout(50)
    pg.wait_for_timeout(300); pg.evaluate(WIPE); pg.wait_for_timeout(5000)
    say(pg.evaluate("()=>CRT.M.mode") == 'rec' and pg.evaluate(LIT), 'pictures thrown away while recording starts: the rainbow comes back during the recording'); pg.context.close()
    pg, cd = page(); pg.evaluate("()=>show('beats')"); pg.wait_for_timeout(2500); pg.evaluate(WIPE); pg.evaluate("()=>show('record')"); pg.wait_for_timeout(4000)
    say(not pg.evaluate(MISSING), 'pictures thrown away while in a channel: Record is whole again when you come back', pg.evaluate(MISSING)); pg.context.close()
    def slow(pg): pg.route('**/crt-lib.js', lambda r: (time.sleep(.8), r.continue_()))
    pg, cd = page(before=slow); pg.touchscreen.tap(400, 900); pg.wait_for_timeout(900)
    say(pg.evaluate("()=>bufs.length") > 0, 'buddies have their sounds after a slow start'); b.close()
print('TOUCH CHECK OK' if not bad else f'TOUCH CHECK FAILED ({len(bad)})'); sys.exit(1 if bad else 0)
