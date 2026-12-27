// The three controls the owner liked in the Radio film ("I like those feels like we could use them all", 27 Dec 2026): Talk, Bell and Arcade.
// Talk is a mouth that the whole sound goes through. Bell and Arcade are a second and a third voice inside each note, faded in over the plain one, so all of it still sits on the note you play.
const EXTRA=(()=>{const up=x=>Math.min(1,x*4);
// keep: how much of the note goes round the mouth when Bell or Arcade is up too, because a mouth on its own swallows them
// the mouth: three resonances sliding from ooh, through oh and ah, to eh and ee. F: where they sit, G: how loud each is
const F=[[320,800,2300],[470,900,2450],[760,1250,2600],[560,1850,2600],[300,2250,3000]],G=[[1,.5,.1],[1,.9,.2],[1,1.3,.5],[.8,1.8,.8],[.55,2.4,1.8]],LIFT=4.6;
function mouth(a){const input=a.createGain(),out=a.createGain(),dry=a.createGain();dry.gain.value=1;input.connect(dry);dry.connect(out);
  const bands=[5,8,9].map(q=>{const f=a.createBiquadFilter(),g=a.createGain();f.type='bandpass';f.Q.value=q;g.gain.value=0;input.connect(f);f.connect(g);g.connect(out);return {f,g}});
  return {in:input,out,dial(v,keep,t,tc){const p=v*4,i=Math.min(3,Math.floor(p)),u=p-i,m=Math.min(1,v*8);dry.gain.setTargetAtTime(1-m*(.97-keep),t,tc);bands.forEach((b,j)=>{b.f.frequency.setTargetAtTime(F[i][j]*(F[i+1][j]/F[i][j])**u,t,tc);b.g.gain.setTargetAtTime(m*(G[i][j]+(G[i+1][j]-G[i][j])*u)*LIFT,t,tc)})}}}
// Bell: one wave shakes another, so the note turns from soft to glass to metal. Arcade: the note flicks up through a chord of the same key, faster the further it is pushed.
// Both up: the bell itself runs up the chord, like a music box. steps: how many half steps to the notes above
function voice(c,f,steps,t){const O=(type,x)=>{const o=c.createOscillator();o.type=type;o.frequency.value=x;return o},V=x=>{const n=c.createGain();n.gain.value=x;return n};
  const out=V(1),o=O('sine',f),low=O('sine',f),lg=V(.55),m=O('sine',f*3.5),d=V(0),gb=V(0),sq=O('square',f),lp=c.createBiquadFilter(),ga=V(0),s=c.createBufferSource(),st=V(100),sb=V(0),b=c.createBuffer(1,4800,48000),D=b.getChannelData(0);
  for(let i=0;i<4800;i++)D[i]=[0,steps[0],steps[1],12][Math.floor(i/1200)];   // one turn through the four notes takes a tenth of a second at full speed
  s.buffer=b;s.loop=true;s.connect(st);st.connect(sq.detune);s.connect(sb);sb.connect(o.detune);sb.connect(m.detune);sb.connect(low.detune);low.connect(lg);lg.connect(gb);   // low: a plain wave under the bell, so however metallic it gets the note is still in there
  m.connect(d);d.connect(o.frequency);o.connect(gb);gb.connect(out);lp.type='lowpass';lp.frequency.value=4200;sq.connect(lp);lp.connect(ga);ga.connect(out);
  const deep=x=>f*3.5*x*2.1*Math.min(1,520/f);let first=true;
  return {out,os:[o,low,m,sq,s],pitch:[o.detune,low.detune,m.detune,sq.detune],dial(x,y,t,tc){if(first){first=false;s.playbackRate.value=.1+y*.3;d.gain.setValueAtTime(deep(x)*1.7,t);d.gain.setTargetAtTime(deep(x),t,.12)}else{d.gain.setTargetAtTime(deep(x),t,tc);s.playbackRate.setTargetAtTime(.1+y*.3,t,tc)}
    sb.gain.setValueAtTime(y>.1?100:0,t);gb.gain.setTargetAtTime(up(x)*.17*(1-.3*up(y)),t,tc);ga.gain.setTargetAtTime(up(y)*.12*(1-.6*up(x)),t,tc)}}}
return {mouth,voice,plain:(x,y)=>1-Math.max(up(x),up(y))*.85,keep:s=>Math.min(.8,.25*up(s[7])+.75*up(s[8]))}})();
