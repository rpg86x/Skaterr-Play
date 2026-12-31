'use strict';

// Original, compressed eastern districts, connected to the existing Binckhorst and Haagse Hout.
const eastsideBounds=[
  {left:1680,right:2530,north:310,south:1320},
  {left:1735,right:2530,north:-265,south:310}
];
const eastsideVliet={left:2120,right:2150,north:490,south:1320};
const eastsideParkPond={left:1810,right:1960,north:1110,south:1230};
const eastsideWater=[eastsideVliet,eastsideParkPond];
const eastsideBridges=[
  {left:2120,right:2150,north:1091,south:1109},
  {left:2120,right:2150,north:730,south:746},
  {left:1810,right:1960,north:1151,south:1169}
];
const eastsideViaduct={left:2178,right:2272,north:1092,south:1108,riseEnd:2210,fallStart:2240,height:4.2};
const eastsideInterchange={left:2419,right:2521,north:860.5,south:869.5,riseEnd:2433,fallStart:2507,height:3.68};
const eastsideTunnel={left:1710,right:2100,north:966,south:994,roofStart:1763,roofEnd:2047,depth:3.0,ceiling:4.85};
const eastsideTunnelRails=[
  {left:1766,right:1847,z:980},
  {left:1852,right:1933,z:980},
  {left:1938,right:2020,z:980}
];
const eastsideStadium={left:2200,right:2360,north:570,south:680};
const eastsideStadiumPlaza={left:2195,right:2375,north:685,south:775};
const eastsideGreen=[
  {left:1710,right:2110,north:1060,south:1305},
  {left:1750,right:2070,north:-230,south:80},
  {left:2280,right:2510,north:1125,south:1300}
];
const eastsideStart={x:1580,z:920,heading:Math.PI};
const eastsideTunnelStart={x:1722,z:980,heading:Math.PI/2,speed:5};
const eastsideStadiumStart={x:2243,z:725,heading:Math.PI/2};
const eastsideEntry=[
  [1580,920],[1580,955],[1610,980],[1645,980],[1680,980],[1715,980],[1750,980],
  [1790,980],[1830,980],[1870,980],[1910,980],[1950,980],[1990,980],[2030,980],
  [2070,980],[2110,980],[2110,1010],[2080,1020],[2045,1060],[2010,1100],[1990,1140],
  [2010,1170],[2050,1180],[2085,1160],[2108,1100],[2135,1100],[2160,1100],
  [2190,1100],[2225,1100],[2260,1100],[2295,1100],[2330,1100],[2365,1080],
  [2400,1050],[2415,1010],[2415,970],[2415,930],[2415,890],[2390,850],
  [2355,820],[2315,805],[2275,805],[2235,805],[2195,785],[2185,750],
  [2185,710],[2175,670],[2175,630],[2175,590],[2195,555],[2235,540],
  [2275,540],[2315,540],[2355,540],[2390,560],[2425,590],[2450,570],
  [2460,535],[2460,495],[2460,455],[2435,415],[2400,385],[2360,360],
  [2320,360],[2280,360],[2240,360],[2200,360],[2160,380],[2135,410],
  [2100,430],[2070,405],[2040,370],[2040,330],[2040,290],[2070,250],
  [2100,215],[2100,175],[2100,135],[2070,95],[2035,65],[1995,45],[1955,45],
  [1915,45],[1875,45],[1835,45],[1795,45],[1755,45],[1735,35],[1690,35]
];
const eastsideReturn=[
  [1570,75],[1540,100],[1540,155],[1515,180],[1370,180],[1345,204],[1345,255],[1320,280],
  [1314,300],[1314,330],[1300,365],[1300,400],[1300,435],[1300,470],[1300,505],
  [1275,540],[1275,580],[1275,620],[1300,650],[1305,700],[1305,747],[1361,747],
  [1390,747],[1440,747],[1490,747],[1540,747],[1600,772],[1580,800],[1580,840],
  [1580,880],[1580,920]
];
const eastsideAnchors=[...eastsideEntry,...eastsideReturn];
const eastsideSidePaths=[
  [[1990,1140],[1980,1160],[1960,1160],[1810,1160],[1785,1160],[1760,1130],[1760,1085],[1760,1040],[1760,1010]],
  [[2085,1160],[2090,1120],[2090,1080],[2090,1030],[2110,1010],[2110,980]],
  [[2100,760],[2120,738],[2150,738],[2185,750]],
  [[2185,750],[2210,725],[2243,725]],
  [[2315,805],[2315,785],[2315,755],[2280,695],[2280,674],[2280,655],[2280,625]],
  [[2035,65],[2035,20],[2015,-15],[1970,-55],[1925,-85],[1885,-85],[1835,-45],[1795,0],[1795,45]],
  [[2040,330],[1995,330],[1955,330],[1915,330],[1875,330],[1835,310],[1795,280],[1735,280],[1690,280]],
  [[2100,215],[2140,215],[2180,215],[2220,245],[2240,300],[2240,360]]
];
const tunnelAnchors=[[eastsideTunnelStart.x,980],[1750,980],[1780,980],[1810,980],[1840,980],[1870,980],[1900,980],
  [1930,980],[1960,980],[1990,980],[2020,980],[2050,980],[2080,980],[2105,980]];
const eastsidePath=westsideDensify(eastsideAnchors,29);
const eastsideTunnelPath=westsideDensify(tunnelAnchors,29);
const eastsideNames={
  '1580,920':'Binckhorst','1750,980':'Victory Boogie Woogietunnel','2110,980':'Vlietzoom','1990,1140':'Molenvlietpark',
  '2225,1100':'Jan Linzelviaduct','2400,1050':'Station Ypenburg','2415,930':'Ypenburg','2415,890':'Prins Clausplein',
  '2185,710':'ADO-stadion','2425,590':'Forepark','2460,455':'Leidschenveen','2040,330':'Laan van NOI',
  '2100,215':'Station Mariahoeve','1995,45':'Mariahoeve','1690,35':'Haagse Bos','1320,280':'Beatrixkwartier','2105,980':'Tunnel exit'
};
function eastsideInside(b,x,z){return x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;}
function eastsideLandAt(x,z){return eastsideBounds.some(b=>eastsideInside(b,x,z));}
function eastsideWaterAt(x,z){return eastsideWater.some(b=>eastsideInside(b,x,z))&&!eastsideBridges.some(b=>eastsideInside(b,x,z));}
function eastsideTunnelAt(x,z){return eastsideInside(eastsideTunnel,x,z);}
function eastsideTunnelHeight(x,z){
  if(!eastsideTunnelAt(x,z)) return 0;
  const t=eastsideTunnel;
  return -t.depth*Math.min(clamp((x-t.left)/55,0,1),clamp((t.right-x)/55,0,1));
}
function eastsideCeilingAt(x,z){
  const t=eastsideTunnel;
  return x>=t.roofStart&&x<=t.roofEnd&&z>=t.north&&z<=t.south?t.ceiling:Infinity;
}
function eastsideViaductHeight(x,z){
  const b=[eastsideViaduct,eastsideInterchange].find(b=>eastsideInside(b,x,z));
  if(!b) return 0;
  return b.height*Math.min(clamp((x-b.left)/(b.riseEnd-b.left),0,1),clamp((b.right-x)/(b.right-b.fallStart),0,1));
}
function eastsideCheckpoints(path){
  return path.slice(1).map(([x,z],i)=>{
    const [a,b]=path[i],last=i===path.length-2;
    return {x,z,heading:Math.atan2(x-a,b-z),radius:last?3.7:Math.min(4.7,Math.hypot(x-a,z-b)*.37),
      minY:eastsideTunnelHeight(x,z)+eastsideViaductHeight(x,z)-.55,
      ...(eastsideNames[[x,z]]?{name:eastsideNames[[x,z]]}:{}),...(last?{finishLine:true}:{})};
  });
}
const eastsideGates=eastsideCheckpoints(eastsidePath);
const eastsideTunnelGates=eastsideCheckpoints(eastsideTunnelPath);
const eastsideStadiumKicker={x:2334,z:739,w:6.2,d:8,h:1.26,dir:-1};
const eastsideStadiumBank={x:2223,z:747,w:7,d:10,h:1.58,dir:-1};
const eastsideYpenburgKicker={x:2370,z:990,w:5.8,d:8,h:1.16,dir:-1};
const eastsideRamps=[eastsideStadiumKicker,eastsideStadiumBank,eastsideYpenburgKicker];
for(const r of eastsideRamps) r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;
const eastsideSpots={
  vbwTunnel:{name:'Victory Boogie Woogietunnel',spawn:eastsideTunnelStart},
  vlietzoom:{name:'Vlietzoom',spawn:{x:2110,z:980,heading:Math.PI}},
  molenvlietpark:{name:'Molenvlietpark',spawn:{x:1990,z:1140,heading:-Math.PI/2}},
  janLinzel:{name:'Jan Linzelviaduct',spawn:{x:2192,z:1100,heading:Math.PI/2}},
  ypenburg:{name:'Ypenburg',spawn:{x:2415,z:930,heading:0}},
  stationYpenburg:{name:'Station Ypenburg',spawn:{x:2400,z:1050,heading:-Math.PI/2}},
  prinsClausplein:{name:'Prins Clausplein',spawn:{x:2423,z:865,heading:Math.PI/2}},
  forepark:{name:'Forepark',spawn:{x:2425,z:590,heading:.55}},
  adoStadion:{name:'ADO-stadion · Skateplaza',spawn:eastsideStadiumStart},
  adoPitch:{name:'ADO-stadion · Pitch',spawn:{x:2280,z:640,heading:0}},
  leidschenveen:{name:'Leidschenveen',spawn:{x:2460,z:455,heading:0}},
  laanNoi:{name:'Station Laan van NOI',spawn:{x:2040,z:330,heading:-Math.PI/2}},
  stationMariahoeve:{name:'Station Mariahoeve',spawn:{x:2100,z:215,heading:0}},
  mariahoeve:{name:'Mariahoeve',spawn:{x:1995,z:45,heading:-Math.PI/2}},
  marlot:{name:'Marlot',spawn:{x:1925,z:-85,heading:-Math.PI/2}}
};
function eastsidePlace(x,z){
  if(!eastsideLandAt(x,z)) return null;
  if(eastsideTunnelAt(x,z)&&x<eastsideTunnel.right) return 'Victory Boogie Woogietunnel';
  if(eastsideInside(eastsideViaduct,x,z)) return 'Jan Linzelviaduct';
  if(eastsideInside(eastsideStadium,x,z)) return 'ADO-stadion · Pitch';
  if(eastsideInside(eastsideStadiumPlaza,x,z)) return 'ADO-stadion · Skateplaza';
  if(x>=2350&&z>=995&&z<=1080) return 'Station Ypenburg';
  if(x>=2330&&z>=845&&z<=915) return 'Prins Clausplein';
  if(x>=2175&&z>=800) return 'Ypenburg';
  if(x>=2380&&z>=520&&z<800) return 'Forepark';
  if(x>=2190&&z>=310&&z<520) return 'Leidschenveen';
  if(x>=1950&&x<=2080&&z>=290&&z<=375) return 'Station Laan van NOI';
  if(x>=2050&&x<=2160&&z>=170&&z<=260) return 'Station Mariahoeve';
  if(z<-20&&x<2075) return 'Marlot';
  if(z<310) return 'Mariahoeve';
  if(z>=1060&&x<2040) return 'Molenvlietpark';
  if(x>=2160&&z>=530&&z<800) return 'Forepark';
  return 'Vlietzoom';
}
function eastsideRoadAt(x,z,radius=8){
  return [eastsideEntry,...eastsideSidePaths].some(path=>industrialPathNear(path,x,z,radius));
}
function eastsideSurface(x,z){
  if(eastsideWaterAt(x,z)) return -8;
  if(eastsideTunnelAt(x,z)) return eastsideTunnelHeight(x,z);
  if(eastsideInside(eastsideViaduct,x,z)||eastsideInside(eastsideInterchange,x,z)) return eastsideViaductHeight(x,z);
  for(const r of eastsideRamps) if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2) return r.height(z);
  return 0;
}
function eastsideRoadHeight(x,z){
  if(industrialLandAt(x,z)) return industrialSurface(x,z);
  if(royalLandAt(x,z)) return royalSurface(x,z);
  return eastsideSurface(x,z);
}

function addEastsideDistrict(mesh,solids,rails,lamps){
  const paint='f2a66f',stone='d0c4ae';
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
      const ground=eastsideSurface(x,z);
      mesh.tube([x,Math.min(y,ground>-8?ground:0),z],[x,y,z],.05,.043,'777a84',6);
    }
    rails.push(makeRail([a,b],name));
  };
  const tree=(x,z,i,scale=1)=>{
    const y=eastsideSurface(x,z),h=(3.6+i%4*.58)*scale;
    mesh.tube([x,y,z],[x+.1,y+h,z],.18*scale,.09*scale,'806b59',6);
    mesh.ellipsoid(x,y+h+.35*scale,z,1.9*scale,2.1*scale,1.8*scale,i%2?'719983':'8eac7a',9,5);
    mesh.ellipsoid(x+.7*scale,y+h+.6*scale,z+.3*scale,1.1*scale,1.2*scale,1.1*scale,'9bb48c',7,4);
    solids.push({x,z,w:.4*scale,d:.4*scale,base:y,top:y+h});
  };
  const lamp=(x,z)=>{
    const y=eastsideSurface(x,z);
    mesh.tube([x,y,z],[x,y+3.8,z],.08,.055,'646977',6);
    trim(x,y+3.78,z,.45,.25,.36,'ffe1a4');trim(x,y+3.96,z,.54,.11,.44,'646977');lamps.push([x,y+3.66,z]);
  };
  const bench=(x,z)=>{
    const y=eastsideSurface(x,z);
    box(x,z,2.4,.62,.44,'917568',y);trim(x,y+.78,z-.22,2.4,.42,.18,'ba9677');
  };
  const label=(text,x,y,z,facing=1,cell=.15,back='76798b',drawBoard=true,axis='z',ink='f6e8cd')=>{
    const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','001','101','111'],Q:['111','101','101','111','001'],
      X:['101','101','010','101','101'],Y:['101','101','010','010','010'],
      1:['010','110','010','010','111'],2:['110','001','010','100','111'],3:['110','001','110','001','110'],4:['101','101','111','001','001'],5:['111','100','110','001','110']};
    const w=(text.length*4-1)*cell;if(drawBoard){
      if(axis==='z') trim(x,y,z,w+.6,cell*7.7,.18,back);else trim(x,y,z,.18,cell*7.7,w+.6,back);
    }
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
    const y=eastsideSurface(x,z)+2.45,w=label(text,x,y,z,facing);
    label(text,x,y,z,-facing,.15,'76798b',false);
    for(const side of [-.35,.35]) mesh.tube([x+w*side,y-2.45,z],[x+w*side,y-.53,z],.065,.065,'606d73',5);
  };
  const roof=(x,z,w,d,h,rise,c='796575')=>{
    const a=[x-w/2-.2,h,z-d/2-.2],b=[x+w/2+.2,h,z-d/2-.2],f=[x+w/2+.2,h,z+d/2+.2],g=[x-w/2-.2,h,z+d/2+.2];
    const p=[x-w*.32,h+rise,z],q=[x+w*.32,h+rise,z];
    mesh.quad(a,p,q,b,c);mesh.tri(b,q,f,'8a7580');mesh.quad(f,q,p,g,c);mesh.tri(g,p,a,'8a7580');
  };
  const building=(x,z,w,d,h,i,hip=false,glass=false)=>{
    const c=glass?'a7b3b9':['b78370','c7a48a','a98076','bca68d','b19d96'][i%5];
    box(x,z,w,d,h,c);
    if(hip) roof(x,z,w,d,h,2.4);else trim(x,h+.16,z,w+.6,.32,d+.6,'87929a');
    for(const side of [-1,1]){
      for(let y=2.15;y<h-.8;y+=2.7) for(let u=-w/2+2;u<w/2-1;u+=3.8){
        trim(x+u,y,z+side*(d/2+.08),2.1,1.7,.15,stone);trim(x+u,y,z+side*(d/2+.18),1.79,1.41,.10,'68859a');
      }
      for(let y=2.15;y<h-.8;y+=2.7) for(let v=-d/2+2;v<d/2-1;v+=3.8)
        trim(x+side*(w/2+.09),y,z+v,.13,1.45,1.8,'72909e');
      trim(x,1.1,z+side*(d/2+.15),1.35,2.2,.19,'6c6d74');
      trim(x,h-.16,z+side*(d/2+.09),w,.22,.23,stone);
    }
  };
  // Match the physical water and the lowered tunnel opening, without a floor covering either.
  for(const b of eastsideBounds){
    const xs=[b.left,b.right],zs=[b.north,b.south];
    for(const w of [...eastsideWater,eastsideTunnel,...eastsideGreen]){
      for(const x of [w.left,w.right]) if(x>b.left&&x<b.right) xs.push(x);
      for(const z of [w.north,w.south]) if(z>b.north&&z<b.south) zs.push(z);
    }
    const xx=[...new Set(xs)].sort((a,b)=>a-b),zz=[...new Set(zs)].sort((a,b)=>a-b);
    for(let i=1;i<xx.length;i++) for(let j=1;j<zz.length;j++){
      const l=xx[i-1],r=xx[i],n=zz[j-1],s=zz[j],x=(l+r)/2,z=(n+s)/2;
      if(![...eastsideWater,eastsideTunnel].some(w=>eastsideInside(w,x,z)))
        rect(l,r,n,s,-.024,eastsideGreen.some(b=>eastsideInside(b,x,z))?'83a183':'a8aa98');
    }
  }
  for(const w of eastsideWater){
    rect(w.left,w.right,w.north,w.south,-1.38,'52899c',1);
    for(const [a,b] of [[[w.left,w.north],[w.right,w.north]],[[w.left,w.south],[w.right,w.south]],
      [[w.left,w.north],[w.left,w.south]],[[w.right,w.north],[w.right,w.south]]])
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'9c9b99',0,true);
  }
  for(const [i,b] of eastsideBridges.entries()){
    rect(b.left,b.right,b.north,b.south,.024,'cabaa8');
    for(const z of [b.north+.35,b.south-.35])
      rail('Vliet_Bridge_'+i+'_'+z,[b.left+.25,.65,z],[b.right-.25,.65,z],'e5d8b8');
  }
  // Below-grade, rideable two-way Victory Boogie Woogie tunnel, with a continuous visible roof.
  const t=eastsideTunnel;
  const tunnelSections=[[t.left,t.roofStart,.75],[t.roofStart,t.roofEnd,t.ceiling],[t.roofEnd,t.right,.75]];
  for(const [left,right,top] of tunnelSections) for(let x=left;x<right;x+=5){
    const a=x,b=Math.min(x+5,right),ya=eastsideTunnelHeight(a,980),yb=eastsideTunnelHeight(b,980);
    mesh.quad([a,ya,t.north],[a,ya,t.south],[b,yb,t.south],[b,yb,t.north],'717987');
    for(const z of [t.north,t.south]){
      mesh.quad([a,ya,z],[b,yb,z],[b,top,z],[a,top,z],top>.8?'858692':'a6a6b0',0,true);
      if(top>.8){
        trim((a+b)/2,1.9,z+(z===t.north?.07:-.07),b-a,.32,.13,'e0b776');
      }
    }
  }
  for(const [left,right,top] of tunnelSections) for(const z of [t.north-.25,t.south+.25])
    solids.push({x:(left+right)/2,z,w:right-left,d:.5,base:-3,top});
  box((t.roofStart+t.roofEnd)/2,980,t.roofEnd-t.roofStart,t.south-t.north+1,.75,'a0a4af',t.ceiling);
  for(const x of [t.roofStart,t.roofEnd]){
    trim(x,t.ceiling+.46,980,.70,.9,30.5,'73818c');
    label('VICTORY BOOGIE WOOGIE',x+(x===t.roofStart?-.42:.42),t.ceiling+.42,980,x===t.roofStart?-1:1,.20,'626f83',true,'x');
  }
  for(let x=t.roofStart+7;x<t.roofEnd;x+=12){
    for(const z of [971,989]){
      trim(x,t.ceiling-.12,z,4.4,.16,.40,'ffe1ae');
      lamps.push([x,t.ceiling-.28,z]);
    }
    for(const z of [966.16,993.84]) trim(x,.6,z,3.8,1.1,.20,'e4c28e');
  }
  for(const [i,x] of [1790,1850,1910,1970,2025].entries()){
    trim(x,-1.25,966.34,2.6,2.8,.18,'698c83');
    label('EXIT '+(i+1),x,1.0,966.57,1,.13,'618778');
  }
  for(const [i,r] of eastsideTunnelRails.entries()){
    const y=eastsideTunnelHeight(r.left,r.z)+.68;
    rail('VBW_Tunnel_'+i,[r.left,y,r.z],[r.right,y,r.z],'f1c47b');
    for(const x of [r.left-.65,r.right+.65]){
      rect(x-.22,x+.22,976.5,983.5,eastsideTunnelHeight(x,980)+.075,paint);
    }
  }
  for(const x of [1742,2060]) sign('TUNNEL GRIND LINE',x,987,1);
  // Vlietzoom and Molenvlietpark, including the long crossing and leafy waterside rails.
  tile(1960,1980,1110,1230,'bfb9aa');tile(2100,2120,1000,1230,'c3b9a7');
  rail('Molenvlietpark_Quay_N',[1963,.66,1114],[1963,.66,1148]);
  rail('Molenvlietpark_Quay_S',[1963,.66,1172],[1963,.66,1224],'e5d4af');
  rail('Westvlietweg_Long_Rail',[2112,.65,1015],[2112,.65,1087],'e5d4af');
  rail('Westvlietweg_South_Rail',[2112,.65,1115],[2112,.65,1224],'e5d4af');
  sign('MOLENVLIETPARK',1980,1132,1);sign('VLIETZOOM',2107,1026,1);
  for(const [x,z] of [[1973,1125],[1973,1190],[2106,1044],[2106,1140],[1785,1152]]) if(!eastsideRoadAt(x,z,8)){lamp(x,z);bench(x-3,z);}
  // Jan Linzelviaduct, with physical graded approaches across a stylized A4 carriageway.
  rect(2210,2240,965,1280,.021,'747c88');
  for(const x of [2214,2225,2236]) rect(x-.12,x+.12,965,1280,.029,'dad4bd');
  const v=eastsideViaduct;
  for(let x=v.left;x<v.right;x+=2){
    const a=x,b=Math.min(x+2,v.right),ya=eastsideViaductHeight(a,1100),yb=eastsideViaductHeight(b,1100);
    mesh.quad([a,ya+.026,v.north],[a,ya+.026,v.south],[b,yb+.026,v.south],[b,yb+.026,v.north],'a2a3ae');
    for(const z of [v.north,v.south]) mesh.quad([a,Math.max(0,ya-.43),z],[b,Math.max(0,yb-.43),z],[b,yb,z],[a,ya,z],'828b99',0,true);
  }
  for(const z of [v.north+.4,v.south-.4]){
    const points=[];
    for(let x=v.left;x<v.right;x+=4) points.push([x,eastsideViaductHeight(x,z)+.65,z]);
    points.push([v.right,.65,z]);
    for(let i=1;i<points.length;i++) mesh.tube(points[i-1],points[i],.065,.065,'e1cda8',7);
    for(const [i,[x,y,z]] of points.entries()) if(i%2===0) mesh.tube([x,y-.65,z],[x,y,z],.045,.045,'70808c',6);
    rails.push(makeRail(points,'Jan_Linzelviaduct_'+z));
  }
  for(const x of [2208,2242]) for(const z of [1095,1105]) box(x,z,.65,.65,3.75,'9a9da7');
  sign('JAN LINZELVIADUCT',2186,1086,1);
  // Station streets and suburban brick housing, with different architectural silhouettes by district.
  const reserved=[eastsideStadium,eastsideStadiumPlaza,eastsideViaduct,eastsideTunnel,
    {left:2340,right:2429,north:980,south:1080},{left:1985,right:2055,north:300,south:355},
    {left:2060,right:2140,north:175,south:235},{left:2400,right:2505,north:820,south:910}];
  const rows=[
    [1700,350,10,19,0,3],[1710,410,10,19,0,3],[1720,500,12,19,0,4],
    [1748,850,12,18,0,3],[1750,920,12,19,0,3],[1880,1028,10,20,0,3],
    [2280,1147,12,18,0,3],[2290,1203,12,19,0,3],[2310,1260,10,20,0,3],
    [2470,1000,7,17,1,3],[2450,740,5,20,1,4],[2400,460,6,18,1,3],
    [2494,400,9,20,1,3],[2320,310,9,18,0,3],[2220,432,9,19,0,3],
    [1755,100,10,22,0,4],[1765,178,11,22,0,4],[1840,260,8,22,0,4],
    [2200,92,12,24,0,4],[2195,148,12,23,0,4],[2280,250,10,22,0,3]
  ];
  for(const [row,[x,z,count,gap,axis,levels]] of rows.entries()) for(let i=0;i<count;i++){
    const px=x+(axis?0:i*gap),pz=z+(axis?i*gap:0);
    if(!eastsideLandAt(px,pz)||px>2517||px<1694||pz>1305||eastsideRoadAt(px,pz,19)||leidsRoadAt(px,pz,19)||wassRoadAt(px,pz,19)||
      [...eastsideWater,...reserved].some(b=>eastsideInside({left:b.left-12,right:b.right+12,north:b.north-12,south:b.south+12},px,pz))) continue;
    building(px,pz,15,14,levels*2.7+.3,i+row,levels===3);
  }
  const station=(name,x,z,w=44)=>{
    tile(x-w/2-12,x+w/2+12,z-13,z+31,'c6bab1');
    building(x,z,w,15,8,0,false,true);
    trim(x,3.55,z+9,w-4,.32,4,'7793a2');
    for(const side of [-1,1]) box(x+side*(w/2-5),z+10,.25,.25,3.4,'76828c');
    label(name,x,6.35,z+7.72,1,.19,'627b90');
    for(const side of [-1,1]) lamp(x+side*(w/2+6),z+18);
  };
  station('STATION YPENBURG',2375,1025,43);
  station('LAAN VAN NOI',2015,307,42);
  station('STATION MARIAHOEVE',2067,190,40);
  // The station-side static tracks can be grinded. The racing lane remains unobstructed.
  for(const [name,x,z] of [['Ypenburg',2344,1008],['NOI',1988,294],['Mariahoeve',2048,176]]){
    rect(x-5,x+73,z-4,z+4,.015,'8e898a');
    for(const side of [-2,0,2]) rail(name+'_Station_Track_'+side,[x,.28,z+side],[x+65,.28,z+side],'c6d2d7');
    for(let u=x;u<x+65;u+=3) trim(u,.07,z,.22,.14,4.7,'a49a8c');
  }
  sign('YPENBURG',2426,946,1);sign('LEIDSCHENVEEN',2472,470,1);sign('MARIAHOEVE',1995,58,1);sign('MARLOT',1925,-72,1);
  // Original stadium model with four stands, a visible pitch, public entry and a technical skate plaza.
  const a=eastsideStadium;
  tile(2195,2375,685,775,'c4c0af');
  rect(a.left,a.right,a.north,a.south,.018,'b4b6a8');
  rect(2220,2340,588,662,.025,'639873');
  for(let x=2221;x<2340;x+=10) rect(x,x+5,588,662,.029,'6b9f7a');
  for(const z of [590,660]) rect(2223,2337,z-.09,z+.09,.035,'f0ead4');
  for(const x of [2223,2280,2337]) rect(x-.09,x+.09,590,660,.035,'f0ead4');
  for(let i=0;i<48;i++){
    const a=i*tau/48,b=(i+1)*tau/48;
    mesh.tube([2280+Math.cos(a)*9,.044,625+Math.sin(a)*9],[2280+Math.cos(b)*9,.044,625+Math.sin(b)*9],.055,.055,'f0ead4',5);
  }
  for(const side of [-1,1]){
    const x=2280+side*56,inner=x-side*16;
    for(const z of [607,643]) rect(Math.min(x,inner),Math.max(x,inner),z-.06,z+.06,.035,'f0ead4');
    rect(inner-.06,inner+.06,607,643,.035,'f0ead4');
    for(const z of [621.3,628.7]){
      box(x,z,.13,.13,2.44,'eee7d0');
      mesh.tube([x,2.44,z],[x+side*2.0,2.44,z],.05,.05,'e1dfd3',5);
      mesh.tube([x+side*2.0,0,z],[x+side*2.0,2.44,z],.05,.05,'e1dfd3',5);
    }
    mesh.tube([x,2.44,621.3],[x,2.44,628.7],.07,.07,'f0ead4',7);
    for(let z=621.3;z<=628.7;z+=.53)
      mesh.tube([x+side*2,0,z],[x+side*2,2.44,z],.018,.018,'ccccb9',4);
    for(let y=.4;y<2.44;y+=.4) mesh.tube([x+side*2,y,621.3],[x+side*2,y,628.7],.018,.018,'ccccb9',4);
  }
  const stand=(l,r,n,s,inward)=>{
    const horizontal=inward==='south'||inward==='north';
    const steps=7,depth=horizontal?s-n:r-l;
    for(let i=0;i<steps;i++){
      const outer=i*depth/steps,inner=(i+1)*depth/steps,h=5.8-i*.66;
      const ll=inward==='east'?l+outer:inward==='west'?r-inner:l,rr=inward==='east'?l+inner:inward==='west'?r-outer:r;
      const nn=inward==='south'?n+outer:inward==='north'?s-inner:n,ss=inward==='south'?n+inner:inward==='north'?s-outer:s;
      box((ll+rr)/2,(nn+ss)/2,rr-ll,ss-nn,h,i%2?'a8b7ae':'9faeaa');
      if(horizontal) for(let x=ll+1;x<rr-1;x+=2.4) trim(x,h+.22,(nn+ss)/2,1.68,.44,.74,i%2?'d5cd67':'608d79');
      else for(let z=nn+1;z<ss-1;z+=2.4) trim((ll+rr)/2,h+.22,z,.74,.44,1.68,i%2?'d5cd67':'608d79');
    }
    const cx=(l+r)/2,cz=(n+s)/2;
    trim(cx,11.8,cz,r-l+1.5,.65,s-n+1.5,'8193a1');
    if(horizontal) for(let x=l+3;x<r-1;x+=8){box(x,inward==='south'?n+.5:s-.5,.30,.30,11.45,'708b90');trim(x,9.3,inward==='south'?n:s,5.9,1.25,.25,'dacc75');}
    else for(let z=n+3;z<s-1;z+=8){box(inward==='east'?l+.5:r-.5,z,.30,.30,11.45,'708b90');trim(inward==='east'?l:r,9.3,z,.25,1.25,5.9,'dacc75');}
  };
  stand(a.left,a.right,a.north,588,'south');
  stand(a.left,2268,662,a.south,'north');stand(2292,a.right,662,a.south,'north');
  stand(a.left,2220,588,662,'east');stand(2340,a.right,588,662,'west');
  for(const x of [2203,2357]) for(const z of [573,677]){
    mesh.tube([x,0,z],[x,18,z],.24,.15,'718592',7);
    trim(x,18,z,3.5,1.5,1.1,'d7d9ce');
    for(const u of [-1.12,0,1.12]) trim(x+u,18,z+.57,.84,.86,.12,'fff0bf');
    solids.push({x,z,w:.48,d:.48,base:0,top:18});
  }
  label('ADO DEN HAAG',2280,9.8,a.north-.45,-1,.37,'588a72',true,'z','f2df84');
  for(const [l,r] of [[2200,2268],[2292,2360]]) for(let x=l+3;x<r-1;x+=6){
    trim(x,3.0,a.south+.12,5.7,5.5,.20,Math.floor(x/6)%3===0?'d1be69':'6f9a80');
    trim(x,1.75,a.south+.25,3.2,3.2,.12,'668a95');trim(x,3.51,a.south+.34,4.0,.22,.11,'d9d4b8');
  }
  label('WERKTALENT STADION',2280,7.15,681.18,1,.23,'588a72',true,'z','f2df84');
  label('ADO DEN HAAG',2280,8.85,681.18,1,.31,'588a72',true,'z','f2df84');
  for(const x of [2270,2290]) box(x,681,.5,.5,9.7,'6c8c83');
  trim(2280,6.2,681,21,.45,.8,'658d78');
  sign('HAAGS KWARTIER',2258,700,1);sign('STADIUM SKATE JAM',2245,709,1);
  rail('Stadium_Long_Rail',[2255,.68,725],[2317,.68,725],'eddaa0');
  rail('Stadium_Technical_Line',[2210,.63,716],[2240,.63,716]);
  box(2287,751,22,1.6,.43,'a1a5ae');rail('Stadium_Manual_Ledge',[2276,.55,751],[2298,.55,751]);
  box(2350,710,17,1.55,.47,'9fa5ad');rail('Stadium_East_Ledge',[2341.5,.61,710],[2358.5,.61,710]);
  for(const [x,z] of [[2202,695],[2202,764],[2365,695],[2365,765],[2250,768],[2320,768]]) lamp(x,z);
  // Prins Clausplein and Forepark, including a separate raised interchange line.
  rect(2400,2510,850,925,.021,'818895');
  for(const z of [858,876,901,919]) rect(2400,2510,z-.09,z+.09,.028,'dad4bc');
  trim(2470,3.1,865,74,.45,10,'9b9eaa');trim(2470,3.5,865,74,.36,9.5,'777f8d');
  for(const x of [2440,2470,2500]) box(x,865,1.0,1.0,2.85,'9b9ea8');
  rail('Prins_Clausplein_Rail',[2434,3.87,861.0],[2506,3.87,861.0]);
  for(const x of [2433,2507]){
    const dir=x<2470?-1:1;
    mesh.quad([x,3.68,860.5],[x+dir*14,0,860.5],[x+dir*14,0,869.5],[x,3.68,869.5],'9b9eaa',0,true);
  }
  sign('PRINS CLAUSPLEIN',2425,885,1);sign('FOREPARK',2422,570,1);
  for(const [i,[x,z,w,d]] of [[2494,620,28,30],[2390,662,32,28],[2483,712,34,32],[2455,780,35,32],[2385,475,28,26]].entries()){
    if(!eastsideRoadAt(x,z,Math.max(w,d)/2+8)&&!leidsRoadAt(x,z,Math.max(w,d)/2+8)&&!wassRoadAt(x,z,Math.max(w,d)/2+8)) building(x,z,w,d,10.2,i,false,true);
  }
  // Tree belts and planted squares give Marlot, the Vliet and the former airfield their own silhouettes.
  let index=0;
  for(const b of eastsideGreen) for(let z=b.north+10;z<b.south-8;z+=22) for(let x=b.left+12;x<b.right-10;x+=22){
    const px=x+3*Math.sin(x*.31+z),pz=z+3*Math.cos(x+z*.27);
    if(eastsideRoadAt(px,pz,11)||leidsRoadAt(px,pz,12)||wassRoadAt(px,pz,12)||eastsideWater.some(w=>eastsideInside(w,px,pz))||reserved.some(w=>eastsideInside(w,px,pz))) continue;
    if((index++%4)!==0) tree(px,pz,index,.9+index%3*.15);else mesh.ellipsoid(px,.4,pz,.9,.42,1.1,'a2b17c',7,4);
  }
  for(const r of eastsideRamps){
    const l=r.x-r.w/2,rr=r.x+r.w/2;
    for(let i=0;i<16;i++){
      const a=r.z-r.d/2+i*r.d/16,b=a+r.d/16;
      mesh.quad([l,r.height(a),a],[l,r.height(b),b],[rr,r.height(b),b],[rr,r.height(a),a],'a4b9bf');
      for(const x of [l,rr]) mesh.quad([x,0,a],[x,0,b],[x,r.height(b),b],[x,r.height(a),a],'81939e',0,true);
    }
    mesh.quad([l,0,r.z-r.d/2],[rr,0,r.z-r.d/2],[rr,r.h,r.z-r.d/2],[l,r.h,r.z-r.d/2],'81939e',0,true);
  }
  // Route pavement follows all ramp heights and the actual lowered tunnel floor.
  const road=(path,width,marked)=>{
    const parts=path.map(([x,z],i)=>{
      const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);
      return {x,z,sx:-(d-b)/len,sz:(c-a)/len};
    });
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length;
      const point=(t,side,offset)=>{
        const x=lerp(a.x+a.sx*side,b.x+b.sx*side,t),z=lerp(a.z+a.sz*side,b.z+b.sz*side,t);
        const y=eastsideRoadHeight(x,z);return [x,(y>-8?y:0)+offset,z];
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
        const p=(u,v)=>{const xx=x+nx*u-nz*v,zz=z+nz*u+nx*v;return [xx,eastsideRoadHeight(xx,zz)+.111,zz];};
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  road(eastsideEntry,6.9,true);
  for(const p of eastsideSidePaths) road(p===eastsideSidePaths[4]?[...p.slice(0,-2),[2280,662]]:p,4.7,false);
}
