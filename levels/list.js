// The play-test levels: rough prototypes kids can open from the menu, added 26 Dec 2026. One line each: id, name on the tile, page, picture.
// To add one, put its folder beside this file, load shim.js first in its page, and add a line here. ORDER is the menu's order, top to bottom.
// MENU_WORD is the menu's name everywhere a kid sees it. Change it here and nowhere else.
window.MENU_WORD='LEVELS';
(()=>{
const F='fill="none" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"',N='stroke="none"',sq=(x,y,w,h,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${F}/>`,o=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" ${F}/>`,dot=(x,y,r=2.6)=>`<circle cx="${x}" cy="${y}" r="${r}" ${N}/>`,p=d=>`<path d="${d}" ${F}/>`;
window.LEVELS=[
  ['sky','MARBLE RUN','levels/sky/index.html',o(3,2,11)+p('M-18 -10 L-9 -6 M-19 12 H19')+dot(-14,-13)+dot(-4,-15,2)],
  ['guitar','GUITAR','levels/guitar/index.html',o(-7,6,7.5)+o(1,-1,5)+p('M4 -5 L16 -17 M13 -18 L18 -13')+dot(-6,5,2.4)],
  ['pass','PASS IT ON','levels/music3/pass.html',o(-13,6,5)+o(13,6,5)+p('M-9 -4 Q0 -17 9 -6 M10 -12 L10 -5 L3 -6')],
  ['gaps','FILL THE GAPS','levels/music3/gaps.html',sq(-20,-8,12,16,2)+sq(8,-8,12,16,2)+dot(-4,8,1.7)+dot(0,8,1.7)+dot(4,8,1.7)+p('M0 -15 V-1 M-4 -5 L0 -1 L4 -5')],
  ['omnichord','OMNICHORD','levels/play/index.html?play=omnichord',dot(-15,-10,3)+dot(-6,-10,3)+dot(-15,0,3)+dot(-6,0,3)+dot(-15,10,3)+dot(-6,10,3)+p('M3 -11 H18 M3 -4 H18 M3 4 H18 M3 11 H18')],
  ['theremin','THEREMIN','levels/bigger/index.html?play=theremin2',sq(-15,6,24,9)+p('M5 6 V-17 M-15 9 Q-21 9 -21 4 T-15 -1')+p('M12 -10 Q16 -6 12 -2 M17 -13 Q22 -6 17 1')],
  ['kalimba','KALIMBA','levels/play/index.html?play=kalimba',sq(-14,-15,28,30,5)+p('M-8 -9 V0 M-3 -9 V4 M2 -9 V8 M7 -9 V2')],
  ['handdrums','HAND DRUMS','levels/play/index.html?play=handdrums',p('M-18 -9 Q-9 -15 0 -9 Q-9 -3 -18 -9 Q-17 6 -13 13 H-5 Q-1 6 0 -9 M3 -2 Q11 -8 19 -2 Q11 4 3 -2 Q4 8 7 13 H15 Q18 8 19 -2')],
  ['synth','SYNTH','levels/bigger/index.html?play=synth2',sq(-18,-13,36,26,3)+p('M-13 -4 Q-8 -13 -3 -4 T7 -4')+dot(13,-4,2.5)+p('M-12 13 V5 M-4 13 V5 M4 13 V5 M12 13 V5')],
  ['pads16','DRUMS','levels/pads16/index.html',[-16,-7,2,11].map(x=>[-15,-6,3,12].map(y=>sq(x-1,y-2,6,6,1)).join('')).join('')+dot(5,4,2)],
  ['storm','STORM','levels/storm/index.html',p('M-12 3 Q-19 3 -19 -3 Q-19 -9 -12 -9 Q-9 -17 0 -17 Q9 -17 11 -9 Q19 -9 19 -3 Q19 3 12 3 M2 -5 L-5 5 H3 L-3 16')],
  ['xylophone','XYLOPHONE','levels/play/index.html?play=xylophone',p('M-15 -13 V13 M-8 -11 V11 M-1 -9 V9 M6 -7 V7 M4 -15 L17 -6')+dot(3,-16,3)],
  ['handbells','HANDBELLS','levels/play/index.html?play=handbells',p('M-6 -16 V-9 M-13 8 Q-11 6 -11 0 Q-11 -9 -6 -9 Q-1 -9 -1 0 Q-1 6 1 8 Z M11 -11 V-5 M5 10 Q7 8 7 2 Q7 -5 11 -5 Q15 -5 15 2 Q15 8 17 10 Z')+dot(-6,12)+dot(11,14)],
  ['comet','TUNES','toys/tunes.html',p('M-19 12 Q-8 14 -3 2 T10 -9')+o(14,-11,5)+dot(-12,10,2.6)+dot(-3,2,2.6)+p('M-19 -8 H-12 M-15.5 -11.5 V-4.5')],
  ['radio','RADIO','levels/radio/index.html',sq(-16,-7,32,20,3)+o(-6,3,5)+p('M5 -1 H11 M5 6 H11 M-10 -7 L7 -17')],
];
window.LEVELS_EITHER=['pads16','storm'];   // these play upright and sideways, so nobody is asked to turn the iPad
window.LEVEL_ORDER='record sky piano comet pads16 storm beats paint radio blocks xylophone guitar theremin copy synth omnichord handdrums kalimba handbells gaps pass'.split(' ');
})();
