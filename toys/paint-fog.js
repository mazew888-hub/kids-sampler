'use strict';
// FOG that behaves like fog: a small liquid simulation (same method as Piano's smoke). It drifts back on its own, a finger pushes it apart in swirls,
// and every line, hit and flame lights it from inside.
const FOG={HEAD:`uniform vec2 res;`,
curl:`uniform sampler2D uV;void main(){vec2 p=gl_FragCoord.xy/size,e=1./size;o=vec4(texture(uV,p+vec2(e.x,0)).y-texture(uV,p-vec2(e.x,0)).y-texture(uV,p+vec2(0,e.y)).x+texture(uV,p-vec2(0,e.y)).x,0,0,1);}`,
move:`uniform sampler2D uV,uC;uniform float dt;uniform vec4 sp[12];uniform vec4 sq[12];
void main(){vec2 p=gl_FragCoord.xy/size,e=1./size;vec2 v=texture(uV,p-dt*texture(uV,p).xy/res).xy*exp(-dt*1.1);
 float L=abs(texture(uC,p-vec2(e.x,0)).x),R=abs(texture(uC,p+vec2(e.x,0)).x),T=abs(texture(uC,p-vec2(0,e.y)).x),B=abs(texture(uC,p+vec2(0,e.y)).x);vec2 g=vec2(R-L,B-T);g/=length(g)+1e-3;v+=dt*11.*texture(uC,p).x*vec2(g.y,-g.x);
 vec2 q=p*res;for(int i=0;i<12;i++){if(sq[i].x<=0.)continue;vec2 d=q-sp[i].xy;float w=exp(-dot(d,d)/(sq[i].x*sq[i].x));v+=w*(sp[i].zw+d/sq[i].x*sq[i].y);}
 vec2 b=min(p,1.-p)*size;v*=clamp(min(b.x,b.y),0.,1.);o=vec4(clamp(v,-600.,600.),0,1);}`,
div:`uniform sampler2D uV;void main(){vec2 p=gl_FragCoord.xy/size,e=1./size;o=vec4(.5*(texture(uV,p+vec2(e.x,0)).x-texture(uV,p-vec2(e.x,0)).x+texture(uV,p+vec2(0,e.y)).y-texture(uV,p-vec2(0,e.y)).y),0,0,1);}`,
press:`uniform sampler2D uP,uD;void main(){vec2 p=gl_FragCoord.xy/size,e=1./size;o=vec4((texture(uP,p+vec2(e.x,0)).x+texture(uP,p-vec2(e.x,0)).x+texture(uP,p+vec2(0,e.y)).x+texture(uP,p-vec2(0,e.y)).x-texture(uD,p).x)*.25,0,0,1);}`,
grad:`uniform sampler2D uP,uV;void main(){vec2 p=gl_FragCoord.xy/size,e=1./size;o=vec4(texture(uV,p).xy-.5*vec2(texture(uP,p+vec2(e.x,0)).x-texture(uP,p-vec2(e.x,0)).x,texture(uP,p+vec2(0,e.y)).x-texture(uP,p-vec2(0,e.y)).x)*2.,0,1);}`,
NOISE:`float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return clamp(((n(p)+n(p*2.03+7.1)*.5+n(p*4.1+3.7)*.25+n(p*8.2+1.9)*.125)/1.875-.5)*1.9+.5,0.,1.);}`,
fog:`uniform sampler2D uV,uF,uM;uniform float dt,t,base,amt,back;uniform vec4 sp[12];uniform vec4 sq[12];
void main(){vec2 p=gl_FragCoord.xy/size,q=p*res;float y=p.y;vec3 was=texture(uF,p-dt*texture(uV,p).xy/res).rgb,want;
 for(int k=0;k<3;k++){float fk=float(k),lift=k==0?.30:k==1?.19:.12,s=k==0?.72:k==1?.74:.85,far=k==0?1.:k==1?.95:.62;
  float z=fbm(vec2(q.x/170.+t*(.014+.009*fk)*(k==1?-1.:1.)+fk*19.,q.y/95.+fk*7.+t*.007));
  float bank=clamp((y-(base-lift)+(z-.5)*.26)/.2,0.,1.)*(.45+.55*z),veil=clamp((z-.30)*2.1,0.,1.)*mix(.5,1.,clamp(y/base,0.,1.))*far*amt+max(0.,amt-1.)*.35*z;
  want[k]=clamp(max(bank*mix(.8,1.,amt),veil),0.,1.)*s*clamp((base+.05-y)/.07,0.,1.);}
 want*=1.-.12*texture(uM,p).r;vec3 d=mix(was,want,1.-exp(-dt*back));
 for(int i=0;i<12;i++){if(sq[i].x<=0.)continue;vec2 e=q-sp[i].xy;d*=1.-sq[i].z*exp(-dot(e,e)/(sq[i].x*sq[i].x*sq[i].w));}
 o=vec4(d,1);}`};
