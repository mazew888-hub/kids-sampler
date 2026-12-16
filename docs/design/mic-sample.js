// shared mic renderer for samples: the approved warm vector-monitor look
const LINE='#F3C48A',BLOOM='#F0A050',RED='#F6300F',BLUE='#3A4F8A',PINK='#FF8FB8',BG='#1E1D20';
const HANDLE='M-30 92 L30 92 L18 236 Q18 250 0 250 Q-18 250 -18 236 Z';
function body(o={}){const r=o.r||88,h=o.handle||HANDLE;
  return `<g fill="${BG}" stroke="${LINE}" stroke-width="7" stroke-linejoin="round"><circle r="${r}"/><g transform="rotate(6)"><path d="${h}"/><rect x="-44" y="${r-12}" width="88" height="22" rx="11"/></g></g>`}
let fid=0;
function mic(face,o={}){const id='m'+(fid++),all=body(o)+face,line=all.split(BG).join('#000');
  const tint=c=>line.split(LINE).join(c).split(PINK).join(c);
  return `<defs><filter id="${id}a" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4.5 1.4"/></filter><filter id="${id}b" x="-60%" y="-50%" width="220%" height="200%"><feGaussianBlur stdDeviation="15 4.5"/></filter></defs>
  <g filter="url(#${id}b)" opacity=".35" style="mix-blend-mode:screen">${tint(BLOOM)}</g><g filter="url(#${id}a)" opacity=".45" style="mix-blend-mode:screen">${tint(BLOOM)}</g>
  <g transform="translate(3.4 0)" opacity=".55" style="mix-blend-mode:screen">${tint(RED)}</g><g transform="translate(-3.4 0)" opacity=".35" style="mix-blend-mode:screen">${tint(BLUE)}</g>${all}`}
const S=(d,w=9)=>`<path d="${d}" stroke="${LINE}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const DOT=(x,y,r=9.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${LINE}"/>`;
const SHINE=(x,y,r=9.5)=>DOT(x,y,r)+`<circle cx="${x+r*.35}" cy="${y-r*.38}" r="${r*.3}" fill="${BG}"/>`;
const BLUSH=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="15" ry="8" fill="${PINK}" opacity=".7"/>`;
const HATCH=(x,y)=>[-7,0,7].map(d=>`<path d="M${x+d-3} ${y+5} l6 -10" stroke="${PINK}" stroke-width="3.2" stroke-linecap="round"/>`).join('');
