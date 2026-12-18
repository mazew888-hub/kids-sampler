"""Film the app as a true-speed clip, and refuse to make the clip unless it really is true speed.

17 Dec: clips came out 2-6x fast-forward because the page clock kept running in real time while
each frame was being saved. Here the page clock is FROZEN between frames and only moved by us,
and every frame's page time is logged. Before encoding, the gap between every pair of frames is
checked: if any gap is off from 1000/fps by more than 1 ms, no clip is made.

usage: python3 tools/film_clip.py OUT.mp4 [--seconds 16] [--tap-at 2.4] [--fps 30] [--url http://localhost:8765/index.html]
"""
import argparse, asyncio, os, shutil, subprocess, sys, tempfile
from playwright.async_api import async_playwright

ap = argparse.ArgumentParser()
ap.add_argument('out'); ap.add_argument('--seconds', type=float, default=16)
ap.add_argument('--tap-at', type=float, default=2.4); ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--url', default='http://localhost:8765/index.html'); ap.add_argument('--size', default='390x844'); ap.add_argument('--taps', default='')
A = ap.parse_args()
W_, H_ = map(int, A.size.split('x'))
TAPS = [[float(a), float(b), float(c), False] for a, b, c in (q.split(':') for q in A.taps.split(',') if q)]

PIN = """()=>{const t=performance.now();for(const a of document.getAnimations()){const tg=a.effect&&a.effect.target;
  if(!tg||!(tg.closest&&tg.closest('#boot')))continue;if(a._v0==null){a._v0=t;try{a.pause()}catch(e){}}try{a.currentTime=t-a._v0}catch(e){}}}"""

async def main(tmp):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required',
            '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
        c = await b.new_context(viewport={'width': W_, 'height': H_}, device_scale_factor=1, has_touch=True,
                                permissions=['microphone'], service_workers='block')
        await c.add_init_script("(()=>{let s=12345;Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}})()")
        pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.clock.install(time=1765000000000)
        await pg.clock.pause_at(1765000000000 + 50)          # the page clock only moves when we move it
        await pg.goto(A.url)
        base = await pg.evaluate("()=>performance.now()"); times = []; tapped = False
        n = 0
        while n / A.fps <= A.seconds:
            if not tapped and n / A.fps >= A.tap_at:
                await pg.touchscreen.tap(W_ // 2, H_ // 2); tapped = True
            for tp in TAPS:
                if not tp[3] and n / A.fps >= tp[0]:
                    await pg.touchscreen.tap(int(tp[1] * W_), int(tp[2] * H_)); tp[3] = True
            target = base + n * 1000 / A.fps
            while True:
                now = await pg.evaluate("()=>performance.now()")
                if now >= target - 0.5: break
                await pg.clock.run_for(max(1, min(33, int(round(target - now)))))
            await pg.evaluate(PIN)
            for _ in range(40):
                if await pg.evaluate("()=>!(window.CRT&&CRT._pp&&CRT._pp.pending&&CRT._pp.pending())"): break
                await pg.wait_for_timeout(25)
            times.append(await pg.evaluate("()=>performance.now()"))
            await pg.screenshot(path=os.path.join(tmp, f'f{n:05d}.png')); n += 1
        await b.close()
        return times, errs

tmp = tempfile.mkdtemp()
times, errs = asyncio.run(main(tmp))
want = 1000 / A.fps
gaps = [times[i + 1] - times[i] for i in range(len(times) - 1)]
bad = [(i, round(g, 1)) for i, g in enumerate(gaps) if abs(g - want) > 1.0]
print(f'frames {len(times)}  gap min {min(gaps):.1f} ms  max {max(gaps):.1f} ms  (want {want:.1f})  script errors {len(errs)}')
if bad:
    print('NOT TRUE SPEED - no clip made. First bad gaps:', bad[:8]); shutil.rmtree(tmp); sys.exit(1)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(A.fps), '-i', os.path.join(tmp, 'f%05d.png'),
                '-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-movflags', '+faststart', A.out], check=True)
shutil.rmtree(tmp)
print('TRUE SPEED OK ->', A.out)
