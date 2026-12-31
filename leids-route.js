'use strict';

// Compressed Voorburg–Leidschendam district, with a continuous southern road to Delft.
const leidsBounds=[{left:2530,right:3150,north:-265,south:1320},{left:2060,right:3150,north:1320,south:2230}];
const leidsVliet={left:2720,right:2750,north:-265,south:1350};
const leidsSouthWater={left:2120,right:2750,north:1320,south:1350};
const leidsLake={left:2890,right:3060,north:85,south:230};
const leidsWater=[leidsVliet,leidsSouthWater,leidsLake];
const leidsBridges=[
  {left:2720,right:2750,north:-55,south:-35},
  {left:2720,right:2750,north:35,south:55},
  {left:2720,right:2750,north:690,south:710},
  {left:2720,right:2750,north:990,south:1010},
  {left:2438,right:2462,north:1320,south:1350},
  {left:2638,right:2662,north:1320,south:1350}
];
const leidsMall={left:2540,right:2640,north:50,south:185};
const leidsDam={left:2550,right:2720,north:-100,south:10};
const leidsLock={left:2695,right:2780,north:-85,south:70};
const leidsHeren={left:2590,right:2690,north:510,south:620};
const leidsHofwijck={left:2540,right:2640,north:665,south:745};
const leidsStation={left:2540,right:2635,north:790,south:875};
const leidsPark={left:2545,right:2660,north:275,south:400};
const leidsVlietland={left:2860,right:3135,north:15,south:305};
const leidsPump=makeRijswijkCircuit({x:2600,z:338,rx:41,rz:32,width:.14,rollers:25,name:'Vreugd en Rust'});
const leidsPumpStart={x:leidsPump.x+leidsPump.rx,z:leidsPump.z,heading:Math.PI,speed:5.7};
const leidsStart={x:2460,z:455,heading:Math.PI/2};
const leidsDelftStart={x:2290,z:2410,heading:0,speed:5};
const leidsHerenStart={x:2647,z:551,heading:Math.PI,speed:5};
const leidsMallStart={x:2625,z:78,heading:Math.PI,speed:5};
const leidsDamStart={x:2660,z:-84,heading:Math.PI,speed:5};
const leidsStationStart={x:2617,z:800,heading:Math.PI,speed:5};
const leidsRailStart={x:2712,z:90,heading:Math.PI,speed:5};
const leidsLakeStart={x:2940,z:30,heading:Math.PI/2,speed:5};
const leidsLoopNorth=[
  [2460,455],[2500,455],[2530,455],[2580,500],[2620,540],[2660,570],[2685,520],[2685,420],[2685,340],
  [2650,250],[2650,170],[2650,90],[2680,20],[2685,-45],[2735,-45],[2780,-45],[2850,0],[2940,30],
  [3090,60],[3100,150],[3100,245],[3060,270],[2960,270],[2875,270],[2800,320],[2770,400],[2770,500],
  [2770,600],[2770,700],[2735,700],[2680,700],[2640,750],[2600,820],[2580,900],[2520,935],[2470,935],[2415,930]
];
const leidsLoopReturn=[[2415,890],[2390,850],[2355,820],[2315,805],[2275,805],[2235,805],[2195,785],[2185,750],
  [2185,710],[2175,670],[2175,630],[2175,590],[2195,555],[2235,540],[2275,540],[2315,540],[2355,540],
  [2390,560],[2425,590],[2450,570],[2460,535],[2460,495],[2460,455]];
const leidsLoopAnchors=[...leidsLoopNorth,...leidsLoopReturn];
const leidsLoopPath=westsideDensify(leidsLoopAnchors,27);
const leidsLoopGates=segbroekCheckpoints(leidsLoopPath,{'2530,455':'Voorburg link','2660,570':'Herenstraat','2685,340':'Vreugd en Rust',
  '2650,90':'Mall','2685,-45':'Damlaan','2735,-45':'Sluis Leidschendam','3090,60':'Vlietland','2770,700':'Vliet crossing',
  '2640,750':'Hofwijck','2600,820':'Station Voorburg','2415,930':'Ypenburg','2185,710':'ADO-stadion','2460,455':'Leidschenveen'});
const leidsDelftAnchors=[[2290,2410],[2290,2370],[2290,2310],[2290,2230],[2290,2180],[2290,2080],[2290,1980],
  [2340,1880],[2390,1760],[2430,1640],[2450,1510],[2450,1400],[2450,1335],[2450,1270],[2460,1270],[2525,1270],
  [2580,1200],[2590,1100],[2590,1000],[2590,910],[2600,820],[2640,750],[2680,700],[2685,640],[2660,570],
  [2685,520],[2685,420],[2685,340],[2650,250],[2650,170],[2650,90],[2680,20],[2685,-45],[2735,-45],[2780,-45]];
const leidsDelftPath=westsideDensify(leidsDelftAnchors,27);
const leidsDelftGates=segbroekCheckpoints(leidsDelftPath,{'2290,2230':'Delft link','2290,2080':'Rijswijk junction',
  '2450,1335':'Vliet bridge','2590,1000':'Voorburg south','2600,820':'Station Voorburg','2640,750':'Hofwijck',
  '2660,570':'Herenstraat','2685,340':'Vreugd en Rust','2650,90':'Mall','2735,-45':'Sluis Leidschendam','2780,-45':'Leidschendam finish'});
const leidsLakePath=westsideDensify([[2940,30],[3090,60],[3100,150],[3100,245],[3060,270],[2960,270],
  [2875,270],[2875,150],[2875,55],[2940,30]],26);
const leidsLakeGates=segbroekCheckpoints(leidsLakePath,{'3100,245':'Lake bend','2875,150':'Waterfront'});
const leidsRailSections=[[[2712,100],[2712,360]],[[2712,367],[2712,660]]];
const leidsRailPath=westsideDensify([[2712,90],...leidsRailSections.flat(),[2712,670]],27);
const leidsRailGates=segbroekCheckpoints(leidsRailPath,{'2712,360':'Canal rail gap','2712,670':'Voorburg finish'});
const leidsRamps=[{x:2630,z:594,w:5.7,d:8,h:1.13,dir:-1},{x:2628,z:154,w:6,d:8,h:1.2,dir:-1},
  {x:2637,z:-30,w:5.4,d:8,h:1.1,dir:-1},{x:2605,z:853,w:5.5,d:8,h:1.12,dir:-1}];
for(const r of leidsRamps)r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;
const leidsSpots={
  voorburgHeren:{name:'Voorburg · Herenstraat',spawn:leidsHerenStart},
  voorburgHofwijck:{name:'Huygens Hofwijck',spawn:{x:2600,z:725,heading:0}},
  voorburgStation:{name:'Station Voorburg',spawn:leidsStationStart},
  voorburgPark:{name:'Vreugd en Rust · Pumptrack',spawn:leidsPumpStart},
  leidsMall:{name:'Mall of the Netherlands',spawn:leidsMallStart},
  leidsDamlaan:{name:'Damlaan',spawn:leidsDamStart},
  leidsSluis:{name:'Sluis Leidschendam',spawn:{x:2697,z:-45,heading:Math.PI/2}},
  leidsVliet:{name:'Vliet Grindroute',spawn:leidsRailStart},
  leidsVlietland:{name:'Vlietland',spawn:leidsLakeStart},
  leidsPolder:{name:'Delft · Vlietpolder',spawn:{x:2390,z:1760,heading:0}},
  leidsRijswijkLink:{name:'Rijswijk · Vliet link',spawn:{x:2120,z:2070,heading:Math.PI/2}},
  leidsZuid:{name:'Voorburg Zuid',spawn:{x:2590,z:1100,heading:0}}
};
function leidsInside(b,x,z){return x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;}
function leidsLandAt(x,z){return leidsBounds.some(b=>leidsInside(b,x,z));}
function leidsWaterAt(x,z){return leidsWater.some(b=>leidsInside(b,x,z))&&!leidsBridges.some(b=>leidsInside(b,x,z));}
function leidsPumpAt(x,z){return Math.abs(leidsPump.offset(x,z))<leidsPump.width;}
function leidsPlace(x,z){
  if(!leidsLandAt(x,z))return null;
  if(leidsInside(leidsLock,x,z))return 'Sluis Leidschendam';
  if(leidsInside(leidsDam,x,z))return 'Damlaan';
  if(leidsInside(leidsMall,x,z))return 'Mall of the Netherlands';
  if(leidsInside(leidsPark,x,z))return 'Vreugd en Rust · Pumptrack';
  if(leidsInside(leidsHeren,x,z))return 'Voorburg · Herenstraat';
  if(leidsInside(leidsHofwijck,x,z))return 'Huygens Hofwijck';
  if(leidsInside(leidsStation,x,z))return 'Station Voorburg';
  if(leidsInside(leidsVlietland,x,z))return 'Vlietland';
  if(x>=2698&&x<=2775&&z>70&&z<690)return 'Vliet Grindroute';
  if(z>1950&&x<2230)return 'Rijswijk · Vliet link';
  if(z>1350)return 'Delft · Vlietpolder';
  if(z>=875)return 'Voorburg Zuid';
  return z<260?'Leidschendam':'Voorburg';
}
function leidsSurface(x,z){
  if(leidsWaterAt(x,z))return -8;
  if(leidsPumpAt(x,z))return leidsPump.height(x,z);
  for(const r of leidsRamps)if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2)return r.height(z);
  return 0;
}
const leidsRoadPaths=[leidsLoopAnchors,leidsDelftAnchors,leidsLakePath,
  [[1955,1979],[1955,2040],[2000,2070],[2060,2070],[2120,2070],[2220,2050],[2290,2080]],
  [[2640,750],[2650,900],[2650,1000],[2650,1100],[2650,1200],[2650,1335],[2650,1400],[2530,1510],[2450,1510]],
  [[2650,90],[2625,78]],[[2660,570],[2647,551]],[[2640,750],[2600,725]],[[2600,820],[2617,800]],
  [[2685,-45],[2660,-84]],[[2680,20],[2695,45],[2735,45],[2770,45],[2850,0]],
  [[2650,1000],[2720,1000],[2750,1000],[2810,1000],[2810,700],[2770,700]],
  [[2685,340],[2655,338],[2641,338]],[[2712,90],[2712,360],[2712,660],[2685,690]],
  [[2120,2070],[2120,2160],[2120,2230],[2120,2300],[2100,2370]]
];
function leidsRoadAt(x,z,radius=8){return leidsRoadPaths.some(path=>industrialPathNear(path,x,z,radius));}
function leidsRoadHeight(x,z){
  if(leidsLandAt(x,z))return leidsSurface(x,z);
  if(delftLandAt(x,z))return delftSurface(x,z);
  if(rijswijkLandAt(x,z))return rijswijkSurface(x,z);
  if(eastsideLandAt(x,z))return eastsideSurface(x,z);
  return 0;
}

function addLeidsDistrict(mesh,solids,rails,lamps){
  const paint='f4b783',stone='e1d3b8';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const box=(x,z,w,d,h,c)=>{trim(x,h/2,z,w,h,d,c);solids.push({x,z,w,d,base:0,top:h});};
  const rail=(name,a,b,c='e6d8b7',base=0)=>{
    mesh.tube(a,b,.055,.055,c,7);
    const length=Math.hypot(b[0]-a[0],b[2]-a[2]);
    for(let d=2;d<length;d+=5){const [x,y,z]=a.map((v,k)=>lerp(v,b[k],d/length));mesh.tube([x,Math.min(base,y),z],[x,y,z],.05,.043,'777a84',6);}
    rails.push(makeRail([a,b],name));
  };
  const lamp=(x,z)=>{mesh.tube([x,0,z],[x,3.8,z],.08,.055,'56667e',6);trim(x,3.8,z,.45,.25,.36,'ffe1a4');trim(x,3.97,z,.54,.11,.44,'56667e');lamps.push([x,3.66,z]);};
  const tree=(x,z,i,scale=1)=>{
    const h=(4.5+i%4*.7)*scale;mesh.tube([x,0,z],[x+.1,h,z],.19*scale,.09*scale,'806b59',6);
    mesh.ellipsoid(x,h+.5*scale,z,2*scale,2.4*scale,1.9*scale,i%2?'719983':'a1b47e',9,5);
    mesh.ellipsoid(x+.7*scale,h+.7*scale,z+.3*scale,1.1*scale,1.3*scale,1.15*scale,'9eb88c',7,4);
    solids.push({x,z,w:.4*scale,d:.4*scale,base:0,top:h});
  };
  const gable=(x,z,w,d,h,rise,c)=>{
    const a=[x-w/2,h,z-d/2],b=[x+w/2,h,z-d/2],f=[x+w/2,h,z+d/2],g=[x-w/2,h,z+d/2],p=[x,h+rise,z-d/2],q=[x,h+rise,z+d/2];
    mesh.tri(a,p,b,c);mesh.tri(g,f,q,c);mesh.quad(a,g,q,p,c);mesh.quad(b,p,q,f,c);
  };
  const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','101','101','111'],Q:['111','101','101','111','001'],Y:['101','101','010','010','010']};
  const label=(text,x,y,z,facing=1,cell=.15,back='6b6e8f',board=true)=>{
    const w=(text.length*4-1)*cell;if(board)trim(x,y,z,w+.6,cell*7.7,.18,back);
    const at=(u,v)=>[x+u*facing,y+v,z+facing*.102];
    for(let i=0;i<text.length;i++)for(let j=0;j<5;j++)for(let k=0;k<3;k++){
      if(glyphs[text[i]]?.[j]?.[k]!=='1')continue;
      const u=-w/2+(4*i+k)*cell,v=2.5*cell-j*cell;
      mesh.quad(at(u,v),at(u,v-cell*.88),at(u+cell*.88,v-cell*.88),at(u+cell*.88,v),'f6e8cd',0,true);
    }
    return w;
  };
  const sign=(text,x,z)=>{const w=label(text,x,2.4,z);label(text,x,2.4,z,-1,.15,'6b6e8f',false);
    for(const side of [-.35,.35])mesh.tube([x+w*side,0,z],[x+w*side,1.8,z],.06,.06,'606d73',5);};
  const tile=(b,c='c5b6ae')=>{
    rect(b.left,b.right,b.north,b.south,.034,c);
    for(let x=b.left;x<b.right;x+=5)rect(x,x+.05,b.north,b.south,.04,'a9a3a1');
    for(let z=b.north;z<b.south;z+=5)rect(b.left,b.right,z,z+.05,.04,'a9a3a1');
  };
  for(const b of leidsBounds){
    const xs=[...new Set([b.left,b.right,...leidsWater.flatMap(w=>[w.left,w.right]).filter(x=>x>b.left&&x<b.right)])].sort((a,b)=>a-b);
    const zs=[...new Set([b.north,b.south,...leidsWater.flatMap(w=>[w.north,w.south]).filter(z=>z>b.north&&z<b.south)])].sort((a,b)=>a-b);
    for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
      const l=xs[i-1],r=xs[i],n=zs[j-1],s=zs[j];
      if(!leidsWater.some(w=>leidsInside(w,(l+r)/2,(n+s)/2)))rect(l,r,n,s,-.022,b.north>=1320?'92aa8a':'b0afa1');
    }
  }
  for(const w of leidsWater){
    rect(w.left,w.right,w.north,w.south,-1.45,'548daa',1);
    for(const [a,b] of [[[w.left,w.north],[w.right,w.north]],[[w.left,w.south],[w.right,w.south]],[[w.left,w.north],[w.left,w.south]],[[w.right,w.north],[w.right,w.south]]])
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'929f9d',0,true);
  }
  for(const [i,b] of leidsBridges.entries()){
    rect(b.left,b.right,b.north,b.south,.024,'c5b6a2');
    if(i<4){for(const z of [b.north+.25,b.south-.25])rail('Leids_Bridge_'+i+'_'+z,[b.left+.25,.65,z],[b.right-.25,.65,z]);}
    else for(const x of [b.left+.25,b.right-.25])rail('Leids_Bridge_'+i+'_'+x,[x,.65,b.north+.25],[x,.65,b.south-.25]);
  }
  for(const x of [2718,2752])for(const [i,[n,s]] of [[-262,-58],[-32,32],[58,687],[713,987],[1013,1316]].entries())
    rail('Leids_Canal_'+x+'_'+i,[x,.66,n],[x,.66,s],'d7c8aa');
  // Two lock bridges, canal walls, operating-house silhouettes and lock gates.
  for(const z of [-72,72]){
    trim(2727,0,z,14,.85,.7,'6e7c86');trim(2743,0,z,14,.85,.7,'6e7c86');
    for(const x of [2721,2749]){trim(x,1.5,z,1.5,3,1.5,'e6d4bb');trim(x,3.1,z,1.8,.22,1.8,'9e7a70');}
    mesh.tube([2722,3,z],[2735,.4,z],.09,.09,'594e54',7);mesh.tube([2748,3,z],[2735,.4,z],.09,.09,'594e54',7);
  }
  for(const [x,z] of [[2704,-72],[2766,62]]){box(x,z,10,9,5.2,'bd9b86');gable(x,z,10.6,9.6,5.2,2.3,'738095');trim(x,2.7,z+4.62,3.5,2,.15,'79a0b1');}
  sign('SLUIS LEIDSCHENDAM',2696,-62);sign('DAMLAAN',2650,-94);
  tile(leidsDam,'cdb8a6');
  box(2595,-52,25,24,10,'bc9a86');gable(2595,-52,26,25,10,5,'787a92');
  box(2595,-64,10,10,17,'b78c79');mesh.tube([2595,17,-64],[2595,25,-64],5,.05,'667d8f',8);
  rail('Leids_Dam_Rail',[2660,.65,-73],[2660,.65,-39]);box(2608,-13,15,1.5,.42,'9c9ead');rail('Leids_Dam_Ledge',[2600.5,.56,-13],[2615.5,.56,-13]);
  // The modern shopping plaza, a curved canopy, illuminated windows and ledges.
  tile(leidsMall,'c4c6c8');
  box(2580,118,62,70,13,'d8d5cc');trim(2580,13.4,118,64,.8,72,'8297b4');
  for(let i=0;i<12;i++){
    const z=86+i*5.7;trim(2611.15,5.8,z,.25,9.1,4.7,i%3===0?'879eb8':'6d8fa9');
    trim(2612.3,10.8,z,2.7,.5,5.5,'e6d6c6');
  }
  label('MALL OF THE NETHERLANDS',2580,10.5,153.3,1,.20,'607d9a');sign('MALL',2631,71);
  rail('Leids_Mall_Rail',[2625,.65,93],[2625,.65,143]);box(2623,166,19,1.4,.42,'9aabc0');rail('Leids_Mall_Ledge',[2613.5,.56,166],[2632.5,.56,166]);
  // Huygenskwartier: historic shopping street, church and canal-side gabled homes.
  tile(leidsHeren,'d0baa7');sign('HERENSTRAAT',2605,522);
  box(2610,570,19,27,11,'b48673');gable(2610,570,20,28,11,5,'797c91');
  box(2610,555,10,10,20,'c2a38e');mesh.tube([2610,20,555],[2610,29,555],5,.04,'697d8b',8);
  for(const z of [563,570,578]){trim(2619.6,6.2,z,.17,4.3,2.2,'dbc2a6');trim(2619.7,6.2,z,.10,3.6,1.6,'6f8fa3');}
  rail('Leids_Heren_Rail',[2647,.66,565],[2647,.66,602]);box(2613,610,18,1.45,.42,'8da0b2');rail('Leids_Heren_Ledge',[2604,.55,610],[2622,.55,610]);
  // Hofwijck inspired by the Huygens country house and formal garden.
  rect(leidsHofwijck.left,leidsHofwijck.right,leidsHofwijck.north,leidsHofwijck.south,.004,'8eaa86');
  box(2586,690,25,19,10,'dbb99c');gable(2586,690,26,20,10,4.8,'778299');
  for(const x of [2578,2586,2594])for(const y of [2.4,6.4])trim(x,y,699.6,2.3,2.6,.18,'6c879f');
  for(const side of [-1,1]){rect(2586+side*25-7,2586+side*25+7,702,735,.015,'6a957b');
    trim(2586+side*25,.38,710,12,.76,.9,'599278');trim(2586+side*25,.38,728,12,.76,.9,'599278');}
  sign('HOFWIJCK',2582,720);
  // Station plaza and platform-style rail furniture.
  tile(leidsStation,'c7c0ba');box(2565,825,33,26,9,'a7b2c1');trim(2565,9.25,825,34,.5,27,'6e89a6');
  for(let x=2552;x<2581;x+=5.8)trim(x,4.45,838.15,4.9,6.6,.2,'789cae');
  label('STATION VOORBURG',2565,7.8,838.4,1,.20,'617d90');rail('Leids_Station_Rail',[2617,.66,813],[2617,.66,863]);
  sign('STATION VOORBURG',2597,794);
  // Fictional banked pumptrack in the park, with a perimeter path and trees.
  rect(leidsPark.left,leidsPark.right,leidsPark.north,leidsPark.south,.004,'86a48a');
  const p=leidsPump;
  for(let i=0,steps=p.rollers*12;i<steps;i++)for(let j=0;j<12;j++){
    const a=i*tau/steps,b=(i+1)*tau/steps,u=lerp(-p.width,p.width,j/12),v=lerp(-p.width,p.width,(j+1)/12);
    const pt=(angle,o)=>{const [x,z]=p.point(angle,o);return [x,p.height(x,z)+.012,z];};
    mesh.quad(pt(a,u),pt(b,u),pt(b,v),pt(a,v),j===0||j===11?'c4b498':j===1||j===10?'a2d0b4':'727f91');
  }
  for(let i=0;i<96;i++){
    const pt=angle=>{const [x,z]=p.point(angle,.025);return [x,p.height(x,z)+.03,z];};
    mesh.tube(pt(i*tau/96),pt((i+1)*tau/96),.035,.035,'f3dfae',5);
  }
  sign('VREUGD EN RUST',2600,285);
  for(const [i,[x,z]] of [[2555,282],[2645,282],[2553,387],[2650,392],[2600,338]].entries())tree(x,z,i,1.05);
  // Lakeside trail and reed-lined water, with dense trees kept clear of riding lanes.
  for(const [l,r,n,s] of [[2860,3135,15,85],[2860,2890,85,230],[3060,3135,85,230],[2860,3135,230,305]])rect(l,r,n,s,.004,'84a78b');
  sign('VLIETLAND',2950,42);
  for(let i=0;i<85;i++){
    const x=2865+(i*83%265),z=18+(i*61%282);
    if(!leidsWaterAt(x,z)&&!leidsRoadAt(x,z,11)){tree(x,z,i,.84+i%3*.15);if(i%6===0)lamp(x+3,z);}
  }
  for(const [i,path] of leidsRailSections.entries())rail('Leids_Vliet_'+i,[path[0][0],.66,path[0][1]],[path[1][0],.66,path[1][1]],'f1d8ae');
  sign('VLIET GRIND',2703,105);
  // South link through an original polder landscape with agricultural buildings and a windmill.
  for(const [l,r,n,s] of [[2110,2240,1400,1690],[2250,2370,1480,1670],[2500,2630,1710,1900],[2700,3070,1450,2180]]){
    rect(l,r,n,s,.004,'a6b786');for(let z=n+9;z<s-4;z+=13)rect(l+3,r-3,z,z+1,.011,'b5c293');
  }
  const millX=2380,millZ=1925;
  mesh.tube([millX,0,millZ],[millX,13,millZ],5.4,3.1,'b7a089',8);mesh.tube([millX,13,millZ],[millX,17,millZ],3.7,.05,'757b93',8);
  solids.push({x:millX,z:millZ,w:8,d:8,base:0,top:13});
  for(let i=0;i<4;i++){
    const a=Math.PI/4+i*Math.PI/2,dx=Math.cos(a),dy=Math.sin(a),z=millZ-4.1;
    mesh.tube([millX,10,z],[millX+dx*10,10+dy*10,z],.12,.10,'786d65',6);
    mesh.quad([millX+dx*2,10+dy*2,z],[millX+dx*9,10+dy*9,z],[millX+dx*9-dy*1.65,10+dy*9+dx*1.65,z],[millX+dx*2-dy*1.65,10+dy*2+dx*1.65,z],'e7d6b7',0,true);
  }
  sign('DELFT',2280,2205);sign('RIJSWIJK',2110,2058);sign('VOORBURG',2440,1370);sign('DEN HAAG',2541,445);sign('VOORBURG',2472,444);sign('LEIDSCHENDAM',2280,2280);sign('VOORBURG',2002,2058);
  for(let i=0;i<68;i++){
    const x=2080+(i*137%1035),z=1370+(i*91%820);
    if(!leidsRoadAt(x,z,16)&&!leidsWaterAt(x,z)&&Math.hypot(x-millX,z-millZ)>14)tree(x,z,i,1.10);
  }
  // Gabled and modern buildings in the two town districts.
  const home=(x,z,i)=>{
    const w=12,d=14,h=8+i%4*1.6,c=['c28e78','cbb0a0','a98683','d6b699','aab3b7'][i%5];
    box(x,z,w,d,h,c);gable(x,z,w+.3,d+.3,h,2.6+i%3*.55,'776f80');
    for(const side of [-1,1]){
      trim(x,1.1,z+side*7.13,1.6,2.2,.18,'536b84');
      for(let y=3;y<h-.5;y+=2.6)for(const u of [-3.6,0,3.6]){trim(x+u,y,z+side*7.07,1.8,1.85,.14,stone);trim(x+u,y,z+side*7.17,1.44,1.49,.08,'7597b1');}
    }
  };
  const reserved=[leidsMall,leidsDam,leidsLock,leidsHeren,leidsHofwijck,leidsStation,leidsPark,leidsVlietland];
  for(const [row,[x,z,n,axis]] of [[2550,-235,29,0],[2550,-170,28,0],[2550,210,29,0],[2550,430,29,0],
    [2788,80,11,1],[2820,430,16,1],[2910,340,11,1],[2550,630,9,0],[2550,765,9,0],[2550,880,29,0],
    [2550,950,29,0],[2550,1050,29,0],[2550,1160,29,0],[2550,1240,29,0]].entries())for(let i=0;i<n;i++){
    const px=x+(axis?0:i*19),pz=z+(axis?i*19:0);
    if(!leidsLandAt(px,pz)||leidsRoadAt(px,pz,16)||wassRoadAt(px,pz,16)||[...reserved,...leidsWater].some(b=>leidsInside({left:b.left-9,right:b.right+9,north:b.north-9,south:b.south+9},px,pz))||
      Object.values(leidsSpots).some(({spawn})=>Math.hypot(px-spawn.x,pz-spawn.z)<14))continue;
    home(px,pz,row+i);
  }
  for(const [x,z] of [[2545,56],[2634,175],[2555,-94],[2644,610],[2550,790],[2630,870],[2670,715],[2697,141],[2704,263],[2704,420],[2704,550]])if(!leidsRoadAt(x,z,7))lamp(x,z);
  for(const r of leidsRamps)for(let i=0;i<16;i++){
    const a=r.z-r.d/2+i*r.d/16,b=a+r.d/16,l=r.x-r.w/2,rr=r.x+r.w/2;
    mesh.quad([l,r.height(a)+.008,a],[l,r.height(b)+.008,b],[rr,r.height(b)+.008,b],[rr,r.height(a)+.008,a],'8facbf');
    for(const x of [l,rr])mesh.quad([x,0,a],[x,0,b],[x,r.height(b),b],[x,r.height(a),a],'7185a6',0,true);
    if(i===0)mesh.quad([l,0,a],[rr,0,a],[rr,r.h,a],[l,r.h,a],'7185a6',0,true);
  }
  const road=(path,width,marked,index)=>{
    const parts=path.map(([x,z],i)=>{const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);return {x,z,sx:-(d-b)/len,sz:(c-a)/len};});
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length;
      if(index===0&&i>leidsLoopNorth.length-1)continue;
      const pos=(t,side,offset)=>{const x=lerp(a.x+a.sx*side,b.x+b.sx*side,t),z=lerp(a.z+a.sz*side,b.z+b.sz*side,t);return [x,Math.max(0,leidsRoadHeight(x,z))+offset,z];};
      for(let j=0,count=Math.ceil(length/4);j<count;j++){
        const t=j/count,u=(j+1)/count,band=(l,r,h,c)=>mesh.quad(pos(t,l,h),pos(u,l,h),pos(u,r,h),pos(t,r,h),c);
        band(-width,width,.052,'c6beb2');band(-width+.65,width-.65,.067,'7e8494');
        if(marked)for(const side of [-1,1])band(side*3.1-.12,side*3.1+.12,.105,paint);
      }
      if(marked)for(let distance=3;distance<length-2;distance+=8.2){
        const x=a.x+nx*distance,z=a.z+nz*distance;
        const p=(u,v)=>{const xx=x+nx*u-nz*v,zz=z+nz*u+nx*v;return [xx,Math.max(0,leidsRoadHeight(xx,zz))+.111,zz];};
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  for(const [i,path] of leidsRoadPaths.entries())road(path,i<=2?6.9:4.7,i<=2,i);
}
