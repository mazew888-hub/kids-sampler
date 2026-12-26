// The play-test levels: rough prototypes kids can open from the menu, added 26 Dec 2026. One line each: id, name on the tile, page, picture.
// To add one, put its folder beside this file, load shim.js first in its page, and add a line here. ORDER is the menu's order, top to bottom.
// MENU_WORD is the menu's name everywhere a kid sees it. Change it here and nowhere else.
window.MENU_WORD='LEVELS';
(()=>{
const F='fill="none" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"',N='stroke="none"',sq=(x,y,w,h,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${F}/>`,o=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" ${F}/>`,dot=(x,y,r=2.6)=>`<circle cx="${x}" cy="${y}" r="${r}" ${N}/>`,p=d=>`<path d="${d}" ${F}/>`;
window.LEVELS=[
  ['sky','MARBLE RUN','levels/sky/index.html',o(3,2,11)+p('M-18 -10 L-9 -6 M-19 12 H19')+dot(-14,-13)+dot(-4,-15,2)],
  ['guitar','GUITAR','levels/guitar/index.html',o(-7,6,7.5)+o(1,-1,5)+p('M4 -5 L16 -17 M13 -18 L18 -13')+dot(-6,5,2.4)],
  ['forest','MARBLE FOREST','levels/forest/index.html',p('M-15 -16 V15 M-6 -16 V15 M14 -16 V15')+o(4,-10,4)+p('M-1 6 Q5 11 10 4')+dot(5,1)],
  ['squish','SQUISH','levels/music1/squish.html',p('M-15 4 Q-18 -10 -5 -9 Q4 -18 11 -8 Q20 0 12 9 Q3 17 -7 12 Q-14 12 -15 4 Z')+dot(-3,0)+dot(6,0)],
  ['pass','PASS IT ON','levels/music3/pass.html',o(-13,6,5)+o(13,6,5)+p('M-9 -4 Q0 -17 9 -6 M10 -12 L10 -5 L3 -6')],
  ['splash','SPLASH','levels/splash/index.html',p('M0 -16 Q8 -6 0 -2 Q-8 -6 0 -16 Z M-17 12 Q-9 4 -4 12 M17 12 Q9 4 4 12 M0 4 V12')],
  ['goo','GOO','levels/music2/goo.html',p('M-18 -12 H18 M-14 -12 V0 Q-14 5 -10 5 Q-6 5 -6 0 Q-6 -4 -3 -4 Q0 -4 0 0 V8 Q0 14 5 14 Q10 14 10 8 V-3 Q10 -6 14 -6 V-12')],
  ['hatch','HATCH A BUDDY','levels/hatch/index.html',p('M-11 5 Q-11 -15 0 -15 Q11 -15 11 5 Q11 14 0 14 Q-11 14 -11 5 Z M-11 2 L-5 -2 L0 3 L5 -2 L11 2')],
  ['tunein','TUNE IN','levels/tunein/index.html',p('M-18 -7 Q-13 -17 -8 -7 T2 -7 T12 -7 T18 -10 M-18 8 Q-10 -2 -2 8 T14 8 L18 5')],
  ['hills','HILLS','levels/hills/index.html',p('M-19 12 Q-11 -4 -4 7 Q4 -12 11 5 Q15 0 19 8')+o(9,-11,5)],
  ['gaps','FILL THE GAPS','levels/music3/gaps.html',sq(-20,-8,12,16,2)+sq(8,-8,12,16,2)+dot(-4,8,1.7)+dot(0,8,1.7)+dot(4,8,1.7)+p('M0 -15 V-1 M-4 -5 L0 -1 L4 -5')],
  ['bubbles','BUBBLES','levels/bubbles/index.html',o(-7,3,9)+o(9,-7,6)+o(10,9,4)],
  ['budrun','BUDDY RUN','levels/budrun/index.html',sq(-17,2,34,12,5)+dot(-3,7,1.7)+dot(3,7,1.7)+dot(-9,-12)+dot(1,-7)+dot(10,-14)],
  ['away','TAKE IT AWAY','levels/music3/away.html',sq(-17,-9,8,22)+sq(-4,-9,8,22)+p('M13 12 V-8 M8 -4 L13 -10 L18 -4')],
  ['glade','GLADE','levels/glade/index.html',p('M-14 -16 V3 M14 -16 V3')+sq(-6,-11,12,12,4)+dot(-2,-5,1.5)+dot(2,-5,1.5)+sq(-16,7,7,7)+sq(-3.5,7,7,7)+sq(9,7,7,7)],
  ['moondrops','MOON DROPS','levels/moondrops/index.html',p('M4 -17 A11 11 0 1 0 12 -1 A9 9 0 0 1 4 -17 Z M-9 9 Q-5 14 -9 16 Q-13 14 -9 9 Z M4 9 Q8 14 4 16 Q0 14 4 9 Z M15 6 Q19 11 15 13 Q11 11 15 6 Z')],
  ['ride','MARBLE RIDE','levels/ride/index.html',p('M-18 -8 Q-6 12 4 2 T18 6')+o(-3,-7,5)+p('M-17 3 H-12 M-18 9 H-9')],
  ['shapes','SOUND SHAPES','levels/shapes/index.html',o(-11,0,6)+p('M9 -13 L11.6 -4.6 L20 -4 L13.4 1 L16 9 L9 4 L2 9 L4.6 1 L-2 -4 L6.4 -4.6 Z')],
  ['stack','STACK IT','levels/stack/index.html',sq(-17,5,10,9)+sq(-5,5,10,9)+sq(7,5,10,9)+sq(-5,-6,10,9)+sq(7,-6,10,9)+sq(7,-17,10,9)],
  ['chop','CHOP','levels/music1/chop.html',o(-10,9,5)+o(10,9,5)+p('M-7 5 L9 -16 M7 5 L-9 -16')],
  ['snap','SNAP','levels/music2/snap.html',p('M-3 -14 A14 14 0 1 0 -3 14 L1 5 L-5 0 L1 -5 Z M7 -14 A14 14 0 0 1 7 14 L11 5 L5 0 L11 -5 Z')],
  ['dunes','DUNES','levels/dunes/index.html',p('M-18 12 H18 M-18 4 Q-12 -3 -6 4 H18 M-18 -4 H4 Q9 -11 14 -4 H18')+dot(-3,12)+dot(9,4)+dot(-11,-4)],
  ['shelf','BEAT SHELF','levels/shelf/index.html',p('M-19 3 H19')+sq(-15,-9,12,11)+sq(3,-9,12,11)+dot(-14,11,2)+dot(-5,11,2)+dot(5,11,2)+dot(14,11,2)],
  ['projector','PROJECTOR','levels/projector/index.html',sq(-8,7,16,8)+p('M-6 5 L-15 -15 M6 5 L15 -15')+dot(-3.5,-8,2)+dot(3.5,-8,2)+p('M-3 -2 Q0 1 3 -2')],
  ['omnichord','OMNICHORD','levels/play/index.html?play=omnichord',dot(-15,-10,3)+dot(-6,-10,3)+dot(-15,0,3)+dot(-6,0,3)+dot(-15,10,3)+dot(-6,10,3)+p('M3 -11 H18 M3 -4 H18 M3 4 H18 M3 11 H18')],
  ['theremin','THEREMIN','levels/play/index.html?play=theremin',sq(-15,6,24,9)+p('M5 6 V-17 M-15 9 Q-21 9 -21 4 T-15 -1')+p('M12 -10 Q16 -6 12 -2 M17 -13 Q22 -6 17 1')],
  ['kalimba','KALIMBA','levels/play/index.html?play=kalimba',sq(-14,-15,28,30,5)+p('M-8 -9 V0 M-3 -9 V4 M2 -9 V8 M7 -9 V2')],
  ['handdrums','HAND DRUMS','levels/play/index.html?play=handdrums',p('M-18 -9 Q-9 -15 0 -9 Q-9 -3 -18 -9 Q-17 6 -13 13 H-5 Q-1 6 0 -9 M3 -2 Q11 -8 19 -2 Q11 4 3 -2 Q4 8 7 13 H15 Q18 8 19 -2')],
  ['synth','SYNTH','levels/play/index.html?play=synth',sq(-18,-13,36,26,3)+p('M-13 -4 Q-8 -13 -3 -4 T7 -4')+dot(13,-4,2.5)+p('M-12 13 V5 M-4 13 V5 M4 13 V5 M12 13 V5')],
  ['pads','DRUM PADS','levels/play/index.html?play=pads',sq(-15,-15,13,13)+sq(2,-15,13,13)+sq(-15,2,13,13)+sq(2,2,13,13)+dot(8.5,-8.5,3)],
  ['xylophone','XYLOPHONE','levels/play/index.html?play=xylophone',p('M-15 -13 V13 M-8 -11 V11 M-1 -9 V9 M6 -7 V7 M4 -15 L17 -6')+dot(3,-16,3)],
  ['bass','BASS','levels/play/index.html?play=bass',p('M-18 9 H18 M-18 2 H18 M-18 -5 H18 M-18 -12 H18')+dot(5,2,4)],
  ['handbells','HANDBELLS','levels/play/index.html?play=handbells',p('M-6 -16 V-9 M-13 8 Q-11 6 -11 0 Q-11 -9 -6 -9 Q-1 -9 -1 0 Q-1 6 1 8 Z M11 -11 V-5 M5 10 Q7 8 7 2 Q7 -5 11 -5 Q15 -5 15 2 Q15 8 17 10 Z')+dot(-6,12)+dot(11,14)],
  ['ocarina','OCARINA','levels/play/index.html?play=ocarina',p('M-17 2 Q-14 -10 3 -9 L9 -16 L15 -12 L11 -5 Q16 12 -2 12 Q-15 12 -17 2 Z')+dot(-8,1)+dot(-1,-2)+dot(-2,6)+dot(6,2)],
  ['radio','RADIO','levels/radio/index.html',sq(-16,-7,32,20,3)+o(-6,3,5)+p('M5 -1 H11 M5 6 H11 M-10 -7 L7 -17')],
  ['rings','BEAT RINGS','toys/beats.html',o(0,0,14)+o(0,0,8)+dot(0,0,3)],
];
window.LEVEL_ORDER='record sky guitar piano omnichord forest drums handdrums squish theremin beats pass kalimba copy splash goo pads moondrops hatch synth tunein paint xylophone hills gaps bubbles handbells bend budrun bass away glade ride shapes ocarina stack blocks chop snap dunes rings marble shelf tunes song projector radio'.split(' ');
})();
