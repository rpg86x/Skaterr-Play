'use strict';

// Fill the remaining space between the museum quarter and the western suburbs.
// Pex and Meer en Bos occupy unused inland strips of the existing coastal terrain.
const segbroekBounds=[
  {left:239.5,right:282.5,north:450,south:510},
  {left:265,right:282.5,north:510,south:535},
  {left:282.5,right:598.5,north:496,south:535},
  {left:265,right:450,north:535,south:575}
];
const segbroekCanal={left:430,right:445,north:496,south:575};
const segbroekBridges=[
  {left:430,right:445,north:507,south:523},
  {left:430,right:445,north:544,south:560}
];
const pexPark={left:163,right:265,north:710,south:885};
const pexSkatepark={left:168,right:238,north:725,south:799};
const pexHalfpipe={left:171,right:190,north:746,south:780,height:2.2,transition:6.7};
const pexQuarter={left:218,right:235,north:774,south:784,height:2.45,transition:10};
const meerEnBos={left:163,right:265,north:885,south:935};
// These edges exactly follow the coastal mesh grid so the water is a real cutout.
const segbroekLake={left:45+220*26/37,right:45+220*31/37,north:895,south:925};
const segbroekFruit={left:280,right:405,north:630,south:680};
const segbroekStart={x:550,z:515,heading:Math.PI/2};
const pexStart={x:200,z:730,heading:Math.PI};
const segbroekTramStart={x:315,z:573,heading:0,speed:5};
const segbroekTramSections=[
  [[315,558],[315,544],[315,532],[317,525],[321,520],[327,516],[335,515],[360,515],[380,515],[395,515]],
  [[401,515],[430,515],[445,515],[475,515],[480,515]],
  [[486,515],[520,515],[560,515],[590,515]]
];
const segbroekTramAnchors=[[315,573],...segbroekTramSections.flat(),[596,515]];
const segbroekTramPath=westsideDensify(segbroekTramAnchors,24);
const segbroekMuseumLink=[
  [550,515],[580,515],[590,500],[590,475],[580.5,447],[564.5,449],[540.5,445],[519.5,447],[490.5,447],[477.5,447],
  ...statenRoute.slice(0,-1).reverse().map(([x,z])=>[x+duindorpLinkOffset.x,z+duindorpLinkOffset.z]),
  [243.5,414],[243.5,422],[246.5,445],[250,465],[255,485],[265,500],[278,525],[265,545],[240,545],[205,545],
  [185,565],[171,566],[151,553],[134,539],[119.5,521],[119.5,504],[100,485],[78,485],[53,486]
];
const segbroekCoastOut=coastSouthPath.slice(
  coastSouthPath.findIndex(([x,z])=>x===88&&z===1002),
  coastSouthPath.findIndex(([x,z])=>x===53&&z===486)+1).reverse().slice(1);
const segbroekCoastReturn=coastSouthPath.slice(
  coastSouthPath.findIndex(([x,z])=>x===141&&z===815),
  coastSouthPath.findIndex(([x,z])=>x===88&&z===1002)+1).reverse().slice(1);
const segbroekInland=[
  [185,815],[225,815],[245,815],[245,855],[245,895],[245,935],[285,935],[285,895],
  [315,865],[350,845],[385,825],[415,795],[415,755],[390,715],[355,685],[315,675],
  [285,650],[280,610],[280,575],[305,552],[335,552],[365,552],[350,530],
  [350,515],[375,515],[400,515],[415,530],[415,552],[437.5,552],[460,552],
  [480,530],[510,520],[540,520],[550,515]
];
const segbroekAnchors=[...segbroekMuseumLink,...segbroekCoastOut,...segbroekCoastReturn,...segbroekInland];
const segbroekPath=westsideDensify(segbroekAnchors,27);
const segbroekNames={
  '550,515':'Regentessekwartier','477.5,447':'Museumplaza','246.5,402':'Geuzenkwartier',
  '265,545':'Bloemenbuurt','53,850':'Westduinpark','88,1002':'Kijkduin',
  '185,815':'Bosjes van Pex','245,895':'Bohemen en Meer en Bos','285,650':'Vruchtenbuurt',
  '305,552':'Goudenregenplein','365,552':'Fahrenheitstraat','350,515':'Bomenbuurt',
  '400,515':'Laan van Meerdervoort','415,552':'Heesterbuurt','437.5,552':'Valkenboskade',
  '480,530':'Valkenboskwartier','510,520':'Weimarstraat','540,520':'Koningsplein'
};
function segbroekCheckpoints(path,names){
  return path.slice(1).map(([x,z],i)=>{
    const [a,b]=path[i],last=i===path.length-2;
    return {x,z,heading:Math.atan2(x-a,b-z),radius:last?3.5:Math.min(4.5,Math.hypot(x-a,z-b)*.37),minY:-.35,
      ...(names[[x,z]]?{name:names[[x,z]]}:{}),...(last?{finishLine:true}:{})};
  });
}
const segbroekGates=segbroekCheckpoints(segbroekPath,segbroekNames);
const segbroekTramGates=segbroekCheckpoints(segbroekTramPath,{
  '315,558':'Goudenregenstraat','335,515':'Laan van Meerdervoort','430,515':'Valkenboskade','596,515':'Regentessekwartier'
});
const segbroekPexKicker={x:213,z:754,w:5.8,d:8,h:1.10,dir:-1};
const segbroekPexBank={x:230,z:746,w:5,d:7,h:.94,dir:-1};
const segbroekKoningsKicker={x:565,z:522,w:5.2,d:7,h:.96,dir:-1};
const segbroekRamps=[segbroekPexKicker,segbroekPexBank,segbroekKoningsKicker];
for(const r of segbroekRamps) r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;
const segbroekSpots={
  bomenbuurt:{name:'Bomenbuurt',spawn:{x:350,z:531,heading:-Math.PI/2}},
  bloemenbuurt:{name:'Bloemenbuurt',spawn:{x:278,z:545,heading:Math.PI/2}},
  vruchtenbuurt:{name:'Vruchtenbuurt',spawn:{x:340,z:650,heading:Math.PI/2}},
  regentessekwartier:{name:'Regentessekwartier',spawn:segbroekStart},
  koningsplein:{name:'Koningsplein',spawn:{x:575,z:525,heading:-Math.PI/2}},
  weimarstraat:{name:'Weimarstraat',spawn:{x:525,z:520,heading:Math.PI/2}},
  valkenboskwartier:{name:'Valkenboskwartier',spawn:{x:487,z:515,heading:Math.PI/2}},
  valkenboskade:{name:'Valkenboskade',spawn:{x:422,z:530,heading:Math.PI}},
  heesterbuurt:{name:'Heesterbuurt',spawn:{x:403,z:552,heading:Math.PI/2}},
  fahrenheitstraat:{name:'Fahrenheitstraat',spawn:{x:365,z:552,heading:Math.PI/2}},
  goudenregenplein:{name:'Goudenregenplein',spawn:{x:315,z:563,heading:0}},
  laanMeerdervoort:{name:'Laan van Meerdervoort',spawn:{x:370,z:515,heading:Math.PI/2}},
  segbroekTram:{name:'Goudenregenplein · Tramroute',spawn:segbroekTramStart},
  bosjesPex:{name:'Bosjes van Pex',spawn:{x:185,z:815,heading:Math.PI/2}},
  pexSkatepark:{name:'Bosjes van Pex · Skatepark',spawn:pexStart},
  bohemenMeerBos:{name:'Bohemen en Meer en Bos',spawn:{x:245,z:910,heading:Math.PI}}
};
function segbroekInside(b,x,z){return x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;}
function segbroekLandAt(x,z){return segbroekBounds.some(b=>segbroekInside(b,x,z));}
function segbroekLakeAt(x,z){return segbroekInside(segbroekLake,x,z);}
function segbroekWaterAt(x,z){
  return segbroekLakeAt(x,z)||segbroekInside(segbroekCanal,x,z)&&!segbroekBridges.some(b=>segbroekInside(b,x,z));
}
function segbroekAt(x,z){return segbroekLandAt(x,z)||segbroekInside(pexPark,x,z)||segbroekInside(meerEnBos,x,z)||segbroekInside(segbroekFruit,x,z);}
function segbroekPlace(x,z){
  if(!segbroekAt(x,z)) return null;
  if(segbroekInside(pexSkatepark,x,z)) return 'Bosjes van Pex · Skatepark';
  if(segbroekInside(pexPark,x,z)) return 'Bosjes van Pex';
  if(segbroekInside(meerEnBos,x,z)) return 'Bohemen en Meer en Bos';
  if(segbroekInside(segbroekFruit,x,z)) return 'Vruchtenbuurt';
  if(x>=302&&x<=328&&z>=570) return 'Goudenregenplein · Tramroute';
  if(x>=302&&x<=328&&z>=537) return 'Goudenregenplein';
  if(x>=340&&x<=410&&z>=510&&z<=518) return 'Laan van Meerdervoort';
  if(x>=415&&x<=465) return 'Valkenboskade';
  if(x>=465&&x<510) return 'Valkenboskwartier';
  if(x>=510&&x<540) return 'Weimarstraat';
  if(x>=565&&z>=520) return 'Koningsplein';
  if(x>=540) return 'Regentessekwartier';
  if(z>=535&&x>=386) return 'Heesterbuurt';
  if(z>=535&&x>=350) return 'Fahrenheitstraat';
  if(z<535&&x>=282.5) return 'Bomenbuurt';
  return 'Bloemenbuurt';
}
function segbroekSurface(x,z){
  if(segbroekWaterAt(x,z)) return -8;
  if(segbroekInside(pexHalfpipe,x,z)) return southsideTransitionHeight(pexHalfpipe,x,z,true);
  if(segbroekInside(pexQuarter,x,z)) return southsideTransitionHeight(pexQuarter,x,z);
  for(const r of segbroekRamps) if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2) return r.height(z);
  if(coastSouthLandAt(x,z)) return coastSouthSurface(x,z);
  if(westsideLandAt(x,z)) return westsideSurface(x,z);
  return 0;
}
const segbroekRoadPaths=[
  [[550,515],[580,515],[590,500],[590,475],[580.5,447]],
  [[243.5,422],[246.5,445],[250,465],[255,485],[265,500],[278,525],[265,545],[240,545],[205,545],[185,565],[171,566]],
  [[245,935],[285,935]],
  [[315,675],[285,650],[280,610],[280,575],[305,552],[335,552],[365,552],[350,530],[350,515],[375,515],[400,515],[415,530],[415,552],[437.5,552],[460,552],[480,530],[510,520],[540,520],[550,515]],
  segbroekTramAnchors,
  [[185,815],[185,799],[200,790]],
  [[245,815],[238,805],[238,790],[230,790]],
  [[285,650],[310,650],[340,650],[365,650],[390,650]],
  [[315,552],[315,515],[350,515],[390,515],[415,515],[437.5,515],[465,515],[490,515],[520,515],[550,515]],
  [[245,875],[245,895],[245,925],[245,935]]
];
function segbroekRoadAt(x,z,radius=8){
  return segbroekRoadPaths.some(path=>industrialPathNear(path,x,z,radius));
}
function segbroekRoadHeight(x,z){
  if(segbroekAt(x,z)) return segbroekSurface(x,z);
  if(coastSouthLandAt(x,z)) return coastSouthSurface(x,z);
  if(westsideLandAt(x,z)) return westsideSurface(x,z);
  if(hoodLandAt(x,z)) return hoodSurface(x,z);
  if(marketLandAt(x,z)) return marketSurface(x,z);
  return 0;
}
function segbroekRailPoints(path,side){
  return path.map(([x,z],i)=>{
    const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);
    return [x-(d-b)/len*side,.31,z+(c-a)/len*side];
  });
}

function addSegbroekDistrict(mesh,solids,rails,lamps){
  const paint='96d9d4',stone='d0c4ae';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const box=(x,z,w,d,h,c,base=0)=>{trim(x,base+h/2,z,w,h,d,c);solids.push({x,z,w,d,base,top:base+h});};
  const tile=(l,r,n,s,c='c5b7ad')=>{
    rect(l,r,n,s,.021,c);
    for(let x=l;x<r;x+=3.8) rect(x,x+.05,n,s,.027,'a7a5a1');
    for(let z=n;z<s;z+=3.8) rect(l,r,z,z+.05,.027,'a7a5a1');
  };
  const polyRail=(name,points,color='d5d9d3',supports=true)=>{
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],length=Math.hypot(b[0]-a[0],b[2]-a[2]),count=Math.max(1,Math.ceil(length/6));
      mesh.tube(a,b,.055,.055,color,7);
      if(supports) for(let j=0;j<count;j++){
        const t=(j+.5)/count,[x,y,z]=a.map((v,k)=>lerp(v,b[k],t));
        mesh.tube([x,Math.min(y,segbroekWaterAt(x,z)?0:segbroekSurface(x,z)),z],[x,y,z],.05,.043,'777a84',6);
      }
    }
    rails.push(makeRail(points,name));
  };
  const rail=(name,a,b,c)=>polyRail(name,[a,b],c);
  const tree=(x,z,i,scale=1)=>{
    const y=segbroekSurface(x,z),h=(3.4+i%4*.59)*scale;
    mesh.tube([x,y,z],[x+.1,y+h,z],.18*scale,.09*scale,'806b59',6);
    mesh.ellipsoid(x,y+h+.35*scale,z,1.9*scale,2.1*scale,1.8*scale,i%2?'719983':'8eac7a',9,5);
    mesh.ellipsoid(x+.7*scale,y+h+.6*scale,z+.3*scale,1.1*scale,1.2*scale,1.1*scale,'9bb48c',7,4);
    solids.push({x,z,w:.4*scale,d:.4*scale,base:y,top:y+h});
  };
  const lamp=(x,z)=>{
    const y=segbroekSurface(x,z);
    mesh.tube([x,y,z],[x,y+3.8,z],.08,.055,'646977',6);
    trim(x,y+3.78,z,.45,.25,.36,'ffe1a4');trim(x,y+3.96,z,.54,.11,.44,'646977');lamps.push([x,y+3.66,z]);
  };
  const bench=(x,z)=>{
    const y=segbroekSurface(x,z);
    box(x,z,2.4,.62,.44,'917568',y);trim(x,y+.78,z-.22,2.4,.42,.18,'ba9677');
  };
  const label=(text,x,y,z,facing=1,cell=.15,back='617d78',drawBoard=true)=>{
    const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','001','101','111'],Q:['111','101','101','111','001'],X:['101','101','010','101','101'],Y:['101','101','010','010','010']};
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
    const y=segbroekSurface(x,z)+2.45,w=label(text,x,y,z,facing);
    label(text,x,y,z,-facing,.15,'617d78',false);
    for(const side of [-.35,.35]) mesh.tube([x+w*side,y-2.45,z],[x+w*side,y-.53,z],.065,.065,'606d73',5);
  };
  // Berlage-inspired brick homes with original gables, bay windows and colorful shop awnings.
  const home=(x,z,i,w=10,d=9,shop=null)=>{
    const h=7.6+i%4*.75,c=['b78370','c7a48a','a98076','bca68d','b19d96'][i%5];
    box(x,z,w,d,h,c);
    const a=[x-w/2-.2,h,z-d/2-.2],b=[x+w/2+.2,h,z-d/2-.2],f=[x+w/2+.2,h,z+d/2+.2],g=[x-w/2-.2,h,z+d/2+.2];
    const p=[x-w*.31,h+2.25,z],q=[x+w*.31,h+2.25,z];
    mesh.quad(a,p,q,b,'796575');mesh.tri(b,q,f,'8a7580');mesh.quad(f,q,p,g,'796575');mesh.tri(g,p,a,'8a7580');
    for(const side of [-1,1]){
      for(let y=2.25;y<h-.8;y+=2.7) for(let u=-w/2+1.9;u<w/2-.9;u+=3.4){
        trim(x+u,y,z+side*(d/2+.08),1.85,1.65,.15,stone);
        trim(x+u,y,z+side*(d/2+.18),1.54,1.38,.10,'68859a');
        trim(x+u,y,z+side*(d/2+.26),.07,1.4,.09,stone);
      }
      trim(x,h-.16,z+side*(d/2+.09),w,.22,.23,stone);
      trim(x,1.1,z+side*(d/2+.15),1.35,2.2,.19,'6c6d74');
      if(i%4===0) trim(x,4.7,z+side*(d/2+.35),2.5,1.7,.5,'c1ada0');
    }
    if(shop){
      trim(x,1.72,z-d/2-.16,w-.65,3,.18,'71939e');
      trim(x,3.55,z-d/2-.43,w+.20,.39,.85,['aa7891','729e8c','bfaa74','9a92a8'][i%4]);
      label(shop,x,4.21,z-d/2-.16,-1,.145,'776d82');
    }
  };
  // New land pieces fill the existing geographic gaps. Water is cut from both the render and terrain.
  for(const b of segbroekBounds){
    const xs=[b.left,b.right],zs=[b.north,b.south];
    for(const x of [segbroekCanal.left,segbroekCanal.right]) if(x>b.left&&x<b.right) xs.push(x);
    for(const z of [segbroekCanal.north,segbroekCanal.south]) if(z>b.north&&z<b.south) zs.push(z);
    xs.sort((a,b)=>a-b);zs.sort((a,b)=>a-b);
    for(let i=1;i<xs.length;i++) for(let j=1;j<zs.length;j++){
      const l=xs[i-1],r=xs[i],n=zs[j-1],s=zs[j];
      if(!segbroekInside(segbroekCanal,(l+r)/2,(n+s)/2)) rect(l,r,n,s,-.021,'aaa99f');
    }
  }
  for(const w of [segbroekCanal,segbroekLake]){
    rect(w.left,w.right,w.north,w.south,-1.38,'52899c',1);
    for(const [a,b] of [[[w.left,w.north],[w.right,w.north]],[[w.left,w.south],[w.right,w.south]],
      [[w.left,w.north],[w.left,w.south]],[[w.right,w.north],[w.right,w.south]]])
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'9c9b99',0,true);
  }
  for(const [i,b] of segbroekBridges.entries()){
    rect(b.left,b.right,b.north,b.south,.024,'cabaa8');
    for(const z of [b.north+.25,b.south-.25])
      rail('Valkenbos_Bridge_'+i+'_'+z,[b.left+.25,.65,z],[b.right-.25,.65,z],'e5d8b8');
  }
  for(const x of [428,447]) for(const [i,[a,b]] of [[498,505],[525,542],[562,573]].entries())
    rail('Valkenboskade_'+x+'_'+i,[x,.66,a],[x,.66,b],'dfd5ba');
  // Compact townhouses fill the new strip; the tramway and plazas remain clear.
  const rows=[
    [246,454,1,12,0],[250,475,2,12,1],
    [292,502,11,12,0],[292,528,5,12,0],[365,528,4,12,0],
    [455,502,11,12,0],[455,529,9,12,0],
    [275,565,5,12,0],[345,565,6,12,0]
  ];
  for(const [row,[x,z,count,gap,axis]] of rows.entries()) for(let i=0;i<count;i++){
    const px=x+(axis?0:i*gap),pz=z+(axis?i*gap:0);
    if(!segbroekLandAt(px,pz)||segbroekRoadAt(px,pz,10.6)||segbroekWaterAt(px,pz)||
      Object.values(segbroekSpots).some(({spawn})=>Math.hypot(px-spawn.x,pz-spawn.z)<11)||
      segbroekRamps.some(r=>Math.abs(px-r.x)<r.w/2+8&&Math.abs(pz-r.z)<r.d/2+8)) continue;
    home(px,pz,row+i,10,9,row%3===0?['CAFE','BAKKER','MODE','KOFFIE'][i%4]:null);
  }
  for(const x of [292,323,378,418,467,505]){
    for(const z of [501,530]) if(segbroekLandAt(x,z)&&!segbroekRoadAt(x,z,9)&&!segbroekWaterAt(x,z)&&
      !Object.values(segbroekSpots).some(({spawn})=>Math.hypot(x-spawn.x,z-spawn.z)<7)){
      tree(x,z,x%5,.95);lamp(x+3,z);
    }
  }
  sign('BOMENBUURT',348,527,1);sign('BLOEMENBUURT',282,557,1);sign('FAHRENHEITSTRAAT',365,543,1);
  sign('VALKENBOSKADE',422,529,1);sign('HEESTERBUURT',403,566,1);
  sign('WEIMARSTRAAT',525,529,1);sign('REGENTESSEKWARTIER',550,503,1);
  sign('GOUDENREGENPLEIN',308,557,1);sign('LAAN VAN MEERDERVOORT',379,501,1);
  tile(540,588,519,535,'c3b9ae');sign('KONINGSPLEIN',574,529,1);
  rail('Koningsplein_Ledge',[544,.55,532],[557,.55,532],'dfd9cf');
  // The Vruchtenbuurt adds a pocket plaza between existing residential rows.
  tile(310,395,642,668,'c2b9ae');sign('VRUCHTENBUURT',340,642,1);
  rail('Vruchtenbuurt_Rail',[319,.63,659],[379,.63,659],'e5d5ba');
  for(const [x,z] of [[315,667],[386,666]]) if(!segbroekRoadAt(x,z,8)){lamp(x,z);bench(x+3,z);}
  // Two parallel tram tracks and their curving rails connect Goudenregenplein to Regentesse.
  for(const [i,path] of segbroekTramSections.entries()){
    for(const [j,side] of [0,1.4,3.6,5.0].entries()){
      const points=segbroekRailPoints(path,side);
      polyRail('Segbroek_Tram_'+i+'_'+j,points,'c5d0d5',false);
      for(let k=1;k<points.length;k++){
        const a=points[k-1],b=points[k],length=Math.hypot(b[0]-a[0],b[2]-a[2]);
        for(let distance=1.6;distance<length;distance+=3.2){
          const t=distance/length,x=lerp(a[0],b[0],t),z=lerp(a[2],b[2],t);
          trim(x,.12,z,.38,.20,.38,'847e83');
        }
      }
    }
    for(const [x,z] of [path[0],path.at(-1)]) rect(x-.22,x+.22,z-.85,z+5.9,.05,'e1c49b');
  }
  for(const x of [340,385,460,505,555]){
    mesh.tube([x,0,509],[x,4.1,509],.08,.06,'787984',6);
    mesh.tube([x,4.02,509],[x,4.02,522],.04,.04,'777783',5);
    mesh.tube([x,4.02,516],[x+Math.min(40,590-x),4.02,516],.028,.028,'909098',5);
  }
  sign('TRAM GRIND ROUTE',325,565,1);
  // Pex: leafy park, sports fields and an original concrete skatepark with real transition terrain.
  rect(163,265,710,885,.004,'83a183');
  tile(168,238,725,799,'b8b2b5');sign('BOSJES VAN PEX',198,721,1);sign('PEX SKATEPARK',223,733,1);
  const transition=(r,halfpipe,name)=>{
    for(let i=0;i<64;i++){
      const a=lerp(r.north,r.south,i/64),b=lerp(r.north,r.south,(i+1)/64);
      const y=southsideTransitionHeight(r,r.left,a,halfpipe),v=southsideTransitionHeight(r,r.left,b,halfpipe);
      mesh.quad([r.left,y+.013,a],[r.left,v+.013,b],[r.right,v+.013,b],[r.right,y+.013,a],i%8<4?'91a7b3':'a4b9bf');
      for(const x of [r.left,r.right]) mesh.quad([x,0,a],[x,0,b],[x,v,b],[x,y,a],'737e96',0,true);
    }
    for(const z of halfpipe?[r.north,r.south]:[r.north]){
      mesh.quad([r.left,0,z],[r.right,0,z],[r.right,r.height,z],[r.left,r.height,z],'76859a',0,true);
      rail(name+'_'+z,[r.left+.10,r.height+.055,z],[r.right-.10,r.height+.055,z],'f0d7a1');
    }
  };
  transition(pexHalfpipe,true,'Pex_Miniramp_Coping');
  transition(pexQuarter,false,'Pex_Quarter_Coping');
  rail('Pex_Central_Rail',[200,.67,745],[200,.67,779],'f5d6a8');
  rail('Pex_Street_Rail',[207,.65,739],[232,.65,739],'d8e1de');
  box(220,764,22,1.45,.42,'9b9ba8');rail('Pex_Manual_Ledge',[209,.55,764],[231,.55,764]);
  for(const [x,z] of [[170,730],[236,730],[170,796],[236,796]]) lamp(x,z);
  rect(170,224,832,861,.018,'729d77');
  for(const z of [833,860]) rect(171,223,z-.08,z+.08,.025,'e5e2c6');
  for(const x of [171,197,223]) rect(x-.08,x+.08,833,860,.025,'e5e2c6');
  for(const [x,z] of [[186,873],[222,873],[170,824],[225,824]]){tree(x,z,x%5,1.12);bench(x+3,z);}
  sign('SPORTLAAN',230,830,1);
  for(const [i,[x,z]] of [[170,712],[188,713],[208,713],[232,714],[251,737],[254,767],[252,790],
    [171,804],[219,805],[258,835],[252,874],[171,884],[195,885],[175,860],[229,860]].entries()){
    if(!segbroekRoadAt(x,z,9)&&!westsideRoadAt(x,z,9)&&!coastSouthRoadAt(x,z,10)) tree(x,z,i,1.12);
  }
  // Meer en Bos: the grid-aligned lake is surrounded by woodland and a rideable quay.
  for(const [l,r,n,s] of [[165,segbroekLake.left,885,935],[segbroekLake.right,265,885,935],
    [segbroekLake.left,segbroekLake.right,885,895],[segbroekLake.left,segbroekLake.right,925,935]])
    rect(l,r,n,s,.005,'82a180');
  rail('Meer_en_Bos_Lake_Rail',[segbroekLake.right+1,.65,897],[segbroekLake.right+1,.65,923],'e6d7bd');
  for(const [i,[x,z]] of [[175,892],[180,910],[174,928],[190,930],[236,887],[255,890],[253,915],[233,932]].entries())
    if(!westsideRoadAt(x,z,9)&&!segbroekRoadAt(x,z,9)&&!coastSouthRoadAt(x,z,10)) tree(x,z,i,1.05);
  sign('MEER EN BOS',238,890,1);sign('BOHEMEN',254,925,1);
  for(const r of segbroekRamps){
    const l=r.x-r.w/2,rr=r.x+r.w/2;
    for(let i=0;i<16;i++){
      const a=r.z-r.d/2+i*r.d/16,b=a+r.d/16;
      mesh.quad([l,r.height(a),a],[l,r.height(b),b],[rr,r.height(b),b],[rr,r.height(a),a],'a4b9bf');
      for(const x of [l,rr]) mesh.quad([x,0,a],[x,0,b],[x,r.height(b),b],[x,r.height(a),a],'81939e',0,true);
    }
    mesh.quad([l,0,r.z-r.d/2],[rr,0,r.z-r.d/2],[rr,r.h,r.z-r.d/2],[l,r.h,r.z-r.d/2],'81939e',0,true);
  }
  // New route geometry follows the same land heights, including the two canal bridge decks.
  const road=(path,width,marked)=>{
    const parts=path.map(([x,z],i)=>{
      const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);
      return {x,z,sx:-(d-b)/len,sz:(c-a)/len};
    });
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length;
      const point=(t,side,offset)=>{
        const x=lerp(a.x+a.sx*side,b.x+b.sx*side,t),z=lerp(a.z+a.sz*side,b.z+b.sz*side,t);
        return [x,Math.max(0,segbroekRoadHeight(x,z))+offset,z];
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
        const p=(u,v)=>{const xx=x+nx*u-nz*v,zz=z+nz*u+nx*v;return [xx,Math.max(0,segbroekRoadHeight(xx,zz))+.111,zz];};
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  for(const [i,p] of segbroekRoadPaths.entries()) road(p,i<5||i===8?6.9:4.7,i<5||i===8);
}
