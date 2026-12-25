"""Echo Pop drawing kit: true shapes first (eggs, beans, bowed strokes), then one clean pass onto the dot grid.
All sizes are dots on a head N dots wide. Origin is the middle of the head, y goes down."""
import math, numpy as np
from PIL import Image, ImageDraw
S=10                                   # each dot is measured on a 10 x 10 patch, then is simply on or off
INK=(246,211,161);HEART=(255,64,122)
PAL={'violet':((139,127,232),(44,30,96)),'blue':((93,169,233),(24,50,104)),'orange':((240,123,79),(104,34,52)),'green':((140,198,63),(26,76,58)),
 'purple':((165,107,214),(64,28,100)),'teal':((47,182,168),(12,58,82)),'yellow':((242,178,51),(112,56,30)),'pink':((232,103,154),(92,24,80))}
mix=lambda a,b,k:tuple(int(round(x+(y-x)*k)) for x,y in zip(a,b))
def shrink(m,corners):
  p=np.pad(m,1);g=lambda dy,dx:p[1+dy:p.shape[0]-1+dy,1+dx:p.shape[1]-1+dx];r=m.copy()
  for dy in(-1,0,1):
    for dx in(-1,0,1):
      if corners or not(dy and dx):r&=g(dy,dx)
  return r
def tidy(m):
  """no lone nub on the end of a round shape"""
  m=m.copy()
  for _ in range(2):
    for ax in(0,1):
      n=m.sum(1-ax);i=np.nonzero(n)[0]
      if len(i)<4:continue
      for a,b in((i[0],i[1]),(i[-1],i[-2])):
        if (n[a]<=2 and n[b]-n[a]>=2):
          if ax==0:m[a]=False
          else:m[:,a]=False
  return m
class Face:
  def __init__(s,color='blue',N=40,lean=0,st=0,pad=6,soft=4.6):
    s.N,s.pad=N,pad;s.u=N/40;pad=int(pad*s.u);s.W=N+2*pad;s.H=int(N*1.12)+2*pad;s.col,s.deep=PAL[color];s.fill=mix(s.deep,s.col,.18)
    s.px=np.zeros((s.H,s.W,3),np.uint8);s.px[:]=(18,18,18);s.a=math.radians(lean);s.cx=s.W/2;s.cy=s.H/2;s.tilt=s.a
    hw,hh=N/2*(1-.7*st),N/2*(1+st);pts=[]
    for i in range(240):
      t=i/240*2*math.pi;c,q=math.cos(t),math.sin(t);e=2/soft
      pts.append((hw*math.copysign(abs(c)**e,c),hh*math.copysign(abs(q)**e,q)))
    b=s.body_poly(pts)
    s.body=b;l=[b]
    for i in range(9):l.append(shrink(l[-1],i%2==0))
    for d in range(8):
      ring=l[d]&~l[d+1];line=mix(s.col,(255,236,200),.5)
      s.px[ring]=line if d<2 else mix(s.fill,s.col,[.24,.24,.16,.16,.08,.08][d-2])
    s.px[l[8]]=s.fill;s.inside=l[2]
  # --- measuring. A part is placed on the tilted face, then drawn upright, so no part is ever sheared by the dots
  def sat(s,x,y):o=s.at(x,y);return int(o[0]),int(o[1])+.5      # squarely on the dots: keeps small curves even on both sides
  def at(s,x,y):
    a=s.tilt;X=s.cx+(x*math.cos(a)-y*math.sin(a))*s.u;Y=s.cy+(x*math.sin(a)+y*math.cos(a))*s.u;return round(X*2)/2,round(Y*2)/2
  def _img(s):im=Image.new('L',(s.W*S,s.H*S));return im,ImageDraw.Draw(im)
  def _dots(s,im):a=np.asarray(im,np.float32)/255;return a.reshape(s.H,S,s.W,S).mean((1,3))>.5
  def body_poly(s,pts):
    im,d=s._img();c,q=math.cos(s.a),math.sin(s.a);d.polygon([((s.cx+x*c-y*q)*S,(s.cy+x*q+y*c)*S) for x,y in pts],fill=255);return s._dots(im)
  def poly(s,o,pts):X,Y=o;im,d=s._img();d.polygon([((X+x*s.u)*S,(Y+y*s.u)*S) for x,y in pts],fill=255);return s._dots(im)
  def egg(s,o,dx,dy,w,h,taper=.14,rot=0):
    r=math.radians(rot);P=[]
    for i in range(120):
      t=i/120*2*math.pi;u=w/2*math.cos(t)*(1+taper*math.sin(t));v=h/2*math.sin(t);P.append((dx+u*math.cos(r)-v*math.sin(r),dy+u*math.sin(r)+v*math.cos(r)))
    return tidy(s.poly(o,P))
  def stroke(s,o,pts,r0,r1=None,grow=0):
    """a round brush pulled along a curve through 3 points (start, pull, end); radius r0 at the ends, r1 in the middle"""
    r1=r0 if r1 is None else r1;(ax,ay),(bx,by),(cx,cy)=pts;X,Y=o;im,d=s._img()
    for i in range(161):
      t=i/160;x=(1-t)**2*ax+2*t*(1-t)*bx+t*t*cx;y=(1-t)**2*ay+2*t*(1-t)*by+t*t*cy
      if abs(ax+cx)<.01 and abs(bx)<.01:y=ay+(cy-ay)*t+(by-(ay+cy)/2)/2*(1-abs(2*t-1)**2.5)      # an even smile: rounder than a plain curve, never a V
      r=(r0+(r1-r0)*math.sin(math.pi*t)+grow)*S*s.u
      a,b=(X+x*s.u)*S,(Y+y*s.u)*S;d.ellipse((a-r,b-r,a+r,b+r),fill=255)
    return tidy(s._dots(im))
  def put(s,m,c):s.px[m&s.inside]=c
  # --- eyes
  def eye(s,x,y,w,h,taper=.14,rot=0,c=INK):s.put(s.egg(s.sat(x,y),0,0,w,h,taper,rot),c)
  def lidded(s,x,y,w,h,lid,slope=0,taper=.1,bow=.5):
    """an egg with a soft lid over it: lid = share hidden, slope = how much the outer end drops, bow = curve of the lid"""
    o=s.at(x,y);e=s.egg(o,0,0,w,h,taper);yy=-h/2+h*lid;k=slope*(1 if x>0 else -1);L=[(w*(i/10-1),yy+k*(i/10-1)-bow*(1-(i/10-1)**2*4)) for i in range(21)]
    s.put(e&s.poly(o,L+[(w,h),(-w,h)]),INK)
  def happy(s,x,y,w,h,t=.95,mid=1.3):s.put(s.stroke(s.sat(x,y),[(-w/2,h/2),(0,-h*1.5),(w/2,h/2)],t,mid),INK)
  def shut(s,x,y,w,h,t=.9,mid=1.2):s.put(s.stroke(s.sat(x,y),[(-w/2,-h/2),(0,h*1.5),(w/2,-h/2)],t,mid),INK)
  def squeeze(s,x,y,w,h,inward=True,t=1.1):
    k=(1 if x<0 else -1)*(1 if inward else -1);o=s.at(x,y)
    s.put(s.stroke(o,[(-k*w/2,-h/2),(k*w*.12,-h*.3),(k*w/2,0)],t)|s.stroke(o,[(-k*w/2,h/2),(k*w*.12,h*.3),(k*w/2,0)],t),INK)
  def heart(s,x,y,w):
    P=[]
    for i in range(120):
      t=i/120*2*math.pi;P.append((w*.5*math.sin(t)**3,-w*.52*(.8125*math.cos(t)-.3125*math.cos(2*t)-.125*math.cos(3*t)-.0625*math.cos(4*t))))
    s.put(s.poly(s.at(x,y),P),HEART)
  def star(s,x,y,w):
    P=[]
    for i in range(80):
      t=i/80*2*math.pi;c,q=math.cos(t),math.sin(t);P.append((w/2*math.copysign(abs(c)**2.6,c),w/2*math.copysign(abs(q)**2.6,q)))
    s.put(s.poly(s.at(x,y),P),(255,214,92))
  # --- mouths
  def smile(s,x,y,w,d,t=.9,mid=1.15,skew=0):
    o=s.sat(x,y)
    s.put(s.stroke(o,[(-w/2,skew),(0,d*2),(w/2,-skew)],t,mid),INK)
  def _mouth(s,inner,outer,tongue):
    s.put(outer,INK);s.put(inner,mix(s.deep,(8,4,24),.6))
    if tongue is not None:s.put(tongue&inner,mix(s.col,(255,255,255),.12))
  def bean(s,x,y,w,open,sag=1.2,r=1.5,tongue=True,rim=1.2,skew=0):
    """an open smile: a bean, fat in the middle, round ends, the top lip bowed down by sag"""
    rm=open/2;d=sag+rm-r;o=s.at(x,y);P=[(-w/2+r,skew),(0,d*2),(w/2-r,-skew)];bot=d+rm
    s._mouth(s.stroke(o,P,r,rm),s.stroke(o,P,r,rm,rim),s.egg(o,0,bot+open*.1,w*.56,open*1.15,0) if tongue else None)
  def oh(s,x,y,w,h,taper=.14,rot=0,tongue=True,rim=1.2):
    o=s.at(x,y);s._mouth(s.egg(o,0,0,w,h,taper,rot),s.egg(o,0,0,w+2*rim,h+2*rim,taper,rot),s.egg(o,0,h*.52,w*.7,h*.84,0) if tongue else None)
  def lick(s,x,y,w,l,skew=0):
    """a tongue poking out: grows out of the mouth, bows down, round end"""
    s.put(s.stroke(s.at(x,y),[(0,0),(skew*.3,l/2),(skew,l-w/2)],w/2*.94,w/2),mix(s.col,(255,255,255),.12))
  def cheeks(s,x,y,w=4.4,h=2.2):
    for k in(-1,1):s.put(s.egg(s.at(k*x,y),0,0,w,h,0),mix(s.fill,HEART,.7))
  def shades(s,x,y,w,h,gap=3,drop=(0,0)):
    """one rigid object: two lenses and a bridge on one level line"""
    X,Y=s.at(x,y);o=(X,Y);m=np.zeros_like(s.body)
    for k,dy in zip((-1,1),drop):
      P=[]
      for i in range(160):
        t=i/160*2*math.pi;c,q=math.cos(t),math.sin(t);e=.9 if q>0 else .3;P.append((k*(w/2+gap/2)+w/2*math.copysign(abs(c)**e,c),dy+h/2*math.copysign(abs(q)**e,q)))
      m|=s.poly(o,P)
    m|=s.poly(o,[(-gap,-h*.42),(gap,-h*.42),(gap,-h*.42+1.9),(-gap,-h*.42+1.9)]);s.put(m,INK)
  def blocks(s,x,y,rows,c=INK,z=1):
    """BAD drawings only: a part set dot by dot from rows of text"""
    X,Y=s.at(x,y);X,Y=int(X-len(rows[0])*z/2),int(Y-len(rows)*z/2);pal={'#':c,'o':mix(s.deep,(8,4,24),.6),'t':mix(s.col,(255,255,255),.12),'k':(20,19,23)}
    for j,r in enumerate(rows):
      for i,ch in enumerate(r):
        if ch in pal:
          for a in range(z):
            for b in range(z):s.px[Y+j*z+a,X+i*z+b]=pal[ch]
  def im(s,z=6):return Image.fromarray(s.px).resize((s.W*z,s.H*z),0)
