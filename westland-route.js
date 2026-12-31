'use strict';

// Compressed Westland coast and greenhouse districts, connected to Kijkduin and Delft.
const wlBounds=[{left:18,right:65,north:1075,south:2230},{left:18,right:1210,north:2230,south:3180}];
const wlCanal={left:560,right:585,north:2230,south:3180};
const wlCrossCanal={left:585,right:1210,north:2630,south:2650};
const wlPond={left:290,right:380,north:2650,south:2730};
const wlWater=[wlCanal,wlCrossCanal,wlPond];
const wlBridges=[
  {left:560,right:585,north:2339,south:2361},
  {left:560,right:585,north:2550,south:2570},
  {left:560,right:585,north:2840,south:2860},
  {left:560,right:585,north:3060,south:3080},
  {left:893,right:917,north:2630,south:2650},
  {left:1088,right:1112,north:2630,south:2650}
];
const wlHeijde={left:85,right:170,north:2490,south:2600};
const wlMonster={left:190,right:355,north:2330,south:2470};
const wlMonsterStreet={left:245,right:280,north:2337,south:2400};
const wlPoeldijk={left:410,right:530,north:2290,south:2398};
const wlGravenzande={left:190,right:320,north:2740,south:2850};
const wlNaaldwijk={left:660,right:810,north:2730,south:2840};
const wlPumpPark={left:610,right:755,north:2870,south:2995};
const wlFlora={left:910,right:1140,north:2430,south:2595};
const wlBowl={x:300,z:2360,rx:13,rz:17,deckX:17,deckZ:22,rim:0,depth:3.0,base:-3.0,
  bowlColor:'9ac5bd',wallColor:'82a9b7',deckColor:'d6bda8'};
const wlBowlDeck={left:283,right:317,north:2338,south:2382};
const wlPump=makeRijswijkCircuit({x:690,z:2930,rx:55,rz:40,width:.14,rollers:28,name:'Naaldwijk'});
const wlRoof={left:947,riseEnd:979,gapLeft:1040,gapRight:1045,fallStart:1115,right:1144,north:2695,south:2723,height:3.8};
const wlRoofStart={x:wlRoof.riseEnd+1,z:wlRoof.north+2.4,heading:Math.PI/2,speed:6};
const wlRoofGates=[1000,1020,1037,1053,1071,1094,1111,1125,1147].map((x,i,values)=>({x,z:wlRoofStart.z,heading:Math.PI/2,radius:3.3,minY:x<=1111?wlRoof.height-.28:x===1125?1.5:-.35,
  ...(i===values.length-1?{finishLine:true,name:'Greenhouse roof finish'}:{})}));
const wlStart={x:230,z:2410,heading:Math.atan2(-25,-50)};
const wlTourStart={x:88,z:1002,heading:Math.atan2(-23,-28),speed:5};
const wlSlalomStart={x:39,z:2160,heading:Math.PI,speed:5};
const wlStreetStart={x:260,z:2348,heading:Math.PI,speed:5};
const wlBowlStart={x:wlBowl.x,z:wlBowl.z+wlBowl.rz*.85,heading:0,speed:5.7};
const wlPumpStart={x:wlPump.x+wlPump.rx,z:wlPump.z,heading:Math.PI,speed:5.7};
const wlMarketStart={x:260,z:2750,heading:Math.PI,speed:5};
const wlPoeldijkStart={x:475,z:2318,heading:Math.PI,speed:5};
const wlFloraStart={x:1055,z:2540,heading:Math.PI,speed:5};
const wlLoopAnchors=[[230,2410],[205,2460],[150,2500],[105,2535],[105,2620],[135,2690],[180,2750],[230,2790],
  [230,2870],[280,2960],[370,3030],[470,3070],[572,3070],[650,3070],[730,3000],[780,2920],[780,2850],
  [730,2800],[800,2800],[875,2750],[905,2700],[905,2640],[905,2600],[980,2550],[1030,2510],[1030,2430],
  [960,2380],[875,2350],[780,2350],[675,2350],[572,2350],[520,2350],[450,2350],[390,2375],[320,2410],[230,2410]];
const wlLoopPath=westsideDensify(wlLoopAnchors,27);
const wlLoopGates=segbroekCheckpoints(wlLoopPath,{'230,2410':'Monster','105,2535':'Ter Heijde','230,2790':"Gravenzande",'572,3070':'Polder bridge',
  '730,2800':'Naaldwijk','905,2640':'Westland canal','980,2550':'Honselersdijk','1030,2510':'Bloemenveiling','450,2350':'Poeldijk'});
const wlCoastAnchors=[[88,1002],[65,1030],[55,1070],[43,1100],[38,1200],[48,1320],[39,1440],[49,1560],
  [38,1680],[47,1800],[38,1920],[48,2040],[39,2160],[42,2230],[60,2290],[90,2350],[110,2430],[105,2535]];
const wlTourAnchors=[...wlCoastAnchors,[150,2500],[205,2460],[230,2410],[320,2410],[390,2375],[450,2350],[520,2350],
  [572,2350],[675,2350],[780,2350],[875,2350],[960,2380],[1030,2430],[1030,2510],[980,2550],[1040,2550],
  [1110,2510],[1180,2470],[1210,2470],[1270,2470],[1350,2480],[1420,2490],[1520,2490],[1620,2490],
  [1690,2490],[1730,2490],[1780,2490]];
const wlTourPath=westsideDensify(wlTourAnchors,27);
const wlTourGates=segbroekCheckpoints(wlTourPath,{'55,1070':'Kijkduin','48,1320':'Ockenburgh coastal link','39,2160':'Westland dunes',
  '105,2535':'Ter Heijde','230,2410':'Monster','450,2350':'Poeldijk','980,2550':'Honselersdijk','1210,2470':'Delft link',
  '1690,2490':'Delft gracht','1780,2490':'Delft Markt finish'});
const wlSlalomAnchors=[[39,2160],[47,2200],[42,2230],[60,2290],[90,2350],[68,2395],[55,2440],[85,2480],[105,2535]];
const wlSlalomPath=westsideDensify(wlSlalomAnchors,22);
const wlSlalomGates=segbroekCheckpoints(wlSlalomPath,{'105,2535':'Ter Heijde finish'});
const wlRamps=[{x:273,z:2378,w:5.5,d:8,h:1.13,dir:-1},{x:280,z:2814,w:5.8,d:8,h:1.15,dir:-1},
  {x:497,z:2370,w:5.8,d:8,h:1.12,dir:-1},{x:1074,z:2570,w:6.5,d:9,h:1.35,dir:-1}];
for(const r of wlRamps)r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;
const wlSpots={
  westlandCoast:{name:'Westlandse kust · Duinpad',spawn:{x:49,z:1560,heading:Math.PI}},
  westlandDunes:{name:'Westlandse duinen',spawn:{x:90,z:2350,heading:Math.PI}},
  terHeijde:{name:'Ter Heijde',spawn:{x:105,z:2535,heading:Math.PI/2}},
  monster:{name:'Monster',spawn:wlStart},
  monsterStreet:{name:'Monster · Skatepark',spawn:wlStreetStart},
  monsterBowl:{name:'Monster · Bowl',spawn:wlBowlStart},
  poeldijk:{name:'Poeldijk',spawn:wlPoeldijkStart},
  gravenzande:{name:"'s-Gravenzande",spawn:wlMarketStart},
  naaldwijk:{name:'Naaldwijk',spawn:{x:730,z:2800,heading:Math.PI/2}},
  naaldwijkPump:{name:'Naaldwijk · Pumptrack',spawn:wlPumpStart},
  honselersdijk:{name:'Honselersdijk · Bloemenveiling',spawn:wlFloraStart},
  greenhouseRoof:{name:'Westland · Greenhouse Rooftops',spawn:wlRoofStart},
  westlandPolder:{name:'Westland · Polderroute',spawn:{x:470,z:3070,heading:Math.PI/2}},
  westlandDelft:{name:'Westland · Delft link',spawn:{x:1180,z:2470,heading:Math.PI/2}}
};
function wlInside(b,x,z){return x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;}
function wlLandAt(x,z){return wlBounds.some(b=>wlInside(b,x,z));}
function wlWaterAt(x,z){return wlWater.some(b=>wlInside(b,x,z))&&!wlBridges.some(b=>wlInside(b,x,z));}
function wlPumpAt(x,z){return Math.abs(wlPump.offset(x,z))<wlPump.width;}
function wlTerrain(x,z){
  if(x>=185)return 0;
  const strip=westsideSmooth((x-18)/10)*westsideSmooth((65-x)/15)*(1.2+1.6*Math.sin(z*.023+x*.07)**2)*westsideSmooth((z-1075)/35);
  const coast=westsideSmooth((x-18)/20)*westsideSmooth((185-x)/45)*(1.4+3.1*Math.sin(z*.018+x*.041)**2);
  const dx=Math.max(wlHeijde.left-x,0,x-wlHeijde.right),dz=Math.max(wlHeijde.north-z,0,z-wlHeijde.south);
  return lerp(strip,coast*westsideSmooth(Math.hypot(dx,dz)/26),westsideSmooth((z-2230)/60));
}
function wlSurface(x,z){
  if(wlWaterAt(x,z))return -8;
  if(bowlDeck(wlBowl,x,z))return transitionY(wlBowl,bowlRadius(wlBowl,x,z));
  if(wlPumpAt(x,z))return wlPump.height(x,z);
  if(wlInside(wlRoof,x,z))return industrialDeckHeight(wlRoof,x,z);
  for(const r of wlRamps)if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2)return r.height(z);
  return wlTerrain(x,z);
}
function wlPlace(x,z){
  if(!wlLandAt(x,z))return null;
  if(z<2230)return 'Westlandse kust · Duinpad';
  if(bowlDeck(wlBowl,x,z))return 'Monster · Bowl';
  if(wlInside(wlMonsterStreet,x,z))return 'Monster · Skatepark';
  if(wlInside(wlMonster,x,z))return 'Monster';
  if(wlInside(wlHeijde,x,z))return 'Ter Heijde';
  if(wlInside(wlPoeldijk,x,z))return 'Poeldijk';
  if(wlInside(wlGravenzande,x,z))return "'s-Gravenzande";
  if(wlPumpAt(x,z))return 'Naaldwijk · Pumptrack';
  if(wlInside(wlNaaldwijk,x,z))return 'Naaldwijk';
  if(wlInside(wlRoof,x,z)&&industrialDeckHeight(wlRoof,x,z)>.8)return 'Westland · Greenhouse Rooftops';
  if(wlInside(wlFlora,x,z))return 'Honselersdijk · Bloemenveiling';
  if(x>=1150&&z<2600)return 'Westland · Delft link';
  if(x<185&&z<2490)return 'Westlandse duinen';
  return 'Westland · Polderroute';
}
const wlRoadPaths=[wlLoopAnchors,wlTourAnchors,wlSlalomAnchors,
  [[450,2350],[420,2280],[420,2230],[420,2190],[400,2140],[365,2020]],
  [[1030,2430],[1075,2350],[1075,2300],[1075,2230],[1075,2140],[1075,2080]],
  [[1075,2300],[1100,2350],[1180,2370],[1250,2320],[1250,2255]],
  [[38,1200],[65,1200],[95,1200]],[[39,2160],[65,2160],[95,2150]],
  [[230,2410],[260,2348]],[[320,2410],[300,2390]],[[450,2350],[475,2318]],[[230,2790],[260,2750]],
  [[730,2800],[745,2850],[747,2930]],[[980,2550],[1055,2540]],
  [[1040,2550],[1100,2600],[1100,2640],[1100,2675],[947,2675],[947,2709]],
  [[520,2350],[520,2560],[572,2560],[675,2560],[780,2600],[905,2600]],
  [[470,3070],[480,2980],[500,2850],[572,2850],[650,2850],[730,2800]],
  [[105,2535],[64,2535]]
];
function wlRoadAt(x,z,radius=8){return wlRoadPaths.some(path=>industrialPathNear(path,x,z,radius))||hkRoadAt(x,z,radius);}
function wlRoadHeight(x,z){
  if(wlLandAt(x,z))return wlSurface(x,z);
  if(delftLandAt(x,z))return delftSurface(x,z);
  if(rijswijkLandAt(x,z))return rijswijkSurface(x,z);
  if(loosduinenAt(x,z))return loosduinenSurface(x,z);
  if(wateringLandAt(x,z))return wateringSurface(x,z);
  if(westsideLandAt(x,z))return westsideSurface(x,z);
  if(coastSouthLandAt(x,z))return coastSouthSurface(x,z);
  return 0;
}

function addWestlandDistrict(mesh,solids,rails,lamps){
  const paint='f3d37e',stone='e1d3b8';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const ground=(x,z)=>wlTerrain(x,z);
  const box=(x,z,w,d,h,c,base=ground(x,z))=>{trim(x,base+h/2,z,w,h,d,c);solids.push({x,z,w,d,base,top:base+h});};
  const rail=(name,a,b,c='e6d8b7',base=0)=>{
    mesh.tube(a,b,.055,.055,c,7);const length=Math.hypot(b[0]-a[0],b[2]-a[2]);
    for(let d=2;d<length;d+=5){const [x,y,z]=a.map((v,k)=>lerp(v,b[k],d/length));const y0=base===null?ground(x,z):base;mesh.tube([x,Math.min(y0,y),z],[x,y,z],.05,.043,'777a84',6);}
    rails.push(makeRail([a,b],name));
  };
  const lamp=(x,z,y=ground(x,z))=>{mesh.tube([x,y,z],[x,y+3.8,z],.08,.055,'56667e',6);trim(x,y+3.8,z,.45,.25,.36,'ffe1a4');trim(x,y+3.97,z,.54,.11,.44,'56667e');lamps.push([x,y+3.66,z]);};
  const tree=(x,z,i,scale=1)=>{
    const y=ground(x,z),h=(4.5+i%4*.7)*scale;mesh.tube([x,y,z],[x+.1,y+h,z],.19*scale,.09*scale,'806b59',6);
    mesh.ellipsoid(x,y+h+.5*scale,z,2*scale,2.4*scale,1.9*scale,i%2?'719983':'a1b47e',9,5);
    mesh.ellipsoid(x+.7*scale,y+h+.7*scale,z+.3*scale,1.1*scale,1.3*scale,1.15*scale,'9eb88c',7,4);
    solids.push({x,z,w:.4*scale,d:.4*scale,base:y,top:y+h});
  };
  const grass=(x,z,i)=>{const y=ground(x,z);for(let j=0;j<4;j++){
    const a=j*tau/4+i,dx=Math.cos(a)*.35,dz=Math.sin(a)*.35;mesh.tri([x-.07,y,z],[x+.07,y,z],[x+dx,y+.4+(i%4)*.06,z+dz],i%2?'9a9d67':'c3b37a',0,true);
  }};
  const shrub=(x,z,i)=>mesh.ellipsoid(x,ground(x,z)+.28,z,1.15,.62,.85,i%3?'9aaa76':'b7ae72',7,4);
  const gable=(x,z,w,d,h,rise,c)=>{
    const a=[x-w/2,h,z-d/2],b=[x+w/2,h,z-d/2],f=[x+w/2,h,z+d/2],g=[x-w/2,h,z+d/2],p=[x,h+rise,z-d/2],q=[x,h+rise,z+d/2];
    mesh.tri(a,p,b,c);mesh.tri(g,f,q,c);mesh.quad(a,g,q,p,c);mesh.quad(b,p,q,f,c);
  };
  const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','101','101','111'],Q:['111','101','101','111','001'],Y:['101','101','010','010','010']};
  const label=(text,x,y,z,facing=1,cell=.15,back='6d887d',board=true)=>{
    const w=(text.length*4-1)*cell;if(board)trim(x,y,z,w+.6,cell*7.7,.18,back);
    const at=(u,v)=>[x+u*facing,y+v,z+facing*.102];
    for(let i=0;i<text.length;i++)for(let j=0;j<5;j++)for(let k=0;k<3;k++){
      if(glyphs[text[i]]?.[j]?.[k]!=='1')continue;
      const u=-w/2+(4*i+k)*cell,v=2.5*cell-j*cell;
      mesh.quad(at(u,v),at(u,v-cell*.88),at(u+cell*.88,v-cell*.88),at(u+cell*.88,v),'f6e8cd',0,true);
    }
    return w;
  };
  const sign=(text,x,z,y=ground(x,z))=>{const w=label(text,x,y+2.4,z);label(text,x,y+2.4,z,-1,.15,'6d887d',false);
    for(const side of [-.35,.35])mesh.tube([x+w*side,y,z],[x+w*side,y+1.8,z],.06,.06,'606d73',5);};
  const tile=(b,c='c5b6ae')=>{
    rect(b.left,b.right,b.north,b.south,.034,c);
    for(let x=b.left;x<b.right;x+=5)rect(x,x+.05,b.north,b.south,.04,'a9a3a1');
    for(let z=b.north;z<b.south;z+=5)rect(b.left,b.right,z,z+.05,.04,'a9a3a1');
  };
  const holes=[...wlWater,wlBowlDeck];
  for(const b of wlBounds){
    const xs=[b.left,b.right],zs=[b.north,b.south];
    for(let x=b.left+4;x<Math.min(185,b.right);x+=4)xs.push(x);
    if(b.right>185)xs.push(185);
    for(let z=b.north+5;z<b.south;z+=5)zs.push(z);
    for(const w of holes){for(const x of [w.left,w.right])if(x>b.left&&x<b.right)xs.push(x);for(const z of [w.north,w.south])if(z>b.north&&z<b.south)zs.push(z);}
    const xx=[...new Set(xs)].sort((a,b)=>a-b),zz=[...new Set(zs)].sort((a,b)=>a-b),pt=(x,z)=>[x,ground(x,z)-.018,z];
    for(let i=1;i<xx.length;i++)for(let j=1;j<zz.length;j++){
      const l=xx[i-1],r=xx[i],n=zz[j-1],s=zz[j],x=(l+r)/2,z=(n+s)/2;
      if(holes.some(w=>wlInside(w,x,z)))continue;
      const patch=Math.sin(x*.035+z*.019)+Math.sin(z*.06-x*.012),color=x<55?patch>1.2?'b8ad7b':'cdb788':x<185?patch>1.2?'b0ad80':'a9af86':'98b18c';
      mesh.quad(pt(l,n),pt(l,s),pt(r,s),pt(r,n),color);
    }
  }
  rect(-437,-57,1075,3220,-1.62,'407b94',1);rect(-57,18,1075,3180,-1.46,'d9bb8f');
  for(const w of wlWater){
    rect(w.left,w.right,w.north,w.south,-1.42,'508e9e',1);
    for(const [a,b] of [[[w.left,w.north],[w.right,w.north]],[[w.left,w.south],[w.right,w.south]],[[w.left,w.north],[w.left,w.south]],[[w.right,w.north],[w.right,w.south]]])
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'929f9d',0,true);
  }
  for(const [i,b] of wlBridges.entries()){
    rect(b.left,b.right,b.north,b.south,.024,'c5b6a2');
    if(i<4){for(const z of [b.north+.25,b.south-.25])rail('Westland_Bridge_'+i+'_'+z,[b.left+.25,.65,z],[b.right-.25,.65,z]);}
    else for(const x of [b.left+.25,b.right-.25])rail('Westland_Bridge_'+i+'_'+x,[x,.65,b.north+.25],[x,.65,b.south-.25]);
  }
  for(const x of [558,587])for(const [i,[n,s]] of [[2232,2336],[2364,2547],[2573,2627],[2653,2837],[2863,3057],[3083,3178]].entries())
    rail('Westland_Canal_'+x+'_'+i,[x,.66,n],[x,.66,s],'d7c8aa');
  // Coastal dunes and a long marked path through the existing Kijkduin edge.
  for(let i=0;i<750;i++){
    const z=1085+i*113%2079,x=z<2230?21+i*17%41:23+i*83%157;
    if(wlRoadAt(x,z,8)||wlWaterAt(x,z)||wlInside(wlHeijde,x,z))continue;
    grass(x,z,i);if(i%6===0)shrub(x,z,i);if(z>2230&&x>135&&i%19===0&&!wlRoadAt(x,z,12))tree(x,z,i,.8);
  }
  sign('MONSTER',50,1105);sign('OCKENBURGH',54,1190);sign('KIJKDUIN',29,2180);sign('TER HEIJDE',79,2495);
  const pavilionX=49,pavilionZ=2545,pavilionY=ground(pavilionX,pavilionZ);
  box(pavilionX,pavilionZ,18,28,4.6,'b88d72',pavilionY);gable(pavilionX,pavilionZ,19,29,pavilionY+4.6,2.5,'89727b');
  for(const z of [2536,2545,2554])trim(pavilionX+9.1,pavilionY+2.5,z,.16,2.2,3.8,'79a0b1');
  label('STRAND',pavilionX,pavilionY+3.8,2530.83,-1,.18,'658789');tile(wlHeijde,'d4c3b0');
  // Compact seaside homes and a small village church in Monster.
  const home=(x,z,i,w=12,d=14)=>{
    const h=7+i%4*1.35,c=['c28e78','cbb0a0','a98683','d6b699','aab3b7'][i%5];
    box(x,z,w,d,h,c,0);gable(x,z,w+.3,d+.3,h,2.6+i%3*.55,'776f80');
    for(const side of [-1,1]){trim(x,1.1,z+side*d/2+side*.13,1.6,2.2,.18,'536b84');for(let y=3;y<h-.5;y+=2.6)for(const u of [-3.6,0,3.6]){trim(x+u,y,z+side*(d/2+.07),1.8,1.85,.14,stone);trim(x+u,y,z+side*(d/2+.17),1.44,1.49,.08,'7597b1');}}
  };
  for(const [i,[x,z]] of [[93,2504],[158,2504],[93,2583],[158,2583]].entries())if(!wlRoadAt(x,z,12))home(x,z,i,11,12);
  for(const [l,r,n,s] of [[190,283,2330,2470],[317,355,2330,2470],[283,317,2330,2338],[283,317,2382,2470]])tile({left:l,right:r,north:n,south:s},'c9bab0');
  box(205,2350,17,26,11,'b48673',0);gable(205,2350,18,27,11,5,'797c91');
  box(205,2337,10,10,19,'c2a38e',0);mesh.tube([205,19,2337],[205,29,2337],5,.04,'697d8b',8);
  for(const z of [2343,2350,2358]){trim(213.6,6.2,z,.17,4.3,2.2,'dbc2a6');trim(213.7,6.2,z,.10,3.6,1.6,'6f8fa3');}
  sign('MONSTER',234,2396);sign('MONSTER SKATEPARK',259,2335);
  addTransitionBowl(mesh,wlBowl);rail('Westland_Monster_Rail',[260,.66,2360],[260,.66,2390],'f1d8ae');
  box(326,2362,14,1.45,.42,'9aabc0',0);rail('Westland_Monster_Ledge',[319,.56,2362],[333,.56,2362]);
  // Poeldijk and 's-Gravenzande: original market plazas, shop facades and rails.
  tile(wlPoeldijk,'d0baa7');sign('POELDIJK',451,2300);
  for(const [i,[x,z]] of [[426,2320],[426,2375],[515,2315],[500,2390]].entries())home(x,z,i,14,13);
  rail('Westland_Poeldijk_Rail',[475,.66,2330],[475,.66,2380]);
  tile(wlGravenzande,'d0baa7');sign('GRAVENZANDE',248,2745);
  box(285,2785,19,27,11,'b78e79',0);gable(285,2785,20,28,11,5,'797c91');box(285,2772,10,10,19,'be9c83',0);mesh.tube([285,19,2772],[285,28,2772],5,.05,'697d8b',8);
  rail('Westland_Market_Rail',[260,.65,2764],[260,.65,2808]);box(297,2831,16,1.45,.42,'9aabc0',0);rail('Westland_Market_Ledge',[289,.56,2831],[305,.56,2831]);
  for(const [i,[x,z]] of [[198,2750],[312,2750],[198,2835],[312,2835]].entries())lamp(x,z);
  // A small decorative traditional windmill in the polder, away from the roads.
  const millX=175,millZ=2900;
  mesh.tube([millX,0,millZ],[millX,13,millZ],5.4,3.1,'b7a089',8);mesh.tube([millX,13,millZ],[millX,17,millZ],3.7,.05,'757b93',8);solids.push({x:millX,z:millZ,w:8,d:8,base:0,top:13});
  for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,dx=Math.cos(a),dy=Math.sin(a),z=millZ-4.1;
    mesh.tube([millX,10,z],[millX+dx*10,10+dy*10,z],.12,.10,'786d65',6);
    mesh.quad([millX+dx*2,10+dy*2,z],[millX+dx*9,10+dy*9,z],[millX+dx*9-dy*1.65,10+dy*9+dx*1.65,z],[millX+dx*2-dy*1.65,10+dy*2+dx*1.65,z],'e7d6b7',0,true);
  }
  // Naaldwijk square and a separate banked roller circuit.
  tile(wlNaaldwijk,'d4c2b0');sign('NAALDWIJK',708,2742);
  for(const [i,[x,z]] of [[674,2760],[674,2820],[794,2750],[794,2820]].entries())home(x,z,i,16,14);
  rail('Westland_Naaldwijk_Plaza',[710,.66,2750],[710,.66,2795]);
  rect(wlPumpPark.left,wlPumpPark.right,wlPumpPark.north,wlPumpPark.south,.004,'86a48a');const p=wlPump;
  for(let i=0,steps=p.rollers*12;i<steps;i++)for(let j=0;j<12;j++){
    const a=i*tau/steps,b=(i+1)*tau/steps,u=lerp(-p.width,p.width,j/12),v=lerp(-p.width,p.width,(j+1)/12);
    const pt=(angle,o)=>{const [x,z]=p.point(angle,o);return [x,p.height(x,z)+.012,z];};
    mesh.quad(pt(a,u),pt(b,u),pt(b,v),pt(a,v),j===0||j===11?'c4b498':j===1||j===10?'a2d0b4':'727f91');
  }
  for(let i=0;i<96;i++){
    const pt=angle=>{const [x,z]=p.point(angle,.025);return [x,p.height(x,z)+.03,z];};mesh.tube(pt(i*tau/96),pt((i+1)*tau/96),.035,.035,'f3dfae',5);
  }
  sign('NAALDWIJK PUMPTRACK',681,2881);
  for(const [i,[x,z]] of [[620,2880],[748,2880],[620,2985],[744,2990],[690,2930]].entries())if(!wlRoadAt(x,z,10))tree(x,z,i,1.05);
  // Flower auction terminal: loading bays, flower carts and original colorful planters.
  tile(wlFlora,'c5c6c7');box(970,2480,66,48,13,'b1b8bf',0);trim(970,13.4,2480,68,.8,50,'6d9dab');
  for(const x of [943,956,969,982,995]){trim(x,4.9,2504.15,10,7.4,.22,'739aa9');trim(x,9.3,2504.3,11,.4,.35,'d7d0bc');}
  label('BLOEMENVEILING',970,10.8,2504.6,1,.25,'547e89');sign('HONSELERSDIJK',1080,2440);
  rail('Westland_Flora_Rail',[1055,.66,2552],[1055,.66,2583],'f3d37e');
  for(const [i,[x,z]] of [[925,2530],[938,2530],[1105,2577],[1120,2577]].entries()){
    if(wlRoadAt(x,z,12))continue;box(x,z,5.5,2,.55,'a5998b',0);for(let j=0;j<5;j++)mesh.ellipsoid(x-2+j,.83,z,.48,.48,.48,['db8397','e9c475','a3b979','be8fc1'][i%4],7,4);
  }
  // Fictional reinforced greenhouse rooftop route with two aligned grind rails and a transfer gap.
  const d=wlRoof,h=d.height;
  for(const [l,r] of [[d.riseEnd,d.gapLeft],[d.gapRight,d.fallStart]]){
    box((l+r)/2,(d.north+d.south)/2,r-l,d.south-d.north,h,'9abbbb',0);rect(l,r,d.north,d.south,h+.016,'8fa9ac');
    for(let x=l+3;x<r-2;x+=7){trim(x,h*.48,d.north-.07,5.3,h*.6,.14,'b5d5cd');trim(x,h*.48,d.south+.07,5.3,h*.6,.14,'b5d5cd');rect(x,x+.11,d.north+1,d.south-1,h+.026,'d4e2d7');}
  }
  for(const [l,r] of [[d.left,d.riseEnd],[d.fallStart,d.right]])for(let i=0;i<16;i++){
    const a=lerp(l,r,i/16),b=lerp(l,r,(i+1)/16),y=industrialDeckHeight(d,a,d.north),v=industrialDeckHeight(d,b,d.north);
    mesh.quad([a,y,d.north],[b,v,d.north],[b,v,d.south],[a,y,d.south],'9baebc');for(const z of [d.north,d.south])mesh.quad([a,0,z],[b,0,z],[b,v,z],[a,y,z],'75869c',0,true);
  }
  rail('Westland_Roof_A',[d.riseEnd+5,h+.65,wlRoofStart.z],[d.gapLeft-.65,h+.65,wlRoofStart.z],'f1d8ae',h);
  rail('Westland_Roof_B',[d.gapRight+.65,h+.65,wlRoofStart.z],[d.fallStart-3,h+.65,wlRoofStart.z],'f1d8ae',h);
  rail('Westland_Roof_Descent',[d.fallStart,h+.65,wlRoofStart.z],[d.right,.65,wlRoofStart.z]);
  for(const x of [d.gapLeft-.4,d.gapRight+.3])rect(x-.2,x+.2,d.north+1,d.south-1,h+.04,paint);
  label('GREENHOUSE ROOFS',1011,h+.9,d.north-.4,-1,.19,'627986');
  // Original multi-span glasshouse shapes and bands of flowers. Collision volumes match the walls.
  const greenhouse=(x,z,i,w=56,d=45)=>{
    const h=5.1,color=i%2?'a8c6c2':'a2bfc3';box(x,z,w,d,h,color,0);
    const spans=5,span=w/spans;
    for(let s=0;s<spans;s++){
      const l=x-w/2+s*span,r=l+span,mid=(l+r)/2,n=z-d/2,south=z+d/2,roof='c1d9d4';
      mesh.quad([l,h,n],[mid,h+2.8,n],[mid,h+2.8,south],[l,h,south],roof);mesh.quad([mid,h+2.8,n],[r,h,n],[r,h,south],[mid,h+2.8,south],'9fbfc1');
      mesh.tri([l,h,n],[r,h,n],[mid,h+2.8,n],color);mesh.tri([l,h,south],[mid,h+2.8,south],[r,h,south],color);
      mesh.tube([mid,h+2.8,n],[mid,h+2.8,south],.05,.05,'657e87',5);
      for(const zz of [n,south]){mesh.tube([l,h,zz],[mid,h+2.8,zz],.05,.05,'e1e4dc',5);mesh.tube([mid,h+2.8,zz],[r,h,zz],.05,.05,'e1e4dc',5);}
    }
    for(let u=-w/2+2;u<w/2;u+=5){for(const side of [-1,1])trim(x+u,h/2,z+side*(d/2+.05),.10,h,.10,'e1e4dc');}
    for(let v=-d/2+2;v<d/2;v+=5){for(const side of [-1,1])trim(x+side*(w/2+.05),h/2,z+v,.10,h,.10,'e1e4dc');}
    for(const side of [-1,1]){trim(x,h*.65,z+side*(d/2+.1),w,.11,.10,'d8e6db');trim(x+side*(w/2+.1),h*.65,z,.10,.11,d,'d8e6db');}
  };
  const reserved=[wlMonster,wlHeijde,wlPoeldijk,wlGravenzande,wlNaaldwijk,wlPumpPark,wlFlora,wlRoof];
  const greenhousePlots=[];
  for(const [i,[x,z]] of [[425,2460],[485,2500],[425,2580],[470,2680],[425,2760],[460,2900],[500,2980],
    [625,2410],[710,2430],[790,2440],[865,2430],[650,2530],[720,2520],[805,2520],[850,2550],
    [620,2690],[690,2680],[780,2680],[999,2770],[1080,2770],[1160,2770],[850,2910],[930,2890],[1040,2890],
    [1150,2890],[850,3020],[940,3010],[1050,3020],[1150,3020],[370,2880],[350,3120],[480,3120]].entries()){
    if(!wlLandAt(x,z)||wlRoadAt(x,z,44)||[...reserved,...wlWater].some(b=>wlInside({left:b.left-31,right:b.right+31,north:b.north-25,south:b.south+25},x,z)))continue;
    greenhouse(x,z,i);
    greenhousePlots.push({left:x-28,right:x+28,north:z-22.5,south:z+22.5});
  }
  for(const [l,r,n,s] of [[375,535,2440,2540],[390,535,2670,2760],[600,825,2390,2490],[600,805,2655,2710],
    [835,1185,2810,3040],[185,535,3100,3170]]){
    for(let z=n+8;z<s-6;z+=13){
      const x=(l+r)/2;if(!wlRoadAt(x,z,12))rect(l,r,z,z+2,.006,z%4===0?'a8c282':'aeca91');
    }
  }
  // A few scaled-down Dutch village streets and scattered trees around the fields.
  for(const [row,[x,z,n,axis]] of [[198,2310,17,0],[197,2465,15,0],[350,2425,10,0],[180,2680,16,0],[180,2860,12,0],
    [670,2860,10,0],[670,2700,10,0],[950,2400,12,0],[1020,2605,10,0]].entries())for(let i=0;i<n;i++){
    const px=x+(axis?0:i*19),pz=z+(axis?i*19:0);
    if(!wlLandAt(px,pz)||wlRoadAt(px,pz,16)||[...reserved,...wlWater,...greenhousePlots].some(b=>wlInside({left:b.left-9,right:b.right+9,north:b.north-9,south:b.south+9},px,pz))||
      Object.values(wlSpots).some(({spawn})=>Math.hypot(px-spawn.x,pz-spawn.z)<14))continue;
    home(px,pz,row+i);
  }
  for(const [x,z] of [[194,2470],[355,2462],[414,2300],[523,2392],[650,2740],[807,2835],[1128,2580],[925,2436],[1197,2460],[230,3060],[470,3080]])if(!wlRoadAt(x,z,7))lamp(x,z);
  sign('DELFT',1198,2458);sign('SION',1197,2360);sign('WATERINGEN',1064,2242);sign('WESTLAND',58,2243);
  for(const r of wlRamps)for(let i=0;i<16;i++){
    const a=r.z-r.d/2+i*r.d/16,b=a+r.d/16,l=r.x-r.w/2,rr=r.x+r.w/2;
    mesh.quad([l,r.height(a)+.008,a],[l,r.height(b)+.008,b],[rr,r.height(b)+.008,b],[rr,r.height(a)+.008,a],'8facbf');
    for(const x of [l,rr])mesh.quad([x,0,a],[x,0,b],[x,r.height(b),b],[x,r.height(a),a],'7185a6',0,true);
    if(i===0)mesh.quad([l,0,a],[rr,0,a],[rr,r.h,a],[l,r.h,a],'7185a6',0,true);
  }
  // Road strips follow rolling dune terrain and crossing decks.
  const drawnRoadSegments=new Set(),markedDirections=new Set();
  const directionKey=(a,b)=>a.join(',')+'|'+b.join(',');
  for(const path of [wlLoopAnchors,wlTourAnchors,wlSlalomAnchors])for(let i=1;i<path.length;i++)
    markedDirections.add(directionKey(path[i-1],path[i]));
  const road=(path,width,marked)=>{
    const parts=path.map(([x,z],i)=>{const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);return {x,z,sx:-(d-b)/len,sz:(c-a)/len};});
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length,curved=Math.min(a.x,b.x)<185;
      const direction=directionKey(path[i-1],path[i]),reverse=directionKey(path[i],path[i-1]);
      if(drawnRoadSegments.has(direction)||drawnRoadSegments.has(reverse))continue;
      drawnRoadSegments.add(direction);
      const pos=(t,side,offset)=>{const x=lerp(a.x+a.sx*side,b.x+b.sx*side,t),z=lerp(a.z+a.sz*side,b.z+b.sz*side,t),y=wlRoadHeight(x,z);return [x,(y>-8?y:0)+offset,z];};
      for(let j=0,count=Math.ceil(length/(curved?3:5));j<count;j++){
        const t=j/count,u=(j+1)/count,band=(l,r,h,c)=>mesh.quad(pos(t,l,h),pos(u,l,h),pos(u,r,h),pos(t,r,h),c);
        band(-width,-width+.7,.075,'c5b18c');band(width-.7,width,.075,'c5b18c');
        for(let lane=0,lanes=curved?6:1;lane<lanes;lane++)band(lerp(-width+.7,width-.7,lane/lanes),lerp(-width+.7,width-.7,(lane+1)/lanes),.091,'858985');
        if(marked)for(const side of [-1,1])band(side*3.1-.12,side*3.1+.12,.118,paint);
      }
      if(marked&&!markedDirections.has(reverse))for(let distance=3;distance<length-2;distance+=8.2){
        const x=a.x+nx*distance,z=a.z+nz*distance;
        const p=(u,v)=>{const xx=x+nx*u-nz*v,zz=z+nz*u+nx*v;return [xx,Math.max(0,wlRoadHeight(xx,zz))+.124,zz];};
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  for(const [i,path] of wlRoadPaths.entries())road(path,i<=2?6.9:4.7,i<=2);
}
