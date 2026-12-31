'use strict';

const promenadeEdge=-19.35;
const duneEnd=-236;
const shoreEnd=79;
const coastSeaSouth=435;
const sculptureTerrace=(x,z)=>x>=25.3&&x<=42.5&&z>=-44&&z<=-21;
const muzeeForecourt=(x,z)=>x>=61.7&&x<=74&&z>=-44.6&&z<=-31.4;
const shorePoints=[[-236,-54],[-209,-52],[-183,-50],[-151,-50],[-123,-45],[-102,-42],[-68,-41],[-40,-40],[-8,-43],[33,-47],[58,-49],[68,-46],[74,-36],[shoreEnd,-21]];
const beachRampCenters=[-124,39];
const beachRampWidth=5.6;
const quayEnd=-65;
const quayCenter=x=>95+(-17-x)*.21+Math.max(0,-41-x)*.14;
const harborYardEnd=x=>122-Math.max(0,x-43)*.67;
const roofDistrict={left:57.5,right:146,north:77,south:132};
const roofDeck={north:87,south:99,height:3.1,rise:63,west:77,lip:100,landing:104.5,east:128,exit:142};
const roofDescent={
  name:'Haven Yard Descent',spawn:{x:89,z:90.25,heading:-Math.PI/2},jumpX:82.5,
  railName:'Haven_Rail_Descent',points:[[77.9,3.78,90.25],[63.6,.79,90.25]]
};
const roofDescentAt=(x,z)=>x>=63.5&&x<=91&&Math.abs(z-roofDescent.spawn.z)<1.9;
const freightLine={
  name:'Haven Freight Line',spawn:{x:96,z:114,heading:Math.PI/2},ollieX:103.3,
  railName:'Haven_Freight_Rail',start:109,end:116,height:.35,paint:'ffd700'
};
const freightLineAt=(x,z)=>x>=94&&x<=128&&z>=111&&z<=117;
const harborRoofLink=(x,z)=>x>=99&&x<=108&&z>=62&&z<=78;
const roofGround=(x,z)=>x>=roofDistrict.left&&x<=roofDistrict.right&&z>=roofDistrict.north&&z<=roofDistrict.south;
function roofHeight(x,z){
  const {north,south,height,rise,west,lip,landing,east,exit}=roofDeck;
  if(z<north||z>south||x<=rise||x>=exit||(x>lip&&x<landing)) return 0;
  return height*Math.min(clamp((x-rise)/(west-rise),0,1),clamp((exit-x)/(exit-east),0,1));
}
const dunePathCenter=z=>4+.0048*(Math.min(z,-174)+174)**2;
const duneBank={
  name:'Oostduinpark Dune Bank',spawn:{x:-4,z:-194,heading:Math.PI},
  start:-188,end:-184.5,width:2.6,height:.45,paint:'ffbb77'
};
const duneBankAt=(x,z)=>Math.abs(x-duneBank.spawn.x)<=2.9&&z>=-195&&z<=-173.5;
const parkLake=[[-14,107,0],[-9,105,4],[-3,104,8],[6,107,10.8],[17,109,10.9],[27,111,9.3],[35,113,6.1],[41,114,0]];
const parkBridgeZ=24;
const parkBridgeEnds=[94,128];
const bridgeHeight=x=>.68*Math.min(clamp((x-parkBridgeEnds[0])/7,0,1),clamp((parkBridgeEnds[1]-x)/7,0,1));
const pondBridgeRail={name:'Westbroekpark_Bridge_Rail',start:109,end:120,z:22.35,rise:.36};
const hartBowl={x:-33,z:54,rx:7.7,rz:10.1,deckX:11.2,deckZ:11.8,rim:1.38,depth:2.43,
  base:-1.43,bowlColor:'a4c4bf',wallColor:'b5cfc4',deckColor:'d3a28c'};
const megaBowl={x:113,z:-203,rx:11.0,rz:14.5,deckX:15,deckZ:17.2,rim:0,depth:3.75,
  base:-3.75,bowlColor:'ad96c0',wallColor:'c1a8ca',deckColor:'9887a8'};
const megaBounds={left:58,right:143,north:-231,south:-157};
const megaFlow={
  name:"Beginner North Sea Flow",left:megaBounds.right,right:166,north:-202,south:-160,
  spawn:{x:155,z:-161,heading:0},
  ramp:{z:-172,width:4,length:5,height:0.75},
  rail:{name:'North_Sea_Flow_Rail',entryZ:-175.9,length:6,height:0.3},
  pavement:"d3d3d3",paint:"ffcc00"
};
const megaFlowAt=(x,z)=>x>megaFlow.left&&x<=megaFlow.right&&z>=megaFlow.north&&z<=megaFlow.south;
const megaBanks={
  name:'North Sea Wavebanks',left:megaFlow.left,right:megaFlow.right,north:-241,south:megaFlow.north,
  spawn:{x:155,z:-234.5,heading:Math.PI},
  rollers:[
    {z:-225,length:8,width:5,height:.6},
    {z:-212,length:10,width:5.5,height:.8}
  ]
};
const megaBanksAt=(x,z)=>x>megaBanks.left&&x<=megaBanks.right&&z>=megaBanks.north&&z<megaBanks.south;
const megaBankAt=(x,z)=>megaBanks.rollers.find(
  bank=>Math.abs(x-megaBanks.spawn.x)<bank.width/2&&Math.abs(z-bank.z)<bank.length/2);
function megaBankHeight(x,z,bank){
  const across=Math.abs(x-megaBanks.spawn.x);
  const side=clamp((bank.width/2-across)/.85,0,1);
  const t=clamp(.5+(z-bank.z)/bank.length,0,1);
  return bank.height*Math.sin(Math.PI*t)**2*side*side*(3-2*side);
}
// Gemma's Sunset Slide layout, checked against the existing Mega Park surface.
const sunsetSlide={
  name:"Sunset Slide",left:120,right:136,north:-185,south:-159,
  spawn:{x:132,z:-161,heading:0},
  ramp:{z:-168,width:4,length:6,height:0.6},
  rail:{name:'Sunset_Slide_Rail',startZ:-172.4,length:6,height:0.5},
  pavement:"4a4a4a",paint:"ffcc00"
};
const sunsetSlideAt=(x,z)=>x>=sunsetSlide.left&&x<=sunsetSlide.right&&z>=sunsetSlide.north&&z<=sunsetSlide.south;
const megaLinkCenter=x=>-205+(x-19)*.105;
const megaPark=(x,z)=>megaFlowAt(x,z)||megaBanksAt(x,z)||
  (x>=megaBounds.left&&x<=megaBounds.right&&z>=megaBounds.north&&z<=megaBounds.south);
const megaLink=(x,z)=>(x>=17&&x<=60&&Math.abs(z-megaLinkCenter(x))<=4.2)||
  (x>=58&&x<=67&&z>=-160&&z<=-152);
const southBounds={left:promenadeEdge,right:66,north:145,south:222};
const boardwalkLine={
  name:'Zuiderstrand Boardwalk Line',spawn:{x:-14.4,z:183,heading:Math.PI},
  ollieZ:190.3,railName:'Zuiderstrand_Boardwalk_Rail',start:196,end:203,height:.35,paint:'76e4d7'
};
const boardwalkLineAt=(x,z)=>Math.abs(x-boardwalkLine.spawn.x)<=2.9&&z>=180&&z<=218;
const southCoast=[[145,-41],[155,-47],[183,-50],[208,-56],[222,-53]];
const harborCrossing=(x,z)=>Math.abs(x-52.5)<=3.35&&z>=111&&z<=153;
const crossingY=z=>.87*Math.min(clamp((z-111)/10,0,1),clamp((153-z)/10,0,1));
const pumpTrack={x:13,z:187,rx:16.5,rz:21};
const pumpPoint=(angle,radius)=>[pumpTrack.x+Math.cos(angle)*pumpTrack.rx*radius,pumpTrack.z+Math.sin(angle)*pumpTrack.rz*radius];
const pumpRadius=(x,z)=>Math.hypot((x-pumpTrack.x)/pumpTrack.rx,(z-pumpTrack.z)/pumpTrack.rz);
const pumpAngle=(x,z)=>Math.atan2((z-pumpTrack.z)/pumpTrack.rz,(x-pumpTrack.x)/pumpTrack.rx);
const wheelSite={x:-112,y:10,z:-99,axis:normalize([2.6,0,7.55])};
const inPumpTrack=(x,z)=>Math.abs(x-pumpTrack.x)<21&&Math.abs(z-pumpTrack.z)<27&&Math.abs(pumpRadius(x,z)-1)<.23;
const pumpHeight=(x,z)=>{
  const radius=pumpRadius(x,z), angle=pumpAngle(x,z);
  const crest=.15+.66*(.5+.5*Math.sin(angle*10+.9))**1.65;
  return crest*clamp(1-Math.abs(radius-1)/.23,0,1)**1.4;
};
const zuiderstrandCircuit={
  progressAt:pumpAngle,offset:(x,z)=>pumpRadius(x,z)-1,point:(angle,offset)=>pumpPoint(angle,1+offset),
  lookahead:.27,lane:.12,limit:.19,
};
const arenaRadius=angle=>1+.112*Math.cos(angle*3+.4)+.034*Math.sin(angle*5);
const arenaCircuit={
  angle:(x,z)=>Math.atan2(z/51,x/65),
  progressAt:(x,z)=>arenaCircuit.angle(x,z),
  offset:(x,z)=>Math.hypot(x/65,z/51)-arenaRadius(arenaCircuit.angle(x,z)),
  point(angle,offset=0){
    const radius=arenaRadius(angle)+offset;
    return [65*radius*Math.cos(angle),51*radius*Math.sin(angle)];
  },
  lookahead:.092,lane:.094,limit:.142,
};
function arenaHeight(x,z){
  const angle=arenaCircuit.angle(x,z);
  const side=Math.abs(arenaCircuit.offset(x,z));
  if(side>.214) return 0;
  const wave=.5+.5*Math.cos((angle+Math.PI/2)*28+.40*Math.sin(angle*3));
  const rollers=wave**1.55*(1.14+.24*Math.cos(angle*4));
  return .11+rollers*(1-.38*(side/.214)**1.8)+2.35*(side/.214)**3;
}
function makePumpArena(){
  const mesh=new Mesh(), shadows=new Mesh(), lightPools=new Mesh(), lamps=[];
  mesh.flat(20,0,265,280,-.13,'c8a980');
  mesh.flat(-226,0,227,470,-.44,'5d9bb4',1);
  mesh.flat(0,0,112,86,-.10,'919d78');
  const point=(angle,side,lift=0)=>{
    const [x,z]=arenaCircuit.point(angle,side);
    return [x,arenaHeight(x,z)+lift,z];
  };
  const widths=[-.212,-.178,-.151,-.122,-.081,-.04,0,.04,.081,.122,.151,.178,.212];
  const colors=['729bb1','77a9a0','a887a7','72a2ad'];
  const slices=420;
  for(let i=0;i<slices;i++){
    const a=-Math.PI/2+i*tau/slices,b=a+tau/slices;
    const start=widths.map(width=>point(a,width)),end=widths.map(width=>point(b,width));
    for(let j=0;j<widths.length-1;j++){
      const shoulder=j<3||j>8;
      const color=shoulder?(j===2||j===9?'eed6a6':'b58d83'):colors[Math.floor(i/slices*colors.length)];
      mesh.quad(start[j],end[j],end[j+1],start[j+1],color);
    }
    for(const j of [0,widths.length-1]){
      const [x,y,z]=start[j],[endX,endY,endZ]=end[j];
      mesh.quad([x,-.12,z],[x,y,z],[endX,endY,endZ],[endX,-.12,endZ],'997b77');
    }
    if(i%6<3){
      for(const lane of [-.117,.117]) mesh.quad(point(a,lane-.004,.026),point(b,lane-.004,.026),
        point(b,lane+.004,.026),point(a,lane+.004,.026),'fff1c8');
    }
    if(i%7!==0) continue;
    for(const side of [-.21,.21]){
      const railEnd=a+tau*7/slices,top=point(a,side,.78);
      mesh.tube(point(a,side),top,.061,.061,'66556c',5);
      mesh.tube(top,point(railEnd,side,.78),.048,.048,'e7b895',5);
    }
  }
  // Start line and four arches make each sector easy to read at riding speed.
  const startAngle=-Math.PI/2;
  for(let i=0;i<2;i++) for(let j=0;j<12;j++){
    const a=startAngle+i*.016,b=a+.016,left=-.138+j*.023,right=left+.023;
    mesh.quad(point(a,left,.033),point(b,left,.033),point(b,right,.033),point(a,right,.033),
      (i+j)%2?'433552':'fff0c8');
  }
  for(const [i,angle] of [startAngle,0,Math.PI/2,Math.PI].entries()){
    const a=point(angle,-.21),b=point(angle,.21),y=Math.max(a[1],b[1])+3.4;
    const [ax,,az]=a,[bx,,bz]=b, color=['e09979','6a93a6','9d739d','6b9f8c'][i];
    mesh.tube(a,[ax,y,az],.23,.16,color,8);
    mesh.tube(b,[bx,y,bz],.23,.16,color,8);
    mesh.tube([ax,y,az],[bx,y,bz],.28,.28,color,8);
    for(const [x,z] of [[ax,az],[bx,bz]]){
      lamps.push([x,y-.14,z]);
      mesh.ellipsoid(x,y-.13,z,.16,.17,.16,'ffe5b6',8,5);
    }
  }
  for(let i=0;i<22;i++){
    const angle=i*tau/22,[x,z]=arenaCircuit.point(angle,.35);
    const color=i%2?'b2a570':'a5a27c';
    mesh.ellipsoid(x,-.3,z,4.2,1.1+(i%4)*.36,5.2,color,9,5);
  }
  const none=()=>false, empty=()=>[];
  return {
    arena:true,mesh,shadows,lightPools,lamps,murals:[],rails:[],ramps:[],surface:arenaHeight,
    nearbySolids:empty,cameraSolids:empty,district:()=>2,pumpTrack:(x,z)=>Math.abs(arenaCircuit.offset(x,z))<.192,
    bowlAt:none,bowlSpot:none,pier:none,bridge:none,harbor:none,
  };
}
const bowlRadius=(b,x,z)=>Math.hypot((x-b.x)/b.rx,(z-b.z)/b.rz);
const transitionY=(b,radius)=>b.rim-b.depth+b.depth*clamp((radius-.33)/.67,0,1)**2.12;
const bowlDeck=(b,x,z)=>Math.abs(x-b.x)<=b.deckX&&Math.abs(z-b.z)<=b.deckZ;
const hartEntry=(x,z)=>x>=-22&&x<=-17.7&&Math.abs(z-54)<=2.65;
const hartSandAccess=(x,z)=>Math.abs(x+33)<=2.4&&z>=34.8&&z<=42.2;
const curveX=(points,z)=>{
  const i=points.findIndex(([zz])=>zz>z);
  if(i<0) return points.at(-1)[1];
  if(i===0) return points[0][1];
  const [a,x]=points[i-1],[b,x2]=points[i];
  return lerp(x,x2,(z-a)/(b-a));
};
const shoreX=z=>curveX(shorePoints,z);
const southShore=z=>curveX(southCoast,z);
const signLetters={
  A:['010','101','111','101','101'], B:['110','101','110','101','110'], D:['110','101','101','101','110'],
  E:['111','100','110','100','111'], G:['111','100','101','101','111'], K:['101','101','110','101','101'],
  F:['111','100','110','100','100'], H:['101','101','111','101','101'], I:['111','010','010','010','111'],
  L:['100','100','100','100','111'], M:['101','111','111','101','101'], N:['101','111','111','111','101'], O:['111','101','101','101','111'],
  P:['110','101','110','100','100'], R:['110','101','110','101','101'],
  S:['111','100','111','001','111'], T:['111','010','010','010','010'], U:['101','101','101','101','111'],
  V:['101','101','101','101','010'], W:['101','101','111','111','101'], Z:['111','001','010','100','111']
};
function lakeEdge(z,side){
  const i=parkLake.findIndex(([zz])=>zz>z);
  if(i<1) return i===0?parkLake[0][1]:parkLake.at(-1)[1];
  const [a,x,w]=parkLake[i-1],[b,x2,w2]=parkLake[i];
  return lerp(x+side*w,x2+side*w2,(z-a)/(b-a));
}

function addTransitionBowl(mesh,bowl,triangles){
  const {x,z,rx,rz,rim,base,deckX,deckZ}=bowl;
  const point=(angle,radius,y=transitionY(bowl,radius))=>
    [x+Math.cos(angle)*rx*radius,y,z+Math.sin(angle)*rz*radius];
  const edge=angle=>{
    const sx=Math.cos(angle)*rx, sz=Math.sin(angle)*rz;
    return point(angle,Math.min(deckX/Math.abs(sx),deckZ/Math.abs(sz)),rim-.006);
  };
  const floor=(a,b,c,color)=>{
    mesh.tri(a,b,c,color);
    if(triangles) triangles.push(...a,...b,...c);
  };
  const angles=Array.from({length:44},(_,i)=>i*tau/44);
  for(const [a,b] of [[deckX,deckZ],[-deckX,deckZ],[-deckX,-deckZ],[deckX,-deckZ]]){
    angles.push((Math.atan2(b/rz,a/rx)+tau)%tau);
  }
  angles.sort((a,b)=>a-b);
  for(let i=0;i<angles.length;i++){
    const a=angles[i],b=angles[(i+1)%angles.length];
    for(let j=0;j<12;j++){
      const r=j/12,t=(j+1)/12;
      const color=j>=11?'77aaa8':j>=7?bowl.wallColor:bowl.bowlColor;
      const inner=point(a,r), outer=point(b,t);
      if(j>0) floor(inner,point(b,r),outer,color);
      floor(inner,outer,point(a,t),color);
    }
    const aEdge=edge(a),bEdge=edge(b);
    mesh.quad(point(a,1,rim-.005),point(b,1,rim-.005),bEdge,aEdge,bowl.deckColor);
    mesh.quad(aEdge,bEdge,[bEdge[0],base,bEdge[2]],[aEdge[0],base,aEdge[2]],'a47475');
    mesh.tube(point(a,1,rim+.019),point(b,1,rim+.019),.044,.044,'ffddba',5);
  }
}

function makeWheelMotion(){
  const wheelDetail=segments=>{
    const mesh=new Mesh(),point=i=>[8*Math.cos(i*tau/segments),8*Math.sin(i*tau/segments),0];
    for(let i=0;i<segments;i++){
      mesh.tube(point(i),point(i+1),.115,.115,i%4?'fac2a9':'fff1c1',5);
      if(i%2===0) mesh.tube([0,0,0],point(i),.047,.047,'eab3a4',5);
    }
    return mesh;
  };
  const cabins=['af749c','efaf85'].map(color=>{
    const mesh=new Mesh();
    mesh.box(0,-.55,0,.76,.72,.68,color);
    mesh.box(0,-.91,0,.83,.11,.73,'6d526f');
    mesh.box(.39,-.40,0,.05,.33,.53,'ffddaf');
    mesh.box(-.20,-.39,.35,.32,.30,.05,'ffdbab');
    return mesh;
  });
  return {far:wheelDetail(16),near:wheelDetail(28),cabins};
}

function appendSceneryMotion(mesh,world,camera,clock,quality){
  if(world.arena||world.yantai||world.tram||world.duindorp) return;
  const eye=camera.eye,toward=normalize(minus(camera.target,eye));
  const wheelDelta=[wheelSite.x-eye[0],wheelSite.y-eye[1],wheelSite.z-eye[2]],range=Math.hypot(...wheelDelta);
  if(range<258&&dot(toward,wheelDelta)>range*.28){
    const {x,y,z,axis}=wheelSite, wheel=world.motion.wheel;
    const spin=clock*.139,cos=Math.cos(spin),sin=Math.sin(spin);
    const lightweight=quality==='low'||range>135;
    mesh.addModel((lightweight?wheel.far:wheel.near).data,(u,v)=>{
      const offset=u*cos-v*sin;
      return [x+offset*axis[0],y+u*sin+v*cos,z+offset*axis[2]];
    });
    for(let i=0;i<12;i++){
      const angle=i*tau/12+spin,offset=8*Math.cos(angle),height=8*Math.sin(angle);
      const cabin=wheel.cabins[i%2];
      mesh.addModel(cabin.data,(u,v,w)=>[x+offset*axis[0]+u,y+height+v,z+offset*axis[2]+w]);
    }
  }
  for(const [x,y,z,color] of world.motion.flags){
    if(Math.hypot(x-eye[0],z-eye[2])>110) continue;
    const point=(u,height)=>[x+u,y+height+Math.sin(clock*4+u*4+z)*u*.10,
      z+Math.sin(clock*3.4+u*5+z)*u*.24];
    for(let i=0;i<5;i++){
      const a=i/5,b=(i+1)/5;
      mesh.quad(point(a,0),point(a,-.52),point(b,-.52),point(b,0),i===2?'ffe2b7':color,0,true);
    }
  }
  for(const bay of [-137,-65,38,172]){
    if(Math.abs(bay-eye[2])>135||eye[0]>82) continue;
    const count=quality==='low'?2:4;
    for(let i=0;i<count;i++){
      const angle=clock*.24+i*.22+bay;
      const x=-45+Math.sin(angle)*27+i*3.1,z=bay+Math.cos(angle)*25+i*1.9;
      const y=8.5+Math.sin(angle*2+i)*1.25+i*.43, wing=Math.sin(clock*4.5+i*.86)*.38;
      const back=[x,y-.08,z+.34],nose=[x,y,z-.32];
      for(const side of [-1,1]){
        const elbow=[x+side*.44,y+.13,z],tip=[x+side*.89,y+wing,z+.14];
        mesh.tri(nose,elbow,back,'fae1cf',0,true);
        mesh.tri(elbow,tip,back,'fff0d4',0,true);
        mesh.tri(tip,[x+side*.65,y+wing*.68,z+.12],[x+side*.81,y+wing,z+.24],'75657e',0,true);
      }
    }
  }
}

const plazaRailName='plaza-straight';
function makeRail(points,name){
  let length=0;
  const segments=points.slice(1).map((to,i)=>{
    const from=points[i], dx=to[0]-from[0], dz=to[2]-from[2];
    const distance=Math.hypot(dx,dz);
    const segment={from,to,offset:length,length:distance,dx:dx/distance,dz:dz/distance};
    length+=distance;
    return segment;
  });
  return {name,segments,length};
}

function makeWorld(){
  const mesh=new Mesh(), shadows=new Mesh(), solids=[], ramps=[], rails=[];
  const bowls=[hartBowl,megaBowl,treubBowl,delftBowl,wassBowl,wlBowl,hkBowl];
  const hartBowlTriangles=[];
  const flags=[], murals=[], lampSites=[];
  const castShadow=(x,z,w,d,height)=>{
    const dx=Math.min(9.6,height*.71),dz=Math.min(8.7,height*.57);
    const left=x-w/2,right=x+w/2,near=z-d/2,far=z+d/2,y=.002;
    const corners=[[left,y,near],[left,y,far],[left+dx,y,far+dz],[right+dx,y,far+dz],
      [right+dx,y,near+dz],[right,y,near]];
    for(let i=1;i<corners.length-1;i++) shadows.tri(corners[0],corners[i],corners[i+1],'493958',-1,true);
  };
  const block=(x,z,w,d,h,c,base=0)=>{
    mesh.box(x,base+h/2,z,w,h,d,c);
    solids.push({x,z,w,d,top:base+h,base});
    if(base===0&&h>=.4) castShadow(x,z,w,d,h);
  };
  const b=(...args)=>mesh.box(...args);
  const f=(...args)=>mesh.flat(...args);
  const pave=(left,right,north,south,c,y=-.044)=>f((left+right)/2,(north+south)/2,right-left,south-north,y,c);
  const u=(...args)=>mesh.tube(...args);
  const ball=(...args)=>mesh.ellipsoid(...args);
  const paintWall=(x,z,width,height,base,file,color)=>{
    const trim=.22, face=x+.29, left=z+width/2, right=z-width/2;
    const bottom=base+trim, top=bottom+height;
    block(x,z,.56,width+trim*2,height+trim*2,color,base);
    b(x,top+trim,z,.72,.15,width+trim*3,'edb68d');
    murals.push({file,data:[
      face,top,left,0,0, face,bottom,left,0,1, face,bottom,right,1,1,
      face,top,left,0,0, face,bottom,right,1,1, face,top,right,1,0
    ]});
  };
  let seed=9109;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};

  // The shoreline widens toward the dunes and bends into the harbor mouth.
  f(9.825,-45,58.35,258,-.045,'e9b7ac');
  const wallCuts=[duneEnd,-105,-93,shoreEnd,51.35,56.65,...beachRampCenters.flatMap(z=>[z-beachRampWidth/2,z+beachRampWidth/2])].sort((a,b)=>a-b);
  const wallOpening=z=>Math.abs(z+99)<6||Math.abs(z-54)<2.65||beachRampCenters.some(center=>Math.abs(z-center)<beachRampWidth/2);
  for(let i=1;i<wallCuts.length;i++){
    const a=wallCuts[i-1], c=wallCuts[i], mid=(a+c)/2;
    if(!wallOpening(mid)) b(-19.66,-.76,mid,.62,1.51,c-a,'c28383');
  }
  for(const z of beachRampCenters){
    const a=z-beachRampWidth/2,c=z+beachRampWidth/2;
    mesh.quad([-29,-1.43,a],[-29,-1.43,c],[promenadeEdge,0,c],[promenadeEdge,0,a],'d1988c');
    for(const edge of [a,c]){
      mesh.quad([-29,-1.43,edge],[promenadeEdge,-1.43,edge],[promenadeEdge,0,edge],[-29,-1.43,edge],'9e7079');
      u([-29,-.92,edge],[promenadeEdge,.52,edge],.045,.045,'d59383',5);
    }
    f(-18.75,z,1.2,beachRampWidth,-.014,'ffcb97');
  }
  f(-14.6,-45,7.1,258,-.025,'bb686e');
  f(-18.24,-45,.32,258,-.019,'ffe0b5');
  f(-10.96,-45,.23,258,-.019,'ffdbbc');
  f(-7.3,-45,5,258,-.028,'f4c4a8');
  for(let z=-173;z<85;z+=7){
    f(-14.6,z,.13,3.8,-.012,'ffd1a3');
    f(12,z,41,.038,-.014,'cf918c');
  }
  for(let z=-171;z<82;z+=2.2){
    for(let i=0;i<5;i++){
      const x=-9.2+i*.92;
      f(x,z+(i%2)*1.1,.88,2.14,-.024,(i+Math.round(z))%3?'e5ae9e':'edbaa4');
    }
  }
  for(let x=-437;x< -57;x+=4) for(let z=-325;z<235;z+=5){
    f(x+2,z+2.5,4,5,-1.63,'407b94',1);
  }
  for(let x=-437;x< -57;x+=8) for(let z=235;z<coastSeaSouth;z+=8){
    const end=Math.min(-57,x+8);
    f((x+end)/2,z+4,end-x,8,-1.63,'407b94',1);
  }
  const shorelineStrip=(a,c,left,right,y,color,water=0)=>{
    mesh.quad([left(a),y,a],[left(c),y,c],[right(c),y,c],[right(a),y,a],color,water);
  };
  for(const [a,c] of [[-325,duneEnd],[shoreEnd,southBounds.north],[southBounds.south,coastSeaSouth]]){
    for(let z=a;z<c;z+=4) shorelineStrip(z,Math.min(c,z+4),()=>-57,()=>promenadeEdge,-1.63,'407b94',1);
  }
  for(let i=1;i<shorePoints.length;i++){
    const a=shorePoints[i-1][0], c=shorePoints[i][0];
    for(let z=a;z<c;z+=4){
      const end=Math.min(c,z+4);
      shorelineStrip(z,end,()=>-57,shoreX,-1.63,'407b94',1);
      shorelineStrip(z,end,zz=>shoreX(zz)-1.4,shoreX,-1.626,'c1aaa4',3);
      shorelineStrip(z,end,shoreX,()=>promenadeEdge,-1.45,'eabb91');
      shorelineStrip(z,end,shoreX,zz=>shoreX(zz)+2.35,-1.447,'cb9b89');
    }
  }
  for(let i=1;i<southCoast.length;i++){
    const a=southCoast[i-1][0],c=southCoast[i][0];
    for(let z=a;z<c;z+=4){
      const end=Math.min(c,z+4);
      shorelineStrip(z,end,()=>-57,southShore,-1.63,'407b94',1);
      shorelineStrip(z,end,zz=>southShore(zz)-1.4,southShore,-1.625,'c1aaa4',3);
      shorelineStrip(z,end,southShore,()=>promenadeEdge,-1.45,'e1bc99');
    }
  }
  for(let i=0;i<180;i++){
    const z=duneEnd+random()*303,x=lerp(shoreX(z)+1,promenadeEdge,random());
    f(x,z,.1+random()*.65,.05+random()*.13,-1.437,i%3?'e3a778':'ffca99');
  }

  // Cloud banks in a lavender sky, and distant dunes.
  for(let i=0;i<24;i++){
    const x=-195+(i%8)*51,z=-217-Math.floor(i/8)*57;
    const y=19+random()*25;
    for(let j=0;j<4;j++) ball(x+j*5,y+Math.sin(j)*1.5,z,8+j,1.7+j*.24,3,i%2?'fca3a9':'f8afb0',8,3);
  }
  for(let i=0;i<19;i++){
    const x=-14+i*6,z=-253-random()*16,height=2+random()*3;
    // The original distant dune backdrop must not sit inside the new rideable northern terrain.
    if(x+8<northCoastLink.left) ball(x,-1,z,8,height,12,'a89791',8,4);
  }

  function lamp(x,z){
    lampSites.push([x,z]);
    u([x,0,z],[x,4.0,z],.081,.055,'543a59',6);
    b(x,3.97,z,.8,.14,.12,'543a59');
    for(const side of [-.38,.38]){
      ball(x+side,3.87,z,.18,.12,.17,'ffda9d',8,4);
      b(x+side,4.02,z,.3,.065,.28,'68435a');
    }
    f(x+.65,z+1,.13,2.1,-.005,'c4898c');
  }
  function sign(label,x,y,z,side,accent='3d5367'){
    const cell=.115, width=(label.length*4-1)*cell;
    b(x,y,z,side?.19:width+.44,.92,side?width+.44:.19,accent);
    const facing=side===-1?-1:1;
    const point=(offset,cy)=>side?[x+facing*.102,cy,z-facing*offset]:[x+offset,cy,z-.102];
    for(let i=0;i<label.length;i++){
      const pixels=signLetters[label[i]];
      if(!pixels) continue;
      for(let row=0;row<5;row++) for(let col=0;col<3;col++){
        if(pixels[row][col]==='0') continue;
        const left=-width/2+(i*4+col)*cell, top=y+.285-row*cell;
        mesh.quad(point(left,top),point(left,top-cell*.89),point(left+cell*.9,top-cell*.89),
          point(left+cell*.9,top),'ffe2b7',0,true);
      }
    }
  }
  function bench(x,z){
    block(x,z,1.18,3,.44,'6e5265');
    for(let j=0;j<4;j++) b(x-.5+j*.33,.46,z,.27,.12,3.2,'ad654e');
    b(x+.56,.8,z,.12,.41,3.2,'bf7959');
  }
  function rail(x,z,length,y,alongX=false,name){
    const from=[x-(alongX?length/2:0),y,z-(alongX?0:length/2)];
    const to=[x+(alongX?length/2:0),y,z+(alongX?0:length/2)];
    u(from,to,.073,.073,'f1a37f',7);
    for(const t of [.09,.5,.91]){
      const p=from.map((n,i)=>lerp(n,to[i],t));
      u([p[0],0,p[2]],p,.054,.054,'745062',6);
    }
    rails.push(makeRail([from,to],name));
  }
  function ramp(x,z,w,d,h,dir){
    const height=zz=>h*clamp((zz-z)/d*dir+.5,0,1)**1.55;
    ramps.push({x,z,w,d,h,dir,height});
    castShadow(x,z+dir*d*.30,w,d*.39,h);
    const edge=x-w/2, far=x+w/2;
    for(let i=0;i<12;i++){
      const a=z-d/2+i*d/12,c=a+d/12, ya=height(a),yc=height(c);
      mesh.quad([edge,ya,a],[edge,yc,c],[far,yc,c],[far,ya,a],i%4?'b0759a':'bb83a9');
      mesh.quad([edge,0,a],[edge,0,c],[edge,yc,c],[edge,ya,a],'643f72');
      mesh.quad([far,ya,a],[far,yc,c],[far,0,c],[far,0,a],'784a7d');
      if(i%3===0) u([edge,ya+.035,a],[far,ya+.035,a],.023,.023,'edc7be',4);
    }
    const lip=z+dir*d/2;
    mesh.quad([edge,0,lip],[far,0,lip],[far,h,lip],[edge,h,lip],'864a72');
    u([edge,h+.04,lip],[far,h+.04,lip],.055,.055,'ffd3a0',6);
  }

  for(let z=-162;z<80;z+=15){
    lamp(-9.8,z);
    const benchZ=z+5;
    if(Math.abs(benchZ+99)>12&&Math.abs(benchZ-54)>5&&
       beachRampCenters.every(center=>Math.abs(center-benchZ)>4.4)) bench(-18.6,benchZ);
  }
  for(let z=duneEnd+2;z<71;z+=3.8){
    if(wallOpening(z-1.95)||wallOpening(z+1.95)||wallOpening(z)) continue;
    b(-19.8,.34,z,.22,.71,.18,'754f67');
    b(-19.8,.64,z,.13,.09,3.86,'a46b79');
  }
  f(11,-24,31,49,-.013,'db9a99');
  f(11,-24,30,48,-.008,'e1a1a1');
  for(const x of [-3.6,25.6]) f(x,-24,.24,47,-.004,'ffe1b4');
  for(const z of [-46,-1]) f(11,z,29.3,.19,-.003,'ffe1b4');
  for(let z=-43;z<0;z+=4) for(const x of [-1.4,8.1,19.5,24.7]){
    f(x,z,.075,2.15,-.002,'eec0ac');
  }
  for(let i=0;i<94;i++){
    const x=-3+random()*27,z=-47+random()*46;
    f(x,z,.085+random()*.31,.018+random()*.039,-.002,i%2?'e7ada7':'d9949b');
  }
  ramp(3,-22,5.8,7.8,1.81,-1);
  ramp(15,-31,7,9,2.75,-1);
  ramp(15,-10,7,8,2.15,1);
  ramp(22,-40,5,7,1.55,1);
  rail(3,-34,9,.81,false,plazaRailName);
  rail(23,-22,9,.73);
  rail(9,-12,5.5,.64,true);
  block(19,-44,7,2.3,.46,'b684a3');
  block(24,-12,1.5,5,.55,'a778a0');

  // Kurhaus-inspired frontage, original simplified silhouette.
  function facade(x,z,w,d,h,rows){
    block(x,z,w,d,h,'efba99');
    for(let floor=0;floor<rows;floor++){
      const y=1.65+floor*2.35;
      b(x,y-1.09,z,w+.45,.15,d+.46,'ffe0b1');
      for(let dx=-w/2+1;dx<w/2-.55;dx+=2.05){
        b(x+dx,y,z+d/2+.065,.92,1.43,.2,'ffe0b5');
        b(x+dx,y+.02,z+d/2+.19,.59,1.12,.06,'67526f');
        b(x+dx,y+.04,z+d/2+.23,.045,1.07,.025,'f4c69f');
        const xx=x+dx;
        b(xx,y,z-d/2-.1,.85,1.42,.25,'8c6479');
      }
      for(let dz=-d/2+1;dz<d/2-.55;dz+=2.05){
        b(x-w/2-.05,y,z+dz,.22,1.43,.98,'ffd7a9');
        b(x-w/2-.19,y+.02,z+dz,.06,1.1,.60,'775276');
        b(x-w/2-.23,y+.02,z+dz,.025,1.09,.043,'f5c69c');
      }
    }
    b(x,h,z,w+.61,.3,d+.72,'ffe0ae');
    b(x,h+.32,z,w+.72,.35,d+.85,'7b587d');
  }
  facade(36,-63,12,17,8,3);
  facade(35,-79,15,16,11,4);
  facade(36,-95,12,17,8,3);
  for(const z of [-96,-63]){
    ball(35,8.4,z,6,2.8,7.6,'8b6086',12,6);
    b(35,9.3,z,3.8,2,3.8,'8b6086');
  }
  u([35,11,-79],[35,14,-79],5.9,5.35,'876881',12);
  ball(35,14,-79,5.35,5.9,5.35,'a47892',16,9);
  u([35,18.8,-79],[35,21.5,-79],.81,.12,'f8c393',9);
  for(let j=0;j<7;j++){
    u([26.25,0,-85+j*2],[26.25,3.7,-85+j*2],.24,.19,'ffdcaf',8);
  }
  block(26.4,-79,2,14,.32,'f9c2a1');
  block(26.5,-79,2.3,14,0.44,'edb689',3.65);
  const crossings=[-128,-47,27,64];
  for(let z=-116;z<68;z+=14){
    if(z>-104&&z<-50) continue;
    if(crossings.some(crossing=>Math.abs(crossing-z)<10)) continue;
    const y=4+random()*6;
    if(z===-32) continue;
    facade(36,z,11,11,y,Math.floor(y/2.5));
    b(35,2.4,z,12,.16,10.3,z%3?'bc6d81':'618897');
  }
  facade(36,-145,12,16,8,3);
  b(29.76,3.8,-145,.42,.20,11.8,'ef927f');

  // Seafront landmarks run southwest to northeast, with the pier seaward.
  block(-6,57,3.1,3.1,.42,'b58283');
  for(let i=0;i<6;i++){
    u([-6,.42+i*1.77,57],[-6,.42+(i+1)*1.77,57],1.22-i*.075,1.145-i*.075,
      i%2?'f6d5aa':'c66573',10);
  }
  u([-6,11.04,57],[-6,12.48,57],1.02,.71,'f5ce8f',10);
  u([-6,12.48,57],[-6,13.4,57],1.03,.12,'9a576e',10);
  addTransitionBowl(mesh,hartBowl,hartBowlTriangles);
  paintWall(-43.83,54,7,3.5,hartBowl.rim,'art/hart-mural.png','795a75');
  mesh.quad([-22,hartBowl.rim,51.35],[-22,hartBowl.rim,56.65],[-17.7,0,56.65],[-17.7,0,51.35],'cf9d86');
  mesh.quad([-35.4,-1.43,34.8],[-35.4,hartBowl.rim,42.2],[-30.6,hartBowl.rim,42.2],[-30.6,-1.43,34.8],'d5a28a');
  for(const z of [51.35,56.65]) u([-22,hartBowl.rim+.49,z],[-17.7,.49,z],.05,.05,'f5ba91',5);
  for(const x of [-35.4,-30.6]) u([x,-.96,34.8],[x,hartBowl.rim+.46,42.2],.05,.05,'f5ba91',5);
  block(-33.7,69,11.2,4.7,2.4,'9c7d84',-1.43);
  b(-33.7,1.08,69,12.1,.24,5.2,'46677b');
  b(-34,1.13,66.1,8,.15,1.2,'e6b990');
  for(const x of [-37.5,-35.8,-30.1,-28.5]){
    ball(x,-.3,66.43,.31,.92,.16,x< -35?'ea8b89':'6cb4a8',8,5);
  }
  sign('BOWL',-22,2.61,57.4,true,'3f6b77');
  u([-22,hartBowl.rim,56.35],[-22,2.58,56.35],.075,.064,'805c70',5);
  u([-22,hartBowl.rim,58.45],[-22,2.58,58.45],.075,.064,'805c70',5);
  u([-26,hartBowl.rim,65],[-26,4.6,65],.055,.046,'795c76',6);
  flags.push([-26,4.5,65,'6da49f']);
  // The harbor beside the lighthouse has an angled breakwater, lit beacons and a skateable quay.
  f(1.7,92.5,42,29,-.042,'be8f8e');
  f(0,90,25,15,-.011,'d3a599');
  // The promenade joins a brick forecourt before the quieter inner quay.
  f(-10.8,73.6,13.3,12.4,-.014,'bf7d76');
  for(const x of [-15.5,-11.5,-7.5]){
    f(x,73.6,.16,11.8,-.01,'edba98');
    for(let z=68.8;z<79;z+=2.35) f(x+1.6,z,3.35,.13,-.008,'e5b292');
  }
  for(let i=0;i<6;i++) f(8.7+i*.62,78,.30,4.7,-.007,'f3c9a1');
  sign('HAVEN',12.6,2.4,81.7,false,'5d677c');
  u([11.35,0,81.7],[11.35,2.55,81.7],.07,.062,'6d5e75',5);
  u([13.85,0,81.7],[13.85,2.55,81.7],.07,.062,'6d5e75',5);
  for(const [x,z,c] of [[-15,70,'8e595d'],[-11,74.5,'697d8b'],[-7,77,'d2a38e']]){
    block(x,z,2.4,1.35,.52,c);
    b(x-.13,.68,z,1.3,.36,1.18,'625b73');
    b(x-.16,.86,z,1.16,.10,1.16,c);
  }
  for(let x=quayEnd;x< -17;x+=2){
    const end=Math.min(-17,x+2), a=quayCenter(x), c=quayCenter(end);
    mesh.quad([x,-.012,a-4],[x,-.012,a+4],[end,-.012,c+4],[end,-.012,c-4],'a88487');
    mesh.quad([x,-.015,a+4],[x,-1.9,a+5],[end,-1.9,c+5],[end,-.015,c+4],'855d73');
    mesh.quad([end,-.015,c-4],[end,-1.9,c-5],[x,-1.9,a-5],[x,-.015,a-4],'986c7b');
    if(Math.round(x)%4!==-1) continue;
    for(const side of [-1,1]){
      const z=a+side*3.85;
      b(x,.32,z,.15,.65,.14,'875b75');
      u([x,.62,z],[Math.min(-17,x+4),.62,quayCenter(Math.min(-17,x+4))+side*3.85],.042,.042,'efbd99',5);
    }
  }
  for(const [x,z,c] of [[-64,quayCenter(-64),'d9787b'],[-68,133,'8ea68a']]){
    u([x,-1,z],[x,2.4,z],.83,.48,c,8);
    ball(x,2.56,z,.37,.29,.37,'ffce91',8,5);
    u([x,2.68,z],[x,3.14,z],.60,.14,c,8);
  }
  const gateZ=quayCenter(-61);
  for(const z of [gateZ-2.95,gateZ+2.95]) u([-61,0,z],[-61,3.35,z],.085,.075,'885e70',6);
  sign('NOORDERHOOFD',-60.9,3.22,gateZ,true,'805b70');
  for(let i=0;i<19;i++) ball(-68+i*3,-1.2,133+i*.7,2.6,.9+random()*.7,2.15,i%2?'9a7780':'8f6c78',7,4);
  for(const [x,z,shade] of [[-29,120,'a45b72'],[-16,132,'607b8f']]){
    u([x-3.1,-.77,z],[x+2.4,-.77,z],1,1,'684e65',8);
    u([x+2.4,-.77,z],[x+4.4,-.67,z],1,.09,shade,8);
    b(x+.6,-.01,z,4.6,.34,1.48,shade);
    b(x-.5,.48,z,1.7,.77,1.24,'f1c2a2');
    b(x+.35,.65,z,.12,.32,1.16,'5e637e');
    u([x-.68,.83,z],[x-.68,1.82,z],.045,.024,'fbd8b3',5);
  }
  ramp(-3,87,5,5,1.13,1);
  rail(3,96,10,.76);
  for(const z of [84,96,104]) lamp(18,z);
  for(const z of [82,99]) bench(14,z);
  for(let x=promenadeEdge;x<73;x+=6) for(let z=shoreEnd;z<235;z+=6) f(x+3,z+3,6,6,-1.63,'407b94',1);
  for(let x=20;x<58;x+=2){
    const end=Math.min(58,x+2), a=harborYardEnd(x), c=harborYardEnd(end);
    mesh.quad([x,-.037,78],[x,-.037,a],[end,-.037,c],[end,-.037,78],'d3a89a');
    mesh.quad([x,-.04,a],[x,-1.62,a],[end,-1.62,c],[end,-.04,c],'946976');
  }
  f(38,85.5,35,6.6,-.012,'a9888b');
  f(52,98.5,6.6,23,-.012,'a9888b');
  for(let x=22;x<54;x+=4) f(x,85.5,2.06,.105,-.008,'f6d0a6');
  for(let z=88;z<113;z+=3.8) f(52,z,.115,1.8,-.007,'f6d0a6');
  block(37,103,10,9,3.28,'b98381');
  b(37,3.42,103,10.6,.35,9.44,'755771');
  b(37,1.95,98.46,8.35,1.55,.18,'6d8b97');
  for(let x=33;x<42;x+=1.55) b(x,1.95,98.30,.07,1.58,.11,'eac0a0');
  mesh.tri([31.4,3.13,99.5],[42.1,3.13,99.5],[36.3,4.08,94.0],'816677');
  mesh.tri([42.1,3.13,99.5],[31.4,3.13,99.5],[36.3,3.88,94.0],'5b4b66');
  for(const x of [32.1,41.5]) u([x,0,98.6],[x,3.22,98.6],.11,.095,'f1c59f',7);
  block(45,109,4.8,10,2.48,'a57376');
  b(45,2.55,109,5.1,.19,10.4,'6d536b');
  for(let z=105;z<113;z+=1.7) b(47.43,1.42,z,.1,1.37,1.33,'876773');
  for(let i=0;i<3;i++) block(27,107.2+i*.68,4.8,.74,.19*(i+1),'c49a92');
  block(27,111.1,4.8,3.85,.57,'d2a291');
  rail(28.7,105.5,7,.82);
  ramp(38,89.7,3.8,3.9,.92,1);
  for(const z of [84,96,110]) lamp(57.2,z);
  for(let x=23;x<58;x+=4.5){
    const z=harborYardEnd(x)-.35;
    b(x,.22,z,.23,.48,.21,'805972');
    u([x,.44,z],[x+.28,.44,z],.085,.085,'b97c84',5);
  }
  // Two fictional harbor sheds form an elevated route between the quay and the park.
  pave(roofDistrict.left,roofDistrict.right,roofDistrict.north,roofDistrict.south,'bd9290');
  pave(99,108,62,78,'ac9190',-.021);
  pave(57.5,145,89.5,96.5,'a5828a',-.018);
  pave(62,142,107,116,'a5828a',-.016);
  for(let x=60;x<144;x+=4.1) f(x,111.5,1.9,.12,-.009,'efbd9a');
  const {north:roofN,south:roofS,height:roofY,rise,west,lip,landing,east,exit}=roofDeck;
  const roofCenter=(roofN+roofS)/2;
  for(const [a,c] of [[west,lip],[landing,east]]){
    const center=(a+c)*.5;
    block(center,roofCenter,c-a,roofS-roofN,roofY,'a97581');
    f(center,roofCenter,c-a,.13,roofY+.003,'f7c9a1');
    for(const z of [roofN,roofS]){
      const direction=Math.sign(z-roofCenter);
      b(center,2.77,z+direction*.10,c-a,.23,.20,'78576e');
      for(let x=a+1.5;x<c-1;x+=3.1){
        b(x,1.40,z+direction*.046,2.3,1.19,.10,'664e67');
        b(x,1.48,z+direction*.109,2.13,.91,.052,'7897a4');
        b(x,1.49,z+direction*.146,.065,.96,.04,'eac3a2');
        b(x,.78,z+direction*.13,2.50,.12,.17,'dda78c');
      }
      block(center,z-direction*.21,c-a,.42,.33,'876b83',roofY);
    }
    for(const x of [a+1.35,c-1.35]){
      b(x,roofY+.19,roofS-1.78,1.25,.38,1.08,'7c657d');
      b(x,roofY+.41,roofS-1.78,1.31,.10,1.14,'b4a1ad');
    }
  }
  for(const [a,c] of [[rise,west],[east,exit]]){
    for(let i=0;i<8;i++){
      const x=lerp(a,c,i/8), next=lerp(a,c,(i+1)/8);
      const y=roofHeight(x,roofCenter), high=roofHeight(next,roofCenter);
      mesh.quad([x,y-.008,roofN],[x,y-.008,roofS],[next,high-.008,roofS],[next,high-.008,roofN],
        i%2?'a694a8':'aea0ac');
      for(const z of [roofN,roofS]){
        mesh.quad([x,0,z],[x,y,z],[next,high,z],[next,0,z],'896d84');
        u([x,y+.035,z],[next,high+.035,z],.05,.05,'efb08c',5);
      }
    }
  }
  for(const x of [lip-.31,landing+.31]){
    f(x,roofCenter,.38,roofS-roofN-.8,roofY+.014,'f6a57a');
    f(x,roofCenter,.10,roofS-roofN-.8,roofY+.019,'5e4d67');
  }
  // Leave the central lane clear. A low landing, ground exits and rails give failed gaps a way out.
  pave(lip,landing,roofN-5,roofS+8,'bdb0a7',-.017);
  rail(89,96.4,12.7,roofY+.57,true);
  rail(117,89.5,12,roofY+.67,true);
  rail(77,111,12.4,.64,true);
  const descentZ=roofDescent.spawn.z;
  f(83.5,descentZ,11.8,2.4,roofY+.013,'706079');
  f(roofDescent.jumpX,descentZ,.86,2.4,roofY+.018,'ffc57c');
  for(const x of [86.4,84.6]){
    mesh.tri([x-.64,roofY+.018,descentZ],[x+.34,roofY+.018,descentZ-.65],
      [x+.34,roofY+.018,descentZ+.65],'f4d5a3');
  }
  const [railStart,railEnd]=roofDescent.points;
  u(railStart,railEnd,.073,.073,'ffc184',8);
  for(const t of [.09,.39,.66,.92]){
    const [x,y,z]=railStart.map((value,i)=>lerp(value,railEnd[i],t));
    u([x,roofHeight(x,z),z],[x,y,z],.05,.05,'755870',6);
  }
  rails.push(makeRail(roofDescent.points,roofDescent.railName));
  block(87.8,88.4,2.40,.95,.66,'687586',roofY);
  b(87.8,roofY+.72,88.4,2.46,.13,1.02,'9fa6ad');
  for(const x of [87.05,87.55,88.05,88.55]){
    b(x,roofY+.34,88.89,.28,.21,.045,'475364');
  }
  ramp(136,113,5.4,7.2,1.31,1);
  for(const [x,z,c] of [[75,121,'9d657c'],[83,121,'8e859d'],[116,122,'769b9b'],[125,122,'ba826e'],[130,123,'9d657c']]){
    block(x,z,7.6,3.8,2.94,c);
    b(x,3.03,z,7.75,.20,3.89,'6f586f');
    for(let offset=-3.6;offset<=3.8;offset+=.39) b(x+offset,1.5,z-1.92,.09,2.77,.08,'634d64');
  }
  for(const [x,z] of [[60,88],[74,105],[96,108],[109,105],[129,107],[144,106],[100,69]]) lamp(x,z);
  // An entry stripe and paired dashes make the low freight rail readable from the start.
  const {spawn:freightStart,ollieX:freightOllie,start:freightRailStart,end:freightRailEnd,
    height:freightRailHeight,paint:freightPaint,railName:freightRailName}=freightLine;
  f(freightOllie,freightStart.z,.32,2.4,.008,freightPaint);
  for(let x=freightStart.x+1.5;x<freightRailEnd;x+=1.75){
    for(const z of [freightStart.z-1.17,freightStart.z+1.17]){
      f(x,z,.87,.10,.009,freightPaint);
    }
  }
  rail((freightRailStart+freightRailEnd)/2,freightStart.z,freightRailEnd-freightRailStart,
    freightRailHeight,true,freightRailName);
  block(100,111.5,1.2,1,1,'6b7280');
  for(const x of [99.66,100.34]) b(x,.5,111.5,.075,1.025,1.028,'92a2a3');
  b(100,.65,112.013,.42,.16,.03,'dfae70');
  sign('HAVEN ROOFS',61,3.25,92,-1,'73536e');
  for(const z of [89.36,94.64]) u([61,0,z],[61,3.53,z],.085,.073,'7f6078',6);
  sign('HAVEN',110,2.5,79,false,'73536e');
  u([110,0,79],[110,2.66,79],.085,.073,'7f6078',6);
  // A fictional crossing leads to the south beach without moving the real harbor entrance.
  for(let z=111;z<153;z+=2){
    const end=Math.min(153,z+2),a=crossingY(z),c=crossingY(end);
    mesh.quad([49.1,a-.005,z],[49.1,c-.005,end],[55.9,c-.005,end],[55.9,a-.005,z],
      z%4===1?'ac8880':'bc9586');
    if(z<115||z>149) continue;
    for(const x of [49.3,55.7]){
      u([x,-1.87,z],[x,a+.67,z],.082,.064,'766079',6);
      u([x,a+.64,z],[x,crossingY(Math.min(153,z+4))+.64,Math.min(153,z+4)],.049,.049,'f8caaa',5);
    }
  }
  pave(southBounds.left,southBounds.right,southBounds.north,southBounds.south,'b2a488');
  pave(8,56.9,150,159,'c89f8d',-.019);
  pave(48.2,56.9,146,153,'c89f8d',-.019);
  pave(-17.7,-10.4,152,218,'ba9a8f',-.017);
  f(22,157,31,9,-.027,'c2ab90');
  for(let z=154;z<=218;z+=8){
    lamp(-10.2,z);
    if(z%16<8) bench(-18,z);
    for(let i=0;i<6;i++) f(-14.2+(random()-.5)*5,z+random()*3,.2+random()*.45,.09,-.011,'d5b298');
  }
  const {spawn:boardwalkStart,ollieZ:boardwalkOllie,start:boardwalkRailStart,end:boardwalkRailEnd,
    height:boardwalkRailHeight,paint:boardwalkPaint,railName:boardwalkRailName}=boardwalkLine;
  f(boardwalkStart.x,boardwalkOllie,2.4,.33,.008,boardwalkPaint);
  for(const z of [185.4,188,192.7]){
    const x=boardwalkStart.x;
    for(const side of [-1,1]){
      mesh.quad([x,.009,z+.50],[x+side*.73,.009,z-.37],[x+side*.73,.009,z-.64],
        [x,.009,z+.23],boardwalkPaint,0,true);
    }
  }
  rail(boardwalkStart.x,(boardwalkRailStart+boardwalkRailEnd)/2,boardwalkRailEnd-boardwalkRailStart,
    boardwalkRailHeight,false,boardwalkRailName);
  // Low beach equipment chest with a painted lid and two carry handles.
  block(-16.8,187,.89,1.58,.65,'b85d52');
  b(-16.8,.65,187,.94,.13,1.65,'f2d5a5');
  for(const z of [186.44,187.56]) b(-16.33,.40,z,.08,.102,.22,'695569');
  for(let i=0;i<15;i++){
    const originalX=34+random()*30,z=151+i*5.25;
    const width=5+random()*4.6,height=1.9+random()*2.2;
    const x=Math.min(originalX,45-width);
    ball(x,-.75,z,width,height,6,'b2a478',9,5);
    if(i%3===0) tree(x+6,z+3.1);
  }
  for(const z of [166,201]){
    const x=-27.3;
    u([x,-1.43,z],[x,1.4,z],.079,.066,'a37279',6);
    b(x,1.35,z+.6,.085,.45,1.24,z%2?'77a8a0':'e49591');
    b(x,-.18,z,2.1,1.43,2.34,'c3887f');
    b(x,.58,z,2.32,.19,2.66,'728a90');
  }
  for(let z=161;z<213.8;z+=1.35) for(let x=-8.2;x<34.2;x+=1.35){
    const i=x+1.35,j=z+1.35,radius=pumpRadius(x+.675,z+.675);
    if(radius>1.26||radius<.69) continue;
    const vp=(x,z)=>[x,pumpHeight(x,z)-.009,z];
    mesh.quad(vp(x,z),vp(x,j),vp(i,j),vp(i,z),Math.abs(radius-1)<.16?'788f97':'a4978a');
  }
  for(let i=0;i<72;i++){
    if(i%3===2) continue;
    for(const r of [.88,1.12]){
      const [x,z]=pumpPoint(i*tau/72,r),[endX,endZ]=pumpPoint((i+1)*tau/72,r);
      u([x,pumpHeight(x,z)+.006,z],[endX,pumpHeight(endX,endZ)+.006,endZ],.028,.028,'ffd498',4);
    }
  }
  sign('PUMP',15,2.8,161,false,'56767c');
  for(const x of [13.7,16.3]) u([x,0,161],[x,2.89,161],.065,.058,'885e70',5);

  // North of Carlton Beach, the path curves inland between low dune ridges.
  f(20,-204.5,78.7,63,-.044,'d9b795');
  for(let z=duneEnd;z< -173;z+=3){
    const end=Math.min(-173,z+3);
    shorelineStrip(z,end,zz=>dunePathCenter(zz)-9,zz=>dunePathCenter(zz)+9,-.016,'b49b92');
    shorelineStrip(z,end,zz=>dunePathCenter(zz)-9.25,zz=>dunePathCenter(zz)-8.88,-.012,'f5cb92');
    shorelineStrip(z,end,zz=>dunePathCenter(zz)+8.88,zz=>dunePathCenter(zz)+9.25,-.012,'f5cb92');
  }
  for(let z=-232;z< -175;z+=6){
    const x=dunePathCenter(z);
    if(Math.abs(z+204)>8){
      const height=2.1+random()*2.2;
      if(!northPathNear(northAccess,x+20,z,11)) ball(x+20,-.9,z,7,height,5.6,'b8a478',9,5);
    }
    ball(x-19,-.9,z+1,6.1,1.3+random()*1.7,5.2,'c8ac85',9,5);
    for(const side of [-1,1]){
      const shore=x+side*(11.7+random()*2.1);
      if(side===1&&Math.abs(z+204)<7) continue;
      for(let i=0;i<5;i++){
        const px=shore+(random()-.5)*1.6,pz=z+(random()-.5)*2.1;
        mesh.tri([px-.11,0,pz],[px+.12,0,pz],[px+side*.17,.17+random()*.42,pz+.07],
          i%2?'8d9b78':'a4976d');
      }
    }
    if(Math.round(z)%12===2) lamp(x+10.25,z);
  }
  rail(dunePathCenter(-207)+4,-207,7,.68);
  bench(dunePathCenter(-229)-7,-229);
  // The small dune bank sits beside the existing north-south path.
  const {spawn:duneBankStart,start:duneBankEntry,end:duneBankLip,width:duneBankWidth,
    height:duneBankHeight,paint:duneBankPaint}=duneBank;
  const bankX=duneBankStart.x;
  ramp(bankX,(duneBankEntry+duneBankLip)/2,duneBankWidth,duneBankLip-duneBankEntry,duneBankHeight,1);
  for(const z of [-192,-190,-188.9]){
    mesh.tri([bankX-.56,.006,z-.32],[bankX+.56,.006,z-.32],[bankX,.006,z+.44],duneBankPaint,0,true);
  }
  for(const x of [bankX-1.42,bankX+1.42]) f(x,-184.8,.10,14,.004,'dc9c6a');
  for(const z of [-182,-180.8,-179.6]) f(bankX,z,1.85,.13,.006,'f7c895');
  u([-6.75,0,-188.9],[-6.75,1.08,-188.9],.10,.087,'7d6a64',6);
  b(-6.75,.95,-188.9,.55,.44,.10,'536c63');
  b(-6.75,.99,-188.83,.32,.11,.04,'ffcd88');

  // Fictional North Sea Mega Park, linked to the dunes and inland streets.
  const {left,right,north,south}=megaBounds;
  const innerLeft=megaBowl.x-megaBowl.deckX, innerRight=megaBowl.x+megaBowl.deckX;
  const innerNorth=megaBowl.z-megaBowl.deckZ, innerSouth=megaBowl.z+megaBowl.deckZ;
  pave(left,innerLeft,north,south,'9d8caa');
  pave(innerRight,right,north,south,'9d8caa');
  pave(innerLeft,innerRight,north,innerNorth,'9d8caa');
  pave(innerLeft,innerRight,innerSouth,south,'9d8caa');
  addTransitionBowl(mesh,megaBowl);
  paintWall(58.65,-179,18.3,6.1,0,'art/mega-mural.png','67517e');
  for(let x=17;x<60;x+=3){
    const end=Math.min(60,x+3),a=megaLinkCenter(x),c=megaLinkCenter(end);
    mesh.quad([x,-.018,a-4.2],[x,-.018,a+4.2],[end,-.018,c+4.2],[end,-.018,c-4.2],'a795a6');
    u([x,.008,a-3.85],[end,.008,c-3.85],.042,.042,'ffd6a4',5);
  }
  pave(58,67,-160,-152,'aa8e9a',-.019);
  for(const z of [-224,-207,-188,-169]) for(const x of [61,139]) lamp(x,z);
  for(const [x,z,c] of [[61.5,-202,'d185a7'],[61.5,-197,'6c92ab'],[139,-198,'d185a7'],[139,-193,'6c92ab']]){
    u([x,0,z],[x,6.1,z],.085,.067,'5e4d72',6);
    flags.push([x,5.85,z,c]);
  }
  sign('MEGA PARK',59.25,3.8,-201.4,-1,'694f86');
  for(const z of [-205.1,-197.7]) u([59.25,0,z],[59.25,4.0,z],.09,.075,'735d86',6);
  b(59.25,3.9,-201.4,.15,.18,7.8,'6b557d');
  // Jump across the painted gap, then roll off the landing bank.
  pave(75,90,-230,-164,'b89ab1',-.026);
  ramp(82.5,-190,10.7,12,3.9,-1);
  ramp(82.5,-216,11.8,16,3.15,1);
  pave(76.6,88.4,-208,-196,'cd8492',-.016);
  for(const z of [-207,-204,-201,-198]){
    f(82.5,z,7.7,.16,-.008,'ffd6a9');
    f(82.5,z+.18,2.1,.10,-.007,'ffc2a4');
  }
  for(const x of [75.4,89.6]) f(x,-198,.15,58,-.008,'f8caaa');
  rail(72.0,-176,9.4,.70);
  rail(92.6,-173,8.2,.83);
  ramp(65,-180.5,4.6,7.7,1.64,-1);
  for(const [name,points] of Object.entries(parkRails)){
    const path=makeRail(points,name);
    for(const segment of path.segments) u(segment.from,segment.to,.073,.073,'ffd080',8);
    for(const [x,y,z] of points){
      ball(x,y,z,.073,.073,.073,'ffd080',8,5);
      u([x,0,z],[x,y,z],.05,.05,'745062',6);
    }
    rails.push(path);
  }
  for(let i=0;i<4;i++) block(112,-169+i*.65,7.1,.72,.23*(i+1),'9c7299');
  block(112,-165,7.1,3.65,.92,'ba8ba5');
  rail(117,-168,6,.79);

  const {spawn:slideStart,ramp:slideRamp,rail:slideRail,pavement:slideFloor,paint:slidePaint}=sunsetSlide;
  pave(sunsetSlide.left,sunsetSlide.right,sunsetSlide.north,sunsetSlide.south,slideFloor,-.017);
  ramp(slideStart.x,slideRamp.z,slideRamp.width,slideRamp.length,slideRamp.height,-1);
  rail(slideStart.x,slideRail.startZ-slideRail.length/2,slideRail.length,slideRail.height,false,slideRail.name);
  for(const z of [-167.0,-168.25,-169.5]) f(135.15,z,1.42,.51,-.008,slidePaint);
  for(const side of [-1,1]){
    f(slideStart.x+side*2.52,-172.0,.13,22,-.007,slidePaint);
  }
  for(const z of [-162.8,-164.25]){
    mesh.tri([131.20,-.006,z+.42],[132,-.006,z-.52],[132.80,-.006,z+.42],slidePaint);
  }
  for(let row=0;row<3;row++){
    const x=136+row*1.14, h=.36+row*.36;
    block(x,-212,1.02,19,h,'8c719a');
    b(x,h+.04,-212,1.11,.13,19.5,'bf9fba');
  }
  for(const x of [131,140]) for(const z of [-222,-204]) u([x,0,z],[x,4.15,z],.105,.09,'6f5982',7);
  mesh.quad([130,3.8,-223],[130,3.8,-203],[141,4.35,-203],[141,4.35,-223],'796388');
  for(const x of [132,135,138]) b(x,3.93,-213,.14,.12,20,'d8afd1');
  // Muse Glimmer's east wing. The west side opens onto the original park.
  const {left:flowLeft,right:flowRight,north:flowNorth,south:flowSouth,spawn:flowStart,
    ramp:flowRamp,rail:flowRail,pavement:flowFloor,paint:flowPaint}=megaFlow;
  pave(flowLeft,flowRight,flowNorth,flowSouth,flowFloor,-.016);
  // Leave the start lane open behind the rider for the chase camera.
  for(const [left,right,z] of [[flowLeft,flowStart.x-3,flowSouth-.22],[flowStart.x+3,flowRight,flowSouth-.22]]){
    const middle=(left+right)*.5, width=right-left;
    block(middle,z,width,.42,.68,'74667b');
    f(middle,z,width,.22,.69,'edbd9c');
  }
  block(flowRight-.23,(flowNorth+flowSouth)*.5,.42,flowSouth-flowNorth,.68,'74667b');
  ramp(flowStart.x,flowRamp.z,flowRamp.width,flowRamp.length,flowRamp.height,-1);
  rail(flowStart.x,flowRail.entryZ-flowRail.length*.5,flowRail.length,flowRail.height,false,flowRail.name);
  for(const x of [flowStart.x-2.6,flowStart.x+2.6]) f(x,-176,.14,30,-.005,flowPaint);
  for(const z of [-164.2,-167.6]){
    mesh.tri([flowStart.x-.63,-.004,z+.37],[flowStart.x,-.004,z-.53],[flowStart.x+.63,-.004,z+.37],flowPaint);
  }
  // A painted tide mark and low harbor bollards frame the rail approach.
  for(let i=0;i<24;i++){
    const a=i/24, c=(i+1)/24;
    const x=flowStart.x+lerp(-1.85,1.85,a), nx=flowStart.x+lerp(-1.85,1.85,c);
    const z=-168.73+.19*Math.sin(a*tau*2), nz=-168.73+.19*Math.sin(c*tau*2);
    mesh.quad([x,-.004,z-.055],[x,-.004,z+.055],[nx,-.004,nz+.055],[nx,-.004,nz-.055],'408c90');
  }
  for(const x of [flowStart.x-4.5,flowStart.x+4.5]){
    const z=flowRail.entryZ-2.3;
    block(x,z,.56,.52,.11,'8a7b88');
    u([x,.11,z],[x,.38,z],.18,.175,'486b79',10);
    u([x,.37,z],[x,.47,z],.23,.20,'ffc981',10);
  }
  for(const z of [-174,-171,-168]) f(145,z,3.6,.15,-.005,flowPaint);
  // A sculptural metal palm marks the east edge of the trick line.
  const palmX=162.7, palmZ=-185;
  block(palmX,palmZ,2.1,2.1,.35,'72657b');
  u([palmX,.35,palmZ],[palmX+.22,2.75,palmZ],.18,.09,'805d81',7);
  for(let i=0;i<7;i++){
    const angle=i*tau/7, dx=Math.cos(angle),dz=Math.sin(angle);
    const root=[palmX+.22,2.65,palmZ], tip=[root[0]+1.52*dx,2.45,palmZ+1.52*dz];
    mesh.tri(root,[root[0]+.72*dx-.24*dz,2.88,palmZ+.72*dz+.24*dx],tip,'71c4ba');
    mesh.tri(root,tip,[root[0]+.69*dx+.24*dz,2.70,palmZ+.69*dz-.24*dx],'438b91');
  }
  // Muse's wave-bank pad opens straight onto North Sea Flow at its south end.
  const {left:bankLeft,right:bankRight,north:bankNorth,south:bankSouth,spawn:bankStart}=megaBanks;
  pave(bankLeft,bankRight,bankNorth,bankSouth,'adb6c8',-.016);
  block(bankRight-.23,(bankNorth+bankSouth)/2,.42,bankSouth-bankNorth,.68,'74667b');
  block((bankLeft+bankRight)/2,bankNorth+.22,bankRight-bankLeft,.42,.68,'74667b');
  block(bankLeft+.22,(bankNorth+megaBounds.north)/2,.42,megaBounds.north-bankNorth,.68,'74667b');
  for(const x of [bankStart.x-3.1,bankStart.x+3.1]) f(x,-220,.13,32,-.005,'8ae4d7');
  for(const z of [-231.5,-219,-205.5]){
    mesh.tri([bankStart.x-.62,-.003,z-.40],[bankStart.x+.62,-.003,z-.40],
      [bankStart.x,-.003,z+.52],'e8f2d5',0,true);
  }
  for(const bank of megaBanks.rollers){
    const edge=bankStart.x-bank.width/2;
    for(let i=0;i<8;i++) for(let j=0;j<20;j++){
      const x=edge+i*bank.width/8, nextX=edge+(i+1)*bank.width/8;
      const z=bank.z-bank.length/2+j*bank.length/20, nextZ=z+bank.length/20;
      const vertex=(xx,zz)=>[xx,.002+megaBankHeight(xx,zz,bank),zz];
      mesh.quad(vertex(x,z),vertex(x,nextZ),vertex(nextX,nextZ),vertex(nextX,z),
        i===0||i===7?'6db4b1':j===9||j===10?'a5e0d1':'7395b4');
    }
  }
  // Two low sculpture galleries and an original interpretation of Pavilion Von Wied.
  pave(25.3,42.5,-44,-21,'d5ae91',-.016);
  for(const [x,z,r,h] of [[35.35,-36.5,5.2,1.67],[36.08,-26.8,4.7,1.85]]){
    u([x,0,z],[x,h,z],r,r,'d8af88',24);
    u([x,h-.06,z],[x,h+.12,z],r+.12,r+.12,'efd0a0',24);
    // Narrow collision strips follow the round galleries and leave the skating terrace clear.
    for(let i=0;i<10;i++){
      const offset=(i-4.5)*r/5;
      const width=2*Math.sqrt(r*r-offset*offset);
      solids.push({x,z:z+offset,w:width,d:r/5+.05,top:h+.12,base:0});
    }
    castShadow(x,z,r*1.65,r*1.7,h);
    for(let j=-2;j<=2;j++){
      const azimuth=Math.PI+j*.18, px=x+Math.cos(azimuth)*(r+.024), pz=z+Math.sin(azimuth)*(r+.024);
      b(px,.77,pz,.075,.94,.68,j%2?'71949c':'87aaab',Math.PI-azimuth);
    }
  }
  ball(39.1,.05,-33,3.5,2.05,9.1,'ba9a78',12,6);
  block(38.1,-33.5,6.0,9.4,3.35,'eac6a0',1.64);
  b(38.1,4.96,-33.5,6.44,.24,9.74,'ffdfac');
  b(38.1,5.28,-33.5,6.66,.47,9.96,'825d78');
  for(let i=0;i<4;i++){
    const z=-36.36+i*1.9;
    b(35.02,3.3,z,.18,1.55,1.04,'9b7784');
    b(34.91,3.3,z,.08,1.21,.70,'877b9a');
    u([34.75,2.02,z-.67],[34.75,4.66,z-.67],.105,.10,'fce0b1',7);
  }
  const loopPoint=i=>{
    const angle=i*tau/20;
    return [27.9+.17*Math.sin(angle*2),1.35+.76*Math.sin(angle),-39.7+.71*Math.cos(angle)];
  };
  block(27.9,-39.7,1.56,2.1,.47,'af827c');
  for(let i=0;i<20;i++) u(loopPoint(i),loopPoint(i+1),.115,.115,i%5?'688f96':'83acaa',8);
  block(28.35,-29.3,1.84,2.35,.49,'ba9081');
  mesh.tri([28.1,.49,-29.95],[29.21,.49,-28.8],[29.35,2.45,-29.37],'9f7286');
  mesh.tri([28.1,.49,-29.95],[29.35,2.45,-29.37],[28.52,1.28,-30.68],'d0a2a3');
  block(28.4,-23.65,1.47,1.75,.38,'bd9483');
  for(let i=0;i<4;i++) ball(28.4+i*.12,.57+i*.39,-23.65,.57-i*.075,.28,.59-i*.07,
    i%2?'b28d9b':'a87c8b',9,5);
  rail(28.45,-34.2,4.2,.62);
  sign('BEELDEN AAN ZEE',29.25,2.15,-41.35,-1,'817086');
  for(const z of [-44.55,-38.15]) u([29.25,0,z],[29.25,2.5,z],.057,.05,'9e7880',6);
  block(26,-57,7,9,3.1,'6f8fa5');
  mesh.ellipsoid(25.9,3.16,-57,3.7,1.14,4.7,'83b4b6',12,6);
  b(22.43,1.4,-57,.18,1.56,6.1,'aecacd');

  // Second district: inland loop and side streets behind the hotel frontage.
  f(51,-35,46,242,-.047,'c9938e');
  for(const crossing of crossings){
    f(47,crossing,42,6.1,-.016,'a98693');
    for(let i=0;i<6;i++) f(28+i*.63,crossing,.29,5.65,-.011,'f4cba2');
  }
  f(59,-32,7.5,212,-.018,'a98693');
  for(let z=-134;z<75;z+=4.5){
    f(59,z,.10,2.6,-.012,'f2bc94');
    if(Math.round(z)%3===0) lamp(54,z);
  }
  for(let z=-121;z<74;z+=12){
    if(crossings.some(crossing=>Math.abs(crossing-z)<7)) continue;
    for(const x of [47,69]){
      if(x===69&&z>-31&&z<54) continue;
      const height=3.4+random()*3;
      if(x===69&&z===-37) continue;
      block(x,z,7.1,7.9,height,z%3?'c28d8c':'b67886');
      b(x,height+.16,z,7.5,.32,8.35,'855976');
      for(const dz of [-2,0,2]){
        b(x+(x<59?3.56:-3.56),2.41,z+dz,.12,.88,.81,'775770');
        b(x+(x<59?3.64:-3.64),1.85,z+dz,.20,.13,1.04,'e7ae94');
      }
    }
  }
  // Muzee's historic school is represented by a symmetrical brick frontage and two gables.
  pave(62.1,74,-44.3,-31.6,'be8d88',-.016);
  block(69.85,-38,7.5,11.8,5.3,'ad6c76');
  b(69.85,5.37,-38,7.86,.24,12.25,'e5b492');
  b(69.85,5.66,-38,7.97,.31,12.32,'7e5a77');
  for(const y of [1.01,2.86,4.47]) b(66.04,y,-38,.17,.13,11.93,'e4b088');
  for(const dz of [-4.3,-2.62,2.62,4.3]){
    const z=-38+dz;
    for(const y of [1.93,3.74]){
      b(66.02,y,z,.22,1.31,1.18,'e0b18e');
      b(65.88,y,z,.05,1.06,.87,'697e94');
      b(65.83,y,z,.045,.99,.068,'e6c6a5');
      b(65.81,y-.49,z,.33,.10,1.25,'efbf9a');
    }
  }
  for(const z of [-41.96,-34.04]){
    const vertices=[a=>[a,5.68,z-1.68],a=>[a,5.68,z+1.68],a=>[a,7.08,z]];
    for(const x of [65.77,70.2]) mesh.tri(...vertices.map(v=>v(x)),'bd827f');
    for(const side of [-1,1]){
      mesh.quad([65.67,5.68,z+side*1.72],[70.3,5.68,z+side*1.72],[70.3,7.08,z],[65.67,7.08,z],'795575');
      u([65.60,5.71,z+side*1.76],[65.60,7.11,z],.078,.064,'f3c5a1',5);
    }
    u([65.63,6.11,z],[65.82,6.11,z],.30,.30,'69849a',12);
  }
  b(65.99,1.19,-38,.19,2.36,1.82,'e9b594');
  b(65.86,1.17,-38,.09,2.03,1.30,'75586e');
  sign('MUZEE',65.85,3.37,-38,-1,'596f81');
  for(let i=0;i<3;i++) block(65.34-i*.47,-38,1.02,3.13,.14*(3-i),'c59990');
  rail(63.25,-40.7,4.4,.62);
  ramp(52,21,4.1,5,1.10,1);
  rail(65,13,7,.64);

  // Westbroekpark: curved pond, footpaths, a bridge and a miniature park overlook.
  f(107,16,66,103,-.042,'829278');
  f(151.5,53,39,48,-.043,'879774');
  const path=(points,width)=>{
    for(let i=1;i<points.length;i++){
      const [a,x]=points[i-1],[c,end]=points[i],center=z=>lerp(x,end,(z-a)/(c-a));
      shorelineStrip(a,c,z=>center(z)-width/2,z=>center(z)+width/2,-.019,'d4b29d');
    }
  };
  path([[-35,92],[-20,95],[-6,93],[14,94],[22,92.5],[38,92],[51,96],[63,103]],7.3);
  path([[-24,123],[-8,122],[7,125],[24,129],[41,125],[51,128],[65,135]],7.1);
  for(const z of [-20,51]) f(106,z,44,6.4,-.014,'d4b29d');
  for(const z of [-20,51]) f(81,z,28,5.8,-.012,'d4b29d');
  f(142,51,30.5,6.4,-.013,'d4b29d');
  f(156,56,22,18,-.018,'b9ae98');
  for(let i=1;i<parkLake.length;i++){
    const a=parkLake[i-1][0],c=parkLake[i][0];
    shorelineStrip(a,c,z=>lakeEdge(z,-1)-.62,z=>lakeEdge(z,1)+.62,-.039,'ac9a7e');
    shorelineStrip(a,c,z=>lakeEdge(z,-1),z=>lakeEdge(z,1),-.033,'6395a1',2);
  }
  for(let x=parkBridgeEnds[0];x<parkBridgeEnds[1];x+=2){
    const end=Math.min(parkBridgeEnds[1],x+2),a=bridgeHeight(x)-.006,c=bridgeHeight(end)-.006;
    mesh.quad([x,a,parkBridgeZ-2.7],[x,a,parkBridgeZ+2.7],[end,c,parkBridgeZ+2.7],
      [end,c,parkBridgeZ-2.7],Math.round(x)%4?'b68d80':'bf9481');
    if(x<98||x>124) continue;
    for(const z of [parkBridgeZ-2.64,parkBridgeZ+2.64]){
      u([x,a-.6,z],[x,a+.58,z],.05,.05,'805c70',5);
      u([x,a+.56,z],[end,c+.56,z],.042,.042,'f7c59f',5);
    }
  }
  // The north-side trick line leaves the center of the bridge open in both directions.
  const {start:bridgeRailStart,end:bridgeRailEnd,z:bridgeRailZ,rise:bridgeRailRise}=pondBridgeRail;
  const railY=bridgeHeight(bridgeRailStart)+bridgeRailRise;
  const railFrom=[bridgeRailStart,railY,bridgeRailZ], railTo=[bridgeRailEnd,railY,bridgeRailZ];
  u(railFrom,railTo,.064,.064,'e7b874',8);
  for(const x of [bridgeRailStart+.4,(bridgeRailStart+bridgeRailEnd)/2,bridgeRailEnd-.4]){
    u([x,bridgeHeight(x)-.006,bridgeRailZ],[x,railY,bridgeRailZ],.044,.044,'6d777c',7);
  }
  rails.push(makeRail([railFrom,railTo],pondBridgeRail.name));
  for(const [x,z] of [[92.7,26.8],[130.1,26.8]]){
    u([x,0,z],[x,2.48,z],.085,.073,'6a747a',7);
    sign('POND',x,2.17,z,-1,'496e73');
  }
  function tree(x,z){
    const h=2+random()*1.7;
    u([x,0,z],[x+.11,h,z+.15],.18,.10,'916c70',7);
    ball(x,h,z,1.48,.96,1.34,'7d977c',9,5);
    ball(x+.56,h+.52,z-.32,1.10,.90,1.1,'a5a579',9,5);
    ball(x-.36,h+.33,z+.2,1.06,1.0,1.15,'93a583',9,5);
  }
  for(let z=-29;z<=61;z+=7){
    tree(86+random()*3,z);
    tree(132+random()*5,z);
    if(z< -23||z>52) tree(105+random()*5,z);
  }
  for(const z of [-12,6,25,42]){
    bench(90,z);
    lamp(128.7,z);
  }
  for(const [x,z] of [[134,44],[139,58],[147,39],[153,38],[166,52],[168,64],[160,69],[143,68]]) tree(x,z);
  for(let i=0;i<24;i++){
    const x=135+(i%12)*2.65,z=i<12?47+Math.sin(i*.9)*1.3:66+Math.sin(i*.68)*1.2;
    ball(x,.15,z,.68,.48,.52,i%3?'9d977d':'ad9b7a',7,4);
    if(i%4===0) ball(x+.2,.55,z,.21,.16,.18,'e1a289',7,4);
  }
  f(111,58,16,8,-.021,'ae9b91');
  ramp(111,57,4.4,5.3,1.42,1);
  rail(116,56,6,.72);
  bench(148,57);
  sign('MADURODAM',156.8,2.1,54.1,false,'67656f');
  for(const x of [154.3,159.3]) u([x,0,54.1],[x,2.22,54.1],.072,.065,'8b6577',5);
  block(157,61.1,14.4,6.3,.52,'b69683');
  f(156.7,61.8,13.2,1.11,.533,'84a4a3');
  for(let i=0;i<5;i++){
    const x=151.6+i*1.76,y=.95+(i%3)*.10,z=60.5;
    b(x,y,z,1.32,(y-.52)*2,1.1,i%2?'bc7c79':'e2ac8b');
    mesh.tri([x-.69,y+.4,z-.56],[x+.69,y+.4,z-.56],[x,y+.91,z-.56],'845575');
    b(x,y+.52,z,1.19,.25,1.17,'8d5c74');
    b(x,y,z-.57,.28,.31,.06,'efd2a3');
  }
  u([162,.52,61.8],[162,2,61.8],.44,.28,'dbc29f',8);
  for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
    u([162,1.72,61.32],[162+Math.sin(angle)*.76,1.72+Math.cos(angle)*.76,61.32],.058,.083,'a17178',5);
  }

  // Pier deck, structural piles, canopy and a distant wheel.
  f(-63,-99,91,12,-.011,'ac778b');
  b(-64,-.25,-99,90,.45,12,'7b5374');
  for(let x=-108;x<-20;x+=2) f(x,-99,.06,11.8,-.003,'805b77');
  for(const z of [-104.8,-93.2]){
    b(-65,.65,z,91,.095,.13,'fac2a0');
    for(let x=-109;x< -20;x+=4){
      b(x,.32,z,.15,.68,.17,'a15e70');
      if(x%8===3){
        u([x,-5,z],[x,-.15,z],.37,.28,'985e6d',7);
        u([x,-3,z],[x+3.8,-.18,z],.13,.13,'985e6d',6);
      }
    }
  }
  for(const z of [-104.3,-93.7]) u([-22,-.1,z],[-22,3.65,z],.11,.095,'aa7280',7);
  b(-22,3.29,-99,.25,.26,10.7,'855675');
  sign('DE PIER',-21.78,3.32,-99,true,'704f73');
  for(let x=-100;x<-26;x+=15) lamp(x,-101.7);
  for(let i=0;i<6;i++) b(-86+i*2.8,3.45,-102,2.84,.15,4.6,i%2?'eeaa9f':'b26c91');
  for(const x of [-87,-79,-71]) b(x,1.68,-103.7,.16,3.4,.16,'91647c');
  const {x:wheelX,z:wheelZ,y:wheelY}=wheelSite;
  for(const offset of [-4,4]) u([wheelX-1,0,wheelZ+offset],[wheelX,wheelY,wheelZ],.26,.19,'79516d',7);
  ball(wheelX,wheelY,wheelZ,.59,.59,.45,'ffce9d');

  for(let i=0;i<17;i++){
    const z=-171+random()*234,x=lerp(shoreX(z)+4,-24,random());
    if(beachRampCenters.some(center=>Math.abs(z-center)<beachRampWidth/2+1.5)) continue;
    if(bowlDeck(hartBowl,x,z)||hartSandAccess(x,z)) continue;
    u([x,-1.44,z],[x,.53,z],.047,.042,'9a6b75',5);
    const color=i%2?'e8898c':'ecb067';
    u([x,.17,z],[x,.7,z],1.22,.04,color,8);
    b(x,-1.32,z+.65,1.05,.13,1.8,i%2?'cf8096':'f4bd87');
  }
  const duindorp=makeDuindorpWorld({linked:true});
  const {x:duinX,z:duinZ}=duindorpLinkOffset;
  const toCoast=(x,y,z)=>[x+duinX,y,z+duinZ];
  // Fill the view below the harbour edge from the new southbound approach.
  f(230,320,430,396,-1.73,'407b94',1);
  mesh.addModel(duindorp.mesh.data,toCoast);
  shadows.addModel(duindorp.shadows.data,toCoast);
  for(const s of duindorp.cameraSolids()) solids.push({...s,x:s.x+duinX,z:s.z+duinZ});
  for(const {segments,name} of duindorp.rails){
    const points=[segments[0].from,...segments.map(segment=>segment.to)];
    rails.push(makeRail(points.map(point=>toCoast(...point)),name));
  }
  addDuindorpLink(mesh);
  const haagseLamps=[];
  addHaagseLink(mesh,solids,rails,haagseLamps);
  addCity(mesh,solids,rails,haagseLamps);
  addCenter(mesh,solids,rails,haagseLamps);
  addStation(mesh,solids,rails,haagseLamps);
  addCoastSouth(mesh,solids,rails,haagseLamps);
  addNeighbourhoods(mesh,solids,rails,haagseLamps);
  addDowntown(mesh,solids,rails,haagseLamps);
  addRoyalForest(mesh,solids,rails,haagseLamps);
  addNorthDunes(mesh,solids,rails,haagseLamps);
  addStationDistrict(mesh,solids,rails,haagseLamps);
  addMarketDistrict(mesh,solids,rails,haagseLamps);
  addIndustrialDistrict(mesh,solids,rails,haagseLamps);
  addSouthsideDistrict(mesh,solids,rails,haagseLamps);
  addWestsideDistrict(mesh,solids,rails,haagseLamps);
  addEastsideDistrict(mesh,solids,rails,haagseLamps);
  addSegbroekDistrict(mesh,solids,rails,haagseLamps);
  addWateringDistrict(mesh,solids,rails,haagseLamps);
  addLoosduinenDistrict(mesh,solids,rails,haagseLamps);
  addUrbanDistrict(mesh,solids,rails,haagseLamps);
  addRijswijkDistrict(mesh,solids,rails,haagseLamps);
  addDelftDistrict(mesh,solids,rails,haagseLamps);
  addLeidsDistrict(mesh,solids,rails,haagseLamps);
  addWassenaarDistrict(mesh,solids,rails,haagseLamps);
  addWestlandDistrict(mesh,solids,rails,haagseLamps);
  addHoekDistrict(mesh,solids,rails,haagseLamps);
  const duindorpAt=(_x,z)=>z>=duinZ-105;
  const duindorpPlace=(x,z)=>duindorp.place(x-duinX,z-duinZ);
  const linkedRamps=duindorp.ramps.map(ramp=>({...ramp,x:ramp.x+duinX,z:ramp.z+duinZ}));

  const pier=(x,z)=>x<=-19&&x>=-108&&Math.abs(z+99)<5.7;
  const boulevard=(x,z)=>x>=promenadeEdge&&x<=29&&z>=-173&&z<=82;
  const innerHarbor=(x,z)=>x>=20&&x<=58&&z>=78&&z<=harborYardEnd(x);
  const harbor=(x,z)=>innerHarbor(x,z)||(x>=-19.3&&x<=22.7&&z>=78&&z<=107)||
    (x>=quayEnd&&x<=-17&&Math.abs(z-quayCenter(x))<=3.95);
  const dunes=(x,z)=>z>=duneEnd&&z< -173&&x>=promenadeEdge&&x<=dunePathCenter(z)+11.5;
  const beachRamp=(x,z)=>x>=-29.1&&x<=promenadeEdge&&
    beachRampCenters.some(center=>Math.abs(z-center)<=beachRampWidth/2);
  const streets=(x,z)=>x>=28&&x<=74&&z>=-155&&z<=84;
  const overlook=(x,z)=>x>=132&&x<=171&&z>=29&&z<=77;
  const park=(x,z)=>overlook(x,z)||(x>=74&&x<=140&&z>=-35&&z<=67);
  const parkBridge=(x,z)=>x>=parkBridgeEnds[0]&&x<=parkBridgeEnds[1]&&Math.abs(z-parkBridgeZ)<=2.65;
  const bridge=(x,z)=>parkBridge(x,z)||harborCrossing(x,z)||duindorp.bridge(x-duinX,z-duinZ);
  const pond=(x,z)=>x>=94&&x<=122&&z>parkLake[0][0]&&z<parkLake.at(-1)[0]&&x>lakeEdge(z,-1)&&x<lakeEdge(z,1);
  const southBeach=(x,z)=>z>=southBounds.north&&z<=southBounds.south&&x>=southShore(z)&&x<=southBounds.right;
  const district=(x,z)=>roofGround(x,z)||harborRoofLink(x,z)?6:southBeach(x,z)||(z>=118&&harborCrossing(x,z))?5:megaPark(x,z)||megaLink(x,z)?4:
    park(x,z)?3:streets(x,z)&&x>=42&&!innerHarbor(x,z)?2:1;
  const bowlAt=(x,z)=>bowls.find(b=>Math.abs(x-b.x)<b.rx&&Math.abs(z-b.z)<b.rz&&bowlRadius(b,x,z)<1);
  const bowlSpot=(x,z)=>bowls.some(b=>bowlDeck(b,x,z))||hartEntry(x,z)||hartSandAccess(x,z);

  function surface(x,z,bowlContact){
    if(hkLandAt(x,z)) return hkSurface(x,z);
    if(wlLandAt(x,z)) return wlSurface(x,z);
    if(wassLandAt(x,z)) return wassSurface(x,z);
    if(leidsLandAt(x,z)) return leidsSurface(x,z);
    if(delftLandAt(x,z)) return delftSurface(x,z);
    if(rijswijkLandAt(x,z)) return rijswijkSurface(x,z);
    if(urbanAt(x,z)) return urbanSurface(x,z);
    if(industrialLandAt(x,z)) return industrialSurface(x,z);
    if(southsideLandAt(x,z)) return southsideSurface(x,z);
    if(marketLandAt(x,z)) return marketSurface(x,z);
    if(hsLandAt(x,z)) return hsSurface(x,z);
    if(northLandAt(x,z)) return northSurface(x,z);
    if(royalLandAt(x,z)) return royalSurface(x,z);
    if(eastsideLandAt(x,z)) return eastsideSurface(x,z);
    if(downtownLandAt(x,z)) return downtownSurface(x,z);
    if(hoodLandAt(x,z)) return hoodSurface(x,z);
    if(segbroekAt(x,z)) return segbroekSurface(x,z);
    if(coastSouthLandAt(x,z)) return coastSouthSurface(x,z);
    if(loosduinenAt(x,z)) return loosduinenSurface(x,z);
    if(wateringLandAt(x,z)) return wateringSurface(x,z);
    if(westsideLandAt(x,z)) return westsideSurface(x,z);
    if(transitLandAt(x,z)) return 0;
    if(centerLandAt(x,z)) return centerSurface(x,z);
    if(cityLandAt(x,z)) return citySurface(x,z);
    if(haagseLandAt(x,z)) return 0;
    if(duindorpLinkAt(x,z)) return 0;
    if(duindorpAt(x,z)) return duindorp.surface(x-duinX,z-duinZ);
    if(hartEntry(x,z)) return hartBowl.rim*clamp((-17.7-x)/4.3,0,1);
    if(hartSandAccess(x,z)) return lerp(-1.43,hartBowl.rim,(z-34.8)/7.4);
    for(const bowl of bowls){
      if(bowlDeck(bowl,x,z)){
        const radius=bowlRadius(bowl,x,z);
        if(bowl===hartBowl&&bowlContact&&radius<1){
          const height=bowlContact.height(x,z);
          if(Number.isFinite(height)) return height;
        }
        return transitionY(bowl,radius);
      }
    }
    if(harborCrossing(x,z)) return crossingY(z);
    if(parkBridge(x,z)) return bridgeHeight(x);
    if(southBeach(x,z)) return x<promenadeEdge?-1.43:inPumpTrack(x,z)?pumpHeight(x,z):0;
    const beach=x<promenadeEdge&&z>=duneEnd&&z<=shoreEnd&&x>=shoreX(z);
    let floor=pond(x,z)?-8:roofGround(x,z)?roofHeight(x,z):harborRoofLink(x,z)||megaPark(x,z)||megaLink(x,z)||boulevard(x,z)||pier(x,z)||harbor(x,z)||
      dunes(x,z)||streets(x,z)||park(x,z)?0:beach?-1.43:-8;
    if(beachRamp(x,z)) floor=-1.43*clamp((promenadeEdge-x)/(promenadeEdge+29),0,1);
    if(megaBanksAt(x,z)){
      const bank=megaBankAt(x,z);
      if(bank) return megaBankHeight(x,z,bank);
    }
    for(const r of ramps){
      if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2) floor=Math.max(floor,r.height(z));
    }
    return floor;
  }
  // Static collision boxes are indexed in horizontal cells, including their camera and rider margins.
  const collisionCells=new Map(),cellSize=12,emptyCell=[];
  for(const s of solids){
    const minX=Math.floor((s.x-s.w/2-.24)/cellSize),maxX=Math.floor((s.x+s.w/2+.24)/cellSize);
    const minZ=Math.floor((s.z-s.d/2-.24)/cellSize),maxZ=Math.floor((s.z+s.d/2+.24)/cellSize);
    for(let i=minX;i<=maxX;i++) for(let j=minZ;j<=maxZ;j++){
      const key=i+':'+j;
      if(!collisionCells.has(key)) collisionCells.set(key,[]);
      collisionCells.get(key).push(s);
    }
  }
  const nearbySolids=(x,z)=>collisionCells.get(Math.floor(x/cellSize)+':'+Math.floor(z/cellSize))??emptyCell;
  const cameraSolids=(anchor,eye)=>{
    const solids=new Set();
    const left=Math.floor(Math.min(anchor[0],eye[0])/cellSize),right=Math.floor(Math.max(anchor[0],eye[0])/cellSize);
    const north=Math.floor(Math.min(anchor[2],eye[2])/cellSize),south=Math.floor(Math.max(anchor[2],eye[2])/cellSize);
    for(let i=left;i<=right;i++) for(let j=north;j<=south;j++){
      for(const solid of collisionCells.get(i+':'+j)??emptyCell) solids.add(solid);
    }
    return solids;
  };
  const lightPools=new Mesh(), lamps=duindorp.lamps.map(point=>toCoast(...point)).concat(haagseLamps);
  lightPools.addModel(duindorp.lightPools.data,toCoast);
  for(const [x,z] of lampSites){
    for(const side of [-.38,.38]) lamps.push([x+side,3.87,z]);
    const ground=surface(x,z);
    if(ground<-.5||ground>1.3) continue;
    const edge=angle=>{
      const dx=2.7*Math.cos(angle), dz=3.15*Math.sin(angle);
      let scale=1;
      while(scale>.125&&Math.abs(surface(x+dx*scale,z+dz*scale)-ground)>.25) scale*=.5;
      const px=x+dx*scale, pz=z+dz*scale;
      return [px,surface(px,pz)+.015,pz];
    };
    addLightDisc(lightPools,[x,ground+.015,z],edge,'ffcc86',.79);
  }
  return {mesh,shadows,murals,lightPools,lamps,motion:{flags,wheel:makeWheelMotion()},nearbySolids,cameraSolids,ramps:[...ramps,...linkedRamps,cityKicker,centerKicker,...coastSouthRamps,hoodKicker,downtownKicker,royalKicker,northKicker,hsKicker,...marketRamps,...industrialRamps,...southsideRamps,...westsideRamps,...eastsideRamps,...segbroekRamps,...wateringRamps,...loosduinenRamps,...urbanRamps,...rijswijkRamps,...delftRamps,...leidsRamps,...wassRamps,...wlRamps,...hkRamps],rails,
    pier,boulevard,harbor,innerHarbor,dunes,beachRamp,bridge,overlook,duindorpAt,duindorpPlace,hoekAt:hkLandAt,westlandAt:wlLandAt,wassAt:wassLandAt,leidsAt:leidsLandAt,delftAt:delftLandAt,rijswijkAt:rijswijkLandAt,urbanAt,loosduinenAt,wateringAt:wateringLandAt,segbroekAt,eastsideAt:(x,z)=>eastsideLandAt(x,z)&&!royalLandAt(x,z)&&!industrialLandAt(x,z),ceilingAt:eastsideCeilingAt,westsideAt:(x,z)=>westsideLandAt(x,z)&&!coastSouthLandAt(x,z)&&!southsideLandAt(x,z)&&!marketLandAt(x,z),southsideAt:(x,z)=>southsideLandAt(x,z)&&!industrialLandAt(x,z)&&!marketLandAt(x,z),industrialAt:industrialLandAt,marketAt:(x,z)=>marketLandAt(x,z)&&!hsLandAt(x,z),hsAt:hsLandAt,northDuneAt:northLandAt,royalAt:(x,z)=>royalLandAt(x,z)&&!downtownLandAt(x,z),downtownAt:(x,z)=>Boolean(downtownPlace(x,z)),hoodAt:(x,z)=>hoodLandAt(x,z)||(x>=570&&x<=598.5&&z>=425&&z<=453)||(x>=825&&x<=845&&z>=330&&z<=365),southAt:(x,z)=>coastSouthLandAt(x,z)||(z>=480&&z<510&&x>=35&&x<=150),centerAt:(x,z)=>stationLandAt(x,z)||centerLandAt(x,z)||(x>=600&&x<=655&&z>=90&&z<=200&&centerRoadAt(x,z,10)),haagseLinkAt:(x,z)=>haagseLandAt(x,z)||cityLandAt(x,z)||centerLandAt(x,z)||stationLandAt(x,z)||hoodLandAt(x,z)||downtownLandAt(x,z)||royalLandAt(x,z)||northLandAt(x,z)||hsLandAt(x,z)||marketLandAt(x,z)||industrialLandAt(x,z)||southsideLandAt(x,z)||westsideLandAt(x,z)||eastsideLandAt(x,z)||segbroekAt(x,z)||wateringLandAt(x,z)||loosduinenAt(x,z)||urbanAt(x,z)||rijswijkLandAt(x,z)||delftLandAt(x,z)||leidsLandAt(x,z)||wassLandAt(x,z)||wlLandAt(x,z)||hkLandAt(x,z),bowlAt,bowlSpot,hartBowlTriangles,
    pumpTrack:(x,z)=>hkPumpAt(x,z)||wlPumpAt(x,z)||wassPumpAt(x,z)||leidsPumpAt(x,z)||delftInside(delftHalfpipe,x,z)||Boolean(rijswijkPumpAt(x,z))||cromvlietPumpAt(x,z)||urbanInside(cromvlietHalfpipe,x,z)||urbanInside(cromvlietQuarter,x,z)||loosduinenInside(bokkeHalfpipe,x,z)||loosduinenInside(bokkeQuarter,x,z)||wateringPumpAt(x,z)||wateringInside(gaardeHalfpipe,x,z)||wateringInside(gaardeQuarter,x,z)||segbroekInside(pexHalfpipe,x,z)||segbroekInside(pexQuarter,x,z)||eastsideTunnelAt(x,z)||eastsideViaductHeight(x,z)>0||westsideHillAt(x,z)||southsidePumpAt(x,z)||southsideInside(southsideHalfpipe,x,z)||southsideInside(southsideQuarter,x,z)||inPumpTrack(x,z)||(megaBanksAt(x,z)&&!!megaBankAt(x,z)),district,surface};
}
