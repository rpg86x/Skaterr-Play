'use strict';

// Rijswijk extends the connected city southwards from Laak and Wateringse Veld.
const rijswijkBounds=[
  {left:1210,right:1680,north:1480,south:2230},
  {left:1680,right:2060,north:1320,south:2230}
];
const rijswijkVliet={left:1910,right:1940,north:1320,south:2230};
const teWerveLake={left:1380,right:1505,north:1670,south:1775};
const rijswijkWater=[rijswijkVliet,teWerveLake];
const rijswijkBridges=[
  {left:1910,right:1940,north:1518,south:1534},
  {left:1910,right:1940,north:1970,south:1988},
  {left:1910,right:1940,north:2182,south:2200},
  {left:1380,right:1505,north:1713,south:1731}
];
const teWervePark={left:1270,right:1550,north:1600,south:1800};
const treubPark={left:1640,right:1765,north:1655,south:1745};
const treubBowl={x:1670,z:1695,rx:11.5,rz:15.5,deckX:16,deckZ:20,rim:0,depth:2.9,base:-2.9,
  bowlColor:'a4b9bd',wallColor:'94aab6',deckColor:'c4b8af'};
const treubBowlDeck={left:1654,right:1686,north:1675,south:1715};
const bogaardPlaza={left:1250,right:1380,north:1830,south:1920};
const stationRijswijkPlaza={left:1440,right:1540,north:1830,south:1920};
const elsenburgPark={left:1715,right:1870,north:1850,south:2000};
const wilhelminaPark={left:1490,right:1720,north:2045,south:2195};
const rijswijkPumpTracks=[
  {x:1795,z:1920,rx:60,rz:45,width:.14,rollers:28,name:'Elsenburg'},
  {x:1605,z:2120,rx:82,rz:57,width:.14,rollers:32,name:'Wilhelminapark'}
];
function makeRijswijkCircuit(p){
  const progressAt=(x,z)=>Math.atan2((z-p.z)/p.rz,(x-p.x)/p.rx);
  const offset=(x,z)=>Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz)-1;
  const point=(a,o=0)=>[p.x+Math.cos(a)*p.rx*(1+o),p.z+Math.sin(a)*p.rz*(1+o)];
  const height=(x,z)=>{
    const o=offset(x,z),a=progressAt(x,z),blend=clamp(1-Math.abs(o)/p.width,0,1);
    return (.22+.88*(.5+.5*Math.sin(a*p.rollers+.65))**1.5+(.61+.55*Math.abs(Math.cos(a))**4)*clamp(o/p.width,0,1))*blend**.85;
  };
  return {...p,progressAt,offset,point,height,lookahead:.10,lane:.055,limit:.10,loopLength:tau};
}
const [elsenburgCircuit,wilhelminaCircuit]=rijswijkPumpTracks.map(makeRijswijkCircuit);
const rijswijkCircuits=[elsenburgCircuit,wilhelminaCircuit];
function rijswijkPumpAt(x,z){return rijswijkCircuits.find(p=>Math.abs(p.offset(x,z))<p.width);}
const rijswijkStart={x:1480,z:1450,heading:Math.PI};
const treubBowlStart={x:treubBowl.x,z:treubBowl.z+treubBowl.rz*.85,heading:0,speed:5.7};
const elsenburgStart={x:elsenburgCircuit.x+elsenburgCircuit.rx,z:elsenburgCircuit.z,heading:Math.PI,speed:5.7};
const wilhelminaStart={x:wilhelminaCircuit.x+wilhelminaCircuit.rx,z:wilhelminaCircuit.z,heading:Math.PI,speed:5.7};
const vlietStart={x:1880,z:1460,heading:Math.PI,speed:5};
const rijswijkEastLink=[
  [1480,1450],[1480,1480],[1480,1510],[1520,1530],[1560,1530],[1560,1580],[1600,1600],[1640,1600],[1680,1630],
  [1780,1630],[1820,1600],[1880,1570],[1880,1530],[1925,1526],[1955,1526],[1985,1580],[2000,1650],
  [2000,1710],[2000,1770],[2000,1830],[1980,1900],[1955,1979],[1955,2040],[1955,2100],[1955,2160],[1955,2191],[1925,2191],[1885,2191],[1885,2140],[1885,2080],[1845,2020],
  [1790,2050],[1750,2100],[1750,2160],[1700,2200],[1640,2200],[1580,2200],[1520,2200],[1460,2200],
  [1400,2170],[1350,2130],[1280,2120],[1210,2120],[1165,2090],[1075,2080]
];
const rijswijkWestLink=[
  [1075,2030],[1110,1985],[1145,1940],[1165,1890],[1165,1840],[1165,1790],[1150,1740],
  [1135,1700],[1135,1640],[1135,1600],[1180,1580],[1210,1580],[1250,1600],[1300,1600],[1350,1600],
  [1370,1640],[1350,1680],[1348,1730],[1340,1770],[1320,1810],[1315,1850],[1315,1905],[1360,1925],[1400,1900],
  [1450,1900],[1500,1900],[1550,1870],[1585,1830],[1600,1790],[1610,1750],[1625,1705],[1640,1655],
  [1600,1625],[1560,1580],[1520,1530],[1480,1510],[1480,1450]
];
const rijswijkAnchors=[...rijswijkEastLink,...rijswijkWestLink];
const rijswijkPath=westsideDensify(rijswijkAnchors,27);
const rijswijkGates=segbroekCheckpoints(rijswijkPath,{'1520,1530':'Oud-Rijswijk','1560,1580':'Herenstraat','1680,1630':'Haagweg',
  '1880,1570':'Vliet','2000,1770':'Jaagpad','1845,2020':'Elsenburg','1700,2200':'Wilhelminapark',
  '1400,2170':'RijswijkBuiten','1280,2120':'Sion','1180,1580':'Wateringse Veld link','1350,1680':'Te Werve',
  '1315,1850':'Bogaard','1500,1900':'Station Rijswijk','1640,1655':'Treubstraat'});
const vlietPath=westsideDensify([[1880,1460],[1880,1500],[1880,1570],[1880,1640],[1880,1710],[1880,1780],[1880,1850],
  [1880,1910],[1880,1979],[1925,1979],[1955,1979],[1955,2040],[1955,2100],[1955,2170],[1980,2200]],27);
const vlietGates=segbroekCheckpoints(vlietPath,{'1880,1979':'Vliet bridge','1980,2200':'Jaagpad finish'});
// The existing Tram 9 gateway at Centraal leads to this ground-rail route, which connects to Rijswijk.
// The southern section is an explicitly compressed, game-specific Tram 9/17 connection.
const rijswijkTramStart={x:1004,z:190,heading:Math.PI/2,speed:5};
const rijswijkTramSections=[
  [[1015,190],[1040,190],[1057,200],[1057,225],[1057,255],[1057,285],[1057,315],[1057,345],[1035,366],[1042,391],[1057,415],[1057,445]],
  [[1057,451],[1057,475],[1035,496],[1008,504],[981,504],[961,522],[961,550],[961,578],[961,589],[961,610],
    [961,632],[981,650],[1000,665],[1000,694],[1000,716],[1015,739],[1045,739],[1075,739],[1104,727],[1122,743],[1124,772],[1124,802],[1124,832],[1124,855],[1143,855]],
  [[1149,855],[1160,855],[1180,855],[1180,872],[1180,934],[1180,945],[1140,945],[1100,956],[1120,1000],[1120,1040],
    [1120,1080],[1120,1120],[1140,1150],[1170,1180],[1170,1220],[1170,1260],[1170,1300],[1145,1330],[1110,1330],[1080,1350],[1065,1365]],
  [[1059,1371],[1050,1380],[1010,1400],[970,1400],[970,1440],[970,1480],[990,1510],[1030,1510],[1080,1510],
    [1135,1510],[1135,1555],[1135,1600],[1160,1589]],
  [[1166,1586],[1180,1580],[1210,1580],[1250,1600],[1300,1600],[1350,1600],[1370,1640],[1350,1680],
    [1348,1730],[1340,1770],[1320,1810],[1315,1850],[1315,1905],[1335,1914]],
  [[1341,1916],[1360,1925],[1400,1900],[1450,1900],[1500,1900]]
];
const rijswijkTramAnchors=[[rijswijkTramStart.x,190],...rijswijkTramSections.flat(),[1510,1900]];
const rijswijkTramPath=westsideDensify(rijswijkTramAnchors,27);
const rijswijkTramGates=segbroekCheckpoints(rijswijkTramPath,{'1015,190':'Den Haag Centraal','961,610':'Bierkade','1075,739':'Hollands Spoor',
  '1170,1260':'Laak','1135,1600':'Vrederust','1315,1850':'Bogaard','1500,1900':'Station Rijswijk'});
const treubKicker={x:1736,z:1698,w:5.6,d:8,h:1.10,dir:-1};
const bogaardKicker={x:1347,z:1878,w:5.6,d:8,h:1.12,dir:-1};
const stationRijswijkKicker={x:1524,z:1888,w:5.2,d:7,h:1.02,dir:-1};
const rijswijkRamps=[treubKicker,bogaardKicker,stationRijswijkKicker];
for(const r of rijswijkRamps)r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;
const rijswijkSpots={
  oudRijswijk:{name:'Oud-Rijswijk',spawn:{x:1520,z:1530,heading:Math.PI/2}},
  herenstraat:{name:'Herenstraat',spawn:{x:1560,z:1580,heading:Math.PI/2}},
  treubstraat:{name:'Treubstraat · Skatepark',spawn:{x:1710,z:1666,heading:Math.PI}},
  treubBowl:{name:'Treubstraat · Bowl',spawn:treubBowlStart},
  teWerve:{name:'Landgoed Te Werve',spawn:{x:1348,z:1730,heading:Math.PI/2}},
  bogaard:{name:'Bogaard stadscentrum',spawn:{x:1315,z:1850,heading:Math.PI}},
  stationRijswijk:{name:'Station Rijswijk',spawn:{x:1500,z:1900,heading:-Math.PI/2}},
  elsenburg:{name:'Sportpark Elsenburg',spawn:elsenburgStart},
  wilhelminapark:{name:'Wilhelminapark · Pumptrack',spawn:wilhelminaStart},
  rijswijkBuiten:{name:'RijswijkBuiten',spawn:{x:1400,z:2170,heading:-Math.PI/2}},
  sion:{name:'Sion',spawn:{x:1280,z:2120,heading:Math.PI/2}},
  vliet:{name:'Vliet',spawn:vlietStart},
  jaagpad:{name:'Jaagpad',spawn:{x:1955,z:2040,heading:Math.PI}}
};
function rijswijkInside(b,x,z){return x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;}
function rijswijkLandAt(x,z){return rijswijkBounds.some(b=>rijswijkInside(b,x,z));}
function rijswijkWaterAt(x,z){return rijswijkWater.some(b=>rijswijkInside(b,x,z))&&!rijswijkBridges.some(b=>rijswijkInside(b,x,z));}
function rijswijkPlace(x,z){
  if(!rijswijkLandAt(x,z))return null;
  if(bowlDeck(treubBowl,x,z))return 'Treubstraat · Bowl';
  if(rijswijkInside(treubPark,x,z))return 'Treubstraat · Skatepark';
  if(rijswijkInside(teWervePark,x,z))return 'Landgoed Te Werve';
  if(rijswijkInside(bogaardPlaza,x,z))return 'Bogaard stadscentrum';
  if(rijswijkInside(stationRijswijkPlaza,x,z))return 'Station Rijswijk';
  if(rijswijkInside(elsenburgPark,x,z))return 'Sportpark Elsenburg';
  if(rijswijkInside(wilhelminaPark,x,z))return 'Wilhelminapark · Pumptrack';
  if(x>=1940)return 'Jaagpad';
  if(x>=1860)return 'Vliet';
  if(z>=2010)return x<1330?'Sion':'RijswijkBuiten';
  if(z<1640)return x>=1545&&z>=1540?'Herenstraat':'Oud-Rijswijk';
  return 'Rijswijk';
}
function rijswijkSurface(x,z){
  if(rijswijkWaterAt(x,z))return -8;
  if(bowlDeck(treubBowl,x,z))return transitionY(treubBowl,bowlRadius(treubBowl,x,z));
  const p=rijswijkPumpAt(x,z);if(p)return p.height(x,z);
  for(const r of rijswijkRamps)if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2)return r.height(z);
  return 0;
}
const rijswijkRoadPaths=[
  rijswijkEastLink, [rijswijkEastLink.at(-1),...rijswijkWestLink],vlietPath,
  [[1348,1730],[1380,1722],[1505,1722],[1535,1722],[1560,1750],[1610,1750]],
  [[1625,1705],[1640,1670],[1710,1666]],
  [[1500,1900],[1520,1885],[1540,1860]],
  [[1750,2100],[1730,2120],[1698,2120]],[[1845,2020],[1870,1950],[1870,1920],[1864,1920]],
  [[1315,1850],[1280,1850],[1250,1850]],
  [[1880,1530],[1880,1460],[1880,1400],[1880,1350]]
];
function rijswijkRoadAt(x,z,radius=8){return rijswijkRoadPaths.some(path=>industrialPathNear(path,x,z,radius));}
function rijswijkRoadHeight(x,z){
  if(rijswijkLandAt(x,z))return rijswijkSurface(x,z);
  if(urbanAt(x,z))return urbanSurface(x,z);
  if(wateringLandAt(x,z))return wateringSurface(x,z);
  if(eastsideLandAt(x,z))return eastsideSurface(x,z);
  if(industrialLandAt(x,z))return industrialSurface(x,z);
  if(southsideLandAt(x,z))return southsideSurface(x,z);
  if(hsLandAt(x,z))return hsSurface(x,z);
  if(downtownLandAt(x,z))return downtownSurface(x,z);
  return 0;
}
function addRijswijkDistrict(mesh,solids,rails,lamps){
  const paint='83b8f1',stone='d0c4ae';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const box=(x,z,w,d,h,c)=>{trim(x,h/2,z,w,h,d,c);solids.push({x,z,w,d,base:0,top:h});};
  const tile=(b,c='beb5b1',cutBowl=false)=>{
    if(!cutBowl){
      rect(b.left,b.right,b.north,b.south,.034,c);
      for(let x=b.left;x<b.right;x+=4)rect(x,x+.05,b.north,b.south,.04,'a7a5a1');
      for(let z=b.north;z<b.south;z+=4)rect(b.left,b.right,z,z+.05,.04,'a7a5a1');
      return;
    }
    const d=treubBowlDeck;
    for(const [l,r,n,s] of [[b.left,d.left,b.north,b.south],[d.right,b.right,b.north,b.south],[d.left,d.right,b.north,d.north],[d.left,d.right,d.south,b.south]])
      tile({left:l,right:r,north:n,south:s},c);
  };
  const pathRail=(name,pts,color='d5d9d3',base=0)=>{
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i],length=Math.hypot(b[0]-a[0],b[2]-a[2]),count=Math.max(1,Math.ceil(length/6));
      mesh.tube(a,b,.055,.055,color,7);
      if(base!==null)for(let j=0;j<count;j++){
        const [x,y,z]=a.map((v,k)=>lerp(v,b[k],(j+.5)/count));
        mesh.tube([x,Math.min(base,y),z],[x,y,z],.05,.043,'777a84',6);
      }
    }
    rails.push(makeRail(pts,name));
  };
  const rail=(name,a,b,c,base=0)=>pathRail(name,[a,b],c,base);
  const lamp=(x,z,y=0)=>{
    mesh.tube([x,y,z],[x,y+3.8,z],.08,.055,'646977',6);
    trim(x,y+3.78,z,.45,.25,.36,'ffe1a4');trim(x,y+3.96,z,.54,.11,.44,'646977');lamps.push([x,y+3.66,z]);
  };
  const tree=(x,z,i,scale=1)=>{
    const h=(3.8+i%4*.59)*scale;
    mesh.tube([x,0,z],[x+.1,h,z],.18*scale,.09*scale,'806b59',6);
    mesh.ellipsoid(x,h+.5*scale,z,1.9*scale,2.1*scale,1.8*scale,i%2?'719983':'8eac7a',9,5);
    mesh.ellipsoid(x+.7*scale,h+.6*scale,z+.3*scale,1.1*scale,1.2*scale,1.1*scale,'9bb48c',7,4);
    solids.push({x,z,w:.4*scale,d:.4*scale,base:0,top:h});
  };
  const bench=(x,z)=>{box(x,z,2.5,.62,.44,'917568');trim(x,.78,z-.22,2.5,.42,.18,'ba9677');};
  const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','101','101','111'],Q:['111','101','101','111','001'],Y:['101','101','010','010','010']};
  const label=(text,x,y,z,facing=1,cell=.15,back='647c79',board=true)=>{
    const w=(text.length*4-1)*cell;if(board)trim(x,y,z,w+.6,cell*7.7,.18,back);
    const at=(u,v)=>[x+u*facing,y+v,z+facing*.102];
    for(let i=0;i<text.length;i++)for(let j=0;j<5;j++)for(let k=0;k<3;k++){
      if(glyphs[text[i]]?.[j]?.[k]!=='1')continue;
      const u=-w/2+(4*i+k)*cell,v=2.5*cell-j*cell;
      mesh.quad(at(u,v),at(u,v-cell*.88),at(u+cell*.88,v-cell*.88),at(u+cell*.88,v),'f6e8cd',0,true);
    }
    return w;
  };
  const sign=(text,x,z)=>{
    const w=label(text,x,2.4,z);label(text,x,2.4,z,-1,.15,'647c79',false);
    for(const side of [-.35,.35])mesh.tube([x+w*side,0,z],[x+w*side,1.8,z],.06,.06,'606d73',5);
  };
  const holes=[...rijswijkWater,treubBowlDeck];
  for(const b of rijswijkBounds){
    const xs=[b.left,b.right],zs=[b.north,b.south];
    for(const w of holes){
      for(const x of [w.left,w.right])if(x>b.left&&x<b.right)xs.push(x);
      for(const z of [w.north,w.south])if(z>b.north&&z<b.south)zs.push(z);
    }
    xs.sort((a,b)=>a-b);zs.sort((a,b)=>a-b);
    for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
      const l=xs[i-1],r=xs[i],n=zs[j-1],s=zs[j];
      if(!holes.some(w=>rijswijkInside(w,(l+r)/2,(n+s)/2)))rect(l,r,n,s,-.022,'acaea1');
    }
  }
  for(const w of rijswijkWater){
    rect(w.left,w.right,w.north,w.south,-1.45,'538eaa',1);
    for(const [a,b] of [[[w.left,w.north],[w.right,w.north]],[[w.left,w.south],[w.right,w.south]],[[w.left,w.north],[w.left,w.south]],[[w.right,w.north],[w.right,w.south]]])
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'929b9b',0,true);
  }
  for(const [i,b] of rijswijkBridges.entries()){
    rect(b.left,b.right,b.north,b.south,.024,'c5b6a2');
    for(const z of [b.north+.25,b.south-.25])rail('Rijswijk_Bridge_'+i+'_'+z,[b.left+.25,.65,z],[b.right-.25,.65,z],'e5d8b8');
  }
  for(const x of [1908,1942])for(const [i,[a,b]] of [[1325,1515],[1537,1967],[1991,2179],[2203,2225]].entries())
    rail('Rijswijk_Vliet_'+x+'_'+i,[x,.66,a],[x,.66,b],'d5d6c9');
  // Historical town center, a brick church and rows of small gabled homes.
  const gable=(x,z,w,d,h,rise,c)=>{
    const a=[x-w/2,h,z-d/2],b=[x+w/2,h,z-d/2],f=[x+w/2,h,z+d/2],g=[x-w/2,h,z+d/2],p=[x,h+rise,z-d/2],q=[x,h+rise,z+d/2];
    mesh.tri(a,p,b,c);mesh.tri(g,f,q,c);mesh.quad(a,g,q,p,c);mesh.quad(b,p,q,f,c);
  };
  const home=(x,z,i,w=14,d=12)=>{
    const h=7.6+i%4*1.65,c=['b58172','c6a592','b09c97','c3b39b','a4a8aa'][i%5];
    box(x,z,w,d,h,c);gable(x,z,w+.3,d+.3,h,2.4,'89727b');
    for(const side of [-1,1])for(let y=2.3;y<h-.8;y+=2.65)for(let u=-w/2+1.9;u<w/2-.9;u+=3.4){
      trim(x+u,y,z+side*(d/2+.1),1.9,1.66,.14,stone);trim(x+u,y,z+side*(d/2+.21),1.56,1.34,.08,'7790a3');
    }
    trim(x,1.08,z+d/2+.13,1.45,2.16,.19,'6b707a');
  };
  tile({left:1575,right:1620,north:1520,south:1571},'c5bbaa');
  box(1600,1547,18,26,10,'b58874');gable(1600,1547,19,27,10,5.1,'716d7c');
  box(1600,1533,10,10,18,'b48b78');gable(1600,1533,10.8,10.8,18,5.5,'707481');
  mesh.tube([1600,23.5,1533],[1600,25,1533],.08,.08,'d0c4ae',6);
  for(const z of [1540,1548,1556])for(const side of [-1,1]){
    trim(1600+side*9.07,5.8,z,.16,4.7,2.2,'c7ad93');trim(1600+side*9.16,5.8,z,.12,4.0,1.7,'61788c');
  }
  sign('OUDE KERK',1612,1565);sign('HERENSTRAAT',1570,1573);sign('OUD RIJSWIJK',1507,1516);
  const rows=[[1228,1495,16,19,0],[1507,1500,10,20,0],[1650,1540,12,20,0],[1700,1580,10,21,0],
    [1740,1650,8,19,0],[1240,1685,5,20,1],[1240,1800,10,20,0],[1400,1810,7,19,0],
    [1555,1880,6,22,1],[1240,1950,14,20,0],[1245,2030,11,21,0],[1250,2200,7,23,0],[1760,2200,9,23,0],
    [1980,1340,12,20,1],[2015,1700,10,20,1],[1978,2140,4,20,0]];
  for(const [row,[x,z,count,gap,axis]] of rows.entries())for(let i=0;i<count;i++){
    const px=x+(axis?0:i*gap),pz=z+(axis?i*gap:0);
    if(!rijswijkLandAt(px,pz)||rijswijkRoadAt(px,pz,15)||delftRoadAt(px,pz,16)||leidsRoadAt(px,pz,16)||rijswijkWater.some(b=>rijswijkInside({left:b.left-9,right:b.right+9,north:b.north-9,south:b.south+9},px,pz))||
      [teWervePark,treubPark,bogaardPlaza,stationRijswijkPlaza,elsenburgPark,wilhelminaPark,{left:1570,right:1625,north:1515,south:1576}].some(b=>rijswijkInside({left:b.left-8,right:b.right+8,north:b.north-8,south:b.south+8},px,pz))||
      Object.values(rijswijkSpots).some(({spawn})=>Math.hypot(px-spawn.x,pz-spawn.z)<13))continue;
    home(px,pz,row+i);
  }
  // The park around Te Werve has a water cutout, formal manor and longboard paths.
  for(const [l,r,n,s] of [[1270,1380,1600,1800],[1505,1550,1600,1800],[1380,1505,1600,1670],[1380,1505,1775,1800]])
    rect(l,r,n,s,.004,'83a183');
  box(1460,1640,35,18,9,'ded0b8');gable(1460,1640,36,19,9,3.8,'89727b');
  for(const x of [1448,1456,1464,1472])for(const y of [2.4,6])trim(x,y,1649.15,3.1,2.1,.19,'718da0');
  label('TE WERVE',1460,7.8,1649.3,1,.22,'718285');
  for(const [i,[x,z]] of [[1280,1625],[1320,1640],[1285,1690],[1310,1740],[1360,1790],[1525,1655],[1535,1700],[1525,1775],[1400,1785],[1460,1785]].entries())
    if(!rijswijkRoadAt(x,z,9)){tree(x,z,i,1.15);lamp(x+3,z);bench(x+4,z);}
  sign('LANDGOED TE WERVE',1335,1710);
  // Treubstraat has an actual cut-out transition bowl and a separate street section.
  tile(treubPark,'bdb5b2',true);addTransitionBowl(mesh,treubBowl);
  sign('TREUBSTRAAT',1740,1661);
  rail('Treubstraat_Central',[1710,.67,1681],[1710,.67,1724],'f5d6a8');
  rail('Treubstraat_Cross',[1725,.65,1681],[1755,.65,1681],'dfd9cf');
  box(1743,1710,19,1.45,.42,'9b9ba8');rail('Treubstraat_Ledge',[1733.5,.55,1710],[1752.5,.55,1710]);
  for(const [x,z] of [[1642,1657],[1763,1657],[1642,1742],[1763,1742]])lamp(x,z);
  // Shopping center and station plazas, platforms and rail furniture.
  tile(bogaardPlaza);sign('BOGAARD',1271,1837);
  for(const [i,[x,z]] of [[1270,1873],[1360,1845],[1365,1904]].entries()){
    box(x,z,25,22,12+i*4,'b0afb6');trim(x,4.2,z-11.2,24,7.4,.25,'749ca9');
    trim(x,8.35,z-11.5,25,.45,.8,'8b959f');
    for(let y=10;y<12+i*4;y+=3)for(const u of [-8,0,8])trim(x+u,y,z-11.1,6.8,2.1,.18,'7997a8');
  }
  rail('Bogaard_Plaza_Rail',[1332,.66,1841],[1332,.66,1905],'ead6ba');
  box(1290,1904,18,1.4,.42,'9b9ba8');rail('Bogaard_Ledge',[1281,.55,1904],[1299,.55,1904]);
  tile(stationRijswijkPlaza);sign('STATION RIJSWIJK',1467,1850);
  box(1490,1854,54,18,9,'a2abb2');trim(1490,9.25,1854,55,.5,19,'687e94');
  for(let x=1467;x<1517;x+=7)trim(x,4.6,1863.15,6.2,7,.2,'789cae');
  label('STATION RIJSWIJK',1490,7.7,1863.4,1,.22,'617d90');
  rect(1447,1533,1870,1880,.042,'85868b');
  for(const z of [1872,1873.4,1876,1877.4])rail('Rijswijk_Platform_Track_'+z,[1450,.31,z],[1530,.31,z],'c5d0d5',null);
  rail('Rijswijk_Platform_Rail',[1451,.66,1883],[1509,.66,1883],'e4d7b8');
  for(const [x,z] of [[1446,1836],[1535,1836],[1445,1915],[1535,1915]])lamp(x,z);
  // Two original banked roller circuits.
  const pump=(p,park)=>{
    rect(park.left,park.right,park.north,park.south,.004,'83a183');
    const segments=p.rollers*12,lanes=12;
    for(let i=0;i<segments;i++)for(let j=0;j<lanes;j++){
      const a=i*tau/segments,b=(i+1)*tau/segments,u=lerp(-p.width,p.width,j/lanes),v=lerp(-p.width,p.width,(j+1)/lanes);
      const pt=(angle,o)=>{const [x,z]=p.point(angle,o);return [x,p.height(x,z)+.012,z];};
      mesh.quad(pt(a,u),pt(b,u),pt(b,v),pt(a,v),j===0||j===lanes-1?'c4b498':j===1||j===lanes-2?'85cba6':'727f91');
    }
    for(let i=0;i<96;i++){
      const pt=angle=>{const [x,z]=p.point(angle,.025);return [x,p.height(x,z)+.03,z];};
      mesh.tube(pt(i*tau/96),pt((i+1)*tau/96),.035,.035,'f3dfae',5);
    }
    for(let i=0;i<8;i++){
      const pt=(a,o)=>{const [x,z]=p.point(a,o);return [x,p.height(x,z)+.038,z];};
      mesh.quad(pt(-.006,lerp(-.10,.10,i/8)),pt(.006,lerp(-.10,.10,i/8)),pt(.006,lerp(-.10,.10,(i+1)/8)),pt(-.006,lerp(-.10,.10,(i+1)/8)),i%2?'f2e6c6':'526373');
    }
  };
  pump(elsenburgCircuit,elsenburgPark);pump(wilhelminaCircuit,wilhelminaPark);
  sign('ELSENBURG SPEED TRACK',1810,1861);sign('WILHELMINAPARK',1620,2055);
  sign('RIJSWIJKBUITEN',1395,2160);sign('SION',1290,2111);sign('VLIET',1872,1480);sign('JAAGPAD',1967,2030);
  for(const [i,[x,z]] of [[1725,1855],[1855,1855],[1725,1988],[1855,1987],[1501,2050],[1712,2058],[1500,2190],[1710,2185],
    [1800,1920],[1605,2120],[1888,1680],[1955,1680],[1888,1810],[1955,1810],[1892,2150],[1960,2150]].entries()){
    if(rijswijkRoadAt(x,z,9)||rijswijkPumpAt(x,z)||rijswijkWaterAt(x,z))continue;
    tree(x,z,i,1.05);lamp(x+3,z);bench(x+4,z);
  }
  for(const r of rijswijkRamps)for(let i=0;i<16;i++){
    const a=r.z-r.d/2+i*r.d/16,b=a+r.d/16,l=r.x-r.w/2,rr=r.x+r.w/2;
    mesh.quad([l,r.height(a)+.008,a],[l,r.height(b)+.008,b],[rr,r.height(b)+.008,b],[rr,r.height(a)+.008,a],'a4b9bf');
    for(const x of [l,rr])mesh.quad([x,0,a],[x,0,b],[x,r.height(b),b],[x,r.height(a),a],'81939e',0,true);
    if(i===0)mesh.quad([l,0,a],[rr,0,a],[rr,r.h,a],[l,r.h,a],'81939e',0,true);
  }
  // Ground-rail connection: centerline plus a second track, with clear transfer gaps.
  for(const [i,path] of rijswijkTramSections.entries())for(const [j,side] of [0,1.4,3.6,5].entries()){
    const points=segbroekRailPoints(path,side).map(([x,y,z])=>[x,Math.max(0,rijswijkRoadHeight(x,z))+y,z]);
    pathRail('Rijswijk_Tram_'+i+'_'+j,points,'c5d0d5',null);
    for(let k=1;k<points.length;k++){
      const a=points[k-1],b=points[k],length=Math.hypot(b[0]-a[0],b[2]-a[2]);
      for(let distance=2;distance<length;distance+=4){
        const t=distance/length,x=lerp(a[0],b[0],t),z=lerp(a[2],b[2],t);
        trim(x,Math.max(0,rijswijkRoadHeight(x,z))+.10,z,.32,.18,.32,'847e83');
      }
    }
  }
  sign('TRAM 9 17 RIJSWIJK',1009,183);sign('TRAM RIJSWIJK',1323,1840);
  const road=(path,width,marked)=>{
    const parts=path.map(([x,z],i)=>{
      const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);
      return {x,z,sx:-(d-b)/len,sz:(c-a)/len};
    });
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length;
      const pos=(t,side,offset)=>{const x=lerp(a.x+a.sx*side,b.x+b.sx*side,t),z=lerp(a.z+a.sz*side,b.z+b.sz*side,t);return [x,Math.max(0,rijswijkRoadHeight(x,z))+offset,z];};
      const count=Math.ceil(length/4);
      for(let j=0;j<count;j++){
        const t=j/count,u=(j+1)/count,band=(l,r,h,c)=>mesh.quad(pos(t,l,h),pos(u,l,h),pos(u,r,h),pos(t,r,h),c);
        band(-width,width,.052,'bdb7ad');band(-width+.65,width-.65,.066,'7e8494');
        if(marked)for(const side of [-1,1])band(side*3.1-.12,side*3.1+.12,.105,paint);
      }
      if(marked)for(let distance=3;distance<length-2;distance+=8.2){
        const x=a.x+nx*distance,z=a.z+nz*distance;
        const p=(u,v)=>{const xx=x+nx*u-nz*v,zz=z+nx*v+nz*u;return [xx,Math.max(0,rijswijkRoadHeight(xx,zz))+.111,zz];};
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  for(const [i,path] of rijswijkRoadPaths.entries())road(path,i<=2?6.9:4.7,i<=2);
}
