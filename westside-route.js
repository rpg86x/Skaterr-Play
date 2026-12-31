'use strict';

// Compressed corridors between the existing coast and Escamp, with a large southern hill.
const westsideBounds=[
  {left:265,right:450,north:575,south:895},
  {left:265,right:300,north:895,south:1075},
  {left:65,right:300,north:1075,south:1780},
  {left:300,right:850,north:1480,south:1780}
];
const westsideHillBounds=westsideBounds[3];
const westsideCanal={left:265,right:450,north:778,south:794};
const westsideLake={left:165,right:260,north:1320,south:1450};
const westsideWater=[westsideCanal,westsideLake];
const westsideBridges=[
  {left:265,right:289,north:778,south:794},
  {left:405,right:425,north:778,south:794},
  {left:165,right:260,north:1375,south:1389}
];
const westsideForests=[{left:65,right:207,north:1085,south:1250},{left:65,right:300,north:1280,south:1480},{left:65,right:300,north:1500,south:1700}];
const westsideStart={x:460,z:950,heading:Math.atan2(-40,-20)};
const uithofAnchors=[
  [775,1635],[735,1600],[695,1600],[655,1620],[615,1660],[575,1680],
  [535,1670],[495,1635],[455,1600],[415,1600],[380,1605],[350,1630]
];
const uithofStart={x:uithofAnchors[0][0],z:uithofAnchors[0][1],heading:Math.atan2(-40,35),speed:4.5};
const westsideOutbound=[
  [330,1015],[285,1015],[285,975],[285,935],[285,895],[315,865],[350,845],
  [385,825],[415,795],[415,755],[390,715],[355,685],[315,675],[285,710],
  [285,750],[270,790],[245,825],[245,865],[245,905],[245,945],[245,985],
  [245,1025],[245,1065],[245,1105],[245,1145],[245,1185],[245,1225],
  [215,1255],[175,1255],[145,1285],[145,1325],[145,1365],[145,1405],
  [145,1445],[175,1485],[215,1510],[255,1510],[295,1510],[335,1510],
  [375,1510],[415,1510],[455,1510],[495,1510],[535,1510],[575,1510],
  [615,1510],[655,1510],[695,1510],[735,1510],[775,1530],[775,1565],
  [775,1600],...uithofAnchors,[310,1640],[270,1645],[230,1645],[190,1620],
  [150,1590],[115,1560],[95,1520],[95,1480],[95,1440],[95,1400],[95,1360],
  [95,1320],[95,1280],[95,1240],[95,1200],[115,1160],[135,1120],[155,1080],[159,1040]
];
const westsideReturn=[
  [57,817],[80,810],[110,808],[141,815],[185,815],[225,815],[265,815],
  [300,835],[330,875],[365,895],[390,905],[420,905],[442,912],[445,930],[460,950],[500,950],
  [540,950],[580,950],[610,950],[640,925]
];
const westsideParkSection=[[460,950],[420,970],[380,985],[345,985],[330,1015]];
const westsideCoastSection=[[159,1000],[143,986],[117,1002],[88,1002],[65,991],[53,973],
  [53,945],[53,914],[53,883],[53,850]];
const westsideAnchors=[...westsideParkSection.slice(0,-1),...westsideOutbound,...westsideCoastSection,
  ...westsideReturn.slice(0,westsideReturn.findIndex(([x,z])=>x===westsideStart.x&&z===westsideStart.z)+1)];
const westsidePaths=[
  westsideOutbound,westsideReturn,
  [[145,1382],[165,1382],[260,1382],[280,1382],[280,1410],[300,1410],[335,1410],[365,1410],[395,1385],[415,1350]],
  [[245,1225],[220,1225],[200,1200],[199,1174],[195,1160],[180,1154],[145,1154],[115,1160]],
  [[335,1510],[335,1560],[350,1600],[350,1630]],
  westsideParkSection
];
function westsideDensify(anchors,spacing){
  const path=[anchors[0]];
  for(let i=1;i<anchors.length;i++){
    const [a,b]=anchors[i-1],[c,d]=anchors[i],steps=Math.ceil(Math.hypot(c-a,d-b)/spacing);
    for(let j=1;j<=steps;j++) path.push([lerp(a,c,j/steps),lerp(b,d,j/steps)]);
  }
  return path;
}
const westsidePath=westsideDensify(westsideAnchors,28);
const uithofPath=westsideDensify(uithofAnchors,24);
const westsideNames={
  '460,950':'Zuiderpark','415,795':'Leyenburg','390,715':'Houtwijk','245,1105':'Nieuw Waldeck',
  '245,1225':'Loosduinen','145,1405':'Madestein','775,1635':'De Uithof · Summit',
  '350,1630':'De Uithof · Finish','115,1160':'Landgoed Ockenburgh','88,1002':'Kijkduin'
};
function westsideCheckpoints(path,names,downhill=false){
  return path.slice(1).map(([x,z],i)=>{
    const [a,b]=path[i],last=i===path.length-2;
    return {x,z,heading:Math.atan2(x-a,b-z),radius:last?3.7:Math.min(5,Math.hypot(x-a,z-b)*.37),
      minY:downhill?westsideHillHeight(x,z)-1:-.35,...(names[[x,z]]?{name:names[[x,z]]}:{}),...(last?{finishLine:true}:{})};
  });
}
const westsideGates=westsideCheckpoints(westsidePath,westsideNames);
const uithofGates=westsideCheckpoints(uithofPath,westsideNames,true);

function westsideInside(b,x,z){return x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;}
function westsideLandAt(x,z){return westsideBounds.some(b=>westsideInside(b,x,z));}
function westsideWaterAt(x,z){return westsideWater.some(b=>westsideInside(b,x,z))&&!westsideBridges.some(b=>westsideInside(b,x,z));}
function westsideSmooth(t){t=clamp(t,0,1);return t*t*(3-2*t);}
function westsideHillHeight(x,z){
  if(!westsideInside(westsideHillBounds,x,z)) return 0;
  const slope=westsideSmooth((x-365)/410);
  const shoulder=westsideSmooth((z-1490)/110)*westsideSmooth((1780-z)/100);
  const eastEdge=westsideSmooth((850-x)/65);
  return 32*slope*shoulder*eastEdge;
}
function westsideHillAt(x,z){return westsideInside(westsideHillBounds,x,z)&&x>=365;}
const westsideKicker={x:223,z:1200,w:5.8,d:8,h:1.16,dir:-1};
const westsideWaldeckKicker={x:278,z:1124,w:5,d:7,h:.95,dir:-1};
const westsideRamps=[westsideKicker,westsideWaldeckKicker];
for(const r of westsideRamps) r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;
const westsideSpots={
  leyenburg:{name:'Leyenburg',spawn:{x:415,z:806,heading:0}},
  houtwijk:{name:'Houtwijk',spawn:{x:390,z:715,heading:Math.atan2(-35,30)}},
  nieuwWaldeck:{name:'Nieuw Waldeck',spawn:{x:245,z:1105,heading:Math.PI}},
  loosduinen:{name:'Loosduinen',spawn:{x:245,z:1192,heading:Math.PI}},
  madestein:{name:'Madestein',spawn:{x:145,z:1382,heading:Math.PI/2}},
  ockenburgh:{name:'Landgoed Ockenburgh',spawn:{x:115,z:1160,heading:Math.atan2(57,-14)}},
  uithof:{name:'De Uithof',spawn:{x:655,z:1510,heading:-Math.PI/2}},
  uithofDownhill:{name:'De Uithof · Downhill',spawn:uithofStart},
  uithofFinish:{name:'De Uithof · Finish',spawn:{x:350,z:1630,heading:Math.PI/2}}
};
function westsidePlace(x,z){
  if(!westsideLandAt(x,z)) return null;
  if(westsideInside(westsideHillBounds,x,z)){
    if(x>=740&&z>=1585&&z<=1685) return 'De Uithof · Downhill';
    if(x>=320&&x<=380&&z>=1605&&z<=1660) return 'De Uithof · Finish';
    return 'De Uithof';
  }
  if(z<895) return z<770?'Houtwijk':'Leyenburg';
  if(z<1075) return 'Leyenburg';
  if(x>=195&&z<1150) return 'Nieuw Waldeck';
  if(x>=195&&z<1280) return 'Loosduinen';
  if(z<1280) return 'Landgoed Ockenburgh';
  if(z<1480) return 'Madestein';
  return 'De Uithof';
}
function westsideRoadAt(x,z,radius=8){return westsidePaths.some(path=>industrialPathNear(path,x,z,radius))||wlRoadAt(x,z,radius);}
function westsideSurface(x,z){
  if(westsideWaterAt(x,z)) return -8;
  for(const r of westsideRamps) if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2) return r.height(z);
  return westsideHillHeight(x,z);
}
function westsideRoadHeight(x,z){
  if(coastSouthLandAt(x,z)) return coastSouthSurface(x,z);
  if(southsideLandAt(x,z)) return southsideSurface(x,z);
  if(marketLandAt(x,z)) return marketSurface(x,z);
  return westsideSurface(x,z);
}

function addWestsideDistrict(mesh,solids,rails,lamps){
  const paint='cba7ee',stone='d0c4ae';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const box=(x,z,w,d,h,c,base=0)=>{trim(x,base+h/2,z,w,h,d,c);solids.push({x,z,w,d,base,top:base+h});};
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
      mesh.tube([x,Math.max(0,Math.min(y,westsideSurface(x,z))),z],[x,y,z],.05,.043,'777a84',6);
    }
    rails.push(makeRail([a,b],name));
  };
  const tree=(x,z,i,scale=1)=>{
    const y=westsideHillHeight(x,z),h=(3.8+i%4*.62)*scale;
    mesh.tube([x,y,z],[x+.1,y+h,z],.18*scale,.09*scale,'806b59',6);
    mesh.ellipsoid(x,y+h+.35*scale,z,1.9*scale,2.1*scale,1.8*scale,i%2?'719983':'8eac7a',9,5);
    mesh.ellipsoid(x+.7*scale,y+h+.6*scale,z+.3*scale,1.1*scale,1.2*scale,1.1*scale,'9bb48c',7,4);
    solids.push({x,z,w:.4*scale,d:.4*scale,base:y,top:y+h});
  };
  const lamp=(x,z)=>{
    const y=westsideHillHeight(x,z);
    mesh.tube([x,y,z],[x,y+3.8,z],.08,.055,'646977',6);
    trim(x,y+3.78,z,.45,.25,.36,'ffe1a4');trim(x,y+3.96,z,.54,.11,.44,'646977');lamps.push([x,y+3.66,z]);
  };
  const bench=(x,z)=>{
    const y=westsideHillHeight(x,z);
    box(x,z,2.4,.62,.44,'917568',y);trim(x,y+.78,z-.22,2.4,.42,.18,'ba9677');
  };
  const label=(text,x,y,z,facing=1,cell=.15,back='776b8d',drawBoard=true)=>{
    const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','001','101','111'],Q:['111','101','101','111','001']};
    const w=(text.length*4-1)*cell;if(drawBoard) trim(x,y,z,w+.6,cell*7.7,.18,back);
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
    const y=westsideHillHeight(x,z)+2.45,w=label(text,x,y,z,facing);
    label(text,x,y,z,-facing,.15,'776b8d',false);
    for(const side of [-.35,.35]) mesh.tube([x+w*side,y-2.45,z],[x+w*side,y-.53,z],.065,.065,'606d73',5);
  };
  const roof=(x,z,w,d,h,rise,c='796575')=>{
    const a=[x-w/2-.2,h,z-d/2-.2],b=[x+w/2+.2,h,z-d/2-.2],f=[x+w/2+.2,h,z+d/2+.2],g=[x-w/2-.2,h,z+d/2+.2];
    const p=[x-w*.32,h+rise,z],q=[x+w*.32,h+rise,z];
    mesh.quad(a,p,q,b,c);mesh.tri(b,q,f,'8a7580');mesh.quad(f,q,p,g,c);mesh.tri(g,p,a,'8a7580');
  };
  const home=(x,z,i,w=15,d=13,levels=3)=>{
    const h=levels*2.7+.3,c=['b78370','c7a48a','a98076','bca68d','b19d96'][i%5];
    box(x,z,w,d,h,c);
    if(levels<=3) roof(x,z,w,d,h,2.4);else trim(x,h+.16,z,w+.6,.32,d+.6,'87929a');
    for(const side of [-1,1]){
      for(let y=2.15;y<h-.8;y+=2.7) for(let u=-w/2+2;u<w/2-1;u+=3.8){
        trim(x+u,y,z+side*(d/2+.08),2.1,1.7,.15,stone);
        trim(x+u,y,z+side*(d/2+.18),1.79,1.41,.10,'68859a');
        trim(x+u,y,z+side*(d/2+.26),.07,1.43,.09,stone);
      }
      for(let y=2.15;y<h-.8;y+=2.7) for(let v=-d/2+2;v<d/2-1;v+=3.8)
        trim(x+side*(w/2+.09),y,z+v,.13,1.45,1.8,'72909e');
      trim(x,1.1,z+side*(d/2+.15),1.35,2.2,.19,'6c6d74');
      trim(x,h-.16,z+side*(d/2+.09),w,.22,.23,stone);
    }
  };
  // Flat residential blocks and real water cutouts. The Uithof terrain is built separately.
  for(const b of westsideBounds.slice(0,-1)){
    const xs=[b.left,b.right],zs=[b.north,b.south];
    for(const w of [...westsideWater,...westsideForests]){
      for(const x of [w.left,w.right]) if(x>b.left&&x<b.right) xs.push(x);
      for(const z of [w.north,w.south]) if(z>b.north&&z<b.south) zs.push(z);
    }
    const xx=[...new Set(xs)].sort((a,b)=>a-b),zz=[...new Set(zs)].sort((a,b)=>a-b);
    for(let i=1;i<xx.length;i++) for(let j=1;j<zz.length;j++){
      const l=xx[i-1],r=xx[i],n=zz[j-1],s=zz[j],x=(l+r)/2,z=(n+s)/2;
      if(!westsideWater.some(w=>westsideInside(w,x,z))) rect(l,r,n,s,-.024,westsideForests.some(b=>westsideInside(b,x,z))?'83a183':'a8aa98');
    }
  }
  for(const water of westsideWater){
    rect(water.left,water.right,water.north,water.south,-1.38,'52899c',1);
    for(const [a,b] of [[[water.left,water.north],[water.right,water.north]],[[water.left,water.south],[water.right,water.south]],
      [[water.left,water.north],[water.left,water.south]],[[water.right,water.north],[water.right,water.south]]])
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'9c9b99',0,true);
  }
  for(const [i,b] of westsideBridges.entries()){
    rect(b.left,b.right,b.north,b.south,.024,'cabaa8');
    if(i===2) for(const z of [b.north+.35,b.south-.35])
      rail('Madestein_Bridge_'+z,[b.left+.25,.65,z],[b.right-.25,.65,z],'e5d8b8');
    else for(const x of [b.left+.35,b.right-.35]) rail('Leyenburg_Bridge_'+i+'_'+x,[x,.66,b.north+.25],[x,.66,b.south-.25]);
  }
  for(let x=306;x<850;x+=6) for(let z=1480;z<1780;z+=6){
    const a=x-6,b=Math.min(850,x),c=z,d=Math.min(1780,z+6);
    const p=(x,z)=>[x,westsideHillHeight(x,z)-.024,z];
    mesh.quad(p(a,c),p(a,d),p(b,d),p(b,c),((Math.floor(x/24)+Math.floor(z/24))%3===0)?'85a485':'88a582');
  }
  // Last hill strip joins the outer boundary without a seam.
  for(let z=1480;z<1780;z+=6){
    const d=Math.min(1780,z+6),p=(x,z)=>[x,westsideHillHeight(x,z)-.024,z];
    mesh.quad(p(846,z),p(846,d),p(850,d),p(850,z),'88a582');
  }
  // Leyenburg's apartment blocks, tram lanes and the shopping streets of Houtwijk.
  const rows=[
    [300,605,8,18,0,3],[300,630,7,18,0,3],[420,648,5,20,1,3],
    [315,733,5,19,0,4],[340,760,4,19,0,4],[312,805,6,19,0,4],
    [420,858,2,18,0,4],[279,911,5,18,1,3],[278,1079,6,19,1,3],
    [275,1170,5,19,1,3],[210,1278,5,17,0,3]
  ];
  for(const [row,[x,z,count,gap,axis,levels]] of rows.entries()) for(let i=0;i<count;i++){
    const px=x+(axis?0:i*gap),pz=z+(axis?i*gap:0);
    if(!westsideLandAt(px,pz)||westsideRoadAt(px,pz,16)||loosduinenReservedAt(px,pz)||loosduinenRoadAt(px,pz,16)||westsideWater.some(b=>westsideInside(b,px,pz))||
      westsideRamps.some(r=>Math.abs(px-r.x)<(r.w+15)/2+4&&Math.abs(pz-r.z)<r.d/2+16)||
      px>=310&&px<=398&&pz>=795&&pz<=837||px>=242&&pz>=1082&&pz<=1151||
      px>=195&&pz>=1150&&pz<=1254||
      px<273&&pz<1075||px>441&&pz<895) continue;
    home(px,pz,row+i,15,13,levels);
  }
  sign('LEYENBURG',429,807,1);sign('HOUTWIJK',382,699,1);sign('ESCAMPLAAN',359,845,1);
  tile(320,388,804,827,'c6b7b2');
  for(const z of [809,810.5]) rail('Leyenburg_Tram_'+z,[325,.25,z],[384,.25,z],'c7d2d7');
  for(let x=325;x<384;x+=4) trim(x,.065,809.75,.24,.13,2.1,'9d9287');
  rail('Leyenburg_Plaza_Rail',[329,.64,822],[380,.64,822]);
  for(const [x,z] of [[325,830],[375,800],[430,838],[303,741]]) if(!westsideRoadAt(x,z,8)){lamp(x,z);bench(x+3,z);}
  // Nieuw Waldeck and a compact historic Loosduinen market plaza.
  tile(252,294,1091,1140,'bfbab1');sign('NIEUW WALDECK',265,1097,1);
  rail('Nieuw_Waldeck_Rail',[261,.62,1109],[261,.62,1139]);
  tile(205,294,1160,1243,'c6b4ac');sign('LOOSDUINEN',231,1170,1);sign('HOOFDPLEIN',231,1237,1);
  for(const [i,z] of [1167,1186,1205,1224].entries()){
    const x=286;
    box(x,z,12,16,6.6,['b9937e','c5ae91','ab8f83','b8998b'][i]);
    roof(x,z,12,16,6.6,2.4);trim(x-6.15,1.85,z,.18,3.2,13,'7495a1');
    trim(x-6.56,3.25,z,.85,.31,13.3,['a77f99','8ca88b','d0ad76','9a92a8'][i]);
    label(['CAFE','BAKKER','WINKELS','MARKT'][i],x,5,z-8.16,-1,.16,'726c85');
  }
  rail('Loosduinse_Hoofdplein_Rail',[229,.67,1179],[229,.67,1204],'e4d7b9');
  box(265,1230,20,1.4,.43,'a2a3ae');rail('Loosduinen_Ledge',[255,.55,1230],[275,.55,1230]);
  for(const [x,z] of [[212,1171],[214,1230],[272,1161],[272,1240]]) lamp(x,z);
  // Ockenburgh: an original manor, formal garden and winding wooded path.
  tile(142,195,1141,1193,'c1baad');
  box(172,1174,27,19,8.5,'ded0b8');roof(172,1174,27,19,8.5,3.65,'967d81');
  trim(172,5.9,1164.3,25,.35,.30,'b5a38f');
  for(const x of [162,167,177,182]) for(const y of [2.4,5.7]){
    trim(x,y,1164.33,2.4,2.4,.18,'b5a48e');trim(x,y,1164.19,1.95,2.05,.15,'6e8b99');
  }
  trim(172,1.7,1164.19,2.7,3.4,.14,'68787e');
  for(const x of [164,180]) box(x,1161,.55,.55,3.2,'c7b9a2');
  trim(172,3.32,1161,19,.4,4.2,'c7b9a2');label('OCKENBURGH',172,6.8,1164.13,-1,.20,'8d887e');
  rect(147,154,1146,1157,.025,'91a681');rect(188,195,1146,1157,.025,'91a681');
  for(const x of [149,152,190,193]) for(const z of [1148,1152,1156]) mesh.ellipsoid(x,.28,z,.75,.30,.75,'caa0ae',7,4);
  sign('LANDGOED OCKENBURGH',101,1150,1);
  // Madestein water, reed beds, a small leisure pavilion and quay grinds.
  tile(148,165,1320,1450,'b7b9a4');tile(260,281,1320,1450,'b7b9a4');
  rail('Madestein_Lakeside_North',[161,.64,1327],[161,.64,1373],'e1d6b7');
  rail('Madestein_Lakeside_South',[161,.64,1391],[161,.64,1445],'e1d6b7');
  rail('Madestein_East_Quay',[266,.62,1393],[266,.62,1445]);
  box(282,1341,14,12,3.6,'b7a792');trim(282,3.78,1341,14.7,.32,12.6,'718f8b');
  trim(274.9,1.8,1341,.15,2.1,10,'799ba5');label('MADESTEIN',282,2.88,1334.83,-1,.15,'658b83');
  for(const z of [1350,1406,1440]){lamp(154,z);bench(157,z);}
  sign('MADESTEIN',151,1368,1);
  for(let i=0;i<17;i++){
    const z=1324+i*7.1;if(z>=1372&&z<=1390) continue;
    for(const x of [166.5,258.5]) mesh.ellipsoid(x,-.95,z,1.6,.5,1.8,'8f9b72',6,4);
  }
  // Chosen tree placement and bushes avoid the entire road network and accessible water edges.
  let index=0;
  for(const b of westsideForests) for(let z=b.north+8;z<b.south-6;z+=14) for(let x=b.left+8;x<b.right-6;x+=14){
    const px=x+2.6*Math.sin(x*.31+z),pz=z+2.6*Math.cos(x+z*.27);
    if(westsideRoadAt(px,pz,10)||loosduinenReservedAt(px,pz)||loosduinenRoadAt(px,pz,10)||westsideWater.some(w=>westsideInside(w,px,pz))||
      px>=140&&px<=200&&pz>=1138&&pz<=1197) continue;
    if((index++%4)!==0) tree(px,pz,index,.85+index%3*.15);
    else mesh.ellipsoid(px,.4,pz,.9,.42,1.1,'a2b17c',7,4);
  }
  // De Uithof sports hall and the original high-altitude downhill course.
  box(648,1489,58,14,11,'a8b2bc');trim(648,11.23,1489,60,.46,15,'6e8193');
  for(let x=622;x<=674;x+=6.5) trim(x,5.7,1496.13,5.9,8.0,.22,'739aa9');
  label('DE UITHOF',648,8.7,1496.30,1,.28,'617b91');
  sign('DE UITHOF',655,1501,1);
  // The gates are perpendicular to the actual travel direction, with clear shoulders.
  const arch=(x,z,heading,text)=>{
    const sideX=Math.cos(heading),sideZ=Math.sin(heading),forwardX=Math.sin(heading),forwardZ=-Math.cos(heading);
    const y=westsideHillHeight(x,z)+4.35;
    for(const side of [-8,8]){
      const px=x+sideX*side,pz=z+sideZ*side,base=westsideHillHeight(px,pz);
      box(px,pz,.34,.34,y-base,'766c88',base);
    }
    const pt=(side,height,face)=>[x+sideX*side+forwardX*face,y+height,z+sideZ*side+forwardZ*face];
    mesh.tube(pt(-8,0,0),pt(8,0,0),.18,.18,'ba9cd6',8);
    for(const face of [-.21,.21]){
      mesh.quad(pt(-7.8,-.52,face),pt(7.8,-.52,face),pt(7.8,.52,face),pt(-7.8,.52,face),'74668d',0,true);
      const cell=.135,w=(text.length*4-1)*cell,glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','001','101','111']};
      const at=(u,v)=>pt(u*Math.sign(-face),v,face*1.05);
      for(let i=0;i<text.length;i++){
        const glyph=glyphs[text[i]];if(!glyph) continue;
        for(let j=0;j<5;j++) for(let k=0;k<3;k++) if(glyph[j][k]==='1'){
          const u=-w/2+(4*i+k)*cell,v=2.5*cell-j*cell;
          mesh.quad(at(u,v),at(u,v-cell*.88),at(u+cell*.88,v-cell*.88),at(u+cell*.88,v),'f6e8cd',0,true);
        }
      }
    }
  };
  arch(uithofStart.x,uithofStart.z,uithofStart.heading,'UITHOF DOWNHILL');
  arch(350,1630,uithofGates.at(-1).heading,'FINISH');
  sign('FINISH',340,1643,1);
  for(const [x,z,name] of [[748,1590,'BRAKE'],[630,1640,'CARVE'],[505,1660,'BRAKE'],[405,1613,'FINISH AHEAD']]){
    if(!westsideRoadAt(x,z,7.5)) sign(name,x,z,1);
  }
  for(let x=380;x<=825;x+=21) for(let z=1515;z<=1755;z+=24){
    if(westsideRoadAt(x,z,13)||loosduinenRoadAt(x,z,11)||Math.abs(x-775)<20&&Math.abs(z-1635)<20) continue;
    if((x+z)%4===0) tree(x,z,index++,1.2);
  }
  // Descending rails at the edges of the downhill run, with grass run-off between the rail sections.
  for(const [i,[a,b]] of [[uithofAnchors[3],uithofAnchors[4]],[uithofAnchors[6],uithofAnchors[7]],[uithofAnchors[8],uithofAnchors[9]]].entries()){
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),nx=-dz/length,nz=dx/length;
    const points=[];
    for(let j=0;j<=12;j++){
      const t=lerp(.12,.88,j/12),x=lerp(a[0],b[0],t)+nx*6.4,z=lerp(a[1],b[1],t)+nz*6.4;
      points.push([x,westsideHillHeight(x,z)+.65,z]);
    }
    for(let j=1;j<points.length;j++) mesh.tube(points[j-1],points[j],.065,.065,'ded8d9',7);
    for(const [j,[x,y,z]] of points.entries()) if(j%3===0) mesh.tube([x,westsideHillHeight(x,z),z],[x,y,z],.045,.045,'767b87',6);
    rails.push(makeRail(points,'Uithof_Descent_Rail_'+i));
  }
  for(const r of westsideRamps){
    const l=r.x-r.w/2,rr=r.x+r.w/2;
    for(let i=0;i<16;i++){
      const a=r.z-r.d/2+i*r.d/16,b=a+r.d/16;
      mesh.quad([l,r.height(a),a],[l,r.height(b),b],[rr,r.height(b),b],[rr,r.height(a),a],'a4b9bf');
      for(const x of [l,rr]) mesh.quad([x,0,a],[x,0,b],[x,r.height(b),b],[x,r.height(a),a],'81939e',0,true);
    }
    mesh.quad([l,0,r.z-r.d/2],[rr,0,r.z-r.d/2],[rr,r.h,r.z-r.d/2],[l,r.h,r.z-r.d/2],'81939e',0,true);
  }
  // Road strips are sampled against the same physical height function, including the coast connection.
  const road=(path,width,marked)=>{
    const parts=path.map(([x,z],i)=>{
      const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);
      return {x,z,sx:-(d-b)/len,sz:(c-a)/len};
    });
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length;
      const point=(t,side,offset)=>{
        const x=lerp(a.x+a.sx*side,b.x+b.sx*side,t),z=lerp(a.z+a.sz*side,b.z+b.sz*side,t);
        return [x,Math.max(0,westsideRoadHeight(x,z))+offset,z];
      };
      const steps=Math.ceil(length/4);
      for(let j=0;j<steps;j++){
        const t=j/steps,u=(j+1)/steps;
        const band=(l,r,h,c)=>{
          const across=Math.ceil((r-l)/2.5);
          for(let k=0;k<across;k++){
            const left=lerp(l,r,k/across),right=lerp(l,r,(k+1)/across);
            mesh.quad(point(t,left,h),point(u,left,h),point(u,right,h),point(t,right,h),c);
          }
        };
        band(-width,width,.052,'bdb7ad');band(-width+.65,width-.65,.066,'7e8494');
        if(marked) for(const side of [-1,1]) band(side*3.1-.12,side*3.1+.12,.105,paint);
      }
      if(marked) for(let distance=3;distance<length-2;distance+=8.2){
        const x=a.x+nx*distance,z=a.z+nz*distance;
        const p=(u,v)=>{const xx=x+nx*u-nz*v,zz=z+nz*u+nx*v;return [xx,Math.max(0,westsideRoadHeight(xx,zz))+.111,zz];};
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  for(const [i,path] of westsidePaths.entries()) road(path,i<2||path===westsideParkSection?6.9:4.7,i<2||path===westsideParkSection);
}
