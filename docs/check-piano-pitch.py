import asyncio,subprocess,time,json,sys
import numpy as np
from playwright.async_api import async_playwright
root=sys.argv[1];vp=sys.argv[2];tag=sys.argv[3];only=sys.argv[4].split(',') if len(sys.argv)>4 and sys.argv[4] else None
W,H=map(int,vp.split('x'))
srv=subprocess.Popen(['python3','-m','http.server','8885','-d',root],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
JS=r"""async ([id])=>{const an=window.__an||(window.__an=(()=>{const x=ctx.createAnalyser();x.fftSize=16384;x.smoothingTimeConstant=0;master.connect(x);return x})());
 const keys=[...document.querySelectorAll('#keys [data-m]')].map(k=>+k.dataset.m).sort((a,b)=>a-b);const it=INST.find(x=>x.id===id);const sr=ctx.sampleRate,N=an.frequencyBinCount,f=new Float32Array(N);
 const fmin=60,bins=8*12*7;const out=[];
 for(const m of keys){pianoOn('pc',m,0,it);await new Promise(r=>setTimeout(r,90));const acc=new Float32Array(bins);
  for(let k=0;k<4;k++){await new Promise(r=>setTimeout(r,55));an.getFloatFrequencyData(f);for(let b=0;b<bins;b++){const fr=fmin*Math.pow(2,b/96),i=fr/(sr/2)*N;const i0=Math.floor(i);if(i0+1>=N)break;const db=f[i0]+(f[i0+1]-f[i0])*(i-i0);acc[b]+=Math.pow(10,db/20)}}
  pianoOff('pc',true);await new Promise(r=>setTimeout(r,80));out.push([m,Array.from(acc)])}
 return out}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pg=await (await b.new_context(viewport={'width':W,'height':H})).new_page()
    await pg.goto('http://localhost:8885/index.html');await pg.wait_for_timeout(1500);await pg.mouse.click(W//2,H//2);await pg.evaluate("show('piano')");await pg.wait_for_timeout(800)
    ids=only or await pg.evaluate("INST.map(x=>x.id)");res={}
    await pg.evaluate("Promise.all(Object.entries(SOUNDMAP).flatMap(([id,l])=>l.map(n=>loadNote(id,n))))");await pg.wait_for_timeout(500)
    for id in ids:
      await pg.evaluate(f"S.pianoInst='{id}'");res[id]=await pg.evaluate(JS,[id])
    await b.close()
  return res
res=asyncio.run(main());srv.kill()
summary={}
for id,rows in res.items():
  sp=[np.log1p(np.array(r[1])*200) for r in rows];keys=[r[0] for r in rows];bad=[]
  for i in range(len(sp)-1):
    a,b=sp[i],sp[i+1];best,bs=-1e9,0
    for s in range(-14*8,14*8+1):
      if s>=0: c=np.dot(a[:len(a)-s],b[s:])/ (np.linalg.norm(a[:len(a)-s])*np.linalg.norm(b[s:])+1e-9)
      else: c=np.dot(a[-s:],b[:len(b)+s])/(np.linalg.norm(a[-s:])*np.linalg.norm(b[:len(b)+s])+1e-9)
      if c>best: best,bs=c,s
    st=bs/8;exp=keys[i+1]-keys[i]
    if abs(st-exp)>.4: bad.append(f"{keys[i]}->{keys[i+1]}: {st:+.1f} (want {exp:+d})")
  summary[id]=bad
  print(f"{tag} {id:13s} {'OK' if not bad else 'WRONG '+'; '.join(bad)}")
json.dump(summary,open(f'pitchrel_{tag}.json','w'))
