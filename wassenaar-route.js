'use strict';

// Original compressed coastal dunes, Wassenaar village, estates and a rideable Duinrell park.
const wassBounds=[
  {left:32,right:1400,north:-1550,south:-650},
  {left:1400,right:2150,north:-1550,south:-265},
  {left:2150,right:3150,north:-1250,south:-265}
];
const wassPonds=[{left:300,right:390,north:-1040,south:-960},{left:500,right:650,north:-1170,south:-1080},
  {left:900,right:970,north:-1010,south:-955},{left:1630,right:1720,north:-800,south:-725}];
const wassVliet={left:2720,right:2750,north:-900,south:-265};
const wassWater=[...wassPonds,wassVliet];
const wassBridges=[{left:1630,right:1720,north:-772,south:-748},{left:2720,right:2750,north:-462,south:-438},
  {left:2720,right:2750,north:-712,south:-688}];
const wassDuinrell={left:800,right:1240,north:-1270,south:-900};
const wassVillage={left:1250,right:1440,north:-1135,south:-1010};
const wassPaauw={left:1450,right:1585,north:-875,south:-780};
const wassBackershagen={left:1585,right:1780,north:-880,south:-690};
const wassStreet={left:1010,right:1078,north:-1070,south:-1008};
const wassTiki={left:800,right:900,north:-1070,south:-940};
const wassBowl={x:1110,z:-980,rx:16,rz:21,deckX:21,deckZ:26,rim:0,depth:3.4,base:-3.4,
  bowlColor:'95c5cb',wallColor:'6f9fae',deckColor:'d7bca4'};
const wassBowlDeck={left:1089,right:1131,north:-1006,south:-954};
const wassPump=makeRijswijkCircuit({x:1110,z:-1190,rx:63,rz:40,width:.14,rollers:30,name:'Duinrell Speed Track'});
const wassCoaster={left:825,riseEnd:857,gapLeft:922,gapRight:928,fallStart:1000,right:1030,north:-1200,south:-1176,height:4.2};
const wassCoasterZ=wassCoaster.north+2.4;
const wassCoasterSections=[[[862,4.85,wassCoasterZ],[880,5.8,wassCoasterZ],[903,5.35,wassCoasterZ],[921.35,4.85,wassCoasterZ]],
  [[928.65,4.85,wassCoasterZ],[948,7.0,wassCoasterZ],[972,5.5,wassCoasterZ],[997,4.85,wassCoasterZ]]];
const wassStart={x:70,z:-262,heading:Math.atan2(15,78)};
const wassTourStart={x:2780,z:-45,heading:0,speed:5};
const wassDownhillStart={x:420,z:-1390,heading:Math.atan2(-30,-30),speed:5};
const wassBowlStart={x:wassBowl.x,z:wassBowl.z+wassBowl.rz*.85,heading:0,speed:5.7};
const wassPumpStart={x:wassPump.x+wassPump.rx,z:wassPump.z,heading:Math.PI,speed:5.7};
const wassCoasterStart={x:wassCoaster.riseEnd+1,z:wassCoasterZ,heading:Math.PI/2,speed:6};
const wassStreetStart={x:1042,z:-1060,heading:Math.PI,speed:5};
const wassTownStart={x:1375,z:-1120,heading:Math.PI,speed:5};
const wassLoopAnchors=[
  [70,-262],[85,-340],[120,-380],[160,-415],[200,-455],[245,-490],[300,-525],[370,-545],[430,-570],[500,-585],
  [500,-650],[490,-720],[440,-790],[380,-850],[280,-950],[240,-1000],[170,-1050],[110,-1120],[90,-1180],
  [90,-1280],[160,-1370],[260,-1400],[420,-1400],[580,-1330],[700,-1230],[820,-1160],[900,-1100],
  [1020,-1100],[1130,-1085],[1250,-1080],[1300,-1080],[1400,-1050],[1450,-1000],[1500,-900],[1475,-820],
  [1400,-760],[1340,-680],[1300,-620],[1280,-550],[1250,-480],[1190,-430],[1185,-350],[1100,-300],[1000,-300],
  [920,-305],[850,-327],[795,-350],[720,-350],[650,-380],[585,-415],[520,-448],[465,-448],[400,-420],
  [340,-390],[290,-350],[230,-346],[175,-320],[125,-278],[70,-262]
];
const wassLoopPath=westsideDensify(wassLoopAnchors,27);
const wassLoopGates=segbroekCheckpoints(wassLoopPath,{'70,-262':'Zwarte Pad','500,-585':'Meijendel','280,-950':'Ganzenhoek',
  '90,-1180':'Wassenaarse Slag','160,-1370':'Berkheide','420,-1400':'Dune summit','1020,-1100':'Duinrell',
  '1300,-1080':'Langstraat','1450,-1000':'Wassenaar','1475,-820':'De Paauw','850,-327':'Clingendael','520,-448':'Meijendel'});
const wassTourAnchors=[[2780,-45],[2780,-100],[2780,-170],[2780,-240],[2780,-265],[2780,-340],[2780,-410],
  [2780,-450],[2735,-450],[2690,-450],[2550,-500],[2400,-620],[2240,-710],[2050,-790],[1870,-850],
  [1780,-850],[1660,-950],[1520,-975],[1450,-1000],[1400,-1050],[1300,-1080],[1250,-1080],[1130,-1085],[1020,-1100]];
const wassTourPath=westsideDensify(wassTourAnchors,27);
const wassTourGates=segbroekCheckpoints(wassTourPath,{'2780,-265':'Leidschendam link','2735,-450':'Vliet bridge','2050,-790':'Landgoederenroute',
  '1780,-850':'Backershagen','1450,-1000':'Wassenaar','1300,-1080':'Langstraat','1020,-1100':'Duinrell finish'});
const wassDownhillAnchors=[[420,-1390],[390,-1360],[340,-1310],[290,-1260],[240,-1230],[180,-1200],[120,-1180]];
const wassDownhillPath=westsideDensify(wassDownhillAnchors,22);
const wassCoasterGates=[879,901,919,936,958,980,997,1010,1033].map((x,i,values)=>({x,z:wassCoasterZ,heading:Math.PI/2,radius:3.5,
  minY:x<=997?wassCoaster.height-.28:x===1010?1.5:-.35,...(i===values.length-1?{finishLine:true,name:'Coaster finish'}:{})}));
const wassRamps=[{x:1059,z:-1030,w:5.7,d:9,h:1.28,dir:-1},{x:1350,z:-1040,w:5.8,d:8,h:1.15,dir:-1},
  {x:1163,z:-1018,w:7,d:12,h:2.1,dir:-1}];
for(const r of wassRamps)r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;
const wassSpots={
  wassenaarSlag:{name:'Wassenaarse Slag',spawn:{x:90,z:-1180,heading:Math.PI/2}},
  wassenaarDuinen:{name:'Ganzenhoek · Duinen',spawn:{x:280,z:-950,heading:0}},
  wassenaarDownhill:{name:'Duinen · Downhill',spawn:wassDownhillStart},
  berkheide:{name:'Berkheide',spawn:{x:160,z:-1370,heading:Math.PI/2}},
  duinrell:{name:'Duinrell',spawn:{x:1020,z:-1100,heading:Math.PI/2}},
  duinrellStreet:{name:'Duinrell · Skatepark',spawn:wassStreetStart},
  duinrellBowl:{name:'Duinrell · Bowl',spawn:wassBowlStart},
  duinrellPump:{name:'Duinrell · Pumptrack',spawn:wassPumpStart},
  duinrellCoaster:{name:'Duinrell · Coaster Grind',spawn:wassCoasterStart},
  duinrellTiki:{name:'Tikibad',spawn:{x:850,z:-1035,heading:Math.PI}},
  wassenaarLangstraat:{name:'Wassenaar · Langstraat',spawn:wassTownStart},
  wassenaarPaauw:{name:'De Paauw',spawn:{x:1475,z:-820,heading:Math.PI/2}},
  wassenaarBackershagen:{name:'Backershagen',spawn:{x:1600,z:-760,heading:Math.PI/2}},
  wassenaarEstate:{name:'Landgoederenroute',spawn:{x:2050,z:-790,heading:-Math.PI/2}},
  wassenaarVliet:{name:'Leidschendam · Duinlink',spawn:{x:2780,z:-340,heading:0}}
};
function wassInside(b,x,z){return x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;}
function wassLandAt(x,z){return wassBounds.some(b=>wassInside(b,x,z));}
function wassWaterAt(x,z){return wassWater.some(b=>wassInside(b,x,z))&&!wassBridges.some(b=>wassInside(b,x,z));}
function wassPumpAt(x,z){return Math.abs(wassPump.offset(x,z))<wassPump.width;}
function wassTerrain(x,z){
  if(x>=820)return 0;
  const edge=westsideSmooth((x-32)/60)*westsideSmooth((820-x)/140),blend=westsideSmooth((-650-z)/50);
  let lake=1;
  for(let i=0;i<2;i++){const p=wassPonds[i];
    const dx=Math.max(p.left-x,0,x-p.right),dz=Math.max(p.north-z,0,z-p.south);lake=Math.min(lake,westsideSmooth(Math.hypot(dx,dz)/24));
  }
  const rolling=1.5+2.4*Math.sin(x*.019+z*.014)**2+3.1*Math.cos(x*.012-z*.021)**2;
  const summit=22*Math.exp(-(((x-420)/175)**2+((z+1390)/160)**2));
  return lerp(northTerrain(x,-650),edge*lake*(rolling+summit),blend);
}
function wassSurface(x,z){
  if(wassWaterAt(x,z))return -8;
  if(bowlDeck(wassBowl,x,z))return transitionY(wassBowl,bowlRadius(wassBowl,x,z));
  if(wassPumpAt(x,z))return wassPump.height(x,z);
  if(wassInside(wassCoaster,x,z))return industrialDeckHeight(wassCoaster,x,z);
  for(const r of wassRamps)if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2)return r.height(z);
  return wassTerrain(x,z);
}
const wassDownhillGates=segbroekCheckpoints(wassDownhillPath,{'120,-1180':'Wassenaarse Slag finish'}).map(g=>({...g,minY:wassSurface(g.x,g.z)-1}));
function wassPlace(x,z){
  if(!wassLandAt(x,z))return null;
  if(bowlDeck(wassBowl,x,z))return 'Duinrell · Bowl';
  if(wassInside(wassCoaster,x,z)&&industrialDeckHeight(wassCoaster,x,z)>.8)return 'Duinrell · Coaster Grind';
  if(wassPumpAt(x,z))return 'Duinrell · Pumptrack';
  if(wassInside(wassStreet,x,z))return 'Duinrell · Skatepark';
  if(wassInside(wassTiki,x,z))return 'Tikibad';
  if(wassInside(wassDuinrell,x,z))return 'Duinrell';
  if(wassInside(wassVillage,x,z))return 'Wassenaar · Langstraat';
  if(wassInside(wassPaauw,x,z))return 'De Paauw';
  if(wassInside(wassBackershagen,x,z))return 'Backershagen';
  if(x>=2700&&z>-500)return 'Leidschendam · Duinlink';
  if(x>=1400)return 'Landgoederenroute';
  if(x<200&&z>-1320&&z<-1090)return 'Wassenaarse Slag';
  if(x>=240&&x<580&&z<-1260)return 'Duinen · Downhill';
  if(x<300&&z<-1320)return 'Berkheide';
  if(x<800)return 'Ganzenhoek · Duinen';
  return 'Wassenaar';
}
const wassRoadPaths=[wassLoopAnchors,wassTourAnchors,wassDownhillAnchors,
  [[1475,-820],[1550,-760],[1600,-760],[1675,-760],[1720,-760],[1780,-760],[1870,-850]],
  [[2780,-450],[2780,-700],[2735,-700],[2690,-700],[2550,-650],[2400,-620]],
  [[2400,-620],[2300,-500],[2200,-400],[2100,-330],[2100,-265],[2100,-200],[2100,-100],[2100,0],[2100,135]],
  [[1020,-1100],[1042,-1060]],[[1020,-1100],[990,-1040],[950,-1035],[850,-1035]],
  [[1130,-1085],[1110,-1030],[1110,-1010]],[[1130,-1085],[1190,-1130],[1190,-1190],[1182,-1190]],
  [[820,-1160],[815,-1190],[825,-1188]],[[1300,-1080],[1375,-1120]],
  [[90,-1180],[64,-1180]],[[500,-650],[580,-650],[680,-650],[720,-620],[720,-540]]
];
function wassRoadAt(x,z,radius=8){return wassRoadPaths.some(path=>industrialPathNear(path,x,z,radius));}
function wassRoadHeight(x,z){
  if(wassLandAt(x,z))return wassSurface(x,z);
  if(northLandAt(x,z))return northSurface(x,z);
  if(royalLandAt(x,z))return royalSurface(x,z);
  if(leidsLandAt(x,z))return leidsSurface(x,z);
  if(eastsideLandAt(x,z))return eastsideSurface(x,z);
  return 0;
}

function addWassenaarDistrict(mesh,solids,rails,lamps){
  const paint='81d8af',sand='cdb788',stone='e1d3b8';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const ground=(x,z)=>wassTerrain(x,z);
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
  const label=(text,x,y,z,facing=1,cell=.15,back='557d7f',board=true)=>{
    const w=(text.length*4-1)*cell;if(board)trim(x,y,z,w+.6,cell*7.7,.18,back);
    const at=(u,v)=>[x+u*facing,y+v,z+facing*.102];
    for(let i=0;i<text.length;i++)for(let j=0;j<5;j++)for(let k=0;k<3;k++){
      if(glyphs[text[i]]?.[j]?.[k]!=='1')continue;
      const u=-w/2+(4*i+k)*cell,v=2.5*cell-j*cell;
      mesh.quad(at(u,v),at(u,v-cell*.88),at(u+cell*.88,v-cell*.88),at(u+cell*.88,v),'f6e8cd',0,true);
    }
    return w;
  };
  const sign=(text,x,z,y=ground(x,z))=>{const w=label(text,x,y+2.4,z);label(text,x,y+2.4,z,-1,.15,'557d7f',false);
    for(const side of [-.35,.35])mesh.tube([x+w*side,y,z],[x+w*side,y+1.8,z],.06,.06,'606d73',5);};
  const tile=(b,c='c5b6ae')=>{
    rect(b.left,b.right,b.north,b.south,.034,c);
    for(let x=b.left;x<b.right;x+=5)rect(x,x+.05,b.north,b.south,.04,'a9a3a1');
    for(let z=b.north;z<b.south;z+=5)rect(b.left,b.right,z,z+.05,.04,'a9a3a1');
  };
  const holes=[...wassWater,wassBowlDeck];
  for(const b of wassBounds){
    const xs=[b.left,b.right],zs=[b.north,b.south];
    if(b.left<820){for(let x=b.left+5;x<820;x+=5)xs.push(x);xs.push(820);for(let z=b.north+5;z<b.south;z+=5)zs.push(z);}
    for(const w of holes){for(const x of [w.left,w.right])if(x>b.left&&x<b.right)xs.push(x);for(const z of [w.north,w.south])if(z>b.north&&z<b.south)zs.push(z);}
    const xx=[...new Set(xs)].sort((a,b)=>a-b),zz=[...new Set(zs)].sort((a,b)=>a-b),pt=(x,z)=>[x,ground(x,z)-.018,z];
    for(let i=1;i<xx.length;i++)for(let j=1;j<zz.length;j++){
      const l=xx[i-1],r=xx[i],n=zz[j-1],s=zz[j],x=(l+r)/2,z=(n+s)/2;
      if(holes.some(w=>wassInside(w,x,z)))continue;
      const patch=Math.sin(x*.035+z*.019)+Math.sin(z*.06-x*.012),color=x<185?patch>1.2?'b8ad7b':sand:x<820?patch>1.2?'a5ac78':'9eab80':'91a98a';
      mesh.quad(pt(l,n),pt(l,s),pt(r,s),pt(r,n),color);
    }
  }
  rect(-437,-57,-1590,-650,-1.62,'407b94',1);rect(-57,32,-1550,-650,-1.46,'d9bb8f');
  for(const w of wassWater){
    rect(w.left,w.right,w.north,w.south,-1.42,'508e9e',1);
    for(const [a,b] of [[[w.left,w.north],[w.right,w.north]],[[w.left,w.south],[w.right,w.south]],[[w.left,w.north],[w.left,w.south]],[[w.right,w.north],[w.right,w.south]]])
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'929f9d',0,true);
  }
  for(const [i,b] of wassBridges.entries()){
    rect(b.left,b.right,b.north,b.south,.024,'c5b6a2');
    for(const z of [b.north+.25,b.south-.25])rail('Wass_Bridge_'+i+'_'+z,[b.left+.25,.65,z],[b.right-.25,.65,z]);
  }
  for(const x of [2718,2752])for(const [i,[n,s]] of [[-896,-715],[-685,-465],[-435,-268]].entries())rail('Wass_Vliet_'+x+'_'+i,[x,.66,n],[x,.66,s],'d7c8aa');
  // Dune grass, low shrubs and conifers follow the actual terrain.
  for(let i=0;i<760;i++){
    const x=45+i*83%760,z=-666-i*113%870;
    if(wassRoadAt(x,z,9)||wassWaterAt(x,z))continue;
    grass(x,z,i);if(i%5===0)shrub(x,z,i);if(x>250&&i%13===0&&!wassRoadAt(x,z,13))tree(x,z,i,.68+i%4*.09);
  }
  for(const path of [wassLoopAnchors,wassDownhillAnchors])for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i],dx=c-a,dz=d-b,length=Math.hypot(dx,dz);
    for(let t=4;t<length-4;t+=7)for(const side of [-1,1]){
      const x=a+dx*t/length-dz/length*side*9.8,z=b+dz*t/length+dx/length*side*9.8;
      if(x>800||z>-650||wassRoadAt(x,z,8)||wassWaterAt(x,z))continue;
      grass(x,z,i);grass(x+.65,z+.4,i+1);if(i%3===0)shrub(x,z,i);
    }
  }
  // Small coastal pavilion and marked dune descent, with the ocean extending north.
  const pavilionX=52,pavilionZ=-1200,pavilionY=ground(pavilionX,pavilionZ);
  box(pavilionX,pavilionZ,18,24,4.8,'b88d72',pavilionY);gable(pavilionX,pavilionZ,19,25,pavilionY+4.8,2.5,'89727b');
  for(const z of [-1208,-1200,-1192])trim(pavilionX+9.1,pavilionY+2.6,z,.16,2.2,3.8,'79a0b1');
  sign('WASSENAARSE SLAG',102,-1191);sign('BERKHEIDE',153,-1383);sign('GANZENHOEK',269,-943);
  sign('DUINEN DOWNHILL',436,-1381);sign('MEIJENDEL',510,-665);sign('DUINRELL',814,-1149);
  for(const [i,[x,z]] of [[120,-1165],[183,-1215],[253,-1247],[340,-1325],[430,-1398],[512,-1370]].entries()){
    if(wassRoadAt(x,z,8))continue;box(x,z,2.4,.62,.44,'a1836a');lamp(x+3,z);if(i%2===0)shrub(x-2,z,i);
  }
  // Colorful Duinrell entrance, original Tiki-inspired building and skating park.
  for(const [l,r,n,s] of [[800,1240,-1270,-1208],[800,1040,-1208,-1080],[1040,1240,-1138,-1080],
    [800,900,-1080,-900],[970,1089,-1080,-900],[1131,1240,-1080,-900],[900,970,-1080,-1010],[900,970,-955,-900],
    [1089,1131,-1080,-1006],[1089,1131,-954,-900]]){
    if(l<820)rect(820,r,n,s,.004,'a6b99b');else rect(l,r,n,s,.004,'a6b99b');
  }
  tile(wassStreet,'c5c6c7');addTransitionBowl(mesh,wassBowl);
  for(const [x,z] of [[1004,-1111],[1036,-1089]]){
    box(x,z,3.2,3.2,7,'e5b68b',0);trim(x,7.4,z,4.1,.8,4.1,'6f9c9b');
  }
  mesh.tube([1004,7.3,-1111],[1036,7.3,-1089],.35,.35,'d69b78',8);
  label('DUINRELL',1020,8.2,-1110,1,.28,'557d7f');
  box(850,-982,45,63,12,'b4c6ca',0);trim(850,12.4,-982,46,.8,64,'5e97af');
  for(let z=-1009;z<-952;z+=7)trim(872.6,5.8,z,.17,7.8,6.1,'79bbcb');
  label('TIKIBAD',850,8.8,-1013.6,-1,.24,'457c96');
  // Original curved water-slide silhouettes over the pool, away from riding paths.
  for(const [j,color] of ['cf897f','79bdc7','e8c180'].entries()){
    const points=Array.from({length:36},(_,i)=>{const t=i/35,a=t*tau*1.35;return [932+Math.cos(a+j*.7)*(10+j*3),13-j*1.1-t*11,-980+Math.sin(a+j*.7)*(14+j*3)];});
    for(let i=1;i<points.length;i++){mesh.tube(points[i-1],points[i],.8,.8,color,9);if(i%8===0)mesh.tube([points[i][0],-1.4,points[i][2]],points[i],.14,.12,'9aabb5',6);}
  }
  sign('TIKIBAD',863,-1051);sign('DUINRELL SKATEPARK',1058,-1067);
  rail('Wass_Street_Rail',[1042,.66,-1048],[1042,.66,-1019],'f1d8ae');box(1028,-1020,12,1.45,.42,'9aabc0',0);rail('Wass_Street_Ledge',[1022,.56,-1020],[1034,.56,-1020]);
  rail('Wass_Bowl_Street',[1150,.66,-1005],[1150,.66,-960]);
  const p=wassPump;
  for(let i=0,steps=p.rollers*12;i<steps;i++)for(let j=0;j<12;j++){
    const a=i*tau/steps,b=(i+1)*tau/steps,u=lerp(-p.width,p.width,j/12),v=lerp(-p.width,p.width,(j+1)/12);
    const pt=(angle,o)=>{const [x,z]=p.point(angle,o);return [x,p.height(x,z)+.012,z];};
    mesh.quad(pt(a,u),pt(b,u),pt(b,v),pt(a,v),j===0||j===11?'c4b498':j===1||j===10?'96d4b7':'727f91');
  }
  for(let i=0;i<96;i++){
    const pt=angle=>{const [x,z]=p.point(angle,.025);return [x,p.height(x,z)+.03,z];};
    mesh.tube(pt(i*tau/96),pt((i+1)*tau/96),.035,.035,'f3dfae',5);
  }
  sign('DUINRELL SPEED TRACK',1130,-1245);
  // Fictional rideable coaster maintenance decks and two elevated, undulating grind rails.
  const d=wassCoaster,h=d.height;
  for(const [l,r] of [[d.riseEnd,d.gapLeft],[d.gapRight,d.fallStart]]){
    box((l+r)/2,(d.north+d.south)/2,r-l,d.south-d.north,h,'9cabbc',0);rect(l,r,d.north,d.south,h+.016,'7e8ba0');
    for(let x=l+3;x<r-2;x+=8){trim(x,h*.48,d.north-.07,5.3,h*.6,.14,'7497a9');trim(x,h*.48,d.south+.07,5.3,h*.6,.14,'7497a9');}
  }
  for(const [l,r] of [[d.left,d.riseEnd],[d.fallStart,d.right]])for(let i=0;i<16;i++){
    const a=lerp(l,r,i/16),b=lerp(l,r,(i+1)/16),y=industrialDeckHeight(d,a,d.north),v=industrialDeckHeight(d,b,d.north);
    mesh.quad([a,y,d.north],[b,v,d.north],[b,v,d.south],[a,y,d.south],'9baebc');for(const z of [d.north,d.south])mesh.quad([a,0,z],[b,0,z],[b,v,z],[a,y,z],'75869c',0,true);
  }
  for(const [i,path] of wassCoasterSections.entries()){
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j];mesh.tube(a,b,.09,.09,'d88a76',8);mesh.tube([a[0],a[1],a[2]+1.5],[b[0],b[1],b[2]+1.5],.09,.09,'d88a76',8);
      const len=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=1;t<len;t+=3){const [x,y,z]=a.map((v,k)=>lerp(v,b[k],t/len));mesh.tube([x,y-.15,z],[x,y-.15,z+1.5],.09,.09,'8a8795',6);mesh.tube([x,h,z+.75],[x,y-.15,z+.75],.10,.10,'8a8795',6);}
    }
    rails.push(makeRail(path,'Wass_Coaster_'+i));
  }
  rail('Wass_Coaster_Descent',[d.fallStart,h+.65,wassCoasterZ],[d.right,.65,wassCoasterZ],'d88a76');
  for(const x of [d.gapLeft-.4,d.gapRight+.3])rect(x-.2,x+.2,d.north+1,d.south-1,h+.04,paint);
  label('COASTER GRIND',886,h+.9,d.north-.4,-1,.19,'627986');
  // An original ornamental looping coaster silhouette gives the park a recognizable skyline.
  const loopX=935,loopZ=-1241,loopRadius=11,loopCenter=15;
  const loopPoint=(i,side)=>[loopX+Math.cos(i*tau/56)*loopRadius,loopCenter+Math.sin(i*tau/56)*loopRadius,loopZ+side];
  for(let i=0;i<56;i++){
    for(const side of [-.9,.9])mesh.tube(loopPoint(i,side),loopPoint(i+1,side),.12,.12,'d88a76',8);
    if(i%2===0)mesh.tube(loopPoint(i,-.9),loopPoint(i,.9),.09,.09,'8a8795',6);
  }
  for(const [x,y,z] of [[924,15,loopZ],[930,5,loopZ],[940,5,loopZ],[946,15,loopZ]]){
    mesh.tube([x-3,0,z-3],[x,y,z],.18,.16,'7b8998',8);mesh.tube([x+3,0,z+3],[x,y,z],.18,.16,'7b8998',8);
    for(const side of [-1,1])solids.push({x:x+side*3,z:z+side*3,w:.45,d:.45,base:0,top:y});
  }
  for(const [i,[x,z]] of [[845,-1250],[885,-1248],[990,-1245],[1025,-1255],[1215,-1247],[1218,-1140],
    [1205,-1060],[1200,-935],[1145,-925],[1000,-925],[815,-1120],[982,-1125]].entries()){
    if(!wassRoadAt(x,z,11)&&!wassPumpAt(x,z)&&!wassWaterAt(x,z)){tree(x,z,i,1.15);lamp(x+3,z);}
  }
  // Wassenaar village: historical church, gabled houses, a walkable central plaza.
  tile(wassVillage,'d6c1ae');box(1335,-1102,22,28,12,'ba987c',0);gable(1335,-1102,23,29,12,6,'727e90');
  box(1335,-1115,12,12,24,'b88d79',0);mesh.tube([1335,24,-1115],[1335,38,-1115],6,.02,'758195',8);
  for(const z of [-1107,-1099,-1091])for(const side of [-1,1]){trim(1335+side*11.1,6.3,z,.17,5.1,2.3,'dbc3a6');trim(1335+side*11.2,6.3,z,.10,4.4,1.6,'6f8fa3');}
  sign('LANGSTRAAT',1385,-1130);rail('Wass_Town_Rail',[1375,.66,-1106],[1375,.66,-1070]);
  box(1390,-1026,18,1.45,.42,'8da0b2',0);rail('Wass_Town_Ledge',[1381,.55,-1026],[1399,.55,-1026]);
  // De Paauw architecture and the wooded Backershagen estate with an accessible garden bridge.
  rect(wassPaauw.left,wassPaauw.right,wassPaauw.north,wassPaauw.south,.004,'8eaa86');
  box(1544,-844,54,30,12,'ded6bf',0);gable(1544,-844,55,31,12,4,'8c8a93');
  for(const x of [1522,1533,1544,1555,1566])for(const y of [2.8,7.2]){trim(x,y,-828.9,3.2,3.1,.2,'849bad');trim(x,y,-828.75,.10,3.1,.10,'e1d7bd');}
  for(const x of [1533,1555])mesh.tube([x,0,-826],[x,10,-826],.6,.6,'e2d7bf',10);
  trim(1544,10.3,-826,27,.7,5,'e4d7c2');mesh.tri([1530,10.7,-823],[1558,10.7,-823],[1544,14.4,-823],'e1d0b4',0,true);
  label('DE PAAUW',1544,9,-828.6,1,.22,'728996');sign('DE PAAUW',1491,-800);
  for(const [l,r,n,s] of [[1585,1780,-880,-800],[1585,1630,-800,-725],[1720,1780,-800,-725],[1585,1780,-725,-690]])rect(l,r,n,s,.004,'87a786');
  sign('BACKERSHAGEN',1602,-785);
  const reserved=[wassDuinrell,wassVillage,wassPaauw,wassBackershagen];
  for(let i=0;i<160;i++){
    const x=1405+i*113%1725,z=-310-i*127%1030;
    if(!wassLandAt(x,z)||wassWaterAt(x,z)||wassRoadAt(x,z,15)||reserved.some(b=>wassInside(b,x,z)))continue;
    tree(x,z,i,.9+i%3*.15);if(i%4===0)shrub(x+2,z,i);
  }
  for(let i=0;i<52;i++){
    const x=1589+i*47%185,z=-875+i*61%180;
    if(!wassWaterAt(x,z)&&!wassRoadAt(x,z,10))tree(x,z,i,1.15);
  }
  const home=(x,z,i)=>{
    const w=12,d=14,h=8+i%4*1.6,c=['c28e78','cbb0a0','a98683','d6b699','aab3b7'][i%5];
    box(x,z,w,d,h,c,0);gable(x,z,w+.3,d+.3,h,2.6+i%3*.55,'776f80');
    for(const side of [-1,1]){trim(x,1.1,z+side*7.13,1.6,2.2,.18,'536b84');for(let y=3;y<h-.5;y+=2.6)for(const u of [-3.6,0,3.6]){trim(x+u,y,z+side*7.07,1.8,1.85,.14,stone);trim(x+u,y,z+side*7.17,1.44,1.49,.08,'7597b1');}}
  };
  for(const [row,[x,z,n,axis]] of [[1260,-1200,22,0],[1260,-1160,16,0],[1250,-990,13,0],[1280,-945,14,0],[1390,-1190,12,1],[1790,-1000,14,0],[2320,-340,22,0],[2850,-360,10,1]].entries())for(let i=0;i<n;i++){
    const px=x+(axis?0:i*19),pz=z+(axis?i*19:0);
    if(!wassLandAt(px,pz)||wassRoadAt(px,pz,16)||[...reserved,...wassWater].some(b=>wassInside({left:b.left-9,right:b.right+9,north:b.north-9,south:b.south+9},px,pz))||
      Object.values(wassSpots).some(({spawn})=>Math.hypot(px-spawn.x,pz-spawn.z)<14))continue;
    home(px,pz,row+i);
  }
  sign('LEIDSCHENDAM',2770,-282);sign('WASSENAAR',2767,-248,0);sign('LANDGOEDEREN',2058,-805);sign('SCHEVENINGEN',1325,-673);
  for(const [x,z] of [[1013,-1064],[1074,-1012],[1133,-1006],[1160,-954],[1253,-1127],[1435,-1020],[1482,-866],[1580,-787],[2680,-461],[2788,-440]])if(!wassRoadAt(x,z,7))lamp(x,z);
  for(const r of wassRamps)for(let i=0;i<20;i++){
    const a=r.z-r.d/2+i*r.d/20,b=a+r.d/20,l=r.x-r.w/2,rr=r.x+r.w/2;
    mesh.quad([l,r.height(a)+.008,a],[l,r.height(b)+.008,b],[rr,r.height(b)+.008,b],[rr,r.height(a)+.008,a],'8facbf');
    for(const x of [l,rr])mesh.quad([x,0,a],[x,0,b],[x,r.height(b),b],[x,r.height(a),a],'7185a6',0,true);
    if(i===0)mesh.quad([l,0,a],[rr,0,a],[rr,r.h,a],[l,r.h,a],'7185a6',0,true);
  }
  // Road strips follow the same analytic dune height used by collisions and physics.
  const road=(path,width,marked,index)=>{
    const parts=path.map(([x,z],i)=>{const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);return {x,z,sx:-(d-b)/len,sz:(c-a)/len};});
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length;
      if(index===0&&i>42)continue;
      const pos=(t,side,offset)=>{const x=lerp(a.x+a.sx*side,b.x+b.sx*side,t),z=lerp(a.z+a.sz*side,b.z+b.sz*side,t),y=wassRoadHeight(x,z);return [x,(y>-8?y:0)+offset,z];};
      const curved=Math.min(a.x,b.x)<820;
      for(let j=0,count=Math.ceil(length/(curved?3:5));j<count;j++){
        const t=j/count,u=(j+1)/count,band=(l,r,h,c)=>mesh.quad(pos(t,l,h),pos(u,l,h),pos(u,r,h),pos(t,r,h),c);
        band(-width,-width+.7,.075,'c5b18c');band(width-.7,width,.075,'c5b18c');
        for(let lane=0,lanes=curved?6:1;lane<lanes;lane++)band(lerp(-width+.7,width-.7,lane/lanes),lerp(-width+.7,width-.7,(lane+1)/lanes),.091,'858985');
        if(marked)for(const side of [-1,1])band(side*3.1-.12,side*3.1+.12,.118,paint);
      }
      if(marked)for(let distance=3;distance<length-2;distance+=8.2){
        const x=a.x+nx*distance,z=a.z+nz*distance;
        const p=(u,v)=>{const xx=x+nx*u-nz*v,zz=z+nz*u+nx*v;return [xx,Math.max(0,wassRoadHeight(xx,zz))+.124,zz];};
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  for(const [i,path] of wassRoadPaths.entries())road(path,i<=2?6.9:4.7,i<=2,i);
}
