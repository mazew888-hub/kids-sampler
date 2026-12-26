"""A buddy's face from the measurements only. One set of true shapes, drawn smooth (the pencil drawing) or on the dots.
Every size is a share of the box width W. Origin = middle of the box, y down."""
import math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
INK=(246,211,161);BLUE=(93,169,233);DEEP=(24,50,104)
mix=lambda a,b,k:tuple(int(round(x+(y-x)*k)) for x,y in zip(a,b))
FILL=mix(DEEP,BLUE,.18);LINE=mix(BLUE,(255,236,200),.5)
Q=1200                                        # true shapes are drawn on a box 1200 wide
class Shape:                                  # a black and white drawing with circle, line and cut
    def __init__(s,size):s.im=Image.new('L',(size,size));s.d=ImageDraw.Draw(s.im);s.c=size/2
    def xy(s,x,y):return s.c+x*Q,s.c+y*Q
    def oval(s,x,y,w,h,v=255):a,b=s.xy(x,y);s.d.ellipse((a-w*Q/2,b-h*Q/2,a+w*Q/2,b+h*Q/2),fill=v)
    def poly(s,p,v=255):s.d.polygon([s.xy(*q) for q in p],fill=v)
    def line(s,p,t):                          # round ends always
        for (a,b),(c,e) in zip(p,p[1:]):
            n=max(2,int(math.dist((a,b),(c,e))*Q/3))
            for i in range(n+1):s.oval(a+(c-a)*i/n,b+(e-b)*i/n,t,t)
    def soft(s,r):                            # rounds every corner by about r
        b=np.asarray(s.im.filter(ImageFilter.GaussianBlur(r*Q)));return b>127
S0=520
def eye(kind,side=1):
    s=Shape(S0);D=.13
    if kind=='round':s.oval(0,0,D,D);return s.soft(.001)
    if kind=='wow':s.oval(0,0,.178,.204);return s.soft(.001)
    if kind=='cheer':s.oval(0,.018,.136,.136);s.oval(0,.118,.176,.176,0);return s.soft(.010)
    if kind=='sad':s.oval(0,.018,.134,.134);s.poly([(-.2,.049),(.2,.049),(.2,.3),(-.2,.3)],0);return s.soft(.013)
    if kind=='cross':s.oval(0,-.004,.134,.134);k=-side*.2;s.poly([(-.2,-.049+.2*k),(.2,-.049-.2*k),(.2,-.3),(-.2,-.3)],0);return s.soft(.014)
    if kind=='squeeze':
        t=.037;x=.047;y=.0385;s.line([(-side*x,-y),(side*x,0),(-side*x,y)],t);return s.soft(.002)
def curve(p,n=40):
    (ax,ay),(bx,by),(cx,cy)=p;return [((1-t)**2*ax+2*t*(1-t)*bx+t*t*cx,(1-t)**2*ay+2*t*(1-t)*by+t*t*cy) for t in [i/n for i in range(n+1)]]
def spline(P,closed=False,n=14):               # one smooth line through the points
    L=len(P);g=(lambda i:P[i%L]) if closed else (lambda i:P[max(0,min(L-1,i))]);o=[]
    for i in range(L if closed else L-1):
        p=[g(i+k) for k in(-1,0,1,2)]
        for j in range(n):
            t=j/n;o.append(tuple(.5*(2*p[1][q]+(p[2][q]-p[0][q])*t+(2*p[0][q]-5*p[1][q]+4*p[2][q]-p[3][q])*t*t+(3*p[1][q]-p[0][q]-3*p[2][q]+p[3][q])*t**3) for q in(0,1)))
    return o if closed else o+[P[-1]]
T=.029                                        # mouth line. The references are about half this
def mouth(kind,T=T):
    s=Shape(S0);sc=lambda P,k:[(x*k,y*k) for x,y in P]
    if kind=='smile':s.line(spline([(-.104,-.006),(-.078,.024),(-.040,.041),(.004,.043),(.046,.029),(.080,-.002),(.103,-.042)]),T);return s.soft(.001)
    if kind=='frown':s.line(spline([(-.077,.024),(-.055,.001),(-.027,-.014),(.002,-.018),(.031,-.014),(.058,.000),(.078,.021)]),T*.95);return s.soft(.001)
    if kind=='wave':s.line(spline([(-.064,.011),(-.051,-.005),(-.030,-.009),(-.012,.001),(.002,.003),(.016,-.007),(.034,-.009),(.051,-.001),(.064,.013)]),T*.8);return s.soft(.001)
    if kind=='egg':s.poly([(.0925*math.cos(t/60*math.pi)*(1+.10*math.sin(t/60*math.pi)),.125*math.sin(t/60*math.pi)) for t in range(120)]);return s.soft(.001)
    if kind=='shield':s.poly(bowl(.322,.186,.026,.010));return s.soft(.009)
    if kind=='grin':s.poly(bowl(.296,.160,.030,.006));return s.soft(.009)
def bowl(w,h,sag,lean):                        # open laugh: the top edge sags between two raised ends, the belly is round, its weight a touch to one side
    n=60;top=[(w/2*u,-h/2+sag*(1-abs(u)**2.2)) for u in[i/n*2-1 for i in range(n+1)]]
    bot=[(w/2*math.copysign(abs(math.cos(t))**.95,math.cos(t))+lean*math.sin(t),-h/2+h*math.sin(t)**.95) for t in[i/n*math.pi for i in range(n+1)]]
    return top+bot
# feeling: eyes, mouth, eye gap, eye line from the top, mouth drop (share of the gap), mouth sideways (share of the gap), tilt, height of the box
R={'calm':('round','smile',.46,.51,.32,.03,0,1),'cheer':('cheer','shield',.47,.44,.43,.01,12,1),'squeeze':('squeeze','grin',.43,.41,.42,.01,-5,1),
'wow':('wow','egg',.42,.41,.47,0,-2,1.05),'cross':('cross','frown',.46,.43,.14,0,1,1),'sad':('sad','wave',.47,.62,.26,0,0,.93)}
# looking to one side: the whole face slides .17 of the box, the gap closes to .72, the far eye is half as wide and just as tall
def parts(name,look=0,tilt=None):
    e,m,g,line,drop,slide,roll,tall=R[name];roll=roll if tilt is None else tilt;y=(line-.5)*tall;k=1-.28*abs(look);cx=.17*look;out=[]
    for sd in(-1,1):
        far=look*sd>0;out.append((eye(e,-sd),cx+sd*g*k/2,y,1-.49*abs(look) if far else 1))
    out.append((mouth(m),cx+slide*g+.10*g*look,y+drop*g,1));return out,roll,tall
def box(size,tall,roll,grow=0,n=4.6):
    P=[];a=math.radians(roll)
    for i in range(400):
        t=i/400*2*math.pi;c,q=math.cos(t),math.sin(t);x=(.5+grow)*math.copysign(abs(c)**(2/n),c);y=(.5*tall+grow)*math.copysign(abs(q)**(2/n),q);P.append((x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a)))
    s=Shape(size);s.poly(P);return s.im
def features(name,look=0,tilt=None,size=1700,rotate=True):
    ps,roll,tall=parts(name,look,tilt);M=Image.new('L',(size,size));a=math.radians(roll)
    for m,x,y,sq in ps:
        im=Image.fromarray((m*255).astype('uint8'))
        if sq<1:im=im.resize((int(S0*sq),S0))
        if rotate and roll:im=im.rotate(-roll,resample=3,expand=False)
        X=x*math.cos(a)-y*math.sin(a);Y=x*math.sin(a)+y*math.cos(a);M.paste(255,(int(size/2+X*Q-im.width/2),int(size/2+Y*Q-im.height/2)),im)
    return M,roll,tall
def smooth(name,look=0,tilt=None,px=300):
    M,roll,tall=features(name,look,tilt);n=M.width;o=Image.new('RGB',(n,n),(18,18,18));t=.036
    o.paste(LINE,(0,0),box(n,tall,roll));o.paste(FILL,(0,0),box(n,tall,roll,-t));o.paste(INK,(0,0),M);return o.resize((px,px),1)
def dots(name,look=0,tilt=None,N=56,z=5):
    """the same shapes on a box N dots wide: a dot is on when more than half of it is covered"""
    M,roll,tall=features(name,look,tilt);n=M.width;k=int(round(n*N/Q));k+=k%2
    dn=lambda im:np.asarray(im.resize((k,k),4)).astype(int)>127
    b=dn(box(n,tall,roll));l=[b];from_=b
    def shrink(m,c):
        p=np.pad(m,1);r=m.copy()
        for y in(-1,0,1):
            for x in(-1,0,1):
                if c or not(x and y):r&=p[1+y:p.shape[0]-1+y,1+x:p.shape[1]-1+x]
        return r
    for i in range(9):l.append(shrink(l[-1],i%2==0))
    px=np.zeros((k,k,3),'uint8');px[:]=(18,18,18)
    for i in range(8):px[l[i]&~l[i+1]]=LINE if i<2 else mix(FILL,BLUE,[.24,.24,.16,.16,.08,.08][i-2])
    px[l[8]]=FILL;px[dn(M)&l[2]]=INK;return Image.fromarray(px).resize((k*z,k*z),0)
if __name__=='__main__':
    S=Image.new('RGB',(6*330,4*330),(18,18,18))
    for i,n in enumerate(R):
        S.paste(smooth(n,px=330),(i*330,0))
        for j,(N,z) in enumerate(((56,4),(72,3),(36,6))):
            d=dots(n,N=N,z=z);S.paste(d,(i*330+(330-d.width)//2,330*(j+1)+(330-d.height)//2))
    S.save('/tmp/buddy-faces.png')
