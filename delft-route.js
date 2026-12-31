'use strict';

// Compressed, original Delft district connected to Rijswijk and the Vliet.
const delftBounds=[{left:1210,right:2350,north:2230,south:3180}];
const delftWater=[
  {left:1910,right:1940,north:2230,south:3180},
  {left:1670,right:1690,north:2400,south:2790},
  {left:1460,right:1910,north:2690,south:2710},
  {left:2110,right:2270,north:2410,south:2530}
];
const delftBridges=[
  {left:1910,right:1940,north:2300,south:2320},
  {left:1910,right:1940,north:2630,south:2650},
  {left:1910,right:1940,north:3018,south:3038},
  {left:1670,right:1690,north:2480,south:2500},
  {left:1568,right:1592,north:2690,south:2710},
  {left:1788,right:1812,north:2690,south:2710}
];
const delftMarkt={left:1700,right:1810,north:2445,south:2535};
const delftOostpoort={left:1830,right:1910,north:2600,south:2680};
const delftStation={left:1450,right:1595,north:2800,south:2910};
const delftCampus={left:1600,right:1900,north:2840,south:3070};
const delftHout={left:2040,right:2330,north:2340,south:2600};
const delftMega={left:1965,right:2240,north:2825,south:3090};
const delftBowl={x:2072,z:2950,rx:22,rz:29,deckX:28,deckZ:35,rim:0,depth:4.2,base:-4.2,
  bowlColor:'94b9c9',wallColor:'6f93b6',deckColor:'d7bca4'};
const delftBowlDeck={left:2044,right:2100,north:2915,south:2985};
const delftHalfpipe={left:2130,right:2160,north:2912,south:2970,height:4.1,transition:15};
const delftRoof={left:1631,riseEnd:1663,gapLeft:1724,gapRight:1729,fallStart:1799,right:1828,north:2864,south:2892,height:3.8};
const delftRoofStart={x:delftRoof.riseEnd+1,z:delftRoof.north+2.4,heading:Math.PI/2,speed:6};
const delftRoofGates=[1684,1704,1721,1737,1755,1778,1795,1809,1831].map((x,i,values)=>({
  x,z:delftRoofStart.z,heading:Math.PI/2,radius:3.3,minY:x<=1795?delftRoof.height-.28:x===1809?1.5:-.35,
  ...(i===values.length-1?{finishLine:true,name:'Campus rooftop finish'}:{})
}));
const delftStart={x:1580,z:2200,heading:Math.PI};
const delftMarktStart={x:1755,z:2482,heading:Math.PI,speed:5};
const delftStationStart={x:1535,z:2850,heading:Math.PI,speed:5};
const delftMegaStart={x:2192,z:2850,heading:Math.PI,speed:5};
const delftBowlStart={x:delftBowl.x,z:delftBowl.z+delftBowl.rz*.85,heading:0,speed:5.7};
const delftHoutStart={x:2055,z:2370,heading:Math.PI/2,speed:5};
const delftVlietStart={x:1950,z:2240,heading:Math.PI,speed:5};
const delftLoopAnchors=[
  [1580,2200],[1580,2260],[1660,2280],[1760,2320],[1820,2380],[1820,2440],[1780,2490],[1730,2490],
  [1690,2490],[1620,2490],[1600,2580],[1580,2640],[1580,2700],[1580,2728],[1500,2730],[1460,2780],
  [1470,2850],[1535,2900],[1620,2960],[1710,3000],[1810,3000],[1880,2940],[1880,2880],[1850,2810],
  [1800,2750],[1800,2700],[1800,2640],[1840,2640],[1880,2640],[1925,2640],[1960,2640],[1990,2600],
  [2040,2580],[2110,2580],[2180,2580],[2250,2560],[2290,2510],[2290,2410],[2250,2370],[2180,2370],
  [2100,2370],[2035,2370],[1980,2330],[1955,2260],[1955,2191],[1925,2191],[1885,2191],[1885,2140],
  [1885,2080],[1845,2020],[1790,2050],[1750,2100],[1750,2160],[1700,2200],[1640,2200],[1580,2200]
];
const delftLoopPath=westsideDensify(delftLoopAnchors,27);
const delftLoopGates=segbroekCheckpoints(delftLoopPath,{'1580,2260':'RijswijkBuiten link','1820,2380':'Delftse Vliet',
  '1780,2490':'Markt','1690,2490':'Gracht','1580,2700':'Binnenstad bridge','1535,2900':'Station Delft',
  '1710,3000':'TU Delft Campus','1840,2640':'Oostpoort','1925,2640':'Vliet bridge','2180,2580':'Delftse Hout',
  '1955,2191':'Jaagpad','1845,2020':'Elsenburg','1700,2200':'Wilhelminapark'});
const delftHoutPath=westsideDensify([[2055,2370],[2100,2370],[2180,2370],[2250,2370],[2290,2410],[2290,2510],
  [2250,2560],[2180,2580],[2110,2580],[2040,2580],[2020,2540],[2020,2470],[2020,2400],[2055,2370]],25);
const delftHoutGates=segbroekCheckpoints(delftHoutPath,{'2290,2510':'Lake bend','2040,2580':'Forest trail'});
const delftVlietSections=[[[1950,2250],[1950,2636]],[[1950,2643],[1950,2920]]];
const delftVlietPath=westsideDensify([[1950,2240],...delftVlietSections.flat(),[1950,2930]],27);
const delftVlietGates=segbroekCheckpoints(delftVlietPath,{'1950,2636':'Bridge gap','1950,2930':'Vliet finish'});
const delftRamps=[{x:1771,z:2510,w:5.8,d:8,h:1.15,dir:-1},{x:1557,z:2868,w:5.6,d:8,h:1.15,dir:-1},
  {x:2192,z:2900,w:8,d:14,h:2.6,dir:-1},{x:2208,z:2975,w:8,d:13,h:2.25,dir:-1}];
for(const r of delftRamps)r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;
const delftSpots={
  delftBinnenstad:{name:'Binnenstad',spawn:{x:1620,z:2490,heading:Math.PI/2}},
  delftMarkt:{name:'Markt',spawn:delftMarktStart},
  delftNieuweKerk:{name:'Nieuwe Kerk',spawn:{x:1797,z:2470,heading:0}},
  delftOostpoort:{name:'Oostpoort',spawn:{x:1855,z:2640,heading:Math.PI/2}},
  delftStation:{name:'Station Delft',spawn:delftStationStart},
  delftCampus:{name:'TU Delft Campus',spawn:{x:1710,z:3000,heading:0}},
  delftRooftops:{name:'TU Delft · Rooftops',spawn:delftRoofStart},
  delftHout:{name:'Delftse Hout',spawn:delftHoutStart},
  delftVliet:{name:'Vliet Grindroute',spawn:delftVlietStart},
  delftMega:{name:'Mega Skatepark Delft',spawn:delftMegaStart},
  delftBowl:{name:'Mega Bowl Delft',spawn:delftBowlStart},
  delftHalfpipe:{name:'Delft Halfpipe',spawn:{x:2145,z:2941,heading:0,speed:5}},
  delftSion:{name:'Sion · Delft link',spawn:{x:1250,z:2255,heading:Math.PI}}
};
function delftInside(b,x,z){return x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;}
function delftLandAt(x,z){return delftBounds.some(b=>delftInside(b,x,z));}
function delftWaterAt(x,z){return delftWater.some(b=>delftInside(b,x,z))&&!delftBridges.some(b=>delftInside(b,x,z));}
function delftPlace(x,z){
  if(!delftLandAt(x,z))return null;
  if(bowlDeck(delftBowl,x,z))return 'Mega Bowl Delft';
  if(delftInside(delftHalfpipe,x,z))return 'Delft Halfpipe';
  if(delftInside(delftMega,x,z))return 'Mega Skatepark Delft';
  if(delftInside(delftHout,x,z))return 'Delftse Hout';
  if(delftInside(delftRoof,x,z)&&industrialDeckHeight(delftRoof,x,z)>.8)return 'TU Delft · Rooftops';
  if(delftInside(delftCampus,x,z))return 'TU Delft Campus';
  if(delftInside(delftStation,x,z))return 'Station Delft';
  if(delftInside(delftOostpoort,x,z))return 'Oostpoort';
  if(delftInside(delftMarkt,x,z))return x>=1788&&z<2484?'Nieuwe Kerk':'Markt';
  if(x>=1940&&x<=1980)return 'Vliet Grindroute';
  if(x<1330&&z<2330)return 'Sion · Delft link';
  return 'Binnenstad';
}
function delftSurface(x,z){
  if(delftWaterAt(x,z))return -8;
  if(bowlDeck(delftBowl,x,z))return transitionY(delftBowl,bowlRadius(delftBowl,x,z));
  if(delftInside(delftHalfpipe,x,z))return southsideTransitionHeight(delftHalfpipe,x,z,true);
  if(delftInside(delftRoof,x,z))return industrialDeckHeight(delftRoof,x,z);
  for(const r of delftRamps)if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2)return r.height(z);
  return 0;
}
const delftRoadPaths=[delftLoopAnchors,delftHoutPath,
  [[1280,2120],[1250,2180],[1250,2255],[1300,2320],[1390,2320],[1490,2310],[1580,2260]],
  [[1820,2380],[1880,2310],[1925,2310],[1955,2310]],
  [[1950,2240],[1950,2640],[1950,2800],[1950,2930],[1950,3028],[1925,3028],[1880,3028],[1880,2940]],
  [[1950,2850],[1990,2850],[2100,2850],[2192,2850]],
  [[1950,3028],[1990,3028],[2130,3028],[2192,3028]],
  [[1710,3000],[1710,2935],[1631,2935],[1610,2895],[1631,2878]],
  [[1620,2490],[1620,2430],[1620,2395]],[[1535,2900],[1535,2850]],[[1780,2490],[1755,2482]]
];
function delftRoadAt(x,z,radius=8){return delftRoadPaths.some(path=>industrialPathNear(path,x,z,radius))||wlRoadAt(x,z,radius);}
function delftRoadHeight(x,z){return delftLandAt(x,z)?delftSurface(x,z):rijswijkLandAt(x,z)?rijswijkSurface(x,z):0;}

function addDelftDistrict(mesh,solids,rails,lamps){
  const paint='c7a6eb',stone='e1c9a7';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const box=(x,z,w,d,h,c)=>{trim(x,h/2,z,w,h,d,c);solids.push({x,z,w,d,base:0,top:h});};
  const rail=(name,a,b,c='e6d8b7',base=0)=>{
    mesh.tube(a,b,.055,.055,c,7);
    const length=Math.hypot(b[0]-a[0],b[2]-a[2]);
    for(let d=2;d<length;d+=5){const [x,y,z]=a.map((v,k)=>lerp(v,b[k],d/length));mesh.tube([x,Math.min(base,y),z],[x,y,z],.05,.043,'777a84',6);}
    rails.push(makeRail([a,b],name));
  };
  const lamp=(x,z,y=0)=>{
    mesh.tube([x,y,z],[x,y+3.8,z],.08,.055,'56667e',6);trim(x,y+3.8,z,.45,.25,.36,'ffe1a4');
    trim(x,y+3.97,z,.54,.11,.44,'56667e');lamps.push([x,y+3.66,z]);
  };
  const tree=(x,z,i,scale=1)=>{
    const h=(4.5+i%4*.7)*scale;mesh.tube([x,0,z],[x+.1,h,z],.19*scale,.09*scale,'806b59',6);
    mesh.ellipsoid(x,h+.5*scale,z,2*scale,2.4*scale,1.9*scale,i%2?'719983':'a1b47e',9,5);
    mesh.ellipsoid(x+.7*scale,h+.7*scale,z+.3*scale,1.1*scale,1.3*scale,1.15*scale,'9eb88c',7,4);
    solids.push({x,z,w:.4*scale,d:.4*scale,base:0,top:h});
  };
  const gable=(x,z,w,d,h,rise,c)=>{
    const a=[x-w/2,h,z-d/2],b=[x+w/2,h,z-d/2],f=[x+w/2,h,z+d/2],g=[x-w/2,h,z+d/2],p=[x,h+rise,z-d/2],q=[x,h+rise,z+d/2];
    mesh.tri(a,p,b,c);mesh.tri(g,f,q,c);mesh.quad(a,g,q,p,c);mesh.quad(b,p,q,f,c);
  };
  const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','101','101','111'],Q:['111','101','101','111','001'],Y:['101','101','010','010','010']};
  const label=(text,x,y,z,facing=1,cell=.15,back='506993',board=true)=>{
    const w=(text.length*4-1)*cell;if(board)trim(x,y,z,w+.6,cell*7.7,.18,back);
    const at=(u,v)=>[x+u*facing,y+v,z+facing*.102];
    for(let i=0;i<text.length;i++)for(let j=0;j<5;j++)for(let k=0;k<3;k++){
      if(glyphs[text[i]]?.[j]?.[k]!=='1')continue;
      const u=-w/2+(4*i+k)*cell,v=2.5*cell-j*cell;
      mesh.quad(at(u,v),at(u,v-cell*.88),at(u+cell*.88,v-cell*.88),at(u+cell*.88,v),'f6e8cd',0,true);
    }
    return w;
  };
  const sign=(text,x,z)=>{const w=label(text,x,2.4,z);label(text,x,2.4,z,-1,.15,'506993',false);
    for(const side of [-.35,.35])mesh.tube([x+w*side,0,z],[x+w*side,1.8,z],.06,.06,'606d73',5);};
  const tile=(b,c='c5b6ae')=>{
    rect(b.left,b.right,b.north,b.south,.034,c);
    for(let x=b.left;x<b.right;x+=5)rect(x,x+.05,b.north,b.south,.04,'a9a3a1');
    for(let z=b.north;z<b.south;z+=5)rect(b.left,b.right,z,z+.05,.04,'a9a3a1');
  };
  const holes=[...delftWater,delftBowlDeck];
  for(const b of delftBounds){
    const xs=[...new Set([b.left,b.right,...holes.flatMap(w=>[w.left,w.right])])].sort((a,b)=>a-b);
    const zs=[...new Set([b.north,b.south,...holes.flatMap(w=>[w.north,w.south])])].sort((a,b)=>a-b);
    for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
      const l=xs[i-1],r=xs[i],n=zs[j-1],s=zs[j];
      if(!holes.some(w=>delftInside(w,(l+r)/2,(n+s)/2)))rect(l,r,n,s,-.022,'acaea1');
    }
  }
  for(const w of delftWater){
    rect(w.left,w.right,w.north,w.south,-1.45,'548daa',1);
    for(const [a,b] of [[[w.left,w.north],[w.right,w.north]],[[w.left,w.south],[w.right,w.south]],[[w.left,w.north],[w.left,w.south]],[[w.right,w.north],[w.right,w.south]]])
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'9c9591',0,true);
  }
  for(const [i,b] of delftBridges.entries()){
    rect(b.left,b.right,b.north,b.south,.024,'c5b6a2');
    if(b.right-b.left>=b.south-b.north&&i<4){for(const z of [b.north+.25,b.south-.25])rail('Delft_Bridge_'+i+'_'+z,[b.left+.25,.65,z],[b.right-.25,.65,z]);}
    else for(const x of [b.left+.25,b.right-.25])rail('Delft_Bridge_'+i+'_'+x,[x,.65,b.north+.25],[x,.65,b.south-.25]);
  }
  for(const x of [1668,1692,1908])for(const [i,[n,s]] of (x===1908?[[2232,2297],[2323,2627],[2653,2686],[2714,3015],[3041,3178]]:[[2402,2477],[2503,2687],[2713,2788]]).entries())
    rail('Delft_Canal_'+x+'_'+i,[x,.66,n],[x,.66,s],'d7c8aa');
  // Market with a Delft-blue tile palette, church tower and gabled facades.
  tile(delftMarkt,'d6c1ae');
  for(let i=0;i<12;i++){
    const x=1710+i*5,z=2449;
    rect(x,x+3.8,z,z+2.6,.045,i%2?'f0e2c7':'7897b6');
    rect(x+1.6,x+2.2,z+.5,z+2.1,.051,i%2?'7897b6':'f0e2c7');
  }
  box(1797,2515,18,30,13,'b88d76');gable(1797,2515,19,31,13,6,'6e7489');
  box(1797,2500,12,12,25,'be987f');trim(1797,24.8,2500,13,.65,13,'d8ba99');
  box(1797,2500,9,9,37,'bda48d');trim(1797,36.8,2500,10,.65,10,'d8ba99');
  mesh.tube([1797,37,2500],[1797,47,2500],5,.85,'728398',8);
  mesh.tube([1797,47,2500],[1797,52,2500],.85,.02,'606a83',8);
  for(const side of [-1,1]){
    trim(1797,31,2500+side*4.6,4.2,4.2,.15,'64778e');trim(1797,31,2500+side*4.71,.14,3.8,.12,'eac991');
    trim(1797,31,2500+side*4.72,2.5,.14,.12,'eac991');
    for(const z of [2507,2515,2523]){trim(1797+side*9.1,7.4,z,.15,6.3,2.3,'dbc0a3');trim(1797+side*9.2,7.4,z,.10,5.3,1.6,'6d8a9b');}
  }
  sign('NIEUWE KERK',1806,2480);sign('MARKT',1740,2460);
  rail('Delft_Markt_Central',[1755,.65,2498],[1755,.65,2527],'f1d8ae');
  rail('Delft_Markt_Cross',[1715,.64,2520],[1743,.64,2520]);
  box(1725,2505,16,1.45,.42,'8399b9');rail('Delft_Markt_Ledge',[1717,.56,2505],[1733,.56,2505]);
  // Delft's distinctive twin-towered gate. Keep the route between the towers open.
  tile(delftOostpoort,'c8b9a2');
  for(const z of [2627,2653]){
    box(1880,z,12,10,14,'b0806d');mesh.tube([1880,14,z],[1880,22,z],6,.05,'697485',8);
    for(const x of [1876,1884])trim(x,9.5,z-5.06,1.2,3.5,.16,'e0c3a1');
  }
  trim(1880,8.4,2640,12,3,18,'b08a75');sign('OOSTPOORT',1864,2624);
  // Railway plaza and urban street lines.
  tile(delftStation,'c8c0bc');
  box(1494,2840,52,30,13,'a7b3c2');trim(1494,13.3,2840,54,.6,32,'748ba5');
  for(const side of [-1,1])for(let x=1471;x<=1517;x+=6)trim(x,6.8,2840+side*15.1,5.2,8,.18,'6f9eae');
  label('STATION DELFT',1494,10.6,2855.3,1,.23,'5c7490');
  rail('Delft_Station_Rail',[1535,.66,2860],[1535,.66,2885]);
  box(1575,2830,18,1.4,.42,'91a2ba');rail('Delft_Station_Ledge',[1566,.56,2830],[1584,.56,2830]);
  sign('STATION DELFT',1568,2880);
  // A grass-roof and cone inspired by the TU Delft Library, separate fictional grind roofs.
  tile(delftCampus,'bcb8b2');
  const library={l:1650,r:1755,n:3022,s:3060};
  mesh.quad([library.l,0,library.n],[library.r,0,library.n],[library.r,7,library.s],[library.l,7,library.s],'8da778');
  mesh.quad([library.l,0,library.s],[library.r,0,library.s],[library.r,7,library.s],[library.l,7,library.s],'83b0ba');
  for(const x of [library.l,library.r])mesh.tri([x,0,library.n],[x,0,library.s],[x,7,library.s],'8d9ba4');
  solids.push({x:(library.l+library.r)/2,z:(library.n+library.s)/2,w:library.r-library.l,d:library.s-library.n,base:0,top:7});
  mesh.tube([1705,5,3048],[1705,23,3048],11,1,'e1dfd0',18);
  label('TU DELFT',1705,4,3060.15,1,.25,'597e95');sign('TU DELFT CAMPUS',1725,2984);
  const d=delftRoof,h=d.height;
  for(const [l,r] of [[d.riseEnd,d.gapLeft],[d.gapRight,d.fallStart]]){
    box((l+r)/2,(d.north+d.south)/2,r-l,d.south-d.north,h,'9cabbc');rect(l,r,d.north,d.south,h+.016,'7e8ba0');
    for(let x=l+3;x<r-2;x+=8){trim(x,h*.48,d.north-.07,5.3,h*.6,.14,'7497a9');trim(x,h*.48,d.south+.07,5.3,h*.6,.14,'7497a9');}
  }
  for(const [l,r] of [[d.left,d.riseEnd],[d.fallStart,d.right]])for(let i=0;i<16;i++){
    const a=lerp(l,r,i/16),b=lerp(l,r,(i+1)/16),y=industrialDeckHeight(d,a,d.north),v=industrialDeckHeight(d,b,d.north);
    mesh.quad([a,y,d.north],[b,v,d.north],[b,v,d.south],[a,y,d.south],'9baebc');
    for(const z of [d.north,d.south])mesh.quad([a,0,z],[b,0,z],[b,v,z],[a,y,z],'75869c',0,true);
  }
  rail('Delft_Roof_A',[d.riseEnd+5,h+.65,delftRoofStart.z],[d.gapLeft-.65,h+.65,delftRoofStart.z],'f1d8ae',h);
  rail('Delft_Roof_B',[d.gapRight+.65,h+.65,delftRoofStart.z],[d.fallStart-3,h+.65,delftRoofStart.z],'f1d8ae',h);
  rail('Delft_Roof_Descent',[d.fallStart,h+.65,delftRoofStart.z],[d.right,.65,delftRoofStart.z]);
  for(const x of [d.gapLeft-.4,d.gapRight+.3])rect(x-.2,x+.2,d.north+1,d.south-1,h+.04,paint);
  label('CAMPUS ROOFS',1695,h+.9,d.north-.4,-1,.19,'627986');
  // Delftse Hout: paths around an open lake, wooded grass and waterfront rest areas.
  for(const [l,r,n,s] of [[2040,2330,2340,2410],[2040,2110,2410,2530],[2270,2330,2410,2530],[2040,2330,2530,2600]])rect(l,r,n,s,.004,'87a786');
  sign('DELFTSE HOUT',2075,2353);sign('VLIET',1960,2255);
  for(let i=0;i<46;i++){
    const x=2046+(i*83%278),z=2347+(i*61%245);
    if(!delftWaterAt(x,z)&&!delftRoadAt(x,z,11)&&!leidsRoadAt(x,z,11)){tree(x,z,i,1.12);if(i%4===0)lamp(x+3,z);}
  }
  for(const [i,path] of delftVlietSections.entries())rail('Delft_Vliet_'+i,[path[0][0],.66,path[0][1]],[path[1][0],.66,path[1][1]],'e5d7bb');
  // Large fictional destination skatepark: physical bowl, halfpipe, kickers and street obstacles.
  for(const [l,r,n,s] of [[1965,2240,2825,2915],[1965,2044,2915,2985],[2100,2240,2915,2985],[1965,2240,2985,3090]])tile({left:l,right:r,north:n,south:s},'bfc4c3');
  addTransitionBowl(mesh,delftBowl);sign('MEGA SKATEPARK DELFT',2190,2835);
  for(let i=0;i<72;i++){
    const r=delftHalfpipe,a=lerp(r.north,r.south,i/72),b=lerp(r.north,r.south,(i+1)/72),y=southsideTransitionHeight(r,r.left,a,true),v=southsideTransitionHeight(r,r.left,b,true);
    mesh.quad([r.left,y+.013,a],[r.left,v+.013,b],[r.right,v+.013,b],[r.right,y+.013,a],i%12<6?'80a6ba':'96bcc6');
    for(const x of [r.left,r.right])mesh.quad([x,0,a],[x,0,b],[x,v,b],[x,y,a],'737e96',0,true);
  }
  for(const z of [delftHalfpipe.north,delftHalfpipe.south]){
    const r=delftHalfpipe;mesh.quad([r.left,0,z],[r.right,0,z],[r.right,r.height,z],[r.left,r.height,z],'76859a',0,true);
    rail('Delft_Halfpipe_'+z,[r.left+.10,r.height+.055,z],[r.right-.10,r.height+.055,z]);
  }
  rail('Delft_Mega_Street',[2192,.72,2859],[2192,.72,2883],'f2d5a2');
  rail('Delft_Mega_Link',[2192,.72,2920],[2192,.72,2955],'f2d5a2');
  rail('Delft_Mega_Cross',[2000,.72,2880],[2060,.72,2880]);
  box(2020,3000,30,2,.56,'8e9eb9');rail('Delft_Mega_Ledge',[2005,.67,3000],[2035,.67,3000]);
  for(const r of delftRamps)for(let i=0;i<24;i++){
    const a=r.z-r.d/2+i*r.d/24,b=a+r.d/24,l=r.x-r.w/2,rr=r.x+r.w/2;
    mesh.quad([l,r.height(a)+.008,a],[l,r.height(b)+.008,b],[rr,r.height(b)+.008,b],[rr,r.height(a)+.008,a],'8facbf');
    for(const x of [l,rr])mesh.quad([x,0,a],[x,0,b],[x,r.height(b),b],[x,r.height(a),a],'7185a6',0,true);
    if(i===0)mesh.quad([l,0,a],[rr,0,a],[rr,r.h,a],[l,r.h,a],'7185a6',0,true);
  }
  // Gabled canal houses, individual doorways, window frames and colorful rooflines.
  const home=(x,z,i)=>{
    const w=12,d=14,h=8+i%4*1.6,c=['c28e78','cbb0a0','a98683','d6b699','aab3b7'][i%5];
    box(x,z,w,d,h,c);gable(x,z,w+.3,d+.3,h,2.6+i%3*.55,'776f80');
    for(const side of [-1,1]){
      trim(x,1.1,z+side*7.13,1.6,2.2,.18,'536b84');
      for(let y=3;y<h-.5;y+=2.6)for(const u of [-3.6,0,3.6]){
        trim(x+u,y,z+side*7.07,1.8,1.85,.14,stone);trim(x+u,y,z+side*7.17,1.44,1.49,.08,'7597b1');
      }
    }
  };
  const reserved=[delftMarkt,delftOostpoort,delftStation,delftCampus,delftHout,delftMega];
  for(const [row,[x,z,n,axis]] of [[1260,2290,16,0],[1380,2380,20,0],[1420,2450,10,1],[1645,2390,18,1],
    [1715,2410,10,0],[1740,2555,9,0],[1850,2420,8,1],[1460,2630,8,0],[1500,2740,13,0],
    [1280,2800,18,0],[1350,2920,10,0],[1270,3075,24,0],[2010,2700,12,0],[2290,2800,15,1]].entries())for(let i=0;i<n;i++){
    const px=x+(axis?0:i*19),pz=z+(axis?i*19:0);
    if(!delftLandAt(px,pz)||delftRoadAt(px,pz,16)||leidsRoadAt(px,pz,16)||[...reserved,...delftWater].some(b=>delftInside({left:b.left-9,right:b.right+9,north:b.north-9,south:b.south+9},px,pz))||
      Object.values(delftSpots).some(({spawn})=>Math.hypot(px-spawn.x,pz-spawn.z)<14))continue;
    home(px,pz,row+i);
  }
  for(const [x,z] of [[1712,2450],[1806,2530],[1704,2530],[1455,2803],[1590,2906],[1968,2830],[2235,2830],[1968,3085],[2235,3085],[1258,2255]])lamp(x,z);
  sign('SION DELFT',1262,2250);
  sign('DELFT',1591,2223);sign('DELFT',1966,2220);
  for(const [i,[x,z]] of [[1658,2440],[1658,2540],[1703,2580],[1875,2460],[1898,2725],[1963,2410],[2055,2445],[2286,2550]].entries()){
    if(delftRoadAt(x,z,9)||delftWaterAt(x,z))continue;
    box(x,z,2.4,.65,.45,'907b71');trim(x,.76,z-.24,2.4,.4,.16,'c0a184');
    lamp(x+3,z);if(i%2===0)tree(x-3,z,i,.8);
  }
  const road=(path,width,marked,keepExisting=false)=>{
    const parts=path.map(([x,z],i)=>{const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);return {x,z,sx:-(d-b)/len,sz:(c-a)/len};});
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length;
      if(keepExisting&&a.z<=2230&&b.z<=2230)continue;
      const pos=(t,side,offset)=>{const x=lerp(a.x+a.sx*side,b.x+b.sx*side,t),z=lerp(a.z+a.sz*side,b.z+b.sz*side,t);return [x,Math.max(0,delftRoadHeight(x,z))+offset,z];};
      for(let j=0,count=Math.ceil(length/4);j<count;j++){
        const t=j/count,u=(j+1)/count,band=(l,r,h,c)=>mesh.quad(pos(t,l,h),pos(u,l,h),pos(u,r,h),pos(t,r,h),c);
        band(-width,width,.052,'c6beb2');band(-width+.65,width-.65,.067,'7e8494');
        if(marked)for(const side of [-1,1])band(side*3.1-.12,side*3.1+.12,.105,paint);
      }
      if(marked)for(let distance=3;distance<length-2;distance+=8.2){
        const x=a.x+nx*distance,z=a.z+nz*distance;
        const p=(u,v)=>{const xx=x+nx*u-nz*v,zz=z+nz*u+nx*v;return [xx,Math.max(0,delftRoadHeight(xx,zz))+.111,zz];};
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  for(const [i,path] of delftRoadPaths.entries())road(path,i<=1?6.9:4.7,i<=1,i===0);
}
