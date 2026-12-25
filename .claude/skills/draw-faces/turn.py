"""A turned head: the face lies on a rounded front, the head turns, and everything on it follows. Nothing is slid by hand."""
from buddy import *
YAW,PITCH,CAM=math.radians(18),math.radians(-7),2.3
def P3(x,y,yaw=YAW,pitch=PITCH,fan=.78):
    z=.5-.62*x*x-.42*y*y                      # the front bulges like a pillow
    X=x*math.cos(yaw)+z*math.sin(yaw);Z=-x*math.sin(yaw)+z*math.cos(yaw)
    Y=y*math.cos(pitch)+Z*math.sin(pitch);Z=-y*math.sin(pitch)+Z*math.cos(pitch);k=CAM/(CAM-Z+.5);X,Y=X*k,Y*k;return X,Y+(X-.13)*fan*(Y-.10)    # the lines open up like a fan towards the far side
LEAN=math.radians(-3)
def ROT(x,y):return x*math.cos(LEAN)-y*math.sin(LEAN),x*math.sin(LEAN)+y*math.cos(LEAN)
def items(name):
    ps,_,tall=parts(name,0,0);o=[]
    for m,x,y,_ in ps:
        c=P3(x,y);e=.02;f=lambda *q:P3(*q,fan=0);a=f(x+e,y);b=f(x,y+e);c0=f(x,y);J=np.array([[(a[0]-c0[0])/e,(b[0]-c0[0])/e],[(a[1]-c0[1])/e,(b[1]-c0[1])/e]]);o.append((m,c,J))
    return o,ps,tall
def turned_box(N,grow=0,n=4.6,bow=.035):
    """a box with only the far edge bowed out a little"""
    P=[]
    for i in range(400):
        t=i/400*2*math.pi;c,q=math.cos(t),math.sin(t);x=.5*math.copysign(abs(c)**(2/n),c);y=.5*math.copysign(abs(q)**(2/n),q)
        if x>0:x+=bow*(1-(2*y)**2)*(2*x)
        X,Y=x*(1+2*grow),y*(1+2*grow)*(1-.085*(x+.5));P.append(ROT(X,Y))   # the far side is a little shorter
    s=Shape(N);s.poly(P);return s.im
def turned(name='calm',N=1700):
    it,ps,tall=items(name);o=Image.new('RGB',(N,N),(18,18,22));o.paste(LINE,(0,0),turned_box(N));o.paste(FILL,(0,0),turned_box(N,-.036))
    for i,(m,c,J) in enumerate(it):
        if i==0:J=J@np.array([[.90,-.05],[0,1.0]]);c=(c[0]+.02,c[1])      # the near eye is an egg too, leaning the same way
        if i==1:J=J@np.array([[1,-.05],[0,1]])
        if i==2:a=math.radians(7);J=np.array([[math.cos(a),-math.sin(a)],[math.sin(a),math.cos(a)]])@J   # the smile follows the eye line
        I=np.linalg.inv(J);h=S0/2;im=Image.fromarray((m*255).astype('uint8')).transform((S0,S0),0,(I[0,0],I[0,1],h-I[0,0]*h-I[0,1]*h,I[1,0],I[1,1],h-I[1,0]*h-I[1,1]*h),3)
        c=ROT(*c);im=im.rotate(-math.degrees(LEAN),resample=3);o.paste(INK,(int(N/2+c[0]*Q-h),int(N/2+c[1]*Q-h)),im)
    ye,ym=ps[0][2],ps[2][2];R=lambda a,b,n=24:[a+(b-a)*i/n for i in range(n+1)]
    return o,dict(eye=[ROT(*P3(x,ye)) for x in R(-.42,.42)],mouth=[ROT(*P3(x,ym)) for x in R(-.42,.42)],brow=[ROT(*P3(x,-.2)) for x in R(-.42,.42)],mid=[ROT(*P3(0,y)) for y in R(-.47,.47)],items=[(c,J) for _,c,J in it])
if __name__=='__main__':
    o,g=turned();d=ImageDraw.Draw(o)
    for k in('brow','eye','mouth','mid'):d.line([(850+x*Q,850+y*Q) for x,y in g[k]],fill=(120,240,140),width=7)
    a=turned()[0];S=Image.new('RGB',(1800,600));S.paste(smooth('calm',.8,0,600),(0,0));S.paste(a.resize((600,600),1),(600,0));S.paste(o.resize((600,600),1),(1200,0));S.save('/tmp/buddy-turn.png');print([(np.round(c,3),np.round(J,2).tolist()) for c,J in g['items']])
