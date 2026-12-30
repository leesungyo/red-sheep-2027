// Layout coordinates in the 1200 × 1020 SVG. Each pin is [x, y, scale, rotation, mirrorX].
// Missing pins protect a gesture or a covered body part. Linked figures use paired pins.
// A sprig grows from the given point toward local -Y. Tail tips grow toward local -X.
export const pins = {
  health: {
    crest:[719,169,.94,7], ear:[599,162,.94,-9], tail:[522,655,.98],
    breast:[639,423,1.12,8], ankle:[488,802,.99,16], sprig:[348,202,.99,-22]
  },
  friend: {
    crest:[[479,166,.87,7],[727,162,.87,-7,-1]],
    ear:[[349,209,.9,9],[862,220,.9,-9,-1]],
    tail:[[281,578,.79,6],[923,578,.79,-6,-1]],
    breast:[[423,383,.83,-9],[780,383,.83,9,-1]],
    ankle:[[367,805,.86,-14],[837,805,.86,14,-1]],
    sprig:[599,456,1.01,4]
  },
  love: {
    crest:[537,204,.82,-4], ear:[413,225,.87,6], tail:[336,659,.91,24],
    breast:[487,485,.88,23], ankle:[250,850,1,72],
    gaze:[569,265,.9,26], sprig:[971,355,.94,-31]
  },
  wealth: {
    crest:[578,126,1.05,-6], ear:[366,226,1,9], breast:[572,420,1.22,-9],
    ankle:[370,729,1,10], gaze:[[544,241,1.12,10],[657,211,.84,-26,-1]],
    sprig:[933,665,1.02,17]
  },
  achieve: {
    crest:[639,188,.92,-1], ear:[489,241,.97,10], tail:[232,542,1.04,5],
    breast:[583,488,1.13,14], ankle:[222,746,1.03,17], gaze:[691,260,1,22],
    sprig:[906,307,.91,15]
  },
  study: {
    crest:[730,166,1,8], ear:[561,98,.93,30], ankle:[340,872,.92,131],
    book:[798,561,.92,-9], sprig:[798,558,.9,171]
  },
  job: {
    crest:[619,91,.81,-4], ear:[445,165,.91,7], tail:[540,706,.79,-7],
    ankle:[580,858,.9,0], sprig:[554,426,.78,-9]
  },
  rise: {
    crest:[899,122,.83,2], ear:[756,146,.97,-6], tail:[311,362,1.08,5],
    ankle:[238,640,.91,15], sprig:[866,739,.96,12]
  },
  move: {
    crest:[862,158,.89,8], ear:[742,177,.98,6], tail:[532,591,.92,15],
    breast:[721,381,1.08,20], ankle:[337,799,1.03,79], gaze:[884,230,.91,24],
    sprig:[124,545,1,-18]
  },
  grow: {
    crest:[714,98,.68,17], ear:[625,68,.73,35], tail:[534,435,.8,4],
    breast:[607,281,.96,9], ankle:[538,806,.89,2], sprig:[416,335,.83,-27]
  },
  luck: {
    crest:[773,262,.84,7], ear:[656,255,.92,-4], tail:[248,339,1,7],
    breast:[611,411,1.01,12], ankle:[207,703,1,11]
  },
  free: {
    crest:[350,291,.86,-14], ear:[187,385,.94,5], tail:[479,683,.88,-10],
    breast:[438,505,1.06,-38], ankle:[953,736,.99,-63],
    sprig:[846,512,.88,13]
  },
  self: {
    crest:[[536,194,1.05,4],[867,504,.68,14]],
    ear:[[391,324,.96,6],[983,565,.81,-8,-1]],
    ankle:[806,900,.79,7], breast:[523,609,1.4,7],
    sprig:[[420,321,.81,-27],[934,555,.67,26,-1]]
  },
  passion: {
    crest:[933,141,1.05,6], ear:[767,155,1.1,8], tail:[283,390,1.24,9],
    breast:[701,360,1.28,22], ankle:[177,676,1.16,19], gaze:[954,236,1.15,36],
    sprig:[236,375,1.26,-33]
  },
  change: {
    crest:[733,152,.65,-17,-1], ear:[857,182,.71,-3,-1], tail:[859,486,.69,-2,-1],
    breast:[788,349,.91,-8], ankle:[818,594,.77,-2,-1], gaze:[750,183,.64,-9,-1],
    sprig:[950,664,.87,14]
  },
  courage: {
    crest:[592,119,1.03,2], ear:[399,231,1.09,5], tail:[518,663,1,5],
    breast:[608,430,1.21,-6], ankle:[419,815,1.14,34],
    sprig:[566,136,.82,-9]
  }
};

// A sprig can share a prop but never compete with the feature that carries it.
export const sharesSpace = {self:'ear',study:'book',passion:'tail',courage:'crest'};
export const dye = {job:'#e60b34',rise:'#da0e34',free:'#d50527',self:'#db0626'};
