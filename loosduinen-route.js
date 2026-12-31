'use strict';

// More detail in the existing western city, plus the ZKD industrial extension.
const loosduinenBounds=[{left:65,right:300,north:1780,south:2230}];
const bokkePark={left:303,right:371,north:720,south:775};
const bokkeHalfpipe={left:307,right:323,north:729,south:757,height:2.4,transition:7};
const bokkeQuarter={left:350,right:367,north:751,south:761,height:2.6,transition:10};
const luthmannPark={left:102,right:140,north:1118,south:1154};
const waldeckArea={left:151,right:237,north:1078,south:1138};
const rosenburgArea={left:72,right:150,north:1078,south:1118};
const loosduinenMarket={left:205,right:294,north:1160,south:1243};
const abdijArea={left:100,right:144,north:1240,south:1285};
const loosduinenAreas=[bokkePark,luthmannPark,waldeckArea,rosenburgArea,loosduinenMarket,abdijArea];
const zkdDecks=[
  {key:'zichtenburg',name:'Zichtenburg · Rooftop',left:83,riseEnd:115,gapLeft:176,gapRight:181,fallStart:251,right:280,north:1842,south:1870,height:3.6},
  {key:'dekkershoek',name:'Dekkershoek · Rooftop',left:83,riseEnd:115,gapLeft:176,gapRight:181,fallStart:251,right:280,north:1992,south:2020,height:3.2}
];
const loosduinenStart={x:355,z:685,heading:Math.atan2(-5,-25)};
const bokkeStart={x:337,z:722,heading:Math.PI};
const luthmannStart={x:115,z:1124,heading:Math.PI,speed:5};
const loosduinenMarketStart={x:244,z:1165,heading:Math.PI,speed:3};
const zkdDeckStart=zkdDecks[0];
const zkdRoofStart={x:zkdDeckStart.riseEnd+1,z:zkdDeckStart.north+2.4,heading:Math.PI/2,speed:6};
const loosduinenCoast=westsideOutbound.slice(westsideOutbound.findIndex(([x,z])=>x===285&&z===750),westsideOutbound.findIndex(([x,z])=>x===245&&z===1105)+1);
const loosduinenParkLink=[[355,685],[350,710],[385,710],[385,740],[385,765],[355,770],[315,770],...loosduinenCoast];
const loosduinenWaldeckLink=[
  [225,1105],[200,1105],[175,1105],[145,1105],[115,1105],[95,1105],[95,1140],[115,1160],[145,1154],
  [180,1154],[195,1160],[199,1174],[200,1200],[220,1225],[245,1225],[215,1255],[175,1255],
  [145,1285],[145,1325],[145,1365],[145,1405],[145,1445],[175,1485],[215,1510],[255,1510],[295,1510]
];
const loosduinenZkdLink=[
  [270,1560],[245,1590],[230,1645],[230,1685],[230,1730],[230,1770],[230,1810],[265,1810],[285,1830],
  [285,1885],[285,1930],[285,1970],[285,2020],[285,2080],[265,2130],[230,2180],[180,2180],[130,2150],
  [95,2110],[95,2060],[125,2040],[175,2040],[225,2040],[285,2040],[330,2020],[365,2020],
  [365,1960],[390,1910],[445,1880],[445,1830],[400,1800],[335,1780],[335,1740],[335,1700],[350,1660],
  [350,1630],[335,1600],[335,1560],[335,1510],[335,1490],[365,1450],[365,1410],[395,1385],[415,1350]
];
const loosduinenReturn=[
  [380,1325],[365,1290],[365,1250],[365,1205],[345,1170],[330,1130],[330,1090],[330,1050],[330,1015],
  [285,1015],[285,975],[285,935],[285,895],[315,865],[350,845],[385,825],[415,795],[415,755],[390,715],[355,685]
];
const loosduinenAnchors=[...loosduinenParkLink,...loosduinenWaldeckLink,...loosduinenZkdLink,...loosduinenReturn];
const loosduinenPath=westsideDensify(loosduinenAnchors,27);
const loosduinenGates=segbroekCheckpoints(loosduinenPath,{
  '385,740':'Wijkpark Bokkefort','245,825':'Bosjes van Pex','200,1105':'Waldeck','95,1105':'Rosenburg',
  '95,1140':'Architect Luthmannpark','245,1225':'Loosduinse Hoofdplein','145,1285':'Abdijkerk',
  '145,1405':'Madestein','285,1830':'Zichtenburg','285,1930':'Kerketuinen','130,2150':'Dekkershoek',
  '365,2020':'Vroondaal','445,1880':'Kraayenstein','350,1630':'De Uithof','415,1350':'Morgenstond'
});
const marketSlalomPath=[[244,1165],[244,1174],[254,1184],[240,1195],[256,1206],[240,1217],[248,1227]];
const marketSlalomGates=segbroekCheckpoints(marketSlalomPath,{'248,1227':'Market finish'});
const zkdRoofGates=[136,156,173,189,207,230,247,261,283].map((x,i,values)=>({
  x,z:zkdRoofStart.z,heading:Math.PI/2,radius:3.3,minY:x<=247?zkdDeckStart.height-.28:x===261?1.5:-.35,
  ...(i===values.length-1?{finishLine:true,name:'Rooftop finish'}:{})
}));
const bokkeKicker={x:347,z:739,w:5.6,d:8,h:1.04,dir:-1};
const luthmannKicker={x:108,z:1130,w:4.7,d:7,h:.94,dir:-1};
const zkdKicker={x:225,z:2120,w:6,d:9,h:1.2,dir:-1};
const loosduinenRamps=[bokkeKicker,luthmannKicker,zkdKicker];
for(const r of loosduinenRamps)r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;
const loosduinenSpots={
  waldeck:{name:'Waldeck',spawn:{x:200,z:1105,heading:-Math.PI/2}},
  rosenburg:{name:'Rosenburg',spawn:{x:95,z:1105,heading:Math.PI}},
  bokkefort:{name:'Wijkpark Bokkefort · Skatepark',spawn:bokkeStart},
  luthmann:{name:'Architect Luthmannpark',spawn:{x:115,z:1124,heading:Math.PI}},
  hoofdplein:{name:'Loosduinen · Hoofdplein',spawn:loosduinenMarketStart},
  abdijkerk:{name:'Abdijkerk',spawn:{x:136,z:1255,heading:Math.PI}},
  zichtenburg:{name:'Zichtenburg',spawn:{x:285,z:1830,heading:Math.PI}},
  zichtenburgRoof:{name:'Zichtenburg · Rooftop',spawn:zkdRoofStart},
  kerketuinen:{name:'Kerketuinen',spawn:{x:285,z:1930,heading:Math.PI}},
  dekkershoek:{name:'Dekkershoek',spawn:{x:130,z:2150,heading:Math.atan2(-35,40)}},
  dekkershoekRoof:{name:'Dekkershoek · Rooftop',spawn:{x:120,z:1994.4,heading:Math.PI/2}},
  zkdYard:{name:'Dekkershoek · Skateyard',spawn:{x:225,z:2102,heading:Math.PI}}
};
const zkdYard={left:185,right:253,north:2095,south:2142};
function loosduinenInside(b,x,z){return x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;}
function loosduinenLandAt(x,z){return loosduinenBounds.some(b=>loosduinenInside(b,x,z));}
function loosduinenAt(x,z){return loosduinenLandAt(x,z)||loosduinenAreas.some(b=>loosduinenInside(b,x,z));}
function loosduinenPlace(x,z){
  if(loosduinenInside(bokkePark,x,z))return 'Wijkpark Bokkefort · Skatepark';
  if(loosduinenInside(luthmannPark,x,z))return 'Architect Luthmannpark';
  if(loosduinenInside(waldeckArea,x,z))return 'Waldeck';
  if(loosduinenInside(rosenburgArea,x,z))return 'Rosenburg';
  if(loosduinenInside(loosduinenMarket,x,z))return 'Loosduinen · Hoofdplein';
  if(loosduinenInside(abdijArea,x,z))return 'Abdijkerk';
  if(!loosduinenLandAt(x,z))return null;
  const deck=zkdDecks.find(b=>loosduinenInside(b,x,z));
  if(deck&&industrialDeckHeight(deck,x,z)>.8)return deck.name;
  if(loosduinenInside(zkdYard,x,z))return 'Dekkershoek · Skateyard';
  return z<1890?'Zichtenburg':z<2040?'Kerketuinen':'Dekkershoek';
}
function loosduinenSurface(x,z){
  if(loosduinenInside(bokkeHalfpipe,x,z))return southsideTransitionHeight(bokkeHalfpipe,x,z,true);
  if(loosduinenInside(bokkeQuarter,x,z))return southsideTransitionHeight(bokkeQuarter,x,z);
  for(const r of loosduinenRamps)if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2)return r.height(z);
  const deck=zkdDecks.find(b=>loosduinenInside(b,x,z));
  if(deck)return industrialDeckHeight(deck,x,z);
  if(westsideLandAt(x,z))return westsideSurface(x,z);
  return 0;
}
const loosduinenRoadPaths=[
  loosduinenParkLink.slice(0,8),[loosduinenCoast.at(-1),...loosduinenWaldeckLink.slice(0,8)],
  [[145,1285],[136,1275],[136,1255]],[[295,1510],...loosduinenZkdLink],
  [[230,1810],[160,1810],[95,1810],[95,1827]],[[285,1885],[225,1885],[160,1885],[95,1885]],
  [[285,1970],[225,1970],[160,1970],[95,1970]],[[95,2060],[95,2015],[95,1970],[95,1930],[95,1885]],
  [[285,2080],[225,2080],[175,2080],[125,2080],[95,2060]],[[115,1105],[115,1124]],
  [[337,770],[337,765]],[[285,1810],[285,1830]],[[230,1810],[230,1780],[230,1730]]
];
function loosduinenRoadAt(x,z,radius=8){return loosduinenRoadPaths.some(path=>industrialPathNear(path,x,z,radius))||wlRoadAt(x,z,radius);}
function loosduinenReservedAt(x,z){
  return [bokkePark,luthmannPark,waldeckArea,rosenburgArea,abdijArea].some(b=>loosduinenInside({left:b.left-3,right:b.right+3,north:b.north-3,south:b.south+3},x,z));
}
function loosduinenRoadHeight(x,z){
  if(loosduinenAt(x,z))return loosduinenSurface(x,z);
  if(wateringLandAt(x,z))return wateringSurface(x,z);
  if(southsideLandAt(x,z))return southsideSurface(x,z);
  if(coastSouthLandAt(x,z))return coastSouthSurface(x,z);
  return westsideSurface(x,z);
}
function addLoosduinenDistrict(mesh,solids,rails,lamps){
  const paint='c7dd76',stone='d8ccb4';
  const rect=(l,r,n,s,y,c)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const box=(x,z,w,d,h,c)=>{trim(x,h/2,z,w,h,d,c);solids.push({x,z,w,d,base:0,top:h});};
  const tile=(b,c='beb5b1')=>{
    rect(b.left,b.right,b.north,b.south,.035,c);
    for(let x=b.left;x<b.right;x+=4)rect(x,x+.05,b.north,b.south,.04,'a7a5a1');
    for(let z=b.north;z<b.south;z+=4)rect(b.left,b.right,z,z+.05,.04,'a7a5a1');
  };
  const pathRail=(name,pts,color='d5d9d3',base=0)=>{
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i],length=Math.hypot(b[0]-a[0],b[2]-a[2]),count=Math.max(1,Math.ceil(length/6));
      mesh.tube(a,b,.055,.055,color,7);
      for(let j=0;j<count;j++){
        const [x,y,z]=a.map((v,k)=>lerp(v,b[k],(j+.5)/count));
        mesh.tube([x,base,z],[x,y,z],.05,.043,'777a84',6);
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
    mesh.ellipsoid(x+.7*scale,h+.6*scale,z+.3*scale,1.1*scale,1.2*scale,1.1*scale,'a1b58b',7,4);
    solids.push({x,z,w:.4*scale,d:.4*scale,base:0,top:h});
  };
  const bench=(x,z)=>{box(x,z,2.5,.62,.44,'917568');trim(x,.78,z-.22,2.5,.42,.18,'ba9677');};
  const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','001','101','111'],Q:['111','101','101','111','001'],Y:['101','101','010','010','010']};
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
  const gable=(x,z,w,d,h,rise,c)=>{
    const a=[x-w/2,h,z-d/2],b=[x+w/2,h,z-d/2],f=[x+w/2,h,z+d/2],g=[x-w/2,h,z+d/2],p=[x,h+rise,z-d/2],q=[x,h+rise,z+d/2];
    mesh.tri(a,p,b,c);mesh.tri(g,f,q,c);mesh.quad(a,g,q,p,c);mesh.quad(b,p,q,f,c);
  };
  // Historic brick church and village facades.
  rect(loosduinenBounds[0].left,loosduinenBounds[0].right,loosduinenBounds[0].north,loosduinenBounds[0].south,-.022,'aaa99f');
  for(const b of [waldeckArea,rosenburgArea])rect(b.left,b.right,b.north,b.south,.009,'aeb2a0');
  tile(abdijArea,'bdb9ac');
  box(116,1259,18,26,10,'b58874');gable(116,1259,19,27,10,5.1,'716d7c');
  box(116,1245,10,10,18,'b48b78');gable(116,1245,10.8,10.8,18,5.5,'707481');
  mesh.tube([116,23.5,1245],[116,25,1245],.08,.08,'d0c4ae',6);
  mesh.tube([115.45,24.5,1245],[116.55,24.5,1245],.065,.065,'d0c4ae',6);
  for(const z of [1252,1260,1268])for(const side of [-1,1]){
    trim(116+side*9.07,5.8,z,.16,4.7,2.2,'c7ad93');
    trim(116+side*9.16,5.8,z,.12,4.0,1.7,'61788c');
    mesh.ellipsoid(116+side*9.17,7.85,z,.10,.9,.87,'61788c',7,4);
  }
  trim(116,3,1272.15,3.8,6,.22,'675f68');
  trim(116,15.2,1239.84,2.5,3.3,.14,'687580');
  sign('ABDIJKERK',137,1246);rail('Abdij_Plaza_Rail',[129,.65,1269],[140,.65,1269],'d6d1bc');
  for(const [x,z] of [[103,1277],[133,1280]]){tree(x,z,2);lamp(x+3,z);bench(x+4,z);}
  const home=(x,z,i,w=12,d=11)=>{
    const h=7.8+i%4*.9,c=['b48473','c6a592','b09c97','c3b39b','a4a8aa'][i%5];
    box(x,z,w,d,h,c);gable(x,z,w+.3,d+.3,h,2.35,'89727b');
    for(const side of [-1,1])for(let y=2.3;y<h-.8;y+=2.65)for(let u=-w/2+1.9;u<w/2-.9;u+=3.4){
      trim(x+u,y,z+side*(d/2+.1),1.9,1.66,.14,stone);trim(x+u,y,z+side*(d/2+.21),1.56,1.34,.08,'7790a3');
    }
    trim(x,1.08,z+d/2+.13,1.45,2.16,.19,'6b707a');
  };
  for(const [row,[x,z,count]] of [[80,1085,10],[160,1125,5],[153,1087,5]].entries())for(let i=0;i<count;i++){
    const px=x+i*15;
    if((loosduinenInside(waldeckArea,px,z)||loosduinenInside(rosenburgArea,px,z))&&!loosduinenRoadAt(px,z,10)&&!westsideRoadAt(px,z,12)&&
      !Object.values(loosduinenSpots).some(({spawn})=>Math.hypot(px-spawn.x,z-spawn.z)<11))home(px,z,i+row);
  }
  sign('WALDECK',188,1095);sign('ROSENBURG',86,1094);
  // Two neighborhood skateparks with physical transitions and a central grind line.
  tile(bokkePark);sign('BOKKEFORT',325,718);tile(luthmannPark);sign('LUTHMANNPARK',121,1117);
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
  transition(bokkeHalfpipe,true,'Bokkefort_Miniramp');transition(bokkeQuarter,false,'Bokkefort_Quarter');
  rail('Bokkefort_Central',[337,.67,733],[337,.67,758],'f5d6a8');
  rail('Bokkefort_Street',[344,.63,726],[367,.63,726]);
  box(358,745,12,1.45,.42,'9b9ba8');rail('Bokkefort_Ledge',[352,.55,745],[364,.55,745]);
  rail('Luthmann_Central',[115,.64,1128],[115,.64,1140],'ead6b2');
  box(135,1145,7,1.5,.42,'9b9ba8');rail('Luthmann_Ledge',[131.5,.55,1145],[138.5,.55,1145]);
  for(const [x,z] of [[305,722],[368,722],[305,763],[369,763],[103,1120],[138,1142]])lamp(x,z);
  for(let i=0;i<6;i++)trim(305+i*10.8,1.03,774.7,10.2,2.05,.22,['a47797','77969f','c7a16b','9e82b3'][i%4]);
  label('BOKKEFORT',337,1.4,774.5,-1,.19,'776f8e');
  // A market slalom framed by compact, original stalls.
  for(const [i,[x,z]] of [[220,1177],[266,1177],[220,1192],[267,1199],[222,1210],[266,1220]].entries()){
    const color=['b18c7c','87ab99','cead76','9c93ac','c18482','8ba3ad'][i];
    box(x,z,6.6,3.2,.9,'a19280');
    for(const u of [-2.9,2.9])for(const v of [-1.4,1.4])trim(x+u,1.65,z+v,.12,3.3,.12,'757a80');
    trim(x,3.27,z,7.4,.22,4,'e4d7b6');
    for(let j=0;j<5;j++)trim(x-2.95+j*1.48,3.4,z,1.43,.07,4.05,j%2?'e7d8ba':color);
    for(let j=0;j<4;j++)trim(x-2.25+j*1.5,1.05,z,.95,.32,.68,['d7ab72','91a67a','bb8580','c8c0a3'][j]);
  }
  sign('MARKET SLALOM',222,1162);
  // Warehouse roofs and the two accessible linked rail lines.
  for(const d of zkdDecks){
    const h=d.height,c=d.key==='zichtenburg'?'a6b0bd':'b09ca6';
    const deckPart=(left,right)=>{
      box((left+right)/2,(d.north+d.south)/2,right-left,d.south-d.north,h,c);
      rect(left,right,d.north,d.south,h+.016,'7f8491');
      for(let x=left+2;x<right-1;x+=8){
        rect(x,x+.11,d.north+.8,d.north+5,h+.025,'ddd5bc');rect(x,x+.11,d.south-5,d.south-.8,h+.025,'ddd5bc');
        trim(x,h*.48,d.north-.07,4.4,h*.58,.15,'6c7d8b');trim(x,h*.48,d.south+.07,4.4,h*.58,.15,'6c7d8b');
      }
    };
    deckPart(d.riseEnd,d.gapLeft);deckPart(d.gapRight,d.fallStart);
    for(const [left,right] of [[d.left,d.riseEnd],[d.fallStart,d.right]])for(let i=0;i<16;i++){
      const a=lerp(left,right,i/16),b=lerp(left,right,(i+1)/16),y=industrialDeckHeight(d,a,d.north),v=industrialDeckHeight(d,b,d.north);
      mesh.quad([a,y,d.north],[b,v,d.north],[b,v,d.south],[a,y,d.south],'9ca3ac');
      mesh.quad([a,0,d.north],[b,0,d.north],[b,v,d.north],[a,y,d.north],'72808d');
      mesh.quad([a,0,d.south],[b,0,d.south],[b,v,d.south],[a,y,d.south],'72808d',0,true);
    }
    for(const x of [d.gapLeft-.45,d.gapRight+.25])rect(x-.2,x+.2,d.north+1,d.south-1,h+.035,paint);
    rail('ZKD_'+d.key+'_Roof_Rail',[d.riseEnd+5,h+.65,d.north+2.4],[d.gapLeft-.65,h+.65,d.north+2.4],'efd3a1',h);
    rail('ZKD_'+d.key+'_Roof_Link',[d.gapRight+.65,h+.65,d.north+2.4],[d.fallStart-3,h+.65,d.north+2.4],'efd3a1',h);
    rail('ZKD_'+d.key+'_Landing_Rail',[d.gapRight+4,h+.65,d.south-2.4],[d.fallStart-3,h+.65,d.south-2.4],'d6d9cd',h);
    rail('ZKD_'+d.key+'_Descent',[d.fallStart,h+.65,d.north+2.4],[d.right,.65,d.north+2.4],'efd3a1');
    for(const x of [d.riseEnd+8,d.gapRight+10,d.fallStart-7])lamp(x,d.south-.6,h);
    label(d.key==='zichtenburg'?'ZICHTENBURG ROOFS':'DEKKERSHOEK ROOFS',(d.riseEnd+d.gapLeft)/2,h+.85,d.north-.38,-1,.20,'62717f');
  }
  const warehouse=(x,z,i,w=33,d=25)=>{
    const h=8+i%3*2.7,c=['a5aab1','b6a49f','a8aaa4','b9b1a2'][i%4];
    box(x,z,w,d,h,c);trim(x,h+.25,z,w+.6,.5,d+.6,'718494');
    for(let u=-w/2+4;u<w/2-2;u+=7){
      trim(x+u,3,z-d/2-.12,5.5,5.8,.22,'6e8292');
      trim(x+u,3,z-d/2-.25,5.2,.09,.13,'87929a');
      trim(x+u,h-2,z+d/2+.13,4.5,1.8,.22,'7998a8');
    }
  };
  for(const [row,[x,z,count,gap]] of [[98,1799,5,45],[100,1910,5,44],[112,1950,5,40],[125,2072,3,42],[90,2189,5,44]].entries())for(let i=0;i<count;i++){
    const px=x+i*gap;
    if(px>274||loosduinenRoadAt(px,z,20)||zkdDecks.some(d=>loosduinenInside({left:d.left-20,right:d.right+20,north:d.north-19,south:d.south+19},px,z))||
      loosduinenInside({left:zkdYard.left-18,right:zkdYard.right+18,north:zkdYard.north-18,south:zkdYard.south+18},px,z))continue;
    warehouse(px,z,i+row);
  }
  tile(zkdYard,'b8b2b5');sign('DEKKERSHOEK SKATEYARD',216,2097);
  rail('ZKD_Yard_Rail',[207,.67,2105],[207,.67,2134],'f5d6a8');
  box(239,2128,17,1.5,.42,'9b9ba8');rail('ZKD_Yard_Ledge',[230.5,.55,2128],[247.5,.55,2128]);
  sign('ZICHTENBURG',272,1820);sign('KERKETUINEN',273,1926);sign('DEKKERSHOEK',130,2140);
  for(const [i,[x,z]] of [[78,1800],[270,1795],[78,1905],[268,1904],[76,1960],[272,1940],[77,2160],[271,2170],[188,2098],[250,2140]].entries()){
    if(!loosduinenRoadAt(x,z,7.5)){tree(x,z,i);lamp(x+3,z);bench(x+4,z);}
  }
  for(const r of loosduinenRamps)for(let i=0;i<16;i++){
    const a=r.z-r.d/2+i*r.d/16,b=a+r.d/16,l=r.x-r.w/2,rr=r.x+r.w/2;
    mesh.quad([l,r.height(a)+.008,a],[l,r.height(b)+.008,b],[rr,r.height(b)+.008,b],[rr,r.height(a)+.008,a],'a4b9bf');
    for(const x of [l,rr])mesh.quad([x,0,a],[x,0,b],[x,r.height(b),b],[x,r.height(a),a],'81939e',0,true);
    if(i===0)mesh.quad([l,0,a],[rr,0,a],[rr,r.h,a],[l,r.h,a],'81939e',0,true);
  }
  // Mark the new links without covering the existing road network.
  const road=(path,width,marked)=>{
    const parts=path.map(([x,z],i)=>{
      const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);
      return {x,z,sx:-(d-b)/len,sz:(c-a)/len};
    });
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length;
      const pos=(t,side,offset)=>{const x=lerp(a.x+a.sx*side,b.x+b.sx*side,t),z=lerp(a.z+a.sz*side,b.z+b.sz*side,t);return [x,Math.max(0,loosduinenRoadHeight(x,z))+offset,z];};
      const count=Math.ceil(length/4);
      for(let j=0;j<count;j++){
        const t=j/count,u=(j+1)/count,band=(l,r,h,c)=>mesh.quad(pos(t,l,h),pos(u,l,h),pos(u,r,h),pos(t,r,h),c);
        band(-width,width,.052,'bdb7ad');band(-width+.65,width-.65,.066,'7e8494');
        if(marked)for(const side of [-1,1])band(side*3.1-.12,side*3.1+.12,.105,paint);
      }
      if(marked)for(let distance=3;distance<length-2;distance+=8.2){
        const x=a.x+nx*distance,z=a.z+nz*distance;
        const p=(u,v)=>{const xx=x+nx*u-nz*v,zz=z+nz*u+nx*v;return [xx,Math.max(0,loosduinenRoadHeight(xx,zz))+.111,zz];};
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  for(const [i,path] of loosduinenRoadPaths.entries())road(path,i<=3?6.9:4.7,i<=3);
}
