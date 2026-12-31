'use strict';

const $=id=>document.getElementById(id);
const gameVersion=document.documentElement.dataset.version;
$('menu-version').textContent=gameVersion;
$('riding-version').textContent=' / '+gameVersion;
document.title='SKATERR '+gameVersion+' • Scheveningen';
const canvas=$('view'), keys=new Set(), pressed=new Map();
const frameStep=1/120;
const routeMap=$('route-map');
const mapContext=routeMap.getContext('2d');
const duelMap=$('duel-map').getContext('2d');
const mapBackground=document.createElement('canvas');
mapBackground.width=mapBackground.height=216;
const mapPoint=(x,z)=>[28+(x+108)*.58,8+(z-duneEnd)*.43];
const arenaMap=document.createElement('canvas');
arenaMap.width=arenaMap.height=216;
const arenaMapPoint=(x,z)=>[108+x*1.12,108+z*1.12];
const yantaiMap=document.createElement('canvas');
yantaiMap.width=yantaiMap.height=216;
const yantaiMapPoint=(x,z)=>[108+x*.61,102+z*.61];
const tramMap=document.createElement('canvas');
tramMap.width=tramMap.height=216;
const tramMapScale=192/Math.max(tramBounds.right-tramBounds.left,tramBounds.south-tramBounds.north);
const tramMapPoint=(x,z)=>[108+(x-(tramBounds.left+tramBounds.right)/2)*tramMapScale,
  108+(z-(tramBounds.north+tramBounds.south)/2)*tramMapScale];
{
  const map=tramMap.getContext('2d');
  map.fillStyle='#41445a';
  map.fillRect(0,0,216,216);
  map.beginPath();
  for(const [i,p] of tramTrack.entries()) map[i?'lineTo':'moveTo'](...tramMapPoint(p.x,p.z));
  map.strokeStyle='#e2b279';
  map.lineWidth=3;
  map.stroke();
  map.fillStyle='#fff0c8';
  for(const stop of tramStops){
    const [x,z]=tramMapPoint(stop.x,stop.z);
    map.fillRect(x-2,z-2,4,4);
  }
  map.font='8px system-ui';
  for(const [gate,label] of [[transitGates.tramNorth,'ZWARTE PAD'],[transitGates.tramSouth,'CENTRAAL']]){
    const [x,z]=tramMapPoint(gate.x,gate.z);
    map.fillStyle='#f0c77e';map.fillRect(x-3,z-3,6,6);map.fillText(label,x-18,z<108?z+12:z-7);
  }
}
if(mapContext){
  const map=mapBackground.getContext('2d');
  const area=(left,top,right,bottom,color)=>{
    const [x,y]=mapPoint(left,top), [endX,endY]=mapPoint(right,bottom);
    map.fillStyle=color;
    map.fillRect(x,y,endX-x,endY-y);
  };
  const shape=(points,color)=>{
    map.fillStyle=color;
    map.beginPath();
    map.moveTo(...mapPoint(...points[0]));
    for(const point of points.slice(1)) map.lineTo(...mapPoint(...point));
    map.closePath();
    map.fill();
  };
  map.fillStyle='#2d4863';
  map.fillRect(0,0,216,216);
  shape([[promenadeEdge,duneEnd],...shorePoints.map(([z,x])=>[x,z]),[promenadeEdge,shoreEnd]],'#b98c82');
  shape([[promenadeEdge,duneEnd],[dunePathCenter(duneEnd)+11,duneEnd],[15,-204],[15,-173],[promenadeEdge,-173]],'#60866e');
  area(9,-251,32,-228,'#c7ae94');
  const [tramX,tramZ]=mapPoint(transitGates.coastNorth.x,transitGates.coastNorth.z);
  map.fillStyle='#f0c77e';map.fillRect(tramX-3,Math.max(1,tramZ-3),6,6);
  area(-19,-173,42,82,'#60866e');
  area(-108,-105,-19,-93,'#9cc395');
  area(-19,78,23,107,'#60866e');
  shape([[quayEnd,quayCenter(quayEnd)-4],[-41,quayCenter(-41)-4],[-17,91],[-17,99],
    [-41,quayCenter(-41)+4],[quayEnd,quayCenter(quayEnd)+4]],'#9cc395');
  area(42,-155,74,84,'#bb9b64');
  shape([[20,78],[58,78],[58,harborYardEnd(58)],[43,harborYardEnd(43)],[20,harborYardEnd(20)]],'#60866e');
  area(74,-35,140,67,'#b57869');
  area(132,29,171,77,'#b57869');
  shape([...parkLake.map(([z,x,w])=>[x-w,z]),...parkLake.slice().reverse().map(([z,x,w])=>[x+w,z])],'#52758a');
  area(parkBridgeEnds[0],parkBridgeZ-2.7,parkBridgeEnds[1],parkBridgeZ+2.7,'#e6b69b');
  area(126,48.5,157,53.5,'#dcac91');
  for(const z of [-128,-47,27,64]) area(26,z-2.2,72,z+2.2,'#d7bf96');
  for(const z of beachRampCenters) area(-29,z-2.2,promenadeEdge,z+2.2,'#ffd49f');
  area(56,-137,62,75,'#d7bf96');
  for(const [x,z] of [[35,-79],[-105,-99],[-6,57],[36,-145],[69,-38],[31,-33],[-61,104],[20,-228],[156,54]]){
    const [px,py]=mapPoint(x,z);
    map.fillStyle='#ffdaa2';
    map.beginPath();
    map.arc(px,py,3.8,0,tau);
    map.fill();
  }
  area(hartBowl.x-5,hartBowl.z-6,hartBowl.x+5,hartBowl.z+6,'#76b5aa');
  shape([[17,megaLinkCenter(17)-4],[60,megaLinkCenter(60)-4],[60,megaLinkCenter(60)+4],
    [17,megaLinkCenter(17)+4]],'#a897bd');
  area(58,-160,67,-152,'#a897bd');
  area(megaBounds.left,megaBounds.north,megaBounds.right,megaBounds.south,'#9680aa');
  area(megaFlow.left,megaFlow.north,megaFlow.right,megaFlow.south,'#b1b8c5');
  area(megaBanks.left,megaBanks.north,megaBanks.right,megaBanks.south,'#77afa9');
  area(78,-220,87,-173,'#e1a2ac');
  area(megaBowl.x-7,megaBowl.z-10,megaBowl.x+7,megaBowl.z+10,'#c7a6ce');
  shape([[promenadeEdge,southBounds.north],...southCoast.map(([z,x])=>[x,z]),[promenadeEdge,southBounds.south]],'#bc9387');
  area(southBounds.left,southBounds.north,southBounds.right,southBounds.south,'#648c98');
  area(49.15,111,55.85,153,'#9cc5bc');
  area(roofDistrict.left,roofDistrict.north,roofDistrict.right,roofDistrict.south,'#997783');
  area(99,62,108,78,'#b99a98');
  area(roofDeck.rise,roofDeck.north,roofDeck.lip,roofDeck.south,'#f1bea6');
  area(roofDeck.landing,roofDeck.north,roofDeck.exit,roofDeck.south,'#f1bea6');
  map.strokeStyle='#c2dfd8';
  map.lineWidth=2.3;
  const [pumpX,pumpZ]=mapPoint(pumpTrack.x,pumpTrack.z);
  map.beginPath();
  map.ellipse(pumpX,pumpZ,pumpTrack.rx*.58,pumpTrack.rz*.43,0,0,tau);
  map.stroke();
}
if(mapContext){
  const map=arenaMap.getContext('2d');
  map.fillStyle='#44556a';
  map.fillRect(0,0,216,216);
  map.beginPath();
  for(let i=0;i<96;i++){
    const [x,y]=arenaMapPoint(...arenaCircuit.point(i*tau/96));
    if(i===0) map.moveTo(x,y); else map.lineTo(x,y);
  }
  map.closePath();
  map.fillStyle='#506d6e';
  map.fill();
  map.strokeStyle='#e7c696';
  map.lineWidth=7;
  map.stroke();
  map.strokeStyle='#74a6a8';
  map.lineWidth=4;
  map.stroke();
  const [x,y]=arenaMapPoint(...arenaStart);
  map.fillStyle='#fff4c2';
  map.fillRect(x-2,y-5,4,10);
}
if(mapContext){
  const map=yantaiMap.getContext('2d');
  map.fillStyle='#648377';
  map.fillRect(0,0,216,216);
  map.beginPath();
  map.moveTo(0,0);
  map.lineTo(216,0);
  for(let x=176;x>=-176;x-=8) map.lineTo(...yantaiMapPoint(x,yantaiShore(x)));
  map.closePath();
  map.fillStyle='#4b788c';
  map.fill();
  for(const [key,route] of Object.entries(yantaiCourses)){
    map.beginPath();
    for(let i=0;i<route.samples.length;i++){
      const xy=yantaiMapPoint(...route.samples[i]);
      if(i===0) map.moveTo(...xy); else map.lineTo(...xy);
    }
    map.strokeStyle=key==='snake'?'#ffd09c':key==='race'?'#db9290':'#afcaae';
    map.lineWidth=key==='snake'?2.8:2.1;
    map.stroke();
  }
  const [x,y]=yantaiMapPoint(yantaiBowl.x,yantaiBowl.z);
  map.fillStyle='#9faaba';
  map.beginPath();
  map.ellipse(x,y,yantaiBowl.rx*.61,yantaiBowl.rz*.61,0,0,tau);
  map.fill();
  const deck=yantaiPavilion;
  const [deckX,deckZ]=yantaiMapPoint(deck.left,deck.north);
  map.fillStyle='#edbd92';
  map.fillRect(deckX,deckZ,(deck.right-deck.left)*.61,(deck.south-deck.north)*.61);
}
let previousButtons=[], previousAlternateButtons=[], padIndex=null, alternatePad=null;
const duindorpMap=document.createElement('canvas');
duindorpMap.width=duindorpMap.height=216;
const duindorpMapScale=192/Math.max(duindorpBounds.right-duindorpBounds.left,duindorpBounds.south-duindorpBounds.north);
const duindorpMapPoint=(x,z)=>[108+(x-(duindorpBounds.left+duindorpBounds.right)/2)*duindorpMapScale,
  108+(z-(duindorpBounds.north+duindorpBounds.south)/2)*duindorpMapScale];
const harborToCarlton=[...duindorpLinkPath.slice().reverse(),[52.5,151.5],...timedCourses.coastDuel.gates.map(({x,z})=>[x,z])];
if(mapContext){
  const map=duindorpMap.getContext('2d');
  const area=(left,north,right,south,color)=>{
    const [x,y]=duindorpMapPoint(left,north), [endX,endY]=duindorpMapPoint(right,south);
    map.fillStyle=color;
    map.fillRect(x,y,endX-x,endY-y);
  };
  const shape=(points,color)=>{
    map.beginPath();
    map.moveTo(...duindorpMapPoint(...points[0]));
    for(let i=1;i<points.length;i++) map.lineTo(...duindorpMapPoint(...points[i]));
    map.closePath();
    map.fillStyle=color;
    map.fill();
  };
  const road=(points,color,width)=>{
    map.beginPath();
    map.moveTo(...duindorpMapPoint(...points[0]));
    for(let i=1;i<points.length;i++) map.lineTo(...duindorpMapPoint(...points[i]));
    map.strokeStyle=color;
    map.lineWidth=width*duindorpMapScale;
    map.stroke();
  };
  const water='#385d77', park='#537765', street='#d0b181', quay='#d9b795';
  map.fillStyle=water;
  map.fillRect(0,0,216,216);
  const {right,north,south}=duindorpBounds;
  const shore=[], canal=[];
  for(let z=north;z<south;z+=5){
    shore.push([duindorpShoreX(z),z]);
    canal.push([duindorpCanalX(z),z]);
  }
  shore.push([duindorpShoreX(south),south]);
  canal.push([duindorpCanalX(south),south]);
  shape([...shore,[right,south],[right,north]],park);
  shape([...shore,...shore.slice().reverse().map(([x,z])=>[x+18,z])],'#ba9e7a');
  shape([[39,north],...canal.filter(([,z])=>z<duindorpQuayZ),[duindorpCanalX(duindorpQuayZ),duindorpQuayZ],
    [39,duindorpQuayZ]],water);
  area(39,duindorpQuayZ,169,-70,'#8a7777');
  area(45,-63,141,145,'#7f727f');
  for(const [x0,x1] of [[58,91],[99,128]]){
    for(let i=1;i<duindorpStreetZs.length;i++){
      area(x0,duindorpStreetZs[i-1]+5,x1,duindorpStreetZs[i]-5,'#625666');
    }
  }
  map.lineCap='round';
  map.lineJoin='round';
  road(canal,'#719180',duindorpCanalWidth+5);
  road(canal,water,duindorpCanalWidth);
  for(const x of duindorpStreetXs) road([[x,-76],[x,145]],street,6);
  for(const z of duindorpStreetZs) road([[46,z],[150,z]],street,6);
  road([[46,-77],[159,-77]],quay,8);
  road([[128,-77],[151,-69],[151,116],[128,145],[111,157]],'#c39783',5);
  road([[34,157],[151,157]],street,7);
  road([[54,-50],[28,-53],[28,145],[35,157]],'#aac5a0',5);
  road([[28,48],[54,48]],'#aac5a0',4);
  road([[151,-20],[202,-20]],quay,7);
  for(const {spawn} of Object.values(duindorpSpots)){
    const [x,y]=duindorpMapPoint(spawn.x,spawn.z);
    map.fillStyle='#ffdda1';
    map.strokeStyle='#403045';
    map.lineWidth=1.1;
    map.beginPath();
    map.arc(x,y,3.8,0,tau);
    map.fill();
    map.stroke();
  }
}

const canalMap=document.createElement('canvas');
canalMap.width=duindorpMap.width;
canalMap.height=duindorpMap.height;
const canalMapBounds={...duindorpBounds,right:canalLoopEast};
const canalMapScale=192/Math.max(canalMapBounds.right-canalMapBounds.left,canalMapBounds.south-canalMapBounds.north);
const canalMapLocalPoint=(x,z)=>[108+(x-(canalMapBounds.left+canalMapBounds.right)/2)*canalMapScale,
  108+(z-(canalMapBounds.north+canalMapBounds.south)/2)*canalMapScale];
const linkedCanalMapPoint=(x,z)=>canalMapLocalPoint(x-duindorpLinkOffset.x,z-duindorpLinkOffset.z);

if(mapContext){
  const map=canalMap.getContext('2d');
  const [oldX,oldY]=duindorpMapPoint(0,0), [newX,newY]=canalMapLocalPoint(0,0);
  const scale=canalMapScale/duindorpMapScale;
  map.fillStyle='#385d77';
  map.fillRect(0,0,canalMap.width,canalMap.height);
  map.drawImage(duindorpMap,newX-oldX*scale,newY-oldY*scale,duindorpMap.width*scale,duindorpMap.height*scale);

  const area=(left,north,right,south,color)=>{
    const [x,y]=canalMapLocalPoint(left,north), [endX,endY]=canalMapLocalPoint(right,south);
    map.fillStyle=color;
    map.fillRect(x,y,endX-x,endY-y);
  };
  const road=(points,color,width)=>{
    map.beginPath();
    map.moveTo(...canalMapLocalPoint(...points[0]));
    for(let i=1;i<points.length;i++) map.lineTo(...canalMapLocalPoint(...points[i]));
    map.strokeStyle=color;
    map.lineWidth=width*canalMapScale;
    map.stroke();
  };
  area(215,-42,canalLoopEast,122,'#627f6c');
  area(215,-36,257,113,'#907d7c');
  for(const z of [-34,-14,6]) area(227,z,234,z+15,'#66576d');
  area(233,25,240,41,'#66576d');
  area(250,-1,257,49,'#6f5f6e');
  area(250,84,257,112,'#6f5f6e');

  map.lineCap='round';
  map.lineJoin='round';
  const eastRoad=canalLoopPath.filter(([x])=>x>=194);
  road(eastRoad,'#d0b181',7);
  road([[151,-20],[208,-20]],'#d9b795',8);
  road([[164,94],[214,94]],'#d9b795',8.4);

  const {left,right,north,south}=canalLoopPlaza;
  area(left,north,right,south,'#af9895');
  road([[222,74],[228,74]],'#d0b181',5);
  road([[224,57],[228,57]],'#d0b181',5);
  road([[232.1,62],[232.1,75]],'#9cd9ce',1.9);
  road([[244,61],[244,75]],'#e3c698',1.9);
  const [plazaX,plazaY]=canalMapLocalPoint((left+right)/2,(north+south)/2);
  map.beginPath();
  map.moveTo(plazaX,plazaY-3.3);
  map.lineTo(plazaX+3.3,plazaY);
  map.lineTo(plazaX,plazaY+3.3);
  map.lineTo(plazaX-3.3,plazaY);
  map.closePath();
  map.fillStyle='#ffdda1';
  map.strokeStyle='#403045';
  map.lineWidth=1;
  map.fill();
  map.stroke();
}

function drawCanalFreeRoute(map){
  map.save();
  map.beginPath();
  map.moveTo(...canalMapLocalPoint(...canalLoopPath[0]));
  for(let i=1;i<canalLoopPath.length;i++) map.lineTo(...canalMapLocalPoint(...canalLoopPath[i]));
  map.closePath();
  map.lineCap='round';
  map.lineJoin='round';
  map.strokeStyle='#403045';
  map.lineWidth=3.6;
  map.stroke();
  map.setLineDash([4.3,2.4]);
  map.strokeStyle='#f8c58e';
  map.lineWidth=2;
  map.stroke();
  map.restore();
}

const statenMap=document.createElement('canvas');
statenMap.width=Math.max(canalMap.width,Math.ceil(canalMapLocalPoint(statenBounds.right,0)[0]+14));
statenMap.height=canalMap.height;
const statenGuideColor='#b3d8ff';

if(mapContext){
  const map=statenMap.getContext('2d');
  const area=(left,north,right,south,color)=>{
    const [x,y]=canalMapLocalPoint(left,north),[endX,endY]=canalMapLocalPoint(right,south);
    map.fillStyle=color;
    map.fillRect(x,y,endX-x,endY-y);
  };
  const road=(points,color,width)=>{
    map.beginPath();
    map.moveTo(...canalMapLocalPoint(...points[0]));
    for(let i=1;i<points.length;i++) map.lineTo(...canalMapLocalPoint(...points[i]));
    map.strokeStyle=color;
    map.lineWidth=width*canalMapScale;
    map.stroke();
  };
  map.fillStyle='#385d77';
  map.fillRect(0,0,statenMap.width,statenMap.height);
  map.drawImage(canalMap,0,0);
  area(canalLoopEast,statenBounds.north,statenBounds.right,statenBounds.south,'#638674');
  const neighborhood=statenRoute.filter(([x])=>x>=canalLoopEast&&x<statenPlaza.left);
  map.lineCap='butt';
  map.lineJoin='round';
  road(neighborhood,'#857786',49);
  map.lineCap='round';
  road(statenRoute.filter(([x])=>x>=canalLoopEast-16),'#d0b181',10);
  for(const [x,z] of neighborhood.slice(1,-1).filter(([x])=>x<350||x>363)){
    area(x-9,z-22,x+9,z-9,'#62586e');
    area(x-9,z+8,x+9,z+23,'#6b5c72');
  }

  const {left,right,north,south}=statenPlaza;
  area(left,north,right,south,'#a394a8');
  road([[left,116],[right-8,116]],'#dbc4a6',7);
  const {kunst,museon,dome}=statenLandmarks;
  area(kunst.x-16,kunst.z-9,kunst.x+16,kunst.z+9,'#da9a7e');
  area(museon.x-15,museon.z-7,museon.x+15,museon.z+7,'#c4c0aa');

  const circle=(point,radius,color)=>{
    map.beginPath();
    map.arc(...canalMapLocalPoint(point.x,point.z),radius,0,tau);
    map.fillStyle=color;
    map.strokeStyle='#403045';
    map.lineWidth=1.1;
    map.fill();
    map.stroke();
  };
  circle(dome,5.1,'#ddc6a9');
  circle(kunst,2.1,'#f9d1ab');
  circle(museon,2.1,'#f9d1ab');
  circle(statenSpots.museum.spawn,3.8,statenGuideColor);
  circle(statenSpots.fred.spawn,2.5,statenGuideColor);
}

function linkedStatenMapView(x,z){
  // Keep the canal scale and move the window once the rider approaches the east bank.
  const [mapX]=linkedCanalMapPoint(x,z);
  const pan=Math.round(clamp(mapX-154,0,statenMap.width-canalMap.width));
  return {pan,project:(worldX,worldZ)=>{
    const [pointX,pointY]=linkedCanalMapPoint(worldX,worldZ);
    return [pointX-pan,pointY];
  }};
}

function drawLinkedStatenMap(map,view){
  map.drawImage(statenMap,view.pan,0,canalMap.width,canalMap.height,0,0,canalMap.width,canalMap.height);
}

function drawLinkedStatenFreeRoutes(map,view){
  map.save();
  map.translate(-view.pan,0);
  drawCanalFreeRoute(map);
  map.beginPath();
  map.moveTo(...canalMapLocalPoint(...statenRoute[0]));
  for(let i=1;i<statenRoute.length;i++) map.lineTo(...canalMapLocalPoint(...statenRoute[i]));
  map.lineCap='round';
  map.lineJoin='round';
  map.strokeStyle='#403045';
  map.lineWidth=4.2;
  map.stroke();
  map.strokeStyle=statenGuideColor;
  map.lineWidth=2.4;
  map.stroke();
  map.restore();
}

const forumMap=document.createElement('canvas');
forumMap.width=Math.max(statenMap.width,Math.ceil(canalMapLocalPoint(forumBounds.right,0)[0]+14));
forumMap.height=statenMap.height;
const forumGuideColor='#dbb7fc';

if(mapContext){
  const map=forumMap.getContext('2d');
  const area=(left,north,right,south,color)=>{
    const [x,y]=canalMapLocalPoint(left,north),[endX,endY]=canalMapLocalPoint(right,south);
    map.fillStyle=color;
    map.fillRect(x,y,endX-x,endY-y);
  };
  const road=(points,color,width)=>{
    map.beginPath();
    map.moveTo(...canalMapLocalPoint(...points[0]));
    for(let i=1;i<points.length;i++) map.lineTo(...canalMapLocalPoint(...points[i]));
    map.strokeStyle=color;
    map.lineWidth=width*canalMapScale;
    map.stroke();
  };
  map.fillStyle='#385d77';
  map.fillRect(0,0,forumMap.width,forumMap.height);
  map.drawImage(statenMap,0,0);

  area(forumBounds.left,forumBounds.north,forumBounds.right,statenBounds.north,'#648675');
  area(statenBounds.right,statenBounds.north,forumBounds.right,forumBounds.south,'#648675');
  area(278,1,465,46,'#887986');
  for(const x of [295,327,409,443]){
    area(x-11,4,x+11,15,'#665b6c');
    if(x>=409) area(x-11,36,x+11,47,'#6b6071');
  }
  area(279,31,348,49,'#74967e');
  area(forumPlaza.left,forumPlaza.north,forumPlaza.right,forumPlaza.south,'#aa94b1');
  area(490,-2,540,14,'#bba8c1');
  area(540,0,552,12,'#bba8c1');

  map.lineCap='round';
  map.lineJoin='round';
  road(forumRoute.slice(4,-4),'#d0b181',8.5);
  road([[359,24],[359,87],[363,98]],'#d0b181',8.5);
  road([[556,60],[556,112],[548,120]],'#dfbcab',8);

  const [venueX,venueY]=canalMapLocalPoint(forumLandmark.x,forumLandmark.z);
  map.fillStyle='#ebd0fc';
  map.strokeStyle='#403045';
  map.lineWidth=1;
  map.fillRect(venueX-2.8,venueY-2.8,5.6,5.6);
  map.strokeRect(venueX-2.8,venueY-2.8,5.6,5.6);
  const {x:spawnX,z:spawnZ}=forumSpots.forum.spawn;
  map.beginPath();
  map.arc(...canalMapLocalPoint(spawnX,spawnZ),3.7,0,tau);
  map.fillStyle=forumGuideColor;
  map.fill();
  map.stroke();
}

function linkedForumMapView(x,z){
  const [mapX]=linkedCanalMapPoint(x,z);
  const pan=Math.round(clamp(mapX-154,0,forumMap.width-canalMap.width));
  return {pan,project:(worldX,worldZ)=>{
    const [pointX,pointY]=linkedCanalMapPoint(worldX,worldZ);
    return [pointX-pan,pointY];
  }};
}

function drawLinkedForumMap(map,view){
  map.drawImage(forumMap,view.pan,0,canalMap.width,canalMap.height,0,0,canalMap.width,canalMap.height);
}

function drawLinkedForumFreeRoutes(map,view){
  drawLinkedStatenFreeRoutes(map,view);
  map.save();
  map.translate(-view.pan,0);
  map.beginPath();
  map.moveTo(...canalMapLocalPoint(...forumRoute[0]));
  for(let i=1;i<forumRoute.length;i++) map.lineTo(...canalMapLocalPoint(...forumRoute[i]));
  map.closePath();
  map.lineCap='round';
  map.lineJoin='round';
  // Dashed purple leaves the blue De Fred line visible on the shared street.
  map.setLineDash([6,3.8]);
  map.strokeStyle='#403045';
  map.lineWidth=4.2;
  map.stroke();
  map.strokeStyle=forumGuideColor;
  map.lineWidth=2.4;
  map.stroke();
  map.restore();
}

const haagseMap=document.createElement('canvas');
haagseMap.width=haagseMap.height=216;
const haagseMapScale=192/740;
const haagseMapPoint=(x,z)=>[12+(x+42)*haagseMapScale,108+(z-235)*haagseMapScale];
if(mapContext){
  const map=haagseMap.getContext('2d');
  map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const [x0,z0]=haagseMapPoint(duindorpLinkOffset.x,duindorpLinkOffset.z);
  const [localX,localZ]=canalMapLocalPoint(0,0), ratio=haagseMapScale/canalMapScale;
  map.drawImage(forumMap,x0-localX*ratio,z0-localZ*ratio,forumMap.width*ratio,forumMap.height*ratio);
  const [coastX,coastZ]=mapPoint(0,0),[newX,newZ]=haagseMapPoint(0,0);
  map.drawImage(mapBackground,newX-coastX*haagseMapScale/.58,newZ-coastZ*haagseMapScale/.43,
    216*haagseMapScale/.58,216*haagseMapScale/.43);
  for(const [left,right,north,south] of [[171,455,30,223],[282.5,455,223,321]]){
    const [x,y]=haagseMapPoint(left,north),[xx,yy]=haagseMapPoint(right,south);
    map.fillStyle='#77946f';map.fillRect(x,y,xx-x,yy-y);
  }
  for(const {left,right,north,south} of cityBounds){
    const [x,y]=haagseMapPoint(left,north),[xx,yy]=haagseMapPoint(right,south);
    map.fillStyle='#a5a18e';map.fillRect(x,y,xx-x,yy-y);
  }
  map.beginPath();map.moveTo(...haagseMapPoint(...haagseLink[0]));
  for(const p of haagseLink.slice(1)) map.lineTo(...haagseMapPoint(...p));
  map.lineCap='round';map.lineJoin='round';map.strokeStyle='#7e9c7d';map.lineWidth=11;map.stroke();
  map.beginPath();map.moveTo(...haagseMapPoint(...haagsePath[0]));
  for(const p of haagsePath.slice(1)) map.lineTo(...haagseMapPoint(...p));
  map.strokeStyle='#efb1ca';map.lineWidth=2;map.stroke();
  map.beginPath();map.moveTo(...haagseMapPoint(...cityStreets[0]));
  for(const point of cityStreets.slice(1)) map.lineTo(...haagseMapPoint(...point));
  map.strokeStyle='#f4cb82';map.lineWidth=2;map.stroke();
  map.beginPath();map.moveTo(...haagseMapPoint(...centerPath[0]));
  for(const p of centerPath.slice(1)) map.lineTo(...haagseMapPoint(...p));
  map.strokeStyle='#83d8e6';map.lineWidth=2;map.stroke();
  for(const [x,z,name] of [[74.5,251,'HAVEN'],[485,447,'MUSEUM'],[538,333,'FORUM'],[160,52,'MADURODAM'],
    [555,263,'PALEIS'],[551,184,'1813'],[532,90,'ARCHIPEL']]){
    const [px,py]=haagseMapPoint(x,z);
    map.fillStyle='#fff0c8';map.beginPath();map.arc(px,py,2.4,0,tau);map.fill();
    map.font='8px system-ui';map.fillText(name,px+4,py-4);
  }
}
const centerMap=document.createElement('canvas');
centerMap.width=centerMap.height=216;
const centerMapScale=196/510;
const centerMapPoint=(x,z)=>[10+(x-550)*centerMapScale,108+(z-200)*centerMapScale];
if(mapContext){
  const map=centerMap.getContext('2d');
  map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(left,right,north,south,color)=>{
    const [x,y]=centerMapPoint(left,north),[xx,yy]=centerMapPoint(right,south);
    map.fillStyle=color;map.fillRect(x,y,xx-x,yy-y);
  };
  for(const {left,right,north,south} of cityBounds) fill(left,right,north,south,'#a5a18e');
  fill(490,581,341,379,'#b9b0ad');
  map.beginPath();map.moveTo(...centerMapPoint(...cityStreets[0]));
  for(const p of cityStreets.slice(1)) map.lineTo(...centerMapPoint(...p));
  map.lineCap='round';map.lineJoin='round';map.strokeStyle='#f4cb82';map.lineWidth=2;map.stroke();
  fill(centerBounds.left,centerBounds.right,centerBounds.north,centerBounds.south,'#aaa895');
  fill(stationBounds.left,stationBounds.right,stationBounds.north,stationBounds.south,'#aaa895');
  fill(hofvijver.left,hofvijver.right,hofvijver.north,hofvijver.south,'#457d99');
  fill(748,834,310,363,'#c5b7ad');fill(727,824,204,241,'#b9b0a7');fill(834,925,82,184,'#819c72');
  map.beginPath();map.moveTo(...centerMapPoint(...centerPath[0]));
  for(const p of centerPath.slice(1)) map.lineTo(...centerMapPoint(...p));
  map.lineCap='round';map.lineJoin='round';map.strokeStyle='#687986';map.lineWidth=5;map.stroke();
  map.strokeStyle='#83d8e6';map.lineWidth=2;map.stroke();
  map.beginPath();map.moveTo(...centerMapPoint(...stationRoute[0]));
  for(const point of stationRoute.slice(1)) map.lineTo(...centerMapPoint(...point));
  map.strokeStyle='#f0c77e';map.lineWidth=2;map.stroke();
  for(const [x,z,name] of [[560,352,'FORUM'],[570,276,'PALEIS'],[584,193,'1813'],[602,140,'ARCHIPEL'],[783,335,'BINNENHOF'],[775,283,'HOFVIJVER'],[758,212,'VOORHOUT'],[865,135,'MALIEVELD'],[978,200,'CENTRAAL']]){
    const [px,py]=centerMapPoint(x,z);map.fillStyle='#fff0c8';map.beginPath();map.arc(px,py,2.1,0,tau);map.fill();
    map.font='8px system-ui';map.fillText(name,px+3,py-4);
  }
}
const southMap=document.createElement('canvas');
southMap.width=southMap.height=216;
const southMapScaleX=.53,southMapScaleZ=.29;
const southMapPoint=(x,z)=>[10+(x+30)*southMapScaleX,8+(z-390)*southMapScaleZ];
if(mapContext){
  const map=southMap.getContext('2d');
  map.fillStyle='#457d99';map.fillRect(0,0,216,216);
  const fill=(left,right,north,south,color)=>{
    const [x,y]=southMapPoint(left,north),[xx,yy]=southMapPoint(right,south);
    map.fillStyle=color;map.fillRect(x,y,xx-x,yy-y);
  };
  fill(25,239,390,510,'#a5a18e');fill(25,55,390,510,'#aab477');
  map.beginPath();map.moveTo(...southMapPoint(duindorpCanalX(62)+duindorpLinkOffset.x,390));
  for(let z=395;z<=510;z+=5) map.lineTo(...southMapPoint(duindorpCanalX(z-duindorpLinkOffset.z)+duindorpLinkOffset.x,z));
  map.strokeStyle='#457d99';map.lineWidth=7;map.stroke();
  map.beginPath();map.moveTo(...southMapPoint(coastSouthShore(510),510));
  for(let z=515;z<=1075;z+=5) map.lineTo(...southMapPoint(coastSouthShore(z),z));
  map.lineTo(...southMapPoint(265,1075));map.lineTo(...southMapPoint(265,510));map.closePath();
  map.fillStyle='#98a67a';map.fill();fill(145,265,510,905,'#a9b08f');fill(160,238,551,704,'#bdb4a0');
  fill(44,175,942,1035,'#c5b6ab');
  for(const b of westsideBounds) fill(b.left,b.right,b.north,b.south,'#b7b0a1');
  map.beginPath();map.moveTo(...southMapPoint(...coastSouthPath[0]));
  for(const p of coastSouthPath.slice(1)) map.lineTo(...southMapPoint(...p));
  map.lineCap='round';map.lineJoin='round';map.strokeStyle='#727e7a';map.lineWidth=5;map.stroke();
  map.strokeStyle='#c7e394';map.lineWidth=2;map.stroke();
  for(const path of [[[57,817],[80,810],[110,808],[141,815],[185,815],[225,815],[265,815],[300,835]],[[159,1000],[159,1040],[155,1080],[135,1120]]]){
    map.beginPath();map.moveTo(...southMapPoint(...path[0]));
    for(const p of path.slice(1)) map.lineTo(...southMapPoint(...p));
    map.strokeStyle='#cba7ee';map.lineWidth=1.6;map.stroke();
  }
  map.fillStyle='#f0d8f6';map.font='8px system-ui';map.fillText('LEYENBURG →',...southMapPoint(186,798));
  for(const [x,z,name] of [[85,450,'DUINDORP'],[119.5,485,'NIEBOERWEG'],[185,612,'VOGELWIJK'],[58,749,'WESTDUINPARK'],[112,1002,'KIJKDUIN']]){
    const [px,py]=southMapPoint(x,z);map.fillStyle='#fff0c8';map.beginPath();map.arc(px,py,2.1,0,tau);map.fill();
    map.font='8px system-ui';map.fillText(name,px+3,py-4);
  }
}
const hoodMap=document.createElement('canvas');
hoodMap.width=hoodMap.height=216;
const hoodMapScale=.43;
const hoodMapPoint=(x,z)=>[10+(x-440)*hoodMapScale,108+(z-360)*hoodMapScale];
if(mapContext){
  const map=hoodMap.getContext('2d');
  map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(left,right,north,south,color)=>{
    const [x,y]=hoodMapPoint(left,north),[xx,yy]=hoodMapPoint(right,south);
    map.fillStyle=color;map.fillRect(x,y,xx-x,yy-y);
  };
  fill(282,598.5,321,382,'#a5a18e');fill(282,572.5,382,496,'#b9b0ad');fill(572.5,598.5,382,496,'#a5a18e');
  for(const {left,right,north,south} of cityBounds) fill(left,right,north,south,'#a5a18e');
  fill(centerBounds.left,centerBounds.right,centerBounds.north,centerBounds.south,'#aaa895');
  fill(hofvijver.left,hofvijver.right,hofvijver.north,hofvijver.south,'#457d99');
  fill(748,834,310,363,'#c5b7ad');
  for(const {left,right,north,south} of hoodBounds) fill(left,right,north,south,'#b6ad9e');
  fill(650,719,440,487,'#c2b3ad');fill(726,786,429,478,'#c5b7ad');fill(832,873,372,414,'#c1b5b1');
  for(const [x,z,rx,rz] of [[684,455,19,10.7],[751,455,10,7],[854,391,10.7,8]]){
    const [px,py]=hoodMapPoint(x,z);map.beginPath();map.ellipse(px,py,rx*hoodMapScale,rz*hoodMapScale,0,0,tau);
    map.fillStyle='#94a77e';map.fill();
  }
  map.beginPath();map.moveTo(...hoodMapPoint(...hoodPath[0]));
  for(const p of hoodPath.slice(1)) map.lineTo(...hoodMapPoint(...p));
  map.lineCap='round';map.lineJoin='round';map.strokeStyle='#7e777d';map.lineWidth=5;map.stroke();
  map.strokeStyle='#e8a08d';map.lineWidth=2;map.stroke();
  for(const [x,z,name] of [[465,447,'MUSEUM'],[614,421,'DUINOORD'],[666,484,'SWEELINCK'],[731,458,'ZEEHELDEN'],[787,414,'PIET HEIN'],[826,390,'PAULOWNA'],[773,310,'BINNENHOF'],[570,276,'PALEIS'],[552,352,'FORUM']]){
    const [px,py]=hoodMapPoint(x,z);map.fillStyle='#fff0c8';map.beginPath();map.arc(px,py,2.1,0,tau);map.fill();
    map.font='8px system-ui';map.fillText(name,px+3,py-4);
  }
}
const downtownMap=document.createElement('canvas');
downtownMap.width=downtownMap.height=216;
const downtownMapScale=.43;
const downtownMapPoint=(x,z)=>[10+(x-640)*downtownMapScale,108+(z-265)*downtownMapScale];
if(mapContext){
  const map=downtownMap.getContext('2d');
  map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(left,right,north,south,color)=>{
    const [x,y]=downtownMapPoint(left,north),[xx,yy]=downtownMapPoint(right,south);
    map.fillStyle=color;map.fillRect(x,y,xx-x,yy-y);
  };
  for(const {left,right,north,south} of cityBounds) fill(left,right,north,south,'#a5a18e');
  for(const {left,right,north,south} of hoodBounds) fill(left,right,north,south,'#b6ad9e');
  fill(centerBounds.left,centerBounds.right,centerBounds.north,centerBounds.south,'#aaa895');
  fill(stationBounds.left,stationBounds.right,stationBounds.north,stationBounds.south,'#aaa895');
  for(const {left,right,north,south} of downtownBounds) fill(left,right,north,south,'#b6ad9e');
  fill(hofvijver.left,hofvijver.right,hofvijver.north,hofvijver.south,'#457d99');
  fill(834,925,82,184,'#819c72');fill(654,708,216,259,'#8ca47e');fill(748,834,310,363,'#c5b7ad');
  fill(698,747,357,390,'#c5b9b2');fill(916,1015,365,442,'#c5b9b2');
  map.beginPath();map.moveTo(...downtownMapPoint(...downtownPath[0]));
  for(const p of downtownPath.slice(1)) map.lineTo(...downtownMapPoint(...p));
  map.lineCap='round';map.lineJoin='round';map.strokeStyle='#757985';map.lineWidth=5;map.stroke();
  map.strokeStyle='#c7a6eb';map.lineWidth=2;map.stroke();
  for(const path of [hsAnchors.slice(0,6),hsAnchors.slice(35,43)]){
    map.beginPath();map.moveTo(...downtownMapPoint(...path[0]));
    for(const p of path.slice(1)) map.lineTo(...downtownMapPoint(...p));
    map.strokeStyle='#f58f87';map.lineWidth=1.8;map.stroke();
  }
  for(const [x,z,name] of [[671,246,'NOORDEINDE'],[649,302,'HOF'],[724,338,'KERK'],[701,384,'MARKT'],[788,389,'MARKTSTR'],[963,410,'SPUI'],[987,200,'CENTRAAL'],[854,135,'MALIEVELD'],[785,310,'BINNENHOF']]){
    const [px,py]=downtownMapPoint(x,z);map.fillStyle='#fff0c8';map.beginPath();map.arc(px,py,2.1,0,tau);map.fill();
    map.font='8px system-ui';map.fillText(name,px+3,py-4);
  }
}
const royalMap=document.createElement('canvas');
royalMap.width=royalMap.height=216;
const royalMapPoint=(x,z)=>[10+(x-900)*.231,31+(z+265)*.231];
if(mapContext){
  const map=royalMap.getContext('2d');
  map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(left,right,north,south,color)=>{
    const [x,y]=royalMapPoint(left,north),[xx,yy]=royalMapPoint(right,south);
    map.fillStyle=color;map.fillRect(x,y,xx-x,yy-y);
  };
  fill(centerBounds.left,centerBounds.right,centerBounds.north,centerBounds.south,'#aaa895');
  fill(stationBounds.left,stationBounds.right,stationBounds.north,stationBounds.south,'#b3b0a5');
  for(const p of downtownBounds) fill(p.left,p.right,p.north,p.south,'#b6ad9e');
  for(const b of royalBounds) fill(b.left,b.right,b.north,b.south,'#b8b2a1');
  fill(945,1735,-265,80,'#8ea677');
  fill(1002,1166,-258,-185,'#c0b9a2');
  fill(1587,1726,-208,-112,'#779a73');
  fill(1628,1676,-160,-130,'#e1d7be');
  fill(1140,1331,219,272,'#b5b8b5');
  for(const p of royalPonds) fill(p.left,p.right,p.north,p.south,'#4e8e91');
  fill(royalBridge.left,royalBridge.right,royalBridge.north,royalBridge.south,'#d0b38b');
  map.beginPath();map.moveTo(...royalMapPoint(...royalPath[0]));
  for(const p of royalPath.slice(1)) map.lineTo(...royalMapPoint(...p));
  map.lineCap='round';map.lineJoin='round';map.strokeStyle='#697c7c';map.lineWidth=5;map.stroke();
  map.strokeStyle='#83efd0';map.lineWidth=2;map.stroke();
  map.beginPath();map.moveTo(...royalMapPoint(...royalAccess[0]));
  for(const p of royalAccess.slice(1)) map.lineTo(...royalMapPoint(...p));
  map.strokeStyle='#83efd0';map.lineWidth=1.5;map.stroke();
  for(const path of [northForestRoad,[[1185,-285],[1185,-202]]]){
    map.beginPath();map.moveTo(...royalMapPoint(...path[0]));
    for(const p of path.slice(1)) map.lineTo(...royalMapPoint(...p));
    map.strokeStyle='#ffb36b';map.lineWidth=1.8;map.stroke();
  }
  map.beginPath();map.moveTo(...royalMapPoint(...industrialCityLink.at(-1)));
  for(const p of industrialCityLink.slice().reverse().slice(1)) map.lineTo(...royalMapPoint(...p));
  map.strokeStyle='#ead67e';map.lineWidth=1.8;map.stroke();
  map.beginPath();map.moveTo(...royalMapPoint(1690,35));map.lineTo(...royalMapPoint(1735,35));map.lineTo(...royalMapPoint(1755,45));
  map.strokeStyle='#f2a66f';map.lineWidth=2;map.stroke();
  map.fillStyle='#ffe2c3';map.font='8px system-ui';map.textAlign='right';
  map.fillText('MARIAHOEVE →',...royalMapPoint(1725,24));
  for(const [x,z,name,align] of [[1100,-232,'BENOORDENHOUT','left'],[1660,-100,'HUIS TEN BOSCH','right'],
    [1375,-40,'HAAGSE BOS','left'],[1060,85,'KOEKAMP','left'],[1540,100,'BEZUIDENHOUT','right'],
    [1450,180,'THERESIASTR','right'],[1200,280,'BEATRIXKW','left'],[1057,190,'CENTRAAL','right']]){
    const [px,py]=royalMapPoint(x,z);
    map.fillStyle='#fff0c8';map.beginPath();map.arc(px,py,2.1,0,tau);map.fill();
    map.font='8px system-ui';map.textAlign=align;map.fillText(name,px+(align==='left'?3:-3),py-4);
  }
}
const northMap=document.createElement('canvas');
northMap.width=northMap.height=216;
const northMapPoint=(x,z)=>[10+x*.139,42+(z+650)*.139];
if(mapContext){
  const map=northMap.getContext('2d');
  map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(left,right,north,south,color)=>{
    const [x,y]=northMapPoint(left,north),[xx,yy]=northMapPoint(right,south);
    map.fillStyle=color;map.fillRect(x,y,xx-x,yy-y);
  };
  fill(-20,75,-241,80,'#b4b1a1');
  fill(32,275,-650,-241,'#cdb788');
  fill(275,945,-650,-241,'#98ab80');
  fill(945,1400,-650,-265,'#8da977');
  for(const b of royalBounds) fill(b.left,b.right,b.north,b.south,'#8ea677');
  fill(1002,1166,-258,-185,'#c0b9a2');
  for(const p of [...northPonds,...royalPonds]) fill(p.left,p.right,p.north,p.south,'#4e8e91');
  fill(northGardenBridge.left,northGardenBridge.right,northGardenBridge.north,northGardenBridge.south,'#d0b38b');
  fill(477,562,-468,-438,'#b7b1a1');
  fill(852,923,-349,-322,'#b7b1a1');
  map.beginPath();map.moveTo(...northMapPoint(...northPath[0]));
  for(const p of northPath.slice(1)) map.lineTo(...northMapPoint(...p));
  map.lineCap='round';map.lineJoin='round';map.strokeStyle='#687a76';map.lineWidth=5;map.stroke();
  map.strokeStyle='#ffb36b';map.lineWidth=2;map.stroke();
  map.beginPath();map.moveTo(...northMapPoint(...northAccess[0]));
  for(const p of northAccess.slice(1)) map.lineTo(...northMapPoint(...p));
  map.strokeStyle='#ffb36b';map.lineWidth=1.5;map.stroke();
  for(const [x,z,name,align,offset] of [[44,-252,'ZWARTE PAD','left',9],[125,-278,'OOSTDUINEN','left',-5],
    [520,-448,'MEIJENDEL','left',-6],[430,-570,'UITKIJKPUNT','left',-6],
    [850,-327,'CLINGENDAEL','right',-5],[1380,-40,'HAAGSE BOS','right',-5],[1185,-202,'BENOORDENHOUT','right',9]]){
    const [px,py]=northMapPoint(x,z);
    map.fillStyle='#fff0c8';map.beginPath();map.arc(px,py,2.1,0,tau);map.fill();
    map.font='8px system-ui';map.textAlign=align;map.fillText(name,px+(align==='left'?3:-3),py+offset);
  }
}
const hsMap=document.createElement('canvas');
hsMap.width=hsMap.height=216;
const hsMapPoint=(x,z)=>[12+(x-805)*.42,10+(z-350)*.42];
if(mapContext){
  const map=hsMap.getContext('2d');
  map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(left,right,north,south,color)=>{
    const [x,y]=hsMapPoint(left,north),[xx,yy]=hsMapPoint(right,south);
    map.fillStyle=color;map.fillRect(x,y,xx-x,yy-y);
  };
  fill(centerBounds.left,centerBounds.right,centerBounds.north,centerBounds.south,'#aaa895');
  for(const b of [...hoodBounds,...downtownBounds,...hsBounds]) fill(b.left,b.right,b.north,b.south,'#b7b0a1');
  fill(930,992,511,586,'#c4a99c');
  fill(hsCanal.left,hsCanal.right,hsCanal.north,hsCanal.south,'#508a9b');
  for(const b of hsBridges) fill(b.left,b.right,b.north,b.south,'#c6b7a5');
  fill(1052,1120,639,700,'#8ea27c');fill(1009,1111,720,770,'#c8bab0');
  fill(1008,1102,775,801,'#aa7e68');
  map.beginPath();map.moveTo(...hsMapPoint(...hsPath[0]));
  for(const p of hsPath.slice(1)) map.lineTo(...hsMapPoint(...p));
  map.lineCap='round';map.lineJoin='round';map.strokeStyle='#767984';map.lineWidth=5;map.stroke();
  map.strokeStyle='#f58f87';map.lineWidth=2;map.stroke();
  for(const path of [marketStreetPath.slice(0,8),marketStreetPath.slice(-5)]){
    map.beginPath();map.moveTo(...hsMapPoint(...path[0]));
    for(const p of path.slice(1)) map.lineTo(...hsMapPoint(...p));
    map.strokeStyle='#80c8f2';map.lineWidth=1.8;map.stroke();
  }
  for(const path of [industrialStreetPath.slice(0,7),industrialStreetPath.slice(-6)]){
    map.beginPath();map.moveTo(...hsMapPoint(...path[0]));
    for(const p of path.slice(1)) map.lineTo(...hsMapPoint(...p));
    map.strokeStyle='#ead67e';map.lineWidth=1.8;map.stroke();
  }
  for(const [x,z,name,align,offset] of [[1035,366,'SPUI','left',-4],[842,373,'GROTE MARKTSTR','left',-4],
    [961,522,'CHINATOWN','left',-5],[961,578,'WAGENSTR','right',-4],[1020,610,'BIERKADE','left',-4],
    [1000,665,'STATIONSWEG','right',-5],[1100,660,'HUYGENSPARK','right',-5],
    [1055,739,'HOLLANDS SPOOR','left',10]]){
    const [px,py]=hsMapPoint(x,z);
    map.fillStyle='#fff0c8';map.beginPath();map.arc(px,py,2.1,0,tau);map.fill();
    map.font='8px system-ui';map.textAlign=align;map.fillText(name,px+(align==='left'?3:-3),py+offset);
  }
}
const marketMap=document.createElement('canvas');
marketMap.width=marketMap.height=216;
const marketMapPoint=(x,z)=>[10+(x-430)*.315,35+(z-500)*.315];
if(mapContext){
  const map=marketMap.getContext('2d');
  map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(left,right,north,south,color)=>{
    const [x,y]=marketMapPoint(left,north),[xx,yy]=marketMapPoint(right,south);
    map.fillStyle=color;map.fillRect(x,y,xx-x,yy-y);
  };
  for(const b of [...hoodBounds,...downtownBounds,...hsBounds,marketBounds,...southsideBounds]) fill(b.left,b.right,b.north,b.south,'#b7b0a1');
  for(const b of [marketCanal,hsCanal]) fill(b.left,b.right,b.north,b.south,'#508a9b');
  for(const b of [...marketBridges,...hsBridges]) fill(b.left,b.right,b.north,b.south,'#c6b7a5');
  fill(652,748,665,792,'#c8b3a5');fill(557,628,680,756,'#8ea27c');fill(550,604,761,804,'#c3aca4');
  fill(1009,1111,720,770,'#c8bab0');fill(1008,1102,775,801,'#aa7e68');
  map.beginPath();map.moveTo(...marketMapPoint(...marketPath[0]));
  for(const p of marketPath.slice(1)) map.lineTo(...marketMapPoint(...p));
  map.lineCap='round';map.lineJoin='round';map.strokeStyle='#767984';map.lineWidth=5;map.stroke();
  map.strokeStyle='#80c8f2';map.lineWidth=2;map.stroke();
  map.beginPath();map.moveTo(...marketMapPoint(...marketAccess[0]));
  for(const p of marketAccess.slice(1)) map.lineTo(...marketMapPoint(...p));
  map.strokeStyle='#80c8f2';map.lineWidth=1.5;map.stroke();
  map.beginPath();map.moveTo(...marketMapPoint(640,797));
  for(const p of [[640,830],[640,855],[640,895],[640,925]]) map.lineTo(...marketMapPoint(...p));
  map.strokeStyle='#81e0a1';map.lineWidth=2;map.stroke();
  map.fillStyle='#c9f3c8';map.font='8px system-ui';map.textAlign='left';
  map.fillText('ZUIDERPARK ↓',...marketMapPoint(646,906));
  for(const [x,z,name,align,offset] of [[1045,739,'HOLLANDS SPOOR','right',24],[850,714,'SCHILDERSWIJK','right',-13],
    [700,720,'HAAGSE MARKT','left',9],[535,700,'TRANSVAAL','left',16],
    [640,610,'KANAAL','left',-7],[841,535,'CENTRUM','right',-5],[961,548,'CHINATOWN','right',9]]){
    const [px,py]=marketMapPoint(x,z);
    map.fillStyle='#fff0c8';map.beginPath();map.arc(px,py,2.1,0,tau);map.fill();
    map.font='8px system-ui';map.textAlign=align;map.fillText(name,px+(align==='left'?3:-3),py+offset);
  }
}
const industrialMap=document.createElement('canvas');
industrialMap.width=industrialMap.height=216;
const industrialMapPoint=(x,z)=>[10+(x-880)*.245,9+(z-280)*.245];
if(mapContext){
  const map=industrialMap.getContext('2d');
  map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(left,right,north,south,color)=>{
    const [x,y]=industrialMapPoint(left,north),[xx,yy]=industrialMapPoint(right,south);
    map.fillStyle=color;map.fillRect(x,y,xx-x,yy-y);
  };
  for(const b of [...royalBounds,...downtownBounds,...hsBounds,...industrialBounds,...southsideBounds]) fill(b.left,b.right,b.north,b.south,'#b7b0a1');
  for(const b of [...industrialWater,hsCanal]) fill(b.left,b.right,b.north,b.south,'#508a9b');
  for(const b of [...industrialBridges,...hsBridges]) fill(b.left,b.right,b.north,b.south,'#c6b7a5');
  for(const d of industrialDecks){
    fill(d.riseEnd,d.gapLeft,d.north,d.south,'#818596');fill(d.gapRight,d.fallStart,d.north,d.south,'#818596');
  }
  fill(1042,1120,817,858,'#b3b9b8');
  fill(1594,1656,813,878,'#acb0b4');
  map.lineCap='round';map.lineJoin='round';
  const stroke=(path,width,color)=>{
    map.beginPath();map.moveTo(...industrialMapPoint(...path[0]));
    for(const p of path.slice(1)) map.lineTo(...industrialMapPoint(...p));
    map.strokeStyle=color;map.lineWidth=width;map.stroke();
  };
  stroke(industrialPath,5,'#767984');stroke(industrialPath,2,'#ead67e');
  for(const path of [industrialCityLink,industrialCampusLink,industrialDockLink,industrialBridgeLink]) stroke(path,1.3,'#ead67e');
  stroke([[1100,956],[1120,1000],[1120,1040],[1120,1080],[1120,1120]],2,'#81e0a1');
  stroke(eastsideEntry.slice(0,7),2,'#f2a66f');
  map.fillStyle='#c9f3c8';map.font='8px system-ui';map.textAlign='left';
  map.fillText('ZUIDERPARK ↓',...industrialMapPoint(1125,1063));
  map.fillStyle='#ffe2c3';map.textAlign='right';map.fillText('VBW TUNNEL →',...industrialMapPoint(1681,992));
  for(const [x,z,name,align,offset] of [[1320,280,'BEATRIXKW','left',9],[1075,739,'HOLLANDS SPOOR','left',-7],
    [1090,855,'HOGESCHOOL','left',-5],[1015,885,'MEGASTORES','left',11],[1240,945,'LAAKHAVENS','left',11],
    [1580,840,'BINCKHORST','right',-6],[1545,588,'FOKKERHAVEN','right',-6],[1361,945,'TREKVLIET','left',-7]]){
    const [px,py]=industrialMapPoint(x,z);
    map.fillStyle='#fff0c8';map.beginPath();map.arc(px,py,2.1,0,tau);map.fill();
    map.font='8px system-ui';map.textAlign=align;map.fillText(name,px+(align==='left'?3:-3),py+offset);
  }
}

const southsideMap=document.createElement('canvas');
southsideMap.width=southsideMap.height=216;
const southsideMapPoint=(x,z)=>[10+(x-300)*.215,10+(z-535)*.215];
if(mapContext){
  const map=southsideMap.getContext('2d');
  map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(b,c)=>{
    const [x,y]=southsideMapPoint(b.left,b.north),[xx,yy]=southsideMapPoint(b.right,b.south);
    map.fillStyle=c;map.fillRect(x,y,xx-x,yy-y);
  };
  for(const b of [marketBounds,...hsBounds,...industrialBounds,...southsideBounds,...westsideBounds]) fill(b,'#b7b0a1');
  fill(southsidePark,'#83a183');
  for(const b of [marketCanal,hsCanal,...industrialWater,...southsideWater]) fill(b,'#508a9b');
  for(const b of [...marketBridges,...hsBridges,...industrialBridges,...southsideBridges]) fill(b,'#c6b7a5');
  fill(southsideSkatepark,'#a8a3b4');
  fill({left:751,right:806,north:1046,south:1100},'#879eaa');
  map.lineCap='round';map.lineJoin='round';
  const stroke=(path,width,color)=>{
    map.beginPath();map.moveTo(...southsideMapPoint(...path[0]));
    for(const p of path.slice(1)) map.lineTo(...southsideMapPoint(...p));
    map.strokeStyle=color;map.lineWidth=width;map.stroke();
  };
  for(const path of southsideParkPaths) stroke(path,1.4,'#d1d2bc');
  stroke(southsidePath,4.7,'#737e84');stroke(southsidePath,2,'#81e0a1');
  stroke(westsideParkSection,2,'#cba7ee');
  stroke(westsideReturn.slice(9),2,'#cba7ee');
  const [px,py]=southsideMapPoint(southsidePump.x,southsidePump.z);
  map.beginPath();map.ellipse(px,py,southsidePump.rx*.215,southsidePump.rz*.215,0,0,tau);
  map.strokeStyle='#5b7684';map.lineWidth=4;map.stroke();
  map.strokeStyle='#f0dfa0';map.lineWidth=1;map.stroke();
  for(const {spawn:{x,z}} of Object.values(southsideSpots)){
    const [xx,yy]=southsideMapPoint(x,z);
    map.fillStyle='#fff0c8';map.beginPath();map.arc(xx,yy,2.1,0,tau);map.fill();
  }
  map.font='7px system-ui';map.fillStyle='#fff2d6';
  for(const [x,z,name,align,offset] of [
    [700,720,'HAAGSE MARKT','right',-6],[640,925,'ZUIDERPARK','left',-6],
    [692,967,'SKATEPARK','left',-5],[533,1085,'PUMP','center',2],
    [812,1120,'SPORTCAMPUS','left',-3],[345,985,'RUSTENBURG','left',-5],
    [365,1205,'LEYWEG','left',-5],[445,1350,'MORGENSTOND','left',-5],
    [810,1400,'MOERWIJK','right',9],[970,1400,'SPOORWIJK','left',9],
    [1090,1330,'STATION','right',-5],[1170,1260,'LAAK','right',-5],
    [1180,945,'LAAKHAVENS','right',-5],[1075,739,'HOLLANDS SPOOR','right',-5]
  ]){
    const [xx,yy]=southsideMapPoint(x,z);
    map.textAlign=align;map.fillText(name,xx+(align==='left'?3:align==='right'?-3:0),yy+offset);
  }
}

const westsideMap=document.createElement('canvas');
westsideMap.width=westsideMap.height=216;
const westsideMapPoint=(x,z)=>[35+(x-65)*.166,8+(z-575)*.166];
if(mapContext){
  const map=westsideMap.getContext('2d');
  map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(b,c)=>{
    const [x,y]=westsideMapPoint(b.left,b.north),[xx,yy]=westsideMapPoint(b.right,b.south);
    map.fillStyle=c;map.fillRect(x,y,xx-x,yy-y);
  };
  for(const b of [kijkduinBounds,marketBounds,...southsideBounds,...westsideBounds]) fill(b,'#b7b0a1');
  fill(southsidePark,'#83a183');
  for(const b of westsideForests) fill(b,'#83a183');
  fill(westsideHillBounds,'#8ba08b');
  for(const b of [...southsideWater,...westsideWater,marketCanal]) fill(b,'#508a9b');
  for(const b of [...westsideBridges,...southsideBridges,...marketBridges]) fill(b,'#c6b7a5');
  map.lineCap='round';map.lineJoin='round';
  const stroke=(path,width,color)=>{
    map.beginPath();map.moveTo(...westsideMapPoint(...path[0]));
    for(const p of path.slice(1)) map.lineTo(...westsideMapPoint(...p));
    map.strokeStyle=color;map.lineWidth=width;map.stroke();
  };
  stroke(southsidePath,1.3,'#81e0a1');stroke(coastSouthPath,1.3,'#c7e394');
  for(const path of westsidePaths.slice(2)) stroke(path,1.3,'#d1d2bc');
  stroke(westsidePath,4.7,'#767984');stroke(westsidePath,2,'#cba7ee');
  stroke(uithofPath,3.8,'#efd3a1');stroke(uithofPath,1.8,'#a788cb');
  for(const {spawn:{x,z}} of Object.values(westsideSpots)){
    const [xx,yy]=westsideMapPoint(x,z);
    map.fillStyle='#fff0c8';map.beginPath();map.arc(xx,yy,2.1,0,tau);map.fill();
  }
  map.font='7px system-ui';map.fillStyle='#fff2d6';
  for(const [x,z,name,align,offset] of [
    [460,950,'ZUIDERPARK','left',-5],[415,806,'LEYENBURG','left',-4],
    [390,715,'HOUTWIJK','right',-5],[245,1105,'WALDECK','left',-4],
    [245,1192,'LOOSDUINEN','left',-5],[145,1382,'MADESTEIN','left',-5],
    [115,1160,'OCKENBURGH','left',-5],[655,1510,'DE UITHOF','center',-5],
    [775,1635,'SUMMIT','left',-4],[350,1630,'FINISH','left',-6],[88,1002,'KIJKDUIN','left',-4]
  ]){
    const [xx,yy]=westsideMapPoint(x,z);
    map.textAlign=align;map.fillText(name,xx+(align==='left'?3:align==='right'?-3:0),yy+offset);
  }
}

const eastsideMap=document.createElement('canvas');
eastsideMap.width=eastsideMap.height=216;
const eastsideMapPoint=(x,z)=>[10+(x-1235)*.135,8+(z+180)*.135];
if(mapContext){
  const map=eastsideMap.getContext('2d');
  map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(b,c)=>{
    const [x,y]=eastsideMapPoint(b.left,b.north),[xx,yy]=eastsideMapPoint(b.right,b.south);
    map.fillStyle=c;map.fillRect(x,y,xx-x,yy-y);
  };
  for(const b of [...royalBounds,...industrialBounds,...eastsideBounds]) fill(b,'#b7b0a1');
  for(const b of eastsideGreen) fill(b,'#83a183');
  for(const b of [...royalPonds,...industrialWater,...eastsideWater]) fill(b,'#508a9b');
  for(const b of [royalBridge,...industrialBridges,...eastsideBridges,eastsideViaduct]) fill(b,'#c6b7a5');
  fill(eastsideStadium,'#668e78');fill(eastsideStadiumPlaza,'#c7c0a9');
  fill({left:eastsideTunnel.left,right:eastsideTunnel.right,north:eastsideTunnel.north,south:eastsideTunnel.south},'#686d80');
  map.lineCap='round';map.lineJoin='round';
  const stroke=(path,width,color)=>{
    map.beginPath();map.moveTo(...eastsideMapPoint(...path[0]));
    for(const p of path.slice(1)) map.lineTo(...eastsideMapPoint(...p));
    map.strokeStyle=color;map.lineWidth=width;map.stroke();
  };
  stroke(royalPath,1.3,'#83efd0');stroke(industrialPath,1.3,'#ead67e');
  for(const path of eastsideSidePaths) stroke(path,1.1,'#d1d2bc');
  stroke(eastsidePath,4.7,'#767984');stroke(eastsidePath,2,'#f2a66f');
  stroke(eastsideTunnelPath,3.8,'#efd3a1');stroke(eastsideTunnelPath,1.8,'#8e7292');
  for(const {spawn:{x,z}} of Object.values(eastsideSpots)){
    const [xx,yy]=eastsideMapPoint(x,z);
    map.fillStyle='#fff0c8';map.beginPath();map.arc(xx,yy,2.1,0,tau);map.fill();
  }
  map.font='7px system-ui';map.fillStyle='#fff2d6';
  for(const [x,z,name,align,offset] of [
    [1580,920,'BINCKHORST','right',-4],[1900,980,'VBW TUNNEL','center',-6],
    [1990,1140,'VLIETZOOM','right',-4],[2225,1100,'VIADUCT','center',10],
    [2400,1050,'YPENBURG','left',7],[2280,640,'ADO STADION','center',2],
    [2425,590,'FOREPARK','left',-5],[2460,455,'LEIDSCHENVEEN','right',-5],
    [2040,330,'NOI','right',-5],[2100,215,'MARIAHOEVE NS','left',-5],
    [1995,45,'MARIAHOEVE','left',-5],[1925,-85,'MARLOT','left',-5],[1690,35,'HAAGSE BOS','right',-5]
  ]){
    const [xx,yy]=eastsideMapPoint(x,z);map.textAlign=align;map.fillText(name,xx+(align==='left'?3:align==='right'?-3:0),yy+offset);
  }
}

const segbroekMap=document.createElement('canvas');
segbroekMap.width=segbroekMap.height=216;
const segbroekMapPoint=(x,z)=>[10+(x-30)*.265,8+(z-290)*.265];
if(mapContext){
  const map=segbroekMap.getContext('2d');
  map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(b,c)=>{
    const [x,y]=segbroekMapPoint(b.left,b.north),[xx,yy]=segbroekMapPoint(b.right,b.south);
    map.fillStyle=c;map.fillRect(x,y,xx-x,yy-y);
  };
  for(const b of [kijkduinBounds,marketBounds,...hoodBounds,...westsideBounds,...segbroekBounds,
    {left:32,right:239.5,north:295,south:510},{left:239.5,right:598.5,north:380,south:450}]) fill(b,'#b7b0a1');
  for(const b of [pexPark,meerEnBos]) fill(b,'#83a183');
  fill(pexSkatepark,'#d4b8ac');fill(segbroekCanal,'#508a9b');fill(segbroekLake,'#508a9b');
  for(const b of segbroekBridges) fill(b,'#c6b7a5');
  map.lineCap='round';map.lineJoin='round';
  const stroke=(path,width,color)=>{
    map.beginPath();map.moveTo(...segbroekMapPoint(...path[0]));
    for(const p of path.slice(1)) map.lineTo(...segbroekMapPoint(...p));
    map.strokeStyle=color;map.lineWidth=width;map.stroke();
  };
  stroke(coastSouthPath,1.2,'#83efd0');stroke(westsidePath,1.2,'#cab3eb');
  for(const path of segbroekRoadPaths) stroke(path,1.1,'#d1d2bc');
  stroke(segbroekPath,4.7,'#667989');stroke(segbroekPath,2,'#76ded1');
  for(const section of segbroekTramSections) stroke(section,1.8,'#ffe7a2');
  for(const {spawn:{x,z}} of Object.values(segbroekSpots)){
    const [xx,yy]=segbroekMapPoint(x,z);
    map.fillStyle='#fff0c8';map.beginPath();map.arc(xx,yy,1.8,0,tau);map.fill();
  }
  map.font='7px system-ui';map.fillStyle='#fff2d6';
  for(const [x,z,name,align,offset] of [
    [500,445,'MUSEUM','center',-5],[265,485,'BLOEMEN','right',-5],
    [350,515,'BOMEN','center',-7],[552,515,'REGENTESSE','center',-7],
    [438,551,'VALKENBOS','center',12],[316,560,'GOUDENREGEN','left',11],
    [350,650,'VRUCHTEN','center',-6],[200,765,'PEX SKATEPARK','left',-4],
    [245,917,'MEER EN BOS','left',-4],[88,1002,'KIJKDUIN','left',7],[78,485,'DUINDORP','left',-6]
  ]){
    const [xx,yy]=segbroekMapPoint(x,z);map.textAlign=align;map.fillText(name,xx+(align==='left'?3:align==='right'?-3:0),yy+offset);
  }
}

const wateringMap=document.createElement('canvas');
wateringMap.width=wateringMap.height=216;
const wateringMapPoint=(x,z)=>[10+(x-300)*.215,10+(z-1330)*.215];
if(mapContext){
  const map=wateringMap.getContext('2d');map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(b,c)=>{
    const [x,y]=wateringMapPoint(b.left,b.north),[xx,yy]=wateringMapPoint(b.right,b.south);
    map.fillStyle=c;map.fillRect(x,y,xx-x,yy-y);
  };
  for(const b of [...southsideBounds,...westsideBounds,...wateringBounds])fill(b,'#b7b0a1');
  for(const b of [westsideHillBounds,wateringPark])fill(b,'#83a183');
  fill(gaardePark,'#d4b8ac');
  for(const b of wateringWater)fill(b,'#508a9b');
  for(const b of wateringBridges)fill(b,'#c6b7a5');
  map.lineCap='round';map.lineJoin='round';
  const stroke=(path,width,color)=>{
    map.beginPath();map.moveTo(...wateringMapPoint(...path[0]));
    for(const p of path.slice(1))map.lineTo(...wateringMapPoint(...p));
    map.strokeStyle=color;map.lineWidth=width;map.stroke();
  };
  stroke(southsidePath,1.5,'#81e0a1');stroke(westsidePath,1.5,'#cab3eb');
  for(const path of wateringRoadPaths)stroke(path,1.1,'#d1d2bc');
  stroke(wateringPath,4.7,'#667989');stroke(wateringPath,2,'#e8b76a');
  for(const section of wateringTramSections)stroke(section,1.8,'#ffe7a2');
  stroke(Array.from({length:73},(_,i)=>wateringPumpPoint(i*tau/72)),2.3,'#86ddbc');
  for(const {spawn:{x,z}} of Object.values(wateringSpots)){
    const [xx,yy]=wateringMapPoint(x,z);map.fillStyle='#fff0c8';map.beginPath();map.arc(xx,yy,1.8,0,tau);map.fill();
  }
  map.font='7px system-ui';map.fillStyle='#fff2d6';
  for(const [x,z,name,align,offset] of [
    [615,1350,'MORGENSTOND','center',-5],[775,1635,'UITHOF','right',-7],[980,1510,'ERASMUSVELD','left',-4],
    [920,1580,'DE GAARDE','right',1],[1140,1600,'VREDERUST','right',-4],[925,1730,'BOUWLUST','left',5],
    [1165,1840,'HOGE VELD','right',-5],[950,1925,'VLIETPARK','center',2],[625,2052,'WATERINGSE VELD','right',-6],
    [995,2180,'PARIJSPLEIN','center',-4],[1100,2185,'LAGE VELD','left',-5],[445,1880,'KRAAYENSTEIN','center',-6],
    [365,2020,'VROONDAAL','left',-5]
  ]){
    const [xx,yy]=wateringMapPoint(x,z);map.textAlign=align;map.fillText(name,xx+(align==='left'?3:align==='right'?-3:0),yy+offset);
  }
}

const loosduinenMap=document.createElement('canvas');
loosduinenMap.width=loosduinenMap.height=216;
const loosduinenMapPoint=(x,z)=>[10+(x-60)*.40,8+(z-665)*.132];
if(mapContext){
  const map=loosduinenMap.getContext('2d');map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(b,c)=>{
    const [x,y]=loosduinenMapPoint(b.left,b.north),[xx,yy]=loosduinenMapPoint(b.right,b.south);
    map.fillStyle=c;map.fillRect(x,y,xx-x,yy-y);
  };
  for(const b of [kijkduinBounds,...southsideBounds,...westsideBounds,...wateringBounds,...loosduinenBounds])fill(b,'#b7b0a1');
  for(const b of [...westsideForests,westsideHillBounds,pexPark])fill(b,'#83a183');
  for(const b of westsideWater)fill(b,'#508a9b');
  for(const b of westsideBridges)fill(b,'#c6b7a5');
  for(const b of loosduinenAreas)fill(b,'#c7c0af');
  for(const b of zkdDecks)fill(b,'#838798');
  map.lineCap='round';map.lineJoin='round';
  const stroke=(path,width,color)=>{
    map.beginPath();map.moveTo(...loosduinenMapPoint(...path[0]));
    for(const p of path.slice(1))map.lineTo(...loosduinenMapPoint(...p));
    map.strokeStyle=color;map.lineWidth=width;map.stroke();
  };
  stroke(westsidePath,1.3,'#cba7ee');stroke(wateringPath,1.3,'#e8b76a');stroke(segbroekPath,1.3,'#76ded1');
  for(const path of loosduinenRoadPaths)stroke(path,1.1,'#d1d2bc');
  stroke(loosduinenPath,4.7,'#667989');stroke(loosduinenPath,2,'#c7dd76');
  stroke(marketSlalomPath,1.4,'#eac39a');
  stroke(zkdRoofGates.map(g=>[g.x,g.z]),1.8,'#ffe7a2');
  for(const {spawn:{x,z}} of Object.values(loosduinenSpots)){
    const [xx,yy]=loosduinenMapPoint(x,z);map.fillStyle='#fff0c8';map.beginPath();map.arc(xx,yy,1.7,0,tau);map.fill();
  }
  map.font='7px system-ui';map.fillStyle='#fff2d6';
  for(const [x,z,name,align,offset] of [
    [337,742,'BOKKEFORT','left',-4],[245,895,'KIJKDUIN','left',-4],[200,1105,'WALDECK','left',-6],
    [95,1105,'ROSENBURG','left',-5],[121,1130,'LUTHMANN','left',7],[245,1192,'HOOFDPLEIN','left',-4],
    [136,1255,'ABDIJKERK','right',7],[215,1405,'MADESTEIN','center',-3],[350,1630,'UITHOF','left',-4],
    [176,1855,'ZICHTENBURG','center',-6],[176,1930,'KERKETUINEN','center',-6],
    [225,2120,'DEKKERSHOEK','center',8],[365,2020,'VROONDAAL','left',6],[445,1880,'KRAAYENSTEIN','right',-5]
  ]){
    const [xx,yy]=loosduinenMapPoint(x,z);map.textAlign=align;map.fillText(name,xx+(align==='left'?3:align==='right'?-3:0),yy+offset);
  }
}

const urbanMap=document.createElement('canvas');
urbanMap.width=urbanMap.height=216;
const urbanMapPoint=(x,z)=>[10+(x-640)*.179,8+(z-310)*.17];
if(mapContext){
  const map=urbanMap.getContext('2d');map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(b,c)=>{
    const [x,y]=urbanMapPoint(b.left,b.north),[xx,yy]=urbanMapPoint(b.right,b.south);
    map.fillStyle=c;map.fillRect(x,y,xx-x,yy-y);
  };
  for(const b of [centerBounds,...hoodBounds,...downtownBounds,...hsBounds,marketBounds,...industrialBounds,...southsideBounds,...urbanBounds])fill(b,'#b7b0a1');
  for(const b of [cromvlietPark,urbanWetering,southsidePark])fill(b,'#83a183');
  for(const b of [hsCanal,marketCanal,...industrialWater,...southsideWater,...urbanWater])fill(b,'#508a9b');
  for(const b of [...hsBridges,...marketBridges,...industrialBridges,...southsideBridges,...urbanBridges])fill(b,'#c6b7a5');
  for(const b of [kortenbosPark,cromvlietSkate,leeghwaterPlaza,lipaPlaza,rijswijkPlaza])fill(b,'#d4b8ac');
  fill(schenkDeck,'#7f8795');
  map.lineCap='round';map.lineJoin='round';
  const stroke=(path,width,color)=>{
    map.beginPath();map.moveTo(...urbanMapPoint(...path[0]));
    for(const p of path.slice(1))map.lineTo(...urbanMapPoint(...p));
    map.strokeStyle=color;map.lineWidth=width;map.stroke();
  };
  stroke(hsPath,1.3,'#f58f87');stroke(industrialPath,1.3,'#ead67e');stroke(southsidePath,1.3,'#81e0a1');
  for(const path of urbanRoadPaths)stroke(path,1.1,'#d1d2bc');
  stroke(urbanPath,4.7,'#667989');stroke(urbanPath,2,'#e5a5cc');
  stroke(schenkGates.map(g=>[g.x,g.z]),1.8,'#ffe7a2');
  stroke(Array.from({length:73},(_,i)=>cromvlietPoint(i*tau/72)),2.0,'#86ddbc');
  for(const {spawn:{x,z}} of Object.values(urbanSpots)){
    const [xx,yy]=urbanMapPoint(x,z);map.fillStyle='#fff0c8';map.beginPath();map.arc(xx,yy,1.7,0,tau);map.fill();
  }
  map.font='7px system-ui';map.fillStyle='#fff2d6';
  for(const [x,z,name,align,offset] of [
    [755,490,'KORTENBOS','center',-6],[684,505,'WESTEINDE','left',9],[1120,400,'RIVIERENBUURT','left',-4],
    [1180,356,'SCHENK','center',-5],[1175,522,'RIJSWIJKSEPLEIN','left',-5],[1185,685,'SCHIPPERS','left',-5],
    [1080,739,'HS','right',-5],[1450,945,'BINCKHORST','right',-5],[1580,1085,'MOLENWIJK','right',-5],
    [1285,1111,'LEEGHWATER','center',-5],[1450,1230,'CROMVLIET','left',-5],[1565,1335,'PUMPTRACK','right',2],
    [1455,1360,'LIPA','right',-5]
  ]){
    const [xx,yy]=urbanMapPoint(x,z);map.textAlign=align;map.fillText(name,xx+(align==='left'?3:align==='right'?-3:0),yy+offset);
  }
}

const rijswijkMap=document.createElement('canvas'),rijswijkTramMap=document.createElement('canvas');
rijswijkMap.width=rijswijkMap.height=rijswijkTramMap.width=rijswijkTramMap.height=216;
const rijswijkMapPoint=(x,z)=>[10+(x-1050)*.195,8+(z-1300)*.215];
const rijswijkTramMapPoint=(x,z)=>[10+(x-900)*.32,8+(z-160)*.113];
if(mapContext){
  const drawMap=(canvas,project,tram)=>{
    const map=canvas.getContext('2d');map.fillStyle='#385d77';map.fillRect(0,0,216,216);
    const fill=(b,c)=>{
      const [x,y]=project(b.left,b.north),[xx,yy]=project(b.right,b.south);
      map.fillStyle=c;map.fillRect(x,y,xx-x,yy-y);
    };
    for(const b of [stationBounds,...downtownBounds,...hsBounds,...industrialBounds,...southsideBounds,...urbanBounds,...wateringBounds,...rijswijkBounds])fill(b,'#b7b0a1');
    for(const b of [teWervePark,elsenburgPark,wilhelminaPark,cromvlietPark,wateringPark])fill(b,'#83a183');
    for(const b of [...urbanWater,...wateringWater,...rijswijkWater,hsCanal,...industrialWater,...southsideWater])fill(b,'#508a9b');
    for(const b of [...urbanBridges,...wateringBridges,...rijswijkBridges,...hsBridges,...industrialBridges,...southsideBridges])fill(b,'#c6b7a5');
    for(const b of [treubPark,bogaardPlaza,stationRijswijkPlaza])fill(b,'#d4b8ac');
    map.lineCap='round';map.lineJoin='round';
    const stroke=(path,width,color)=>{
      map.beginPath();map.moveTo(...project(...path[0]));
      for(const p of path.slice(1))map.lineTo(...project(...p));
      map.strokeStyle=color;map.lineWidth=width;map.stroke();
    };
    stroke(urbanPath,1.3,'#e5a5cc');stroke(wateringPath,1.3,'#e8b76a');
    for(const path of rijswijkRoadPaths)stroke(path,1.1,'#d1d2bc');
    stroke(rijswijkPath,4.7,'#667989');stroke(rijswijkPath,2,'#83b8f1');
    stroke(vlietPath,1.5,'#83efd0');
    for(const p of rijswijkCircuits)stroke(Array.from({length:73},(_,i)=>p.point(i*tau/72)),2,'#86ddbc');
    for(const path of rijswijkTramSections)stroke(path,tram?2.3:1.6,'#ffe7a2');
    for(const {spawn:{x,z}} of Object.values(rijswijkSpots)){
      const [xx,yy]=project(x,z);map.fillStyle='#fff0c8';map.beginPath();map.arc(xx,yy,1.7,0,tau);map.fill();
    }
    map.font='7px system-ui';map.fillStyle='#fff2d6';
    const labels=tram?[[1015,190,'CENTRAAL'],[961,610,'BIERKADE'],[1075,739,'HS'],[1170,1260,'LAAK'],[1135,1600,'VREDERUST'],[1315,1850,'BOGAARD'],[1500,1900,'STATION RIJSWIJK']]:
      [[1520,1530,'OUD-RIJSWIJK'],[1670,1695,'TREUBSTRAAT'],[1430,1722,'TE WERVE'],[1315,1850,'BOGAARD'],[1500,1900,'STATION'],[1795,1920,'ELSENBURG'],[1605,2120,'WILHELMINAPARK'],[1395,2160,'RIJSWIJKBUITEN'],[1925,1979,'VLIET'],[1955,2040,'JAAGPAD']];
    for(const [x,z,name] of labels){
      const [xx,yy]=project(x,z);map.textAlign='center';map.fillText(name,xx,yy-5);
    }
  };
  drawMap(rijswijkMap,rijswijkMapPoint,false);
  drawMap(rijswijkTramMap,rijswijkTramMapPoint,true);
}

const delftMap=document.createElement('canvas');delftMap.width=delftMap.height=216;
const delftMapPoint=(x,z)=>[10+(x-1210)*.171,8+(z-2000)*.168];
if(mapContext){
  const map=delftMap.getContext('2d');map.fillStyle='#385d77';map.fillRect(0,0,216,216);
  const fill=(b,c)=>{const [x,y]=delftMapPoint(b.left,b.north),[xx,yy]=delftMapPoint(b.right,b.south);map.fillStyle=c;map.fillRect(x,y,xx-x,yy-y);};
  for(const b of [...rijswijkBounds,...delftBounds])fill(b,'#b7b0a1');
  for(const b of [elsenburgPark,wilhelminaPark,delftHout])fill(b,'#83a183');
  for(const b of [...rijswijkWater,...delftWater])fill(b,'#508a9b');
  for(const b of [...rijswijkBridges,...delftBridges])fill(b,'#c6b7a5');
  for(const b of [delftMarkt,delftStation,delftCampus,delftMega])fill(b,'#d4b8ac');
  map.lineCap='round';map.lineJoin='round';
  const stroke=(path,width,color)=>{map.beginPath();map.moveTo(...delftMapPoint(...path[0]));for(const p of path.slice(1))map.lineTo(...delftMapPoint(...p));map.strokeStyle=color;map.lineWidth=width;map.stroke();};
  stroke(rijswijkPath,2,'#83b8f1');for(const path of delftRoadPaths)stroke(path,1.1,'#d1d2bc');
  stroke(delftLoopPath,4.7,'#667989');stroke(delftLoopPath,2,'#d4a9ef');stroke(delftHoutPath,1.5,'#83efd0');
  for(const path of delftVlietSections)stroke(path,1.9,'#ffe7a2');
  stroke(delftRoofGates.map(g=>[g.x,g.z]),1.9,'#ffe7a2');
  for(const {spawn:{x,z}} of Object.values(delftSpots)){const [xx,yy]=delftMapPoint(x,z);map.fillStyle='#fff0c8';map.beginPath();map.arc(xx,yy,1.7,0,tau);map.fill();}
  map.font='8px system-ui';map.fillStyle='#fff2d6';map.textAlign='center';
  for(const [x,z,name] of [[1580,2200,'RIJSWIJK'],[1250,2255,'SION'],[1755,2490,'MARKT'],[1860,2640,'OOSTPOORT'],[1535,2900,'STATION'],[1740,3000,'TU DELFT'],[2200,2460,'DELFTSE HOUT'],[2080,2970,'MEGA PARK'],[1950,2790,'VLIET']]){const [xx,yy]=delftMapPoint(x,z);map.fillText(name,xx,yy-5);}
}

const leidsMap=document.createElement('canvas'),leidsTourMap=document.createElement('canvas');
leidsMap.width=leidsMap.height=leidsTourMap.width=leidsTourMap.height=216;
const leidsMapPoint=(x,z)=>[10+(x-2150)*.195,8+(z+265)*.130];
const leidsTourMapPoint=(x,z)=>[10+(x-1900)*.156,8+(z+250)*.075];
if(mapContext){
  const drawMap=(canvas,project,tour)=>{
    const map=canvas.getContext('2d');map.fillStyle='#385d77';map.fillRect(0,0,216,216);
    const fill=(b,c)=>{const [x,y]=project(b.left,b.north),[xx,yy]=project(b.right,b.south);map.fillStyle=c;map.fillRect(x,y,xx-x,yy-y);};
    for(const b of [...eastsideBounds,...rijswijkBounds,...delftBounds,...leidsBounds])fill(b,'#b7b0a1');
    for(const b of [...eastsideGreen,leidsPark,leidsVlietland,delftHout])fill(b,'#83a183');
    for(const b of [...eastsideWater,...rijswijkWater,...delftWater,...leidsWater])fill(b,'#508a9b');
    for(const b of [...eastsideBridges,...rijswijkBridges,...delftBridges,...leidsBridges])fill(b,'#c6b7a5');
    for(const b of [leidsHeren,leidsMall,leidsStation,leidsDam,leidsHofwijck])fill(b,'#d4b8ac');
    map.lineCap='round';map.lineJoin='round';
    const stroke=(path,width,color)=>{map.beginPath();map.moveTo(...project(...path[0]));for(const p of path.slice(1))map.lineTo(...project(...p));map.strokeStyle=color;map.lineWidth=width;map.stroke();};
    stroke(eastsidePath,1.6,'#efc68b');stroke(delftLoopPath,1.6,'#d4a9ef');stroke(rijswijkPath,1.6,'#83b8f1');
    for(const path of leidsRoadPaths)stroke(path,1.1,'#d1d2bc');
    stroke(tour?leidsDelftPath:leidsLoopPath,4.7,'#667989');stroke(tour?leidsDelftPath:leidsLoopPath,2,'#f4b783');
    stroke(leidsLakePath,1.6,'#83efd0');for(const path of leidsRailSections)stroke(path,1.9,'#ffe7a2');
    stroke(Array.from({length:73},(_,i)=>leidsPump.point(i*tau/72)),1.6,'#83efd0');
    for(const {spawn:{x,z}} of Object.values(leidsSpots)){const [xx,yy]=project(x,z);map.fillStyle='#fff0c8';map.beginPath();map.arc(xx,yy,1.7,0,tau);map.fill();}
    map.font='8px system-ui';map.fillStyle='#fff2d6';map.textAlign='center';
    const labels=tour?[[2290,2410,'DELFT'],[2050,2070,'RIJSWIJK'],[2450,1370,'VLIET'],[2600,820,'VOORBURG'],[2735,-45,'SLUIS']]:[[2460,455,'DEN HAAG'],[2660,570,'HERENSTRAAT'],[2600,338,'PUMP'],[2625,80,'MALL'],[2735,-45,'SLUIS'],[2980,155,'VLIETLAND'],[2600,820,'STATION']];
    for(const [x,z,name] of labels){const [xx,yy]=project(x,z);map.fillText(name,xx,yy-5);}
  };
  drawMap(leidsMap,leidsMapPoint,false);drawMap(leidsTourMap,leidsTourMapPoint,true);
}

const wassMap=document.createElement('canvas'),wassTourMap=document.createElement('canvas');
wassMap.width=wassMap.height=wassTourMap.width=wassTourMap.height=216;
const wassMapPoint=(x,z)=>[10+(x-30)*.122,8+(z+1550)*.148];
const wassTourMapPoint=(x,z)=>[10+(x-800)*.088,8+(z+1400)*.145];
if(mapContext){
  const drawMap=(canvas,project,tour)=>{
    const map=canvas.getContext('2d');map.fillStyle='#385d77';map.fillRect(0,0,216,216);
    const fill=(b,c)=>{const [x,y]=project(b.left,b.north),[xx,yy]=project(b.right,b.south);map.fillStyle=c;map.fillRect(x,y,xx-x,yy-y);};
    for(const b of [...northBounds,...royalBounds,...eastsideBounds,...leidsBounds,...wassBounds])fill(b,'#9fb58d');
    for(const b of [{left:32,right:185,north:-1550,south:-241},{left:185,right:800,north:-1550,south:-650}])fill(b,'#c8b487');
    for(const b of [...northPonds,...royalPonds,...eastsideWater,...leidsWater,...wassWater])fill(b,'#508a9b');
    for(const b of [northGardenBridge,...leidsBridges,...wassBridges])fill(b,'#c6b7a5');
    for(const b of [wassDuinrell,wassVillage,wassPaauw])fill(b,'#d4b8ac');
    map.lineCap='round';map.lineJoin='round';
    const stroke=(path,width,color)=>{map.beginPath();map.moveTo(...project(...path[0]));for(const p of path.slice(1))map.lineTo(...project(...p));map.strokeStyle=color;map.lineWidth=width;map.stroke();};
    stroke(northPath,1.6,'#efc68b');stroke(leidsLoopPath,1.6,'#f4b783');stroke(royalPath,1.6,'#83efd0');
    for(const path of wassRoadPaths)stroke(path,1.1,'#d1d2bc');
    stroke(tour?wassTourPath:wassLoopPath,4.7,'#667989');stroke(tour?wassTourPath:wassLoopPath,2,'#81d8af');
    stroke(wassDownhillPath,1.6,'#f5d992');stroke(wassCoasterGates.map(g=>[g.x,g.z]),1.9,'#ffe7a2');
    stroke(Array.from({length:73},(_,i)=>wassPump.point(i*tau/72)),1.6,'#83efd0');
    for(const {spawn:{x,z}} of Object.values(wassSpots)){const [xx,yy]=project(x,z);map.fillStyle='#fff0c8';map.beginPath();map.arc(xx,yy,1.7,0,tau);map.fill();}
    map.font='8px system-ui';map.fillStyle='#fff2d6';map.textAlign='center';
    const labels=tour?[[2780,-45,'SLUIS'],[2735,-450,'VLIET'],[2050,-790,'LANDGOEDEREN'],[1300,-1080,'WASSENAAR'],[1020,-1100,'DUINRELL']]:[[70,-262,'ZWARTE PAD'],[520,-448,'MEIJENDEL'],[120,-1180,'SLAG'],[420,-1390,'DOWNHILL'],[1030,-1100,'DUINRELL'],[1340,-1080,'WASSENAAR'],[1475,-820,'DE PAAUW']];
    for(const [x,z,name] of labels){const [xx,yy]=project(x,z);map.fillText(name,xx,yy-5);}
  };
  drawMap(wassMap,wassMapPoint,false);drawMap(wassTourMap,wassTourMapPoint,true);
}

const wlMap=document.createElement('canvas'),wlTourMap=document.createElement('canvas');
wlMap.width=wlMap.height=wlTourMap.width=wlTourMap.height=216;
const wlMapPoint=(x,z)=>[10+(x-18)*.164,8+(z-2230)*.207];
const wlTourMapPoint=(x,z)=>[10+(x-18)*.110,8+(z-980)*.123];
if(mapContext){
  const drawMap=(canvas,project,tour)=>{
    const map=canvas.getContext('2d');map.fillStyle='#385d77';map.fillRect(0,0,216,216);
    const fill=(b,c)=>{const [x,y]=project(b.left,b.north),[xx,yy]=project(b.right,b.south);map.fillStyle=c;map.fillRect(x,y,xx-x,yy-y);};
    for(const b of [kijkduinBounds,...westsideBounds,...loosduinenBounds,...wateringBounds,...rijswijkBounds,...delftBounds,...wlBounds])fill(b,'#9fb58d');
    for(const b of [{left:18,right:65,north:1075,south:2230},{left:18,right:185,north:2230,south:3180}])fill(b,'#c8b487');
    for(const b of [...westsideWater,...wateringWater,...rijswijkWater,...delftWater,...wlWater])fill(b,'#508a9b');
    for(const b of [...westsideBridges,...wateringBridges,...rijswijkBridges,...delftBridges,...wlBridges])fill(b,'#c6b7a5');
    for(const b of [wlMonster,wlHeijde,wlPoeldijk,wlGravenzande,wlNaaldwijk,wlFlora])fill(b,'#d4b8ac');
    map.lineCap='round';map.lineJoin='round';
    const stroke=(path,width,color)=>{map.beginPath();map.moveTo(...project(...path[0]));for(const p of path.slice(1))map.lineTo(...project(...p));map.strokeStyle=color;map.lineWidth=width;map.stroke();};
    stroke(coastSouthPath,1.6,'#c7e394');stroke(westsidePath,1.6,'#d4a9ef');stroke(delftLoopPath,1.6,'#d4a9ef');
    for(const path of wlRoadPaths)stroke(path,1.1,'#d1d2bc');
    stroke(tour?wlTourPath:wlLoopPath,4.7,'#667989');stroke(tour?wlTourPath:wlLoopPath,2,'#f3d37e');
    stroke(wlSlalomPath,1.6,'#83efd0');stroke(wlRoofGates.map(g=>[g.x,g.z]),1.9,'#ffe7a2');
    stroke(Array.from({length:73},(_,i)=>wlPump.point(i*tau/72)),1.6,'#83efd0');
    for(const {spawn:{x,z}} of Object.values(wlSpots)){const [xx,yy]=project(x,z);map.fillStyle='#fff0c8';map.beginPath();map.arc(xx,yy,1.7,0,tau);map.fill();}
    map.font='8px system-ui';map.fillStyle='#fff2d6';map.textAlign='center';
    const labels=tour?[[88,1002,'KIJKDUIN'],[48,1560,'DUINPAD'],[105,2535,'TER HEIJDE'],[230,2410,'MONSTER'],[450,2350,'POELDIJK'],[980,2550,'FLORA'],[1780,2490,'DELFT']]:[[230,2410,'MONSTER'],[105,2535,'TER HEIJDE'],[230,2790,'GRAVENZANDE'],[730,2800,'NAALDWIJK'],[450,2350,'POELDIJK'],[980,2550,'FLORA'],[1050,2700,'KASSEN']];
    for(const [x,z,name] of labels){const [xx,yy]=project(x,z);map.fillText(name,xx,yy-5);}
  };
  drawMap(wlMap,wlMapPoint,false);drawMap(wlTourMap,wlTourMapPoint,true);
}

const hkMap=document.createElement('canvas'),hkTourMap=document.createElement('canvas');
hkMap.width=hkMap.height=hkTourMap.width=hkTourMap.height=216;
const hkMapPoint=(x,z)=>[10+(x+235)*.135,8+(z-3180)*.195];
const hkTourMapPoint=(x,z)=>[10+(x+235)*.19,8+(z-2400)*.115];
if(mapContext){
  const drawMap=(canvas,project,tour)=>{
    const map=canvas.getContext('2d');map.fillStyle='#385d77';map.fillRect(0,0,216,216);
    const fill=(b,c)=>{const [x,y]=project(b.left,b.north),[xx,yy]=project(b.right,b.south);map.fillStyle=c;map.fillRect(x,y,xx-x,yy-y);};
    for(const b of [...wlBounds,...hkBounds])fill(b,'#9fb58d');
    fill({left:18,right:185,north:3180,south:3910},'#c8b487');
    for(const b of [...wlWater,...hkWater])fill(b,'#508a9b');
    for(const b of [...wlBridges,...hkBridges,hkPier,hkPierHead])fill(b,'#c6b7a5');
    for(const b of [hkStrand,hkFort,hkHavenPlaza,hkFerryArea,hkBarrierArea])fill(b,'#d4b8ac');
    map.lineCap='round';map.lineJoin='round';
    const stroke=(path,width,color)=>{map.beginPath();map.moveTo(...project(...path[0]));for(const p of path.slice(1))map.lineTo(...project(...p));map.strokeStyle=color;map.lineWidth=width;map.stroke();};
    stroke(wlLoopPath,1.6,'#f3d37e');for(const path of hkRoadPaths)stroke(path,1.1,'#d1d2bc');
    stroke(tour?hkTourPath:hkLoopPath,4.7,'#667989');stroke(tour?hkTourPath:hkLoopPath,2,'#83b8f1');
    for(const path of hkMetroSections)stroke(path,1.9,'#ffe7a2');stroke(hkBarrierGates.map(g=>[g.x,g.z]),1.9,'#ffe7a2');
    stroke(Array.from({length:73},(_,i)=>hkPump.point(i*tau/72)),1.6,'#83efd0');
    for(const {spawn:{x,z}} of Object.values(hkSpots)){const [xx,yy]=project(x,z);map.fillStyle='#fff0c8';map.beginPath();map.arc(xx,yy,1.7,0,tau);map.fill();}
    map.font='8px system-ui';map.fillStyle='#fff2d6';map.textAlign='center';
    const labels=tour?[[230,2410,'MONSTER'],[105,2535,'TER HEIJDE'],[230,2790,'GRAVENZANDE'],[80,3180,'HOEK'],[95,3580,'STRAND'],[-200,4079,'PIER']]:[[95,3580,'STRAND'],[300,3475,'PUMP'],[245,3805,'FORT'],[395,3990,'BERGHAVEN'],[565,3920,'METRO'],[1000,4045,'MAESLANT'],[-200,4079,'PIER']];
    for(const [x,z,name] of labels){const [xx,yy]=project(x,z);map.fillText(name,xx,yy-5);}
  };
  drawMap(hkMap,hkMapPoint,false);drawMap(hkTourMap,hkTourMapPoint,true);
}
















const desktop=window.skaterrDesktop===true?window.chrome?.webview:null;
const updates=setupUpdates();
function setupUpdates(){
  const button=$('game-update'),current=document.documentElement.dataset.version;
  const onPages=location.origin==='https://rpg86x.github.io'&&location.pathname.startsWith('/Skaterr-Play/');
  const status=$('update-status');
  status.hidden=!(desktop||onPages);
  status.textContent='Checking GitHub for updates…';
  const progress=document.createElement('dialog');
  progress.id='installing';
  progress.textContent='Updating SkaterR… The game will restart.';
  progress.addEventListener('cancel',e=>e.preventDefault());
  document.body.append(progress);
  window.addEventListener('keydown',e=>{
    if(progress.open){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  function offer(version,error=false){
    if(progress.open)progress.close();
    status.textContent='SkaterR '+version+' available · Update from the main menu';
    button.hidden=false;
    button.toggleAttribute('data-error',error);
    button.querySelector('span').textContent=error?'Update failed · Retry':'Update now';
    button.querySelector('kbd').textContent=version;
    button.title='Install SkaterR '+version+' and restart. The current ride will end.';
    button.onclick=()=>{
      if(active||progress.open)return;
      if(desktop){
        progress.showModal();
        desktop.postMessage('install-update');
      }else{
        const url=new URL('index.html',location.href);
        url.searchParams.set('v',version);
        location.replace(url.href);
      }
    };
  }
  if(desktop){
    desktop.addEventListener('message',({data})=>{
      if(data?.kind==='update')offer(data.version,data.failed);
      if(data?.kind==='update-current')status.textContent='SkaterR '+current+' · Up to date';
      if(data?.kind==='update-offline')status.textContent='Update check unavailable · Check your connection and GitHub CLI sign-in.';
    });
  }else if(onPages){
    // Check the deployed page, never a build that is still publishing.
    const check=async()=>{
      try{
        const url=new URL('index.html',location.href);
        url.searchParams.set('check',Date.now());
        const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(10000)});
        if(!response.ok)throw Error();
        const next=(await response.text()).match(/<html\b[^>]*data-version="(\d+\.\d+)"/)?.[1];
        if(!next)throw Error();
        const [a,b]=next.split('.').map(Number),[x,y]=current.split('.').map(Number);
        if(a>x||a===x&&b>y)offer(next);
        else status.textContent='SkaterR '+current+' · Up to date';
      }catch{status.textContent='Update check unavailable · Try again when online.';}
    };
    check();
    window.addEventListener('online',check);
  }
  return progress;
}
const nativeEdges=new Map(), nativeAlternateEdges=new Map();
const defaultTouch=!desktop&&matchMedia('(pointer:coarse)').matches;
let inputMode='auto', touchMode=defaultTouch;
const controllerRiding=()=>inputMode==='auto'||inputMode==='controller';
const controllerHints=()=>inputMode==='controller'||(inputMode==='auto'&&padIndex!==null);
const touchHeld=new Map(), touchPressed=new Map();
const recordPress=(presses,action)=>presses.set(action,(presses.get(action)??0)+1);
function heldTouch(action){
  for(const button of touchHeld.values()) if(button.dataset.ride===action) return true;
  return false;
}
function releaseTouch(pointer){
  const button=touchHeld.get(pointer);
  if(!button) return;
  touchHeld.delete(pointer);
  if(!heldTouch(button.dataset.ride)) button.removeAttribute('data-held');
}
function clearTouch(){
  for(const pointer of touchHeld.keys()) releaseTouch(pointer);
  touchPressed.clear();
}
for(const button of $('touch-controls').querySelectorAll('button')){
  button.addEventListener('pointerdown',event=>{
    if(!active||!touchMode||duelRun&&!duelRun.bot) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    touchHeld.set(event.pointerId,button);
    recordPress(touchPressed,button.dataset.ride);
    button.setAttribute('data-held','');
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    button.addEventListener(type,event=>releaseTouch(event.pointerId));
  }
}
function refreshTouchControls(){
  const solo=Boolean(duelRun?.bot);
  const enabled=touchMode&&(!duelRun||solo);
  const panel=$('touch-controls'), parent=$(solo?'duel-hud':'hud');
  if(panel.parentElement!==parent) parent.append(panel);
  panel.querySelector('[data-ride="kickflip"] span').textContent=solo&&duelRun.rules.snow?'Throw':'Flip';
  if(solo) panel.removeAttribute('data-grinding');
  document.body.classList.toggle('touch-layout',enabled);
  panel.hidden=!enabled;
}
function setKeyboardHelp(open){
  $('keyboard-help').hidden=!open;
  $('keyboard-info').setAttribute('aria-expanded',String(open));
}
function setInputMode(){
  inputMode=$('input-mode').value;
  $('keyboard-info').hidden=inputMode!=='keyboard';
  if(inputMode!=='keyboard') setKeyboardHelp(false);
  touchMode=inputMode==='touch'||(inputMode==='auto'&&defaultTouch);
  keys.clear();
  pressed.clear();
  nativeEdges.clear();
  nativeAlternateEdges.clear();
  clearTouch();
  duelPadSlots=null;
  refreshTouchControls();
  saveSetting('inputMode',inputMode);
}
let nativePad=null, nativeAlternatePad=null;
if(desktop){
  const masks=[0x1000,0x2000,0x4000,0x8000,0x100,0x200,0,0,0x20,0x10,0x40,0x80,1,2,4,8];
  const stick=n=>n/(n<0?32768:32767);
  desktop.addEventListener('message',({data})=>{
    if(data?.kind==='window-deactivated'){suspendRide();return;}
    if(data?.kind!=='xinput'&&data?.kind!=='xinput-second') return;
    const secondary=data.kind==='xinput-second', edges=secondary?nativeAlternateEdges:nativeEdges;
    if(!data.state){
      if(secondary) nativeAlternatePad=null;
      else nativePad=null;
      edges.clear();
      return;
    }
    const [mask,lt,rt,lx,ly,rx,ry]=data.state;
    const buttons=masks.map(bit=>{
      const pressed=Boolean(mask&bit);
      return {pressed,value:Number(pressed)};
    });
    buttons[6]={pressed:lt>30,value:lt>30?lt/255:0};
    buttons[7]={pressed:rt>30,value:rt>30?rt/255:0};
    const index=data.slot??(secondary?1:0), previous=secondary?nativeAlternatePad:nativePad;
    if(previous?.index===index){
      for(let i=0;i<buttons.length;i++){
        if(buttons[i].pressed&&!previous.buttons[i].pressed) recordPress(edges,i);
      }
    }else{
      edges.clear();
      if(!secondary) previousButtons=buttons.map(button=>button.pressed);
    }
    const pad={index,buttons,axes:[stick(lx),-stick(ly),stick(rx),-stick(ry)]};
    if(secondary) nativeAlternatePad=pad;
    else nativePad=pad;
  });
  $('fullscreen').hidden=false;
  $('vibration-control').hidden=false;
  $('fullscreen').addEventListener('click',()=>desktop.postMessage('toggle-fullscreen'));
}
let active=false, started=false, time=0, accumulator=0, last=performance.now();
let menuNavigation=false, menuStickReady=true, menuDirection=0, menuRepeatAt=0;
let orbit=0, orbitPitch=0, best=0, quality='medium';
let lastDraw=0,lastHud=-Infinity;
const graphicsBudget=new GraphicsBudget();
const renderPreset=()=>quality==='auto'?graphicsBudget.preset:quality;
let soundLevel='full', musicEnabled=true, trackNoticeUntil=0;
let vibration=true;
const vibrationCues=new Set(['pop','land','rail','bail']);
let stickLayout='standard', cameraFollow='chase', cameraY='normal';
let sceneLight='sunset';
let riderKit='rhino', gearPreview=false, previewSince=0;
const sound=new SkateSound(index=>{
  $('music-track').value=String(index);
  saveSetting('musicTrack',soundtrack[index].id);
  trackNoticeUntil=time+3.8;
});
let renderer, world, sceneWorld, pumpWorld, yantaiWorld, tramWorld, session, freeRide, yantaiFree, tramFreeRide, models, gates, railGuide, camera;
let duindorpWorld, duindorpFree;
let timedRun=null, practiceRun=null, duelRun=null;
let flagPark=null, snowPark=null;
let ghost=null;
let duelCameras=[null,null];
let duelPadSlots=null, duelControllers=[false,false];
let arenaRide=null;
let freeStartSpot='plaza';
let yantaiStartSpot='entrance';
let duindorpStartSpot='harbor';
const clearedInput={jump:false,jumpCount:0,pushPress:0,brakePress:0,pumpPress:false,grindTap:false,throwTap:false,flip:null,reset:false};
const pending={...clearedInput};
const duelPending=[{...clearedInput},{...clearedInput}];

function queueInput(target,input){
  target.jump ||= input.jump;
  target.jumpCount+=input.jumpCount??0;
  target.pushPress+=input.pushPress??0;
  target.brakePress+=input.brakePress??0;
  target.pumpPress ||= input.pumpPress;
  target.grindTap ||= input.grindTap;
  target.throwTap ||= Boolean(input.throw);
  target.reset ||= input.reset;
  target.flip ||= input.flip;
}

function readSetting(key,fallback){
  try{return localStorage.getItem('skaterr3.'+key)??fallback;}catch{return fallback;}
}
function saveSetting(key,value){
  try{localStorage.setItem('skaterr3.'+key,String(value));}catch{/* Private browser sessions can disable storage. */}
}
const courseRecords=Object.fromEntries(Object.keys(timedCourses).map(course=>
  [course,Math.max(0,Number(readSetting('record.'+course,0))||0)]));
let arenaBest=Math.max(0,Number(readSetting('record.pumpArena',0))||0);
let yantaiBest=Math.max(0,Number(readSetting('best.yantai',0))||0);
let duindorpBest=Math.max(0,Number(readSetting('best.duindorp',0))||0);
let tramFreeBest=Math.max(0,Number(readSetting('best.tramFree',0))||0);
const lapSeconds=milliseconds=>milliseconds?(milliseconds/1000).toFixed(2)+' s':'—';
function loadSkills(){
  try{return new SkillBook(JSON.parse(readSetting('skills','{}')));}
  catch{return new SkillBook();}
}
const skills=loadSkills(), readBanks=new WeakMap(), skillRows=new Map();
let skillNotice='',skillNoticeUntil=0;
function refreshSkills(){
  $('skill-count').textContent=skills.earned.size+' / '+skillGoals.length;
  for(const [id,row] of skillRows) row.toggleAttribute('data-earned',skills.earned.has(id));
}
function updateSkills(change){
  const earnedBefore=new Set(skills.earned);
  if(!change()) return;
  saveSetting('skills',JSON.stringify(skills.snapshot()));
  const awarded=skillGoals.filter(goal=>skills.earned.has(goal.id)&&!earnedBefore.has(goal.id));
  if(awarded.length){
    skillNotice='Skill earned · '+awarded.map(goal=>goal.name).join(' + ');
    skillNoticeUntil=time+3.1;
  }
  refreshSkills();
}
function checkRideSkills(){
  const district=world.district(session.x,session.z),bank=session.lastBank;
  if([1,2,3,4].includes(district)&&!skills.visited.has(district)) updateSkills(()=>skills.visit(district));
  if(bank&&readBanks.get(session)!==bank){
    readBanks.set(session,bank);
    updateSkills(()=>skills.bank(bank));
  }
}
function displayRecord(course,record){
  const rules=timedCourses[course];
  if(rules?.bowl) return record?(record/100).toFixed(2)+' m':'—';
  return rules?.par||rules?.combo ? lapSeconds(record) : record.toLocaleString();
}
function timeResult(run){
  if(!run.result){
    if((run.rules.hoekMetro||run.rules.hoekBarrier)&&run.passed===run.goal) return 'Hoek finish · Grind distance '+Math.floor(run.grindDistance)+' / '+run.rules.minGrindDistance+' m';
    if(run.rules.westlandRoof&&run.passed===run.goal) return 'Greenhouse finish · Grind distance '+Math.floor(run.grindDistance)+' / '+run.rules.minGrindDistance+' m';
    if(run.rules.wassCoaster&&run.passed===run.goal) return 'Coaster finish · Grind distance '+Math.floor(run.grindDistance)+' / '+run.rules.minGrindDistance+' m';
    if(run.rules.leidsGrind&&run.passed===run.goal) return 'Vliet finish · Grind distance '+Math.floor(run.grindDistance)+' / '+run.rules.minGrindDistance+' m';
    if((run.rules.delftRoof||run.rules.delftVliet)&&run.passed===run.goal) return 'Delft finish · Grind distance '+Math.floor(run.grindDistance)+' / '+run.rules.minGrindDistance+' m';
    if(run.rules.rijswijkTram&&run.passed===run.goal) return 'Rijswijk finish · Grind distance '+Math.floor(run.grindDistance)+' / '+run.rules.minGrindDistance+' m';
    if(run.rules.schenk&&run.passed===run.goal) return 'Viaduct finish · Grind distance '+Math.floor(run.grindDistance)+' / '+run.rules.minGrindDistance+' m';
    if(run.rules.zkdRoof&&run.passed===run.goal) return 'Rooftop finish · Grind distance '+Math.floor(run.grindDistance)+' / '+run.rules.minGrindDistance+' m';
    if(run.rules.wateringGrind&&run.passed===run.goal) return 'Erasmusweg finish · Grind distance '+Math.floor(run.grindDistance)+' / '+run.rules.minGrindDistance+' m';
    if(run.rules.segbroekGrind&&run.passed===run.goal) return 'Tramroute finish · Grind distance '+Math.floor(run.grindDistance)+' / '+run.rules.minGrindDistance+' m';
    if(run.rules.tunnel&&run.passed===run.goal) return 'Tunnel exit · Grind distance '+Math.floor(run.grindDistance)+' / '+run.rules.minGrindDistance+' m';
    if(run.rules.tram&&run.passed===run.goal){
      return 'Centraal reached · Grind distance '+Math.floor(run.grindDistance)+' / '+run.rules.minGrindDistance+' m';
    }
    if(run.rules.minPumps){
      const finish=run.passed===run.goal?'Lap complete':'Time expired';
      return finish+' · '+run.cleanPumps+' / '+run.rules.minPumps+' clean pumps';
    }
    if(run.rules.finishDistance) return 'Time expired · finish line still ahead';
    const unit=run.rules.gates?' gates':run.rules.laps?' laps':' tricks';
    return 'Time expired · '+run.passed+'/'+run.goal+unit;
  }
  const place=run.rules.par.findIndex(seconds=>run.result<=seconds*1000);
  const medal=['Gold','Silver','Bronze'][place];
  return run.rules.name+' · '+displayRecord(run.course,run.result)+(medal?' · '+medal:'');
}
function padAtFrame(){
  if(desktop){
    padIndex=nativePad?.index??null;
    alternatePad=nativeAlternatePad;
    return nativePad;
  }
  const pads=Array.from(navigator.getGamepads?.()??[]);
  let pad=pads[padIndex];
  if(!pad){
    pad=pads.find(p=>p?.connected&&p.mapping==='standard');
    if(pad) previousButtons=[];
  }
  padIndex=pad?.index??null;
  const second=pads.find(candidate=>candidate?.connected&&candidate.mapping==='standard'&&candidate.index!==padIndex);
  if(second?.index!==alternatePad?.index) previousAlternateButtons=Array.from(second?.buttons??[],button=>button.pressed);
  alternatePad=second??null;
  return pad;
}
function axis(value=0){
  return Math.abs(value)<.17?0:Math.sign(value)*(Math.abs(value)-.17)/.83;
}
const duelKeyboards=[
  {up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',jump:'KeyW',altJump:'Space',flip:'KeyA',shuv:'KeyD',
    grind:'KeyS',manual:'KeyM',reset:'KeyR'},
  {up:'KeyI',down:'KeyK',left:'KeyJ',right:'KeyL',jump:'KeyU',flip:'KeyO',shuv:'KeyP',
    grind:'KeyH',manual:'Semicolon',reset:'KeyY'}
];
function duelKeyboard(layout){
  const jumpCount=Math.max(pressed.get(layout.jump)??0,pressed.get(layout.altJump)??0);
  const snow=duelRun.rules.snow;
  return {
    push:Number(keys.has(layout.up)),brake:Number(keys.has(layout.down)),
    pushPress:pressed.get(layout.up)??0,brakePress:pressed.get(layout.down)??0,
    steer:Number(keys.has(layout.right))-Number(keys.has(layout.left)),jump:jumpCount>0,jumpCount,
    throw:snow&&(keys.has(layout.flip)||pressed.has(layout.flip)),
    flip:!snow&&pressed.has(layout.flip)?'Kickflip':pressed.has(layout.shuv)?'Shuv-it':null,
    grind:keys.has(layout.grind),grindTap:pressed.has(layout.grind),
    manual:keys.has(layout.manual),reset:pressed.has(layout.reset)
  };
}
function duelGamepad(pad,count){
  const buttons=pad.buttons, steerAxis=stickLayout==='southpaw'?2:0;
  const snow=duelRun.rules.snow;
  return {
    push:buttons[7]?.value??0,brake:buttons[6]?.value??0,pushPress:count(7),brakePress:count(6),
    steer:axis(pad.axes[steerAxis]),jump:count(0)>0,jumpCount:count(0),
    throw:snow&&(buttons[2]?.pressed||count(2)>0),
    flip:!snow&&count(2)>0?'Kickflip':count(1)>0?'Shuv-it':null,
    grind:Boolean(buttons[3]?.pressed),manual:Boolean(buttons[5]?.pressed),reset:count(8)>0
  };
}
function sampleInput(){
  const pad=padAtFrame();
  const buttons=pad?.buttons??[];
  const down=index=>Boolean(buttons[index]?.pressed);
  const edgeCount=index=>desktop?(nativeEdges.get(index)??0):Number(down(index)&&!previousButtons[index]);
  const edge=index=>edgeCount(index)>0;
  const ridePad=controllerRiding()?pad:null;
  const rideDown=index=>Boolean(ridePad?.buttons[index]?.pressed);
  const rideEdge=index=>ridePad?edgeCount(index):0;
  const keyboard=inputMode==='auto'||inputMode==='keyboard';
  const keyDown=code=>keyboard&&keys.has(code);
  const keyCount=code=>keyboard?(pressed.get(code)??0):0;
  const keyEdge=code=>keyCount(code)>0;
  const touchCount=action=>touchPressed.get(action)??0;
  const jumpCount=Math.max(keyCount('KeyW'),keyCount('Space'),rideEdge(0),touchCount('jump'));
  const vibrationChord=desktop&&down(4)&&down(5)&&(edge(4)||edge(5));
  const steerAxis=stickLayout==='southpaw'?2:0;
  const cameraAxis=stickLayout==='southpaw'?0:2;
  let flip=null;
  if(keyEdge('KeyU')||(rideDown(4)&&rideEdge(2))) flip='Heelflip';
  else if(keyEdge('KeyI')||(rideDown(4)&&rideEdge(1))) flip='360 Shuv-it';
  else if(keyEdge('KeyA')||keyEdge('KeyJ')||rideEdge(2)||touchCount('kickflip')) flip='Kickflip';
  else if(keyEdge('KeyD')||keyEdge('KeyK')||rideEdge(1)||touchCount('shuv')) flip='Shuv-it';
  const command={
    push:Math.max(keyDown('ArrowUp')||heldTouch('push')?1:0,ridePad?.buttons[7]?.value??0),
    brake:Math.max(keyDown('ArrowDown')||heldTouch('brake')?1:0,ridePad?.buttons[6]?.value??0),
    pushPress:Math.max(keyCount('ArrowUp'),rideEdge(7),touchCount('push')),
    brakePress:Math.max(keyCount('ArrowDown'),rideEdge(6),touchCount('brake')),
    steer:clamp(Number(keyDown('ArrowRight')||heldTouch('right'))-
      Number(keyDown('ArrowLeft')||heldTouch('left'))+axis(ridePad?.axes[steerAxis]),-1,1),
    look:Number(keyDown('KeyE'))-Number(keyDown('KeyQ'))+axis(ridePad?.axes[cameraAxis]),
    pitch:axis(ridePad?.axes[cameraAxis+1])*(cameraY==='inverted'?-1:1),
    jump:jumpCount>0,
    jumpCount,
    flip,
    grind:keyDown('KeyS')||keyDown('KeyL')||rideDown(3)||heldTouch('grind'),
    grindTap:keyEdge('KeyS')||touchPressed.has('grind'),
    manual:keyDown('KeyM')||keyDown('KeyN')||rideDown(5),
    dance:keyDown('KeyH')||(rideDown(4)&&rideDown(5)),
    nose:keyDown('KeyN')||axis(ridePad?.axes[steerAxis+1])<-.46,
    grab:keyDown('KeyG')||rideDown(6),
    pump:keyDown('KeyC')||rideDown(4),
    pumpPress:keyEdge('KeyC')||rideEdge(4)>0,
    reset:keyEdge('KeyR')||rideEdge(8)>0||touchPressed.has('reset'),
    pause:pressed.has('Escape')||edge(9),
    start:edge(0)||edge(9),
    menuConfirm:edge(0),
    menuContinue:edge(9),
    menuX:pad?.axes[2]??0,
    menuY:pad?.axes[3]??0,
    menuBoard:edge(14)?-1:edge(15)?1:0,
    menuQuality:edge(12)?-1:edge(13)?1:0,
    menuSteering:vibrationChord?0:edge(4)?-1:edge(5)?1:0,
    menuVibration:vibrationChord,
    menuSound:edge(6)?-1:edge(7)?1:0,
    menuRide:edge(8),
    menuRestart:edge(2),
    menuLayout:edge(3),
    menuCamera:edge(1),
    menuPitch:edge(11),
    menuSpot:edge(10)
  };
  if(active&&duelRun?.bot){
    // The human always rides as Tidal. No keyboard or controller is bound to the CPU.
    duelPadSlots=[ridePad?.index??null,null];
    duelControllers=[Boolean(ridePad),false];
    const human=ridePad?duelGamepad(ridePad,edgeCount):duelKeyboard(duelKeyboards[0]);
    if(touchMode&&!ridePad){
      Object.assign(human,{push:command.push,brake:command.brake,steer:command.steer,
        pushPress:command.pushPress,brakePress:command.brakePress,grind:command.grind,
        grindTap:command.grindTap,reset:command.reset,flip:command.flip});
      if(duelRun.rules.snow){
        human.throw=human.throw||heldTouch('kickflip')||touchCount('kickflip')>0;
        if(human.flip==='Kickflip') human.flip=null;
      }
    }
    if(!ridePad){
      human.jumpCount=Math.max(jumpCount,human.jumpCount);
      human.jump=human.jumpCount>0;
    }
    command.duel=[human,{}];
  }else if(active&&duelRun){
    // Keep a connected pad on its rider, even when the OS changes which pad is primary.
    const first=pad?.index??null, second=alternatePad?.index??null;
    const connected=slot=>slot!==null&&(slot===first||slot===second);
    if(!duelPadSlots||!duelPadSlots.some(connected)){
      duelPadSlots=first!==null&&second!==null&&first!==second?[first,second]:[null,first??second];
    }else{
      const vacant=duelPadSlots.findIndex(slot=>!connected(slot));
      if(vacant>=0) duelPadSlots[vacant]=[first,second].find(slot=>connected(slot)&&!duelPadSlots.includes(slot))??null;
    }
    const alternateCount=index=>desktop?(nativeAlternateEdges.get(index)??0):
      Number(Boolean(alternatePad?.buttons[index]?.pressed)&&!previousAlternateButtons[index]);
    if((duelRun.rules.capture||duelRun.rules.snow)&&alternateCount(9)) command.pause=true;
    command.duel=duelPadSlots.map((assigned,index)=>{
      const playerPad=pad?.index===assigned?pad:alternatePad?.index===assigned?alternatePad:null;
      duelControllers[index]=inputMode!=='keyboard'&&Boolean(playerPad);
      return duelControllers[index]?duelGamepad(playerPad,playerPad===pad?edgeCount:alternateCount):duelKeyboard(duelKeyboards[index]);
    });
  }
  previousButtons=Array.from(buttons,button=>button.pressed);
  previousAlternateButtons=Array.from(alternatePad?.buttons??[],button=>button.pressed);
  nativeEdges.clear();
  nativeAlternateEdges.clear();
  pressed.clear();
  touchPressed.clear();
  const selectedDuel=timedCourses[$('ride-mode').value]?.localDuel;
  const current=$('ride-mode').value;
  const solo=duelRun?.course===current&&duelRun.bot;
  const label=solo?'Solo vs AI · '+battleLevel(duelRun.difficulty)+' · '+(ridePad?'Xbox':touchMode?'Touch':'Keyboard'):
    timedCourses[current]?.snow?
    (inputMode==='keyboard'||!pad?'P1 Arrows · A Throw   /   P2 IJKL · O Throw':alternatePad?'Xbox · X Throw · A Ollie · Y Grind':'P1 A Throw · P2 Xbox X Throw'):
    inputMode==='keyboard'?(selectedDuel?'P2 IJKL ride · U Ollie · O Flip · P Shuv · H Grind · Y Reset':
    'Keyboard · Arrow keys to ride · W A S D for tricks'):
    inputMode==='controller'&&!pad&&!selectedDuel?'Connect a controller · Change Controls to use the keyboard':
    inputMode==='touch'&&!selectedDuel?'Touch · On-screen ride buttons':
    selectedDuel?(pad&&alternatePad&&pad.index!==alternatePad.index?'Two Xbox controllers ready':
    pad?'P1 keyboard · P2 Xbox':'P2 IJKL ride · U Ollie · O Flip · P Shuv · H Grind · Y Reset'):
    pad?(menuNavigation?'D-pad Browse / Change · A Select · B Back · Menu Ride':
    'A Ride · Right stick Browse settings · View Ride mode'):
    touchMode?'Touch controls ready':'Arrow keys to ride · W A S D for tricks';
  if($('pad').textContent!==label) $('pad').textContent=label;
  $('overlay').toggleAttribute('data-gamepad',Boolean(pad)&&inputMode!=='keyboard');
  return command;
}

function setMenuNavigation(enabled){
  if(menuNavigation===enabled) return;
  menuNavigation=enabled;
  $('overlay').toggleAttribute('data-pad-nav',enabled);
  if(!enabled) menuDirection=0;
}

function browsePauseMenu(input){
  if(padIndex===null){
    setMenuNavigation(false);
    return false;
  }
  const vertical=Math.abs(input.menuY)>.60?Math.sign(input.menuY):0;
  const horizontal=Math.abs(input.menuX)>.60?Math.sign(input.menuX):0;
  if(!vertical) menuStickReady=true;
  if(!menuNavigation&&(!vertical||!menuStickReady)) return false;
  setMenuNavigation(true);
  if(input.menuContinue){setActive(true);return true;}
  if(input.menuCamera){
    if($('overlay').hasAttribute('data-setup')) setSetup(false);
    setMenuNavigation(false);
    menuStickReady=!vertical;
    $('play').focus();
    return true;
  }
  const direction=vertical?vertical*2:horizontal;
  const analogStep=direction!==0&&(direction!==menuDirection||time>=menuRepeatAt);
  if(direction!==menuDirection) menuRepeatAt=time+.34;
  else if(analogStep) menuRepeatAt=time+.15;
  menuDirection=direction;
  const move=input.menuQuality||(analogStep?vertical:0);
  const change=input.menuBoard||(analogStep&&!vertical?horizontal:0);
  if(move<0&&document.activeElement===$('play')&&!$('overlay').hasAttribute('data-setup')){
    setSetup(true);
    $('gear-view').focus();
    return true;
  }
  const items=Array.from($('overlay').querySelectorAll('select,button,summary'))
    .filter(item=>!item.disabled&&item.getClientRects().length);
  const focused=items.indexOf(document.activeElement);
  if(move&&items.length){
    const index=focused<0?(move<0?items.length-1:0):(focused+move+items.length)%items.length;
    items[index].focus({preventScroll:true});
    items[index].scrollIntoView({block:'nearest',inline:'nearest'});
  }else if(focused>=0){
    const item=items[focused];
    if(item instanceof HTMLSelectElement&&(change||input.menuConfirm)&&item.length){
      item.selectedIndex=(item.selectedIndex+item.length+(change||1))%item.length;
      item.dispatchEvent(new Event('change'));
    }else if(input.menuConfirm) item.click();
  }
  return true;
}

function updateSetting(preview=true){
  const selectedBoard=$('board').value, spec=boards[selectedBoard];
  const changedBoard=session.board!==selectedBoard, selectedKit=$('rider-kit').value;
  const changedKit=riderKit!==selectedKit;
  if(changedBoard){
    session.carveSide=0;
    session.carveAge=0;
    session.dance=null;
    session.danceLatch=false;
  }
  session.board=selectedBoard;
  session.speed=Math.min(session.speed,session.topSpeed);
  $('board-note').textContent=spec.note;
  $('board-speed').value=spec.max;
  $('board-speed').title=Math.round(spec.max*3.6)+' km/h';
  $('board-turn').value=spec.turn;
  $('board-pop').value=spec.jump;
  quality=$('quality').value;
  session.steering=$('steering').value;
  soundLevel=$('sound-level').value;
  musicEnabled=$('music-level').value==='on';
  sound.setVolumes(Number($('wheel-volume').value)/100,Number($('music-volume').value)/100);
  sound.setTrack(Number($('music-track').value));
  stickLayout=$('stick-layout').value;
  cameraFollow=$('camera-follow').value;
  cameraY=$('camera-y').value;
  sceneLight=$('scene-light').value;
  riderKit=selectedKit;
  riderPicker.sync(riderKit);
  vibration=$('vibration').value==='on';
  saveSetting('board',session.board);
  saveSetting('quality',quality);
  saveSetting('steering',session.steering);
  saveSetting('sound',soundLevel);
  saveSetting('music',musicEnabled?'on':'off');
  saveSetting('wheel-volume',$('wheel-volume').value);
  saveSetting('music-volume',$('music-volume').value);
  saveSetting('stickLayout',stickLayout);
  saveSetting('cameraFollow',cameraFollow);
  saveSetting('cameraY',cameraY);
  saveSetting('lighting',sceneLight);
  saveSetting('riderKit',riderKit);
  if(desktop) saveSetting('vibration',vibration?'on':'off');
  if(!active&&preview&&(changedBoard||changedKit)) setGearPreview(true);
}
function setGearPreview(show){
  if(show&&!$('overlay').hasAttribute('data-setup')) setSetup(true);
  if(gearPreview&&!show) camera=null;
  gearPreview=show;
  previewSince=time;
  $('gear-view').textContent=show?'Close gear view':'Inspect gear';
  $('gear-view').setAttribute('aria-pressed',String(show));
}
function gearCamera(rider){
  const angle=rider.heading+1.24+(time-previewSince)*.62;
  const eye=[rider.x-Math.sin(angle)*3.05,rider.y+1.74,rider.z+Math.cos(angle)*3.05];
  eye[1]=Math.max(eye[1],sceneWorld.surface(eye[0],eye[2])+1.13);
  return {eye:clearCamera(rider,eye),target:[rider.x,rider.y+.84,rider.z]};
}
const tramCameraBody=[{x:0,z:0,w:2.4,d:6.8,base:.13,top:tramRoofHeight}];
function tramCameraClearance(traffic,anchor,eye){
  if(!traffic?.cars.length||Math.min(anchor[1],eye[1])>=tramRoofHeight+.12) return 1;
  const reach=tramHalfLength+1+Math.hypot(eye[0]-anchor[0],eye[2]-anchor[2]);
  let clear=1;
  for(const car of traffic.cars){
    const center=tramPartPose(car,0);
    if(Math.hypot(anchor[0]-center.x,anchor[2]-center.z)>reach) continue;
    for(const offset of tramPartOffsets){
      const {x,z,heading}=tramPartPose(car,offset);
      const sin=Math.sin(heading),cos=Math.cos(heading);
      const local=([px,y,pz])=>{
        const dx=px-x,dz=pz-z;
        return [dx*cos+dz*sin,y,dx*sin-dz*cos];
      };
      clear=Math.min(clear,cameraClearance(local(anchor),local(eye),tramCameraBody));
    }
  }
  return clear;
}
function clearCamera(rider,eye){
  const anchor=[rider.x,rider.y+1.18,rider.z];
  const solidClear=cameraClearance(anchor,eye,sceneWorld.cameraSolids(anchor,eye));
  const clear=sceneWorld.tram?Math.min(solidClear,tramCameraClearance(rider.tramTraffic,anchor,eye)):solidClear;
  return clear===1?eye:anchor.map((value,i)=>lerp(value,eye[i],clear));
}
function setSetup(open){
  $('overlay').toggleAttribute('data-setup',open);
  $('overlay').scrollTop=0;
  if(!open&&gearPreview) setGearPreview(false);
  if(!active) $(open?'setup-back':'play').focus({preventScroll:true});
}
const spotSelectors={free:'start-spot',duindorp:'duindorp-start-spot',yantai:'yantai-start-spot'};
function startDestination(mode,spot,options){
  const picker=$('ride-mode');
  if(!Array.from(picker.options).some(option=>option.value===mode)||rendererLost) return;
  if(spotSelectors[mode]){
    const field=$(spotSelectors[mode]);
    if(!Array.from(field.options).some(option=>option.value===spot)) return;
    field.value=spot;
    // Choosing the same spot explicitly also returns the rider to its spawn.
    if(mode==='free') freeStartSpot=null;
    if(mode==='duindorp') duindorpStartSpot=null;
    if(mode==='yantai') yantaiStartSpot=null;
  }
  picker.value=mode;
  if(mode==='tramFree') tramFreeRide=null;
  if(mode==='pump-arena') arenaRide=null;
  if(timedRun?.course===mode) timedRun=null;
  if(duelRun?.course===mode) duelRun=null;
  setActive(true,options);
}
function openMap(){
  if(rendererLost||travelAtlas.isOpen||raceHub.isOpen||flagLobby.isOpen||weatherGods.isOpen||!session) return;
  if(active) setActive(false);
  const mode=$('ride-mode').value;
  const spot=spotSelectors[mode]?$(spotSelectors[mode]).value:null;
  keys.clear();
  pressed.clear();
  travelAtlas.open({mode,spot,onTravel:startDestination});
}
function refreshGhostMenu(course,run){
  $('ghost-control').hidden=!GhostRace.supports(timedCourses[course]);
  const summary=$('ghost-result');
  summary.hidden=true;
  if(!ghost||ghost.run!==run||!run.finished||!run.result) return;
  const result=[];
  if(ghost.time) result.push((ghost.starter?'Team Rhino':'Ghost')+' · '+formatSplit(run.result-ghost.time));
  if(ghost.saved) result.push(ghost.persistent?'New ghost saved':'New ghost · this session only');
  if(ghost.unlocked) result.push('Phantom unlocked · Select it in Rider kit');
  else if(ghost.saved&&beatsTeam(course,run.result)) result.push('★ Team Rhino beaten');
  summary.textContent=result.join('   /   ');
  summary.hidden=!result.length;
}
const cheatCourses=new Set(['free','yantai','duindorp','tramFree']);
function currentCheats(){
  return Object.fromEntries(QuickCheats.entries.map(([id])=>[id,$('cheat-'+id).value==='on']));
}
let resumeAfterCheats=false;
const riderPicker=new RiderPicker();
const quickCheats=new QuickCheats({
  open(){
    if(!session||rendererLost||riderPicker.isOpen||weatherGods.isOpen||raceHub.isOpen||flagLobby.isOpen||travelAtlas.isOpen)return;
    const free=cheatCourses.has($('ride-mode').value);
    if(active&&!free)return;
    resumeAfterCheats=active;
    suspendRide();
    return {flags:currentCheats(),resume:resumeAfterCheats,note:free?
      'Two jumps are standard. Turning off all cheats restores your original position and score.':
      'Settings apply to your next free ride only. Challenges and races stay cheat-free.'};
  },
  change(flags){
    for(const [id,value] of Object.entries(flags))$('cheat-'+id).value=value?'on':'off';
  },
  close(){
    keys.clear();pressed.clear();
    if(resumeAfterCheats&&!rendererLost)setActive(true);
    resumeAfterCheats=false;
  }
});
function refreshRideMenu(){
  const course=$('ride-mode').value;
  const lesson=practiceCourses[course], combo=timedCourses[course]?.combo;
  const exploreTram=course==='tramFree';
  const tram=Boolean(exploreTram||timedCourses[course]?.tram||lesson?.tram||course==='free'&&freeRide?.world.tram||course==='duindorp'&&duindorpFree?.world.tram);
  $('cheats-menu').hidden=!cheatCourses.has(course);
  quickCheats.sync(currentCheats());
  $('tram-credit').hidden=!tram;
  const arena=course==='pump-arena';
  const duel=timedCourses[course]?.localDuel, chase=timedCourses[course]?.chase;
  const capture=timedCourses[course]?.capture, snow=timedCourses[course]?.snow;
  const battle=capture||snow;
  const exploreYantai=course==='yantai', inYantai=exploreYantai||timedCourses[course]?.yantai;
  const exploreDuindorp=course==='duindorp', inDuindorp=exploreDuindorp||timedCourses[course]?.duindorp||timedCourses[course]?.canal||timedCourses[course]?.forum;
  $('level-badge').textContent=snow?'FROST PARK':capture?'PIER ARENA':tram?'TRAM 9':inDuindorp?'LEVEL 4':inYantai?'LEVEL 3':arena||timedCourses[course]?.arena?'LEVEL 2':'LEVEL 1';
  const activeRun=timedRun??practiceRun;
  const selectedRun=duel?duelRun:activeRun;
  const run=selectedRun?.course===course?selectedRun:null;
  refreshGhostMenu(course,run);
  $('spot-control').hidden=course!=='free';
  $('yantai-spot-control').hidden=!exploreYantai;
  $('duindorp-spot-control').hidden=!exploreDuindorp;
  $('course-best').hidden=course==='free'||exploreYantai||exploreTram||duel;
  $('course-best-label').textContent=arena?'BEST LAP':lesson?'PRACTICE':combo?'LONGEST COMBO':exploreDuindorp?'BEST SCORE':'COURSE BEST';
  if(course!=='free'&&!exploreYantai&&!exploreTram&&!duel) $('course-best-value').textContent=arena?lapSeconds(arenaBest):exploreDuindorp?duindorpBest.toLocaleString():lesson?(skills.lessons.has(course)?'Completed':'New'):
    displayRecord(course,courseRecords[course]);
  $('restart-run').hidden=!run||run.finished;
  $('restart-run').firstChild.textContent=battle?'Restart match ':chase?'Restart chase ':duel?'Restart race ':lesson?'Restart practice ':combo?'Restart combo ':'Restart timed run ';
  const movingSpot=$('start-spot').value!==freeStartSpot;
  const caption=battle?(run?.finished?'Rematch':run?'Resume match':'Start match'):
    duel?(run?.finished?'Rematch':run?(chase?'Resume chase':'Resume race'):
    chase?'Start chase':'Start two-player race'):
    exploreYantai?($('yantai-start-spot').value!==yantaiStartSpot?'Ride this spot':yantaiFree?'Resume Phoenix Lake':'Explore Phoenix Lake'):
    exploreDuindorp?($('duindorp-start-spot').value!==duindorpStartSpot?'Ride this spot':duindorpFree?'Resume Duindorp':'Explore Duindorp'):
    exploreTram?(tramFreeRide?'Resume free ride':'Ride Tram 9'):
    arena?(arenaRide?'Resume pumptrack':'Start Level 2'):course==='free'?(movingSpot?'Ride this spot':started?'Resume ride':'Start riding'):
    lesson?(run?.finished?'Repeat practice':run?'Resume practice':'Start practice'):
    combo?(run?.finished?'Retry combo':run?'Resume combo':'Start challenge'):
    run?.finished?'Retry timed run':run?'Resume timed run':'Start timed run';
  const destination=spotSelectors[course]?$(spotSelectors[course]).selectedOptions[0]?.textContent:
    timedCourses[course]?.name??practiceCourses[course]?.name??$('ride-mode').selectedOptions[0]?.textContent;
  $('play').innerHTML=caption+' <span aria-hidden="true">↗</span><small></small>';
  $('play').querySelector('small').textContent=run?.bot?destination+' · AI '+battleLevel(run.difficulty):destination;
  $('menu-note').textContent=snow?'Line up your rival and hold Throw. First to 7 hits wins. Grind to reload faster. Double-tap brake to turn.':
    capture?'Steal the rival flag. Double-tap brake to turn back. Score at your base while your own flag is home.':
    chase?
    'Player 1 is the thief. Reach Carlton Beach through the gates in 65 seconds. Player 2 is the officer. Stay close to make the tag.':
    duel?(run?.finished?timedCourses[course].name:timedCourses[course].haagse?
    'Local split-screen race around The Hague. First across the finish and most trick points each earn a win.':
    'Local split-screen. Follow the gates to Carlton Beach. First to finish and most trick points each earn a win.'):
    exploreYantai?'Explore the lakeside dam, competition circuit, beginner area, and bowl, or choose a timed Yantai route.':
    exploreDuindorp?'Explore the coast and city. Yellow leads to Laakhavens and Binckhorst, blue to Haagse Markt, red to Hollands Spoor, orange to Meijendel and lime to Kijkduin.':
    exploreTram?'Ride or grind Tram 9 in either direction. Roll through the station or Zwarte Pad gates to continue in the open world.':
    arena?'Ride the closed circuit at your own pace. Tap Pump just after a crest to build speed and beat your lap time.':
    course==='free'?(started?'Ride paused. Change your setup or head back out.':
    'Ride the boulevard, then follow the dune path to the Tram 9 entrance at Zwarte Pad.'):
    lesson?(run?.finished?'Practice complete · '+(lesson.tram?(session.lastBank?.points??0).toLocaleString()+' points':lesson.name):
      run?'Practice paused · step '+(run.index+1):
      lesson.tram?'Start on a moving tram. Time the roof jump, double-ollie to the wire and bank the combo. Reset to try again.':
      course==='rail'?'Follow the painted arrows to the plaza rail. Grind to the end and roll away.':
      'Follow the prompts at your own pace.'):
    combo?(run?.finished?run.finishReason+' · '+lapSeconds(Math.round(run.elapsed*1000))+' · '+
      (run.result?run.links+' links'+(run.newRecord?' · New record':''):'Link a roof, wire and rail to set a best'):
      run?'Combo paused · '+lapSeconds(Math.round(run.elapsed*1000)):
      'Start on a moving tram. Use roofs, wires and the track in one combo. Switch surfaces every '+tramComboLinkSeconds+' seconds to keep it going.'):
    run?.finished?(run.rules.par?timeResult(run):run.rules.bowl?
      run.result?'Highest landed air · '+displayRecord(course,run.result):'No bowl air landed this run':
      run.rules.name+' · '+run.result.toLocaleString()+' points'):
    run?'Run paused · '+Math.ceil(run.remaining)+' seconds remaining':
    course==='tram9'?'Pass 12 stops and grind 200 m. Ride the wires to meet trams going both ways. Drop onto a roof and time your ollie as they pass.':
    course==='parkloop'?'Follow the paths around the pond. Ride through all 13 gates in order to set a time.':
    course==='bridgeDash'?'Cross four gates to set a time. Push straight through or ollie onto the low rail on the left.':
    course==='yantaiPavilion'?'Ride up the west ramp, brake for both terrace turns, and finish down the east ramp.':
    course==='duindorpLoop'?'Follow the gates from the harbour, past the neighbourhood and dunes, and back to the quay.':
    course==='canalLoop'?'Cross Duindorpdam, skate through Geuzenkwartier and return across Gemaalbrug. Pass each checkpoint to set a best time.':
    course==='forumLoop'?'Start at Museumplaza, race past World Forum and down Statenlaan to De Fred, then return to the museums.':
    course==='haagseLoop'?'Race a complete lap from Havenkade via the canal, museums, World Forum, the forest and Westbroekpark back to the harbour.':
    course==='cityLoop'?'Race from World Forum via Vredespaleis, Plein 1813, Archipelbuurt and Madurodam back through the forest.':
    course==='centerLoop'?'Start at Plein 1813, race around the Hofvijver past Binnenhof, Lange Voorhout and Malieveld, and return via Archipelbuurt.':
    course==='kijkduinLoop'?'Start at Nieboerweg, ride through Vogelwijk to Kijkduin and return by the rolling Westduinpark dune trail.':
    course==='hoodLoop'?'Race from Museumplaza through Duinoord and Zeeheldenkwartier to Binnenhof, then return via Plein 1813, Vredespaleis and World Forum.':
    course==='downtownLoop'?'Start at Binnenhof, ride through Noordeinde, Hofkwartier, Grote Kerk, Grote Markt and Spui to Centraal, then return via Malieveld and Hofvijver.':
    course==='royalLoop'?'Start near Centraal, ride through Beatrixkwartier and Bezuidenhout to Huis ten Bosch, then return via Haagse Bos, Benoordenhout and Koekamp.':
    course==='northDuneLoop'?'Follow the orange road from Zwarte Pad over the dunes to Meijendel, Clingendael and Haagse Bos, then return past the viewpoint.':
    course==='hsLoop'?'Race from Spui beneath the Chinatown gates, over Bierkade, down Stationsweg to Hollands Spoor and back via Huygenspark and Grote Marktstraat.':
    course==='marketLoop'?'Start at Hollands Spoor, cross Schilderswijk and the Haagse Markt, ride through Transvaal and return via the canal and Chinatown.':
    course==='hoekLoop'?'Race between Strand, Noorderpier, Berghaven, the Nieuwe Waterweg and the Maeslantkering district.':
    course==='hoekTour'?'Start in Monster, follow the Westland coast and finish on the Noorderpier in Hoek van Holland.':
    course==='hoekPierSprint'?'Cruise the Noorderpier to the beacon and finish line.':
    course==='hoekStrandJam'?'Link tricks at the beach skatepark.':
    course==='hoekHavenJam'?'Grind the harbor plaza rails and ledges.':
    course==='hoekFortBowl'?'Hold Pump through the bowl and land your highest air.':
    course==='hoekPumpLap'?'Time pumps over the 28 rollers and carve one lap.':
    course==='hoekMetroGrind'?'Ride the static Metro B rails between Strand and Haven. Ollie the gap and grind at least 300 m.':
    course==='hoekBarrierGrind'?'Grind the fictional Maeslantkering visitor decks and double-ollie the gap. Bank at least 75 m.':
    course==='westlandLoop'?'Race between Monster, Ter Heijde, Gravenzande, Naaldwijk, Honselersdijk and Poeldijk.':
    course==='westlandTour'?'Start at Kijkduin and follow the coast, Westland villages and greenhouse districts to the Delft Markt.':
    course==='westlandSlalom'?'Carve the rolling dune path down to Ter Heijde.':
    course==='monsterJam'?'Link Monster skatepark rails and kickers.':
    course==='monsterBowlChallenge'?'Hold Pump through the bowl and land your highest air.':
    course==='naaldwijkPumpLap'?'Time pumps over the 28 rollers and carve a clean lap.':
    course==='poeldijkJam'?'Link plaza rails and tricks in Poeldijk.':
    course==='gravenzandeCombo'?'Bank your best combo on the market rails and ledges.':
    course==='floraJam'?'Link tricks at the flower auction plaza.':
    course==='greenhouseGrind'?'Ride the fictional reinforced greenhouse roofs, grind and double-ollie the gap. Bank at least 65 m.':
    course==='wassLoop'?'Race from Zwarte Pad through the dunes, Wassenaarse Slag, Duinrell and Wassenaar.':
    course==='wassTour'?'Ride from the Leidschendam locks across the Vliet and the Wassenaar estates to Duinrell.':
    course==='wassDownhill'?'Ride the dune summit down to Wassenaarse Slag. Brake before the bends.':
    course==='wassTownCombo'?'Bank your best combo on Langstraat rails and ledges.':
    course==='wassStreetJam'?'Link tricks in the Duinrell skatepark.':
    course==='wassPumpLap'?'Time pumps over the 30 rollers and carve two clean laps.':
    course==='wassBowlChallenge'?'Hold Pump through the bowl and land your highest air.':
    course==='wassCoasterGrind'?'Ride the undulating coaster rails and double-ollie the gap. Grind at least 75 m.':
    course==='leidsLoop'?'Race between Leidschenveen, Voorburg, the locks, Vlietland and the ADO-stadion.':
    course==='leidsDelftTour'?'Start in Delft and follow the Vliet corridor to the Leidschendam locks.':
    course==='leidsHerenCombo'?'Bank your best combo on the Herenstraat rails and ledges.':
    course==='leidsMallJam'?'Link tricks across the mall plaza.':
    course==='leidsDamJam'?'Ride the Damlaan street rails near the locks.':
    course==='leidsStationJam'?'Link rails and tricks on the Voorburg station plaza.':
    course==='leidsPumpLap'?'Time pumps over the 25 rollers and carve the banks for one lap.':
    course==='leidsVlietlandRace'?'Carve the paths around Vlietland.':
    course==='leidsGrind'?'Grind both canal-side rails and ollie the gap. Bank at least 330 m.':
    course==='delftLoop'?'Race from RijswijkBuiten through Delft and back via Delftse Hout and the Vliet.':
    course==='delftMarktCombo'?'Bank your best combo on the Markt rails and ledges.':
    course==='delftStationJam'?'Link rails and tricks on the station plaza.':
    course==='delftRooftop'?'Grind both campus roofs, double-ollie the gap, and ride the descent. Bank at least 65 m of grinding.':
    course==='delftHoutRace'?'Carve the forest paths around Delftse Hout.':
    course==='delftVlietGrind'?'Ride the east bank of the Vliet and ollie the bridge gap. Grind at least 400 m.':
    course==='delftMegaJam'?'Explore the mega skatepark and link your biggest tricks on rails, ramps, bowl and halfpipe.':
    course==='delftBowlChallenge'?'Hold Pump through the mega bowl and land your highest air.':
    course==='rijswijkLoop'?'Race between Oud-Rijswijk, the Vliet, RijswijkBuiten, Te Werve, Bogaard and Station Rijswijk.':
    course==='treubBowlChallenge'?'Hold Pump through the bowl to build speed and link airs. Land the highest air above the coping.':
    course==='elsenburgSpeed'?'Race the banked BMX-inspired circuit for two laps with at least twenty clean pumps.':
    course==='wilhelminaPump'?'Time Pump over the rollers and complete one lap with at least fifteen clean pumps.':
    course==='vlietLongboard'?'Cruise the Vliet and cross to the Jaagpad. Longboards are fast on the straights.':
    course==='rijswijkTramLink'?'Grind the connected Centraal–Rijswijk ground rails. Ollie the gaps and bank at least 1100 m of grinding.':
    course==='urbanCanalLoop'?'Race between Westeinde, Kortenbos, Schenkviaduct, Binckhorst, Cromvlietpark and Hollands Spoor.':
    course==='kortenbosCombo'?'Link a long combo across rails, ledges and kickers. Only the highest banked combo counts.':
    course==='cromvlietJam'?'Bank a high score with the Cromvlietpark halfpipe, banks and rails.':
    course==='cromvlietPumpLap'?'Tap Pump after each crest. Complete one lap with at least ten clean pumps.':
    course==='schenkGrind'?'Ride up the viaduct, ollie onto the elevated rail, hold Grind and Push, and double-ollie the gaps. Grind at least 95 m.':
    course==='loosduinenLoop'?'Race between Bokkefort, Waldeck, the village, Zichtenburg, Wateringse Veld and De Uithof.':
    course==='bokkefortJam'?'Bank a high score with the Bokkefort halfpipe, kickers and rails.':
    course==='luthmannJam'?'Link a grind, kickflip or manual in the compact Luthmannpark plaza.':
    course==='zkdRoofRun'?'Ollie onto the roof rail, hold Grind and Push, and double-ollie across the roof gap. Grind at least 65 m before the finish.':
    course==='loosduinenMarketSlalom'?'Follow the gates between market stalls and bank a fast slalom time.':
    course==='wateringLoop'?'Race between Morgenstond, Erasmusveld, Wateringse Veld, Vroondaal and De Uithof.':
    course==='gaardeSkateJam'?'Bank a high score with the halfpipe, kickers and rails at De Gaarde.':
    course==='vlietSurfLap'?'Carve the banked Vlietpark circuit. Time Pump over the rollers and land at least 12 clean pumps in one lap.':
    course==='erasmusGrind'?'Ollie onto the Erasmusweg tracks, hold Grind and Push, and jump the gaps. Grind at least 190 m before finishing.':
    course==='segbroekLoop'?'Race through Segbroek, the museum quarter, Duindorp, Kijkduin, Pex and the connected streets.':
    course==='pexSkateJam'?'Bank a high score with the halfpipe, banks, kickers and rails in Pex skatepark.':
    course==='segbroekTramGrind'?'Ollie onto the tram tracks, hold Grind and Push, and jump the gaps. Grind at least 170 m before the finish.':
    course==='eastsideLoop'?'Race from Binckhorst through the tunnel and Vlietzoom to Ypenburg, around the ADO stadium, through Leidschenveen and Mariahoeve, and back via Haagse Bos.':
    course==='stadiumTricks'?'Bank a high score with the plaza rails, ledges and ramps at the ADO stadium. Ride through the south gate to the pitch.':
    course==='vbwGrind'?'Ollie onto the tunnel rails, hold Grind and Push to build speed, then jump the gaps. Grind at least 150 m and reach the exit.':
    course==='westsideLoop'?'Race from Zuiderpark through Leyenburg, Houtwijk, Loosduinen and Madestein, climb De Uithof, descend to Ockenburgh and Kijkduin, then return to Zuiderpark.':
    course==='uithofDownhill'?'Ride the marked bends from the summit to the finish. Build speed with gravity, brake before the sharpest turns and pass every gate.':
    course==='southsideLoop'?'Race from Haagse Markt through Zuiderpark, Rustenburg-Oostbroek and Leyweg, past Moerwijk station and Laakhavens, then return via Hollands Spoor.':
    course==='zuiderSkateJam'?'Bank your best tricks at the Zuiderpark skatepark. Link the miniramp, quarterpipe, ledge and rails.':
    course==='zuiderPumpLap'?'Tap Pump after each crest. Follow the green banked circuit for one complete lap.':
    course==='industrialLoop'?'Start at Hollands Spoor, pass the campus and MegaStores, race along Laakhavens and the Trekvliet to Binckhorst and circle Fokkerhaven.':
    course==='flowTrial'?'Follow the painted ramp approach, bank a 50–50, then land a kickflip before the timer expires.':
    course==='precisionPump'?'Finish one lap with 12 clean pumps. Release and tap Pump when the timing cue lights up.':
    timedCourses[course].gates?'Pass each gate in order. Orange rings are above the ground.':
    timedCourses[course].calls?'Land and bank the listed tricks in order. Fastest finish wins.':
    timedCourses[course].venue==='bowl'?'Pump through the bottom. Rise above the coping and re-enter to build a higher line.':
    timedCourses[course].finishDistance?'Follow the dam downhill. Tap Pump after a crest and race to the lower finish.':
    course==='yantaiBeginner'?'Practice pumping on smaller rollers. Follow the painted loop for two laps.':
    timedCourses[course].venue==='pump'?'Tap Pump right over the crests. Follow the bank through two laps.':
    timedCourses[course].bowl?'Push into the bowl and ride the opposite wall. Land your highest air above the coping.':
      'Bank as many tricks as you can before the clock runs out.';
  $('duel-result').hidden=!duel||!run?.finished;
  $('overlay').toggleAttribute('data-flag-finish',Boolean(battle&&run?.finished));
  $('overlay').toggleAttribute('data-snow-finish',Boolean(snow&&run?.finished));
  if(snow&&run?.finished){
    showSnowResults(run);
  }else if(capture&&run?.finished){
    showFlagResults(run);
  }else if(chase&&run?.finished){
    const {reason}=run.result;
    $('duel-outcome').textContent=reason==='escaped'?'Thief escaped':reason==='caught'?'Police caught the thief':'Time expired · Police win';
    $('duel-time-award').textContent='Chase time · '+run.elapsed.toFixed(2)+' s';
    $('duel-point-award').textContent='Thief checkpoints · '+run.players[0].passed+' / '+run.rules.gates.length;
  }else if(duel&&run?.finished){
    const {time:timeWinner,points:pointsWinner}=duelRun.result;
    const names=['Player 1','Player 2'];
    const [first,second]=duelRun.players;
    const timeLabel=player=>player.finish===null?'DNF':player.finish.toFixed(2)+' s';
    const outcome=timeWinner===pointsWinner?(timeWinner===null?'Draw':names[timeWinner]+' wins both'):
      timeWinner===null?names[pointsWinner]+' wins on points':
      pointsWinner===null?names[timeWinner]+' wins on time':'Draw · one win each';
    $('duel-outcome').textContent=outcome;
    const timeTitle=timeWinner===null?(first.finish===null?'No finish':'Time tied'):'Time winner · '+names[timeWinner];
    const pointTitle=pointsWinner===null?'Points tied':'Points winner · '+names[pointsWinner];
    $('duel-time-award').textContent=timeTitle+' · '+timeLabel(first)+' / '+timeLabel(second);
    $('duel-point-award').textContent=pointTitle+' · '+first.rider.score.toLocaleString()+' / '+second.rider.score.toLocaleString();
  }
}
function restartSelectedRun(){
  if($('restart-run').hidden) return;
  timedRun=null;
  practiceRun=null;
  if(timedCourses[$('ride-mode').value]?.localDuel) duelRun=null;
  setActive(true);
}
let hartBowlContact=null;
function showWorld(next){
  if(sceneWorld===next) return;
  renderer.upload(next);
  sceneWorld=next;
  camera=null;
}
function prepareTramWorld(){
  if(!tramWorld){tramWorld=makeTramWorld();Object.assign(gates,makeGateModels(tramWorld));}
  return tramWorld;
}
function connectedSession(){return session===freeRide||session===duindorpFree||session===tramFreeRide;}
function followTransit(previous){
  if(!connectedSession()||timedRun||practiceRun||arenaRide||duelRun) return;
  const gate=transitExit(session,previous);
  if(!gate) return;
  const next=gate.destination==='tram'?prepareTramWorld():world;
  session.transferNetwork(next,gate.spawn);
  showWorld(next);
  session.tell(gate.message);
  session.emitCue('gate');
  lastHud=-Infinity;
}
function returnToCoast(){
  arenaRide=null;
  session=freeRide;
  if(session.world!==world) session.transferNetwork(world,rideSpots[freeStartSpot].spawn,false);
  showWorld(world);
}
function applyRideCheats(rider,spawn){
  const speed=$('cheat-speed').value==='on', jump=$('cheat-jump').value==='on';
  const grind=$('cheat-grind').value==='on', slowMotion=$('cheat-slow').value==='on';
  const enabled=speed||jump||grind||slowMotion;
  if(spawn&&enabled) rider.resetAt(spawn);
  if(spawn||(rider.cleanRide&&!enabled)) camera=null;
  rider.configureCheats(speed,jump,grind,slowMotion);
  if(spawn&&!enabled) rider.resetAt(spawn);
}
function beginGhost(run,fromHub,team){
  if($('ghost-mode').value==='off') return null;
  const race=GhostRace.start(run,session,makePaceGhost,team);
  if(race){
    race.fromHub=fromHub;
    race.countdown=fromHub?2.4:0;
  }
  return race;
}
function setActive(riding,{ghostStart=false,team=false,opponent=null}={}){
  if(!session||(riding&&rendererLost)) return;
  if(riderPicker.isOpen) riderPicker.close();
  if(active&&!riding) menuStickReady=false;
  if(riding) setMenuNavigation(false);
  if(riding){
    const course=$('ride-mode').value;
    const local=timedCourses[course]?.localDuel;
    if(duelRun&&!local){
      duelRun=null;
      session=freeRide;
      camera=null;
    }
    if(course!=='pump-arena'&&arenaRide) returnToCoast();
    const onYantai=course==='yantai'||timedCourses[course]?.yantai;
    if(onYantai&&!yantaiWorld){
      yantaiWorld=makeYantaiWorld();
      Object.assign(gates,makeGateModels(yantaiWorld));
    }
    const onDuindorp=timedCourses[course]?.duindorp;
    if(onDuindorp&&!duindorpWorld){
      duindorpWorld=makeDuindorpWorld();
      Object.assign(gates,makeGateModels(duindorpWorld));
    }
    if(timedCourses[course]?.snow){
      snowPark??=makeSnowPark();
      showWorld(snowPark);
    }else if(timedCourses[course]?.capture){
      flagPark??=makeFlagPark();
      showWorld(flagPark);
    }else if(timedCourses[course]?.tram||practiceCourses[course]?.tram){
      showWorld(prepareTramWorld());
    }else if(timedCourses[course]?.arena){
      pumpWorld??=makePumpArena();
      showWorld(pumpWorld);
    }else if(course!=='pump-arena'&&course!=='tramFree'&&course!=='duindorp'&&course!=='free') showWorld(onDuindorp?duindorpWorld:onYantai?yantaiWorld:world);
    if(local){
      timedRun=null;
      practiceRun=null;
      if(!duelRun||duelRun.course!==course||duelRun.finished){
        const difficulty=opponent??(duelRun?.course===course?duelRun.difficulty:null)??preferredOpponent(course);
        duelRun=timedCourses[course].snow?new SnowMatch(snowPark,$('board').value):
          timedCourses[course].capture?new FlagMatch(flagPark,$('board').value):
          new CoastDuel(world,$('board').value,course);
        if(duelRun.rules.capture||duelRun.rules.snow){
          duelRun.difficulty=difficulty;
          if(battleDifficulties.includes(difficulty)){
            duelRun.bot=duelRun.rules.snow?new SnowBot(difficulty):new FlagBot(difficulty);
          }
        }
        duelCameras=[null,null];
        duelPadSlots=null;
      }
      session=duelRun.players[0].rider;
    }else if(course==='pump-arena'){
      if(!arenaRide){
        timedRun=null;
        practiceRun=null;
        pumpWorld??=makePumpArena();
        showWorld(pumpWorld);
        session=new SkateSession(pumpWorld);
        session.venue=pumpArenaRide;
        session.resetAt(pumpArenaRide.spawn);
        arenaRide=new PumpArenaRun();
      }
    }else if(course==='yantai'){
      timedRun=null;
      practiceRun=null;
      const selected=$('yantai-start-spot').value;
      const moved=selected!==yantaiStartSpot;
      const newRide=!yantaiFree;
      yantaiFree??=new SkateSession(yantaiWorld);
      yantaiFree.cruiseEnabled=true;
      applyRideCheats(yantaiFree,newRide||moved?yantaiSpots[selected].spawn:null);
      yantaiStartSpot=selected;
      if(session!==yantaiFree) camera=null;
      session=yantaiFree;
    }else if(course==='duindorp'){
      timedRun=null;
      practiceRun=null;
      const selected=$('duindorp-start-spot').value;
      const moved=selected!==duindorpStartSpot, newRide=!duindorpFree;
      duindorpFree??=new SkateSession(world);
      duindorpFree.cruiseEnabled=true;
      if(newRide||moved) duindorpFree.transferNetwork(world,linkedDuindorpSpots[selected].spawn,false);
      duindorpStartSpot=selected;
      if(newRide||moved||session!==duindorpFree) camera=null;
      session=duindorpFree;
      applyRideCheats(session,null);
      showWorld(session.world);
    }else if(course==='tramFree'){
      timedRun=null;practiceRun=null;
      if(!tramFreeRide){
        const next=prepareTramWorld();
        tramFreeRide=new SkateSession(next);
        tramFreeRide.cruiseEnabled=true;
        tramFreeRide.transferNetwork(next,tramSpawn,false);
      }
      session=tramFreeRide;
      applyRideCheats(session,null);
      showWorld(session.world);
    }else if(course==='free'&&(session!==freeRide||timedRun||practiceRun)){
      timedRun=null;
      practiceRun=null;
      session=freeRide;
      camera=null;
    }else if(practiceCourses[course]){
      if(practiceRun?.course!==course||practiceRun.finished){
        timedRun=null;
        practiceRun=new PracticeRun(course);
        session=new SkateSession(practiceRun.rules.tram?tramWorld:world);
        practiceRun.reset(session);
        camera=null;
      }
    }else if(course!=='free'&&(timedRun?.course!==course||timedRun.finished)){
      practiceRun=null;
      timedRun=new TimedRun(course);
      const contact=course==='bowlflow'?hartBowlContact:null;
      const rideWorld=contact?{...world,surface:(x,z)=>world.surface(x,z,contact)}:sceneWorld;
      session=new SkateSession(rideWorld);
      if(timedRun.rules.venue) session.venue=timedRun.rules;
      timedRun.reset(session);
      camera=null;
    }
    if(course==='free'){
      const selected=$('start-spot').value;
      if(selected!==freeStartSpot&&session.world!==world) session.transferNetwork(world,rideSpots[selected].spawn,false);
      applyRideCheats(session,selected!==freeStartSpot?rideSpots[selected].spawn:null);
      freeStartSpot=selected;
      showWorld(session.world);
    }
    updateSetting(false);
    if(duelRun) duelRun.configure(session.board,session.steering);
    if(!timedRun||$('ghost-mode').value==='off') ghost=null;
    else if(ghost?.run!==timedRun&&timedRun.remaining===timedRun.rules.seconds){
      const retry=ghost?.run.course===course&&ghost.fromHub;
      ghost=beginGhost(timedRun,ghostStart||retry,team);
    }
    setGearPreview(false);
    started=true;
    $('overlay').removeAttribute('data-title');
    setSetup(false);
  }
  active=riding;
  sound.playback(active,soundLevel,musicEnabled);
  if(active&&musicEnabled) trackNoticeUntil=time+3.8;
  if(!active&&desktop) desktop.postMessage('rumble-stop');
  accumulator=0;
  lastHud=-Infinity;
  graphicsBudget.reset();
  if(!riding) clearTouch();
  Object.assign(pending,clearedInput);
  for(const input of duelPending) Object.assign(input,clearedInput);
  $('hud').hidden=!active||Boolean(duelRun);
  $('cheat-status').hidden=!session.cleanRide;
  setText('cheat-status',session.slowMotion?'SLOW MOTION · 0.5×':'CHEATS ACTIVE');
  $('duel-hud').hidden=!active||!duelRun;
  $('duel-hud').toggleAttribute('data-chase',Boolean(duelRun?.rules.chase));
  $('duel-hud').toggleAttribute('data-capture',Boolean(duelRun?.rules.capture));
  $('duel-hud').toggleAttribute('data-snow',Boolean(duelRun?.rules.snow));
  $('duel-hud').toggleAttribute('data-battle',Boolean(duelRun?.rules.capture||duelRun?.rules.snow));
  $('duel-hud').toggleAttribute('data-solo',Boolean(duelRun?.bot));
  $('duel-map').setAttribute('aria-label',duelRun?.rules.snow?'Snow forts, skaters and snowballs':duelRun?.rules.capture?'Arena with both flags and skaters':'Race course and both rider positions');
  $('duel-pause').setAttribute('aria-label',duelRun?.rules.capture||duelRun?.rules.snow?'Pause match':'Pause race');
  const venue=session.venue?.venue;
  $('hud').toggleAttribute('data-venue',Boolean(venue));
  $('hud').toggleAttribute('data-arena',Boolean(sceneWorld.arena));
  $('hud').toggleAttribute('data-yantai',Boolean(sceneWorld.yantai));
  $('hud').toggleAttribute('data-duindorp',Boolean(sceneWorld.duindorp||sceneWorld.duindorpAt?.(session.x,session.z)));
  $('hud').toggleAttribute('data-tram-practice',Boolean(practiceRun?.rules.tram));
  $('hud').toggleAttribute('data-tram-combo',Boolean(timedRun?.rules.combo));
  $('leave-level').hidden=!sceneWorld.arena&&!sceneWorld.yantai&&!sceneWorld.tram&&!sceneWorld.duindorp&&session!==duindorpFree&&session!==tramFreeRide;
  $('leave-level').textContent=sceneWorld.flagPark||sceneWorld.snowPark?'Leave match':sceneWorld.tram?'Exit Tram 9':sceneWorld.duindorp?'Exit Duindorp':session===duindorpFree||session===tramFreeRide?'Return to Scheveningen start':sceneWorld.yantai?'Exit Level 3':'Exit Level 2';
  routeMap.setAttribute('aria-description',sceneWorld.tram?'Tram 9 stops and your rider position':
    sceneWorld.duindorp?'Duindorp streets, dunes and your rider position':
    sceneWorld.yantai?'Phoenix Lake park and your rider position':
    sceneWorld.arena?'Pumptrack circuit with your rider position':'Route map of Scheveningen, Duindorp and Statenkwartier with your rider position');
  $('touch-controls').querySelector('[data-ride="push"]').textContent=venue?'Pump':'Push';
  refreshTouchControls();
  $('overlay').hidden=active;
  $('run-clock').hidden=!active||!(timedRun||arenaRide);
  $('run-links').hidden=!timedRun?.rules.combo;
  $('ghost-split').hidden=!ghost||ghost.run!==timedRun;
  $('ghost-ready').hidden=!(ghost?.countdown>0);
  $('lesson-hud').hidden=!active||!practiceRun;
  $('call-hud').hidden=!active||!timedRun?.rules.calls;
  $('score-record').hidden=Boolean(practiceRun);
  $('hint').hidden=Boolean(practiceRun&&!practiceRun.rules.tram||timedRun?.rules.calls);
  refreshRideMenu();
  if(!active&&document.hasFocus()) $('play').focus({preventScroll:true});
  if(active&&document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
function chaseCamera(rider,previous,dt,look=0,pitch=0){
  let camera=previous;
  const steady=cameraFollow==='steady';
  const roofAction=sceneWorld.tram&&Boolean(rider.tramRoof||rider.air?.tramRoofHop||rider.air?.tramRoofWire);
  const direction=rider.tramRoof?.car.direction??rider.air?.tramTransfer?.sign??1;
  const manualLook=clamp(Math.abs(look),0,1);
  // Keep the roof view on the same side of the tracks when the direction reverses.
  const roofAngle=roofAction?direction*.96:0;
  const turnRate=(steady?8:12)*(roofAction?lerp(.65,1,manualLook):1);
  const desiredHeading=(rider.air?.travelHeading??rider.rail?.travelHeading??rider.heading)+look+roofAngle;
  const heading=camera?camera.heading+wrapAngle(desiredHeading-camera.heading)*(1-Math.exp(-dt*turnRate)):desiredHeading;
  const trail=(steady?6.25:5.45+rider.speed*.14)+(roofAction?.45:0);
  const sin=Math.sin(heading),cos=Math.cos(heading);
  const eye=[rider.x-sin*trail,rider.y+2.6+pitch+(roofAction?.42:0),rider.z+cos*trail];
  const minHeight=sceneWorld.surface(eye[0],eye[2])+1.15;
  eye[1]=Math.max(eye[1],minHeight);
  const lead=roofAction?1.8:3.25;
  const target=[rider.x+sin*lead,rider.y+1.10,rider.z-cos*lead];
  if(!camera||Math.hypot(camera.eye[0]-eye[0],camera.eye[2]-eye[2])>30) camera={eye,target,heading};
  else{
    camera.heading=wrapAngle(heading);
    const blend=1-Math.exp(-dt*(steady?7:11));
    for(let i=0;i<3;i++){
      camera.eye[i]=lerp(camera.eye[i],eye[i],blend);
      camera.target[i]=lerp(camera.target[i],target[i],blend);
    }
  }
  camera.eye=clearCamera(rider,camera.eye);
  return camera;
}
function updateCamera(dt){
  camera=chaseCamera(session,camera,dt,orbit,orbitPitch);
  return camera;
}

function refreshDuelHud(){
  if(duelRun.rules.snow) return refreshSnowHud(duelRun);
  if(duelRun.rules.capture) return refreshFlagHud(duelRun);
  const {players,rules,countdown,elapsed,cutoff}=duelRun;
  const {firstGate,lastGate,points}=rules.trickLine??{points:[]};
  const nearTrickLine=player=>!rules.chase&&player.passed>=firstGate&&player.passed<=lastGate;
  const roles=rules.chase?['THIEF','POLICE']:['PLAYER 1','PLAYER 2'];
  setText('duel-input-0',roles[0]+(duelControllers[0]?' · XBOX':' · KEYBOARD'));
  setText('duel-input-1',roles[1]+(duelControllers[1]?' · XBOX':' · IJKL'));
  const tag=duelRun.catchTime>0?'TAG '+Math.floor(100*duelRun.catchTime/rules.catchSeconds)+'%':
    'GAP '+duelRun.gap.toFixed(1)+' m';
  setText('duel-phase',countdown>0?'GET READY':rules.chase?tag:
    players.some(player=>player.finish!==null)?'FINISH WINDOW':rules.haagse?rules.name.toUpperCase():'TO CARLTON BEACH');
  const displayClock=countdown===0&&elapsed<.5?'GO':String(Math.ceil(countdown>0?countdown:Math.max(0,cutoff-elapsed)));
  setText('duel-seconds',displayClock);
  for(let i=0;i<players.length;i++){
    const {rider,passed,finish}=players[i];
    const speed=Math.round(rider.speed*3.6)+' km/h';
    setText('duel-score-'+i,rules.chase?speed:rider.score.toLocaleString()+' pts');
    setText('duel-status-'+i,rules.chase?(i===0?passed+' / '+rules.gates.length+' · Escape':'Stay near the thief'):
      finish===null?passed+' / '+rules.gates.length+' · '+speed:finish.toFixed(2)+' s · Finished');
    const trick=rider.rail?.trick??rider.air?.flip?.kind??rider.pending.at(-1)?.name;
    const cue=nearTrickLine(players[i])?'Skate Plaza right for tricks':passed===rules.gates.length-1?'Cross the checkered finish':'';
    setText('duel-combo-'+i,!rules.chase&&finish===null?(trick?trick+' · '+rider.comboValue().toLocaleString():cue):'');
  }
  if(!duelMap) return;
  const project=rules.hoekTour?hkTourMapPoint:rules.hoek?hkMapPoint:rules.westlandTour?wlTourMapPoint:rules.westland?wlMapPoint:rules.wassTour?wassTourMapPoint:rules.wass?wassMapPoint:rules.leidsTour?leidsTourMapPoint:rules.leids?leidsMapPoint:rules.delft?delftMapPoint:rules.rijswijk?rijswijkMapPoint:rules.urban?urbanMapPoint:rules.loosduinen?loosduinenMapPoint:rules.watering?wateringMapPoint:rules.segbroek?segbroekMapPoint:rules.eastside?eastsideMapPoint:rules.westside?westsideMapPoint:rules.southside?southsideMapPoint:rules.industrial?industrialMapPoint:rules.market?marketMapPoint:rules.hs?hsMapPoint:rules.northDune?northMapPoint:rules.royal?royalMapPoint:rules.downtown?downtownMapPoint:rules.hood?hoodMapPoint:rules.south?southMapPoint:rules.center?centerMapPoint:rules.haagse?haagseMapPoint:mapPoint;
  duelMap.drawImage(rules.hoekTour?hkTourMap:rules.hoek?hkMap:rules.westlandTour?wlTourMap:rules.westland?wlMap:rules.wassTour?wassTourMap:rules.wass?wassMap:rules.leidsTour?leidsTourMap:rules.leids?leidsMap:rules.delft?delftMap:rules.rijswijk?rijswijkMap:rules.urban?urbanMap:rules.loosduinen?loosduinenMap:rules.watering?wateringMap:rules.segbroek?segbroekMap:rules.eastside?eastsideMap:rules.westside?westsideMap:rules.southside?southsideMap:rules.industrial?industrialMap:rules.market?marketMap:rules.hs?hsMap:rules.northDune?northMap:rules.royal?royalMap:rules.downtown?downtownMap:rules.hood?hoodMap:rules.south?southMap:rules.center?centerMap:rules.haagse?haagseMap:mapBackground,0,0);
  duelMap.beginPath();
  duelMap.moveTo(...project(rules.starts[0].x,rules.starts[0].z));
  for(const gate of rules.gates) duelMap.lineTo(...project(gate.x,gate.z));
  duelMap.lineWidth=2;
  duelMap.strokeStyle='#e7e2bb';
  duelMap.stroke();
  if(players.some(nearTrickLine)){
    duelMap.beginPath();
    duelMap.moveTo(...mapPoint(...points[0]));
    for(const point of points.slice(1)) duelMap.lineTo(...mapPoint(...point));
    duelMap.save();
    duelMap.setLineDash([3,2]);
    duelMap.strokeStyle='#ffae78';
    duelMap.stroke();
    duelMap.restore();
  }
  const finish=rules.gates.at(-1), [fx,fz]=project(finish.x,finish.z);
  duelMap.fillStyle='#fff4c4';
  duelMap.fillRect(fx-3,fz-3,6,6);
  for(let i=0;i<players.length;i++){
    const {x,z}=players[i].rider;
    duelMap.beginPath();
    duelMap.arc(...project(x,z),4,0,tau);
    duelMap.fillStyle=i===0?'#ffd09c':'#88e8d1';
    duelMap.fill();
    duelMap.lineWidth=1.5;
    duelMap.strokeStyle='#28213c';
    duelMap.stroke();
  }
}

function drawDuel(dt,preset){
  const [a,b]=duelRun.players;
  const secondKit=riderKit==='harbor'?'afterglow':'harbor';
  const {capture,snow}=duelRun.rules;
  const kits=snow?snowKits():capture?flagKits():[riderKit,secondKit];
  const pair=drawSkater(a.rider,models,sceneWorld,kits[0],snow?a:null);
  pair.data=pair.data.concat(drawSkater(b.rider,models,sceneWorld,kits[1],snow?b:null).data);
  if(capture) appendFlags(pair,duelRun,time);
  if(snow) appendSnowballs(pair,duelRun,time);
  const solo=Boolean(duelRun.bot);
  for(let i=0;i<(solo?1:duelRun.players.length);i++){
    const {rider,passed,finish}=duelRun.players[i];
    const view=duelCameras[i]=chaseCamera(rider,duelCameras[i],dt,0,snow?1.25:capture?1.05:.45);
    const model=new Mesh();
    model.data=pair.data.slice();
    appendSceneryMotion(model,sceneWorld,view,time,preset);
    appendSkateEffects(model,rider,sceneWorld,time,preset);
    if(snow) drawSnowPane(model,duelRun,i,view,time,preset);
    const gate=capture||snow?null:gates[duelRun.course][passed];
    if(finish===null&&gate) model.data.push(...gate.data);
    const weather=snow?null:weatherGods.current;
    appendWeatherEffects(model,view,time,preset,weather);
    renderer.draw(view,model,time,preset,snow?'aurora':sceneLight,sceneWorld.lamps,solo?null:i,weather);
  }
}

let hintTime=0;
function drawRouteMap(){
  if(!mapContext) return;
  const linkedDuindorp=sceneWorld.duindorpAt?.(session.x,session.z);
  const hkView=Boolean(timedRun?.rules.hoek||!timedRun&&sceneWorld.hoekAt?.(session.x,session.z));
  const hkTourView=Boolean(timedRun?.rules.hoekTour);
  const wlView=Boolean(timedRun?.rules.westland||!timedRun&&sceneWorld.westlandAt?.(session.x,session.z));
  const wlTourView=Boolean(timedRun?.rules.westlandTour||!timedRun&&wlView&&(session.z<2230||session.x>1150&&session.z<2600));
  const wassView=Boolean(timedRun?.rules.wass||!timedRun&&sceneWorld.wassAt?.(session.x,session.z));
  const wassTourView=Boolean(timedRun?.rules.wassTour||!timedRun&&wassView&&session.x>1630);
  const leidsView=Boolean(timedRun?.rules.leids||!timedRun&&sceneWorld.leidsAt?.(session.x,session.z));
  const leidsTourView=Boolean(timedRun?.rules.leidsTour||!timedRun&&leidsView&&session.z>1260);
  const delftView=Boolean(timedRun?.rules.delft||!timedRun&&sceneWorld.delftAt?.(session.x,session.z));
  const rijswijkTramView=Boolean(timedRun?.rules.rijswijkTram);
  const rijswijkView=Boolean(timedRun?.rules.rijswijk||!timedRun&&sceneWorld.rijswijkAt?.(session.x,session.z));
  const urbanView=Boolean(timedRun?.rules.urban||!timedRun&&sceneWorld.urbanAt?.(session.x,session.z));
  const loosduinenView=Boolean(timedRun?.rules.loosduinen||!timedRun&&sceneWorld.loosduinenAt?.(session.x,session.z));
  const wateringView=Boolean(timedRun?.rules.watering||!timedRun&&sceneWorld.wateringAt?.(session.x,session.z));
  const segbroekView=Boolean(timedRun?.rules.segbroek||!timedRun&&sceneWorld.segbroekAt?.(session.x,session.z));
  const eastsideView=Boolean(timedRun?.rules.eastside||!timedRun&&sceneWorld.eastsideAt?.(session.x,session.z));
  const westsideView=Boolean(timedRun?.rules.westside||!timedRun&&sceneWorld.westsideAt?.(session.x,session.z));
  const southsideView=Boolean(timedRun?.rules.southside||!timedRun&&sceneWorld.southsideAt?.(session.x,session.z));
  const industrialView=Boolean(timedRun?.rules.industrial||!timedRun&&sceneWorld.industrialAt?.(session.x,session.z));
  const marketView=Boolean(timedRun?.rules.market||!timedRun&&sceneWorld.marketAt?.(session.x,session.z));
  const hsView=Boolean(timedRun?.rules.hs||!timedRun&&sceneWorld.hsAt?.(session.x,session.z));
  const northDuneView=Boolean(timedRun?.rules.northDune||!timedRun&&sceneWorld.northDuneAt?.(session.x,session.z));
  const royalView=Boolean(timedRun?.rules.royal||!timedRun&&sceneWorld.royalAt?.(session.x,session.z));
  const downtownView=Boolean(timedRun?.rules.downtown||!timedRun&&sceneWorld.downtownAt?.(session.x,session.z));
  const hoodView=Boolean(timedRun?.rules.hood||!timedRun&&sceneWorld.hoodAt?.(session.x,session.z));
  const southView=Boolean(timedRun?.rules.south||!timedRun&&sceneWorld.southAt?.(session.x,session.z));
  const centerView=Boolean(timedRun?.rules.center||!timedRun&&sceneWorld.centerAt?.(session.x,session.z));
  const overview=Boolean(hkView||wlView||wassView||leidsView||delftView||rijswijkView||urbanView||loosduinenView||wateringView||segbroekView||eastsideView||westsideView||southsideView||industrialView||marketView||hsView||northDuneView||royalView||downtownView||hoodView||southView||centerView||timedRun?.rules.haagse||sceneWorld.haagseLinkAt?.(session.x,session.z));
  const linkedView=linkedDuindorp?linkedForumMapView(session.x,session.z):null;
  const project=hkTourView?hkTourMapPoint:hkView?hkMapPoint:wlTourView?wlTourMapPoint:wlView?wlMapPoint:wassTourView?wassTourMapPoint:wassView?wassMapPoint:leidsTourView?leidsTourMapPoint:leidsView?leidsMapPoint:delftView?delftMapPoint:rijswijkTramView?rijswijkTramMapPoint:rijswijkView?rijswijkMapPoint:urbanView?urbanMapPoint:loosduinenView?loosduinenMapPoint:wateringView?wateringMapPoint:segbroekView?segbroekMapPoint:eastsideView?eastsideMapPoint:westsideView?westsideMapPoint:southsideView?southsideMapPoint:industrialView?industrialMapPoint:marketView?marketMapPoint:hsView?hsMapPoint:northDuneView?northMapPoint:royalView?royalMapPoint:downtownView?downtownMapPoint:hoodView?hoodMapPoint:southView?southMapPoint:centerView?centerMapPoint:overview?haagseMapPoint:linkedView?linkedView.project:sceneWorld.duindorp?duindorpMapPoint:
    sceneWorld.tram?tramMapPoint:sceneWorld.yantai?yantaiMapPoint:sceneWorld.arena?arenaMapPoint:mapPoint;
  const [x,y]=project(session.x,session.z);
  if(overview) mapContext.drawImage(hkTourView?hkTourMap:hkView?hkMap:wlTourView?wlTourMap:wlView?wlMap:wassTourView?wassTourMap:wassView?wassMap:leidsTourView?leidsTourMap:leidsView?leidsMap:delftView?delftMap:rijswijkTramView?rijswijkTramMap:rijswijkView?rijswijkMap:urbanView?urbanMap:loosduinenView?loosduinenMap:wateringView?wateringMap:segbroekView?segbroekMap:eastsideView?eastsideMap:westsideView?westsideMap:southsideView?southsideMap:industrialView?industrialMap:marketView?marketMap:hsView?hsMap:northDuneView?northMap:royalView?royalMap:downtownView?downtownMap:hoodView?hoodMap:southView?southMap:centerView?centerMap:haagseMap,0,0);
  else if(linkedView) drawLinkedForumMap(mapContext,linkedView);
  else mapContext.drawImage(sceneWorld.duindorp?duindorpMap:sceneWorld.tram?tramMap:sceneWorld.yantai?yantaiMap:sceneWorld.arena?arenaMap:mapBackground,0,0);
  if(active&&timedRun?.rules.mapRoute&&!timedRun.finished){
    const gates=timedRun.rules.gates, route=gates.slice(timedRun.passed);
    if(!sceneWorld.tram){
      mapContext.beginPath();
      mapContext.moveTo(...project(route[0].x,route[0].z));
      for(const gate of route.slice(1)) mapContext.lineTo(...project(gate.x,gate.z));
      mapContext.lineWidth=2;
      mapContext.strokeStyle='#b8f5d6';
      mapContext.stroke();
    }
    mapContext.fillStyle='#ffcb84';
    const [gateX,gateY]=project(route[0].x,route[0].z);
    mapContext.fillRect(gateX-3,gateY-3,6,6);
  }else if(active&&!sceneWorld.tram&&connectedSession()){
    if(linkedView&&!overview) drawLinkedForumFreeRoutes(mapContext,linkedView);
    if(!overview){
      mapContext.beginPath();mapContext.moveTo(...project(...haagseLink[0]));
      for(const point of haagseLink.slice(1)) mapContext.lineTo(...project(...point));
      mapContext.strokeStyle='#efb1ca';mapContext.lineWidth=2;mapContext.stroke();
      mapContext.beginPath();mapContext.moveTo(...project(...cityStreets[0]));
      for(const point of cityStreets.slice(1)) mapContext.lineTo(...project(...point));
      mapContext.strokeStyle='#f4cb82';mapContext.stroke();
    }
    const route=session===duindorpFree?harborToCarlton:duindorpLinkPath;
    mapContext.beginPath();
    mapContext.moveTo(...project(...route[0]));
    for(let i=1;i<route.length;i++) mapContext.lineTo(...project(...route[i]));
    mapContext.lineWidth=2.7;
    mapContext.strokeStyle='#a7f2db';
    mapContext.stroke();
  }
  const rival=ghost?.sample();
  if(rival){
    mapContext.beginPath();
    mapContext.arc(...project(rival.x,rival.z),6,0,Math.PI*2);
    mapContext.fillStyle='#51fff6';
    mapContext.strokeStyle='#12203c';
    mapContext.lineWidth=2;
    mapContext.fill();
    mapContext.stroke();
  }
  mapContext.save();
  mapContext.translate(x,y);
  const travelHeading=session.rail?.travelHeading??session.heading;
  mapContext.rotate(southView?Math.atan2(southMapScaleX*Math.sin(travelHeading),southMapScaleZ*Math.cos(travelHeading)):
    overview||sceneWorld.arena||sceneWorld.yantai||sceneWorld.tram||sceneWorld.duindorp||linkedDuindorp?travelHeading:
    Math.atan2(.58*Math.sin(travelHeading),.43*Math.cos(travelHeading)));
  mapContext.beginPath();
  mapContext.moveTo(0,-9);
  mapContext.lineTo(6,5);
  mapContext.lineTo(0,2);
  mapContext.lineTo(-6,5);
  mapContext.closePath();
  mapContext.lineWidth=2;
  mapContext.strokeStyle='#39263f';
  mapContext.fillStyle='#ffefbc';
  mapContext.stroke();
  mapContext.fill();
  mapContext.restore();
}

function setText(id,label){
  const node=$(id);
  if(node.textContent!==label) node.textContent=label;
}
function windEnabled(){
  return !timedRun&&!duelRun&&!practiceRun&&!arenaRide&&(connectedSession()||session===yantaiFree);
}
function refreshHud(){
  const wind=weatherGods.current;
  $('ride-wind').hidden=!wind.strength||!windEnabled();
  if(!$('ride-wind').hidden) setText('ride-wind','WIND FROM '+wind.direction+' · '+wind.strength+' Bft');
  if(ghost&&ghost.run===timedRun){
    const gap=ghost.delta;
    setText('ghost-label',ghost.starter?'Team Rhino':ghost.time?'Ghost':'Recording');
    setText('ghost-gap',gap===null?lapSeconds(ghost.time||Math.round(ghost.elapsed*1000)):formatSplit(gap));
    $('ghost-split').toggleAttribute('data-behind',gap>0);
  }
  const race=timedRun?.rules.gates, calls=timedRun?.rules.calls, laps=timedRun?.rules.laps;
  const goal=timedRun?.goal, bowl=timedRun?.rules.bowl, venue=session.venue?.venue;
  const downhill=timedRun?.rules.finishDistance;
  const pumpGoal=timedRun?.rules.minPumps;
  const roofPractice=practiceRun?.rules.tram, grindGoal=timedRun?.rules.minGrindDistance;
  const combo=timedRun?.rules.combo?timedRun:null;
  setText('score-label',roofPractice||combo?'COMBO':sceneWorld.tram&&timedRun?'STOPS':pumpGoal?'CLEAN PUMPS':downhill?'DISTANCE':race?'CHECKPOINTS':calls?'TRICKS BANKED':timedRun?.rules.bestCombo?'BEST COMBO':laps||arenaRide?'LAPS':bowl?'HIGHEST AIR':'SESSION SCORE');
  setText('best-label',arenaRide?'BEST LAP':goal?'BEST TIME':bowl?'BEST HEIGHT':'BEST');
  setText('score',combo?combo.elapsed.toFixed(1)+' s':roofPractice?session.comboValue().toLocaleString():pumpGoal?Math.min(timedRun.cleanPumps,pumpGoal)+' / '+pumpGoal:
    downhill?Math.floor(timedRun.rules.track.progressAt(session.x,session.z))+' m':
    arenaRide?String(arenaRide.laps):goal?timedRun.passed+' / '+goal:bowl?(timedRun.highest/100).toFixed(2)+' m':timedRun?.rules.bestCombo?timedRun.bestCombo.toLocaleString():session.score.toLocaleString());
  setText('best',arenaRide?lapSeconds(arenaBest):timedRun?displayRecord(timedRun.course,courseRecords[timedRun.course]):
    (session===duindorpFree?duindorpBest:session===tramFreeRide?tramFreeBest:sceneWorld.yantai?yantaiBest:best).toLocaleString());
  if(combo){
    setText('run-name','NEXT LINK');
    setText('run-seconds',combo.linkTime.toFixed(1)+' s');
    setText('run-links',combo.usedWire&&combo.usedRail?combo.links+' LINKS · QUALIFIED':
      'ROOF ✓  WIRE '+(combo.usedWire?'✓':'○')+'  RAIL '+(combo.usedRail?'✓':'○'));
    $('run-clock').toggleAttribute('data-urgent',combo.linkTime<=2.5);
  }else if(arenaRide){
    setText('run-name','LAP TIME');
    setText('run-seconds',arenaRide.elapsed.toFixed(1)+' s');
    $('run-clock').removeAttribute('data-urgent');
  }else if(timedRun){
    setText('run-name',timedRun.rules.hoekTour?'WESTLAND · HOEK':timedRun.rules.hoekMetro?'METRO B · HOEK':timedRun.rules.hoekBarrier?'MAESLANTKERING · GRIND':timedRun.course==='hoekPumpLap'?'HOEK · PUMP LAP':timedRun.course==='hoekFortBowl'?'FORT 1881 · BOWL':timedRun.rules.westlandRoof?'GREENHOUSE · GRIND':timedRun.course==='westlandTour'?'KIJKDUIN · DELFT':timedRun.course==='westlandSlalom'?'TER HEIJDE · SLALOM':timedRun.course==='naaldwijkPumpLap'?'NAALDWIJK · PUMP':timedRun.course==='monsterBowlChallenge'?'MONSTER · BOWL':timedRun.rules.wassTour?'LEIDSCHENDAM · DUINRELL':timedRun.rules.wassCoaster?'DUINRELL · COASTER':timedRun.course==='wassPumpLap'?'DUINRELL · SPEED TRACK':timedRun.course==='wassDownhill'?'WASSENAAR · DOWNHILL':timedRun.course==='wassBowlChallenge'?'DUINRELL · BOWL':timedRun.rules.leidsTour?'VLIET TOUR':timedRun.course==='leidsLoop'?'VOORBURG · LEIDSCHENDAM':timedRun.rules.leidsGrind?'VLIET · GRIND':timedRun.course==='leidsPumpLap'?'VREUGD EN RUST · PUMP':timedRun.course==='leidsVlietlandRace'?'VLIETLAND · RACE':timedRun.course==='leidsStationJam'?'VOORBURG · SKATE JAM':timedRun.course==='leidsHerenCombo'?'HERENSTRAAT · COMBO':timedRun.rules.delftRoof?'TU DELFT · ROOFS':timedRun.rules.delftVliet?'VLIET · GRIND':timedRun.course==='delftBowlChallenge'?'DELFT · MEGA BOWL':timedRun.course==='delftHoutRace'?'DELFTSE HOUT · RACE':timedRun.course==='delftStationJam'?'STATION · SKATE JAM':timedRun.rules.rijswijkTram?'TRAM 9/17 · RIJSWIJK':timedRun.course==='treubBowlChallenge'?'TREUBSTRAAT · BOWL':timedRun.course==='wilhelminaPump'?'WILHELMINA · PUMP LAP':timedRun.course==='elsenburgSpeed'?'ELSENBURG · SPEED':timedRun.rules.schenk?'SCHENK · GRIND':timedRun.course==='cromvlietJam'?'CROMVLIET · SKATE JAM':timedRun.course==='cromvlietPumpLap'?'CROMVLIET · PUMP LAP':timedRun.course==='kortenbosCombo'?'KORTENBOS · COMBO':timedRun.course==='bokkefortJam'?'BOKKEFORT · SKATE JAM':timedRun.course==='luthmannJam'?'LUTHMANNPARK · TRICKS':timedRun.course==='loosduinenMarketSlalom'?'MARKET MADNESS':timedRun.rules.zkdRoof?'ZICHTENBURG · ROOFS':timedRun.course==='vlietSurfLap'?'VLIETPARK · SURFSKATE':timedRun.rules.tunnel?'VBW · GRIND CHALLENGE':timedCourses[timedRun.course].name.toUpperCase());
    setText('run-seconds',String(Math.ceil(timedRun.remaining)));
    $('run-clock').toggleAttribute('data-urgent',timedRun.remaining<=8);
  }
  if(practiceRun&&!practiceRun.finished){
    const {course,index,rules}=practiceRun,step=rules.steps[index];
    setText('lesson-step',rules.name.toUpperCase()+' · '+(index+1)+' / '+rules.steps.length);
    const missedRail=course==='rail'&&session.grounded&&(index===1||index===2&&session.cue==='bail');
    const practiceRoof=rules.tram&&index===0&&session.tramRoof;
    const passing=practiceRoof&&session.tramTraffic.roofPartner(practiceRoof);
    const missedPass=practiceRoof&&(!passing||(passing.distance-practiceRoof.car.distance)*practiceRoof.car.direction<-2*tramHalfLength);
    const missedRoof=rules.tram&&(session.tramTraffic.hits>0||
      (session.grounded&&!session.tramRoof&&index<3)||(index===3&&session.lastBank&&!step.done(session)));
    const pad=controllerHints(), retry=pad?'Press View to retry':touchMode?'Tap Reset to retry':'Press R to retry';
    const droppingFromWire=rules.tram&&index===2&&session.rail?.tramWire;
    let prompt=pad?step.pad:touchMode&&step.touch?step.touch:step.key;
    if(rules.tram&&index===2&&session.tramRoof) prompt=pad?'Tap A twice and hold Y to get back to the wire':
      touchMode?'Tap Ollie twice, then tap Grind as you descend':'Tap Space twice and hold S to get back to the wire';
    if(droppingFromWire){
      const {distance}=tramProject(session.x,session.z), lane=Math.sign(session.rail.tramSide);
      const blocked=session.tramTraffic.cars.some(car=>car.lane===lane&&car.distance+tramHalfLength+2>=distance);
      prompt=blocked?(pad?'Hold RT to get ahead of the tram':touchMode?'Hold Push to get ahead of the tram':'Hold ↑ to get ahead of the tram'):
        pad?'Track clear · LT + hold Y':touchMode?'Track clear · Brake, then Grind':'Track clear · ↓ + hold S';
    }
    setText('lesson-prompt',missedPass?'Missed the pass · '+retry:missedRoof?'Combo interrupted · '+retry:
      missedRail?'Missed the rail · '+retry:prompt);
  }
  if(calls&&!timedRun.finished){
    const call=calls[timedRun.passed];
    setText('call-trick',call.name);
    setText('call-input',(controllerHints()?call.pad:touchMode&&call.touch?call.touch:call.key)+' · Land and bank it');
  }
  setText('speed',String(Math.round(session.speed*3.6)));
  setText('stance',timedRun?.rules.hoekMetro?'GRIND · '+Math.floor(session.hoekMetroGrindDistance)+' / '+grindGoal+' M':timedRun?.rules.hoekBarrier?'GRIND · '+Math.floor(session.hoekBarrierGrindDistance)+' / '+grindGoal+' M':timedRun?.rules.westlandRoof?'GRIND · '+Math.floor(session.westlandGrindDistance)+' / '+grindGoal+' M':timedRun?.rules.wassCoaster?'GRIND · '+Math.floor(session.wassCoasterGrindDistance)+' / '+grindGoal+' M':timedRun?.rules.leidsGrind?'GRIND · '+Math.floor(session.leidsGrindDistance)+' / '+grindGoal+' M':timedRun?.rules.delftRoof?'GRIND · '+Math.floor(session.delftRoofGrindDistance)+' / '+grindGoal+' M':timedRun?.rules.delftVliet?'GRIND · '+Math.floor(session.delftVlietGrindDistance)+' / '+grindGoal+' M':timedRun?.rules.rijswijkTram?'GRIND · '+Math.floor(session.rijswijkGrindDistance)+' / '+grindGoal+' M':timedRun?.rules.schenk?'GRIND · '+Math.floor(session.schenkGrindDistance)+' / '+grindGoal+' M':timedRun?.rules.zkdRoof?'GRIND · '+Math.floor(session.zkdGrindDistance)+' / '+grindGoal+' M':timedRun?.rules.wateringGrind?'GRIND · '+Math.floor(session.wateringGrindDistance)+' / '+grindGoal+' M':timedRun?.rules.segbroekGrind?'GRIND · '+Math.floor(session.segbroekGrindDistance)+' / '+grindGoal+' M':timedRun?.rules.tunnel?'GRIND · '+Math.floor(session.tunnelGrindDistance)+' / '+grindGoal+' M':sceneWorld.tram?'GRIND · '+Math.floor(session.tramGrindDistance)+(grindGoal?' / '+grindGoal:'')+' M':
    venue==='bowl'&&session.flowWalls>0?'WALLS · '+session.flowWalls:
    session.cruise?(session.boostTime>0?'BOOST':session.cruise===2?'SLOW CRUISE':'CRUISE'):boards[session.board].badge);
  const showTrack=musicEnabled&&sound.music&&!sound.music.paused&&time<trackNoticeUntil;
  $('track-now').hidden=!showTrack;
  if(showTrack) setText('track-now','♪ '+soundtrack[sound.trackIndex].title);
  const {x,z}=session, zone=sceneWorld.district(x,z);
  const linkedDuindorp=sceneWorld.duindorpAt?.(x,z), inDuindorp=sceneWorld.duindorp||linkedDuindorp;
  const localX=x-duindorpLinkOffset.x, localZ=z-duindorpLinkOffset.z;
  const cityDistrict=sceneWorld.haagseLinkAt?.(x,z)&&cityPlace(x,z);
  const centerDistrict=sceneWorld.centerAt?.(x,z)&&centerPlace(x,z);
  const stationDistrict=sceneWorld.centerAt?.(x,z)&&stationLandAt(x,z);
  const southDistrict=sceneWorld.southAt?.(x,z)&&coastSouthPlace(x,z);
  const hoodDistrict=sceneWorld.hoodAt?.(x,z)&&hoodPlace(x,z);
  const downtownDistrict=sceneWorld.downtownAt?.(x,z)&&downtownPlace(x,z);
  const royalDistrict=sceneWorld.royalAt?.(x,z)&&royalPlace(x,z);
  const northDistrict=sceneWorld.northDuneAt?.(x,z)&&northPlace(x,z);
  const hsDistrict=sceneWorld.hsAt?.(x,z)&&hsPlace(x,z);
  const marketDistrict=sceneWorld.marketAt?.(x,z)&&marketPlace(x,z);
  const hkDistrict=sceneWorld.hoekAt?.(x,z)&&hkPlace(x,z);
  const wlDistrict=sceneWorld.westlandAt?.(x,z)&&wlPlace(x,z);
  const wassDistrict=sceneWorld.wassAt?.(x,z)&&wassPlace(x,z);
  const leidsDistrict=sceneWorld.leidsAt?.(x,z)&&leidsPlace(x,z);
  const delftDistrict=sceneWorld.delftAt?.(x,z)&&delftPlace(x,z);
  const rijswijkDistrict=sceneWorld.rijswijkAt?.(x,z)&&rijswijkPlace(x,z);
  const urbanDistrict=sceneWorld.urbanAt?.(x,z)&&urbanPlace(x,z);
  const loosduinenDistrict=sceneWorld.loosduinenAt?.(x,z)&&loosduinenPlace(x,z);
  const wateringDistrict=sceneWorld.wateringAt?.(x,z)&&wateringPlace(x,z);
  const segbroekDistrict=sceneWorld.segbroekAt?.(x,z)&&segbroekPlace(x,z);
  const eastsideDistrict=sceneWorld.eastsideAt?.(x,z)&&eastsidePlace(x,z);
  const westsideDistrict=sceneWorld.westsideAt?.(x,z)&&westsidePlace(x,z);
  const southsideDistrict=sceneWorld.southsideAt?.(x,z)&&southsidePlace(x,z);
  const industrialDistrict=sceneWorld.industrialAt?.(x,z)&&industrialPlace(x,z);
  const coastEntrance=sceneWorld===world&&z<-211&&x>=9&&x<=32;
  const haagseDistrict=stationDistrict?'Den Haag Centraal':hkDistrict||wlDistrict||wassDistrict||leidsDistrict||delftDistrict||rijswijkDistrict||urbanDistrict||loosduinenDistrict||wateringDistrict||segbroekDistrict||eastsideDistrict||westsideDistrict||southsideDistrict||industrialDistrict||marketDistrict||hsDistrict||northDistrict||downtownDistrict||royalDistrict||hoodDistrict||southDistrict||centerDistrict||cityDistrict||(sceneWorld.haagseLinkAt?.(x,z)&&haagseLinkPlace(x,z));
  const forumDistrict=linkedDuindorp&&forumPlace(localX,localZ);
  const statenDistrict=linkedDuindorp&&!forumDistrict&&statenPlace(localX,localZ);
  const canalPlace=linkedDuindorp&&!forumDistrict&&!statenDistrict&&canalLoopPlace(localX,localZ);
  $('hud').toggleAttribute('data-duindorp',Boolean(inDuindorp));
  $('hud').toggleAttribute('data-statenkwartier',Boolean(statenDistrict));
  $('hud').toggleAttribute('data-forum',Boolean(forumDistrict));
  const atSunsetSlide=zone===4&&sunsetSlideAt(x,z);
  const atMegaFlow=zone===4&&megaFlowAt(x,z);
  const atMegaBanks=zone===4&&megaBanksAt(x,z);
  const atRoofDescent=zone===6&&roofDescentAt(x,z);
  const atFreightLine=zone===6&&freightLineAt(x,z);
  const atBoardwalkLine=zone===5&&boardwalkLineAt(x,z);
  const atDuneBank=zone===1&&duneBankAt(x,z);
  const district=$('district');
  if(district.dataset.zone!==String(zone)) district.dataset.zone=String(zone);
  const spot=timedRun?.course==='hoekPumpLap'&&hkDistrict?'STRAND PUMPTRACK':timedRun?.course==='hoekBarrierGrind'&&hkDistrict?'MAESLANTKERING':timedRun?.course==='naaldwijkPumpLap'&&wlDistrict?'NAALDWIJK PUMPTRACK':timedRun?.course==='greenhouseGrind'&&wlDistrict?'GREENHOUSE ROOFS':timedRun?.course==='wassPumpLap'&&wassDistrict?'DUINRELL PUMPTRACK':timedRun?.course==='leidsPumpLap'&&leidsDistrict?'VREUGD EN RUST':timedRun?.course==='leidsMallJam'&&leidsDistrict?'MALL PLAZA':timedRun?.course==='wilhelminaPump'&&rijswijkDistrict?'WILHELMINAPARK':timedRun?.course==='treubBowlChallenge'&&rijswijkDistrict?'TREUBSTRAAT BOWL':timedRun?.course==='cromvlietPumpLap'&&urbanDistrict?'CROMVLIETPARK':timedRun?.rules.kortenbos&&urbanDistrict?'KORTENBOS':timedRun?.rules.cromvliet&&urbanDistrict?'CROMVLIETPARK':timedRun?.rules.schenk&&urbanDistrict==='Schenkviaduct · Grindroute'?'SCHENKVIADUCT':timedRun?.rules.bokkefort&&loosduinenDistrict==='Wijkpark Bokkefort · Skatepark'?'BOKKEFORT':timedRun?.rules.luthmann&&loosduinenDistrict==='Architect Luthmannpark'?'LUTHMANNPARK':timedRun?.rules.tunnel&&eastsideDistrict==='Victory Boogie Woogietunnel'?'VBW TUNNEL':
    combo?'COMBO CHALLENGE':roofPractice?'ROOF PRACTICE':sceneWorld.tram?(timedRun?tramStops[Math.min(timedRun.passed,tramStops.length-1)]:nearestTramStop(x,z)).name.toUpperCase():
    sceneWorld.duindorp?sceneWorld.place(x,z).toUpperCase():
    haagseDistrict?haagseDistrict.toUpperCase():coastEntrance?'ZWARTE PAD':linkedDuindorp?sceneWorld.duindorpPlace(x,z).toUpperCase():
    sceneWorld.yantai?sceneWorld.place(x,z):sceneWorld.arena?'NORTH SEA PUMPTRACK':
    zone===6?(atRoofDescent?'HAVEN YARD DESCENT':atFreightLine?freightLine.name.toUpperCase():'HAVEN ROOFTOPS'):
    zone===5?(harborCrossing(x,z)?'HARBOR CROSSING':atBoardwalkLine?boardwalkLine.name.toUpperCase():
      world.pumpTrack(x,z)?'ZUIDERSTRAND PUMP TRACK':'ZUIDERSTRAND'):
    zone===4?(world.bowlAt(x,z)?'MEGA VERT BOWL':atSunsetSlide?'SUNSET SLIDE':
      atMegaFlow?megaFlow.name.toUpperCase():atMegaBanks?megaBanks.name.toUpperCase():'NORTH SEA MEGA PARK'):
    zone===3?(world.overlook(x,z)?'MADURODAM OVERLOOK':world.bridge(x,z)?'WESTBROEKPARK BRIDGE':'WESTBROEKPARK'):
    zone===2?(muzeeForecourt(x,z)?'MUZEE FORECOURT':z<-33&&z>-60?'MUZEE STREETS':'BADPLAATS STREETS'):
    world.bowlSpot(x,z)?'HART BEACH BOWL':world.pier(x,z)?'SCHEVENINGEN PIER':world.innerHarbor(x,z)?'INNER HARBOR':
    sculptureTerrace(x,z)?'BEELDEN AAN ZEE':
    world.harbor(x,z)?'PORT OF SCHEVENINGEN':
    world.dunes(x,z)?atDuneBank?duneBank.name.toUpperCase():'OOSTDUINPARK':x<promenadeEdge?'NORTH SEA BEACH':
    z< -128?'CARLTON BEACH':z< -68?'KURHAUS BOULEVARD':z< -49?'SEA LIFE':
    z>37?'LIGHTHOUSE PROMENADE':z<0&&z> -48&&x> -4&&x<26?'SKATE PLAZA':'BOULEVARD';
  setText('district',sceneWorld.tram?'TRAM 9 · '+spot:stationDistrict?spot:hkDistrict?(/^(HOEK|WESTLAND) ·/.test(spot)?spot:'HOEK · '+spot):wlDistrict?(/^(WESTLAND|MONSTER|NAALDWIJK) ·/.test(spot)?spot:'WESTLAND · '+spot):wassDistrict?(/^(WASSENAAR|DUINRELL|LEIDSCHENDAM) ·/.test(spot)?spot:'WASSENAAR · '+spot):leidsDistrict?(/^(VOORBURG|DELFT|RIJSWIJK) ·/.test(spot)?spot:(z<260?'LEIDSCHENDAM · ':z<1350?'VOORBURG · ':'VLIET · ')+spot):delftDistrict?'DELFT · '+spot:rijswijkDistrict?'RIJSWIJK · '+spot:urbanDistrict?'DEN HAAG · '+spot:downtownDistrict?'CENTRUM · '+spot:hoodDistrict?((spot==='DUINOORD'||spot==='ZEEHELDENKWARTIER')?spot:(x<720?'DUINOORD · ':'ZEEHELDENKWARTIER · ')+spot):haagseDistrict?'DEN HAAG · '+spot:statenDistrict||forumDistrict?'STATENKWARTIER · '+spot:canalPlace?'KANAALROUTE · '+spot:
    inDuindorp?'DUINDORP · '+spot:sceneWorld.yantai?'LEVEL 3 · YANTAI / '+spot:'LEVEL '+zone+' · '+spot);
  const latest=session.pending.at(-1)?.name;
  const overhead=session.rail?.tramWire;
  const onTramRoof=Boolean(session.tramRoof);
  const roofPartner=onTramRoof&&(!roofPractice||practiceRun.index===0)&&session.tramTraffic.roofPartner(session.tramRoof);
  const roofFlightTime=2*boards[session.board].jump*.87/skateGravity;
  const roofReady=roofPartner&&session.tramTraffic.canHopToRoof(session,roofPartner,roofFlightTime,1/30);
  const roofsApproaching=roofPartner&&(roofPartner.distance-session.tramRoof.car.distance)*
    (session.tramRoof.car.direction-roofPartner.direction)>0;
  const roofHop=Boolean(session.air?.tramRoofHop);
  const missedRoof=roofHop&&session.vy<0&&session.y<tramRoofHeight;
  const crossingRoofs=roofHop&&!missedRoof;
  const wireJump=session.air?.tramRoofWire||session.air?.tramComboLift;
  const returningToWire=wireJump&&session.air.boosted;
  const canBoostToWire=wireJump&&!returningToWire;
  $('combo').toggleAttribute('data-overhead',Boolean(overhead||onTramRoof||crossingRoofs));
  setText('combo',crossingRoofs?'ROOF TO ROOF':onTramRoof?'TRAM ROOF':session.rail?(overhead?'WIRE · ':'')+session.rail.trick.toUpperCase():
    session.manual?session.manual.name+' · '+session.manual.seconds.toFixed(1)+' s':
    session.dance?'Cross-step · '+Math.floor(100*session.dance.age/session.dance.duration)+'%':
    session.air?.grabbing?'Indy Grab':session.air?.flip?.kind??
    (session.air?.boosted?'High Ollie':latest?latest+' · '+session.comboValue().toLocaleString():session.air?.ollie?'Ollie':''));
  const showingSkillNotice=time<skillNoticeUntil;
  const roofLanded=onTramRoof&&!showingSkillNotice&&session.messageTime>0&&session.message==='Roof to roof';
  $('toast').toggleAttribute('data-roof-landed',roofLanded);
  setText('toast',showingSkillNotice?skillNotice:session.messageTime>0?session.message:'');
  const pad=controllerHints();
  const touchControls=$('touch-controls');
  touchControls.querySelector('[data-ride="push"]').toggleAttribute('data-ready',session.pumpReady);
  touchControls.toggleAttribute('data-grinding',Boolean(session.rail));
  const grindHint=pad?'X / B to turn · Camera stick to look':
    touchMode?'Tap ↶ / ↷ to turn on the rail':'A / D to turn · Q / E to look';
  const pavilionCorner=timedRun?.course==='yantaiPavilion'&&[2,3,6,7].includes(timedRun.passed);
  const tramWarning=(session.tramTraffic?.warning??0)*(session.rail?.sign??1);
  const pairAhead=tramWarning&&session.tramTraffic.warningPair;
  const tramSide=tramWarning<0?'left':'right';
  const tramAlert=tramWarning?(pairAhead?'Two trams nearby':session.tramTraffic.warningBehind?'Tram behind':'Tram ahead')+
    ' · '+Math.ceil(session.tramTraffic.warningDistance)+' m · ':'';
  const ramp=session.grounded&&sceneWorld.tramRampAt?.(x,z);
  const roofBelow=overhead&&session.tramTraffic.canBoardRoof(session,1/30);
  const comboGroundRail=combo&&session.rail?.tramSide&&!overhead;
  const hint=$('hint');
  hint.toggleAttribute('data-tram-warning',Boolean(tramWarning));
  const tramOllie=pad?'A':touchMode?'Ollie':'Space';
  const tramBrake=pad?'LT':touchMode?'Brake':'↓';
  const catchRail=pad?'Hold Y':touchMode?'Tap Grind as you descend':'Hold S';
  const roofRight=roofPartner&&roofPartner.lane*session.tramRoof.car.direction>0;
  const roofArrow=roofRight?'→':'←';
  const roofSide=pad?'stick '+roofArrow:roofArrow;
  const roofCue=tramWarning?'':roofReady?'ready':roofPartner?(roofsApproaching?'waiting':'passed'):
    missedRoof?'missed':'';
  if(roofCue!==(hint.dataset.roofCue??'')){
    if(roofCue) hint.dataset.roofCue=roofCue;
    else hint.removeAttribute('data-roof-cue');
  }
  const touchRoofGuide=roofReady&&touchMode?(roofRight?'right':'left'):'';
  if(touchRoofGuide!==(touchControls.dataset.roofGuide??'')){
    if(touchRoofGuide) touchControls.dataset.roofGuide=touchRoofGuide;
    else touchControls.removeAttribute('data-roof-guide');
  }
  hint.toggleAttribute('data-tram-tip',Boolean(overhead||ramp||onTramRoof||roofCue||canBoostToWire||returningToWire||comboGroundRail));
  const tramDistance=sceneWorld.tram&&!timedRun&&!practiceRun?tramProject(x,z).distance:null;
  const tramForward=tramDistance!==null&&Math.cos(session.heading-tramPose(tramDistance).heading)>0;
  const nearTramExit=tramDistance!==null&&(tramForward?tramDistance>tramLength-22:tramDistance<19)&&session.grounded&&!session.rail;
  setText('hint',sceneWorld.tram?(pairAhead&&session.rail?tramAlert+tramSide+' + '+tramOllie+' to the sidewalk':
    tramWarning&&session.rail?tramAlert+(pad?tramSide+' + A · Hold Y to catch':
    touchMode?tramSide+' + Ollie · Tap Grind':(tramWarning<0?'←':'→')+' + Space · Hold S to catch'):
    tramWarning?tramAlert+'Move '+tramSide:
    roofReady?'Jump now · Hold '+roofSide+', tap '+tramOllie:
    roofPartner?(roofsApproaching?'Wait for the passing tram':'Tram passed · '+tramOllie+' ×2 to the wire'):
    onTramRoof?(roofPractice&&practiceRun.index>0?'':tramOllie+' to the track · '+tramOllie+' ×2 to the wire · '+catchRail):
    crossingRoofs?'':
    missedRoof?'Roof missed · '+catchRail:
    canBoostToWire?tramOllie+' again for the wire':
    returningToWire?'Catch the wire · '+catchRail:
    overhead&&roofPractice&&practiceRun.index>=2?'':
    roofBelow?'Tram below · '+tramOllie+' / '+tramBrake+' to board':
    overhead?(pad?'Tap LT to drop · Hold Y':touchMode?'Tap Brake to drop onto the track':'Tap ↓ to drop · Hold S'):
    comboGroundRail?(session.speed>=tramComboLiftSpeed?tramOllie+' ×2 up to the wire · '+catchRail:
      (pad?'Hold RT':touchMode?'Hold Push':'Hold ↑')+' to build speed for the wire'):
    session.rail?(pad?'Hold RT + Y · X / B to turn':touchMode?'Hold Push · Tap ↶ / ↷':'Hold ↑ + S · A / D to turn'):
    nearTramExit?'Ride through the gold gateway to '+(tramDistance<19?'Scheveningen':'Den Haag Centraal'):
    ramp?(tramOllie+(ramp.double?' ×2':'')+' at the chevrons · '+catchRail):
    pad?'RT to the stripe · A to ollie · Hold Y':touchMode?'Push to the stripe · Ollie · Tap Grind near the rail':
      '↑ to the stripe · Space to ollie · Hold S'):practiceRun?'':session.rail?grindHint:race?(pavilionCorner?'Brake for the terrace corner':
    (sceneWorld.duindorp||timedRun.rules.canal||timedRun.rules.forum||timedRun.rules.haagse)&&race[timedRun.passed]?.name?'Next gate · '+race[timedRun.passed].name:
    race[timedRun.passed]?.centerY!==undefined?'Clear the orange gate in the air':'Ride through the next gate in order'):
    venue==='bowl'?(pad?'Hold RT to pump through the bowl':touchMode?'Hold Pump through the bowl':'Hold ↑ to pump through the bowl'):
    venue==='pump'?(session.pumpReady?(pad?'Pump now · RT':touchMode?'Pump now':'Pump now · ↑'):
      pad?'Tap RT just after each crest':touchMode?'Tap Pump just after each crest':'Tap ↑ just after each crest'):
    sceneWorld.yantai?(pad?'Use Ride for the timed Yantai routes · View resets':'Use Ride for the timed Yantai routes · R resets'):
    sceneWorld.duindorp?(pad?'View returns to the nearest start spot':touchMode?'Reset returns to the nearest start spot':'R returns to the nearest start spot'):
    stationDistrict?'Gold arrows · Tram 9 gateway / Malieveld · Rail link to Rijswijk':
    hkDistrict?(hkDistrict.includes('Grind')?'Link the elevated rails · Double-ollie the gap':hkDistrict.includes('Pumptrack')?'Carve the banks · Pump down the rollers':hkDistrict.includes('Bowl')?'Hold Pump to build speed and link airs':'Blue route · Hoek, Noorderpier and Westland'):
    wlDistrict?(wlDistrict.includes('Rooftops')?'Link roof rails · Double-ollie the gap':wlDistrict.includes('Pumptrack')?'Carve the banks · Pump down the rollers':wlDistrict.includes('Bowl')?'Hold Pump to build speed and link airs':'Gold Westland · Blue Hoek · Delft/Kijkduin'):
    wassDistrict?(wassDistrict.includes('Coaster')?'Grind the coaster rails · Double-ollie the gap':wassDistrict.includes('Pumptrack')?'Carve the banks · Pump down the rollers':wassDistrict.includes('Bowl')?'Hold Pump to build speed and link airs':'Mint route · Wassenaar, Duinrell and the dunes'):
    leidsDistrict?(leidsDistrict.includes('Pumptrack')?'Carve the banks · Pump down the rollers':leidsDistrict.includes('Grindroute')?'Grind the canal rails · Ollie the gap':'Orange route · Voorburg, Delft · Mint route to Wassenaar'):
    delftDistrict?(delftDistrict.includes('Rooftops')?'Link roof rails · Double-ollie the gap':delftDistrict.includes('Vliet')?'Grind the canal rails · Ollie the bridge gap':delftDistrict.includes('Bowl')?'Hold Pump to build speed and link airs':'Delft · Purple loop · Gold Westland · Orange Voorburg'):
    rijswijkDistrict?(rijswijkDistrict.includes('Bowl')?'Hold Pump to build speed and link airs':rijswijkDistrict.includes('Pumptrack')||rijswijkDistrict.includes('Elsenburg')?'Carve the banks · Pump down the rollers':'Blue route · Rijswijk · Purple route to Delft'):
    urbanDistrict?(urbanDistrict.includes('Grindroute')?'Ollie onto the viaduct rail · Hold Grind + Push · Jump the gaps':urbanDistrict.includes('Pumptrack')?'Carve the banks · Pump down the rollers':urbanDistrict.includes('Skatepark')||urbanDistrict.includes('Skateplaza')?'Link the ramps, rails and ledges':'Pink route · Kortenbos, Rivierenbuurt and Laak'):
    loosduinenDistrict?(loosduinenDistrict.includes('Rooftop')?'Link the roof rails · Double-ollie the gap':loosduinenDistrict.includes('Skatepark')?'Link the halfpipe, rails and kickers':'Lime route · Waldeck, Loosduinen and Zichtenburg'):
    wateringDistrict?(wateringDistrict.includes('Skatepark')?'Link the De Gaarde halfpipe, kickers and rails':wateringDistrict.includes('Tramroute')?'Ollie onto the tracks · Hold Grind + Push · Jump the gaps':wateringDistrict.includes('Surfskate')?'Carve the banks · Pump down the rollers':'Amber route · Wateringse Veld, Vlietpark and De Uithof'):
    segbroekDistrict?(segbroekDistrict.includes('Skatepark')?'Link the Pex halfpipe, kickers and rails':segbroekDistrict.includes('Tramroute')||segbroekDistrict.includes('Meerdervoort')?'Ollie onto the tracks · Hold Grind + Push · Jump the gaps':'Turquoise route · Segbroek, Pex and the coast'):
    eastsideDistrict?(eastsideDistrict.includes('Tunnel')||eastsideDistrict.includes('tunnel')?'Ollie onto the lit rail · Hold Grind + Push · Jump the gaps':eastsideDistrict.includes('ADO-stadion')?'Link the plaza rails, ramps and ledges':'Orange route · Voorburg link via Leidschenveen'):
    westsideDistrict?(westsideDistrict.includes('Uithof')?'Purple route · Downhill summit, bends and finish':'Purple route · Loosduinen, Madestein, Ockenburgh and Kijkduin'):
    southsideDistrict?(southsideDistrict.includes('Pumptrack')?'Pump down the rollers · Keep the green line':southsideDistrict.includes('Skatepark')?'Link the miniramp, quarterpipe and rails':'Green · Southside Loop · Purple · Westside Loop'):
    industrialDistrict?(industrialDistrict.includes('Rooftop')?'Double ollie across the roof gap · Grind the aligned rails':'Yellow · Industrial Loop · Orange · Eastside Loop and VBW tunnel'):
    marketDistrict?'Blue · Haagse Markt and Transvaal · Green · Zuiderpark':
    hsDistrict?'Red · Station Loop · Blue · Haagse Markt · Yellow · Laakhavens · Green · Zuiderpark':
    northDistrict?'Orange route · Zwarte Pad, Meijendel, Clingendael and Haagse Bos':
    coastEntrance?'Gold · Tram 9 to Centraal · Orange · Duinroute to Meijendel':
    royalDistrict?'Mint · Royal Forest Loop · Orange · Mariahoeve and Eastside Loop · Yellow · Binckhorst':
    downtownDistrict?'Lavender · Downtown Loop · Red · Chinatown and Hollands Spoor':
    hoodDistrict||sceneWorld.hoodAt?.(x,z)?'Coral route · Duinoord, Zeeheldenkwartier and Binnenhof':
    southDistrict||sceneWorld.southAt?.(x,z)?'Lime · Kijkduin · Purple Westside · Gold Westland':
    centerDistrict?'Cyan · Centre loop · Gold · Centraal · Coral · Duinoord and Zeeheldenkwartier':
    cityDistrict?'Gold · City Loop · Cyan · Den Haag Centrum':
    haagseDistrict?'Pink route · World Forum to Madurodam':
    forumDistrict?'Lavender · World Forum · Gold · Vredespaleis · Coral · Duinoord':
    statenDistrict==='Museumplaza'?(pad?'A to ollie · Hold Y to grind · Hold RB to manual':
      touchMode?'Tap Ollie, then Grind to catch a rail':'Space to ollie · Hold S to grind · Hold M to manual'):
    statenDistrict==='Frederik Hendriklaan'?'Follow the blue line along De Fred to the museums':
    statenDistrict?'Skate the Museumplaza between the two museums':
    canalPlace==='Geuzenkwartier'||canalPlace==='Gemaalplein'?'Amber for the canal · Blue for the museums':
    canalPlace?'Follow the amber arrows around the canal':
    linkedDuindorp?'Amber for the canal loop · Green for Carlton Beach':
    session===duindorpFree&&duindorpLinkAt(x,z)?'Follow the green arrows towards the harbour and Carlton Beach':
    atSunsetSlide||atMegaFlow?(pad?'Hold RT up the ramp · Hold Y to grind':touchMode?'Hold Push up the ramp · Tap Grind at the lip':
      'Hold ↑ up the ramp · Tap S at the lip'):
    atMegaBanks?(pad?'Hold LB on the downhill side of each wave':touchMode?'Build speed and roll over both waves':
      'Hold C on the downhill side of each wave'):
    atFreightLine||atBoardwalkLine?(pad?'RT to the stripe · A to ollie · Hold Y':touchMode?
      'Push to the stripe · Ollie · Tap Grind near the rail':'↑ to the stripe · W to ollie · Hold S'):
    atDuneBank?(pad?'Hold RT up the bank · Land between the orange lines':touchMode?
      'Hold Push up the bank · Land between the orange lines':'Hold ↑ up the bank · Land between the orange lines'):
    atRoofDescent?(pad?'RT to the stripe · A to ollie · Hold Y on descent':touchMode?
      'Push to the stripe · Ollie · Tap Grind on descent':'↑ to the stripe · W to ollie · Tap S on descent'):
    bowl?(pad?'Hold RT to carry speed up the wall · View returns to the drop-in':'Hold ↑ to carry speed up the wall · R returns to the drop-in'):
    zone===6?(pad?'Build speed and press A at the orange stripe':'Build speed and press W at the orange stripe'):
    hintTime<13&&session.cruiseEnabled?(pad?'RT ×2 Cruise  /  A ×2 High Ollie':touchMode?
      'Push ×2 Cruise  /  Ollie ×2 High Ollie':'↑ ×2 Cruise  /  W ×2 High Ollie'):
    hintTime<13?(pad?'RT Push  /  A Ollie  /  X Kickflip':touchMode?
      'Ollie then Flip or Shuv':'Arrows to ride  /  W Ollie  /  A Kickflip  /  D Shuv-it'):
    hintTime<24?(pad?'Hold Y over a rail to grind':touchMode?'Tap Grind near a rail':'Tap S near a rail to grind'):
    hintTime<33?(pad?'Hold RB while rolling to link a manual':'Hold M while rolling to link a manual'):
    boards[session.board].dance&&Math.floor(hintTime/8)%2?(pad?'Coast and hold LB + RB for a cross-step':'Coast and hold H for a cross-step'):
    zone===5?(pad?'Hold LB on the downhill side of each roller':'Hold C on the downhill side of each roller'):
    zone===4?'Follow the painted lane for the big-air jump':
    world.innerHarbor(x,z)?'Try the stair set and rail beside the quay':
    world.harbor(x,z)?'Follow the breakwater to the red beacon':
    world.dunes(x,z)?'North · Tram 9 at Zwarte Pad · South · Carlton Beach':
    zone===3?'Cross the pond or follow the path toward Madurodam':zone===2?'Follow a side street inland to Westbroekpark':
    Math.floor(hintTime/8)%2?'Pier entrance opposite the Kurhaus':'Follow a striped crossing inland to the yellow zone');
  if(!$('performance').hidden){
    const preset=renderPreset();
    setText('performance',(graphicsBudget.fps?Math.round(graphicsBudget.fps):'—')+
      ' FPS · '+(quality==='auto'?'AUTO / ':'')+preset.toUpperCase()+' · '+canvas.width+' × '+canvas.height);
  }
  drawRouteMap();
}
// Preview the paused spot without advancing the simulation or moving the follow camera.
function previewWeather(preset){
  const weather=weatherGods.preview;
  const view=chaseCamera(session,null,0,started?0:-.78,-.35);
  const wide=canvas.clientWidth>640;
  const offset=wide?Math.min(3.2,canvas.clientWidth/canvas.clientHeight*1.6):0;
  view.target[0]-=Math.cos(view.heading)*offset;
  view.target[2]-=Math.sin(view.heading)*offset;
  view.target[1]+=.5;
  const model=drawSkater(session,models,sceneWorld,riderKit);
  appendSceneryMotion(model,sceneWorld,view,time,preset);
  if(sceneWorld.tram) appendTramTraffic(model,session.tramTraffic,view.eye);
  appendWeatherEffects(model,view,time,preset,weather);
  renderer.draw(view,model,time,preset,weather.time,sceneWorld.lamps,null,weather);
}

function tick(now){
  const elapsed=(now-last)/1000, dt=clamp(elapsed,0,.065);
  last=now;
  time+=dt;
  const input=sampleInput();
  if(updates.open){requestAnimationFrame(tick);return;}
  if(riderPicker.isOpen){
    riderPicker.input(input);
    requestAnimationFrame(tick);
    return;
  }
  if(quickCheats.isOpen){
    quickCheats.input(input);
    requestAnimationFrame(tick);
    return;
  }
  if(weatherGods.isOpen){
    weatherGods.input(input);
    if(weatherGods.isOpen&&!rendererLost&&now-lastDraw>=1000/30){
      lastDraw=now;
      previewWeather(renderPreset());
    }
    requestAnimationFrame(tick);
    return;
  }
  if(travelAtlas.isOpen||raceHub.isOpen||flagLobby.isOpen){
    (flagLobby.isOpen?flagLobby:travelAtlas.isOpen?travelAtlas:raceHub).input(input);
    requestAnimationFrame(tick);
    return;
  }
  let browsed=false;
  if(active&&input.pause) setActive(false);
  else if(!active&&!rendererLost){
    browsed=browsePauseMenu(input);
    if(!browsed&&input.start){setActive(true);input.jump=false;input.jumpCount=0;}
    if(browsed&&active){input.jump=false;input.jumpCount=0;}
  }
  if(!active&&!browsed){
    if(input.menuBoard){
      const chooser=$('board');
      chooser.selectedIndex=(chooser.selectedIndex+chooser.length+input.menuBoard)%chooser.length;
      updateSetting();
    }
    if(input.menuQuality){
      $('quality').selectedIndex=clamp($('quality').selectedIndex+input.menuQuality,0,$('quality').length-1);
      updateSetting();
    }
    if(input.menuSteering){
      $('steering').selectedIndex=clamp($('steering').selectedIndex+input.menuSteering,0,2);
      updateSetting();
    }
    if(input.menuSound){
      setSetup(true);
      $('sound-level').selectedIndex=clamp($('sound-level').selectedIndex+input.menuSound,0,2);
      $('sound-settings').open=true;
      updateSetting();
    }
    if(input.menuRide){
      const chooser=$('ride-mode');
      chooser.selectedIndex=(chooser.selectedIndex+1)%chooser.length;
      refreshRideMenu();
    }
    if(input.menuRestart){
      if(!$('restart-run').hidden) restartSelectedRun();
      else if($('ride-mode').value==='free'){
        const chooser=$('scene-light');
        // Keep the familiar three quick looks on X. Weather Gods offers the full set.
        chooser.value=({sunset:'afternoon',afternoon:'twilight'})[chooser.value]??'sunset';
        $('tuning').open=true;
        updateSetting();
      }
    }
    const selectedRide=$('ride-mode').value;
    if(input.menuSpot&&(selectedRide==='free'||selectedRide==='yantai'||selectedRide==='duindorp')){
      const chooser=$(selectedRide==='yantai'?'yantai-start-spot':selectedRide==='duindorp'?'duindorp-start-spot':'start-spot');
      chooser.selectedIndex=(chooser.selectedIndex+1)%chooser.length;
      refreshRideMenu();
    }
    if(input.menuLayout||input.menuCamera||input.menuPitch||input.menuVibration){
      if(input.menuLayout) $('stick-layout').selectedIndex=1-$('stick-layout').selectedIndex;
      if(input.menuCamera) $('camera-follow').selectedIndex=1-$('camera-follow').selectedIndex;
      if(input.menuPitch) $('camera-y').selectedIndex=1-$('camera-y').selectedIndex;
      if(input.menuVibration) $('vibration').selectedIndex=1-$('vibration').selectedIndex;
      $('tuning').open=true;
      updateSetting();
    }
  }
  if(active&&duelRun&&input.duel){
    graphicsBudget.record(clamp(elapsed,0,.25),quality==='auto');
    input.duel.forEach((command,index)=>queueInput(duelPending[index],command));
    accumulator+=dt;
    while(accumulator>=frameStep){
      const nativePlayer=nativePad?duelPadSlots.indexOf(nativePad.index):-1;
      const padRider=duelRun.players[nativePlayer]?.rider, lastCue=padRider?.cueId;
      const controls=input.duel.map((command,index)=>({...command,...duelPending[index],
        throw:command.throw||duelPending[index].throwTap}));
      const eventId=duelRun.eventId;
      const finished=stepBattle(duelRun,controls,frameStep);
      if(duelRun.rules.capture) flagFeedback(duelRun,eventId,controls);
      if(duelRun.rules.snow) snowFeedback(duelRun,eventId,controls);
      if(desktop&&padRider&&vibration&&padRider.cueId!==lastCue&&vibrationCues.has(padRider.cue)){
        desktop.postMessage('rumble-'+padRider.cue);
      }
      for(const command of duelPending) Object.assign(command,clearedInput);
      accumulator-=frameStep;
      if(finished){recordBattle(duelRun);setActive(false);break;}
    }
    if(active){
      sound.update(session,sceneWorld);
      if(time-lastHud>=1/30){
        refreshDuelHud();
        lastHud=time;
      }
    }
  }else if(active&&!duelRun){
    graphicsBudget.record(clamp(elapsed,0,.25),quality==='auto');
    orbit=input.look?clamp(orbit+input.look*dt*2.7,-Math.PI,Math.PI):lerp(orbit,0,1-Math.exp(-dt*3));
    orbitPitch=input.pitch?clamp(orbitPitch+input.pitch*dt*2,-.8,1.9):lerp(orbitPitch,0,1-Math.exp(-dt*3));
    hintTime+=dt;
    if(ghost?.countdown>0){
      ghost.countdown=Math.max(0,ghost.countdown-dt);
      setText('ghost-ready',String(Math.ceil(ghost.countdown/.8)));
      $('ghost-ready').hidden=ghost.countdown===0;
    }else{
      queueInput(pending,input);
      accumulator+=dt*(session.slowMotion ? 0.5 : 1);
    }
    while(accumulator>=frameStep){
      if(pending.reset){
        camera=null;
        if(arenaRide) arenaRide.resetLap();
        if(timedRun?.rules.laps) timedRun.resetLaps();
        if(timedRun?.rules.minPumps) timedRun.remaining=timedRun.rules.seconds;
        if(timedRun?.rules.finishDistance) timedRun.remaining=timedRun.rules.seconds;
        if(timedRun?.course==='yantaiPavilion'||timedRun?.rules.tram||timedRun?.rules.duindorp||timedRun?.rules.canal||timedRun?.rules.forum||timedRun?.rules.haagse){
          timedRun=new TimedRun(timedRun.course);
          timedRun.reset(session);
          ghost=beginGhost(timedRun,ghost?.fromHub,ghost?.starter);
          $('ghost-split').hidden=!ghost;
          if(ghost?.countdown){
            accumulator=0;
            Object.assign(pending,clearedInput);
            $('ghost-ready').hidden=false;
            break;
          }
          pending.reset=false;
        }
        if(practiceRun){
          practiceRun.reset(session);
          pending.reset=false;
        }else if(timedRun?.rules.bowl){
          session.resetAt(timedRun.rules.spawn);
          pending.reset=false;
        }
      }
      const lastCue=session.cueId;
      const previous={x:session.x,z:session.z};
      const stepInput={...input,...pending};
      session.step(stepInput,frameStep);
      if(weatherGods.current.strength&&windEnabled()) applyRideWind(session,stepInput,frameStep,weatherGods.current);
      followTransit(previous);
      if(desktop&&nativePad&&controllerRiding()&&vibration&&session.cueId!==lastCue&&vibrationCues.has(session.cue)){
        desktop.postMessage('rumble-'+session.cue);
      }
      Object.assign(pending,clearedInput);
      accumulator-=frameStep;
      if(practiceRun?.advance(session)){
        updateSkills(()=>skills.finishPractice(practiceRun));
        setActive(false);
        break;
      }
      const lap=arenaRide?.advance(session,frameStep);
      if(lap){
        if(!arenaBest||lap<arenaBest){
          arenaBest=lap;
          saveSetting('record.pumpArena',lap);
          session.tell('Best lap · '+lapSeconds(lap));
        }else session.tell('Lap complete · '+lapSeconds(lap));
      }
      const completed=timedRun?.advance(session,frameStep);
      if(ghost) ghost.tick(session);
      if(completed){
        const {course,result,rules}=timedRun;
        if(ghost?.saved&&paceCourses.includes(course)&&!$('rider-kit').querySelector('[value=phantom]')&&phantomUnlocked()){
          $('rider-kit').add(new Option(riderLooks.phantom.name,'phantom'));
          ghost.unlocked=true;
        }
        const record=courseRecords[course];
        const newRecord=rules.par?result>0&&(!record||result<record):result>record;
        if(newRecord){
          courseRecords[course]=result;
          saveSetting('record.'+course,result);
          if(rules.combo) timedRun.newRecord=true;
        }
        if(rules.gates&&!rules.tram&&!rules.duindorp&&!rules.canal&&!rules.forum&&result>0) updateSkills(()=>skills.finishRace(timedRun));
        if(rules.calls&&result>0) updateSkills(()=>skills.finishTrickList(timedRun));
        if(rules.bowl&&result>0) updateSkills(()=>skills.finishBowlJam(timedRun));
        setActive(false);
        break;
      }
    }
    if(session===freeRide&&!session.cleanRide&&session.score>best){best=session.score;saveSetting('best',best);}
    if(session===tramFreeRide&&!session.cleanRide&&session.score>tramFreeBest){tramFreeBest=session.score;saveSetting('best.tramFree',tramFreeBest);}
    if(!session.cleanRide&&!arenaRide&&!sceneWorld.yantai&&!sceneWorld.tram&&!sceneWorld.duindorp){
      if(sceneWorld.duindorpAt?.(session.x,session.z)){
        if(session.lastBank) readBanks.set(session,session.lastBank);
      }else checkRideSkills();
    }
    if(session===yantaiFree&&!session.cleanRide&&session.score>yantaiBest){
      yantaiBest=session.score;
      saveSetting('best.yantai',yantaiBest);
    }
    if(session===duindorpFree&&!session.cleanRide&&session.score>duindorpBest){
      duindorpBest=session.score;
      saveSetting('best.duindorp',duindorpBest);
    }
    sound.update(session,sceneWorld);
    if(time-lastHud>=1/30){
      refreshHud();
      lastHud=time;
    }
  }
  if(!rendererLost&&(active||((started||$('overlay').hasAttribute('data-setup'))&&now-lastDraw>=1000/30))){
    const renderDt=clamp((now-lastDraw)/1000,0,.065);
    lastDraw=now;
    const preset=renderPreset();
    if(active&&duelRun) drawDuel(renderDt,preset);
    else{
      const inspect=gearPreview&&!active;
      const figure=inspect?{...session,y:sceneWorld.surface(session.x,session.z),grounded:true,turnLean:0,pushMotion:0,
        air:null,rail:null,manual:null,dance:null,pumping:false}:session;
      const view=inspect?gearCamera(figure):updateCamera(renderDt);
      const model=drawSkater(figure,models,sceneWorld,riderKit);
      const ghostPose=active&&ghost?.sample();
      if(ghostPose) model.ghost=drawGhost(ghostPose,session,models,sceneWorld,view,ghost);
      appendSceneryMotion(model,sceneWorld,view,time,preset);
      if(sceneWorld.tram) appendTramTraffic(model,session.tramTraffic,view.eye);
      if(active) appendSkateEffects(model,session,sceneWorld,time,preset);
      const gate=active&&gates[timedRun?.course]?.[timedRun.passed];
      if(gate) model.data.push(...gate.data);
      if(active&&practiceRun?.course==='rail') model.data.push(...railGuide.data);
      const weather=sceneWorld.snowPark?null:weatherGods.current;
      appendWeatherEffects(model,view,time,preset,weather);
      renderer.draw(view,model,time,preset,sceneWorld.snowPark?'aurora':sceneLight,sceneWorld.lamps,null,weather);
    }
  }
  requestAnimationFrame(tick);
}

const drivingKeys=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space',
  'KeyJ','KeyK','KeyU','KeyI','KeyG','KeyC','KeyL','KeyM','KeyN','KeyH','KeyQ','KeyE','KeyR','Escape']);
for(const layout of duelKeyboards) for(const key of Object.values(layout)) drivingKeys.add(key);
window.addEventListener('keydown',event=>{
  if(riderPicker.isOpen){riderPicker.keydown(event);return;}
  if(travelAtlas.isOpen||raceHub.isOpen||flagLobby.isOpen||weatherGods.isOpen) return;
  if(!event.repeat&&!event.ctrlKey&&!event.altKey&&!event.metaKey&&session&&!rendererLost){
    if(event.code==='KeyF'&&(!active||!duelRun)){
      event.preventDefault();
      openMap();
      return;
    }
    if(!active&&!(event.target instanceof HTMLSelectElement)){
      const setup=$('overlay').hasAttribute('data-setup');
      if(event.code==='KeyP'&&!setup){
        event.preventDefault();
        riderPicker.open();
        return;
      }
      if(event.code==='KeyM'){
        event.preventDefault();
        weatherGods.open();
        return;
      }
      if(event.code==='KeyB'&&!$('snow-open').hidden){
        event.preventDefault();
        flagLobby.open('snowBattle');
        return;
      }
      if(event.code==='KeyT'&&!$('flag-open').hidden){
        event.preventDefault();
        flagLobby.open();
        return;
      }
      if(event.code==='KeyG'){
        event.preventDefault();
        raceHub.open();
        return;
      }
      if(event.code==='KeyV'||(event.code==='Escape'&&setup)){
        event.preventDefault();
        setSetup(!setup);
        return;
      }
      if(!setup&&(event.code==='ArrowUp'||event.code==='ArrowDown')){
        event.preventDefault();
        const items=Array.from($('overlay').querySelectorAll('button')).filter(button=>button.getClientRects().length&&!button.disabled);
        const step=event.code==='ArrowDown'?1:-1;
        items[(items.indexOf(document.activeElement)+step+items.length)%items.length]?.focus();
        return;
      }
    }
  }
  if(active&&event.isTrusted&&(sound.context?.state==='suspended'||(musicEnabled&&sound.music?.paused))){
    sound.playback(true,soundLevel,musicEnabled);
  }
  if(active&&event.code==='F3'){
    event.preventDefault();
    if(!event.repeat){
      $('performance').hidden=!$('performance').hidden;
      lastHud=-Infinity;
    }
    return;
  }
  if(desktop&&event.code==='F11'){
    event.preventDefault();
    if(!event.repeat) desktop.postMessage('toggle-fullscreen');
    return;
  }
  if(active&&drivingKeys.has(event.code)) event.preventDefault();
  if(!event.repeat&&!keys.has(event.code)){
    pressed.set(event.code,(pressed.get(event.code)??0)+1);
  }
  keys.add(event.code);
});
window.addEventListener('keyup',event=>keys.delete(event.code));
function suspendRide(){
  keys.clear();
  pressed.clear();
  nativeEdges.clear();
  nativeAlternateEdges.clear();
  clearTouch();
  if(active) setActive(false);
}
window.addEventListener('blur',suspendRide);
let rendererLost=false;
window.addEventListener('pointerdown',()=>{
  if(active) sound.playback(true,soundLevel,musicEnabled);
});
canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  travelAtlas.close();
  raceHub.close();
  flagLobby.close();
  weatherGods.close();
  rendererLost=true;
  quickCheats.close();
  setActive(false);
  $('play').disabled=true;
  $('menu-note').textContent='The browser lost its graphics context. Waiting for graphics recovery.';
});
canvas.addEventListener('webglcontextrestored',()=>{
  try{
    renderer=createRenderer(canvas);
    renderer.upload(sceneWorld);
    rendererLost=false;
    $('play').disabled=false;
    setActive(false);
  }catch(error){$('menu-note').textContent=error.message;}
});

try{
  renderer=createRenderer(canvas);
  world=makeWorld();
  if(location.protocol!=='file:'){
    import('./physics/bowl-contact.mjs')
      .then(({makeBowlContact})=>makeBowlContact(world.hartBowlTriangles,hartBowl.rim,hartBowl.base))
      .then(contact=>{hartBowlContact=contact;})
      .catch(error=>console.warn('Hart Beach uses the built-in bowl surface:',error));
  }
  models=makeSkaterModels();
  gates=makeGateModels(world);
  railGuide=makeRailPracticeGuide(world);
  freeRide=session=new SkateSession(world);
  freeRide.cruiseEnabled=true;
  showWorld(world);
  for(const [key,spec] of Object.entries(boards)) $('board').add(new Option(spec.name,key));
  for(const [key,kit] of Object.entries(riderLooks)){
    if(key!=='phantom'||phantomUnlocked()) $('rider-kit').add(new Option(kit.name,key));
  }
  $('rider-kit').add(new Option('Agent T','agent-t'));
  for(const [key,spot] of Object.entries(rideSpots)) $('start-spot').add(new Option(spot.name,key));
  for(const [key,spot] of Object.entries(yantaiSpots)) $('yantai-start-spot').add(new Option(spot.name,key));
  for(const [key,spot] of Object.entries(linkedDuindorpSpots)) $('duindorp-start-spot').add(new Option(spot.name,key));
  const scoreOptions=document.createElement('optgroup'),raceOptions=document.createElement('optgroup');
  const practiceOptions=document.createElement('optgroup');
  const trickOptions=document.createElement('optgroup');
  const venueOptions=document.createElement('optgroup');
  const yantaiOptions=document.createElement('optgroup');
  scoreOptions.label='Score attack';
  raceOptions.label='Checkpoint runs';
  trickOptions.label='Trick challenges';
  venueOptions.label='Spot sessions';
  yantaiOptions.label='Yantai routes';
  practiceOptions.label='Practice';
  for(const [key,course] of Object.entries(timedCourses)){
    if(course.localDuel||course.tram) continue;
    (course.yantai?yantaiOptions:course.venue?venueOptions:course.gates?raceOptions:course.calls||course.bowl?trickOptions:scoreOptions)
      .append(new Option(course.name+' · '+course.seconds+' s',key));
  }
  for(const [key,lesson] of Object.entries(practiceCourses)) practiceOptions.append(new Option(lesson.name,key));
  $('ride-mode').append(scoreOptions,raceOptions,trickOptions,venueOptions,practiceOptions,yantaiOptions);
  $('flag-open').hidden=false;
  $('snow-open').hidden=false;
  for(const [key,course] of Object.entries(timedCourses)){
    if(course.capture||course.snow) $('ride-mode').add(new Option('Battle · '+course.name,key));
    else if(course.localDuel&&!defaultTouch) $('ride-mode').add(new Option('2 players · '+course.name,key));
  }
  for(const goal of skillGoals){
    const row=document.createElement('li'), name=document.createElement('strong'), task=document.createElement('small');
    name.textContent=goal.name;
    task.textContent=goal.task;
    row.append(name,task);
    skillRows.set(goal.id,row);
    $('skill-list').append(row);
  }
  refreshSkills();
  const selectedBoard=readSetting('board','skate');
  $('board').value=Object.hasOwn(boards,selectedBoard)?selectedBoard:'skate';
  const selectedQuality=readSetting('quality','medium');
  $('quality').value=['low','medium','high','auto'].includes(selectedQuality)?selectedQuality:'medium';
  const selectedSteering=readSetting('steering','standard');
  $('steering').value=Object.hasOwn(steeringPresets,selectedSteering)?selectedSteering:'standard';
  const selectedSound=readSetting('sound','full');
  $('sound-level').value=Object.hasOwn(soundLevels,selectedSound)?selectedSound:'full';
  for(const [id,fallback] of [['wheel-volume','70'],['music-volume','100']]){
    const field=$(id), value=readSetting(id,fallback);
    field.value=Array.from(field.options).some(option=>option.value===value)?value:fallback;
    field.addEventListener('change',updateSetting);
  }
  $('music-level').value=readSetting('music','on')==='off'?'off':'on';
  soundtrack.forEach(({title},index)=>$('music-track').add(new Option(title,String(index))));
  const selectedTrack=soundtrack.findIndex(track=>track.id===readSetting('musicTrack',''));
  $('music-track').value=String(Math.max(0,selectedTrack));
  $('stick-layout').value=readSetting('stickLayout','standard')==='southpaw'?'southpaw':'standard';
  const savedInputMode=readSetting('inputMode','auto');
  $('input-mode').value=['auto','keyboard','controller','touch'].includes(savedInputMode)?savedInputMode:'auto';
  setInputMode();
  $('input-mode').addEventListener('change',setInputMode);
  for(const [id] of QuickCheats.entries){
    const select=$('cheat-'+id);
    select.value='off';
    select.addEventListener('change',()=>quickCheats.sync(currentCheats()));
  }
  $('keyboard-info').addEventListener('click',()=>{
    const help=$('keyboard-help'), open=help.hidden;
    setKeyboardHelp(open);
    if(open) help.scrollIntoView({block:'nearest'});
  });
  $('camera-follow').value=readSetting('cameraFollow','chase')==='steady'?'steady':'chase';
  $('camera-y').value=readSetting('cameraY','normal')==='inverted'?'inverted':'normal';
  $('vibration').value=readSetting('vibration','on')==='off'?'off':'on';
  const selectedLight=readSetting('lighting','sunset');
  $('scene-light').value=Array.from($('scene-light').options).some(o=>o.value===selectedLight)?selectedLight:'sunset';
  weatherGods.restore();
  const selectedKit=readSetting('riderKit','rhino');
  $('rider-kit').value=Array.from($('rider-kit').options).some(option=>option.value===selectedKit)?selectedKit:'rhino';
  best=Math.max(0,Number(readSetting('best',0))||0);
  updateSetting(false);
  $('board').addEventListener('change',updateSetting);
  $('quality').addEventListener('change',updateSetting);
  $('steering').addEventListener('change',updateSetting);
  $('sound-level').addEventListener('change',updateSetting);
  $('music-level').addEventListener('change',updateSetting);
  $('music-track').addEventListener('change',updateSetting);
  for(const id of ['stick-layout','camera-follow','camera-y','scene-light','vibration']) $(id).addEventListener('change',updateSetting);
  $('ride-mode').addEventListener('change',refreshRideMenu);
  $('ghost-mode').value=readSetting('ghostMode','on')==='off'?'off':'on';
  $('ghost-mode').addEventListener('change',()=>saveSetting('ghostMode',$('ghost-mode').value));
  $('setup-open').addEventListener('click',()=>setSetup(true));
  $('setup-back').addEventListener('click',()=>setSetup(false));
  $('race-open').addEventListener('click',()=>raceHub.open());
  $('flag-open').addEventListener('click',()=>flagLobby.open());
  $('snow-open').addEventListener('click',()=>flagLobby.open('snowBattle'));
  $('map-open').addEventListener('click',openMap);
  routeMap.addEventListener('click',openMap);
  routeMap.addEventListener('keydown',event=>{
    if(event.code==='Enter'||event.code==='Space'){event.preventDefault();openMap();}
  });
  $('start-spot').addEventListener('change',refreshRideMenu);
  $('yantai-start-spot').addEventListener('change',refreshRideMenu);
  $('duindorp-start-spot').addEventListener('change',refreshRideMenu);
  $('restart-run').addEventListener('click',restartSelectedRun);
  $('rider-kit').addEventListener('change',updateSetting);
  $('gear-view').addEventListener('click',()=>setGearPreview(!gearPreview));
  $('play').addEventListener('click',()=>setActive(true));
  $('pause').addEventListener('click',()=>setActive(false));
  $('duel-pause').addEventListener('click',()=>setActive(false));
  $('leave-level').addEventListener('click',()=>{
    if(sceneWorld.flagPark||sceneWorld.snowPark){
      duelRun=null;
      duelCameras=[null,null];
      duelPadSlots=null;
      camera=null;
    }
    timedRun=null;
    practiceRun=null;
    returnToCoast();
    $('ride-mode').value='free';
    setActive(false);
  });
  refreshRideMenu();
  $('play').focus({preventScroll:true});
  requestAnimationFrame(tick);
}catch(error){
  $('play').disabled=true;
  $('menu-note').textContent=error.message;
  console.error(error);
}
