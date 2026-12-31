'use strict';

// Compressed southern city centre, with a canal crossing between Wagenstraat and Hollands Spoor.
const hsBounds=[{left:900,right:1210,north:480,south:815},{left:820,right:900,north:535,south:575}];
const hsStart={x:1035,z:366,heading:Math.atan2(7,-25)};
const hsAnchors=[
  [1035,366],[1042,391],[1057,415],[1057,445],[1057,475],[1035,496],[1008,504],[981,504],
  [961,522],[961,550],[961,578],[961,589],[961,610],[961,632],[981,650],[1000,665],[1000,694],
  [1000,716],[1015,739],[1045,739],[1075,739],[1104,727],[1130,705],[1130,675],[1130,646],
  [1130,621],[1130,588],[1100,580],[1070,580],[1040,580],[1010,570],[985,548],[961,548],
  [931,548],[901,548],[873,548],[841,535],[841,507],[841,475],[839,443],[837,410],[837,385],
  [842,373],[872,373],[897,373],[922,373],[945,381],[966,398],[990,398],[1015,385],[1035,366]
];
const hsStreetPath=hsAnchors.slice(0,43);
const hsPath=[hsAnchors[0]];
for(let i=1;i<hsAnchors.length;i++){
  const [a,b]=hsAnchors[i-1],[c,d]=hsAnchors[i],count=Math.ceil(Math.hypot(c-a,d-b)/27);
  for(let j=1;j<=count;j++) hsPath.push([lerp(a,c,j/count),lerp(b,d,j/count)]);
}
const hsNames={'961,522':'Chinatown','961,578':'Wagenstraat','961,610':'Bierkade','1000,665':'Stationsbuurt',
  '1045,739':'Hollands Spoor','1130,675':'Huygenspark','842,373':'Grote Marktstraat','1035,366':'Spui'};
const hsGates=hsPath.slice(1).map(([x,z],i)=>{
  const [a,b]=hsPath[i],last=i===hsPath.length-2;
  return {x,z,heading:Math.atan2(x-a,b-z),radius:last?3.5:Math.min(4.5,Math.hypot(x-a,z-b)*.37),minY:-.35,
    ...(hsNames[[x,z]]?{name:hsNames[[x,z]]}:{}),...(last?{finishLine:true}:{})};
});
const hsSpots={
  chinatown:{name:'Chinatown',spawn:{x:961,z:506,heading:Math.PI}},
  wagenstraat:{name:'Wagenstraat',spawn:{x:961,z:553,heading:Math.PI}},
  bierkade:{name:'Bierkade',spawn:{x:1010,z:590,heading:Math.PI/2}},
  stationsbuurt:{name:'Stationsbuurt',spawn:{x:1000,z:669,heading:Math.PI}},
  huygenspark:{name:'Huygenspark',spawn:{x:1095,z:660,heading:Math.PI/2}},
  hollandsSpoor:{name:'Hollands Spoor',spawn:{x:1055,z:735,heading:Math.PI}}
};
const hsCanal={left:900,right:1210,north:600,south:620};
const hsBridges=[{left:954,right:968,north:600,south:620},{left:1123,right:1137,north:600,south:620}];
const hsKicker={x:1070,z:757,w:5.4,d:8,h:1.04,dir:-1};
hsKicker.height=z=>hsKicker.h*clamp((hsKicker.z-z)/hsKicker.d+.5,0,1)**1.55;

const hsInside=(b,x,z)=>x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;
function hsLandAt(x,z){return hsBounds.some(b=>hsInside(b,x,z));}
function hsWaterAt(x,z){return hsInside(hsCanal,x,z)&&!hsBridges.some(b=>hsInside(b,x,z));}
function hsPlace(x,z){
  if(!hsLandAt(x,z)) return null;
  if(z>=710) return 'Hollands Spoor';
  if(z>=590&&z<=634) return 'Bierkade';
  if(z>=635&&z<=704&&x>=1060&&x<=1142) return 'Huygenspark';
  if(z>=544&&z<590&&x>=938&&x<=986) return 'Wagenstraat';
  if(z<590&&x<1035) return 'Chinatown';
  return 'Stationsbuurt';
}
function hsRoadAt(x,z,radius=8){
  for(let i=1;i<hsStreetPath.length;i++){
    const [a,b]=hsStreetPath[i-1],[c,d]=hsStreetPath[i],dx=c-a,dz=d-b;
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    if(Math.hypot(x-a-dx*t,z-b-dz*t)<=radius) return true;
  }
  return false;
}
function hsSurface(x,z){
  if(hsWaterAt(x,z)) return -8;
  const r=hsKicker;
  return Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2?r.height(z):0;
}

function addStationDistrict(mesh,solids,rails,lamps){
  const paint='f58f87',stone='e1d3b9',brick='ab7662';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const box=(x,z,w,d,h,c,base=0)=>{
    trim(x,base+h/2,z,w,h,d,c);solids.push({x,z,w,d,base,top:base+h});
  };
  const hip=(x,z,w,d,y,h,ridge,c='786171')=>{
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],f=[x+w/2,y,z+d/2],g=[x-w/2,y,z+d/2];
    const p=[x-ridge/2,y+h,z],q=[x+ridge/2,y+h,z];
    mesh.quad(a,p,q,b,c);mesh.tri(b,q,f,'8a737b');mesh.quad(f,q,p,g,c);mesh.tri(g,p,a,'8a737b');
  };
  const tree=(x,z,i,scale=1)=>{
    const h=(3.1+i%3*.45)*scale;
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
    const color=['b28b7b','c5a48d','b58e7d','a59493','cdaf99'][i%5];
    box(x,z,w,d,h,color);hip(x,z,w+.65,d+.65,h,2.55,w*.55);
    const front=axis==='z'?z+face*d/2:x+face*w/2;
    for(const y of [2.4,4.7,h-1]) for(const u of [-3.6,0,3.6]){
      if(axis==='z') window(x+u,y,front,1.65,1.58,face);
      else window(front,y,z+u,1.65,1.58,face,'x');
    }
    if(axis==='z'){
      trim(x,h-.16,front,w+.2,.24,.25,stone);
      trim(x,1.12,front+face*.13,1.34,2.24,.16,'685e64');
    }else trim(front,h-.16,z,.25,.24,d+.2,stone);
    if(shop){
      const awning=['ad5c60','688d80','b59961','6b87a0'][i%4];
      if(axis==='x'){
        trim(front+face*.17,1.72,z,.19,3.2,d-.65,'6c949e');
        trim(front+face*.38,3.52,z,.70,.46,d+.2,awning);
        for(const u of [-3,0,3]) trim(front+face*.30,1.72,z+u,.17,3.1,.15,stone);
        label(shop,front+face*.48,4.1,z,face,.15,awning,'f6e1bb','x');
      }else{
        trim(x,1.73,front+face*.17,w-.65,3.2,.19,'6c949e');
        trim(x,3.51,front+face*.38,w+.2,.46,.70,awning);
        label(shop,x,4.1,front+face*.48,face,.15,awning,'f6e1bb');
      }
    }
  };
  const lantern=(x,y,z,i)=>{
    mesh.ellipsoid(x,y,z,.33,.40,.33,i%2?'d65a58':'de7061',8,5);
    trim(x,y+.4,z,.22,.11,.22,'d8bb7e');trim(x,y-.43,z,.19,.12,.19,'b99462');
    mesh.tube([x,y-.45,z],[x,y-.68,z],.035,.035,'b99462',5);
  };
  // The canal is cut out of the land surface. The two bridges remain open for the entire width.
  rect(900,1210,480,600,-.02,'aaa895');rect(900,1210,620,815,-.02,'aaa895');
  rect(820,900,535,575,-.02,'aaa895');
  rect(hsCanal.left,hsCanal.right,hsCanal.north,hsCanal.south,-1.38,'508a9b',1);
  for(const z of [600,620]){
    mesh.quad([900,-1.6,z],[1210,-1.6,z],[1210,0,z],[900,0,z],'a29484',0,true);
    for(let x=902;x<1210;x+=3.5) trim(x,.06,z,.09,.13,.20,'cfbaa0');
  }
  for(const [i,b] of hsBridges.entries()){
    rect(b.left,b.right,b.north,b.south,.023,'b5aca3');
    for(const side of [b.left+.35,b.right-.35]) rail('Bierkade_Bridge_'+i+'_'+side,[side,.64,b.north+.25],[side,.64,b.south-.25],'e1c8a9');
  }
  tile(900,1210,590,600);tile(900,1210,620,632);
  for(const [i,[a,b]] of [[900,952],[970,1121],[1139,1209]].entries()){
    rail('Bierkade_North_'+i,[a,.65,598.9],[b,.65,598.9],'d8cbb8');
    rail('Bierkade_South_'+i,[a,.65,621.1],[b,.65,621.1],'d8cbb8');
  }
  for(const x of [982,1018,1051,1087,1150,1185]){lamp(x,593);bench(x+3,591);}
  sign('BIERKADE',1013,591,-1);

  // Chinatown's gateways and orderly rows of small Asian-inspired shops.
  tile(930,992,511,586,'c4a99c');
  const gate=z=>{
    const x=961,red='b34d4d',gold='dcb77a',green='557e75';
    for(const side of [-1,1]){
      const p=x+side*7.4;
      box(p,z,1.02,1.02,5.05,red);
      trim(p,.28,z,1.48,.56,1.48,stone);
      for(const y of [1.0,4.75]) trim(p,y,z,1.23,.20,1.23,gold);
      trim(p,5.18,z,2.05,.41,1.28,red);
    }
    trim(x,4.98,z,15.2,.54,1.35,red);
    trim(x,5.39,z,15.7,.28,1.62,gold);
    // Two hipped glazed roofs, upturned eaves and small finials.
    hip(x,z,18,3.9,5.58,1.72,13.2,green);
    trim(x,5.62,z,18.3,.16,4.0,'c3a16d');
    hip(x,z,11.9,3.25,6.65,1.4,7.8,'51766d');
    for(const side of [-1,1]){
      const xx=x+side*8.9;
      mesh.tube([xx,5.66,z],[xx+side*.65,6.14,z],.15,.095,gold,6);
      mesh.ellipsoid(xx+side*.65,6.16,z,.18,.23,.18,gold,8,4);
      lantern(x+side*4.4,4.36,z,side===1?1:0);
    }
    label('CHINATOWN',x,5.03,z+.76,1,.20,'a9504e','f7dfb0');
    label('CHINATOWN',x,5.03,z-.76,-1,.20,'a9504e','f7dfb0');
  };
  gate(526);gate(580);
  const shops=['TOKO','NOODLES','THEE','BAKERY','RAMEN','MARKET'];
  for(let i=0;i<6;i++){
    const z=514+i*12.7;
    if(!hsRoadAt(943,z,12)) house(943,z,i,'x',1,shops[i]);
    if(!hsRoadAt(981,z,12)) house(981,z,i+2,'x',-1,shops[(i+3)%shops.length]);
  }
  for(const z of [535,544,557,568]){
    mesh.tube([950,4.9,z],[972,4.9,z],.025,.025,'6d5f64',5);
    for(let i=0;i<5;i++) lantern(952+i*4.5,4.63,z,i);
  }
  sign('WAGENSTRAAT',948,565,1);
  rail('Chinatown_Curb_Rail',[949,.60,557],[949,.60,574],'e4bf8e');
  tile(990,1027,526,557);
  sign('GED. BURGWAL',1000,545,-1);
  for(const [x,z] of [[995,535],[1015,534],[1001,554]]) {tree(x,z,x%3);bench(x+3,z);lamp(x-2,z);}
  rail('Chinatown_Plaza_Rail',[1002,.62,552],[1022,.62,552],'d6d3c7');
  for(const [x,z] of [[1004,490],[1030,516],[1045,552],[922,512],[906,566]]) if(!hsRoadAt(x,z,11)) house(x,z,x%4);

  // Narrow brick streets and a leafy Huygenspark-style square in the Stationsbuurt.
  for(let i=0;i<8;i++){
    const z=642+i*12.5;
    if(!hsRoadAt(981,z,13)) house(981,z,i,'x',1,i%3===0?'CAFE':null);
    if(!hsRoadAt(1020,z,13)) house(1020,z,i+2,'x',-1,i%4===0?'WINKEL':null);
    if(!hsRoadAt(1152,z,12)&&!urbanReservedAt(1152,z)&&!urbanRoadAt(1152,z,13)) house(1152,z,i+4,'x',-1);
  }
  for(let i=0;i<6;i++){
    const x=907+i*13;
    if(!hsRoadAt(x,641,12)) house(x,641,i,'z',1);
    if(!hsRoadAt(x,699,12)) house(x,699,i+2,'z',-1);
  }
  rect(1052,1120,639,700,.013,'8ea27c');tile(1068,1112,652,686,'c0b9ab');
  sign('HUYGENSPARK',1087,652,1);
  sign('STATIONSWEG',1008,685,-1);
  for(const [i,[x,z]] of [[1058,644],[1058,665],[1058,691],[1118,644],[1118,691],[1083,642],[1098,692]].entries()) tree(x,z,i,1.1);
  for(const [x,z] of [[1072,648],[1107,648],[1072,688],[1107,688]]){bench(x,z);lamp(x+3,z);}
  rail('Huygenspark_Manual_Ledge',[1074,.52,678],[1100,.52,678],'e5c7a6');
  box(1087,678,26,1.5,.39,'a29b9c');
  for(const x of [990,1010,1140]) for(const z of [642,674,708]) if(!hsRoadAt(x,z,8)) lamp(x,z);

  // Hollands Spoor's brick and pale-stone facade, central clock and platform canopy.
  tile(1009,1111,720,770);
  box(1055,788,47,26,12.6,brick);
  hip(1055,788,48.2,27,12.6,5.2,31,'716274');
  trim(1055,12.5,774.9,47.5,.46,.36,stone);
  for(const [i,x] of [1020,1090].entries()){
    box(x,788,23,24,9.5,'b58b70');hip(x,788,24,25,9.5,4.1,14,'796776');
    for(const y of [2.8,6.2]) for(const dx of [-7,0,7]) window(x+dx,y,775.92,2.2,2.5,-1);
    trim(x,9.4,775.86,23.2,.42,.36,stone);
    const tower=x+(i===0?-8:8);
    box(tower,776,5.8,6.2,13.2,'ad785f');hip(tower,776,6.5,7,13.2,4.0,0,'736171');
    for(const y of [4.1,8.7,12.8]) trim(tower,y,776,6.15,.28,6.55,stone);
    window(tower,9.9,772.84,1.55,2.2,-1);
  }
  for(const x of [1037,1045,1055,1065,1073]){
    window(x,7.3,774.94,2.4,3.6,-1);
    trim(x,4.55,774.84,2.45,.31,.25,stone);
  }
  for(const x of [1045,1055,1065]){
    trim(x,2.3,774.84,3.7,4.6,.24,'647c82');
    mesh.tri([x-1.85,4.6,774.70],[x+1.85,4.6,774.70],[x,5.85,774.70],stone,0,true);
  }
  // The landmark gable and clock sit above the central entrance.
  mesh.tri([1042,12.6,774.72],[1068,12.6,774.72],[1055,17.1,774.72],stone,0,true);
  mesh.ellipsoid(1055,14.2,774.51,1.60,1.60,.19,'e9d8b5',16,6);
  trim(1055,14.6,774.28,.10,.95,.07,'575b6e');trim(1055.48,14.2,774.28,.88,.10,.07,'575b6e');
  label('DEN HAAG HOLLANDS SPOOR',1055,10.4,774.63,-1,.19,'646f7b');
  trim(1055,4.65,771.2,29,.28,7.2,'788f95');trim(1055,4.94,771.2,29.6,.25,7.8,'a8b8b8');
  for(const x of [1041,1069]) box(x,768.1,.26,.26,4.5,'78868f');
  // Stylized train platforms behind the hall, with two static rails and a simple roof.
  rect(1012,1098,803,815,.026,'a09b9a');
  for(const z of [806,811]){
    for(const side of [-.65,.65]) rail('HS_Platform_Track_'+z+'_'+side,[1014,.28,z+side],[1096,.28,z+side],'d1d5d6');
    for(let x=1014;x<1098;x+=3.5) trim(x,.10,z,.35,.18,2.0,'8e7d73');
  }
  trim(1055,5.0,807,80,.40,7.5,'71838b');
  for(const x of [1017,1037,1057,1077,1093]) box(x,807,.3,.3,4.8,'78868b');
  // The front plaza doubles as a trick spot with a tram-stop rail and kicker.
  rail('HS_Stationsplein_Rail',[1019,.63,756],[1053,.63,756],'dce0db');
  for(const z of [753.4,754.9]){
    rail('HS_Tram_Track_'+z,[1085,.35,z],[1110,.35,z],'c3cdd1');
    for(let x=1086;x<1110;x+=4) trim(x,.093,z,.24,.165,.65,'88877f');
  }
  trim(1102,3.3,748.6,12,.26,3.25,'78929c');
  for(const x of [1096.5,1107.5]) box(x,748.6,.24,.24,3.15,'78878e');
  label('TRAM',1102,2.94,747.0,-1,.14,'687c88');
  const r=hsKicker,left=r.x-r.w/2,right=r.x+r.w/2;
  for(let i=0;i<12;i++){
    const a=r.z-r.d/2+i*r.d/12,b=a+r.d/12;
    mesh.quad([left,r.height(a),a],[left,r.height(b),b],[right,r.height(b),b],[right,r.height(a),a],'bd9295');
    mesh.quad([left,0,a],[left,0,b],[left,r.height(b),b],[left,r.height(a),a],'927986');
    mesh.quad([right,0,b],[right,0,a],[right,r.height(a),a],[right,r.height(b),b],'927986');
  }
  mesh.quad([left,0,r.z-r.d/2],[right,0,r.z-r.d/2],[right,r.h,r.z-r.d/2],[left,r.h,r.z-r.d/2],'927986');
  mesh.tube([left,r.h+.03,r.z-r.d/2],[right,r.h+.03,r.z-r.d/2],.053,.053,paint,6);
  for(const [x,z] of [[1016,747],[1040,766],[1081,764],[1108,763]]) {lamp(x,z);bench(x+3,z);}
  for(const [i,[x,z]] of [[1032,707],[1060,706],[1092,704],[1158,745],[920,729],[948,743],
    [1092,534],[1130,545],[1170,535],[1188,574],[1165,650],[1192,704]].entries()){
    if(!hsRoadAt(x,z,16)&&!urbanReservedAt(x,z)&&!urbanRoadAt(x,z,15)) house(x,z,i,'z',1);
  }
  // Brick-lined streets connect the old Grote Marktstraat and Spui to the new station loop.
  const parts=hsStreetPath.map(([x,z],i)=>{
    const [a,b]=hsStreetPath[Math.max(0,i-1)],[c,d]=hsStreetPath[Math.min(hsStreetPath.length-1,i+1)],len=Math.hypot(c-a,d-b);
    return {x,z,sx:-(d-b)/len,sz:(c-a)/len};
  });
  const point=(p,side,y)=>[p.x+p.sx*side,y,p.z+p.sz*side];
  for(let i=1;i<parts.length;i++){
    const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    const band=(l,r,y,c)=>mesh.quad(point(a,l,y),point(b,l,y),point(b,r,y),point(a,r,y),c);
    const china=(a.x+b.x)/2<994&&(a.z+b.z)/2>511&&(a.z+b.z)/2<590;
    band(-6.9,6.9,.040,china?'c6a69a':'b9afa7');
    band(-5.3,5.3,.055,china?'99877f':'83848c');
    for(const side of [-1,1]) band(side*3.1-.11,side*3.1+.11,.090,paint);
    const nx=dx/len,nz=dz/len;
    for(let distance=3;distance<len-2;distance+=8.2){
      const x=a.x+nx*distance,z=a.z+nz*distance;
      const p=(u,v)=>[x+nx*u-nz*v,.093,z+nz*u+nx*v];
      mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
    }
  }
}
