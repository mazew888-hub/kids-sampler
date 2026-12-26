"""Straighten two faces, match their eye spacing, and put them side by side so small slips show.
python3 compare.py reference.png LX LY RX RY  ours.png LX LY RX RY  out.png      (LX LY = middle of the left eye, RX RY = the right)
Third panel: ours at half strength over the reference. Keep any output with a reference in it out of this repository."""
import sys,math
from PIL import Image
H=600
def straight(f,lx,ly,rx,ry):
    g=math.dist((lx,ly),(rx,ry));a=math.atan2(ry-ly,rx-lx);z=1.7*g/H;c,s=math.cos(a),math.sin(a);mx,my=(lx+rx)/2,(ly+ry)/2;ox,oy=-.85*g,-.6*g
    return Image.open(f).convert('RGB').transform((H,H),0,(z*c,-z*s,mx+ox*c-oy*s,z*s,z*c,my+ox*s+oy*c),3)
if __name__=='__main__':
    if len(sys.argv)!=12:sys.exit(__doc__)
    v=sys.argv[1:];a=straight(v[0],*map(float,v[1:5]));b=straight(v[5],*map(float,v[6:10]));o=Image.new('RGB',(3*H,H))
    for i,x in enumerate((a,b,Image.blend(a,b,.5))):o.paste(x,(i*H,0))
    o.save(v[10])
