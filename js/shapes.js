import {motifs} from './motifs.js';
import {variation} from './model.js';

// The print has a native 1536 x 1024 design grid. Each pose shares the same
// head, chest and haunches. Only the joints and the contact points change.
export const paper='#f8f9fd',black='#1b191c',red='#e51838';
const back='M327 351C342 249 446 150 593 151C671 151 726 171 771 219C812 263 847 279 913 249C971 222 997 292 1050 230L1139 332C1122 364 1146 380 1149 421Q1152 449 1103 465Q1066 482 1125 489L1046 510Q1003 504 1021 543L892 617C818 707 712 584 646 567C578 545 548 589 507 584L394 503Q380 425 329 472L310 401Q312 373 327 351Z';
const head='M1007 259Q1038 235 1099 213C1148 163 1245 137 1305 180C1408 287 1290 301 1324 407Q1328 431 1308 442C1286 463 1244 423 1228 407C1210 390 1175 406 1143 343Q1133 331 1134 363L1038 349Z';
const nearEar='M1111 218C1049 196 984 122 1012 84C1029 51 1086 98 1130 98C1184 97 1198 135 1229 171L1179 237Z';
const farEar='M1293 192Q1323 148 1361 139C1403 130 1451 84 1434 145Q1422 206 1335 229Z';
const ear='M1053 112Q1118 152 1138 151Q1178 181 1182 213Q1178 217 1160 198Q1081 178 1053 112Z';
const tail='M391 341Q348 344 310 354C210 382 176 272 231 218C249 198 269 205 271 231C275 269 302 259 321 274Q354 297 406 241Z';
const poses=[
  // Gather
  ['M373 392Q243 453 241 560Q246 641 425 607Q494 625 446 697Q386 794 454 792Q535 775 552 627Q550 555 449 542Z',
   'M402 463Q321 494 288 602Q256 647 232 699Q207 781 252 755L374 658Q466 643 504 527Z',
   'M943 490Q957 604 1094 663Q1162 694 1059 730Q1000 779 1074 791Q1186 759 1216 700Q1232 635 1086 509Z',
   'M1124 416Q1084 475 1206 490Q1300 500 1267 590Q1201 698 1192 622Q1224 549 1139 554L1001 529Z'],
  // Full leap
  ['M341 389C287 485 172 438 161 548Q160 651 118 669C78 687 65 820 117 790C135 776 147 732 175 721C209 708 224 581 276 564C338 548 397 614 473 493L490 419Z',
   'M465 457C530 556 277 555 252 699C244 752 268 787 227 819C212 832 168 849 165 887C162 955 207 959 244 888C278 824 343 816 363 745Q376 658 448 660C559 650 536 569 623 558L561 455Z',
   'M883 521Q854 614 900 636C987 671 1047 607 1090 688C1112 726 1080 793 1138 814C1193 833 1176 675 1144 644Q1100 568 1049 558Q1009 553 1017 522Z',
   'M1068 468C1100 514 1177 442 1212 509Q1222 532 1252 565C1294 624 1243 735 1198 653Q1182 569 1129 552Q1040 495 1026 515L1008 483Z'],
  // Land on the forefeet
  ['M404 384Q360 461 218 449Q142 438 153 349Q136 309 96 353Q31 473 195 536Q317 603 479 502Z',
   'M439 429Q397 568 315 587Q227 601 158 536Q81 504 98 586Q123 667 264 679Q437 727 567 508Z',
   'M871 520Q826 613 940 683Q981 754 973 878C925 956 1065 950 1055 863L1067 531Z',
   'M1046 475Q1088 563 1171 630Q1267 707 1235 847Q1251 921 1302 858Q1331 704 1268 596Q1178 486 1128 425Z']
];
const legs=['hind-far','hind-near','front-near','front-far'];
// Each entry is one editable path in a local coordinate system.
// This is shared by SVG, card rasterization and all three dance poses.
export function parts(pose=1,ids=[],seed=1) {
  const random=variation(seed), result=[];
  const add=(id,d,fill=red,matrix)=>result.push({id,d,fill,matrix});
  const local=(x,y,k,a,cx=50,cy=50)=>{
    const c=k*Math.cos(a),s=k*Math.sin(a);
    return [c,s,-s,c,x-c*cx+s*cy,y-s*cx-c*cy];
  };
  function wish(id,x,y,size,angle,color) {
    const [shape,detail]=motifs[id];
    const m=local(x,y,size/100,angle);
    add('wish-'+id,shape,color,m);
    if(detail) add('detail-'+id,detail,paper,m);
  }
  poses[pose].forEach((d,i)=>add(legs[i],d));
  add('torso',back);
  if(ids.length) {
    add('tail-base','M440 355Q250 459 125 232Q239 305 426 270Z');
    wish(ids[0],161,194,350+random()*38,-.24+random()*.33,red);
    const anchors=[[804,52,207],[1445,607,178],[663,841,162],[-12,705,126]];
    ids.slice(1).forEach((id,i)=>{
      const [x,y,size]=anchors[i];
      wish(id,x+random()*18-9,y+random()*20-10,size,random()*.52-.26,i%2?red:black);
    });
  } else add('tail',tail);
  const m=pose===1?null:local(1100,320,1,[.12,0,.09][pose],1100,320);
  add('ear-far',farEar,red,m);add('face',head,red,m);add('ear-near',nearEar,red,m);
  add('ear-inner',ear,paper,m);
  add('eye','M1234 279Q1286 284 1280 337Q1235 326 1234 279Z',paper,m);
  add('pupil','M1266 304Q1278 306 1274 334L1262 329Q1257 317 1266 304Z',black,m);
  add('nose','M1296 420Q1300 415 1309 423L1323 422Q1320 444 1301 445Z',black,m);
  return result;
}
