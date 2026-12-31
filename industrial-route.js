'use strict';

// Compressed Laakhavens, the campus and the industrial waterfront east of Hollands Spoor.
const industrialBounds=[{left:900,right:1210,north:815,south:1075},{left:1210,right:1680,north:310,south:1075}];
const industrialStart={x:1075,z:739,heading:Math.atan2(29,12)};
const industrialAnchors=[
  [1075,739],[1104,727],[1122,743],[1124,772],[1124,802],[1124,832],[1124,855],[1090,855],
  [1050,855],[1010,855],[980,855],[940,855],[915,880],[915,930],[945,956],
  [980,956],[1020,956],[1060,956],[1100,956],[1140,945],[1180,945],[1220,945],[1260,945],[1300,945],
  [1330,945],[1361,945],[1390,945],[1420,965],[1450,990],[1480,985],[1520,970],[1550,945],[1580,920],
  [1580,880],[1580,840],[1580,800],[1600,772],[1630,745],[1630,705],[1630,665],[1615,625],
  [1585,600],[1550,590],[1510,590],[1470,590],[1440,565],[1440,525],[1460,505],[1500,505],
  [1540,505],[1580,505],[1600,480],[1575,450],[1535,450],[1495,450],[1455,455],[1415,470],
  [1375,480],[1335,480],[1300,505],[1275,540],[1275,580],[1275,620],[1255,650],[1230,674],
  [1218,705],[1218,740],[1218,765],[1180,775],[1145,775],[1124,772],[1122,743],[1104,727],[1075,739]
];
const industrialStreetPath=industrialAnchors.slice(1,industrialAnchors.findIndex(([x,z],i)=>i>50&&x===1124&&z===772)+1);
const industrialCityLink=[[1300,505],[1300,470],[1300,435],[1300,400],[1300,365],[1314,330],[1314,300],[1320,280]];
const industrialCampusLink=[[1124,855],[1160,855],[1180,855],[1180,872],[1180,934],[1180,945]];
const industrialDockLink=[[1540,505],[1545,520],[1545,580],[1550,590]];
const industrialBridgeLink=[[1275,620],[1300,650],[1305,700],[1305,747],[1361,747],[1390,747],[1440,747],[1490,747],[1540,747],[1600,772]];
const industrialPath=[industrialAnchors[0]];
for(let i=1;i<industrialAnchors.length;i++){
  const [a,b]=industrialAnchors[i-1],[c,d]=industrialAnchors[i],count=Math.ceil(Math.hypot(c-a,d-b)/28);
  for(let j=1;j<=count;j++) industrialPath.push([lerp(a,c,j/count),lerp(b,d,j/count)]);
}
const industrialNames={'1090,855':'Haagse Hogeschool','1010,855':'MegaStores','1180,945':'Laakhavens',
  '1361,945':'Trekvliet','1580,840':'Binckhorst','1550,590':'Fokkerhaven','1300,505':'Centrum link',
  '1275,620':'Trekvliet bridge','1075,739':'Hollands Spoor'};
const industrialGates=industrialPath.slice(1).map(([x,z],i)=>{
  const [a,b]=industrialPath[i],last=i===industrialPath.length-2;
  return {x,z,heading:Math.atan2(x-a,b-z),radius:last?3.5:Math.min(4.5,Math.hypot(x-a,z-b)*.37),minY:-.35,
    ...(industrialNames[[x,z]]?{name:industrialNames[[x,z]]}:{}),...(last?{finishLine:true}:{})};
});
const industrialWater=[
  {left:1120,right:1320,north:872,south:934},
  {left:1350,right:1372,north:575,south:1010},
  {left:1460,right:1595,north:532,south:572},
  {left:1210,right:1350,north:600,south:620}
];
const industrialBridges=[
  {left:1173,right:1187,north:872,south:934},
  {left:1350,right:1372,north:938,south:952},
  {left:1350,right:1372,north:740,south:754},
  {left:1538,right:1552,north:532,south:572},
  {left:1268,right:1282,north:600,south:620}
];
const industrialDecks=[
  {key:'garage',name:'MegaStores · Rooftop',left:928,riseEnd:958,gapLeft:1006,gapRight:1011,fallStart:1078,right:1108,north:892,south:920,height:3.6},
  {key:'warehouse',name:'Binckhorst · Rooftop',left:1390,riseEnd:1418,gapLeft:1460,gapRight:1465,fallStart:1518,right:1548,north:795,south:817,height:3.2}
];
const industrialCampusKicker={x:1137,z:863,w:5.2,d:8,h:1.04,dir:-1};
const industrialYardKicker={x:1610,z:850,w:5.6,d:8,h:1.34,dir:-1};
const industrialRamps=[industrialCampusKicker,industrialYardKicker];
for(const r of industrialRamps) r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;
const industrialSpots={
  haagseHogeschool:{name:'Haagse Hogeschool',spawn:{x:1090,z:868,heading:0}},
  waldorpstraat:{name:'Waldorpstraat',spawn:{x:1062,z:855,heading:-Math.PI/2}},
  megastores:{name:'MegaStores',spawn:{x:1015,z:842,heading:Math.PI}},
  megastoresRoof:{name:'MegaStores · Rooftop',spawn:{x:974,z:906,heading:Math.PI/2}},
  laakhavens:{name:'Laakhavens',spawn:{x:1240,z:945,heading:Math.PI/2}},
  binckhorst:{name:'Binckhorst',spawn:{x:1580,z:840,heading:Math.PI/2}},
  binckhorstRoof:{name:'Binckhorst · Rooftop',spawn:{x:1430,z:806,heading:Math.PI/2}},
  fokkerhaven:{name:'Fokkerhaven',spawn:{x:1545,z:588,heading:.70}}
};

const industrialInside=(b,x,z)=>x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;
function industrialLandAt(x,z){return industrialBounds.some(b=>industrialInside(b,x,z));}
function industrialWaterAt(x,z){return industrialWater.some(b=>industrialInside(b,x,z))&&!industrialBridges.some(b=>industrialInside(b,x,z));}
function industrialDeckAt(x,z){return industrialDecks.find(b=>industrialInside(b,x,z));}
function industrialDeckHeight(deck,x,z){
  if(!industrialInside(deck,x,z)||x>deck.gapLeft&&x<deck.gapRight) return 0;
  return deck.height*Math.min(clamp((x-deck.left)/(deck.riseEnd-deck.left),0,1),clamp((deck.right-x)/(deck.right-deck.fallStart),0,1));
}
function industrialPlace(x,z){
  if(!industrialLandAt(x,z)) return null;
  const deck=industrialDeckAt(x,z);
  if(deck&&industrialDeckHeight(deck,x,z)>.8) return deck.name;
  if(x>=1075&&x<1210&&z>=815&&z<872) return 'Haagse Hogeschool';
  if(x>=1045&&x<1075&&z>=815&&z<872) return 'Waldorpstraat';
  if(x<1120&&z>=815&&z<935) return 'MegaStores';
  if(x>=1430&&z>=480&&z<=620) return 'Fokkerhaven';
  if(x>=1372) return 'Binckhorst';
  if(z>=815) return 'Laakhavens';
  return 'Waldorpstraat';
}
function industrialPathNear(path,x,z,radius){
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i],dx=c-a,dz=d-b;
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    if(Math.hypot(x-a-dx*t,z-b-dz*t)<=radius) return true;
  }
  return false;
}
function industrialRoadAt(x,z,radius=8){
  return [industrialStreetPath,industrialCityLink,industrialCampusLink,industrialDockLink,industrialBridgeLink]
    .some(path=>industrialPathNear(path,x,z,radius));
}
function industrialSurface(x,z){
  if(industrialWaterAt(x,z)) return -8;
  const deck=industrialDeckAt(x,z);
  if(deck) return industrialDeckHeight(deck,x,z);
  for(const r of industrialRamps) if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2) return r.height(z);
  return 0;
}

function addIndustrialDistrict(mesh,solids,rails,lamps){
  const paint='ead67e',steel='a4adb3',concrete='b7aca4';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const box=(x,z,w,d,h,c,base=0)=>{
    trim(x,base+h/2,z,w,h,d,c);solids.push({x,z,w,d,base,top:base+h});
  };
  const roof=(x,z,w,d,y,h,ridge,c='6d7484')=>{
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],f=[x+w/2,y,z+d/2],g=[x-w/2,y,z+d/2];
    const p=[x-ridge/2,y+h,z],q=[x+ridge/2,y+h,z];
    mesh.quad(a,p,q,b,c);mesh.tri(b,q,f,'7a7c87');mesh.quad(f,q,p,g,c);mesh.tri(g,p,a,'7a7c87');
  };
  const lamp=(x,z)=>{
    const y=industrialSurface(x,z);mesh.tube([x,y,z],[x,y+3.8,z],.08,.055,'646977',6);
    trim(x,y+3.78,z,.45,.25,.36,'ffe1a4');trim(x,y+3.96,z,.54,.11,.44,'646977');lamps.push([x,y+3.66,z]);
  };
  const tree=(x,z,i,scale=1)=>{
    const h=(3.0+i%3*.55)*scale;
    mesh.tube([x,0,z],[x+.12,h,z],.17*scale,.08*scale,'806b59',6);
    mesh.ellipsoid(x,h+.4*scale,z,1.65*scale,1.85*scale,1.6*scale,i%2?'719783':'91a780',8,5);
    solids.push({x,z,w:.35*scale,d:.35*scale,base:0,top:h});
  };
  const bench=(x,z)=>{box(x,z,2.4,.62,.44,'917568');trim(x,.78,z-.22,2.4,.42,.18,'ba9677');};
  const rail=(name,a,b,c='d5d4ce')=>{
    mesh.tube(a,b,.064,.064,c,7);
    const count=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/7));
    for(let i=0;i<=count;i++){
      const t=lerp(.025,.975,i/count),[x,y,z]=a.map((v,k)=>lerp(v,b[k],t));
      mesh.tube([x,Math.min(y,Math.max(0,industrialSurface(x,z))),z],[x,y,z],.047,.042,'646a78',6);
    }
    rails.push(makeRail([a,b],name));
  };
  const label=(text,x,y,z,facing=1,cell=.15,back='626779',ink='f6e8cd',axis='z')=>{
    const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','001','101','111'],Q:['111','101','101','111','001']};
    const w=(text.length*4-1)*cell;
    if(axis==='z') trim(x,y,z,w+.6,cell*7.7,.18,back);
    else trim(x,y,z,.18,cell*7.7,w+.6,back);
    const at=(u,v)=>axis==='z'?[x+u*facing,y+v,z+facing*.102]:[x+facing*.102,y+v,z-u*facing];
    for(let i=0;i<text.length;i++){
      const glyph=glyphs[text[i]];if(!glyph) continue;
      for(let j=0;j<5;j++) for(let k=0;k<3;k++) if(glyph[j][k]==='1'){
        const u=-w/2+(4*i+k)*cell,v=2.5*cell-j*cell;
        mesh.quad(at(u,v),at(u,v-cell*.88),at(u+cell*.88,v-cell*.88),at(u+cell*.88,v),ink,0,true);
      }
    }
    return w;
  };
  const sign=(text,x,z,facing=1)=>{
    const w=label(text,x,2.45,z,facing);
    for(const side of [-.35,.35]) mesh.tube([x+w*side,0,z],[x+w*side,1.92,z],.065,.065,'606d73',5);
  };
  const tile=(l,r,n,s,color='c8bab0')=>{
    rect(l,r,n,s,.021,color);
    for(let x=l;x<r;x+=4) rect(x,x+.05,n,s,.026,'a8a2a3');
    for(let z=n;z<s;z+=4) rect(l,r,z,z+.05,.026,'a8a2a3');
  };
  const glazed=(x,z,w,d,h,shade='a3b2bb')=>{
    box(x,z,w,d,h,shade);
    trim(x,h+.19,z,w+.55,.38,d+.55,'708493');
    for(let y=2.35;y<h-1;y+=2.65){
      for(const side of [-1,1]){
        for(let u=-w/2+2;u<w/2-1;u+=4){
          trim(x+u,y,z+side*(d/2+.09),3.3,1.82,.15,'7095a8');
          trim(x+u,y+.95,z+side*(d/2+.20),3.45,.10,.08,'d0d5d0');
        }
        for(let v=-d/2+2;v<d/2-1;v+=4) trim(x+side*(w/2+.08),y,z+v,.15,1.82,3.3,'86a5af');
      }
    }
  };
  const shed=(x,z,w,d,h,i)=>{
    box(x,z,w,d,h,['b8ac9f','a0a9ac','b19494','9aa8ad'][i%4]);
    roof(x,z,w+.7,d+.7,h,2.6,w*.64);
    for(const side of [-1,1]){
      for(let u=-w/2+4;u<w/2-2;u+=7){
        trim(x+u,2.0,z+side*(d/2+.08),4.8,3.75,.16,'667785');
        for(let y=.8;y<3.6;y+=.44) trim(x+u,y,z+side*(d/2+.20),4.85,.055,.08,'9da6ac');
        trim(x+u,h-.9,z+side*(d/2+.11),4.2,1.18,.15,'8eb0b6');
      }
      for(let v=-d/2+2;v<d/2-1;v+=3.8) trim(x+side*(w/2+.09),h-.9,z+v,.15,1.18,2.8,'8eb0b6');
      trim(x+side*(w/2+.12),2.0,z,.16,3.8,Math.min(5.5,d*.45),'667785');
      for(let y=.8;y<3.6;y+=.44) trim(x+side*(w/2+.21),y,z,.08,.055,Math.min(5.6,d*.46),'9da6ac');
    }
  };
  const container=(x,z,i,base=0)=>{
    const c=['bd7064','779a9e','c6a37a','9187ac','6e8c85'][i%5];
    box(x,z,10.6,3.4,2.65,c,base);
    for(let v=-4.9;v<5.2;v+=.56) for(const side of [-1,1]) trim(x+v,base+1.33,z+side*1.72,.10,2.52,.11,'727c86');
    for(const side of [-1,1]) trim(x,base+2.60,z+side*1.72,10.7,.13,.11,'b7b2ac');
  };
  // Cut all water basins out of the land mesh, using their exact physical boundaries.
  for(const b of industrialBounds){
    const xs=[b.left,b.right],zs=[b.north,b.south];
    for(const w of industrialWater){
      for(const x of [w.left,w.right]) if(x>b.left&&x<b.right) xs.push(x);
      for(const z of [w.north,w.south]) if(z>b.north&&z<b.south) zs.push(z);
    }
    const xGrid=[...new Set(xs)].sort((a,b)=>a-b),zGrid=[...new Set(zs)].sort((a,b)=>a-b);
    for(let i=1;i<xGrid.length;i++) for(let j=1;j<zGrid.length;j++){
      const l=xGrid[i-1],r=xGrid[i],n=zGrid[j-1],s=zGrid[j],x=(l+r)/2,z=(n+s)/2;
      if(!industrialWater.some(w=>industrialInside(w,x,z))) rect(l,r,n,s,-.022,'aaa99f');
    }
  }
  for(const w of industrialWater){
    rect(w.left,w.right,w.north,w.south,-1.38,'508a9b',1);
    for(const [a,b] of [[[w.left,w.north],[w.right,w.north]],[[w.left,w.south],[w.right,w.south]],
      [[w.left,w.north],[w.left,w.south]],[[w.right,w.north],[w.right,w.south]]]){
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'9c9b99',0,true);
    }
  }
  for(const [i,b] of industrialBridges.entries()){
    rect(b.left,b.right,b.north,b.south,.023,'b5aca3');
    if(b.right-b.left>b.south-b.north){
      for(const z of [b.north+.35,b.south-.35]) rail('Trekvliet_Bridge_'+i+'_'+z,[b.left+.25,.65,z],[b.right-.25,.65,z],'e1d4b8');
    }else{
      for(const x of [b.left+.35,b.right-.35]) rail('Industrial_Bridge_'+i+'_'+x,[x,.65,b.north+.25],[x,.65,b.south-.25],'e1d4b8');
    }
  }
  // Waldorpstraat and the recognizable glazed campus frontage.
  tile(1042,1120,817,858,'c0b9ad');
  glazed(1080,832,44,18,14.4,'adb9bd');glazed(1052,832,17,17,10.6,'b2b9ba');glazed(1105,832,12,16,11.6,'aabac0');
  trim(1080,7.25,841.20,39,11.8,.24,'789cac');
  for(const x of [1065,1072.5,1080,1087.5,1095]) trim(x,7.25,841.4,.36,11.6,.23,'c6d0cb');
  trim(1080,4.2,843.3,28,.32,4.5,'72929e');
  for(const x of [1067,1093]) box(x,845,.26,.26,3.9,'7e8e94');
  label('HAAGSE HOGESCHOOL',1080,11.35,841.55,1,.20,'607e8e');
  tile(1125,1210,846,870,'c7bdb2');
  sign('WALDORPSTRAAT',1053,847,1);
  for(const [i,[x,z]] of [[1128,864],[1150,843],[1196,844],[1200,862],[1097,861]].entries()){
    if(!industrialRoadAt(x,z,7.5)){tree(x,z,i);bench(x+3,z);lamp(x-2,z);}
  }
  rail('Hogeschool_Plaza_Rail',[1144,.64,868],[1171,.64,868],'dce1dc');
  box(1195,865,12,1.6,.39,'a4a4b0');rail('Hogeschool_Manual_Ledge',[1189,.52,865],[1201,.52,865],'ced6d5');
  // MegaStores has an original retail hall and a rideable, open-air parking garage.
  tile(950,1070,860,889,'c3bab0');
  box(1015,879,92,20,10.2,'adabae');trim(1015,10.4,879,93,.38,21,'778a98');
  for(let x=975;x<=1055;x+=10){
    trim(x,4.9,868.88,8.65,7.9,.18,'7399a7');
    trim(x,1.6,868.74,7.2,3.15,.24,'5d7f91');
    trim(x,5.3,868.66,8.9,.13,.08,'d5d1c6');
    trim(x,4.9,889.12,8.65,7.9,.18,'7898a3');
    trim(x,1.6,889.24,7.2,3.15,.24,'647c89');
    trim(x,5.3,889.34,8.9,.13,.08,'d5d1c6');
  }
  label('MEGASTORES',1015,8.5,868.62,-1,.27,'667f91');
  for(const [x,z] of [[957,865],[1072,864],[950,946],[1088,946]]) lamp(x,z);
  // The roof decks have physical surfaces, ascending and descending banks and a five-metre ollie gap.
  for(const d of industrialDecks){
    const h=d.height,c=d.key==='garage'?'a6b0bd':'b09ca6';
    const deckPart=(left,right)=>{
      box((left+right)/2,(d.north+d.south)/2,right-left,d.south-d.north,h,c);
      rect(left,right,d.north,d.south,h+.016,'7f8491');
      for(let x=left+2;x<right-1;x+=8){
        rect(x,x+.11,d.north+.8,d.north+5,h+.025,'ddd5bc');
        rect(x,x+.11,d.south-5,d.south-.8,h+.025,'ddd5bc');
      }
      for(let x=left+3;x<right-2;x+=6.5){
        trim(x,h*.48,d.north-.07,4.4,h*.58,.15,'6c7d8b');
        trim(x,h*.48,d.south+.07,4.4,h*.58,.15,'6c7d8b');
      }
    };
    deckPart(d.riseEnd,d.gapLeft);deckPart(d.gapRight,d.fallStart);
    const bank=(left,right)=>{
      for(let i=0;i<12;i++){
        const a=lerp(left,right,i/12),b=lerp(left,right,(i+1)/12),y=industrialDeckHeight(d,a,d.north),v=industrialDeckHeight(d,b,d.north);
        mesh.quad([a,y,d.north],[b,v,d.north],[b,v,d.south],[a,y,d.south],'9ca3ac');
        mesh.quad([a,0,d.north],[b,0,d.north],[b,v,d.north],[a,y,d.north],'72808d');
        mesh.quad([b,0,d.south],[a,0,d.south],[a,y,d.south],[b,v,d.south],'72808d');
      }
    };
    bank(d.left,d.riseEnd);bank(d.fallStart,d.right);
    const middle=(d.north+d.south)/2;
    for(const x of [d.gapLeft-.45,d.gapRight+.25]) rect(x-.2,x+.2,d.north+1,d.south-1,h+.035,paint);
    for(const x of [d.gapLeft-8,d.gapLeft-4]){
      mesh.quad([x+1,h+.037,middle],[x-.5,h+.037,middle-1],[x-.2,h+.037,middle],[x-.5,h+.037,middle+1],paint,0,true);
    }
    rail('Industrial_'+d.key+'_Roof_Rail',[d.riseEnd+5,h+.65,d.north+2.4],[d.gapLeft-.65,h+.65,d.north+2.4],'efd3a1');
    rail('Industrial_'+d.key+'_Roof_Link',[d.gapRight+.65,h+.65,d.north+2.4],[d.fallStart-3,h+.65,d.north+2.4],'efd3a1');
    rail('Industrial_'+d.key+'_Landing_Rail',[d.gapRight+4,h+.65,d.south-2.4],[d.fallStart-3,h+.65,d.south-2.4],'d6d9cd');
    rail('Industrial_'+d.key+'_Descent',[d.fallStart,h+.65,d.north+2.4],[d.right,.65,d.north+2.4],'efd3a1');
    for(const x of [d.riseEnd+8,d.gapRight+10,d.fallStart-7]) lamp(x,d.south-.6);
    label(d.key==='garage'?'ROOF PARKING':'BINCK ROOFS',(d.riseEnd+d.gapLeft)/2,h+.8,d.north-.38,-1,.20,'62717f');
  }
  // Laakhaven's long quay, glass towers, moored workboat and lengthy grind lines.
  tile(1120,1320,934,955,'c6beb2');tile(1120,1320,861,872,'c6beb2');
  rail('Laakhaven_Long_Quay_West',[1133,.66,939],[1171,.66,939],'e1d0ad');
  rail('Laakhaven_Long_Quay_East',[1189,.66,939],[1309,.66,939],'e1d0ad');
  for(const x of [1128,1161,1200,1240,1280,1310]) {lamp(x,937);if(x!==1240) bench(x+3,936);}
  sign('LAAKHAVENS',1237,936,1);
  sign('VERHEESKADE',1285,953,-1);
  const boat=(x,z)=>{
    mesh.box(x,-.25,z,20,.75,5.6,'626f83');
    trim(x,0.2,z,19.5,.20,5.3,'bd9b7c');
    trim(x-5,1.05,z,5.5,1.7,4.65,'c9c4b8');
    trim(x-5,1.3,z-2.4,4.7,1.0,.13,'7393a6');
    trim(x-5,1.95,z,5.85,.22,4.95,'788c99');
  };
  boat(1240,909);
  for(const [i,[x,z,w,d,h]] of [[1165,1000,25,22,22],[1205,1004,26,24,34],[1250,1004,27,25,27],[1304,1005,28,21,21],
    [1250,837,26,22,29],[1290,838,24,21,20],[970,1010,28,20,17],[1030,1009,28,21,22]].entries()){
    if(!industrialRoadAt(x,z,19)) glazed(x,z,w,d,h);
  }
  // A working-looking industrial skyline and technical street skateyard in the Binckhorst.
  tile(1594,1656,813,878,'b2b0b3');
  sign('BINCKHORST',1599,829,1);
  rail('Binckhorst_Yard_Rail',[1598,.66,861],[1640,.66,861],'e0cba6');
  box(1631,846,14,1.8,.45,'9396a4');rail('Binckhorst_Yard_Ledge',[1624,.56,846],[1638,.56,846]);
  for(const [x,z] of [[1596,815],[1653,820],[1652,876],[1597,875]]) lamp(x,z);
  // Industrial buildings frame the skateyard, keeping its entire central run-up open.
  for(const [i,[x,z,w,d,h]] of [[1660,835,27,24,10],[1660,869,27,25,11],
    [1647,803,29,18,8.5],[1650,892,31,20,9]].entries()) shed(x,z,w,d,h,i+3);
  for(const [i,[x,z,w,d,h]] of [[1418,760,43,25,9.5],[1491,711,44,28,10],[1550,683,40,25,9],
    [1450,875,46,26,10],[1505,901,34,27,8],[1618,930,32,28,11],[1495,1034,36,23,9],
    [1300,680,28,23,11],[1415,655,35,25,9],[1640,560,26,21,8],[1640,465,26,20,7]].entries()){
    if(!industrialRoadAt(x,z,Math.max(w,d)/2+7)&&!urbanRoadAt(x,z,Math.max(w,d)/2+7)&&!industrialWaterAt(x,z)&&!industrialDeckAt(x,z)) shed(x,z,w,d,h,i);
  }
  for(const [i,[x,z,stacked]] of [[1490,850,true],[1508,850,false],[1530,852,true],[1448,919,false],[1464,919,true],
    [1608,893,true],[1626,893,false],[1406,938,false],[1422,938,true],[1624,584,true],[1638,584,false]].entries()){
    if(!industrialRoadAt(x,z,11)&&!urbanRoadAt(x,z,11)){container(x,z,i);if(stacked) container(x,z,i+2,2.65);}
  }
  // Fokkerhaven features waterfront rails, container stacks and a stylized dock crane.
  tile(1451,1605,572,595,'c2bbb0');tile(1451,1605,510,532,'c2bbb0');
  rail('Fokkerhaven_South_West',[1462,.66,576],[1536,.66,576],'cdd6d1');
  rail('Fokkerhaven_South_East',[1554,.66,576],[1598,.66,576],'cdd6d1');
  rail('Fokkerhaven_North_Rail',[1462,.66,528],[1536,.66,528],'e4d1ab');
  sign('FOKKERHAVEN',1514,579,1);
  for(const [i,[x,z]] of [[1464,582],[1490,582],[1578,582],[1598,520],[1470,518]].entries()){
    if(!industrialRoadAt(x,z,7.5)){lamp(x,z);if(i%2===0) bench(x+3,z);}
  }
  const craneX=1574,craneZ=579;
  box(craneX,craneZ,6,6,.8,'8b9297');
  for(const x of [craneX-2,craneX+2]) for(const z of [craneZ-2,craneZ+2]){
    mesh.tube([x,.8,z],[x,19,z],.21,.16,'b99c68',6);
    for(let y=1;y<18;y+=3){
      mesh.tube([x,y,z],[x+(x<craneX?4:-4),y+3,z],.12,.11,'b99c68',5);
      mesh.tube([x,y,z],[x,y+3,z+(z<craneZ?4:-4)],.12,.11,'b99c68',5);
    }
    solids.push({x,z,w:.42,d:.42,base:.8,top:19});
  }
  trim(craneX,19,craneZ,5.4,.7,5.4,'a99570');trim(craneX-12.5,20,craneZ,29,.55,.65,'b69c67');
  mesh.tube([craneX,23.5,craneZ],[craneX-26,20,craneZ],.11,.095,'85848a',6);
  mesh.tube([craneX-21,20,craneZ],[craneX-21,5.4,craneZ],.055,.055,'737982',5);
  trim(craneX-21,5.3,craneZ,.5,.75,.45,'b7a56f');
  boat(1495,553);
  for(const [i,[x,z,w,d,h]] of [[1550,415,36,20,12],[1460,410,28,23,19],[1388,414,26,22,24],[1325,385,24,20,18],
    [1248,423,25,21,16],[1235,765,26,22,16],[1650,407,27,22,12]].entries()){
    if(!industrialRoadAt(x,z,Math.max(w,d)/2+7)) glazed(x,z,w,d,h);
  }
  // Kicker surfaces and optional plaza obstacles stay off the race lane.
  for(const r of industrialRamps){
    const left=r.x-r.w/2,right=r.x+r.w/2;
    for(let i=0;i<12;i++){
      const a=r.z-r.d/2+i*r.d/12,b=a+r.d/12;
      mesh.quad([left,r.height(a),a],[left,r.height(b),b],[right,r.height(b),b],[right,r.height(a),a],'a6aeb8');
      mesh.quad([left,0,a],[left,0,b],[left,r.height(b),b],[left,r.height(a),a],'83909b');
      mesh.quad([right,0,b],[right,0,a],[right,r.height(a),a],[right,r.height(b),b],'83909b');
    }
    mesh.quad([left,0,r.z-r.d/2],[right,0,r.z-r.d/2],[right,r.h,r.z-r.d/2],[left,r.h,r.z-r.d/2],'83909b');
    mesh.tube([left,r.h+.03,r.z-r.d/2],[right,r.h+.03,r.z-r.d/2],.053,.053,paint,6);
  }
  // Yellow lane guidance links the existing HS street and Beatrixkwartier to the industrial loop.
  const road=path=>{
    const parts=path.map(([x,z],i)=>{
      const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);
      return {x,z,sx:-(d-b)/len,sz:(c-a)/len};
    });
    const point=(p,side,y)=>[p.x+p.sx*side,y,p.z+p.sz*side];
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
      const band=(l,r,y,c)=>mesh.quad(point(a,l,y),point(b,l,y),point(b,r,y),point(a,r,y),c);
      band(-6.9,6.9,.042,'b9b1a7');band(-5.3,5.3,.057,'83858e');
      for(const side of [-1,1]) band(side*3.1-.11,side*3.1+.11,.092,paint);
      const nx=dx/len,nz=dz/len;
      for(let distance=3;distance<len-2;distance+=8.2){
        const x=a.x+nx*distance,z=a.z+nz*distance;
        const p=(u,v)=>[x+nx*u-nz*v,.095,z+nz*u+nx*v];
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  for(const path of [industrialStreetPath,industrialCityLink,industrialCampusLink,industrialDockLink,industrialBridgeLink]) road(path);
}
