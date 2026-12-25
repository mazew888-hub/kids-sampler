"""How a flat box turns its head. yaw: -1..1 (which way it looks), pitch: -1 up..1 down, roll: degrees. Same head, same parts every time."""
from facekit import *
def head(yaw=0,pitch=0,roll=0,eye='egg',mouth='smile',gap=19,ew=8,eh=11,drop=8,mw=8,base=0,blush=False,color='blue',N=56,st=0,mh=None,lean=None):
    f=Face(color,N,lean=roll if lean is None else lean,st=st);a=abs(yaw);s=1 if yaw>0 else -1
    f.tilt=math.radians(roll)
    k=1-.36*a                                          # the far eye gets this much narrower
    cx=yaw*6.4;g=gap*(1-.16*a);cy=base+pitch*6.5       # everything slides toward where it looks, the eyes close up a little
    lx,rx=cx-g/2,cx+g/2;D=drop*(1-.12*max(0,-pitch))
    lw,rw=(k,1.06) if yaw<0 else ((1.06,k) if yaw>0 else (.95,1.05))
    lh,rh=(.94,1.06) if yaw<0 else ((1.06,.94) if yaw>0 else (.96,1.05))
    if yaw<0:lx+=.6
    if yaw>0:rx-=.6
    mx=cx+yaw*2.2                                      # the mouth is nearest the front of the face, so it travels furthest
    for x,w,h in((lx,lw,lh),(rx,rw,rh)):
        if eye=='egg':f.eye(x,cy,ew*w,eh*h,.12)
        if eye=='heart':heart(f,x,cy,ew*1.32*w,ew*1.32*h)
        if eye=='happy':f.happy(x,cy,ew*1.05*w,3.2*h,1,1.25)
        if eye=='shut':f.shut(x,cy+1,ew*1.0*w,3.2*h,1,1.2)
        if eye=='dot':f.eye(x,cy,ew*.8*w,eh*.72*h,.05)
        if blush:
            X,Y=f.at(x+(1.2 if x>cx else -1.2)*(1 if (x>cx)!=(yaw>0) or yaw==0 else .2),cy+7);X,Y=int(X),int(Y);q0=w<.9
            for j,q in enumerate((2,4,4,2) if not q0 else (1,2,2,1)):
                for i in range(-q,q):
                    if f.inside[Y+j,X+i]:f.px[Y+j,X+i]=mix(f.fill,HEART,.42)
    m=1-.18*a
    if mouth=='smile':f.smile(mx,cy+D,mw*m,1.5)
    if mouth=='egg':f.oh(mx,cy+D+.6,mw*.72*m,mh or mw*.9,.14)
    if mouth=='bean':f.bean(mx,cy+D,mw*1.35*m,mw*.72,.9,1.9)
    return f
def heart(f,x,y,w,h):
    P=[]
    for i in range(120):
        t=i/120*2*math.pi;P.append((w*.5*math.sin(t)**3,-h*.52*(.8125*math.cos(t)-.3125*math.cos(2*t)-.125*math.cos(3*t)-.0625*math.cos(4*t))))
    f.put(f.poly(f.sat(x,y),P),HEART)
if __name__=='__main__':
    C=[]
    for p in(-1,0,.55):
        for y in(-1,-.5,0,.5,1):C.append(head(y,p))
    for r in(-14,14):C.append(head(.6 if r>0 else -.6,-.2,r))
    C+= [head(-.8,-.5,-8,'egg','smile'),head(.8,-.9,6,'egg','egg'),head(-.7,-.7,-6,'heart','smile',blush=1),head(.7,-.3,8,'happy','bean',blush=1,drop=8.8),head(-.8,.5,-7,'shut','smile',drop=6.5),head(.7,-.7,-8,'happy','egg',drop=9.5,mw=9.5,blush=1),head(.5,0,0,'egg','smile'),head(1,.2,0,'dot','smile')]
    o=Image.new('RGB',(5*300,5*310),(18,18,18))
    for i,f in enumerate(C):
        a=f.im(4);o.paste(a,(i%5*300+(300-a.width)//2,i//5*310))
    o.save('turn-test.png')
