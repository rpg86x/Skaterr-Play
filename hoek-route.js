'use strict';

// Compressed Hoek van Holland, with a North Sea shoreline and Nieuwe Waterweg waterfront.
const hkBounds=[{left:18,right:1210,north:3180,south:4200}];
const hkPier={left:-225,right:18,north:4066,south:4092};
const hkPierHead={left:-235,right:-183,north:4048,south:4110};
const hkRiver={left:18,right:1210,north:4115,south:4200};
const hkHarbor={left:330,right:460,north:3900,south:4115};
const hkCanal={left:750,right:780,north:3180,south:4115};
const hkPond={left:150,right:220,north:3300,south:3380};
const hkWater=[hkRiver,hkHarbor,hkCanal,hkPond];
const hkBridges=[{left:330,right:460,north:3978,south:4002},{left:750,right:780,north:3338,south:3362},
  {left:750,right:780,north:3688,south:3712},{left:750,right:780,north:3958,south:3982}];
const hkStrand={left:55,right:220,north:3500,south:3665};
const hkStreet={left:130,right:182,north:3570,south:3640};
const hkPumpPark={left:245,right:355,north:3428,south:3522};
const hkMetroStrand={left:185,right:260,north:3520,south:3600};
const hkFort={left:140,right:310,north:3750,south:3880};
const hkHavenPlaza={left:490,right:630,north:3900,south:4005};
const hkFerryArea={left:500,right:710,north:4010,south:4115};
const hkBarrierArea={left:835,right:1175,north:3930,south:4115};
const hkBowl={x:245,z:3805,rx:14,rz:18,deckX:19,deckZ:23,rim:0,depth:3.3,base:-3.3,
  bowlColor:'95c5cb',wallColor:'6f9fae',deckColor:'d7bca4'};
const hkBowlDeck={left:226,right:264,north:3782,south:3828};
const hkPump=makeRijswijkCircuit({x:300,z:3475,rx:48,rz:36,width:.14,rollers:28,name:'Hoek Strand'});
const hkBarrier={left:855,riseEnd:887,gapLeft:955,gapRight:961,fallStart:1045,right:1074,north:3982,south:4010,height:4.0};
const hkBarrierStart={x:hkBarrier.riseEnd+1,z:hkBarrier.north+2.4,heading:Math.PI/2,speed:6};
const hkBarrierGates=[908,931,952,970,993,1018,1041,1055,1077].map((x,i,values)=>({x,z:hkBarrierStart.z,heading:Math.PI/2,radius:3.3,minY:x<=1041?hkBarrier.height-.28:x===1055?1.5:-.35,
  ...(i===values.length-1?{finishLine:true,name:'Barrier finish'}:{})}));
const hkMetroSections=[[[215,3580],[235,3610],[265,3640],[300,3670],[340,3700],[380,3730]],
  [[385.6,3734.2],[420,3755],[460,3775],[500,3800],[540,3830],[565,3870],[565,3920]]];
const hkMetroStart={x:209,z:3571,heading:Math.atan2(6,-9),speed:5};
const hkMetroPath=westsideDensify([[hkMetroStart.x,hkMetroStart.z],...hkMetroSections.flat(),[565,3930]],27);
const hkMetroGates=segbroekCheckpoints(hkMetroPath,{'215,3580':'Metro Strand','380,3730':'Transfer','565,3920':'Metro Haven','565,3930':'Metro finish'});
const hkStart={x:95,z:3580,heading:Math.PI};
const hkTourStart={x:230,z:2410,heading:Math.atan2(-25,-50),speed:5};
const hkPierStart={x:70,z:4073,heading:-Math.PI/2,speed:5};
const hkStreetStart={x:150,z:3576,heading:Math.PI,speed:5};
const hkBowlStart={x:hkBowl.x,z:hkBowl.z+hkBowl.rz*.85,heading:0,speed:5.7};
const hkPumpStart={x:hkPump.x+hkPump.rx,z:hkPump.z,heading:Math.PI,speed:5.7};
const hkHavenStart={x:610,z:3906,heading:Math.PI,speed:5};
const hkPierOut=[[70,4073],[18,4073],[-45,4073],[-115,4073],[-185,4073],[-212,4065],[-223,4079]];
const hkPierBack=[[-212,4093],[-185,4085],[-115,4085],[-45,4085],[18,4085],[70,4085]];
const hkLoopAnchors=[[95,3580],[95,3660],[115,3740],[130,3820],[110,3900],[80,3980],...hkPierOut,...hkPierBack,
  [130,4060],[220,4020],[300,3990],[395,3990],[460,3990],[520,3990],[590,3950],[660,3910],[720,3970],[765,3970],[810,3970],
  [820,4050],[870,4050],[940,4050],[1040,4045],[1100,4045],[1100,3980],[1080,3910],[1080,3790],[1080,3710],[1020,3650],[920,3650],[850,3700],[765,3700],[720,3700],
  [680,3630],[620,3540],[550,3480],[480,3400],[400,3360],[310,3360],[230,3440],[150,3500],[95,3580]];
const hkLoopPath=westsideDensify(hkLoopAnchors,27);
const hkLoopGates=segbroekCheckpoints(hkLoopPath,{'95,3580':'Hoek Strand','130,3820':'Fort 1881','-223,4079':'Noorderpier',
  '395,3990':'Berghaven bridge','520,3990':'Hoek Haven','765,3970':'Waterweg bridge','1040,4045':'Maeslantkering',
  '765,3700':'Polder crossing','310,3360':'Kapittelduinen','150,3500':'Strand approach'});
const hkTourAnchors=[[230,2410],[205,2460],[150,2500],[105,2535],[105,2620],[135,2690],[180,2750],[230,2790],
  [230,2870],[280,2960],[370,3030],[470,3070],[390,3120],[260,3140],[160,3160],[80,3180],[80,3280],[95,3380],
  [85,3480],[95,3580],[95,3660],[115,3740],[130,3820],[110,3900],[80,3980],...hkPierOut];
const hkTourPath=westsideDensify(hkTourAnchors,27);
const hkTourGates=segbroekCheckpoints(hkTourPath,{'105,2535':'Ter Heijde','230,2790':'Gravenzande','470,3070':'Westland polder',
  '80,3180':'Hoek van Holland link','95,3380':'Kapittelduinen','95,3580':'Strand','130,3820':'Fort 1881','-223,4079':'Noorderpier finish'});
const hkPierPath=westsideDensify(hkPierOut,22);
const hkPierGates=segbroekCheckpoints(hkPierPath,{'-223,4079':'Noorderpier finish'});
const hkRamps=[{x:169,z:3610,w:5.7,d:8,h:1.12,dir:-1},{x:280,z:3838,w:6.2,d:10,h:1.4,dir:-1},
  {x:625,z:3975,w:5.8,d:8,h:1.15,dir:-1}];
for(const r of hkRamps)r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;
const hkSpots={
  hoekWestland:{name:'Westland · Hoek link',spawn:{x:80,z:3190,heading:Math.PI}},
  hoekDunes:{name:'Kapittelduinen',spawn:{x:95,z:3380,heading:Math.PI}},
  hoekStrand:{name:'Hoek van Holland Strand',spawn:hkStart},
  hoekStreet:{name:'Strand · Skatepark',spawn:hkStreetStart},
  hoekPump:{name:'Strand · Pumptrack',spawn:hkPumpStart},
  hoekMetroStrand:{name:'Metro Strand',spawn:hkMetroStart},
  hoekMetroHaven:{name:'Metro Haven',spawn:{x:565,z:3920,heading:0}},
  hoekFort:{name:'Fort 1881',spawn:{x:190,z:3860,heading:0}},
  hoekBowl:{name:'Fort 1881 · Bowl',spawn:hkBowlStart},
  hoekPier:{name:'Noorderpier',spawn:{x:-185,z:4085,heading:Math.PI/2}},
  hoekLicht:{name:'Hoek · Vuurtoren',spawn:{x:270,z:3840,heading:Math.PI/2}},
  hoekBerghaven:{name:'Berghaven',spawn:{x:300,z:3990,heading:Math.PI/2}},
  hoekHaven:{name:'Haven · Skateplaza',spawn:hkHavenStart},
  hoekFerry:{name:'Ferry Terminal',spawn:{x:650,z:4070,heading:Math.PI}},
  hoekBarrier:{name:'Maeslantkering · Grind',spawn:hkBarrierStart},
  hoekBarrierView:{name:'Maeslantkering',spawn:{x:1040,z:4045,heading:Math.PI}}
};
function hkInside(b,x,z){return x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;}
function hkLandAt(x,z){return hkBounds.some(b=>hkInside(b,x,z))||hkInside(hkPier,x,z)||hkInside(hkPierHead,x,z);}
function hkWaterAt(x,z){return hkWater.some(b=>hkInside(b,x,z))&&!hkBridges.some(b=>hkInside(b,x,z));}
function hkPumpAt(x,z){return Math.abs(hkPump.offset(x,z))<hkPump.width;}
function hkTerrain(x,z){
  if(x>=235||x<18||z>=3910)return 0;
  const d=westsideSmooth((x-18)/20)*westsideSmooth((235-x)/45)*westsideSmooth((3910-z)/100),blend=westsideSmooth((z-3180)/55);
  let flatten=1;
  for(const b of [hkStrand,hkFort,hkMetroStrand,hkPond]){const dx=Math.max(b.left-x,0,x-b.right),dz=Math.max(b.north-z,0,z-b.south);flatten=Math.min(flatten,westsideSmooth(Math.hypot(dx,dz)/26));}
  return lerp(wlTerrain(x,3180),d*flatten*(1.6+3.4*Math.sin(z*.019+x*.041)**2),blend);
}
function hkSurface(x,z){
  if(hkInside(hkPier,x,z)||hkInside(hkPierHead,x,z))return .03;
  if(hkWaterAt(x,z))return -8;
  if(bowlDeck(hkBowl,x,z))return transitionY(hkBowl,bowlRadius(hkBowl,x,z));
  if(hkPumpAt(x,z))return hkPump.height(x,z);
  if(hkInside(hkBarrier,x,z))return industrialDeckHeight(hkBarrier,x,z);
  for(const r of hkRamps)if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2)return r.height(z);
  return hkTerrain(x,z);
}
function hkPlace(x,z){
  if(!hkLandAt(x,z))return null;
  if(hkInside(hkPier,x,z)||hkInside(hkPierHead,x,z)||x<120&&z>4055)return 'Noorderpier';
  if(bowlDeck(hkBowl,x,z))return 'Fort 1881 · Bowl';
  if(hkPumpAt(x,z))return 'Strand · Pumptrack';
  if(hkInside(hkBarrier,x,z)&&industrialDeckHeight(hkBarrier,x,z)>.8)return 'Maeslantkering · Grind';
  if(hkInside(hkBarrierArea,x,z))return 'Maeslantkering';
  if(hkInside(hkStreet,x,z))return 'Strand · Skatepark';
  if(hkInside(hkMetroStrand,x,z)&&x>=185)return 'Metro Strand';
  if(x>=550&&x<=580&&z>=3890&&z<=3930)return 'Metro Haven';
  if(hkInside(hkStrand,x,z))return 'Hoek van Holland Strand';
  if(x>=265&&x<=310&&z>=3830&&z<=3870)return 'Hoek · Vuurtoren';
  if(hkInside(hkFort,x,z))return 'Fort 1881';
  if(hkInside(hkHavenPlaza,x,z))return 'Haven · Skateplaza';
  if(hkInside(hkFerryArea,x,z))return 'Ferry Terminal';
  if(x>=260&&x<=500&&z>=3900)return 'Berghaven';
  if(z<3220)return 'Westland · Hoek link';
  if(x<245&&z<3500)return 'Kapittelduinen';
  return 'Hoek van Holland';
}
const hkRoadPaths=[hkLoopAnchors,hkTourAnchors,hkPierOut,
  [[105,2620],[90,2720],[85,2840],[90,2960],[80,3070],[80,3180]],
  [[650,3070],[650,3180],[680,3250],[720,3350],[765,3350],[820,3350],[850,3470],[850,3700]],
  [[95,3580],[150,3576],[209,3571]],[[230,3440],[249,3475]],[[130,3820],[190,3860],[270,3840]],
  [[590,3950],[610,3906]],[[590,3950],[650,4000],[650,4070]],
  [[810,3970],[850,3996],[855,3996]],[[1080,3790],[1080,3910],[1100,3980],[1100,4045],[1040,4045]],
  [[565,3930],[590,3950]],[[80,3180],[80,3280],[95,3380],[85,3480],[95,3580]],
  [[260,3140],[260,3180],[310,3240],[310,3360]]
];
function hkRoadAt(x,z,radius=8){return hkRoadPaths.some(path=>industrialPathNear(path,x,z,radius))||hkMetroSections.some(path=>industrialPathNear(path,x,z,radius));}
function hkRoadHeight(x,z){
  if(hkLandAt(x,z))return hkSurface(x,z);
  if(wlLandAt(x,z))return wlSurface(x,z);
  return 0;
}

function addHoekDistrict(mesh,solids,rails,lamps){
  const paint='83b8f1',stone='e1d3b8';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const ground=(x,z)=>hkTerrain(x,z);
  const box=(x,z,w,d,h,c,base=ground(x,z))=>{trim(x,base+h/2,z,w,h,d,c);solids.push({x,z,w,d,base,top:base+h});};
  const rail=(name,a,b,c='e6d8b7',base=0)=>{
    mesh.tube(a,b,.055,.055,c,7);const length=Math.hypot(b[0]-a[0],b[2]-a[2]);
    for(let d=2;d<length;d+=5){const [x,y,z]=a.map((v,k)=>lerp(v,b[k],d/length));const y0=base===null?ground(x,z):base;mesh.tube([x,Math.min(y0,y),z],[x,y,z],.05,.043,'777a84',6);}
    rails.push(makeRail([a,b],name));
  };
  const lamp=(x,z,y=ground(x,z))=>{mesh.tube([x,y,z],[x,y+3.8,z],.08,.055,'56667e',6);trim(x,y+3.8,z,.45,.25,.36,'ffe1a4');trim(x,y+3.97,z,.54,.11,.44,'56667e');lamps.push([x,y+3.66,z]);};
  const tree=(x,z,i,scale=1)=>{
    const y=ground(x,z),h=(4.5+i%4*.7)*scale;mesh.tube([x,y,z],[x+.1,y+h,z],.19*scale,.09*scale,'806b59',6);
    mesh.ellipsoid(x,y+h+.5*scale,z,2*scale,2.4*scale,1.9*scale,i%2?'719983':'a1b47e',9,5);
    mesh.ellipsoid(x+.7*scale,y+h+.7*scale,z+.3*scale,1.1*scale,1.3*scale,1.15*scale,'9eb88c',7,4);
    solids.push({x,z,w:.4*scale,d:.4*scale,base:y,top:y+h});
  };
  const grass=(x,z,i)=>{const y=ground(x,z);for(let j=0;j<4;j++){
    const a=j*tau/4+i,dx=Math.cos(a)*.35,dz=Math.sin(a)*.35;mesh.tri([x-.07,y,z],[x+.07,y,z],[x+dx,y+.4+(i%4)*.06,z+dz],i%2?'9a9d67':'c3b37a',0,true);
  }};
  const shrub=(x,z,i)=>mesh.ellipsoid(x,ground(x,z)+.28,z,1.15,.62,.85,i%3?'9aaa76':'b7ae72',7,4);
  const gable=(x,z,w,d,h,rise,c)=>{
    const a=[x-w/2,h,z-d/2],b=[x+w/2,h,z-d/2],f=[x+w/2,h,z+d/2],g=[x-w/2,h,z+d/2],p=[x,h+rise,z-d/2],q=[x,h+rise,z+d/2];
    mesh.tri(a,p,b,c);mesh.tri(g,f,q,c);mesh.quad(a,g,q,p,c);mesh.quad(b,p,q,f,c);
  };
  const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','101','101','111'],Q:['111','101','101','111','001'],Y:['101','101','010','010','010']};
  const label=(text,x,y,z,facing=1,cell=.15,back='617c94',board=true)=>{
    const w=(text.length*4-1)*cell;if(board)trim(x,y,z,w+.6,cell*7.7,.18,back);
    const at=(u,v)=>[x+u*facing,y+v,z+facing*.102];
    for(let i=0;i<text.length;i++)for(let j=0;j<5;j++)for(let k=0;k<3;k++){
      if(glyphs[text[i]]?.[j]?.[k]!=='1')continue;
      const u=-w/2+(4*i+k)*cell,v=2.5*cell-j*cell;
      mesh.quad(at(u,v),at(u,v-cell*.88),at(u+cell*.88,v-cell*.88),at(u+cell*.88,v),'f6e8cd',0,true);
    }
    return w;
  };
  const sign=(text,x,z,y=ground(x,z))=>{const w=label(text,x,y+2.4,z);label(text,x,y+2.4,z,-1,.15,'617c94',false);
    for(const side of [-.35,.35])mesh.tube([x+w*side,y,z],[x+w*side,y+1.8,z],.06,.06,'606d73',5);};
  const tile=(b,c='c5b6ae')=>{
    rect(b.left,b.right,b.north,b.south,.034,c);
    for(let x=b.left;x<b.right;x+=5)rect(x,x+.05,b.north,b.south,.04,'a9a3a1');
    for(let z=b.north;z<b.south;z+=5)rect(b.left,b.right,z,z+.05,.04,'a9a3a1');
  };
  const holes=[...hkWater,hkBowlDeck];
  for(const b of hkBounds){
    const xs=[b.left,b.right,235],zs=[b.north,b.south];
    for(let x=b.left+5;x<235;x+=5)xs.push(x);
    for(let z=b.north+5;z<b.south;z+=5)zs.push(z);
    for(const w of holes){for(const x of [w.left,w.right])if(x>b.left&&x<b.right)xs.push(x);for(const z of [w.north,w.south])if(z>b.north&&z<b.south)zs.push(z);}
    const xx=[...new Set(xs)].sort((a,b)=>a-b),zz=[...new Set(zs)].sort((a,b)=>a-b),pt=(x,z)=>[x,ground(x,z)-.018,z];
    for(let i=1;i<xx.length;i++)for(let j=1;j<zz.length;j++){
      const l=xx[i-1],r=xx[i],n=zz[j-1],s=zz[j],x=(l+r)/2,z=(n+s)/2;
      if(holes.some(w=>hkInside(w,x,z)))continue;
      const patch=Math.sin(x*.035+z*.019)+Math.sin(z*.06-x*.012),color=x<65?patch>1.2?'b8ad7b':'cdb788':x<235?patch>1.2?'b0ad80':'a9af86':'a8b7a5';
      mesh.quad(pt(l,n),pt(l,s),pt(r,s),pt(r,n),color);
    }
  }
  rect(-437,-57,3180,4300,-1.62,'407b94',1);rect(-57,18,3180,4048,-1.46,'d9bb8f');
  rect(-57,18,4048,4300,-1.62,'407b94',1);rect(1210,1660,4115,4200,-1.42,'508e9e',1);rect(18,1660,4200,4300,-1.42,'508e9e',1);
  for(const w of hkWater){
    rect(w.left,w.right,w.north,w.south,-1.42,'508e9e',1);
    for(const [a,b] of [[[w.left,w.north],[w.right,w.north]],[[w.left,w.south],[w.right,w.south]],[[w.left,w.north],[w.left,w.south]],[[w.right,w.north],[w.right,w.south]]])
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'929f9d',0,true);
  }
  for(const [i,b] of hkBridges.entries()){
    rect(b.left,b.right,b.north,b.south,.024,'c5b6a2');
    for(const z of [b.north+.25,b.south-.25])rail('Hoek_Bridge_'+i+'_'+z,[b.left+.25,.65,z],[b.right-.25,.65,z]);
  }
  for(const x of [748,782])for(const [i,[n,s]] of [[3182,3335],[3365,3685],[3715,3955],[3985,4111]].entries())rail('Hoek_Canal_'+x+'_'+i,[x,.66,n],[x,.66,s],'d7c8aa');
  // Kapittelduinen and beach pavilions, with vegetation positioned clear of the route.
  for(let i=0;i<550;i++){
    const z=3185+i*113%715,x=23+i*83%205;
    if(hkRoadAt(x,z,9)||hkWaterAt(x,z)||[hkStrand,hkFort,hkMetroStrand,hkPumpPark].some(b=>hkInside(b,x,z)))continue;
    grass(x,z,i);if(i%6===0)shrub(x,z,i);if(x>140&&i%19===0&&!hkRoadAt(x,z,13))tree(x,z,i,.9);
  }
  sign('WESTLAND',91,3188);sign('HOEK VAN HOLLAND',98,2730,wlTerrain(98,2730));sign('HOEK VAN HOLLAND',475,3100,wlTerrain(475,3100));sign('KAPITTELDUINEN',105,3380);sign('HOEK VAN HOLLAND',80,3550);
  tile(hkStrand,'d3c4b0');
  for(const [i,[x,z]] of [[68,3525],[68,3610],[68,3650]].entries()){
    box(x,z,18,24,4.6,i%2?'b7a09c':'b88d72',0);gable(x,z,19,25,4.6,2.5,'89727b');
    for(const v of [-7,0,7])trim(x+9.1,2.5,z+v,.16,2.2,3.8,'79a0b1');
  }
  sign('STRANDBOULEVARD',112,3567);sign('STRAND SKATEPARK',156,3565);
  rail('Hoek_Strand_Rail',[150,.66,3588],[150,.66,3620],'f1d8ae');box(170,3630,12,1.45,.42,'9aabc0',0);rail('Hoek_Strand_Ledge',[164,.56,3630],[176,.56,3630]);
  // Original station entrances and a distinctly marked Metro B grind route.
  tile(hkMetroStrand,'c6c7c9');box(203,3540,31,20,8,'a7b3c2',0);trim(203,8.35,3540,33,.7,22,'6d9dab');
  for(let x=190;x<=216;x+=6)trim(x,4,3550.15,4.7,6.6,.19,'77a0b5');label('METRO STRAND',203,6.8,3550.4,1,.20,'607da0');sign('METRO B',229,3565);
  for(const [i,path] of hkMetroSections.entries()){
    const primary=path.map(([x,z])=>[x,.66,z]);
    for(const side of [0,1.4,3.6,5]){
      const points=segbroekRailPoints(path,side).map(([x,y,z])=>[x,.66,z]);
      for(let j=1;j<points.length;j++){const a=points[j-1],b=points[j],length=Math.hypot(b[0]-a[0],b[2]-a[2]);mesh.tube(a,b,.055,.055,'c5d0d5',7);
        for(let distance=2;distance<length;distance+=4){const t=distance/length,x=lerp(a[0],b[0],t),z=lerp(a[2],b[2],t);trim(x,.10,z,.32,.18,.32,'847e83');}}
      if(side===0)rails.push(makeRail(primary,'Hoek_Metro_'+i));else rails.push(makeRail(points,'Hoek_Metro_'+i+'_'+side));
    }
  }
  // Strand pumptrack and Fort 1881 inspired by original earthwork architecture.
  rect(hkPumpPark.left,hkPumpPark.right,hkPumpPark.north,hkPumpPark.south,.004,'86a48a');const p=hkPump;
  for(let i=0,steps=p.rollers*12;i<steps;i++)for(let j=0;j<12;j++){
    const a=i*tau/steps,b=(i+1)*tau/steps,u=lerp(-p.width,p.width,j/12),v=lerp(-p.width,p.width,(j+1)/12);
    const pt=(angle,o)=>{const [x,z]=p.point(angle,o);return [x,p.height(x,z)+.012,z];};
    mesh.quad(pt(a,u),pt(b,u),pt(b,v),pt(a,v),j===0||j===11?'c4b498':j===1||j===10?'a2d0b4':'727f91');
  }
  for(let i=0;i<96;i++){
    const pt=angle=>{const [x,z]=p.point(angle,.025);return [x,p.height(x,z)+.03,z];};mesh.tube(pt(i*tau/96),pt((i+1)*tau/96),.035,.035,'f3dfae',5);
  }
  sign('STRAND PUMPTRACK',302,3438);
  for(const [l,r,n,s] of [[140,226,3750,3880],[264,310,3750,3880],[226,264,3750,3782],[226,264,3828,3880]])tile({left:l,right:r,north:n,south:s},'bdbbb2');
  box(180,3790,37,43,6,'9e9a80',0);trim(180,6.4,3790,39,.8,45,'7c9b79');
  for(const x of [167,180,193])trim(x,2.9,3811.65,4.5,2.5,.18,'606e75');
  label('FORT 1881',180,4.8,3811.9,1,.22,'697e82');sign('FORT 1881',175,3850);addTransitionBowl(mesh,hkBowl);
  rail('Hoek_Fort_Rail',[280,.66,3768],[280,.66,3805]);
  // Original brick lighthouse with lantern and surrounding lookout.
  const lx=291,lz=3855;
  mesh.tube([lx,0,lz],[lx,21,lz],5,3.5,'b88978',10);mesh.tube([lx,21,lz],[lx,22,lz],4.6,4.6,'e0d1b3',10);
  mesh.tube([lx,22,lz],[lx,26,lz],3.7,3.7,'82a4b7',10);mesh.tube([lx,26,lz],[lx,30,lz],4.6,.05,'6d7f94',10);
  solids.push({x:lx,z:lz,w:9,d:9,base:0,top:26});trim(lx,1.4,lz+4.4,1.8,2.8,.18,'66788b');
  sign('VUURTOREN',273,3830);
  // Noorderpier: continuous rideable deck, wide turnaround and a beacon at the end.
  rect(hkPier.left,hkPier.right,hkPier.north,hkPier.south,.030,'b2b1ad');rect(hkPierHead.left,hkPierHead.right,hkPierHead.north,hkPierHead.south,.031,'b2b1ad');
  for(let x=-224;x<18;x+=6)rect(x,x+.07,hkPier.north,hkPier.south,.037,'969da3');
  for(const z of [4066.6,4091.4])rail('Hoek_Pier_Rail_'+z,[-183,.69,z],[17,.69,z],'d5d9d4',.03);
  for(const z of [4048.6,4109.4])rail('Hoek_Pier_Head_'+z,[-234,.69,z],[-183,.69,z],'d5d9d4',.03);
  rail('Hoek_Pier_End',[-234,.69,4049],[-234,.69,4109],'d5d9d4',.03);
  for(let x=-180;x<18;x+=8)for(const z of [4064,4094])mesh.ellipsoid(x,-.75,z,3.1,1.45,2.2,'929594',6,4);
  for(let x=-175;x<18;x+=45)lamp(x,4067,.03);
  mesh.tube([-228,.03,4054],[-228,6.6,4054],2.2,1.6,'d2b7a0',8);mesh.tube([-228,6.6,4054],[-228,8.4,4054],1.7,1.7,'b26b69',8);mesh.tube([-228,8.4,4054],[-228,9.8,4054],2,.05,'716f83',8);
  solids.push({x:-228,z:4054,w:3.8,d:3.8,base:.03,top:8.4});sign('NOORDERPIER',64,4063);sign('NOORDERPIER',-210,4055,.03);
  // Harbor promenade, station and ferry terminal.
  tile(hkHavenPlaza,'c5c6c7');box(525,3915,48,20,10,'a7b3c2',0);trim(525,10.35,3915,50,.7,22,'6d9dab');
  for(let x=504;x<=546;x+=7)trim(x,4.7,3925.15,6.1,7.5,.19,'77a0b5');label('METRO HAVEN',525,8,3925.4,1,.23,'607da0');
  sign('BERGHAVEN',300,3976);sign('HAVEN SKATEPLAZA',620,3898);rail('Hoek_Haven_Rail',[610,.66,3918],[610,.66,3950],'f1d8ae');
  box(510,3972,17,1.4,.42,'9aabc0',0);rail('Hoek_Haven_Ledge',[501.5,.56,3972],[518.5,.56,3972]);
  tile(hkFerryArea,'bdc1c4');box(580,4045,85,33,12,'a4b4c3',0);trim(580,12.4,4045,87,.8,35,'6d91aa');
  for(let x=541;x<=619;x+=8)trim(x,5.5,4061.6,6.6,8.5,.20,'6e9aaf');label('FERRY TERMINAL',580,9,4061.9,1,.25,'547e89');
  sign('NIEUWE WATERWEG',660,4104);
  // Static original passenger ferry on the animated river, and far-side port silhouettes.
  const shipX=615,shipZ=4155;
  mesh.quad([shipX-68,-1.2,shipZ-19],[shipX+56,-1.2,shipZ-19],[shipX+56,3,shipZ-19],[shipX-68,3,shipZ-19],'b17678',0,true);
  mesh.quad([shipX-68,-1.2,shipZ+19],[shipX+56,-1.2,shipZ+19],[shipX+56,3,shipZ+19],[shipX-68,3,shipZ+19],'b17678',0,true);
  trim(shipX-6,1.3,shipZ,124,3.4,38,'bc8582');mesh.tri([shipX+56,3,shipZ-19],[shipX+75,3,shipZ],[shipX+56,3,shipZ+19],'d6b7a8',0,true);
  trim(shipX-10,5.2,shipZ,105,4.7,34,'e2d9c9');trim(shipX-12,9.5,shipZ,86,3.9,29,'dae1d9');
  for(let x=shipX-47;x<shipX+30;x+=8)for(const side of [-1,1])trim(x,9.6,shipZ+side*14.6,4.7,1.9,.18,'7694ae');
  trim(shipX-18,14.4,shipZ,10,6,9,'b97b78');trim(shipX-18,17.4,shipZ,11,.75,10,'697b95');
  rect(18,1660,4300,4410,-.02,'abae9f');
  for(const [i,x] of [310,430,700,860,1050,1210,1430].entries()){
    const z=4350,colors=['a18a88','6e93ad','d2b489','8b98a5'];for(let j=0;j<3;j++)trim(x,1.5+j*3,z,25,2.9,9,colors[(i+j)%4]);
    if(i%2===0){mesh.tube([x,0,z-15],[x,25,z-15],.35,.28,'768394',7);mesh.tube([x,25,z-15],[x+30,25,z-15],.28,.25,'768394',7);mesh.tube([x+30,25,z-15],[x+30,10,z-15],.07,.07,'768394',5);}
  }
  // A fictional reinforced visitor walkway beside a compressed Maeslantkering truss model.
  const d=hkBarrier,h=d.height;
  for(const [l,r] of [[d.riseEnd,d.gapLeft],[d.gapRight,d.fallStart]]){
    box((l+r)/2,(d.north+d.south)/2,r-l,d.south-d.north,h,'a9bac6',0);rect(l,r,d.north,d.south,h+.016,'8798ae');
    for(let x=l+3;x<r-2;x+=8){trim(x,h*.48,d.north-.07,5.3,h*.6,.14,'7497a9');trim(x,h*.48,d.south+.07,5.3,h*.6,.14,'7497a9');}
  }
  for(const [l,r] of [[d.left,d.riseEnd],[d.fallStart,d.right]])for(let i=0;i<16;i++){
    const a=lerp(l,r,i/16),b=lerp(l,r,(i+1)/16),y=industrialDeckHeight(d,a,d.north),v=industrialDeckHeight(d,b,d.north);
    mesh.quad([a,y,d.north],[b,v,d.north],[b,v,d.south],[a,y,d.south],'9baebc');for(const z of [d.north,d.south])mesh.quad([a,0,z],[b,0,z],[b,v,z],[a,y,z],'75869c',0,true);
  }
  rail('Hoek_Barrier_A',[d.riseEnd+5,h+.65,hkBarrierStart.z],[d.gapLeft-.65,h+.65,hkBarrierStart.z],'f1d8ae',h);
  rail('Hoek_Barrier_B',[d.gapRight+.65,h+.65,hkBarrierStart.z],[d.fallStart-3,h+.65,hkBarrierStart.z],'f1d8ae',h);
  rail('Hoek_Barrier_Descent',[d.fallStart,h+.65,hkBarrierStart.z],[d.right,.65,hkBarrierStart.z]);
  for(const x of [d.gapLeft-.4,d.gapRight+.3])rect(x-.2,x+.2,d.north+1,d.south-1,h+.04,paint);
  label('MAESLANTKERING',925,h+.9,d.north-.4,-1,.19,'627986');sign('MAESLANTKERING',1037,4038);
  for(const [i,[a,b]] of [[0,[[850,6,4092],[1040,6,4145]]],[1,[[1170,6,4092],[1045,6,4210]]]]){
    const topA=[a[0],a[1]+13,a[2]],topB=[b[0],b[1]+13,b[2]];
    mesh.ellipsoid(a[0],5.5,a[2],6,6,6,'e0ddd0',14,8);solids.push({x:a[0],z:a[2],w:10,d:10,base:0,top:12});
    mesh.tube(a,b,.62,.62,'dfdfd5',10);mesh.tube(topA,topB,.6,.6,'dfdfd5',10);
    for(let j=0;j<9;j++){const p=a.map((v,k)=>lerp(v,b[k],j/9)),q=topA.map((v,k)=>lerp(v,topB[k],(j+1)/9));mesh.tube(p,q,.32,.32,'e6e5d9',8);}
    trim(b[0],8,b[2],42,14,5,'d9ddd7');
  }
  // Residential streets and waterfront furniture.
  const reserved=[hkStrand,hkStreet,hkPumpPark,hkMetroStrand,hkFort,hkHavenPlaza,hkFerryArea,hkBarrierArea];
  const home=(x,z,i)=>{
    const w=12,d=14,h=8+i%4*1.6,c=['c28e78','cbb0a0','a98683','d6b699','aab3b7'][i%5];
    box(x,z,w,d,h,c,0);gable(x,z,w+.3,d+.3,h,2.6+i%3*.55,'776f80');
    for(const side of [-1,1]){trim(x,1.1,z+side*7.13,1.6,2.2,.18,'536b84');for(let y=3;y<h-.5;y+=2.6)for(const u of [-3.6,0,3.6]){trim(x+u,y,z+side*7.07,1.8,1.85,.14,stone);trim(x+u,y,z+side*7.17,1.44,1.49,.08,'7597b1');}}
  };
  for(const [row,[x,z,n,axis]] of [[250,3240,24,0],[250,3390,24,0],[375,3470,21,0],[300,3545,26,0],[280,3630,20,0],
    [300,3730,20,0],[640,3790,26,0],[640,3845,24,0],[790,3230,15,0],[800,3450,15,0],[820,3760,20,0]].entries())for(let i=0;i<n;i++){
    const px=x+(axis?0:i*19),pz=z+(axis?i*19:0);
    if(!hkLandAt(px,pz)||hkRoadAt(px,pz,16)||[...reserved,...hkWater].some(b=>hkInside({left:b.left-9,right:b.right+9,north:b.north-9,south:b.south+9},px,pz))||
      Object.values(hkSpots).some(({spawn})=>Math.hypot(px-spawn.x,pz-spawn.z)<14))continue;
    home(px,pz,row+i);
  }
  for(const [i,[x,z]] of [[240,3430],[352,3432],[245,3515],[360,3510],[150,3748],[310,3870],[490,3905],[628,4001],[505,4100],[710,4095],[835,3950],[1170,3970]].entries())if(!hkRoadAt(x,z,8)&&!hkWaterAt(x,z)){lamp(x,z);if(i<6)tree(x+3,z,i,.82);}
  for(const r of hkRamps)for(let i=0;i<16;i++){
    const a=r.z-r.d/2+i*r.d/16,b=a+r.d/16,l=r.x-r.w/2,rr=r.x+r.w/2;
    mesh.quad([l,r.height(a)+.008,a],[l,r.height(b)+.008,b],[rr,r.height(b)+.008,b],[rr,r.height(a)+.008,a],'8facbf');
    for(const x of [l,rr])mesh.quad([x,0,a],[x,0,b],[x,r.height(b),b],[x,r.height(a),a],'7185a6',0,true);
    if(i===0)mesh.quad([l,0,a],[rr,0,a],[rr,r.h,a],[l,r.h,a],'7185a6',0,true);
  }
  // Draw shared road segments once and suppress opposing direction arrows on two-way sections.
  const drawnRoadSegments=new Set(),markedDirections=new Set(),directionKey=(a,b)=>a.join(',')+'|'+b.join(',');
  for(const path of [hkLoopAnchors,hkTourAnchors,hkPierOut])for(let i=1;i<path.length;i++)markedDirections.add(directionKey(path[i-1],path[i]));
  const road=(path,width,marked)=>{
    const parts=path.map(([x,z],i)=>{const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);return {x,z,sx:-(d-b)/len,sz:(c-a)/len};});
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length,curved=Math.min(a.x,b.x)<235;
      const direction=directionKey(path[i-1],path[i]),reverse=directionKey(path[i],path[i-1]);if(drawnRoadSegments.has(direction)||drawnRoadSegments.has(reverse))continue;drawnRoadSegments.add(direction);
      const pos=(t,side,offset)=>{const x=lerp(a.x+a.sx*side,b.x+b.sx*side,t),z=lerp(a.z+a.sz*side,b.z+b.sz*side,t),y=hkRoadHeight(x,z);return [x,(y>-8?y:0)+offset,z];};
      for(let j=0,count=Math.ceil(length/(curved?3:5));j<count;j++){
        const t=j/count,u=(j+1)/count,band=(l,r,h,c)=>mesh.quad(pos(t,l,h),pos(u,l,h),pos(u,r,h),pos(t,r,h),c);
        band(-width,-width+.7,.075,'bdb7ad');band(width-.7,width,.075,'bdb7ad');
        for(let lane=0,lanes=curved?6:1;lane<lanes;lane++)band(lerp(-width+.7,width-.7,lane/lanes),lerp(-width+.7,width-.7,(lane+1)/lanes),.091,'858985');
        if(marked)for(const side of [-1,1])band(side*3.1-.12,side*3.1+.12,.118,paint);
      }
      if(marked&&!markedDirections.has(reverse))for(let distance=3;distance<length-2;distance+=8.2){
        const x=a.x+nx*distance,z=a.z+nz*distance;
        const p=(u,v)=>{const xx=x+nx*u-nz*v,zz=z+nz*u+nx*v;return [xx,Math.max(0,hkRoadHeight(xx,zz))+.124,zz];};
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  for(const [i,path] of hkRoadPaths.entries())road(path,i<=2?5.8:4.7,i<=2);
}
