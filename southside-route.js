'use strict';

// Stylised Escamp and Laak, joined to the south edge of the existing city.
const southsideBounds=[
  {left:300,right:900,north:895,south:1480},
  {left:900,right:1210,north:1075,south:1480}
];
const southsidePark={left:440,right:840,north:920,south:1234};
const southsidePond={left:625,right:738,north:1077,south:1164};
const southsideCanal={left:900,right:1210,north:1195,south:1215};
const southsideWater=[southsidePond,southsideCanal];
const southsideBridges=[
  {left:625,right:738,north:1113,south:1127},
  {left:1163,right:1177,north:1195,south:1215},
  {left:1008,right:1022,north:1195,south:1215}
];
const southsideStart={x:700,z:720,heading:Math.PI};
const southsideAnchors=[
  [700,720],[700,750],[700,780],[700,790],[685,797],[670,797],[640,797],
  [640,830],[640,855],[640,895],[640,925],[680,940],[720,940],[760,940],
  [795,960],[815,995],[815,1040],[815,1080],[815,1120],[815,1160],
  [790,1190],[750,1210],[710,1210],[670,1210],[630,1210],[590,1210],
  [550,1210],[510,1210],[475,1190],[445,1160],[430,1120],[430,1080],
  [430,1040],[415,1010],[380,985],[345,985],[330,1015],[330,1050],
  [330,1090],[330,1130],[345,1170],[365,1205],[365,1250],[365,1290],
  [380,1325],[415,1350],[455,1350],[495,1350],[535,1350],[575,1350],
  [615,1350],[650,1380],[690,1400],[730,1400],[770,1400],[810,1400],
  [850,1400],[890,1400],[930,1400],[970,1400],[1010,1400],[1050,1380],
  [1080,1350],[1110,1330],[1145,1330],[1170,1300],[1170,1260],[1170,1220],
  [1170,1180],[1140,1150],[1120,1120],[1120,1080],[1120,1040],[1120,1000],
  [1100,956],[1140,945],[1180,945],[1180,934],[1180,872],[1180,855],
  [1124,855],[1124,832],[1124,802],[1124,772],[1122,743],[1104,727],
  [1075,739],[1045,739],[1015,739],[985,739],[970,739],[962,728],
  [962,714],[940,714],[910,714],[880,714],[850,714],[820,714],
  [795,694],[775,674],[745,674],[720,674],[705,674],[700,688],[700,720]
];
const southsideStreetPath=southsideAnchors.slice(6,southsideAnchors.findIndex(([x,z])=>x===1100&&z===956)+1);
const southsideParkPaths=[
  [[640,925],[640,950],[640,971]],
  [[815,995],[770,995],[748,995],[695,995]],
  [[430,1080],[457,1080]],
  [[430,1120],[460,1140],[490,1160],[550,1160],[600,1140],[610,1120],[625,1120],[738,1120],[780,1120],[815,1120]],
  [[650,1210],[650,1182],[650,1168]],
  [[1015,1228],[1015,1215],[1015,1195],[1015,1160],[1050,1140],[1120,1120]],
  [[1110,1330],[1080,1330],[1040,1330],[1010,1310]]
];
const southsidePath=[southsideAnchors[0]];
for(let i=1;i<southsideAnchors.length;i++){
  const [a,b]=southsideAnchors[i-1],[c,d]=southsideAnchors[i],count=Math.ceil(Math.hypot(c-a,d-b)/28);
  for(let j=1;j<=count;j++) southsidePath.push([lerp(a,c,j/count),lerp(b,d,j/count)]);
}
const southsideNames={
  '640,925':'Zuiderpark','815,1120':'Sportcampus Zuiderpark','510,1210':'Zuiderpark South',
  '345,985':'Rustenburg-Oostbroek','365,1205':'Leyweg','415,1350':'Morgenstond',
  '810,1400':'Moerwijk','970,1400':'Spoorwijk','1110,1330':'Station Moerwijk',
  '1170,1260':'Laakkwartier','1180,945':'Laakhavens','1075,739':'Hollands Spoor','700,720':'Haagse Markt'
};
const southsideGates=southsidePath.slice(1).map(([x,z],i)=>{
  const [a,b]=southsidePath[i],last=i===southsidePath.length-2;
  return {x,z,heading:Math.atan2(x-a,b-z),radius:last?3.5:Math.min(4.5,Math.hypot(x-a,z-b)*.37),minY:-.35,
    ...(southsideNames[[x,z]]?{name:southsideNames[[x,z]]}:{}),...(last?{finishLine:true}:{})};
});

const southsideSkatepark={left:623,right:748,north:958,south:1042};
const southsideHalfpipe={left:645,right:674,north:975,south:1009,height:2.4,transition:7.5};
const southsideQuarter={left:711,right:740,north:1017,south:1026,height:2.8,transition:9};
const southsidePump={x:533,z:1085,rx:62,rz:42,width:.15};
const southsidePumpAngle=(x,z)=>Math.atan2((z-southsidePump.z)/southsidePump.rz,(x-southsidePump.x)/southsidePump.rx);
const southsidePumpOffset=(x,z)=>Math.hypot((x-southsidePump.x)/southsidePump.rx,(z-southsidePump.z)/southsidePump.rz)-1;
const southsidePumpPoint=(a,o=0)=>[southsidePump.x+Math.cos(a)*southsidePump.rx*(1+o),southsidePump.z+Math.sin(a)*southsidePump.rz*(1+o)];
const southsidePumpCircuit={progressAt:southsidePumpAngle,offset:southsidePumpOffset,point:southsidePumpPoint,
  lookahead:.10,lane:.055,limit:.11,loopLength:tau};
function southsidePumpAt(x,z){return Math.abs(southsidePumpOffset(x,z))<southsidePump.width;}
function southsidePumpHeight(x,z){
  const offset=southsidePumpOffset(x,z),a=southsidePumpAngle(x,z);
  const blend=clamp(1-Math.abs(offset)/southsidePump.width,0,1);
  const roller=.22+.91*(.5+.5*Math.sin(a*24+.65))**1.5;
  const bank=(.62+.52*Math.abs(Math.cos(a))**4)*clamp(offset/southsidePump.width,0,1);
  return (roller+bank)*blend**.85;
}
function southsideTransitionHeight(r,x,z,halfpipe=false){
  if(!southsideInside(r,x,z)) return 0;
  const distance=halfpipe?Math.min(z-r.north,r.south-z):z-r.north;
  const t=clamp(1-distance/r.transition,0,1);
  return r.height*t*t;
}
const southsideKicker={x:700,z:1018,w:5.6,d:8,h:1.13,dir:-1};
const southsideCampusKicker={x:785,z:1148,w:6,d:9,h:1.32,dir:-1};
const southsideRamps=[southsideKicker,southsideCampusKicker];
for(const r of southsideRamps) r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;
const southsideSpots={
  zuiderpark:{name:'Zuiderpark',spawn:{x:640,z:925,heading:Math.PI}},
  zuiderSkatepark:{name:'Zuiderpark · Skatepark',spawn:{x:692,z:967,heading:Math.PI}},
  zuiderPumptrack:{name:'Zuiderpark · Pumptrack',spawn:{x:595,z:1085,heading:Math.PI,speed:5}},
  sportcampus:{name:'Sportcampus Zuiderpark',spawn:{x:812,z:1120,heading:-Math.PI/2}},
  rustenburg:{name:'Rustenburg-Oostbroek',spawn:{x:345,z:985,heading:-Math.PI/2}},
  leyweg:{name:'Leyweg',spawn:{x:365,z:1205,heading:Math.PI}},
  morgenstond:{name:'Morgenstond',spawn:{x:445,z:1350,heading:Math.PI/2}},
  moerwijk:{name:'Moerwijk',spawn:{x:810,z:1400,heading:Math.PI/2}},
  spoorwijk:{name:'Spoorwijk',spawn:{x:970,z:1400,heading:Math.PI/2}},
  stationMoerwijk:{name:'Station Moerwijk',spawn:{x:1090,z:1330,heading:-Math.PI/2}},
  laakkwartier:{name:'Laakkwartier',spawn:{x:1170,z:1260,heading:0}}
};
const southsideInside=(b,x,z)=>x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;
function southsideLandAt(x,z){return southsideBounds.some(b=>southsideInside(b,x,z));}
function southsideWaterAt(x,z){return southsideWater.some(b=>southsideInside(b,x,z))&&!southsideBridges.some(b=>southsideInside(b,x,z));}
function southsidePlace(x,z){
  if(!southsideLandAt(x,z)) return null;
  if(southsideInside(southsideSkatepark,x,z)) return 'Zuiderpark · Skatepark';
  if(Math.hypot((x-533)/72,(z-1085)/50)<1.02) return 'Zuiderpark · Pumptrack';
  if(x>=748&&x<=840&&z>=1040&&z<=1190) return 'Sportcampus Zuiderpark';
  if(southsideInside(southsidePark,x,z)) return 'Zuiderpark';
  if(x<440&&z<1080||z<920) return 'Rustenburg-Oostbroek';
  if(x<440&&z<1305) return 'Leyweg';
  if(x<625) return 'Morgenstond';
  if(x>=1040&&z>=1290&&z<=1370) return 'Station Moerwijk';
  if(x>=900&&z<1290) return 'Laakkwartier';
  if(x>=900) return 'Spoorwijk';
  return 'Moerwijk';
}
function southsideRoadAt(x,z,radius=8){
  return [southsideStreetPath,...southsideParkPaths].some(path=>industrialPathNear(path,x,z,radius));
}
function southsideSurface(x,z){
  if(southsideWaterAt(x,z)) return -8;
  if(southsideInside(southsideHalfpipe,x,z)) return southsideTransitionHeight(southsideHalfpipe,x,z,true);
  if(southsideInside(southsideQuarter,x,z)) return southsideTransitionHeight(southsideQuarter,x,z);
  if(southsidePumpAt(x,z)) return southsidePumpHeight(x,z);
  for(const r of southsideRamps) if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2) return r.height(z);
  return 0;
}

function addSouthsideDistrict(mesh,solids,rails,lamps){
  const paint='81e0a1',stone='d0c4ae';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const box=(x,z,w,d,h,c,base=0)=>{
    trim(x,base+h/2,z,w,h,d,c);solids.push({x,z,w,d,base,top:base+h});
  };
  const tile=(l,r,n,s,c='c5b7ad')=>{
    rect(l,r,n,s,.021,c);
    for(let x=l;x<r;x+=4) rect(x,x+.05,n,s,.027,'a7a5a1');
    for(let z=n;z<s;z+=4) rect(l,r,z,z+.05,.027,'a7a5a1');
  };
  const rail=(name,a,b,c='d5d9d3')=>{
    mesh.tube(a,b,.065,.065,c,7);
    const count=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/7));
    for(let i=0;i<=count;i++){
      const t=lerp(.03,.97,i/count),[x,y,z]=a.map((v,k)=>lerp(v,b[k],t));
      mesh.tube([x,Math.max(0,Math.min(y,southsideSurface(x,z))),z],[x,y,z],.05,.043,'777a84',6);
    }
    rails.push(makeRail([a,b],name));
  };
  const tree=(x,z,i,scale=1)=>{
    const h=(3.5+i%3*.55)*scale;
    mesh.tube([x,0,z],[x+.1,h,z],.19*scale,.09*scale,'806b59',6);
    mesh.ellipsoid(x,h+.35*scale,z,1.95*scale,2.1*scale,1.8*scale,i%2?'729782':'91ad7b',9,5);
    mesh.ellipsoid(x+.7*scale,h+.6*scale,z+.3*scale,1.1*scale,1.2*scale,1.1*scale,'9bb48c',7,4);
    solids.push({x,z,w:.4*scale,d:.4*scale,base:0,top:h});
  };
  const lamp=(x,z)=>{
    mesh.tube([x,0,z],[x,3.8,z],.08,.055,'646977',6);
    trim(x,3.78,z,.45,.25,.36,'ffe1a4');trim(x,3.96,z,.54,.11,.44,'646977');lamps.push([x,3.66,z]);
  };
  const bench=(x,z)=>{
    box(x,z,2.4,.62,.44,'917568');trim(x,.78,z-.22,2.4,.42,.18,'ba9677');
  };
  const label=(text,x,y,z,facing=1,cell=.15,back='617d78',drawBoard=true)=>{
    const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','001','101','111'],Q:['111','101','101','111','001']};
    const w=(text.length*4-1)*cell;
    if(drawBoard) trim(x,y,z,w+.6,cell*7.7,.18,back);
    const at=(u,v)=>[x+u*facing,y+v,z+facing*.102];
    for(let i=0;i<text.length;i++){
      const glyph=glyphs[text[i]];if(!glyph) continue;
      for(let j=0;j<5;j++) for(let k=0;k<3;k++) if(glyph[j][k]==='1'){
        const u=-w/2+(4*i+k)*cell,v=2.5*cell-j*cell;
        mesh.quad(at(u,v),at(u,v-cell*.88),at(u+cell*.88,v-cell*.88),at(u+cell*.88,v),'f6e8cd',0,true);
      }
    }
    return w;
  };
  const sign=(text,x,z,facing=1)=>{
    const w=label(text,x,2.45,z,facing);
    label(text,x,2.45,z,-facing,.15,'617d78',false);
    for(const side of [-.35,.35]) mesh.tube([x+w*side,0,z],[x+w*side,1.92,z],.065,.065,'606d73',5);
  };
  const home=(x,z,i,w=15,d=13)=>{
    const h=7.6+i%4*.8,c=['b78370','c7a48a','a98076','bca68d','b19d96'][i%5];
    box(x,z,w,d,h,c);
    const a=[x-w/2-.2,h,z-d/2-.2],b=[x+w/2+.2,h,z-d/2-.2],f=[x+w/2+.2,h,z+d/2+.2],g=[x-w/2-.2,h,z+d/2+.2];
    const p=[x-w*.34,h+2.3,z],q=[x+w*.34,h+2.3,z];
    mesh.quad(a,p,q,b,'736775');mesh.tri(b,q,f,'81727d');mesh.quad(f,q,p,g,'736775');mesh.tri(g,p,a,'81727d');
    for(const side of [-1,1]){
      for(let y=2.3;y<h-1;y+=2.6) for(let u=-w/2+2;u<w/2-1;u+=3.8){
        trim(x+u,y,z+side*(d/2+.08),2.1,1.7,.15,stone);
        trim(x+u,y,z+side*(d/2+.18),1.79,1.41,.10,'68859a');
        trim(x+u,y,z+side*(d/2+.26),.07,1.43,.09,stone);
      }
      for(let y=2.3;y<h-1;y+=2.6) for(let v=-d/2+2;v<d/2-1;v+=3.8)
        trim(x+side*(w/2+.09),y,z+v,.13,1.45,1.8,'72909e');
      trim(x,1.1,z+side*(d/2+.15),1.35,2.2,.19,'6c6d74');
      trim(x,h-.16,z+side*(d/2+.09),w,.22,.23,stone);
    }
  };
  // Park and canal cutouts are real water surfaces with solid, rideable bridge decks.
  for(const b of southsideBounds){
    const xs=[b.left,b.right],zs=[b.north,b.south];
    for(const w of southsideWater){
      for(const x of [w.left,w.right]) if(x>b.left&&x<b.right) xs.push(x);
      for(const z of [w.north,w.south]) if(z>b.north&&z<b.south) zs.push(z);
    }
    xs.sort((a,b)=>a-b);zs.sort((a,b)=>a-b);
    for(let i=1;i<xs.length;i++) for(let j=1;j<zs.length;j++){
      const l=xs[i-1],r=xs[i],n=zs[j-1],s=zs[j];
      if(!southsideWater.some(w=>southsideInside(w,(l+r)/2,(n+s)/2))) rect(l,r,n,s,-.024,'a8aa98');
    }
  }
  const p=southsidePark,w=southsidePond;
  for(const [l,r,n,s] of [[p.left,p.right,p.north,w.north],[p.left,p.right,w.south,p.south],[p.left,w.left,w.north,w.south],[w.right,p.right,w.north,w.south]])
    rect(l,r,n,s,-.009,'83a183');
  for(const water of southsideWater){
    rect(water.left,water.right,water.north,water.south,-1.38,'52899c',1);
    for(const [a,b] of [[[water.left,water.north],[water.right,water.north]],[[water.left,water.south],[water.right,water.south]],
      [[water.left,water.north],[water.left,water.south]],[[water.right,water.north],[water.right,water.south]]])
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'9c9b99',0,true);
  }
  for(const [i,b] of southsideBridges.entries()){
    rect(b.left,b.right,b.north,b.south,.024,'cabaa8');
    if(b.right-b.left>b.south-b.north) for(const z of [b.north+.35,b.south-.35])
      rail('Zuiderpark_Bridge_'+z,[b.left+.25,.65,z],[b.right-.25,.65,z],'e5d8b8');
    else for(const x of [b.left+.35,b.right-.35]) rail('Laak_Bridge_'+i+'_'+x,[x,.66,b.north+.25],[x,.66,b.south-.25]);
  }
  // Park entrances, a lake promenade, theatre and lush paths.
  sign('ZUIDERPARK',652,931,1);sign('VELUWEPLEIN',623,948,1);
  for(const x of [633,647]){
    box(x,917,.65,.65,3.8,'b8a78d');trim(x,3.80,917,.9,.28,.9,'d0baa0');
  }
  trim(640,3.72,917,14.4,.34,.60,'729a86');
  label('ZUIDERPARK',640,3.72,916.59,-1,.22,'628c7b');
  sign('ZUIDERPARK THEATER',576,989,1);
  const stageX=570,stageZ=1000;
  box(stageX,stageZ,22,10,.85,'b9b3a5');trim(stageX,4.35,stageZ-4.8,22,.55,2,'77899b');
  for(const x of [stageX-10,stageX+10]) box(x,stageZ-4.5,.42,.42,4.3,'74828b');
  for(let i=0;i<5;i++) box(stageX,stageZ+12+i*2.7,23+i*2,1.25,.25+i*.12,'b4a49a');
  for(const [i,[x,z]] of [[470,979],[485,1000],[515,995],[550,980],[590,974],[615,1027],[609,1050],[615,1175],
    [652,1062],[685,1062],[723,1062],[746,1138],[746,1177],[710,1180],[685,1180],[550,1182],
    [466,1170],[472,1145],[785,1017],[790,1033],[770,1030],[788,1178],[800,1190],[742,931]].entries()){
    if(!southsideRoadAt(x,z,8)&&!southsidePumpAt(x,z)) tree(x,z,i,1.0+i%3*.12);
  }
  for(const [x,z] of [[654,951],[610,1007],[615,1102],[750,1100],[669,1179],[533,1191],[462,1155],[790,1186]])
    if(!southsideRoadAt(x,z,7.5)){lamp(x,z);bench(x+3,z);}
  // Leafy borders and a quiet centre island keep the large park visibly distinct from the housing.
  for(const [i,[x,z]] of [[455,940],[480,935],[510,935],[540,936],[570,937],[595,941],[610,944],
    [469,1030],[457,1060],[457,1100],[491,1180],[510,1189],[567,1189],[590,1188],[696,1188],
    [748,1196],[760,1175],[747,1044],[768,1015],[792,998],[795,967],[763,968],
    [506,1075],[525,1068],[546,1076],[556,1098],[529,1103],[509,1095]].entries()){
    if(!southsideRoadAt(x,z,10)&&!southsidePumpAt(x,z)&&!southsideInside(southsideSkatepark,x,z)) tree(x,z,i,1.1+i%3*.13);
  }
  // The actual Veluweplein skate spot inspires a miniramp, quarterpipe and a street course.
  tile(623,748,958,1042,'b7b2b4');sign('ZUIDERPARK SKATEPARK',692,961,-1);
  const transition=(r,halfpipe,name)=>{
    for(let i=0;i<64;i++){
      const a=lerp(r.north,r.south,i/64),b=lerp(r.north,r.south,(i+1)/64);
      const y=southsideTransitionHeight(r,r.left,a,halfpipe),v=southsideTransitionHeight(r,r.left,b,halfpipe);
      mesh.quad([r.left,y+.013,a],[r.left,v+.013,b],[r.right,v+.013,b],[r.right,y+.013,a],i%8<4?'91a7b3':'a4b9bf');
      for(const x of [r.left,r.right]){
        mesh.quad([x,0,a],[x,0,b],[x,v,b],[x,y,a],'737e96',0,true);
        const side=x===r.left?-.015:.015;
        if(y>.15||v>.15) mesh.quad([x+side,Math.max(0,y-.16),a],[x+side,Math.max(0,v-.16),b],
          [x+side,v,b],[x+side,y,a],'d0bc93',0,true);
      }
    }
    for(const z of halfpipe?[r.north,r.south]:[r.north]){
      mesh.quad([r.left,0,z],[r.right,0,z],[r.right,r.height,z],[r.left,r.height,z],'76859a',0,true);
      rail(name+'_'+z,[r.left+.10,r.height+.055,z],[r.right-.10,r.height+.055,z],'f0d7a1');
    }
  };
  transition(southsideHalfpipe,true,'Zuiderpark_Miniramp_Coping');
  transition(southsideQuarter,false,'Zuiderpark_Quarter_Coping');
  rail('Zuiderpark_Central_Rail',[692,.67,983],[692,.67,1009],'f5d6a8');
  rail('Zuiderpark_Long_Rail',[704,.65,981],[735,.65,981],'d8e1de');
  box(718,1002,21,1.6,.39,'a19da9');rail('Zuiderpark_Ledge',[707.5,.53,1002],[728.5,.53,1002]);
  for(const [x,z] of [[628,965],[744,964],[629,1037],[744,1037]]) lamp(x,z);
  for(let i=0;i<11;i++) trim(633+i*10.4,1.12,1041,9.7,2.24,.23,['a47797','77969f','c7a16b','9e82b3'][i%4]);
  label('WALL OF FAME',685,1.45,1040.82,-1,.19,'776f8e');
  // Original large loop of physical rollers. The surface and visible mesh share the same height function.
  sign('ZUIDERPARK PUMPTRACK',533,1031,1);
  const segments=288,lanes=12;
  for(let i=0;i<segments;i++) for(let j=0;j<lanes;j++){
    const a=i*tau/segments,b=(i+1)*tau/segments;
    const u=lerp(-southsidePump.width,southsidePump.width,j/lanes),v=lerp(-southsidePump.width,southsidePump.width,(j+1)/lanes);
    const pt=(angle,offset)=>{const [x,z]=southsidePumpPoint(angle,offset);return [x,southsidePumpHeight(x,z)+.012,z];};
    const color=j===0||j===lanes-1?'b9ae98':j===1||j===lanes-2?'85cba6':'737f91';
    mesh.quad(pt(a,u),pt(b,u),pt(b,v),pt(a,v),color);
  }
  for(let i=0;i<96;i++){
    const a=i*tau/96,b=(i+1)*tau/96;
    const pt=angle=>{const [x,z]=southsidePumpPoint(angle,.025);return [x,southsidePumpHeight(x,z)+.035,z];};
    mesh.tube(pt(a),pt(b),.035,.035,'f3dfae',5);
  }
  const [startX,startZ]=southsidePumpPoint(0);
  for(let i=0;i<8;i++){
    const u=lerp(-.10,.10,i/8),v=lerp(-.10,.10,(i+1)/8);
    const pt=(a,o)=>{const [x,z]=southsidePumpPoint(a,o);return [x,southsidePumpHeight(x,z)+.038,z];};
    mesh.quad(pt(-.006,u),pt(.006,u),pt(.006,v),pt(-.006,v),i%2?'f2e6c6':'526373');
  }
  sign('PUMP LAP',startX+5,startZ-6,1);
  // Sportcampus: an angular glass sport hall, plaza and a visible stadium field.
  tile(751,806,1105,1180,'c3c4b8');
  box(779,1073,46,54,12.4,'a3aeb4');
  trim(779,12.6,1073,48,.45,55,'7e929b');
  for(const x of [762,770,778,786,794]){
    trim(x,6.35,1100.15,7.2,10.6,.25,'789ba5');
    trim(x,6.35,1100.36,.24,10.6,.23,'c9cec7');
  }
  for(let z=1052;z<1098;z+=6.8) trim(802.13,6.15,z,.20,9.6,6.1,'7298a6');
  label('SPORTCAMPUS',779,10.2,1100.45,1,.24,'5b7885');
  trim(779,3.75,1103,34,.34,4.5,'72929e');
  for(const x of [765,793]) box(x,1105,.30,.30,3.55,'778b8f');
  rail('Sportcampus_Plaza_Rail',[757,.65,1130],[801,.65,1130],'ecd8af');
  box(769,1158,17,1.65,.42,'9da0ab');rail('Sportcampus_Manual_Ledge',[760.5,.55,1158],[777.5,.55,1158]);
  rect(752,798,1182,1200,.019,'6f9b77');rect(773.9,774.1,1183,1199,.025,'e8e1c4');
  for(const x of [756,794]) rect(x-.07,x+.07,1183,1199,.025,'e8e1c4');
  for(const [x,z] of [[756,1110],[803,1110],[803,1176],[755,1176]]) lamp(x,z);
  // Dense Berlage-inspired residential rows and the Leyweg shopping corridor.
  const districtRows=[
    [358,924,5,16,0],[455,905,9,18,0],
    [350,1050,8,18,0],[382,1112,7,18,1],[310,1125,6,17,1],
    [395,1220,6,18,1],[310,1280,8,16,1],
    [420,1310,13,16,0],[420,1388,13,17,0],[420,1450,25,17,0],
    [660,1330,13,16,0],[680,1438,12,16,0],[900,1362,8,16,0],
    [930,1238,8,17,0],[930,1280,7,16,0],[930,1110,9,17,0],[960,1167,7,17,0]
  ];
  for(const [row,[x,z,count,spacing,axis]] of districtRows.entries()){
    for(let i=0;i<count;i++){
      const px=x+(axis?0:i*spacing),pz=z+(axis?i*spacing:0);
      if(!southsideLandAt(px,pz)||southsideInside(southsidePark,px,pz)||southsideWater.some(b=>southsideInside(b,px,pz))||
        southsideRoadAt(px,pz,17.5)||wateringRoadAt(px,pz,16)||px>1190||pz>1465||px<312||pz<905) continue;
      if(px>1040&&pz>1290&&pz<1370) continue;
      home(px,pz,row+i);
    }
  }
  sign('RUSTENBURG OOSTBROEK',362,974,1);sign('DIERENSELAAN',395,1003,1);
  tile(375,415,1162,1300,'c8b7a9');
  for(const [i,z] of [1175,1201,1227,1253,1279].entries()){
    box(405,z,18,20,7.8,['c4a28b','b19487','ad9e92','c3b39e'][i%4]);
    trim(395.85,2.0,z,.20,3.45,17.5,'73939e');
    trim(395.30,3.68,z,1.05,.37,18,['c88572','729e8f','c4aa69','9690a8'][i%4]);
    label(['MODE','WINKELS','LEYWEG','CAFE','BAKKER'][i],405,5.25,z-10.13,-1,.19,'6f7784');
    for(const u of [-6,0,6]) trim(395.84,5.65,z+u,.19,1.6,4.2,'829aaa');
  }
  sign('LEYWEG',381,1201,1);
  rail('Leyweg_Shopping_Rail',[380,.65,1214],[380,.65,1268]);
  sign('MORGENSTOND',445,1340,1);tile(425,465,1361,1381,'c5b9ab');
  rail('Morgenstond_Ledge',[430,.55,1372],[460,.55,1372]);
  sign('MOERWIJK',810,1390,1);sign('SPOORWIJK',970,1390,1);
  for(const [i,[x,z]] of [[645,1308],[740,1365],[810,1365],[870,1370],[920,1434],[980,1434],[1015,1368],[1128,1225],[1095,1262]].entries())
    if(!southsideRoadAt(x,z,10)){tree(x,z,i);lamp(x+3,z);bench(x+5,z);}
  // Moerwijk station: a platform, shelter, two realistic low rail lines and a street entry.
  tile(1015,1128,1290,1325,'b5b4ac');
  box(1087,1300,25,9,5.3,'a6aeb2');trim(1087,5.52,1300,27,.44,10,'6e8a9b');
  for(const x of [1078,1084,1090,1096]) trim(x,2.75,1304.61,4.9,3.65,.22,'739aa9');
  label('STATION MOERWIJK',1087,4.45,1304.77,1,.21,'52758e');
  rect(1005,1130,1283,1290,.014,'817b7b');
  for(const z of [1285.0,1286.5,1288.1,1289.6]){
    rail('Moerwijk_Station_Track_'+z,[1008,.27,z],[1127,.27,z],'c3cfd5');
  }
  for(let x=1008;x<1128;x+=2.3) trim(x,.08,1287.3,.24,.14,5.35,'9c9186');
  box(1055,1294,83,3.7,.23,'a7a4aa');
  rail('Moerwijk_Platform_Edge',[1016,.58,1295.75],[1095,.58,1295.75],'e3d2ac');
  trim(1040,3.1,1316,15,.31,3,'718996');
  for(const x of [1034,1046]) box(x,1316,.21,.21,3.0,'707d8d');
  bench(1040,1316);sign('LAAKKWARTIER',1143,1240,1);
  rail('Laakkwartier_Canal',[1024,.66,1217],[1161,.66,1217],'e1d3b1');
  for(const [x,z] of [[1148,1168],[1135,1244],[1112,1264],[1075,1232]]){lamp(x,z);bench(x+3,z);}
  // Kicker meshes use the same height function as the board.
  for(const r of southsideRamps){
    const l=r.x-r.w/2,rr=r.x+r.w/2;
    for(let i=0;i<16;i++){
      const a=r.z-r.d/2+i*r.d/16,b=a+r.d/16;
      mesh.quad([l,r.height(a),a],[l,r.height(b),b],[rr,r.height(b),b],[rr,r.height(a),a],'a4b9bf');
      for(const x of [l,rr]) mesh.quad([x,0,a],[x,0,b],[x,r.height(b),b],[x,r.height(a),a],'81939e',0,true);
    }
    mesh.quad([l,0,r.z-r.d/2],[rr,0,r.z-r.d/2],[rr,r.h,r.z-r.d/2],[l,r.h,r.z-r.d/2],'81939e',0,true);
  }
  const road=(path,wide,marked)=>{
    const points=path.map(([x,z],i)=>{
      const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);
      return {x,z,sx:-(d-b)/len,sz:(c-a)/len};
    });
    const point=(p,side,y)=>[p.x+p.sx*side,y,p.z+p.sz*side];
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
      const band=(l,r,y,c)=>mesh.quad(point(a,l,y),point(b,l,y),point(b,r,y),point(a,r,y),c);
      band(-wide,wide,.043,'bcb8a9');band(-wide+.8,wide-.8,.058,'81888c');
      if(!marked) continue;
      for(const side of [-1,1]) band(side*3.1-.12,side*3.1+.12,.094,paint);
      const nx=dx/len,nz=dz/len;
      for(let distance=3;distance<len-2;distance+=8.2){
        const x=a.x+nx*distance,z=a.z+nz*distance;
        const p=(u,v)=>[x+nx*u-nz*v,.095,z+nz*u+nx*v];
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  road(southsideStreetPath,6.9,true);
  for(const path of southsideParkPaths) road(path,4.7,false);
}
