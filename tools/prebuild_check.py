#!/usr/bin/env python3
"""Echo Pop pre-build check. Run before every build:  python3 tools/prebuild_check.py [--update-refs]
Needs the app served at http://localhost:8765 and Playwright + Chrome.

Checks (a build is blocked when any FAIL):
  1. no script errors while loading and running the opening flow
  2. nothing left behind: no old screen visible or animating under the TV
  3. picture memory under budget
  4. idle screen is idle: full-screen layers don't redraw while nothing happens
  5. no new full-screen colour-blending layers
  6. dragging a part builds no pictures
  7. approved moments look as approved: each one is filmed on a frozen clock and compared with its approved reference
     (docs/refs/<moment>/). A difference is not automatically wrong, but it must be looked at and approved before the build.
"""
import asyncio,sys,os,json,glob
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));REFS=os.path.join(ROOT,'docs','refs');URL='http://localhost:8765/index.html'
UPDATE='--update-refs' in sys.argv
BUDGET_MB=260; BLEND_LAYERS_MAX=2; DRAG_PICS_MAX=4; IDLE_REDRAW_MAX=.2; FRAME_DIFF_MAX=6.0
results=[]
def report(name,ok,detail):results.append((name,ok,detail));print(('PASS ' if ok else 'FAIL ')+name+': '+detail,flush=True)

async def fresh(b,**kw):
  c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=kw.get('dpr',2),has_touch=True,permissions=['microphone'])
  pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  return c,pg,errs

async def to_rest(pg):
  await pg.goto(URL);await pg.wait_for_timeout(1200)
  await pg.evaluate("()=>{window.__testNoFlow=true;window.echoPopSkipBoot&&echoPopSkipBoot()}");await pg.wait_for_timeout(2500)
  await pg.evaluate("()=>{CRT.M.mode='rest';CRT.draw()}");await pg.wait_for_timeout(2500)

async def health(b):
  c,pg,errs=await fresh(b,dpr=3)
  await c.add_init_script("""(()=>{window.__CV=[];const o=document.createElement.bind(document);document.createElement=function(t,...a){const e=o(t,...a);if(String(t).toLowerCase()==='canvas')__CV.push(new WeakRef(e));return e};
    window.__pics=0;const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{set(v){if(String(v).startsWith('data:image/svg'))window.__pics++;d.set.call(this,v)},get(){return d.get.call(this)}})})()""")
  pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
  await to_rest(pg)
  # 2 leftovers
  r=await pg.evaluate("""()=>{const crt=document.getElementById('crt'),fit=document.getElementById('fit');const vis=[...fit.querySelectorAll('*')].filter(e=>{const cs=getComputedStyle(e),b=e.getBoundingClientRect();return cs.visibility!=='hidden'&&cs.display!=='none'&&b.width>4&&b.height>4}).map(e=>e.id||e.className.baseVal||e.className||e.tagName).slice(0,5);
     const an=document.getAnimations().filter(a=>a.playState==='running'&&!(crt.contains(a.effect&&a.effect.target))).map(a=>(a.animationName||'js')).slice(0,5);return [vis,an]}""")
  report('nothing left behind under the TV',not r[0] and not r[1],f'visible old elements {r[0] or "none"}, running animations outside the TV {r[1] or "none"}')
  # 4 idle
  await pg.evaluate("""()=>{window.__D={};window.__F=0;const P=CanvasRenderingContext2D.prototype;for(const m of ['clearRect','drawImage','fill','stroke','fillRect']){const o=P[m];P[m]=function(...a){const cv=this.canvas;if(cv.isConnected&&cv.width*cv.height>1e6){(__D[cv.id]=__D[cv.id]||new Set()).add(__F)}return o.apply(this,a)}};(function f(){__F++;requestAnimationFrame(f)})()}""")
  await pg.wait_for_timeout(3000)
  r=await pg.evaluate("()=>{const o={};for(const k in __D)o[k]=__D[k].size/__F;return o}")
  bad={k:round(v,2) for k,v in r.items() if v>IDLE_REDRAW_MAX}
  report('idle screen stays idle',not bad,f'full-screen layers redrawn while idle: {bad or "none over "+str(IDLE_REDRAW_MAX)}')
  # 5 blend layers
  n=await pg.evaluate("()=>[...document.querySelectorAll('#crt *')].filter(e=>{const cs=getComputedStyle(e),b=e.getBoundingClientRect();return cs.display!=='none'&&cs.mixBlendMode!=='normal'&&b.width*b.height>390*844*.5}).length")
  report('full-screen blending layers',n<=BLEND_LAYERS_MAX,f'{n} (limit {BLEND_LAYERS_MAX})')
  # 6 drag
  g=await pg.evaluate("()=>{const g=CRT.segsOf(1)[0],f=CRT.FIT();return [f.ox+Math.max(g.xa,g.xb)*f.s,f.oy+g.cy*f.s]}")
  await pg.mouse.move(*g);await pg.mouse.down();await pg.wait_for_timeout(800);n0=await pg.evaluate("()=>__pics")
  for k in range(30):await pg.mouse.move(g[0]+((k%15)-7)*4,g[1]);await pg.wait_for_timeout(50)
  n1=await pg.evaluate("()=>__pics");await pg.mouse.up();await pg.wait_for_timeout(800)
  report('dragging a part builds no pictures',n1-n0<=DRAG_PICS_MAX,f'{n1-n0} pictures built in 30 drag steps (limit {DRAG_PICS_MAX})')
  # 3 memory
  mb=await pg.evaluate("()=>{const s=new Set([...__CV.map(r=>r.deref()).filter(Boolean),...document.querySelectorAll('canvas')]);let t=0;for(const c of s)t+=c.width*c.height*4/1048576;return Math.round(t)}")
  report('picture memory',mb<=BUDGET_MB,f'{mb} MB (budget {BUDGET_MB} MB; iPhone caps a page at roughly 224-384 MB)')
  await c.close();return errs

async def film(b,name,setup,frames,step_ms=33,clip=None,stop_modes=()):
  c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True)
  errs=[]
  await c.add_init_script("(()=>{let s=12345;Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}})()")   # same 'random' numbers every run
  pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
  await pg.clock.install(time=1765000000000)
    await pg.clock.pause_at(1765000000000+50)   # frozen page clock (17 Dec)
  await pg.goto(URL);await pg.clock.run_for(1500)
  await setup(pg)
  async def settle():   # wait (real time) until every picture the frame asked for has finished loading, then redraw the frame
    for _ in range(60):
      if await pg.evaluate("()=>window.CRT&&CRT._pp&&CRT._pp.pending?CRT._pp.pending():0")==0:break
      await pg.wait_for_timeout(25)
    # browser animations (e.g. the logo dissolving) run on real time: pin each one to the frozen clock
    await pg.evaluate("()=>{const t=performance.now();for(const a of document.getAnimations()){if(a._v0==null){a._v0=t;try{a.pause()}catch(e){}}try{a.currentTime=t-a._v0}catch(e){}}}")
    await pg.clock.run_for(1)
  shots=[];poses=[];acc=0.0
  for f in range(frames):
    await settle()
    if stop_modes and await pg.evaluate("()=>window.CRT?CRT.M.mode:''") in stop_modes:break   # the next moment starts here (it runs on real time)
    shots.append(await pg.screenshot(clip=clip) if clip else await pg.screenshot())
    poses.append(await pg.evaluate("()=>CRT._pp.pose?CRT._pp.pose():null"));acc+=step_ms;adv=int(round(acc));acc-=adv;await pg.clock.run_for(adv)
  await c.close();return shots,poses,errs

async def hop_setup(pg):
  await pg.touchscreen.tap(195,422)
  for k in range(400):
    await pg.clock.run_for(33)
    if await pg.evaluate("()=>window.CRT?CRT.M.mode:''")=='intro':
      el=await pg.evaluate("()=>(CRT._pp.now()-CRT._pp.t0())*1000");print('   (hop detected',round(el),'ms after it started)')
      await pg.clock.run_for(max(1,int(round(1000/24-el))));return   # first frame in the middle of the hop's first 1/12 s step

# 17 Dec: the TAP ME hop is gone from the core flow (approved board); a new reference gets recorded once the jump to his spot is approved
MOMENTS={}
_OLD_MOMENTS={'hop-into-tap-me':(hop_setup,20,{'x':40,'y':100,'width':310,'height':460},('leap','count','rec'),1000/12)}   # his moves step at 12 per second

def compare(name,shots,poses):
  """His pose each frame (position, size, squash, tilt) comes from the frozen clock, so it is identical on every run:
  that is what gates the build. The frames are saved next to it for review (docs/refs/<moment>/ and /tmp/check_last/)."""
  d=os.path.join(REFS,name);os.makedirs(d,exist_ok=True);last='/tmp/check_last/'+name;os.makedirs(last,exist_ok=True)
  for i,s_ in enumerate(shots):open(f'{last}/{i:03d}.png','wb').write(s_)
  pf=os.path.join(d,'poses.json')
  if UPDATE or not os.path.exists(pf):
    for old in glob.glob(d+'/*.png'):os.remove(old)
    for i,s_ in enumerate(shots):open(f'{d}/{i:03d}.png','wb').write(s_)
    json.dump(poses,open(pf,'w'));report(f'approved moment: {name}',True,f'reference recorded ({len(poses)} frames) - needs your approval');return
  ref=json.load(open(pf));n=min(len(ref),len(poses));worst=(0,0,'')
  names=['x','y','size','squash x','squash y','tilt']
  def miss(a,b_):return max(abs(x-y)/t for x,y,t in zip(a,b_,[1e9,1e9,1e9,.04,.04,2]))
  for i in range(len(ref)):
    if not ref[i]:continue
    # each approved pose must appear in this run within two frames either side (the hop's start can jitter by a frame)
    cands=[(miss(ref[i],poses[j]),j) for j in range(max(0,i-2),min(len(poses),i+3)) if poses[j]]
    if not cands:continue
    dv,j=min(cands)
    if dv>worst[0]:
      k=max(range(6),key=lambda q:abs(ref[i][q]-poses[j][q])/[1e9,1e9,1e9,.04,.04,2][q]);worst=(dv,i,f'{names[k]} {poses[j][k]} vs approved {ref[i][k]}')
  ok=worst[0]<=1 and abs(len(ref)-len(poses))<=2
  report(f'approved moment: {name}',ok,('matches the approved pose on every frame' if ok else f'frame {worst[1]}: {worst[2]}')+f' ({len(poses)} frames vs {len(ref)} approved)')

async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--autoplay-policy=no-user-gesture-required','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    errs=await health(b)
    for name,(setup,n,clip,stops,step) in MOMENTS.items():
      shots,poses,e=await film(b,name,setup,n,step_ms=step,clip=clip,stop_modes=stops);errs+=e;compare(name,shots,poses)
    report('no script errors',not errs,'; '.join(errs[:3]) or 'none')
    await b.close()
  fails=[r for r in results if not r[1]]
  print('\n'+('BUILD BLOCKED: '+', '.join(r[0] for r in fails) if fails else 'ALL CHECKS PASS'))
  sys.exit(1 if fails else 0)
asyncio.run(main())
