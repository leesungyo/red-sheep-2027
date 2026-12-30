// Small hand-drawn cuts for the registered plates. Coordinates are local to a pin.
// All colours are ink or negative space except the same grass green used on plate 12.
const cutPaper='#f8f9fd', soot='#1b191c', meadow='#6db731';
const shape=(d,fill)=>'<path fill="'+fill+'" d="'+d+'"/>';
const line=(d,stroke,width)=>'<path fill="none" stroke="'+stroke+'" stroke-width="'+width+
  '" stroke-linecap="round" stroke-linejoin="round" d="'+d+'"/>';
const group=(body,transform)=>'<g transform="'+transform+'">'+body+'</g>';
const disc='M-31 3C-34-36 22-47 31-9C45 33-26 53-31 3Z';
const heart='M-1 38C-16 19-55 3-39-27C-32-42-11-41 0-22C13-44 38-41 42-23C50 2 17 22-1 38Z';
const flame='M-42 3C-61-34-12-43-22-85Q9-76 7-47Q23-54 24-65C61-23 25-1 25 9L-20 16Z';
const leaf='M0 6Q-2-17-11-36C-42-31-58-46-61-75Q-24-81-6-51C1-81 31-89 54-84Q52-42 7-40L13 5Z';
const wings='M-10 14Q-64 34-108-47Q-58-37-5-22L22-12L8 17Z';
const coin=r=>shape(disc,soot)+line('M-19 6C-27-18 9-30 18-8C28 18-9 34-19 6Z',cutPaper,5)+line('M-6-3L6 4',r,7);
const tag=r=>shape('M-35-27L33-24L36 28L-34 26Z',cutPaper)+line('M-35-27L33-24L36 28L-34 26Z',soot,6)
  +shape('M-26 13Q-26 2-20 1C-32-19-5-19-11-1Q-4 3-5 14Z',r)+line('M6-7L23-7M6 6L19 6',soot,5);
const pencil=r=>shape('M-74 7L40-13L80-6L44 16L-70 35Z',soot)+shape('M-50 10L36-6L38 7L-48 26Z',cutPaper)
  +shape('M-68 12L-58 10L-55 27L-65 29ZM45-6L61-4L47 4Z',r);
const knot=r=>shape('M-1-6Q-77-68-57 22Q-48 45-5 12Q72 71 56-21Q48-52-1-6Z',soot)
  +line('M-19 4L-39-2M16 4L36-4',cutPaper,7)
  +shape('M-11-10L9-13L13 17L-9 20Z',cutPaper);
const medal=r=>line('M-48-57Q-36-27-4 3Q20-21 44-54',cutPaper,14)
  +line('M-48-58Q-36-27-4 3Q20-21 44-54',soot,5)
  +group(shape(disc,cutPaper)+shape('M-4-21L3-7L20-7L7 4L12 19L-2 11L-15 20L-12 4L-24-7L-9-8Z',r),'translate(-3 20)');
const earring=body=>line('M-5-5Q-13 9-3 33',soot,9)+group(body,'translate(-5 51)');
const tip=body=>group(body,'translate(-88 -19) rotate(-25)');
const ribbon=shape('M-6 13Q-39 42-90 36L-79 23L-96 10Q-39 16-20-7Z',soot);
const band=line('M-35-15Q-2-5 35-12M-34 5Q1 16 34 7',cutPaper,9);

// Four separate, slightly irregular leaves. A paper keyline keeps them clear on grass.
function clover(outlined=false) {
  const lobes='M0 6C-10-22-42-25-44-5C-63-2-48 33-3 10Z M-3 4C-30-29-26-59-3-46C18-70 30-30 3 6Z M2 4C25-30 56-27 48-6C71 12 32 30 4 10Z M-2 8C-37 35-15 66 2 49C24 68 41 31 4 8Z';
  const stem='M0 85Q19 54 3 6';
  const key=outlined?line(stem,cutPaper,20)+line(lobes,cutPaper,11):'';
  return group(key+line(stem,meadow,10)+shape(lobes,meadow),'translate(0 -84) rotate(-8)');
}

// Candidate order is the design preference. The solver minimises total substitutions.
export const preferences={
  health:['ankle','ear','crest','breast','book'],
  friend:['crest','breast','ankle','ear','book','tail'],
  love:['tail','ear','crest','breast','book'],
  wealth:['ear','breast','ankle','book','crest','tail'],
  achieve:['breast','ankle','crest','ear','book','tail'],
  study:['ear','crest','ankle','breast','tail'],
  job:['breast','ear','crest','book','ankle'],
  rise:['tail','ankle','breast','crest','book'],
  move:['ankle','tail','ear','crest','book','breast'],
  grow:['crest','tail','ankle','ear','book','breast'],
  luck:['sprig'],
  free:['gaze','crest','tail','ear','ankle','book','breast'],
  self:['breast','crest','ear','ankle','book','tail'],
  passion:['crest','tail','ear','ankle','book','breast'],
  change:['ear','gaze','tail','crest','ankle','book','breast'],
  courage:['gaze','crest','ankle','breast','ear','book','tail']
};

function topCuts(r) {
  const tuft=d=>shape(d,r);
  return {
    health:tuft('M-36 8C-58-55 33-66 46 3L11 26Z')+line('M-38-1Q4-28 40 3',cutPaper,11),
    friend:tuft('M-47 7C-74-53-36-75-3-24C16-82 65-53 37 7L-5 20Z')+line('M-22-30Q-13-11 0-8Q15-12 23-30',cutPaper,7),
    love:group(shape(heart,r),'translate(-1 -21) scale(.99)'),
    wealth:tuft('M-35 2C-56-66 46-71 39 2L0 20Z')+group(coin(r),'translate(0 -21) scale(.79)'),
    achieve:tuft('M-4 9Q-55 2-58-51Q-13-44-4-12Q15-52 59-42Q49 0 7 10Z')+line('M-34-24L-6 3L32-20',cutPaper,7),
    study:tuft('M-41 12L-48-50Q-14-44 3-17Q20-45 50-37L40 8L5 25Z')+line('M-26-21Q-8-16 0-3Q11-17 24-18',cutPaper,8),
    job:tuft('M-37 21Q-85-7-69-57C-31-27 17-71 45 7L-4 17Z')+line('M-43-21Q-9-20 15-5',cutPaper,8),
    rise:tuft('M-47 5L-45-32L-15-31L-15-58L29-57L37 7Z'),
    move:tuft('M32 13C5-69-43-22-91-58Q-75-23-56-20L-76-19Q-43 20 32 13Z'),
    grow:tuft(leaf),
    free:tuft('M34 11C18-73-57-4-86-69C-95-3-32-17-22 15Z'),
    self:tuft('M-40 5Q-66-27-32-38C-29-77 21-64 23-36Q54-26 34 10L-6 24Z')+line('M-21-16C-3-47 24-13 1-10',cutPaper,8),
    passion:tuft(flame)+tuft('M-46 0L-56-42L-16-17Z')+shape('M-13 6Q-24-12-6-36Q-5-21 9-17L6-27Q22-6 6 5Z',cutPaper),
    change:tuft('M-36 9C-72-54-6-85 28-57Q52-19 8-21L4 13Z')+line('M6-3Q-28-13-13-37',cutPaper,9),
    courage:tuft('M-42 5L-45-50L-15-26L3-72L16-29L43-41L36 9L-12 24Z')
  };
}
function tailCuts(r) {
  const curl=d=>shape(d,r);
  const base=curl('M14-25C-33-12-49-5-71-32Q-84-20-79 0C-52 49-16 12 14 21Z');
  return {
    friend:base+tip(knot(r)),
    achieve:base+tip(group(medal(r),'scale(.72)')),
    wealth:base+tip(coin(r)),
    study:base+tip(group(pencil(r),'rotate(-24) scale(.8)')),
    courage:base+tip(shape('M14 19L-40-11L-4-15L-6-54L34-28Z',r)),
    self:base+tip(group(topCuts(r).self,'translate(0 10)')),
    love:curl('M19-21C-16-19-55-1-84-35Q-86-5-71 12C-47 28-13 17 18 19Z')+
      group(shape(heart,r),'translate(-86 -34) rotate(-13) scale(1.14)')+line('M-119-45Q-115-57-106-55',cutPaper,6),
    rise:curl('M15-20L-27-17L-31-53L-64-50L-67-82Q-127-85-103-19L-70-17L-68 13L10 20Z'),
    move:base+group(shape(wings,r),'translate(-48 -11)')+line('M-80-16L-110-28',cutPaper,7),
    grow:base+group(shape(leaf,r),'translate(-63 -12) rotate(-30)'),
    free:curl('M17-23C-61-5-78-100-159-50C-92-67-79 48 17 19Z')+line('M-49 0Q-79-23-85-31',cutPaper,7),
    passion:base+group(shape(flame,r),'translate(-63 -4) rotate(-43) scale(1.14)')+shape('M-52-7Q-80-6-91-39Q-80-27-69-31Z',cutPaper),
    change:curl('M11-26C-20-2-89-1-70-38C-42-88-105-109-134-63C-95-77-99-57-110-36C-139 33-66 48 12 18Z')
  };
}
function earCuts(r) {
  const onEar=piece=>group(piece,'translate(-7 4) rotate(-8)');
  return {
    health:onEar(ribbon+line('M-7-25Q-26-11-19 17M7-22Q-7-8-4 22',cutPaper,10)),
    friend:earring(line('M-34 23C-71-26 14-39 4 4C-5 43-51 3-7-14C46-36 52 24 22 27',soot,11)),
    love:earring(shape(heart,r)+line('M-29-12Q-25-23-17-20',cutPaper,6)),
    wealth:earring(coin(r)),
    achieve:earring(group(medal(r),'scale(.78)')),
    study:group(pencil(r),'translate(-8 -2) rotate(-39)'),
    job:earring(tag(r)),
    move:onEar(shape(wings,r)+line('M-36-7Q-60-12-78-28',cutPaper,7)),
    grow:group(shape(leaf,r),'rotate(-39)'),
    free:onEar(shape('M15-23C-55-11-47-72-127-19C-76-40-42 27 11 9Z',r)),
    self:earring(shape(disc,r)+line('M-12 9Q1 24 16 1',cutPaper,7)),
    passion:group(shape(flame,r),'rotate(-49)'),
    change:shape('M32 26Q-64 32-56-63Q-22-37 17-35L35 10Z',r)+shape('M-39-37Q-37 1 17 8Q-1-13-39-37Z',cutPaper),
    courage:onEar(line('M-10-21L-22 13M9-14L-3 21',soot,12))
  };
}
function breastCuts(r) {
  const dangle=body=>line('M-57-50Q-49-14-5 4Q35-4 52-47',cutPaper,7)+group(body,'translate(-4 23)');
  return {
    move:group(shape(wings,cutPaper),'translate(47 6)'),
    grow:group(shape(leaf,cutPaper),'translate(4 37)'),
    free:line('M-53-3Q-8-35 9-8T56-13M-45 18Q-13-4 11 12T43 8',cutPaper,9),
    passion:group(shape(flame,cutPaper),'translate(0 33)'),
    change:line('M-35-12L-10-38L20-10M-10-38L-6 16Q14 49 38 7',cutPaper,9),
    health:line('M-47 1L-24 0L-13-23L7 24L21 0L46-4',cutPaper,10),
    friend:group(knot(r),'scale(1.13)'),
    love:dangle(shape(heart,cutPaper)),
    wealth:dangle(coin(r)),
    achieve:medal(r),
    study:group(pencil(r),'rotate(-21)')+line('M-30 10L-24 43L23 44L30 1',cutPaper,7),
    job:group(tag(r),'rotate(-4) scale(1.27)')+line('M0-47L0-27',soot,12),
    rise:line('M-34 22L-1-2L36 17M-36-4L-3-30L36-10',cutPaper,11),
    self:shape('M-65-21Q-48 13-26-7Q-2 23 20-6Q48 12 63-25Q64 13 32 16Q23 56 4 67Q-12 56-18 35Q-48 43-52 14Q-64 3-65-21Z',cutPaper),
    courage:shape('M-37-37Q-6-32 2-42Q22-33 40-38Q48 22 2 47Q-38 30-37-37Z',cutPaper)+line('M-17-3L-3 14L21-14',soot,9)
  };
}
function footCuts(r) {
  const cuff=line('M-28-14Q4-6 30-15',cutPaper,10);
  return {
    health:ribbon+band+line('M-27 6L-45 14',soot,12),
    friend:cuff+group(knot(r),'translate(-28 1) rotate(-15) scale(.83)'),
    wealth:cuff+group(coin(r),'translate(-24 16) scale(.85)'),
    achieve:ribbon+group(ribbon,'rotate(24)')+line('M-38 1L28-5',cutPaper,17),
    study:cuff+shape('M-32-16L-70-9L-64 65L-43 45L-21 61Z',soot),
    job:cuff+group(tag(r),'translate(-22 9) scale(.8)'),
    rise:line('M-31 11L-1-6L27 11M-30-12L0-30L26-14',cutPaper,10),
    move:shape(wings,r)+shape('M-10-10Q-60-8-87-73Q-13-48 3-4Z',r)+line('M-15-5L-75-38M-26 6L-58-4',cutPaper,8),
    grow:group(shape(leaf,r),'translate(-17 8) rotate(-41) scale(.87)')+cuff,
    free:shape('M19-5C-57-74-51 22-121-7Q-87 39-44 9Q-17-4 1 13Z',r)+cuff,
    self:cuff+line('M-31 2Q-24 32-9 11Q3 39 14 10Q26 26 31 5',cutPaper,9),
    passion:group(shape(flame,r),'translate(-18 7) rotate(-35) scale(.96)')+cuff,
    change:cuff+shape('M-16-16Q-83-57-66-6L-36 4Q-68 7-85 50Q-30 50-13 17Z',soot),
    courage:line('M-27-19L32 9M-27 10L24-18',soot,13)
  };
}

// Book and bookmark are a deliberate last resort when the torso and tail are covered.
function bookmarkCuts(r) {
  return {
    health:band,friend:knot(r),love:group(shape(heart,cutPaper),'scale(.6)'),wealth:coin(r),
    achieve:group(medal(r),'scale(.85)'),job:tag(r),rise:footCuts(r).rise,
    move:shape(wings,cutPaper),grow:shape(leaf,cutPaper),
    free:line('M-46-8Q-25-37 2-10T46-6M-46 15Q-25-13 2 12T46 16',cutPaper,9),
    self:breastCuts(r).self,passion:shape(flame,cutPaper),
    change:shape('M-36-36L35 36L36-35Z',cutPaper),courage:breastCuts(r).courage
  };
}

export function detailPath(pin,code,r,pose,side) {
  if (pin==='crest' && code==='free' && pose==='grow') return group(topCuts(r).free,'scale(-1 1)');
  if (pin==='ankle' && code==='love') return group(shape(heart,cutPaper),'scale(.52)');
  if (pin==='sprig') return clover(pose==='free');
  if (pin==='gaze') {
    if (code==='courage') return line('M-29-29Q-6-29 25-10',soot,12);
    if (code==='change' && side===1) return '';
    return line(code==='free'?'M-26-7Q-5 24 25-8':'M20-15L-20 0L23 12',soot,10);
  }
  const cuts={crest:topCuts,ear:earCuts,breast:breastCuts,tail:tailCuts,ankle:footCuts,book:bookmarkCuts};
  const d=cuts[pin](r)[code];
  if (!d) throw Error('Unknown cut '+code+'/'+pin);
  return d;
}
