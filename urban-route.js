'use strict';

// Connected neighborhoods between Centrum and Laak, with a southern Molenwijk extension.
const urbanBounds=[{left:1080,right:1210,north:310,south:480},{left:1210,right:1680,north:1075,south:1480}];
const urbanCanal={left:1160,right:1176,north:310,south:480};
const urbanTrekvliet={left:1350,right:1372,north:1075,south:1480};
const urbanWater=[urbanCanal,urbanTrekvliet];
const urbanBridges=[
  {left:1160,right:1176,north:348,south:364},{left:1160,right:1176,north:445,south:461},
  {left:1350,right:1372,north:1180,south:1198},{left:1350,right:1372,north:1330,south:1348}
];
const schenkDeck={left:1084,riseEnd:1114,fallStart:1260,right:1290,north:348,south:364,height:4.2};
const kortenbosPark={left:735,right:813,north:478,south:530};
const westeindeArea={left:642,right:734,north:480,south:535};
const rijswijkPlaza={left:1146,right:1208,north:488,south:583};
const schippersArea={left:1145,right:1208,north:640,south:710};
const cromvlietPark={left:1400,right:1660,north:1180,south:1420};
const cromvlietSkate={left:1410,right:1500,north:1200,south:1285};
const cromvlietHalfpipe={left:1415,right:1432,north:1216,south:1265,height:2.5,transition:7.7};
const cromvlietQuarter={left:1476,right:1493,north:1260,south:1270,height:2.65,transition:10};
const leeghwaterPlaza={left:1250,right:1332,north:1095,south:1164};
const lipaPlaza={left:1420,right:1490,north:1350,south:1413};
const cromvlietPump={x:1565,z:1335,rx:62,rz:46,width:.14};
const cromvlietAngle=(x,z)=>Math.atan2((z-cromvlietPump.z)/cromvlietPump.rz,(x-cromvlietPump.x)/cromvlietPump.rx);
const cromvlietOffset=(x,z)=>Math.hypot((x-cromvlietPump.x)/cromvlietPump.rx,(z-cromvlietPump.z)/cromvlietPump.rz)-1;
const cromvlietPoint=(a,o=0)=>[cromvlietPump.x+Math.cos(a)*cromvlietPump.rx*(1+o),cromvlietPump.z+Math.sin(a)*cromvlietPump.rz*(1+o)];
const cromvlietCircuit={progressAt:cromvlietAngle,offset:cromvlietOffset,point:cromvlietPoint,lookahead:.10,lane:.055,limit:.10,loopLength:tau};
function cromvlietPumpAt(x,z){return Math.abs(cromvlietOffset(x,z))<cromvlietPump.width;}
function cromvlietPumpHeight(x,z){
  const o=cromvlietOffset(x,z),a=cromvlietAngle(x,z),blend=clamp(1-Math.abs(o)/cromvlietPump.width,0,1);
  return (.22+.86*(.5+.5*Math.sin(a*24+.65))**1.5+(.59+.55*Math.abs(Math.cos(a))**4)*clamp(o/cromvlietPump.width,0,1))*blend**.85;
}
const urbanStart={x:684,z:475,heading:Math.PI};
const kortenbosStart={x:755,z:481,heading:Math.PI};
const cromvlietStart={x:1450,z:1207,heading:Math.PI};
const cromvlietPumpStart={x:1627,z:1335,heading:Math.PI,speed:5.7};
const schenkStart={x:1088,z:356,heading:Math.PI/2,speed:5};
const schenkRails=[{left:1118,right:1160},{left:1166,right:1210},{left:1216,right:1258}];
const schenkGates=[1114,1138,1157,1171,1190,1207,1222,1240,1255,1275,1294].map((x,i,values)=>({
  x,z:356,heading:Math.PI/2,radius:3.3,minY:x<=1255?3.9:x===1275?1.5:-.35,...(i===values.length-1?{finishLine:true,name:'Viaduct finish'}:{})
}));
const urbanKortenbosLink=[
  [684,475],[684,505],[710,527],[740,527],[780,527],[810,527],[841,535],
  [841,507],[841,475],[839,443],[837,410],[837,385],[842,373],[872,373],[897,373],[922,373],
  [945,381],[966,398],[990,398],[1015,385],[1035,366],[1057,345]
];
const urbanSchenkLink=[
  [1084,356],[1114,356],[1150,356],[1190,356],[1220,356],[1260,356],[1290,356],[1300,365],
  [1300,400],[1300,435],[1300,470],[1300,505],[1275,540],[1275,580],[1275,620],[1300,650],
  [1305,700],[1305,747],[1361,747],[1390,747],[1440,747],[1490,747],[1540,747],
  [1600,772],[1580,800],[1580,840],[1580,880],[1580,920]
];
const urbanMolenLink=[
  [1580,965],[1580,1010],[1580,1050],[1580,1085],[1620,1120],[1650,1165],[1665,1210],
  [1665,1260],[1665,1310],[1665,1360],[1640,1420],[1600,1450],[1540,1450],[1480,1450],
  [1425,1425],[1390,1380],[1390,1339],[1361,1339],[1320,1339],[1280,1339],[1240,1310],
  [1240,1260],[1240,1210],[1270,1189],[1320,1189],[1361,1189],[1390,1189],
  [1390,1145],[1390,1100],[1390,1075],[1390,1030],[1390,990],[1390,945],[1361,945],
  [1330,945],[1300,945],[1260,945],[1220,945],[1180,945],[1180,934],[1180,872],[1180,855],
  [1124,855],[1124,832],[1124,802],[1124,772],[1122,743],[1104,727],[1130,705]
];
const urbanReturn=[
  [1165,705],[1185,685],[1185,650],[1165,632],[1130,632],[1130,621],[1130,588],
  [1155,575],[1175,572],[1175,522],[1150,500],[1190,482],[1190,453],[1140,453],
  [1110,453],[1080,446],[1057,445],[1057,475],[1035,496],[1008,504],[981,504],
  [961,522],[961,548],[931,548],[901,548],[873,548],[841,535],[815,553],[785,560],[755,560],
  [725,560],[695,560],[665,565],[665,535],[665,505],[684,475]
];
const urbanAnchors=[...urbanKortenbosLink,...urbanSchenkLink,...urbanMolenLink,...urbanReturn];
const urbanPath=westsideDensify(urbanAnchors,27);
const urbanGates=segbroekCheckpoints(urbanPath,{'710,527':'Westeinde','780,527':'Kortenbos','1057,345':'Turfmarkt',
  '1150,356':'Schenkviaduct','1300,505':'Binckhorst','1580,1085':'Molenwijk','1665,1310':'Cromvlietpark',
  '1480,1450':'Lipaterrein','1320,1339':'Trekvliet','1270,1189':'Leeghwaterplein','1165,705':'Schipperskwartier',
  '1175,522':'Rijswijkseplein','1140,453':'Rivierenbuurt','665,535':'Westeinde'});
const kortenbosKicker={x:783,z:499,w:5.3,d:8,h:1.04,dir:-1};
const cromvlietKicker={x:1467,z:1230,w:5.8,d:8,h:1.15,dir:-1};
const rijswijkKicker={x:1194,z:552,w:4.8,d:8,h:1.0,dir:-1};
const urbanRamps=[kortenbosKicker,cromvlietKicker,rijswijkKicker];
for(const r of urbanRamps)r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;
const urbanSpots={
  kortenbos:{name:'Kortenbos · Skateplaza',spawn:kortenbosStart},
  westeinde:{name:'Westeinde',spawn:{x:684,z:505,heading:Math.atan2(26,-22)}},
  rivierenbuurt:{name:'Rivierenbuurt',spawn:{x:1120,z:453,heading:Math.PI/2}},
  weteringplein:{name:'Weteringplein',spawn:{x:1120,z:400,heading:Math.PI}},
  schenkviaduct:{name:'Schenkviaduct · Grindroute',spawn:schenkStart},
  rijswijkseplein:{name:'Rijswijkseplein',spawn:{x:1175,z:522,heading:Math.PI}},
  schipperskwartier:{name:'Schipperskwartier',spawn:{x:1185,z:685,heading:0}},
  molenwijk:{name:'Molenwijk',spawn:{x:1580,z:1085,heading:Math.PI}},
  cromvlietpark:{name:'Cromvlietpark',spawn:{x:1510,z:1195,heading:Math.PI/2}},
  cromvlietSkate:{name:'Cromvlietpark · Skatepark',spawn:cromvlietStart},
  cromvlietPump:{name:'Cromvlietpark · Pumptrack',spawn:cromvlietPumpStart},
  leeghwaterplein:{name:'Leeghwaterplein',spawn:{x:1285,z:1111,heading:Math.PI}},
  lipaterrein:{name:'Lipaterrein',spawn:{x:1455,z:1360,heading:Math.PI}}
};
const urbanWetering={left:1090,right:1147,north:384,south:423};
function urbanInside(b,x,z){return x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;}
function urbanLandAt(x,z){return urbanBounds.some(b=>urbanInside(b,x,z));}
function urbanWaterAt(x,z){return urbanWater.some(b=>urbanInside(b,x,z))&&!urbanBridges.some(b=>urbanInside(b,x,z));}
function schenkHeight(x,z){
  if(!urbanInside(schenkDeck,x,z))return 0;
  const d=schenkDeck;return d.height*Math.min(clamp((x-d.left)/(d.riseEnd-d.left),0,1),clamp((d.right-x)/(d.right-d.fallStart),0,1));
}
function urbanAt(x,z){return urbanLandAt(x,z)||[schenkDeck,kortenbosPark,westeindeArea,rijswijkPlaza,schippersArea].some(b=>urbanInside(b,x,z));}
function urbanPlace(x,z){
  if(urbanInside(schenkDeck,x,z))return 'Schenkviaduct · Grindroute';
  if(urbanInside(kortenbosPark,x,z))return 'Kortenbos · Skateplaza';
  if(urbanInside(westeindeArea,x,z))return 'Westeinde';
  if(urbanInside(rijswijkPlaza,x,z))return 'Rijswijkseplein';
  if(urbanInside(schippersArea,x,z))return 'Schipperskwartier';
  if(!urbanLandAt(x,z))return null;
  if(urbanInside(urbanWetering,x,z))return 'Weteringplein';
  if(z<480)return 'Rivierenbuurt';
  if(urbanInside(cromvlietSkate,x,z))return 'Cromvlietpark · Skatepark';
  if(cromvlietPumpAt(x,z))return 'Cromvlietpark · Pumptrack';
  if(urbanInside(leeghwaterPlaza,x,z))return 'Leeghwaterplein';
  if(urbanInside(lipaPlaza,x,z))return 'Lipaterrein';
  if(urbanInside(cromvlietPark,x,z))return 'Cromvlietpark';
  return 'Molenwijk';
}
function urbanSurface(x,z){
  if(urbanInside(schenkDeck,x,z))return schenkHeight(x,z);
  if(urbanWaterAt(x,z))return -8;
  if(urbanInside(cromvlietHalfpipe,x,z))return southsideTransitionHeight(cromvlietHalfpipe,x,z,true);
  if(urbanInside(cromvlietQuarter,x,z))return southsideTransitionHeight(cromvlietQuarter,x,z);
  if(cromvlietPumpAt(x,z))return cromvlietPumpHeight(x,z);
  for(const r of urbanRamps)if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2)return r.height(z);
  if(hoodLandAt(x,z))return hoodSurface(x,z);
  if(hsLandAt(x,z))return hsSurface(x,z);
  return 0;
}
const urbanRoadPaths=[
  urbanKortenbosLink.slice(0,7),[urbanKortenbosLink.at(-1),...urbanSchenkLink.slice(0,9)],
  [[1580,920],...urbanMolenLink.slice(0,33)],[[1130,705],...urbanReturn.slice(0,17)],
  urbanReturn.slice(-4),[[1120,356],[1120,400],[1120,453]],
  [[1270,1189],[1285,1164],[1285,1111]],[[1390,1189],[1410,1207],[1450,1207]],
  [[1390,1339],[1420,1360],[1455,1360]],[[1640,1335],[1650,1335],[1665,1310]],
  [[755,527],[755,530]],[[684,505],[720,505],[735,505]]
];
function urbanRoadAt(x,z,radius=8){return urbanRoadPaths.some(path=>industrialPathNear(path,x,z,radius));}
function urbanReservedAt(x,z){
  return [kortenbosPark,rijswijkPlaza,schippersArea,schenkDeck].some(b=>urbanInside({left:b.left-3,right:b.right+3,north:b.north-3,south:b.south+3},x,z));
}
function urbanRoadHeight(x,z){
  if(urbanAt(x,z))return urbanSurface(x,z);
  if(industrialLandAt(x,z))return industrialSurface(x,z);
  if(hsLandAt(x,z))return hsSurface(x,z);
  if(hoodLandAt(x,z))return hoodSurface(x,z);
  if(downtownLandAt(x,z))return downtownSurface(x,z);
  if(marketLandAt(x,z))return marketSurface(x,z);
  return 0;
}
function addUrbanDistrict(mesh,solids,rails,lamps){
  const paint='e5a5cc',stone='d0c4ae';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const box=(x,z,w,d,h,c)=>{trim(x,h/2,z,w,h,d,c);solids.push({x,z,w,d,base:0,top:h});};
  const tile=(b,c='beb5b1')=>{
    rect(b.left,b.right,b.north,b.south,.034,c);
    for(let x=b.left;x<b.right;x+=4)rect(x,x+.05,b.north,b.south,.04,'a7a5a1');
    for(let z=b.north;z<b.south;z+=4)rect(b.left,b.right,z,z+.05,.04,'a7a5a1');
  };
  const pathRail=(name,pts,color='d5d9d3',base=0)=>{
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i],length=Math.hypot(b[0]-a[0],b[2]-a[2]),count=Math.max(1,Math.ceil(length/6));
      mesh.tube(a,b,.055,.055,color,7);
      for(let j=0;j<count;j++){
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
  const sign=(text,x,z,y=0)=>{
    const w=label(text,x,y+2.4,z);label(text,x,y+2.4,z,-1,.15,'647c79',false);
    for(const side of [-.35,.35])mesh.tube([x+w*side,y,z],[x+w*side,y+1.8,z],.06,.06,'606d73',5);
  };
  for(const b of urbanBounds){
    const xs=[b.left,b.right],zs=[b.north,b.south];
    for(const w of urbanWater){
      for(const x of [w.left,w.right])if(x>b.left&&x<b.right)xs.push(x);
      for(const z of [w.north,w.south])if(z>b.north&&z<b.south)zs.push(z);
    }
    xs.sort((a,b)=>a-b);zs.sort((a,b)=>a-b);
    for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
      const l=xs[i-1],r=xs[i],n=zs[j-1],s=zs[j];
      if(!urbanWater.some(w=>urbanInside(w,(l+r)/2,(n+s)/2)))rect(l,r,n,s,-.022,'acaea1');
    }
  }
  for(const w of urbanWater){
    rect(w.left,w.right,w.north,w.south,-1.45,'538eaa',1);
    for(const [a,b] of [[[w.left,w.north],[w.right,w.north]],[[w.left,w.south],[w.right,w.south]],[[w.left,w.north],[w.left,w.south]],[[w.right,w.north],[w.right,w.south]]])
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'929b9b',0,true);
  }
  for(const [i,b] of urbanBridges.entries()){
    if(i===0)continue;
    rect(b.left,b.right,b.north,b.south,.024,'c5b6a2');
    for(const z of [b.north+.25,b.south-.25])rail('Urban_Bridge_'+i+'_'+z,[b.left+.25,.65,z],[b.right-.25,.65,z],'e5d8b8');
  }
  for(const [x,a,b] of [[1158,367,442],[1178,367,442],[1348,1080,1177],[1374,1080,1177],[1348,1201,1327],[1374,1201,1327],[1348,1351,1477],[1374,1351,1477]])
    rail('Urban_Quay_'+x+'_'+a,[x,.66,a],[x,.66,b],'d5d6c9');
  // Elevated, physically rideable Schenkviaduct with two gaps in its center grind rail.
  const d=schenkDeck;
  for(let i=0;i<104;i++){
    const a=lerp(d.left,d.right,i/104),b=lerp(d.left,d.right,(i+1)/104),y=schenkHeight(a,d.north),v=schenkHeight(b,d.north);
    mesh.quad([a,y+.012,d.north],[b,v+.012,d.north],[b,v+.012,d.south],[a,y+.012,d.south],'858b98');
    for(const z of [d.north,d.south])mesh.quad([a,Math.max(0,y-.45),z],[b,Math.max(0,v-.45),z],[b,v,z],[a,y,z],'aab1b4',0,true);
  }
  for(const x of [1120,1148,1190,1218,1246])for(const z of [350,362])box(x,z,.85,.85,3.8,'b5aead');
  for(const z of [349,363])pathRail('Schenk_Parapet_'+z,Array.from({length:53},(_,i)=>{
    const x=lerp(d.left,d.right,i/52);return [x,schenkHeight(x,z)+.65,z];
  }),'e0d7b8');
  for(const [i,r] of schenkRails.entries()){
    rail('Schenk_Grind_'+i,[r.left,d.height+.36,356],[r.right,d.height+.36,356],'dfd9c8',d.height);
    for(const x of [r.left+.35,r.right-.35])rect(x-.18,x+.18,353,359,d.height+.04,'e5b68f');
  }
  sign('SCHENKVIADUCT',1120,350,d.height);lamp(1140,350,d.height);lamp(1235,362,d.height);
  // Townhouses, green canal plazas and a stylized high-rise on Rijswijkseplein.
  const home=(x,z,i,w=13,d=12)=>{
    const h=7.6+i%4*1.65,c=['b58172','c6a592','b09c97','c3b39b','a4a8aa'][i%5];
    box(x,z,w,d,h,c);
    const a=[x-w/2,h,z-d/2],b=[x+w/2,h,z-d/2],f=[x+w/2,h,z+d/2],g=[x-w/2,h,z+d/2],p=[x,h+2.4,z-d/2],q=[x,h+2.4,z+d/2];
    mesh.tri(a,p,b,'89727b');mesh.tri(g,f,q,'89727b');mesh.quad(a,g,q,p,'89727b');mesh.quad(b,p,q,f,'89727b');
    for(const side of [-1,1])for(let y=2.3;y<h-.8;y+=2.65)for(let u=-w/2+1.9;u<w/2-.9;u+=3.4){
      trim(x+u,y,z+side*(d/2+.1),1.9,1.66,.14,stone);trim(x+u,y,z+side*(d/2+.21),1.56,1.34,.08,'7790a3');
    }
    trim(x,1.08,z+d/2+.13,1.45,2.16,.19,'6b707a');
  };
  const rows=[[1089,327,6,17,0],[1089,378,4,17,0],[1187,326,5,21,1],[1089,435,4,17,0],[1228,1090,7,18,0],
    [1233,1171,6,18,0],[1250,1232,6,18,0],[1250,1295,6,18,0],[1240,1407,7,19,0],[1400,1094,13,20,0],
    [1430,1146,11,20,0],[1410,1467,13,20,0],[1645,1215,8,19,1]];
  for(const [row,[x,z,count,gap,axis]] of rows.entries())for(let i=0;i<count;i++){
    const px=x+(axis?0:i*gap),pz=z+(axis?i*gap:0);
    if(!urbanLandAt(px,pz)||urbanRoadAt(px,pz,14)||rijswijkRoadAt(px,pz,16)||urbanWater.some(b=>urbanInside({left:b.left-9,right:b.right+9,north:b.north-9,south:b.south+9},px,pz))||
      [urbanWetering,schenkDeck,cromvlietPark,leeghwaterPlaza].some(b=>urbanInside({left:b.left-8,right:b.right+8,north:b.north-8,south:b.south+8},px,pz))||
      Object.values(urbanSpots).some(({spawn})=>Math.hypot(px-spawn.x,pz-spawn.z)<13))continue;
    home(px,pz,row+i);
  }
  tile(urbanWetering,'b8bca9');sign('WETERINGPLEIN',1101,391);
  rail('Weteringplein_Long_Rail',[1098,.65,414],[1140,.65,414],'e4d7b7');
  tile(rijswijkPlaza);sign('RIJSWIJKSEPLEIN',1155,502);
  box(1195,505,18,21,35,'a9b5b7');trim(1195,35.35,505,19,.7,22,'6b8291');
  for(let y=3;y<34;y+=2.8)for(const x of [1189,1195,1201]){
    trim(x,y,515.6,4.7,2.0,.22,'7398aa');trim(x,y,494.4,4.7,2.0,.22,'7398aa');
  }
  rail('Rijswijkseplein_Rail',[1165,.65,535],[1165,.65,565],'e3d3b8');
  box(1155,551,10,1.5,.42,'9b9ba8');rail('Rijswijkseplein_Ledge',[1150,.55,551],[1160,.55,551]);
  tile(schippersArea,'c4b5a9');sign('SCHIPPERSKWARTIER',1163,645);
  rail('Schipperskwartier_Rail',[1158,.65,663],[1158,.65,695],'dfd2b7');
  for(const x of [1173,1197])for(const z of [657,675,698])if(!urbanRoadAt(x,z,10))home(x,z,x+z,10,10);
  // Kortenbos street combo park, with an unobstructed central trick lane.
  tile(kortenbosPark,'c3b9b0');sign('KORTENBOS',739,484);sign('WESTEINDE',652,517);
  rail('Kortenbos_Central',[755,.67,492],[755,.67,516],'f5d6a8');rail('Kortenbos_Cross_Rail',[770,.62,487],[805,.62,487]);
  box(796,505,16,1.45,.42,'9b9ba8');rail('Kortenbos_Ledge',[788,.55,505],[804,.55,505]);
  for(const [x,z] of [[739,495],[808,483],[808,521]])lamp(x,z);
  // Cromvlietpark: large skatepark, banked pumptrack and two additional street plazas.
  rect(cromvlietPark.left,cromvlietPark.right,cromvlietPark.north,cromvlietPark.south,.004,'83a183');
  tile(cromvlietSkate);sign('CROMVLIET SKATEPARK',1423,1204);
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
  transition(cromvlietHalfpipe,true,'Cromvliet_Miniramp');transition(cromvlietQuarter,false,'Cromvliet_Quarter');
  rail('Cromvliet_Central',[1450,.67,1222],[1450,.67,1260],'f5d6a8');
  rail('Cromvliet_Street',[1465,.63,1212],[1491,.63,1212]);
  box(1470,1249,20,1.45,.42,'9b9ba8');rail('Cromvliet_Ledge',[1460,.55,1249],[1480,.55,1249]);
  for(const [x,z] of [[1412,1202],[1498,1202],[1412,1280],[1498,1280]])lamp(x,z);
  const segments=288,lanes=12;
  for(let i=0;i<segments;i++)for(let j=0;j<lanes;j++){
    const a=i*tau/segments,b=(i+1)*tau/segments,u=lerp(-cromvlietPump.width,cromvlietPump.width,j/lanes),v=lerp(-cromvlietPump.width,cromvlietPump.width,(j+1)/lanes);
    const pt=(angle,o)=>{const [x,z]=cromvlietPoint(angle,o);return [x,cromvlietPumpHeight(x,z)+.012,z];};
    mesh.quad(pt(a,u),pt(b,u),pt(b,v),pt(a,v),j===0||j===lanes-1?'c4b498':j===1||j===lanes-2?'85cba6':'727f91');
  }
  for(let i=0;i<96;i++){
    const pt=angle=>{const [x,z]=cromvlietPoint(angle,.025);return [x,cromvlietPumpHeight(x,z)+.03,z];};
    mesh.tube(pt(i*tau/96),pt((i+1)*tau/96),.035,.035,'f3dfae',5);
  }
  for(let i=0;i<8;i++){
    const pt=(a,o)=>{const [x,z]=cromvlietPoint(a,o);return [x,cromvlietPumpHeight(x,z)+.038,z];};
    mesh.quad(pt(-.006,lerp(-.10,.10,i/8)),pt(.006,lerp(-.10,.10,i/8)),pt(.006,lerp(-.10,.10,(i+1)/8)),pt(-.006,lerp(-.10,.10,(i+1)/8)),i%2?'f2e6c6':'526373');
  }
  sign('CROMVLIET PUMPTRACK',1580,1278);
  tile(leeghwaterPlaza);sign('LEEGHWATERPLEIN',1264,1103);
  rail('Leeghwaterplein_Rail',[1285,.66,1121],[1285,.66,1150],'f0d3a8');
  tile(lipaPlaza);sign('LIPATERREIN',1434,1355);
  rail('Lipa_Central',[1455,.66,1370],[1455,.66,1402],'f0d3a8');
  box(1470,1385,13,1.45,.42,'9b9ba8');rail('Lipa_Ledge',[1463.5,.55,1385],[1476.5,.55,1385]);
  sign('MOLENWIJK',1595,1090);
  for(const [i,[x,z]] of [[1410,1183],[1502,1188],[1530,1205],[1600,1205],[1640,1240],[1410,1295],[1475,1312],[1535,1335],[1585,1330],[1645,1388],[1520,1410],[1400,1407],[1343,1250],[1380,1250],[1240,1115],[1325,1105],[1100,389],[1140,420],[1193,435]].entries()){
    if(urbanRoadAt(x,z,9)||cromvlietPumpAt(x,z)||urbanWaterAt(x,z))continue;
    tree(x,z,i,1.05);lamp(x+3,z);bench(x+4,z);
  }
  for(const r of urbanRamps)for(let i=0;i<16;i++){
    const a=r.z-r.d/2+i*r.d/16,b=a+r.d/16,l=r.x-r.w/2,rr=r.x+r.w/2;
    mesh.quad([l,r.height(a)+.008,a],[l,r.height(b)+.008,b],[rr,r.height(b)+.008,b],[rr,r.height(a)+.008,a],'a4b9bf');
    for(const x of [l,rr])mesh.quad([x,0,a],[x,0,b],[x,r.height(b),b],[x,r.height(a),a],'81939e',0,true);
    if(i===0)mesh.quad([l,0,a],[rr,0,a],[rr,r.h,a],[l,r.h,a],'81939e',0,true);
  }
  const road=(path,width,marked)=>{
    const parts=path.map(([x,z],i)=>{
      const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);
      return {x,z,sx:-(d-b)/len,sz:(c-a)/len};
    });
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length;
      const pos=(t,side,offset)=>{const x=lerp(a.x+a.sx*side,b.x+b.sx*side,t),z=lerp(a.z+a.sz*side,b.z+b.sz*side,t);return [x,Math.max(0,urbanRoadHeight(x,z))+offset,z];};
      const count=Math.ceil(length/4);
      for(let j=0;j<count;j++){
        const t=j/count,u=(j+1)/count,band=(l,r,h,c)=>mesh.quad(pos(t,l,h),pos(u,l,h),pos(u,r,h),pos(t,r,h),c);
        band(-width,width,.052,'bdb7ad');band(-width+.65,width-.65,.066,'7e8494');
        if(marked)for(const side of [-1,1])band(side*3.1-.12,side*3.1+.12,.105,paint);
      }
      if(marked)for(let distance=3;distance<length-2;distance+=8.2){
        const x=a.x+nx*distance,z=a.z+nz*distance;
        const p=(u,v)=>{const xx=x+nx*u-nz*v,zz=z+nx*v+nz*u;return [xx,Math.max(0,urbanRoadHeight(xx,zz))+.111,zz];};
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  for(const [i,path] of urbanRoadPaths.entries())road(path,i<=4?6.9:4.7,i<=4);
}
