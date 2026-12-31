'use strict';

// Compressed westward extension from Hollands Spoor through Schilderswijk to the market and Transvaal.
const marketBounds={left:450,right:900,north:535,south:895};
const marketStart={x:1045,z:739,heading:-Math.PI/2};
const marketAnchors=[
  [1045,739],[1015,739],[985,739],[970,739],[962,728],[962,714],[940,714],[910,714],[880,714],[850,714],[820,714],
  [795,694],[775,674],[745,674],[720,674],[705,674],[700,688],[700,720],[700,750],[700,780],[700,790],[685,797],[670,797],
  [640,797],[610,797],[580,780],[555,755],[535,730],[535,700],[535,670],[560,645],[590,645],
  [620,645],[640,630],[640,610],[640,590],[665,565],[695,560],[725,560],[755,560],[785,560],
  [815,553],[841,535],[873,548],[901,548],[931,548],[961,548],[961,578],[961,589],[961,610],
  [961,632],[981,650],[1000,665],[1000,694],[1000,716],[1015,739],[1045,739]
];
const marketStreetPath=marketAnchors.slice(0,marketAnchors.findIndex(([x,z])=>x===873&&z===548)+1);
const marketAccess=[[820,714],[820,680],[820,646],[820,610],[820,580],[815,553]];
const marketPath=[marketAnchors[0]];
for(let i=1;i<marketAnchors.length;i++){
  const [a,b]=marketAnchors[i-1],[c,d]=marketAnchors[i],count=Math.ceil(Math.hypot(c-a,d-b)/27);
  for(let j=1;j<=count;j++) marketPath.push([lerp(a,c,j/count),lerp(b,d,j/count)]);
}
const marketNames={'850,714':'Schilderswijk','745,674':'Hobbemaplein','700,720':'Haagse Markt',
  '580,780':'Kaapseplein','535,700':'Transvaal','640,610':'Loosduinsekade',
  '841,535':'Centrum','961,548':'Chinatown','1045,739':'Hollands Spoor'};
const marketGates=marketPath.slice(1).map(([x,z],i)=>{
  const [a,b]=marketPath[i],last=i===marketPath.length-2;
  return {x,z,heading:Math.atan2(x-a,b-z),radius:last?3.5:Math.min(4.5,Math.hypot(x-a,z-b)*.37),minY:-.35,
    ...(marketNames[[x,z]]?{name:marketNames[[x,z]]}:{}),...(last?{finishLine:true}:{})};
});
const marketSpots={
  schilderswijk:{name:'Schilderswijk',spawn:{x:850,z:714,heading:-Math.PI/2}},
  hobbemaplein:{name:'Hobbemaplein',spawn:{x:745,z:674,heading:-Math.PI/2}},
  haagseMarkt:{name:'Haagse Markt',spawn:{x:700,z:668,heading:Math.PI}},
  transvaal:{name:'Transvaal',spawn:{x:535,z:707,heading:0}},
  kaapseplein:{name:'Kaapseplein',spawn:{x:580,z:780,heading:Math.atan2(-25,25)}},
  wijkparkTransvaal:{name:'Wijkpark Transvaal',spawn:{x:590,z:716,heading:Math.PI/2}}
};
const marketCanal={left:450,right:900,north:600,south:620};
const marketBridges=[{left:633,right:647,north:600,south:620},{left:813,right:827,north:600,south:620}];
const marketKicker={x:757,z:688,w:5.2,d:8,h:1.04,dir:-1};
const marketParkKicker={x:603,z:710,w:5.2,d:8,h:.96,dir:-1};
const marketRamps=[marketKicker,marketParkKicker];
for(const r of marketRamps) r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;

const marketInside=(b,x,z)=>x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;
function marketLandAt(x,z){return marketInside(marketBounds,x,z);}
function marketWaterAt(x,z){return marketInside(marketCanal,x,z)&&!marketBridges.some(b=>marketInside(b,x,z));}
function marketPlace(x,z){
  if(!marketLandAt(x,z)) return null;
  if(x>=665&&x<=735&&z>=665&&z<=792) return 'Haagse Markt';
  if(x>735&&x<=780&&z>=650&&z<=700) return 'Hobbemaplein';
  if(x>=550&&x<=620&&z>=695&&z<=750) return 'Wijkpark Transvaal';
  if(x>=545&&x<=605&&z>=760&&z<=810) return 'Kaapseplein';
  if(x<665) return 'Transvaal';
  return 'Schilderswijk';
}
function marketPathNear(path,x,z,radius){
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i],dx=c-a,dz=d-b;
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    if(Math.hypot(x-a-dx*t,z-b-dz*t)<=radius) return true;
  }
  return false;
}
function marketRoadAt(x,z,radius=8){
  return marketPathNear(marketStreetPath,x,z,radius)||marketPathNear(marketAccess,x,z,radius);
}
function marketSurface(x,z){
  if(marketWaterAt(x,z)) return -8;
  for(const r of marketRamps){
    if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2) return r.height(z);
  }
  return 0;
}

function addMarketDistrict(mesh,solids,rails,lamps){
  const paint='80c8f2',stone='e1d1b3',brick='ab7866';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const box=(x,z,w,d,h,c,base=0)=>{
    trim(x,base+h/2,z,w,h,d,c);solids.push({x,z,w,d,base,top:base+h});
  };
  const hip=(x,z,w,d,y,h,ridge,c='786573')=>{
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],f=[x+w/2,y,z+d/2],g=[x-w/2,y,z+d/2];
    const p=[x-ridge/2,y+h,z],q=[x+ridge/2,y+h,z];
    mesh.quad(a,p,q,b,c);mesh.tri(b,q,f,'8a737b');mesh.quad(f,q,p,g,c);mesh.tri(g,p,a,'8a737b');
  };
  const tree=(x,z,i,scale=1)=>{
    const h=(3.0+i%3*.55)*scale;
    mesh.tube([x,0,z],[x+.12,h,z],.17*scale,.08*scale,'806b59',6);
    mesh.ellipsoid(x,h+.4*scale,z,1.65*scale,1.85*scale,1.6*scale,i%2?'719783':'91a780',8,5);
    mesh.ellipsoid(x+.62*scale,h+.63*scale,z+.23*scale,1.1*scale,1.25*scale,1.0*scale,'8da78f',7,4);
    solids.push({x,z,w:.35*scale,d:.35*scale,base:0,top:h});
  };
  const lamp=(x,z)=>{
    mesh.tube([x,0,z],[x,3.8,z],.079,.054,'646576',6);
    trim(x,3.79,z,.44,.25,.36,'ffe1a4');trim(x,3.98,z,.54,.11,.44,'646576');lamps.push([x,3.66,z]);
  };
  const bench=(x,z)=>{box(x,z,2.4,.62,.44,'917568');trim(x,.78,z-.22,2.4,.42,.18,'ba9677');};
  const rail=(name,a,b,c='d5d4ce')=>{
    mesh.tube(a,b,.064,.064,c,7);
    for(const t of [.06,.35,.65,.94]){
      const [x,y,z]=a.map((v,i)=>lerp(v,b[i],t));
      mesh.tube([x,0,z],[x,y,z],.047,.042,'646a78',6);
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
    for(let x=l;x<r;x+=3.8) rect(x,x+.05,n,s,.026,'a8a2a3');
    for(let z=n;z<s;z+=3.8) rect(l,r,z,z+.05,.026,'a8a2a3');
  };
  const window=(x,y,z,w,h,face=1,axis='z')=>{
    if(axis==='z'){
      trim(x,y,z,w+.2,h+.2,.12,stone);trim(x,y,z+face*.09,w,h,.10,'5b7d91');
      trim(x,y,z+face*.16,.07,h,.07,stone);trim(x,y,z+face*.16,w,.07,.07,stone);
    }else{
      trim(x,y,z,.12,h+.2,w+.2,stone);trim(x+face*.09,y,z,.10,h,w,'5b7d91');
      trim(x+face*.16,y,z,.07,h,.07,stone);trim(x+face*.16,y,z,.07,.07,w,stone);
    }
  };
  const house=(x,z,i,axis='z',face=1,shop=null)=>{
    const w=axis==='z'?12:15,d=axis==='z'?15:12,h=7.6+i%4*.65;
    box(x,z,w,d,h,['b68b76','c0a08a','ae806f','b69c89','c7ab98'][i%5]);
    hip(x,z,w+.55,d+.55,h,2.5,w*.55);
    const front=axis==='z'?z+face*d/2:x+face*w/2;
    for(const y of [2.4,4.7,h-1]) for(const u of [-3.6,0,3.6]){
      if(axis==='z') window(x+u,y,front,1.65,1.58,face);
      else window(front,y,z+u,1.65,1.58,face,'x');
    }
    // Side windows and horizontal brick courses make the corner buildings readable from either direction.
    for(const y of [3.2,6.1]) for(const v of [-3,3]){
      if(axis==='z') window(x+w/2+.035,y,z+v,1.65,1.58,1,'x');
      else window(x+v,y,z+d/2+.035,1.65,1.58,1);
    }
    if(axis==='z'){
      trim(x,h-.16,front,w+.2,.24,.25,stone);
      trim(x,1.12,front+face*.13,1.34,2.24,.16,'685e64');
      if(i%3===0) mesh.tri([x-w*.25,h,front+.10],[x+w*.25,h,front+.10],[x,h+2.3,front+.10],brick,0,true);
    }else trim(front,h-.16,z,.25,.24,d+.2,stone);
    if(shop){
      const awning=['a86463','688d80','b59961','6b87a0'][i%4];
      if(axis==='x'){
        trim(front+face*.17,1.72,z,.19,3.2,d-.65,'6c949e');
        trim(front+face*.38,3.52,z,.70,.46,d+.2,awning);
        label(shop,front+face*.48,4.1,z,face,.15,awning,'f6e1bb','x');
      }else{
        trim(x,1.73,front+face*.17,w-.65,3.2,.19,'6c949e');
        trim(x,3.51,front+face*.38,w+.2,.46,.70,awning);
        label(shop,x,4.1,front+face*.48,face,.15,awning,'f6e1bb');
      }
    }
  };
  // Extend the West/Centre canal from the existing Bierkade, with two playable bridge crossings.
  rect(450,820,535,575,-.02,'aaa895');rect(450,900,575,600,-.02,'aaa895');rect(450,900,620,895,-.02,'aaa895');
  rect(marketCanal.left,marketCanal.right,marketCanal.north,marketCanal.south,-1.38,'508a9b',1);
  for(const z of [600,620]){
    mesh.quad([450,-1.6,z],[900,-1.6,z],[900,0,z],[450,0,z],'a29484',0,true);
    for(let x=452;x<900;x+=4) trim(x,.06,z,.09,.13,.20,'cfbaa0');
  }
  for(const [i,b] of marketBridges.entries()){
    rect(b.left,b.right,b.north,b.south,.023,'b5aca3');
    for(const side of [b.left+.35,b.right-.35]) rail('Market_Bridge_'+i+'_'+side,[side,.64,b.north+.25],[side,.64,b.south-.25],'e1c8a9');
  }
  tile(450,900,590,600);tile(450,900,620,630);
  for(const [i,[a,b]] of [[455,631],[649,811],[829,898]].entries()){
    rail('Loosduinsekade_North_'+i,[a,.65,598.9],[b,.65,598.9],'d8cbb8');
    rail('Loosduinsekade_South_'+i,[a,.65,621.1],[b,.65,621.1],'d8cbb8');
  }
  sign('LOOSDUINSEKADE',655,592,-1);
  for(const x of [515,570,600,700,745,785,850,890]){lamp(x,593);bench(x+3,591);}

  // Schilderswijk's brick row homes and the Hoefkade shopfronts.
  const shops=['BAKKER','CAFE','TOKO','MODE','MARKET','KOFFIE'];
  for(let i=0;i<11;i++){
    const x=776+i*13;
    if(x<897&&!marketRoadAt(x,730,12)) house(x,730,i,'z',-1,i%3===0?shops[i%shops.length]:null);
    if(x<897&&!marketRoadAt(x,696,12)) house(x,696,i+2,'z',1,i%2===0?shops[(i+2)%shops.length]:null);
  }
  for(let i=0;i<7;i++){
    const z=638+i*13.4;
    if(!marketRoadAt(850,z,13)) house(850,z,i,'x',-1,i%3===0?'WINKEL':null);
    if(!marketRoadAt(875,z,13)) house(875,z,i+3,'x',1);
  }
  for(let i=0;i<9;i++){
    const x=772+i*13;
    if(x<895&&!marketRoadAt(x,769,13)) house(x,769,i+3,'z',-1);
    if(x<895&&!marketRoadAt(x,804,13)) house(x,804,i+1,'z',1);
  }
  tile(835,888,707,721,'c3aba0');sign('HOEFKADE',855,705,1);
  for(const [x,z] of [[840,703],[865,704],[887,725],[802,734]]) if(!marketRoadAt(x,z,7.5)) {lamp(x,z);bench(x+3,z);}
  tile(788,812,640,669);sign('PALETPLEIN',799,643,1);
  rail('Paletplein_Rail',[791,.62,652],[809,.62,652],'d8d1c7');
  for(const [x,z] of [[790,641],[808,665]]) tree(x,z,x%4,1.05);

  // Hobbemaplein is an open trick plaza beside the market, with static tram rails and a kicker.
  tile(735,780,650,703,'c3b4aa');
  sign('HOBBEMAPLEIN',747,659,1);
  rail('Hobbemaplein_Long_Rail',[741,.64,694],[775,.64,694],'d9d3cd');
  for(const z of [681.5,683.0]){
    rail('Hobbemaplein_Tram_'+z,[743,.32,z],[779,.32,z],'c3cdd1');
    for(let x=745;x<779;x+=4) trim(x,.09,z,.24,.165,.65,'88877f');
  }
  for(const [x,z] of [[739,652],[776,653],[741,700],[778,700]]) {lamp(x,z);bench(x+2,z);}

  // The semi-covered Haagse Markt has real rows, open aisles and brightly differentiated products.
  tile(652,748,665,792,'c8b3a5');
  const stallColors=['c86961','729493','caad71','8f88aa','7ba28a','ce936c'];
  const products=['GROENTE','FRUIT','KRUIDEN','STOFFEN','BLOEMEN','BROOD','MODE','THEE'];
  const stall=(x,z,i,face)=>{
    const w=9.6,d=9.2,c=stallColors[i%stallColors.length],front=x+face*w/2;
    box(x,z,w,d,1.06,'a49992');
    trim(x,1.13,z,w+.18,.20,d+.24,'c7b59d');
    for(const side of [-1,1]) for(const end of [-1,1]) trim(x+side*4.48,2.05,z+end*4.2,.18,3.55,.18,'78747a');
    hip(x,z,w+.9,d+.95,3.72,.88,d*.48,c);
    trim(x,3.66,z,w+1,.18,d+1.05,'e1c3a2');
    // Alternating awning strips and crates are visible along the browsing aisle.
    for(let j=0;j<6;j++){
      trim(front+face*.28,2.99,z-4.1+j*1.48,.78,.20,1.44,j%2?'e6d3ad':c);
      const productColor=['85a478','cf8265','d4be72','9b829a','a3b17a','d49f72'][((i+j)%6)];
      const xx=front-face*.62,zz=z-3.8+j*1.46;
      trim(xx,1.32,zz,.95,.30,1.12,'aa876c');
      for(const delta of [-.25,.25]) mesh.ellipsoid(xx+delta,1.54,zz,.20,.16,.29,productColor,6,3);
    }
    label(products[i%products.length],front+face*.5,3.18,z,face,.13,'756d70','f6e4bc','x');
  };
  for(let i=0;i<7;i++){
    const z=691+i*14.1;
    stall(683,z,i,1);stall(717,z,i+2,-1);
    if(i>0&&i<6){stall(663,z,i+4,1);stall(737,z,i+6,-1);}
  }
  const marketGate=z=>{
    for(const x of [691,709]){box(x,z,.88,.88,4.1,'6f7885');trim(x,.3,z,1.3,.55,1.3,stone);}
    trim(700,4.1,z,19.1,.42,.92,'6f7885');
    label('HAAGSE MARKT',700,4.1,z-.55,-1,.21,'63798a','f8e3b6');
    label('HAAGSE MARKT',700,4.1,z+.55,1,.21,'63798a','f8e3b6');
  };
  marketGate(680);marketGate(786);
  sign('HERMAN COSTERSTRAAT',684,668,-1);
  for(const z of [693,727,760]) {lamp(693,z);lamp(707,z);}
  rail('Haagse_Markt_Aisle_Rail',[694,.58,718],[694,.58,742],'e4c9a6');

  // Transvaal: residential streets, Kaapseplein and a leafy district park.
  for(let i=0;i<11;i++){
    const z=640+i*15;
    if(!marketRoadAt(508,z,13)) house(508,z,i,'x',1,i%3===0?shops[i%shops.length]:null);
    if(!marketRoadAt(557,z,13)&&!(z>682&&z<758)) house(557,z,i+3,'x',-1);
  }
  for(let i=0;i<10;i++){
    const x=482+i*14;
    if(!marketRoadAt(x,830,13)) house(x,830,i,'z',-1);
    if(!marketRoadAt(x,857,13)) house(x,857,i+3,'z',1);
  }
  for(let i=0;i<7;i++){
    const x=470+i*14;
    if(!marketRoadAt(x,651,13)) house(x,651,i,'z',-1);
    if(!marketRoadAt(x,575,13)) house(x,575,i+2,'z',1);
  }
  tile(550,604,761,804,'c3aca4');sign('KAAPSEPLEIN',569,769,1);
  rail('Kaapseplein_Ledge',[562,.52,790],[582,.52,790],'e6ccb1');
  box(572,790,20,1.4,.39,'a29b9c');
  for(const [i,[x,z]] of [[556,769],[598,769],[557,800],[598,800]].entries()){
    if(!marketRoadAt(x,z,7.5)){tree(x,z,i,1.0);lamp(x+3,z);}
  }
  sign('PAUL KRUGERLAAN',545,691,1);
  for(const [x,z] of [[548,678],[548,725],[518,703]]) if(!marketRoadAt(x,z,8)) {bench(x,z);lamp(x+3,z);}
  rect(557,628,680,756,.013,'8ea27c');tile(566,618,700,744,'bcb8a9');
  sign('WIJKPARK TRANSVAAL',586,700,1);
  for(const [i,[x,z]] of [[560,687],[560,714],[560,743],[625,686],[625,719],[625,748],[583,688],[605,749]].entries()) tree(x,z,i,1.12);
  for(const [x,z] of [[568,695],[616,695],[568,742],[616,742]]) {lamp(x,z);bench(x+3,z);}
  rail('Wijkpark_Transvaal_Rail',[576,.63,732],[608,.63,732],'d6d5c9');
  // Additional low residential blocks fill the northern approach to Centrum.
  for(let i=0;i<13;i++){
    const x=681+i*15;
    if(x<898&&!marketRoadAt(x,581,12)) house(x,581,i,'z',-1,i%3===0?'CAFE':null);
    if(x<898&&!marketRoadAt(x,545,12)&&!urbanRoadAt(x,545,14)&&x<815) house(x,545,i+2,'z',1);
  }
  for(const [i,[x,z]] of [[471,696],[470,742],[485,779],[634,735],[635,767],[640,667],[765,740],
    [781,850],[810,850],[840,850],[870,850],[889,778],[883,658],[889,579]].entries()){
    if(!marketRoadAt(x,z,13)) house(x,z,i,'z',1);
  }
  // Both new skate ramps share the collision surface used by the board.
  for(const r of marketRamps){
    const left=r.x-r.w/2,right=r.x+r.w/2;
    for(let i=0;i<12;i++){
      const a=r.z-r.d/2+i*r.d/12,b=a+r.d/12;
      mesh.quad([left,r.height(a),a],[left,r.height(b),b],[right,r.height(b),b],[right,r.height(a),a],'a4b9bf');
      mesh.quad([left,0,a],[left,0,b],[left,r.height(b),b],[left,r.height(a),a],'81939e');
      mesh.quad([right,0,b],[right,0,a],[right,r.height(a),a],[right,r.height(b),b],'81939e');
    }
    mesh.quad([left,0,r.z-r.d/2],[right,0,r.z-r.d/2],[right,r.h,r.z-r.d/2],[left,r.h,r.z-r.d/2],'81939e');
    mesh.tube([left,r.h+.03,r.z-r.d/2],[right,r.h+.03,r.z-r.d/2],.053,.053,paint,6);
  }
  // Blue arrows link Hollands Spoor to both the market and the existing city-centre streets.
  const road=path=>{
    const parts=path.map(([x,z],i)=>{
      const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);
      return {x,z,sx:-(d-b)/len,sz:(c-a)/len};
    });
    const point=(p,side,y)=>[p.x+p.sx*side,y,p.z+p.sz*side];
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
      const band=(l,r,y,c)=>mesh.quad(point(a,l,y),point(b,l,y),point(b,r,y),point(a,r,y),c);
      const inMarket=(a.x+b.x)/2>675&&(a.x+b.x)/2<723&&(a.z+b.z)/2>671&&(a.z+b.z)/2<790;
      band(-6.9,6.9,.041,'b9afa7');band(-5.3,5.3,.056,inMarket?'9f9388':'83848c');
      for(const side of [-1,1]) band(side*3.1-.11,side*3.1+.11,.091,paint);
      const nx=dx/len,nz=dz/len;
      for(let distance=3;distance<len-2;distance+=8.2){
        const x=a.x+nx*distance,z=a.z+nz*distance;
        const p=(u,v)=>[x+nx*u-nz*v,.095,z+nz*u+nx*v];
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  // The first short section shares the existing red Station Loop; the blue markings begin at the split.
  road(marketStreetPath.slice(1));road(marketAccess);
}
