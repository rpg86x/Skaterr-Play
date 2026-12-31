'use strict';

// Compressed southern edge of Den Haag, linking Escamp and De Uithof.
const wateringBounds=[
  {left:850,right:1210,north:1480,south:1780},
  {left:300,right:1210,north:1780,south:2230}
];
const wateringCanal={left:850,right:1210,north:1650,south:1670};
const wateringLake={left:660,right:765,north:1980,south:2125};
const wateringWater=[wateringCanal,wateringLake];
const wateringBridges=[
  {left:917,right:933,north:1650,south:1670},
  {left:1127,right:1143,north:1650,south:1670},
  {left:660,right:765,north:2043,south:2061}
];
const wateringPark={left:845,right:1055,north:1835,south:2010};
const gaardePark={left:864,right:950,north:1551,south:1634};
const gaardeHalfpipe={left:869,right:885,north:1570,south:1616,height:2.35,transition:7.6};
const gaardeQuarter={left:924,right:942,north:1610,south:1620,height:2.5,transition:10};
const wateringPump={x:950,z:1925,rx:72,rz:54,width:.14};
const wateringPumpAngle=(x,z)=>Math.atan2((z-wateringPump.z)/wateringPump.rz,(x-wateringPump.x)/wateringPump.rx);
const wateringPumpOffset=(x,z)=>Math.hypot((x-wateringPump.x)/wateringPump.rx,(z-wateringPump.z)/wateringPump.rz)-1;
const wateringPumpPoint=(a,o=0)=>[wateringPump.x+Math.cos(a)*wateringPump.rx*(1+o),wateringPump.z+Math.sin(a)*wateringPump.rz*(1+o)];
const wateringPumpCircuit={progressAt:wateringPumpAngle,offset:wateringPumpOffset,point:wateringPumpPoint,lookahead:.10,lane:.055,limit:.10,loopLength:tau};
function wateringPumpAt(x,z){return Math.abs(wateringPumpOffset(x,z))<wateringPump.width;}
function wateringPumpHeight(x,z){
  const offset=wateringPumpOffset(x,z),a=wateringPumpAngle(x,z),blend=clamp(1-Math.abs(offset)/wateringPump.width,0,1);
  const roller=.22+.85*(.5+.5*Math.sin(a*28+.65))**1.5;
  const bank=(.6+.64*Math.abs(Math.cos(a))**4)*clamp(offset/wateringPump.width,0,1);
  return (roller+bank)*blend**.85;
}
const wateringStart={x:615,z:1350,heading:Math.atan2(35,-30)};
const gaardeStart={x:900,z:1559,heading:Math.PI};
const wateringPumpStart={x:1022,z:1925,heading:Math.PI,speed:5.7};
const wateringTramStart={x:855,z:1535,heading:Math.PI/2,speed:5};
const wateringTramSections=[
  [[870,1535],[910,1535],[950,1535],[968,1535]],
  [[974,1535],[1020,1535],[1060,1535],[1080,1535]],
  [[1086,1535],[1130,1535],[1178,1535]]
];
const wateringTramAnchors=[[855,1535],...wateringTramSections.flat(),[1194,1535]];
const wateringTramPath=westsideDensify(wateringTramAnchors,24);
const wateringTramGates=segbroekCheckpoints(wateringTramPath,{'870,1535':'Erasmusweg','1080,1535':'Leyweg','1194,1535':'Tram finish'});
const wateringNorthLink=[
  [615,1350],[650,1380],[690,1400],[730,1400],[770,1400],[810,1400],[850,1400],[890,1400],[930,1400],[970,1400],
  [970,1440],[970,1480],[990,1510],[1030,1510],[1080,1510],[1135,1510]
];
const wateringNewCircuit=[
  [1135,1555],[1135,1600],[1135,1640],[1135,1700],[1150,1740],[1165,1790],[1165,1840],
  [1165,1890],[1145,1940],[1110,1985],[1075,2030],[1075,2080],[1100,2130],[1100,2185],
  [1050,2200],[995,2200],[940,2200],[885,2185],[830,2160],[795,2130],[795,2070],[765,2052],
  [710,2052],[660,2052],[625,2052],[625,2100],[605,2150],[560,2190],[510,2190],[460,2170],
  [418,2130],[380,2080],[365,2020],[365,1960],[390,1910],[445,1880],[500,1880],[550,1880],
  [600,1850],[650,1815],[700,1815],[760,1815],[820,1815],[820,1860],[805,1900],[785,1940],
  [785,1970],[825,1980],[825,1930],[825,1870],[870,1830],[905,1780],[925,1730],[925,1680],
  [925,1630],[955,1600],[985,1560],[1010,1555],[1000,1500],[950,1482],[890,1482],[855,1508],
  [815,1510],[775,1530],[775,1565],[775,1600],...uithofAnchors,[335,1600],[335,1560],[335,1510]
];
const wateringReturn=[
  [335,1490],[365,1450],[365,1410],[395,1385],[415,1350],[455,1350],[495,1350],[535,1350],[575,1350],[615,1350]
];
const wateringAnchors=[...wateringNorthLink,...wateringNewCircuit,...wateringReturn];
const wateringPath=westsideDensify(wateringAnchors,28);
const wateringGates=segbroekCheckpoints(wateringPath,{
  '970,1480':'Erasmusweg','1135,1600':'Vrederust','1165,1840':'Hoge Veld','1100,2185':'Lage Veld',
  '995,2200':'Parijsplein','710,2052':'Wateringse Veld','365,2020':'Vroondaal','445,1880':'Kraayenstein',
  '905,1780':'Bouwlust','825,1930':'Vlietpark','775,1635':'De Uithof','415,1350':'Morgenstond'
});
const gaardeKicker={x:915,z:1584,w:5.8,d:8,h:1.10,dir:-1};
const parisKicker={x:1015,z:2164,w:6.0,d:9,h:1.22,dir:-1};
const wateringRamps=[gaardeKicker,parisKicker];
for(const r of wateringRamps) r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;
const wateringSpots={
  bouwlust:{name:'Bouwlust',spawn:{x:925,z:1730,heading:Math.PI}},
  vrederust:{name:'Vrederust',spawn:{x:1135,z:1600,heading:Math.PI}},
  gaarde:{name:'De Gaarde · Skatepark',spawn:gaardeStart},
  erasmusveld:{name:'Erasmusveld',spawn:{x:990,z:1510,heading:Math.PI/2}},
  erasmusTram:{name:'Erasmusweg · Tramroute',spawn:wateringTramStart},
  wateringseVeld:{name:'Wateringse Veld',spawn:{x:625,z:2052,heading:Math.PI/2}},
  hogeVeld:{name:'Hoge Veld',spawn:{x:1165,z:1840,heading:Math.PI}},
  lageVeld:{name:'Lage Veld',spawn:{x:1100,z:2185,heading:-Math.PI/2}},
  parijsplein:{name:'Parijsplein',spawn:{x:995,z:2180,heading:Math.PI/2}},
  vlietpark:{name:'Vlietpark',spawn:{x:854,z:1930,heading:Math.PI}},
  vlietPump:{name:'Vlietpark · Surfskate',spawn:wateringPumpStart},
  kraayenstein:{name:'Kraayenstein',spawn:{x:445,z:1880,heading:Math.PI/2}},
  vroondaal:{name:'Vroondaal',spawn:{x:365,z:2020,heading:0}}
};
function wateringInside(b,x,z){return x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;}
function wateringLandAt(x,z){return wateringBounds.some(b=>wateringInside(b,x,z));}
function wateringWaterAt(x,z){return wateringWater.some(b=>wateringInside(b,x,z))&&!wateringBridges.some(b=>wateringInside(b,x,z));}
function wateringPlace(x,z){
  if(!wateringLandAt(x,z)) return null;
  if(wateringInside(gaardePark,x,z)) return 'De Gaarde · Skatepark';
  if(wateringPumpAt(x,z)) return 'Vlietpark · Surfskate';
  if(wateringInside(wateringPark,x,z)) return 'Vlietpark';
  if(z>=1528&&z<=1542) return 'Erasmusweg · Tramroute';
  if(z<1550) return 'Erasmusveld';
  if(z<1680) return x>=1020?'Vrederust':'Bouwlust';
  if(z<1780) return 'Bouwlust';
  if(x<=540) return z<1960?'Kraayenstein':'Vroondaal';
  if(x>=930&&z>=2140&&x<=1050) return 'Parijsplein';
  if(x>=1050) return z<2040?'Hoge Veld':'Lage Veld';
  return 'Wateringse Veld';
}
function wateringSurface(x,z){
  if(wateringWaterAt(x,z)) return -8;
  if(wateringInside(gaardeHalfpipe,x,z)) return southsideTransitionHeight(gaardeHalfpipe,x,z,true);
  if(wateringInside(gaardeQuarter,x,z)) return southsideTransitionHeight(gaardeQuarter,x,z);
  if(wateringPumpAt(x,z)) return wateringPumpHeight(x,z);
  for(const r of wateringRamps) if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2) return r.height(z);
  return 0;
}
const wateringRoadPaths=[
  wateringNorthLink.slice(9),[wateringNorthLink.at(-1),...wateringNewCircuit.slice(0,wateringNewCircuit.findIndex(([x,z])=>x===855&&z===1508)+1)],
  [[855,1508],[815,1510],[775,1530]],wateringReturn.slice(0,5),
  wateringTramAnchors,
  [[900,1535],[900,1559]],[[925,1630],[925,1660],[925,1730]],
  [[1022,1925],[1040,1925],[1060,1925],[1145,1940]],
  [[995,2200],[995,2180],[1015,2180]],[[765,2052],[765,2125],[795,2130]],
  [[445,1880],[445,1920],[420,1950],[365,1960]],[[905,1780],[950,1810],[995,1810],[1060,1800],[1165,1790]]
];
function wateringRoadAt(x,z,radius=8){return wateringRoadPaths.some(path=>industrialPathNear(path,x,z,radius))||wlRoadAt(x,z,radius);}
function wateringRoadHeight(x,z){
  if(southsideLandAt(x,z)) return southsideSurface(x,z);
  if(westsideLandAt(x,z)) return westsideSurface(x,z);
  return wateringSurface(x,z);
}
function addWateringDistrict(mesh,solids,rails,lamps){
  const paint='e8b76a',stone='d7c8b3';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const box=(x,z,w,d,h,c)=>{trim(x,h/2,z,w,h,d,c);solids.push({x,z,w,d,base:0,top:h});};
  const tile=(b,c='bbb4af')=>{
    rect(b.left,b.right,b.north,b.south,.027,c);
    for(let x=b.left;x<b.right;x+=5)rect(x,x+.05,b.north,b.south,.032,'a7a5a1');
    for(let z=b.north;z<b.south;z+=5)rect(b.left,b.right,z,z+.05,.032,'a7a5a1');
  };
  const pathRail=(name,pts,color='d5d9d3',supports=true)=>{
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i],length=Math.hypot(b[0]-a[0],b[2]-a[2]),count=Math.max(1,Math.ceil(length/6));
      mesh.tube(a,b,.055,.055,color,7);
      if(supports)for(let j=0;j<count;j++){
        const [x,y,z]=a.map((v,k)=>lerp(v,b[k],(j+.5)/count));
        mesh.tube([x,0,z],[x,y,z],.05,.043,'777a84',6);
      }
    }
    rails.push(makeRail(pts,name));
  };
  const rail=(name,a,b,c)=>pathRail(name,[a,b],c);
  const lamp=(x,z)=>{
    mesh.tube([x,0,z],[x,4,z],.08,.055,'686a77',6);
    trim(x,4,z,.45,.25,.36,'ffe1a4');trim(x,4.17,z,.54,.11,.44,'646977');lamps.push([x,3.85,z]);
  };
  const tree=(x,z,i,scale=1)=>{
    const h=(3.8+i%4*.55)*scale;
    mesh.tube([x,0,z],[x+.1,h,z],.18*scale,.09*scale,'806b59',6);
    mesh.ellipsoid(x,h+.5*scale,z,1.9*scale,2.4*scale,1.75*scale,i%2?'719983':'91ae7e',9,5);
    mesh.ellipsoid(x+.7*scale,h+.75*scale,z+.3*scale,1.1*scale,1.2*scale,1.1*scale,'a1b58b',7,4);
    solids.push({x,z,w:.4*scale,d:.4*scale,base:0,top:h});
  };
  const bench=(x,z)=>{box(x,z,2.5,.65,.44,'917568');trim(x,.78,z-.22,2.5,.42,.18,'ba9677');};
  const sign=(text,x,z)=>{
    const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','001','101','111'],Q:['111','101','101','111','001'],Y:['101','101','010','010','010']};
    const cell=.15,w=(text.length*4-1)*cell;trim(x,2.3,z,w+.6,1.14,.18,'647c79');
    for(const side of [-1,1]){
      const at=(u,v)=>[x+u*side,2.3+v,z+side*.102];
      for(let i=0;i<text.length;i++)for(let j=0;j<5;j++)for(let k=0;k<3;k++){
        if(glyphs[text[i]]?.[j]?.[k]!=='1')continue;
        const u=-w/2+(4*i+k)*cell,v=2.5*cell-j*cell;
        mesh.quad(at(u,v),at(u,v-cell*.88),at(u+cell*.88,v-cell*.88),at(u+cell*.88,v),'f6e8cd',0,true);
      }
      mesh.tube([x+w*.35*side,0,z],[x+w*.35*side,1.7,z],.06,.06,'606d73',5);
    }
  };
  // Split the land at the canal and lake edges; bridges are the only crossings.
  for(const b of wateringBounds){
    const xs=[b.left,b.right],zs=[b.north,b.south];
    for(const w of wateringWater){
      for(const x of [w.left,w.right])if(x>b.left&&x<b.right)xs.push(x);
      for(const z of [w.north,w.south])if(z>b.north&&z<b.south)zs.push(z);
    }
    xs.sort((a,b)=>a-b);zs.sort((a,b)=>a-b);
    for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
      const l=xs[i-1],r=xs[i],n=zs[j-1],s=zs[j];
      if(!wateringWater.some(w=>wateringInside(w,(l+r)/2,(n+s)/2)))rect(l,r,n,s,-.022,'acaea1');
    }
  }
  for(const w of wateringWater){
    rect(w.left,w.right,w.north,w.south,-1.45,'538eaa',1);
    for(const [a,b] of [[[w.left,w.north],[w.right,w.north]],[[w.left,w.south],[w.right,w.south]],[[w.left,w.north],[w.left,w.south]],[[w.right,w.north],[w.right,w.south]]])
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'929b9b',0,true);
  }
  for(const [i,b] of wateringBridges.entries()){
    rect(b.left,b.right,b.north,b.south,.024,'c5b6a2');
    if(i===2)for(const z of [b.north+.25,b.south-.25])rail('Wateringse_Bridge_'+i+'_'+z,[b.left+.25,.65,z],[b.right-.25,.65,z],'e5d8b8');
    else for(const x of [b.left+.25,b.right-.25])rail('Wateringse_Bridge_'+i+'_'+x,[x,.65,b.north+.25],[x,.65,b.south-.25],'e5d8b8');
  }
  for(const z of [1648,1672])for(const [i,[a,b]] of [[854,912],[938,1122],[1148,1205]].entries())
    rail('Wateringse_Canal_'+z+'_'+i,[a,.6,z],[b,.6,z],'d5d6c9');
  // Brick, glass and modern apartment facades, with a continuous road corridor.
  function home(x,z,i,w=15,d=13){
    const h=7.5+i%5*2.35,c=['b18a78','c2a58c','b19ea0','aab5b4','c5b7a4'][i%5];
    box(x,z,w,d,h,c);
    trim(x,h+.22,z,w+.45,.45,d+.45,i%2?'788795':'927b80');
    for(const side of [-1,1])for(let y=2.4;y<h-.8;y+=2.9)for(let u=-w/2+2;u<w/2-1;u+=3.5){
      trim(x+u,y,z+side*(d/2+.07),2.1,1.65,.15,stone);
      trim(x+u,y,z+side*(d/2+.19),1.85,1.4,.11,i%2?'718fa0':'839aa8');
      if(i%4===0)trim(x+u,y-.83,z+side*(d/2+.45),2.4,.19,.85,'a59ba1');
    }
    trim(x,1.2,z-d/2-.13,1.5,2.4,.2,'66747b');
    if(i%6===0){
      trim(x,1.85,z+d/2+.12,w-.7,3.3,.25,'7497a1');
      trim(x,3.65,z+d/2+.6,w+.2,.4,1.4,'9da78f');
    }
  }
  const rows=[
    [875,1498,17,19,0],[1000,1555,10,19,0],[975,1615,7,20,0],
    [865,1690,16,20,0],[965,1755,12,19,0],[345,1800,26,23,0],
    [325,1860,20,20,0],[410,1930,16,22,0],[325,1990,10,23,1],
    [420,2000,9,23,1],[475,2080,6,24,0],[820,2140,15,23,0],
    [1055,1880,7,20,1],[1120,2010,8,22,1],[975,2170,10,20,0]
  ];
  for(const [row,[x,z,count,gap,axis]] of rows.entries())for(let i=0;i<count;i++){
    const px=x+(axis?0:i*gap),pz=z+(axis?i*gap:0);
    if(!wateringLandAt(px,pz)||px<315||px>1190||pz>2215||wateringRoadAt(px,pz,15)||rijswijkRoadAt(px,pz,17)||loosduinenRoadAt(px,pz,17)||
      wateringWater.some(w=>wateringInside({left:w.left-10,right:w.right+10,north:w.north-10,south:w.south+10},px,pz))||
      [gaardePark,wateringPark,{left:963,right:1050,north:2143,south:2200}].some(b=>wateringInside({left:b.left-9,right:b.right+9,north:b.north-9,south:b.south+9},px,pz))||
      Object.values(wateringSpots).some(({spawn})=>Math.hypot(px-spawn.x,pz-spawn.z)<15))continue;
    home(px,pz,row+i);
  }
  for(const [text,x,z] of [['ERASMUSVELD',990,1497],['VREDERUST',1148,1603],['BOUWLUST',938,1722],['HOGE VELD',1178,1845],
    ['LAGE VELD',1112,2183],['WATERINGSE VELD',620,2064],['KRAAYENSTEIN',445,1868],['VROONDAAL',378,2020],['PARIJSPLEIN',1000,2171],['VLIETPARK',860,1849],['ERASMUSWEG',873,1524]])sign(text,x,z);
  // Real transition surfaces and trick rails at De Gaarde.
  tile(gaardePark);sign('DE GAARDE',904,1554);
  const transition=(r,halfpipe,name)=>{
    for(let i=0;i<64;i++){
      const a=lerp(r.north,r.south,i/64),b=lerp(r.north,r.south,(i+1)/64);
      const y=southsideTransitionHeight(r,r.left,a,halfpipe),v=southsideTransitionHeight(r,r.left,b,halfpipe);
      mesh.quad([r.left,y+.013,a],[r.left,v+.013,b],[r.right,v+.013,b],[r.right,y+.013,a],i%8<4?'91a7b3':'a4b9bf');
      for(const x of [r.left,r.right])mesh.quad([x,0,a],[x,0,b],[x,v,b],[x,y,a],'737e96',0,true);
    }
    for(const z of halfpipe?[r.north,r.south]:[r.north]){
      mesh.quad([r.left,0,z],[r.right,0,z],[r.right,r.height,z],[r.left,r.height,z],'76859a',0,true);
      rail(name+'_'+z,[r.left+.10,r.height+.055,z],[r.right-.10,r.height+.055,z],'f0d7a1');
    }
  };
  transition(gaardeHalfpipe,true,'Gaarde_Miniramp');transition(gaardeQuarter,false,'Gaarde_Quarter');
  rail('Gaarde_Central_Rail',[900,.67,1574],[900,.67,1612],'f5d6a8');
  rail('Gaarde_Street_Rail',[913,.63,1563],[939,.63,1563]);
  box(920,1601,20,1.5,.42,'9b9ba8');rail('Gaarde_Ledge',[910,.55,1601],[930,.55,1601]);
  for(const [x,z] of [[866,1553],[948,1553],[866,1631],[948,1631]])lamp(x,z);
  tile({left:960,right:1048,north:2143,south:2194},'c5b9b3');
  rail('Parijsplein_Long_Rail',[979,.66,2151],[979,.66,2188],'e7d8b8');
  box(1030,2173,22,1.4,.42,'9b9ba8');rail('Parijsplein_Ledge',[1019,.55,2173],[1041,.55,2173]);
  for(const r of wateringRamps)for(let i=0;i<16;i++){
    const a=r.z-r.d/2+i*r.d/16,b=a+r.d/16,l=r.x-r.w/2,rr=r.x+r.w/2;
    mesh.quad([l,r.height(a)+.008,a],[l,r.height(b)+.008,b],[rr,r.height(b)+.008,b],[rr,r.height(a)+.008,a],'a4b9bf');
    for(const x of [l,rr])mesh.quad([x,0,a],[x,0,b],[x,r.height(b),b],[x,r.height(a),a],'81939e',0,true);
    if(i===0)mesh.quad([l,0,a],[rr,0,a],[rr,r.h,a],[l,r.h,a],'81939e',0,true);
  }
  // Banked park circuit with twenty-eight physical rollers and grassy banks.
  rect(wateringPark.left,wateringPark.right,wateringPark.north,wateringPark.south,.004,'83a183');
  sign('SURFSKATE CIRCUIT',1013,1852);
  const segments=336,lanes=12;
  for(let i=0;i<segments;i++)for(let j=0;j<lanes;j++){
    const a=i*tau/segments,b=(i+1)*tau/segments,u=lerp(-wateringPump.width,wateringPump.width,j/lanes),v=lerp(-wateringPump.width,wateringPump.width,(j+1)/lanes);
    const pt=(angle,offset)=>{const [x,z]=wateringPumpPoint(angle,offset);return [x,wateringPumpHeight(x,z)+.012,z];};
    mesh.quad(pt(a,u),pt(b,u),pt(b,v),pt(a,v),j===0||j===lanes-1?'c4b498':j===1||j===lanes-2?'85cba6':'727f91');
  }
  for(let i=0;i<112;i++){
    const pt=angle=>{const [x,z]=wateringPumpPoint(angle,.025);return [x,wateringPumpHeight(x,z)+.03,z];};
    mesh.tube(pt(i*tau/112),pt((i+1)*tau/112),.035,.035,'f3dfae',5);
  }
  for(let i=0;i<8;i++){
    const pt=(a,o)=>{const [x,z]=wateringPumpPoint(a,o);return [x,wateringPumpHeight(x,z)+.038,z];};
    mesh.quad(pt(-.006,lerp(-.10,.10,i/8)),pt(.006,lerp(-.10,.10,i/8)),pt(.006,lerp(-.10,.10,(i+1)/8)),pt(-.006,lerp(-.10,.10,(i+1)/8)),i%2?'f2e6c6':'526373');
  }
  // Dedicated tram corridor, with two pairs of rails and jumpable gaps.
  for(const [i,p] of wateringTramSections.entries())for(const [j,side] of [0,1.4,3.6,5].entries()){
    const points=p.map(([x,z])=>[x,.31,z+side]);pathRail('Wateringse_Tram_'+i+'_'+j,points,'c5d0d5',false);
    for(let x=p[0][0]+2;x<p.at(-1)[0]-1;x+=3.5)trim(x,.11,1535+side,.38,.20,.38,'847e83');
  }
  for(const x of [880,930,990,1040,1100,1150]){
    mesh.tube([x,0,1529],[x,4.2,1529],.08,.06,'787984',6);
    mesh.tube([x,4.1,1529],[x,4.1,1542],.04,.04,'777783',5);
    mesh.tube([x,4.1,1536],[Math.min(x+50,1190),4.1,1536],.028,.028,'909098',5);
  }
  for(const [i,[x,z]] of [[860,1840],[880,1850],[1039,1850],[1043,1995],[857,1980],[948,1856],[935,1925],[965,1935],[943,1995],[648,1988],[648,2120],[778,1989],[778,2121],[360,1830],[365,1875],[470,1899],[540,1910],[580,2130],[470,2150],[1120,2190],[1125,1778],[1165,1720]].entries()){
    if(wateringRoadAt(x,z,10)||wateringPumpAt(x,z)||wateringWaterAt(x,z))continue;
    tree(x,z,i,1.15);lamp(x+3,z);bench(x+5,z);
  }
  // Smooth road ribbons follow the connected land and hill heights.
  const road=(path,width,marked)=>{
    const parts=path.map(([x,z],i)=>{
      const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);
      return {x,z,sx:-(d-b)/len,sz:(c-a)/len};
    });
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length;
      const pos=(t,side,offset)=>{const x=lerp(a.x+a.sx*side,b.x+b.sx*side,t),z=lerp(a.z+a.sz*side,b.z+b.sz*side,t);return [x,Math.max(0,wateringRoadHeight(x,z))+offset,z];};
      const count=Math.ceil(length/4);
      for(let j=0;j<count;j++){
        const t=j/count,u=(j+1)/count,band=(l,r,h,c)=>mesh.quad(pos(t,l,h),pos(u,l,h),pos(u,r,h),pos(t,r,h),c);
        band(-width,width,.052,'bdb7ad');band(-width+.65,width-.65,.066,'7e8494');
        if(marked)for(const side of [-1,1])band(side*3.1-.12,side*3.1+.12,.105,paint);
      }
      if(marked)for(let distance=3;distance<length-2;distance+=8.2){
        const x=a.x+nx*distance,z=a.z+nz*distance;
        const p=(u,v)=>{const xx=x+nx*u-nz*v,zz=z+nz*u+nx*v;return [xx,Math.max(0,wateringRoadHeight(xx,zz))+.111,zz];};
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  for(const [i,path] of wateringRoadPaths.entries())road(path,i<=4?6.9:4.7,i<=4);
}
