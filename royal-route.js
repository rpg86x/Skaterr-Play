'use strict';

// Compressed Haagse Hout: the forest lies between Benoordenhout and Bezuidenhout.
const royalBounds=[
  {left:945,right:1735,north:-265,south:55},
  {left:1048,right:1735,north:55,south:310}
];
const royalStart={x:1057,z:190,heading:Math.PI/2};
const royalAccess=[[952,120],[976,120],[1003,125],[1030,125],[1057,120]];
const royalAnchors=[
  [1057,190],[1100,190],[1120,210],[1120,260],[1140,280],[1320,280],[1345,255],[1345,204],
  [1370,180],[1515,180],[1540,155],[1540,100],[1570,75],[1690,35],[1690,-70],[1660,-100],
  [1580,-100],[1540,-80],[1470,-75],[1430,-65],[1380,-40],[1340,-10],[1290,15],[1240,14],
  [1205,-15],[1185,-65],[1185,-202],[1155,-232],[1020,-232],[990,-202],[990,-90],[1018,-65],
  [1065,-50],[1090,-25],[1090,50],[1060,85],[1057,120],[1057,190]
];
const royalPath=[royalAnchors[0]];
for(let i=1;i<royalAnchors.length;i++){
  const [a,b]=royalAnchors[i-1],[c,d]=royalAnchors[i];
  const n=Math.ceil(Math.hypot(c-a,d-b)/27);
  for(let j=1;j<=n;j++) royalPath.push([lerp(a,c,j/n),lerp(b,d,j/n)]);
}
const royalNames={'1120,260':'Beatrixkwartier','1370,180':'Theresiastraat','1540,100':'Bezuidenhout',
  '1660,-100':'Huis ten Bosch','1380,-40':'Haagse Bos','1155,-232':'Benoordenhout','1060,85':'Koekamp',
  '1057,190':'Den Haag Centraal'};
const royalGates=royalPath.slice(1).map(([x,z],i)=>{
  const [a,b]=royalPath[i],last=i===royalPath.length-2;
  return {x,z,heading:Math.atan2(x-a,b-z),radius:last?3.5:Math.min(4.5,Math.hypot(x-a,z-b)*.37),minY:-.35,
    ...(royalNames[[x,z]]?{name:royalNames[[x,z]]}:{}),...(last?{finishLine:true}:{})};
});
const royalSpots={
  koekamp:{name:'Koekamp',spawn:{x:1060,z:85,heading:Math.atan2(30,35)}},
  haagseBos:{name:'Haagse Bos',spawn:{x:1340,z:-10,heading:Math.atan2(40,30)}},
  huisTenBosch:{name:'Huis ten Bosch',spawn:{x:1650,z:-84,heading:0}},
  bezuidenhout:{name:'Bezuidenhout',spawn:{x:1540,z:115,heading:0}},
  theresiastraat:{name:'Theresiastraat',spawn:{x:1400,z:180,heading:Math.PI/2}},
  beatrixkwartier:{name:'Beatrixkwartier',spawn:{x:1180,z:280,heading:0}},
  benoordenhout:{name:'Benoordenhout',spawn:{x:1100,z:-232,heading:Math.PI/2}}
};
const royalPonds=[
  {left:1108,right:1165,north:20,south:79},
  {left:1260,right:1320,north:-114,south:-45},
  {left:1390,right:1460,north:-158,south:-85}
];
const royalBridge={left:1104,right:1169,north:46,south:52};
const royalKicker={x:1195,z:253,w:5.4,d:8,h:1.14,dir:-1};
royalKicker.height=z=>royalKicker.h*clamp((royalKicker.z-z)/royalKicker.d+.5,0,1)**1.55;

const royalInside=(b,x,z)=>x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;
function royalLandAt(x,z){return royalBounds.some(b=>royalInside(b,x,z));}
function royalWaterAt(x,z){return royalPonds.some(b=>royalInside(b,x,z))&&!royalInside(royalBridge,x,z);}
function royalPlace(x,z){
  if(!royalLandAt(x,z)) return null;
  if(x>=1560&&z<=-65&&z>=-210) return 'Huis ten Bosch';
  if(x<1210&&z<-70) return 'Benoordenhout';
  if(x<1190&&z>=-70&&z<157) return 'Koekamp';
  if(z<80) return 'Haagse Bos';
  if(x<1350&&z>200) return 'Beatrixkwartier';
  if(x>=1350&&z>=155&&z<=205) return 'Theresiastraat';
  return 'Bezuidenhout';
}
function royalRoadAt(x,z,radius=8){
  for(let i=1;i<royalAnchors.length;i++){
    const [a,b]=royalAnchors[i-1],[c,d]=royalAnchors[i],dx=c-a,dz=d-b;
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    if(Math.hypot(x-a-dx*t,z-b-dz*t)<=radius) return true;
  }
  return false;
}
function royalSurface(x,z){
  if(royalWaterAt(x,z)) return -8;
  const r=royalKicker;
  return Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2?r.height(z):0;
}

function addRoyalForest(mesh,solids,rails,lamps){
  const paint='83efd0',stone='e1d7be',brick='ad8171';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const box=(x,z,w,d,h,c)=>{trim(x,h/2,z,w,h,d,c);solids.push({x,z,w,d,base:0,top:h});};
  const tree=(x,z,i,scale=1)=>{
    if(northForestRoadAt(x,z,8)) return;
    const h=(3.6+i%4*.45)*scale;
    mesh.tube([x,0,z],[x+.12,h,z],.20*scale,.09*scale,'806952',6);
    const colors=['6c9270','87a478','8fae80','658e80','b0af70'];
    mesh.ellipsoid(x,h+.5*scale,z,1.9*scale,2.1*scale,1.8*scale,colors[i%colors.length],8,5);
    mesh.ellipsoid(x+.65*scale,h+.7*scale,z-.23*scale,1.25*scale,1.6*scale,1.2*scale,colors[(i+2)%colors.length],7,4);
    solids.push({x,z,w:.4*scale,d:.4*scale,base:0,top:h});
  };
  const shrub=(x,z,i)=>mesh.ellipsoid(x,.35,z,1.2,.65,.82,i%2?'779c7b':'9bb37e',7,4);
  const lamp=(x,z)=>{
    mesh.tube([x,0,z],[x,3.8,z],.08,.055,'59677a',6);
    trim(x,3.78,z,.42,.26,.38,'ffe2a4');trim(x,3.96,z,.54,.11,.44,'59677a');lamps.push([x,3.64,z]);
  };
  const bench=(x,z)=>{box(x,z,2.6,.64,.44,'967663');trim(x,.78,z-.24,2.6,.42,.16,'b99a79');};
  const rail=(name,a,b,c='cbd6d2')=>{
    mesh.tube(a,b,.064,.064,c,7);
    for(const t of [.06,.35,.65,.94]){
      const [x,y,z]=a.map((v,i)=>lerp(v,b[i],t));
      mesh.tube([x,0,z],[x,y,z],.05,.045,'657583',6);
    }
    rails.push(makeRail([a,b],name));
  };
  const label=(text,x,y,z,facing=1,cell=.15)=>{
    const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','001','101','111'],Q:['111','101','101','111','001']};
    const w=(text.length*4-1)*cell;
    trim(x,y,z,w+.65,cell*7.7,.18,'536e69');
    const at=(u,v)=>[x+facing*u,y+v,z+facing*.102];
    for(let i=0;i<text.length;i++){
      const glyph=glyphs[text[i]];if(!glyph) continue;
      for(let j=0;j<5;j++) for(let k=0;k<3;k++) if(glyph[j][k]==='1'){
        const u=-w/2+(4*i+k)*cell,v=2.5*cell-j*cell;
        mesh.quad(at(u,v),at(u,v-cell*.88),at(u+cell*.88,v-cell*.88),at(u+cell*.88,v),'f1ebd6',0,true);
      }
    }
    return w;
  };
  const sign=(text,x,z,facing=1)=>{
    const w=label(text,x,2.45,z,facing);
    for(const side of [-.35,.35]) mesh.tube([x+w*side,0,z],[x+w*side,1.92,z],.065,.065,'606d65',5);
  };
  const tile=(l,r,n,s)=>{
    rect(l,r,n,s,.021,'c5bdb1');
    for(let x=l;x<r;x+=4) rect(x,x+.05,n,s,.026,'a8aaa4');
    for(let z=n;z<s;z+=4) rect(l,r,z,z+.05,.026,'a8aaa4');
  };
  const hip=(x,z,w,d,y,h,ridge,c)=>{
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],f=[x+w/2,y,z+d/2],g=[x-w/2,y,z+d/2];
    const p=[x-ridge/2,y+h,z],q=[x+ridge/2,y+h,z];
    mesh.quad(a,p,q,b,c);mesh.tri(b,q,f,'8a737b');mesh.quad(f,q,p,g,c);mesh.tri(g,p,a,'8a737b');
  };
  const window=(x,y,z,w,h,face=1)=>{
    trim(x,y,z,w+.18,h+.2,.12,stone);trim(x,y,z+face*.09,w,h,.10,'617f8f');
    trim(x,y,z+face*.16,.075,h,.07,stone);trim(x,y-.07,z+face*.16,w,.075,.07,stone);
  };
  const house=(x,z,i,face=1,shop=false)=>{
    const w=11.2,d=13,h=7.1+i%3*.65,front=z+face*d/2;
    box(x,z,w,d,h,['b78e7c','c7ab92','a98075','b69b8a','c8b3a0'][i%5]);
    hip(x,z,w+.55,d+.55,h,2.65,w*.50,'756778');
    for(const y of [2.4,4.7,h-1]) for(const u of [-3.15,0,3.15]) window(x+u,y,front,1.52,1.6,face);
    trim(x,h-.16,front,w+.2,.24,.25,stone);
    if(shop){
      trim(x,1.75,front+face*.15,w-.58,3.1,.19,'6c949e');
      trim(x,3.5,front+face*.29,w+.1,.55,.65,i%2?'bc866d':'648e79');
      for(const u of [-3,0,3]) trim(x+u,1.74,front+face*.27,.15,3.1,.17,stone);
    }else trim(x,1.15,front+face*.12,1.3,2.3,.16,'685f64');
  };
  const tower=(x,z,w,d,h,i)=>{
    box(x,z,w,d,h,['a9b5b7','b6bdba','b3adbc'][i%3]);
    trim(x,h+.24,z,w+.8,.48,d+.8,'607d90');
    for(let y=2.4;y<h-1;y+=3){
      for(const side of [-1,1]){
        for(let u=-w/2+2;u<w/2-1;u+=4) trim(x+u,y,z+side*(d/2+.08),3.2,2.1,.15,'7095a8');
        for(let v=-d/2+2;v<d/2-1;v+=4) trim(x+side*(w/2+.08),y,z+v,.15,2.1,3.2,'86a5af');
      }
    }
  };
  // Cut ponds out of the land mesh, with the same shoreline used by the physics.
  for(const bounds of royalBounds){
    const xs=[bounds.left,bounds.right],zs=[bounds.north,bounds.south];
    for(const pond of royalPonds){
      for(const x of [pond.left,pond.right]) if(x>bounds.left&&x<bounds.right) xs.push(x);
      for(const z of [pond.north,pond.south]) if(z>bounds.north&&z<bounds.south) zs.push(z);
    }
    xs.sort((a,b)=>a-b);zs.sort((a,b)=>a-b);
    for(let i=1;i<xs.length;i++) for(let j=1;j<zs.length;j++){
      const l=xs[i-1],r=xs[i],n=zs[j-1],s=zs[j],x=(l+r)/2,z=(n+s)/2;
      if(royalPonds.some(p=>royalInside(p,x,z))) continue;
      rect(l,r,n,s,-.021,z<100?'91a67a':'b5ad99');
    }
  }
  for(const p of royalPonds){
    rect(p.left,p.right,p.north,p.south,-1.3,'4e8e91',1);
    for(const [a,b] of [[[p.left,p.north],[p.right,p.north]],[[p.left,p.south],[p.right,p.south]],
      [[p.left,p.north],[p.left,p.south]],[[p.right,p.north],[p.right,p.south]]]){
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'8b9771',0,true);
    }
  }
  // Koekamp boardwalk and an accessible pair of lakeside rails.
  const bridge=royalBridge;
  rect(bridge.left,bridge.right,bridge.north,bridge.south,.025,'bd9d79');
  for(let x=bridge.left;x<bridge.right;x+=1.2) rect(x,x+.045,bridge.north,bridge.south,.033,'937f69');
  rail('Koekamp_Bridge_North',[1105,.65,46.25],[1168,.65,46.25],'d9c5a1');
  rail('Koekamp_Bridge_South',[1105,.65,51.75],[1168,.65,51.75],'d9c5a1');
  rect(1068,1108,43,55,.018,'baad8d');rect(1165,1180,43,55,.018,'baad8d');
  sign('KOEKAMP',1072,66,1);
  for(const [x,z] of [[1075,40],[1075,73],[1100,90],[1175,60],[1115,95]]) {bench(x,z);lamp(x+3,z);}
  // Stylized hertenkamp meadow, with small original low-poly deer in the grass.
  for(let i=0;i<5;i++){
    const x=1122+i*6.7,z=105+(i%2)*12;
    mesh.ellipsoid(x,.82,z,.7,.47,.30,'ac815b',8,5);
    for(const dx of [-.46,.46]) for(const dz of [-.18,.18]) mesh.tube([x+dx,.65,z+dz],[x+dx,.03,z+dz],.066,.04,'82644d',5);
    mesh.tube([x+.48,.87,z],[x+.77,1.38,z],.18,.12,'b38c60',6);
    mesh.ellipsoid(x+.88,1.40,z,.24,.18,.17,'b38c60',7,4);
    for(const side of [-1,1]) mesh.tube([x+.8,1.47,z+side*.10],[x+.68,1.78,z+side*.22],.045,.025,'d3b68b',5);
  }
  // The royal palace is set back behind a classical terraced forecourt.
  rect(1587,1726,-208,-112,.012,'7e9f76');tile(1608,1697,-116,-90);
  box(1652,-145,48,30,12.5,'ded4b8');hip(1652,-145,49,31,12.5,5.7,30,'6b7581');
  for(const x of [1614,1690]){
    box(x,-145,25,24,8.0,'d6c5a9');hip(x,-145,25.8,24.8,8,4.1,12,'74808b');
    for(const dx of [-8,0,8]) for(const y of [2.7,5.8]) window(x+dx,y,-132.94,1.75,2.3);
    trim(x,7.86,-132.85,25.4,.4,.32,stone);
  }
  // Central three-bay portico, pediment, roof lantern and Dutch flag.
  trim(1652,6.3,-128.8,19,.65,7,stone);
  for(const x of [1644,1649.3,1654.7,1660]){
    trim(x,3.2,-125.9,.76,6.3,.76,'eee1c4');trim(x,.39,-125.9,1.10,.7,1.1,'d2c3ab');
  }
  mesh.tri([1641,6.9,-125.65],[1663,6.9,-125.65],[1652,11.3,-125.65],'e7dbbd',0,true);
  trim(1652,1.9,-129.86,3.6,3.8,.22,'667366');
  for(const x of [1633,1638.5,1644,1652,1660,1665.5,1671]) for(const y of [4.1,9.3]) window(x,y,-129.92,1.9,2.5);
  trim(1652,12.4,-129.69,47.9,.43,.35,stone);
  trim(1652,18.3,-145,8.2,1.2,8.2,'d4cbb4');
  for(const [x,z] of [[1649,-148],[1655,-148],[1649,-142],[1655,-142]]) trim(x,20,z,.8,2.7,.8,'ded4b8');
  hip(1652,-145,8.8,8.8,21.4,3.2,0,'657481');
  mesh.tube([1652,24.5,-145],[1652,28,-145],.07,.045,'c6bda8',5);
  for(const [i,c] of ['c85c62','f1e8d8','5277a1'].entries()) trim(1653.15,27.75-i*.45,-145,2.25,.44,.07,c);
  label('HUIS TEN BOSCH',1652,5.3,-125.51,1,.20);
  for(const x of [1612,1625,1679,1692]){tree(x,-117,x%5,.9);shrub(x,-112,x);}
  rail('Royal_Forecourt_Rail',[1625,.64,-111],[1644,.64,-111],'ead0a2');
  rail('Royal_Garden_Ledge',[1661,.58,-111],[1680,.58,-111],'ead0a2');
  // Paths in the Haagse Bos are threaded through grouped deciduous trees and pond edges.
  for(let i=0;i<220;i++){
    const x=1215+(i*83%339),z=-166+(i*47%242);
    if(royalRoadAt(x,z,10)||royalPonds.some(p=>royalInside(p,x,z))||x>=1580) continue;
    tree(x,z,i,.88+(i%5)*.11);
    if(i%3===0) shrub(x+2,z+2,i);
  }
  // A denser canopy follows the woodland section without obstructing the riding lane.
  for(let i=19;i<24;i++){
    const [a,b]=royalAnchors[i-1],[c,d]=royalAnchors[i],dx=c-a,dz=d-b,len=Math.hypot(dx,dz);
    for(let distance=6;distance<len-4;distance+=10) for(const side of [-1,1]){
      const x=a+dx*distance/len-dz/len*side*9.5,z=b+dz*distance/len+dx/len*side*9.5;
      if(royalRoadAt(x,z,7.8)||royalPonds.some(p=>royalInside(p,x,z))) continue;
      tree(x,z,i+Math.round(distance),1.08);
    }
  }
  for(const [x,z] of [[1232,-5],[1304,30],[1350,-28],[1411,-53],[1485,-86],[1505,4]]) if(!royalRoadAt(x,z,7.5)) {bench(x,z);lamp(x+3,z);}
  sign('HAAGSE BOS',1352,-32,1);
  rail('Haagse_Bos_Pond_Rail',[1400,.65,-81.8],[1449,.65,-81.8],'d2c8a9');
  // Benoordenhout residential frontage and an open square.
  rect(1002,1166,-258,-208,.016,'c0b9a2');
  for(let i=0;i<12;i++){
    const x=1018+i*12.3;
    if(!royalRoadAt(x,-251,13)) house(x,-251,i,1);
    if(!royalRoadAt(x,-207,13)) house(x,-207,i+3,-1);
  }
  for(let i=0;i<7;i++){
    const z=-178+i*13;
    if(!royalRoadAt(1009,z,13)) house(1009,z,i,1);
    if(!royalRoadAt(1162,z,13)) house(1162,z,i+2,-1);
  }
  tile(1042,1127,-219,-185);sign('BENOORDENHOUT',1098,-218,-1);
  rail('Benoordenhout_Ledge',[1050,.61,-206],[1080,.61,-206],'cbd6d2');
  for(const x of [1039,1089,1138]) {lamp(x,-219);bench(x,-215);}
  // Bezuidenhout's brick homes and the active Theresiastraat shopping strip.
  for(let i=0;i<12;i++){
    const x=1380+i*12.2;
    if(!royalRoadAt(x,159,12)) house(x,159,i,1,true);
    if(!royalRoadAt(x,202,12)) house(x,202,i+2,-1,true);
  }
  for(let i=0;i<8;i++){
    const z=91+i*13.4;
    if(!royalRoadAt(1517,z,13)) house(1517,z,i,1);
    if(!royalRoadAt(1564,z,13)) house(1564,z,i+2,-1);
  }
  tile(1380,1510,187,195);
  sign('THERESIASTRAAT',1425,191,-1);
  sign('BEZUIDENHOUT',1553,129,-1);
  for(const x of [1388,1420,1452,1484]) {lamp(x,190);bench(x+4,191);}
  rail('Theresiastraat_Shopping_Rail',[1402,.63,190],[1444,.63,190],'e0cba7');
  // Beatrixkwartier's glass office skyline frames a broad fictional skate plaza.
  tile(1140,1331,219,272);
  for(const [i,[x,z,w,d,h]] of [[1165,230,25,18,22],[1224,226,28,21,34],[1264,227,29,21,42],
    [1305,231,23,17,28],[1175,300,29,18,24],[1224,300,31,18,39],[1290,301,38,16,30]].entries()) tower(x,z,w,d,h,i);
  sign('BEATRIXKWARTIER',1210,268,1);
  rail('Beatrix_Long_Rail',[1208,.64,259],[1250,.64,259],'d6dbe2');
  box(1278,257,17,1.8,.40,'a59caf');rail('Beatrix_Plaza_Ledge',[1270,.51,257],[1286,.51,257],'cad9d7');
  const r=royalKicker,left=r.x-r.w/2,right=r.x+r.w/2;
  for(let i=0;i<12;i++){
    const a=r.z-r.d/2+i*r.d/12,b=a+r.d/12;
    mesh.quad([left,r.height(a),a],[left,r.height(b),b],[right,r.height(b),b],[right,r.height(a),a],'93b5ac');
    mesh.quad([left,0,a],[left,0,b],[left,r.height(b),b],[left,r.height(a),a],'738d8d');
    mesh.quad([right,0,b],[right,0,a],[right,r.height(a),a],[right,r.height(b),b],'738d8d');
  }
  mesh.quad([left,0,r.z-r.d/2],[right,0,r.z-r.d/2],[right,r.h,r.z-r.d/2],[left,r.h,r.z-r.d/2],'738d8d');
  mesh.tube([left,r.h+.03,r.z-r.d/2],[right,r.h+.03,r.z-r.d/2],.053,.053,paint,6);
  for(const [x,z] of [[1152,265],[1175,252],[1258,267],[1312,265],[1298,249]]) {lamp(x,z);bench(x+3,z);}
  // Lower blocks at the Centraal approach ease the transition from the station to the office district.
  for(const [i,[x,z,w,d,h]] of [[1098,160,20,16,14],[1125,167,19,15,19],[1152,165,21,17,15],
    [1095,222,16,17,13],[1080,244,17,16,19]].entries()){
    if(!royalRoadAt(x,z,17)) tower(x,z,w,d,h,i);
  }
  // Scatter additional trees in the open approach and forest perimeter, leaving sightlines clear.
  for(let i=0;i<110;i++){
    const x=953+i*137%762,z=-61+i*73%203;
    if(!royalLandAt(x,z)||royalRoadAt(x,z,10)||royalPonds.some(p=>royalInside(p,x,z))||x>=1215&&x<1554&&z<76||
      x>=1505&&z>=76||x>=1580&&z<-60||x>=1100&&x<=1190&&z>=95&&z<=130) continue;
    if(x>=1048||z<55) tree(x,z,i,.8+(i%4)*.12);
  }
  // Mint markings are visible in both directions. The lane joins Turfmarkt at the existing Centraal intersection.
  const road=path=>{
    const parts=path.map(([x,z],i)=>{
      const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)];
      const length=Math.hypot(c-a,d-b);return {x,z,sx:-(d-b)/length,sz:(c-a)/length};
    });
    const point=(p,side,y)=>[p.x+p.sx*side,y,p.z+p.sz*side];
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
      const band=(l,r,y,c)=>mesh.quad(point(a,l,y),point(b,l,y),point(b,r,y),point(a,r,y),c);
      const forest=(a.z+b.z)/2<80;
      band(-7.3,7.3,.043,forest?'c7b79a':'c1b6a5');
      band(-5.4,5.4,.057,forest?'90958b':'82858c');
      for(const side of [-1,1]) band(side*3.3-.11,side*3.3+.11,.091,paint);
      const nx=dx/len,nz=dz/len;
      for(let d=3;d<len-2;d+=8.7){
        const x=a.x+nx*d,z=a.z+nz*d;
        const p=(u,v)=>[x+nx*u-nz*v,.093,z+nz*u+nx*v];
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  road(royalAnchors);road(royalAccess);
}
