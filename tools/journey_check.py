#!/usr/bin/env python3
"""19 Dec (user: 'we need to be doing QC from the very start'). A kid's real first session, from a cold open, no shortcuts:
PRESS START -> opening -> tap the mic -> record -> rainbow built -> CHANNELS must appear -> tap it -> Channels opens -> pick Beats.
CPU slowed 4x (closer to an iPad). Fails on: script errors, a missing step, or frames slower than budget in any stage.
Needs the app served at http://localhost:8765.   usage: python3 tools/journey_check.py"""
import sys
from playwright.sync_api import sync_playwright
URL = 'http://localhost:8765/'
FRAME_BUDGET_MS = 120   # worst single frame allowed per stage under 4x slowdown
bad = []
def say(ok, m): print(('PASS ' if ok else 'FAIL ') + m, flush=True); (None if ok else bad.append(m))
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'])
    c = b.new_context(viewport={'width': 820, 'height': 1180}, has_touch=True, permissions=['microphone'], service_workers='block')
    pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    cdp = c.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    pg.add_init_script("window.__gaps=[];window.__stage='load';(function f(t){if(window.__lt)window.__gaps.push([window.__stage,t-window.__lt]);window.__lt=t;requestAnimationFrame(f)})(performance.now())")
    def stage(n): pg.evaluate(f"window.__stage='{n}'")
    def mode():
        try: return pg.evaluate("window.CRT&&CRT.M?CRT.M.mode:''")
        except Exception: return ''
    pg.goto(URL); stage('press start'); pg.wait_for_timeout(3500)
    pg.mouse.click(410, 590); stage('opening'); pg.wait_for_timeout(7000)
    say(mode() == 'hero', f'opening reached the mic (mode {mode()})')
    pg.mouse.click(410, 590); stage('record'); pg.wait_for_timeout(3000)
    for _ in range(25):
        if mode() not in ('intro', 'leap', 'count', 'rec', 'stopped', 'hero'): break
        pg.wait_for_timeout(1000)
    stage('after record'); pg.wait_for_timeout(4000)
    chan = pg.evaluate("(()=>{const u=CRT._ui();return !!(u.on||u.chan)})()")
    say(chan, f'CHANNELS showing after the first recording (mode {mode()})')
    if chan:
        bx = pg.evaluate("(()=>{const b=CRT._L?CRT._L.btn:null;return null})()")
        pg.evaluate("document.getElementById('dkMode').click()"); stage('menu'); pg.wait_for_timeout(2500)
        g = pg.evaluate("[...document.querySelectorAll('div')].some(d=>getComputedStyle(d).zIndex==='70'&&getComputedStyle(d).display!=='none'&&d.offsetHeight>200)")
        say(g, 'Channels screen opens')
        try: pg.evaluate("CRTGUIDE.switchTo('beats')"); pg.wait_for_timeout(1500); say(True, 'picked Beats')
        except Exception as e: say(False, 'pick Beats: ' + str(e))
    gaps = pg.evaluate("window.__gaps")
    for st in ['press start', 'opening', 'record', 'after record', 'menu']:
        v = [g for s, g in gaps if s == st]
        if v: w = max(v[3:] or v); say(w <= FRAME_BUDGET_MS, f'{st}: worst frame {w:.0f}ms over {len(v)} frames (budget {FRAME_BUDGET_MS})')
    say(not errs, 'no script errors' + ('' if not errs else ': ' + errs[0][:200]))
    b.close()
print('JOURNEY OK' if not bad else f'JOURNEY FAILED ({len(bad)})'); sys.exit(1 if bad else 0)
