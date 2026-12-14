# Echo Pop signature loop: warm toy synth, 120 bpm. Writes loop.wav and events.json (the cue sheet the picture follows).
import numpy as np,json,wave
SR=44100;DUR=4.1;N=int(SR*DUR);out=np.zeros((N,2))
def mtof(m):return 440*2**((m-69)/12)
def env(n,a,d,sus=0,rel=None):
  t=np.arange(n)/SR;e=np.minimum(1,t/max(a,1e-4))*np.exp(-t/d);return e
def place(sig,t,pan=0,g=1):
  i=int(t*SR);j=min(N,i+len(sig));s=sig[:j-i]*g
  out[i:j,0]+=s*np.sqrt(.5*(1-pan));out[i:j,1]+=s*np.sqrt(.5*(1+pan))
def lp(x,fc):
  a=np.exp(-2*np.pi*np.broadcast_to(np.asarray(fc,float),x.shape)/SR);y=np.zeros_like(x);z=0.0
  for k in range(len(x)):z=(1-a[k])*x[k]+a[k]*z;y[k]=z
  return y
def kick():
  n=int(.32*SR);t=np.arange(n)/SR;f=48+70*np.exp(-t/.035);ph=2*np.pi*np.cumsum(f)/SR
  s=np.sin(ph)*np.exp(-t/.11);s[:200]+=np.random.RandomState(1).randn(200)*.08*np.linspace(1,0,200);return np.tanh(s*1.6)*.8
def tick():
  n=int(.06*SR);r=np.random.RandomState(2).randn(n);h=r-lp(r,5000);return h*np.exp(-np.arange(n)/SR/.012)*.25
def bass(m,length=.42):
  n=int(length*SR);t=np.arange(n)/SR;f=mtof(m)
  tri=2*np.abs(2*((t*f)%1)-1)-1;sq=np.sign(np.sin(2*np.pi*f*t))*.35
  s=lp(tri+sq,420+900*np.exp(-t/.06))*env(n,.006,.22);return np.tanh(s*1.3)*.75
def toy(m,length=.34,bright=1.0):
  # toy keyboard: two slightly detuned soft squares, lowpassed, gentle vibrato, plucky envelope
  n=int(length*SR);t=np.arange(n)/SR;f=mtof(m)*(1+.004*np.sin(2*np.pi*5.5*t)*np.minimum(1,t/.12))
  ph=2*np.pi*np.cumsum(f)/SR;a=np.tanh(3*np.sin(ph));b=np.tanh(3*np.sin(ph*1.003+.4))
  s=lp((a+b)*.5,1400*bright+1800*np.exp(-t/.05))*env(n,.004,.20);return s*.42
def bell(m,length=.5):
  # the answer: same notes, a glassier FM voice, like the phrase coming back to you
  n=int(length*SR);t=np.arange(n)/SR;f=mtof(m);mod=np.sin(2*np.pi*f*2*t)*2.2*np.exp(-t/.09)
  return np.sin(2*np.pi*f*t+mod)*env(n,.003,.26)*.36
def pop():
  n=int(.16*SR);t=np.arange(n)/SR;f=260+1100*(1-np.exp(-t/.02));s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.035);return s*.55
def chord(ms,length=1.5):
  return sum(toy(m,length,bright=.8)*.6+bell(m+12,length)*.25 for m in ms)
ev={'kick':[],'bass':[],'mel':[],'answer':[],'pop':[]}
B=.5
DUR_END=4.1
far=np.zeros((N,2))   # the answer's own bus: softer and further away
def place_far(sig,t,pan=0,g=1):
  i=int(t*SR);j=min(N,i+len(sig));s=sig[:j-i]*g
  far[i:j,0]+=s*np.sqrt(.5*(1-pan));far[i:j,1]+=s*np.sqrt(.5*(1+pan))
# 2: kick pulled back
for i in range(7):
  t=i*B;place(kick(),t,0,.5 if i<6 else .75);ev['kick'].append(t)
# 2: bass enters clearly
BASS=[(1,36),(2,36),(3,31),(4,29),(5,31),(6,36)]
for i,m in BASS:place(bass(m,.45 if i<6 else .8),i*B,-.1,1.35);ev['bass'].append(i*B)
PHRASE=[(0,67),(.25,72),(.5,76),(.75,74)]
# the call: lead toy synth, up front
for dt,m in PHRASE:place(toy(m,.3 if dt<.75 else .45),1.0+dt,.15,1.5);ev['mel'].append(1.0+dt)
# 1 + 3: the answer straight after, same toy synth, softer and further away
for dt,m in PHRASE:place_far(toy(m,.3 if dt<.75 else .45,bright=.55),2.0+dt+.02,-.2,.3);ev['answer'].append(2.0+dt)
place(pop(),3.0,0,1);place(chord([60,64,67,72],.9),3.0,0,.85);ev['pop'].append(3.0)
# distance: darker, wetter, a touch of slap echo
for c in (0,1):
  far[:,c]=lp(far[:,c],2300)
  d=int(.11*SR);far[d:,c]+=far[:-d,c]*.3
irf=np.random.RandomState(9).randn(int(.6*SR))*np.exp(-np.arange(int(.6*SR))/SR/.18)*.08
for c in (0,1):out[:,c]+=far[:,c]*.4+np.convolve(far[:,c],irf)[:N]*.38
# warm it up: soft tape saturation, a small room, gentle top roll-off
ir=np.random.RandomState(7).randn(int(.35*SR))*np.exp(-np.arange(int(.35*SR))/SR/.09)*.05
for c in (0,1):out[:,c]=out[:,c]+np.convolve(out[:,c],ir)[:N]*.6
out=np.tanh(out*1.25)*.85
for c in (0,1):out[:,c]=lp(out[:,c],7500)
out/=np.max(np.abs(out))*1.12
fade=int(.3*SR);out[-fade:]*=np.linspace(1,0,fade)[:,None]
with wave.open('loop2.wav','w') as w:
  w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype('<i2').tobytes())
json.dump(ev,open('events2.json','w'))
print('peak ok',json.dumps(ev))
