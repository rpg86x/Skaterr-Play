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
const desktop=window.skaterrDesktop===true?window.chrome?.webview:null;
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
    if(!active||!touchMode||duelRun) return;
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
  const enabled=touchMode&&!duelRun;
  document.body.classList.toggle('touch-layout',enabled);
  $('touch-controls').hidden=!enabled;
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
let renderer, world, sceneWorld, pumpWorld, yantaiWorld, tramWorld, session, freeRide, yantaiFree, models, gates, railGuide, camera;
let timedRun=null, practiceRun=null, duelRun=null;
let duelCameras=[null,null];
let duelPadSlots=null, duelControllers=[false,false];
let arenaRide=null;
let freeStartSpot='plaza';
let yantaiStartSpot='entrance';
const clearedInput={jump:false,jumpCount:0,pushPress:0,brakePress:0,pumpPress:false,grindTap:false,flip:null,reset:false};
const pending={...clearedInput};
const duelPending=[{...clearedInput},{...clearedInput}];

function queueInput(target,input){
  target.jump ||= input.jump;
  target.jumpCount+=input.jumpCount??0;
  target.pushPress+=input.pushPress??0;
  target.brakePress+=input.brakePress??0;
  target.pumpPress ||= input.pumpPress;
  target.grindTap ||= input.grindTap;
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
  return rules?.par ? record?(record/1000).toFixed(2)+' s':'—' : record.toLocaleString();
}
function timeResult(run){
  if(!run.result){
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
  {up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',jump:'KeyW',flip:'KeyA',shuv:'KeyD',
    grind:'KeyS',manual:'KeyM',reset:'KeyR'},
  {up:'KeyI',down:'KeyK',left:'KeyJ',right:'KeyL',jump:'KeyU',flip:'KeyO',shuv:'KeyP',
    grind:'KeyH',manual:'Semicolon',reset:'KeyY'}
];
function duelKeyboard(layout){
  const jumpCount=pressed.get(layout.jump)??0;
  return {
    push:Number(keys.has(layout.up)),brake:Number(keys.has(layout.down)),
    pushPress:pressed.get(layout.up)??0,brakePress:pressed.get(layout.down)??0,
    steer:Number(keys.has(layout.right))-Number(keys.has(layout.left)),jump:jumpCount>0,jumpCount,
    flip:pressed.has(layout.flip)?'Kickflip':pressed.has(layout.shuv)?'Shuv-it':null,
    grind:keys.has(layout.grind),grindTap:pressed.has(layout.grind),
    manual:keys.has(layout.manual),reset:pressed.has(layout.reset)
  };
}
function duelGamepad(pad,count){
  const buttons=pad.buttons, steerAxis=stickLayout==='southpaw'?2:0;
  return {
    push:buttons[7]?.value??0,brake:buttons[6]?.value??0,pushPress:count(7),brakePress:count(6),
    steer:axis(pad.axes[steerAxis]),jump:count(0)>0,jumpCount:count(0),
    flip:count(2)>0?'Kickflip':count(1)>0?'Shuv-it':null,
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
  if(active&&duelRun){
    const bothConnected=pad&&alternatePad&&pad.index!==alternatePad.index;
    if(!duelPadSlots) duelPadSlots=bothConnected?[pad.index,alternatePad.index]:[null,pad?.index??null];
    if(duelPadSlots[1]===null&&pad) duelPadSlots[1]=pad.index;
    const alternateCount=index=>desktop?(nativeAlternateEdges.get(index)??0):
      Number(Boolean(alternatePad?.buttons[index]?.pressed)&&!previousAlternateButtons[index]);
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
  const label=inputMode==='keyboard'?(selectedDuel?'P2 IJKL ride · U Ollie · O Flip · P Shuv · H Grind · Y Reset':
    'Keyboard · Arrow keys to ride · W A S D for tricks'):
    inputMode==='controller'&&!pad&&!selectedDuel?'Connect a controller · Change Controls to use the keyboard':
    inputMode==='touch'&&!selectedDuel?'Touch · On-screen ride buttons':
    selectedDuel?(pad&&alternatePad&&pad.index!==alternatePad.index?'Two Xbox controllers ready':
    pad?'P1 keyboard · P2 Xbox':'P2 IJKL ride · U Ollie · O Flip · P Shuv · H Grind · Y Reset'):
    pad?(menuNavigation?'D-pad Browse / Change · A Select · B Back · Menu Ride':
    'A Ride · Right stick Browse settings · View Ride mode'):
    touchMode?'Touch controls ready':'Arrow keys to ride · W A S D for tricks';
  if($('pad').textContent!==label) $('pad').textContent=label;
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

function updateSetting(){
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
  if(!active&&(changedBoard||changedKit)) setGearPreview(true);
}
function setGearPreview(show){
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
function clearCamera(rider,eye){
  const anchor=[rider.x,rider.y+1.18,rider.z];
  const clear=cameraClearance(anchor,eye,sceneWorld.cameraSolids(anchor,eye));
  return clear===1?eye:anchor.map((value,i)=>lerp(value,eye[i],clear));
}
function refreshRideMenu(){
  const course=$('ride-mode').value;
  $('cheats-menu').hidden=course!=='free'&&course!=='yantai';
  $('tram-credit').hidden=course!=='tram9';
  const arena=course==='pump-arena';
  const duel=timedCourses[course]?.localDuel, chase=timedCourses[course]?.chase;
  const exploreYantai=course==='yantai', inYantai=exploreYantai||timedCourses[course]?.yantai;
  $('level-badge').textContent=course==='tram9'?'TRAM 9':inYantai?'LEVEL 3':arena||timedCourses[course]?.arena?'LEVEL 2':'LEVEL 1';
  const lesson=practiceCourses[course],activeRun=timedRun??practiceRun;
  const selectedRun=duel?duelRun:activeRun;
  const run=selectedRun?.course===course?selectedRun:null;
  $('spot-control').hidden=course!=='free';
  $('yantai-spot-control').hidden=!exploreYantai;
  $('course-best').hidden=course==='free'||exploreYantai||duel;
  $('course-best-label').textContent=arena?'BEST LAP':lesson?'PRACTICE':'COURSE BEST';
  if(course!=='free'&&!exploreYantai&&!duel) $('course-best-value').textContent=arena?lapSeconds(arenaBest):lesson?(skills.lessons.has(course)?'Completed':'New'):
    displayRecord(course,courseRecords[course]);
  $('restart-run').hidden=!run||run.finished;
  $('restart-run').firstChild.textContent=chase?'Restart chase ':duel?'Restart race ':lesson?'Restart practice ':'Restart timed run ';
  const movingSpot=$('start-spot').value!==freeStartSpot;
  const caption=duel?(run?.finished?'Rematch':run?(chase?'Resume chase':'Resume race'):
    chase?'Start chase':'Start two-player race'):
    exploreYantai?($('yantai-start-spot').value!==yantaiStartSpot?'Ride this spot':yantaiFree?'Resume Phoenix Lake':'Explore Phoenix Lake'):
    arena?(arenaRide?'Resume pumptrack':'Start Level 2'):course==='free'?(movingSpot?'Ride this spot':started?'Resume ride':'Start riding'):
    lesson?(run?.finished?'Repeat practice':run?'Resume practice':'Start practice'):
    run?.finished?'Retry timed run':run?'Resume timed run':'Start timed run';
  $('play').innerHTML=caption+' <span>↗</span>';
  $('menu-note').textContent=chase?
    'Player 1 is the thief. Reach Carlton Beach through the gates in 65 seconds. Player 2 is the officer. Stay close to make the tag.':
    duel?(run?.finished?'Duindorp to Carlton Beach':
    'Local split-screen. Follow the gates to Carlton Beach. First to finish and most trick points each earn a win.'):
    exploreYantai?'Explore the lakeside dam, competition circuit, beginner area, and bowl, or choose a timed Yantai route.':
    arena?'Ride the closed circuit at your own pace. Tap Pump just after a crest to build speed and beat your lap time.':
    course==='free'?(started?'Ride paused. Change your setup or head back out.':
    'Ride the boulevard, catch air in the plaza, and roll out over the North Sea.'):
    lesson?(run?.finished?'Practice complete · '+lesson.name:run?'Practice paused · step '+(run.index+1):
      course==='rail'?'Follow the painted arrows to the plaza rail. Grind to the end and roll away.':
      'Follow the prompts at your own pace.'):
    run?.finished?(run.rules.par?timeResult(run):run.rules.bowl?
      run.result?'Highest landed air · '+displayRecord(course,run.result):'No bowl air landed this run':
      run.rules.name+' · '+run.result.toLocaleString()+' points'):
    run?'Run paused · '+Math.ceil(run.remaining)+' seconds remaining':
    course==='tram9'?'Pass all 12 stops and grind at least 200 m. Steer and ollie to switch tracks when an HTM tram approaches.':
    course==='parkloop'?'Follow the paths around the pond. Ride through all 13 gates in order to set a time.':
    course==='bridgeDash'?'Cross four gates to set a time. Push straight through or ollie onto the low rail on the left.':
    course==='yantaiPavilion'?'Ride up the west ramp, brake for both terrace turns, and finish down the east ramp.':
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
  if(chase&&run?.finished){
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
function returnToCoast(){
  arenaRide=null;
  session=freeRide;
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
function setActive(riding){
  if(!session||(riding&&rendererLost)) return;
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
    if(course==='tram9'){
      if(!tramWorld){
        tramWorld=makeTramWorld();
        Object.assign(gates,makeGateModels(tramWorld));
      }
      showWorld(tramWorld);
    }else if(timedCourses[course]?.arena){
      pumpWorld??=makePumpArena();
      showWorld(pumpWorld);
    }else if(course!=='pump-arena') showWorld(onYantai?yantaiWorld:world);
    if(local){
      timedRun=null;
      practiceRun=null;
      if(!duelRun||duelRun.course!==course||duelRun.finished){
        duelRun=new CoastDuel(world,$('board').value,course);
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
    }else if(course==='free'&&(session!==freeRide||timedRun||practiceRun)){
      timedRun=null;
      practiceRun=null;
      session=freeRide;
      camera=null;
    }else if(practiceCourses[course]){
      if(practiceRun?.course!==course||practiceRun.finished){
        timedRun=null;
        practiceRun=new PracticeRun(course);
        session=new SkateSession(world);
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
      session.resetAt(timedCourses[course].spawn);
      camera=null;
    }
    if(course==='free'){
      const selected=$('start-spot').value;
      applyRideCheats(session,selected!==freeStartSpot?rideSpots[selected].spawn:null);
      freeStartSpot=selected;
    }
    updateSetting();
    if(duelRun) duelRun.configure(session.board,session.steering);
    setGearPreview(false);
    started=true;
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
  const venue=session.venue?.venue;
  $('hud').toggleAttribute('data-venue',Boolean(venue));
  $('hud').toggleAttribute('data-arena',Boolean(sceneWorld.arena));
  $('hud').toggleAttribute('data-yantai',Boolean(sceneWorld.yantai));
  $('leave-level').hidden=!sceneWorld.arena&&!sceneWorld.yantai&&!sceneWorld.tram;
  $('leave-level').textContent=sceneWorld.tram?'Exit Tram 9':sceneWorld.yantai?'Exit Level 3':'Exit Level 2';
  routeMap.setAttribute('aria-label',sceneWorld.tram?'Tram 9 stops and your rider position':
    sceneWorld.yantai?'Phoenix Lake park and your rider position':
    sceneWorld.arena?'Pumptrack circuit with your rider position':'Route map with six skating districts and your rider position');
  $('touch-controls').querySelector('[data-ride="push"]').textContent=venue?'Pump':'Push';
  refreshTouchControls();
  $('overlay').hidden=active;
  $('run-clock').hidden=!active||!(timedRun||arenaRide);
  $('lesson-hud').hidden=!active||!practiceRun;
  $('call-hud').hidden=!active||!timedRun?.rules.calls;
  $('score-record').hidden=Boolean(practiceRun);
  $('hint').hidden=Boolean(practiceRun||timedRun?.rules.calls);
  refreshRideMenu();
  if(!active&&document.hasFocus()) $('play').focus({preventScroll:true});
  if(active&&document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
function chaseCamera(rider,previous,dt,look=0,pitch=0){
  let camera=previous;
  const steady=cameraFollow==='steady';
  const desiredHeading=(rider.air?.travelHeading??rider.rail?.travelHeading??rider.heading)+look;
  const heading=camera?camera.heading+wrapAngle(desiredHeading-camera.heading)*(1-Math.exp(-dt*(steady?8:12))):desiredHeading;
  const trail=steady?6.25:5.45+rider.speed*.14;
  const sin=Math.sin(heading),cos=Math.cos(heading);
  const eye=[rider.x-sin*trail,rider.y+2.6+pitch,rider.z+cos*trail];
  const minHeight=sceneWorld.surface(eye[0],eye[2])+1.15;
  eye[1]=Math.max(eye[1],minHeight);
  const target=[rider.x+sin*3.25,rider.y+1.10,rider.z-cos*3.25];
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
  const {players,rules,countdown,elapsed,cutoff}=duelRun;
  const {firstGate,lastGate,points}=rules.trickLine;
  const nearTrickLine=player=>!rules.chase&&player.passed>=firstGate&&player.passed<=lastGate;
  const roles=rules.chase?['THIEF','POLICE']:['PLAYER 1','PLAYER 2'];
  setText('duel-input-0',roles[0]+(duelControllers[0]?' · XBOX':' · KEYBOARD'));
  setText('duel-input-1',roles[1]+(duelControllers[1]?' · XBOX':' · IJKL'));
  const tag=duelRun.catchTime>0?'TAG '+Math.floor(100*duelRun.catchTime/rules.catchSeconds)+'%':
    'GAP '+duelRun.gap.toFixed(1)+' m';
  setText('duel-phase',countdown>0?'GET READY':rules.chase?tag:
    players.some(player=>player.finish!==null)?'FINISH WINDOW':'TO CARLTON BEACH');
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
  duelMap.drawImage(mapBackground,0,0);
  duelMap.beginPath();
  duelMap.moveTo(...mapPoint(rules.starts[0].x,rules.starts[0].z));
  for(const gate of rules.gates) duelMap.lineTo(...mapPoint(gate.x,gate.z));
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
  const finish=rules.gates.at(-1), [fx,fz]=mapPoint(finish.x,finish.z);
  duelMap.fillStyle='#fff4c4';
  duelMap.fillRect(fx-3,fz-3,6,6);
  for(let i=0;i<players.length;i++){
    const {x,z}=players[i].rider;
    duelMap.beginPath();
    duelMap.arc(...mapPoint(x,z),4,0,tau);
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
  const riders=drawSkater(a.rider,models,sceneWorld,riderKit).data.concat(drawSkater(b.rider,models,sceneWorld,secondKit).data);
  for(let i=0;i<duelRun.players.length;i++){
    const {rider,passed,finish}=duelRun.players[i];
    const view=duelCameras[i]=chaseCamera(rider,duelCameras[i],dt,0,.45);
    const model=new Mesh();
    model.data=riders.slice();
    appendSceneryMotion(model,sceneWorld,view,time,preset);
    appendSkateEffects(model,rider,sceneWorld,time,preset);
    const gate=gates[duelRun.course][passed];
    if(finish===null&&gate) model.data.push(...gate.data);
    renderer.draw(view,model,time,preset,sceneLight,sceneWorld.lamps,i);
  }
}

let hintTime=0;
function drawRouteMap(){
  if(!mapContext) return;
  const project=sceneWorld.tram?tramMapPoint:sceneWorld.yantai?yantaiMapPoint:sceneWorld.arena?arenaMapPoint:mapPoint;
  const [x,y]=project(session.x,session.z);
  mapContext.drawImage(sceneWorld.tram?tramMap:sceneWorld.yantai?yantaiMap:sceneWorld.arena?arenaMap:mapBackground,0,0);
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
  }
  mapContext.save();
  mapContext.translate(x,y);
  mapContext.rotate(sceneWorld.arena||sceneWorld.yantai||sceneWorld.tram?session.heading:
    Math.atan2(.58*Math.sin(session.heading),.43*Math.cos(session.heading)));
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
function refreshHud(){
  const race=timedRun?.rules.gates, calls=timedRun?.rules.calls, laps=timedRun?.rules.laps;
  const goal=timedRun?.goal, bowl=timedRun?.rules.bowl, venue=session.venue?.venue;
  const downhill=timedRun?.rules.finishDistance;
  const pumpGoal=timedRun?.rules.minPumps;
  setText('score-label',sceneWorld.tram?'STOPS':pumpGoal?'CLEAN PUMPS':downhill?'DISTANCE':race?'CHECKPOINTS':calls?'TRICKS BANKED':laps||arenaRide?'LAPS':bowl?'HIGHEST AIR':'SESSION SCORE');
  setText('best-label',arenaRide?'BEST LAP':goal?'BEST TIME':bowl?'BEST HEIGHT':'BEST');
  setText('score',pumpGoal?Math.min(timedRun.cleanPumps,pumpGoal)+' / '+pumpGoal:
    downhill?Math.floor(timedRun.rules.track.progressAt(session.x,session.z))+' m':
    arenaRide?String(arenaRide.laps):goal?timedRun.passed+' / '+goal:bowl?(timedRun.highest/100).toFixed(2)+' m':session.score.toLocaleString());
  setText('best',arenaRide?lapSeconds(arenaBest):timedRun?displayRecord(timedRun.course,courseRecords[timedRun.course]):
    (sceneWorld.yantai?yantaiBest:best).toLocaleString());
  if(arenaRide){
    setText('run-name','LAP TIME');
    setText('run-seconds',arenaRide.elapsed.toFixed(1)+' s');
    $('run-clock').removeAttribute('data-urgent');
  }else if(timedRun){
    setText('run-name',timedCourses[timedRun.course].name.toUpperCase());
    setText('run-seconds',String(Math.ceil(timedRun.remaining)));
    $('run-clock').toggleAttribute('data-urgent',timedRun.remaining<=8);
  }
  if(practiceRun&&!practiceRun.finished){
    const {course,index,rules}=practiceRun,step=rules.steps[index];
    setText('lesson-step',rules.name.toUpperCase()+' · '+(index+1)+' / '+rules.steps.length);
    const missedRail=course==='rail'&&session.grounded&&(index===1||index===2&&session.cue==='bail');
    const retry=controllerHints()?'Press View to retry':touchMode?'Tap Reset to retry':'Press R to retry';
    setText('lesson-prompt',missedRail?'Missed the rail · '+retry:controllerHints()?step.pad:
      touchMode&&step.touch?step.touch:step.key);
  }
  if(calls&&!timedRun.finished){
    const call=calls[timedRun.passed];
    setText('call-trick',call.name);
    setText('call-input',(controllerHints()?call.pad:touchMode&&call.touch?call.touch:call.key)+' · Land and bank it');
  }
  setText('speed',String(Math.round(session.speed*3.6)));
  setText('stance',sceneWorld.tram?'GRIND · '+Math.floor(session.tramGrindDistance)+' / '+timedRun.rules.minGrindDistance+' M':
    venue==='bowl'&&session.flowWalls>0?'WALLS · '+session.flowWalls:
    session.cruise?(session.boostTime>0?'BOOST':session.cruise===2?'SLOW CRUISE':'CRUISE'):boards[session.board].badge);
  const showTrack=musicEnabled&&sound.music&&!sound.music.paused&&time<trackNoticeUntil;
  $('track-now').hidden=!showTrack;
  if(showTrack) setText('track-now','♪ '+soundtrack[sound.trackIndex].title);
  const {x,z}=session, zone=sceneWorld.district(x,z);
  const atSunsetSlide=zone===4&&sunsetSlideAt(x,z);
  const atMegaFlow=zone===4&&megaFlowAt(x,z);
  const atMegaBanks=zone===4&&megaBanksAt(x,z);
  const atRoofDescent=zone===6&&roofDescentAt(x,z);
  const atFreightLine=zone===6&&freightLineAt(x,z);
  const atBoardwalkLine=zone===5&&boardwalkLineAt(x,z);
  const atDuneBank=zone===1&&duneBankAt(x,z);
  const district=$('district');
  if(district.dataset.zone!==String(zone)) district.dataset.zone=String(zone);
  const spot=sceneWorld.tram?tramStops[Math.min(timedRun?.passed??0,tramStops.length-1)].name.toUpperCase():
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
  setText('district',sceneWorld.tram?'TRAM 9 · '+spot:sceneWorld.yantai?'LEVEL 3 · YANTAI / '+spot:'LEVEL '+zone+' · '+spot);
  const latest=session.pending.at(-1)?.name;
  setText('combo',session.rail?session.rail.trick.toUpperCase():
    session.manual?session.manual.name+' · '+session.manual.seconds.toFixed(1)+' s':
    session.dance?'Cross-step · '+Math.floor(100*session.dance.age/session.dance.duration)+'%':
    session.air?.grabbing?'Indy Grab':session.air?.flip?.kind??
    (session.air?.boosted?'High Ollie':latest?latest+' · '+session.comboValue().toLocaleString():session.air?.ollie?'Ollie':''));
  setText('toast',time<skillNoticeUntil?skillNotice:session.messageTime>0?session.message:'');
  const pad=controllerHints();
  $('touch-controls').querySelector('[data-ride="push"]').toggleAttribute('data-ready',session.pumpReady);
  const pavilionCorner=timedRun?.course==='yantaiPavilion'&&[2,3,6,7].includes(timedRun.passed);
  const tramWarning=(session.tramTraffic?.warning??0)*(session.rail?.sign??1);
  const tramSide=tramWarning<0?'left':'right';
  const tramAlert=tramWarning?'Tram ahead · '+Math.ceil(session.tramTraffic.warningDistance)+' m · ':'';
  $('hint').toggleAttribute('data-tram-warning',Boolean(tramWarning));
  setText('hint',sceneWorld.tram?(tramWarning&&session.rail?tramAlert+(pad?tramSide+' + A · Hold Y to catch':
    touchMode?tramSide+' + Ollie · Tap Grind':(tramWarning<0?'←':'→')+' + W · Hold S to catch'):
    tramWarning?tramAlert+'Move '+tramSide:
    session.rail?(pad?'Hold RT and Y to keep grinding':touchMode?'Hold Push to keep your speed':'Hold ↑ and S to keep grinding'):
    pad?'RT to the stripe · A to ollie · Hold Y':touchMode?'Push to the stripe · Ollie · Tap Grind near the rail':
      '↑ to the stripe · W to ollie · Hold S'):practiceRun?'':race?(pavilionCorner?'Brake for the terrace corner':
    race[timedRun.passed]?.centerY!==undefined?'Clear the orange gate in the air':'Ride through the next gate in order'):
    venue==='bowl'?(pad?'Hold RT to pump through the bowl':touchMode?'Hold Pump through the bowl':'Hold ↑ to pump through the bowl'):
    venue==='pump'?(session.pumpReady?(pad?'Pump now · RT':touchMode?'Pump now':'Pump now · ↑'):
      pad?'Tap RT just after each crest':touchMode?'Tap Pump just after each crest':'Tap ↑ just after each crest'):
    sceneWorld.yantai?(pad?'Use Ride for the timed Yantai routes · View resets':'Use Ride for the timed Yantai routes · R resets'):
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
    world.dunes(x,z)?'Follow the dune path back to Carlton Beach':
    zone===3?'Cross the pond or follow the path toward Madurodam':zone===2?'Follow a side street inland to Westbroekpark':
    Math.floor(hintTime/8)%2?'Pier entrance opposite the Kurhaus':'Follow a striped crossing inland to the yellow zone');
  if(!$('performance').hidden){
    const preset=renderPreset();
    setText('performance',(graphicsBudget.fps?Math.round(graphicsBudget.fps):'—')+
      ' FPS · '+(quality==='auto'?'AUTO / ':'')+preset.toUpperCase()+' · '+canvas.width+' × '+canvas.height);
  }
  drawRouteMap();
}
function tick(now){
  const elapsed=(now-last)/1000, dt=clamp(elapsed,0,.065);
  last=now;
  time+=dt;
  const input=sampleInput();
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
        chooser.selectedIndex=(chooser.selectedIndex+1)%chooser.length;
        $('tuning').open=true;
        updateSetting();
      }
    }
    const selectedRide=$('ride-mode').value;
    if(input.menuSpot&&(selectedRide==='free'||selectedRide==='yantai')){
      const chooser=$(selectedRide==='yantai'?'yantai-start-spot':'start-spot');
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
      const controls=input.duel.map((command,index)=>({...command,...duelPending[index]}));
      const finished=duelRun.step(controls,frameStep);
      if(desktop&&padRider&&vibration&&padRider.cueId!==lastCue&&vibrationCues.has(padRider.cue)){
        desktop.postMessage('rumble-'+padRider.cue);
      }
      for(const command of duelPending) Object.assign(command,clearedInput);
      accumulator-=frameStep;
      if(finished){setActive(false);break;}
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
    queueInput(pending,input);
    accumulator+=dt*(session.slowMotion ? 0.5 : 1);
    while(accumulator>=frameStep){
      if(pending.reset){
        camera=null;
        if(arenaRide) arenaRide.resetLap();
        if(timedRun?.rules.laps) timedRun.resetLaps();
        if(timedRun?.rules.minPumps) timedRun.remaining=timedRun.rules.seconds;
        if(timedRun?.rules.finishDistance) timedRun.remaining=timedRun.rules.seconds;
        if(timedRun?.course==='yantaiPavilion'||timedRun?.rules.tram){
          timedRun=new TimedRun(timedRun.course);
          session.tramTraffic?.reset();
          session.resetAt(timedRun.rules.spawn);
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
      session.step({...input,...pending},frameStep);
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
      if(timedRun?.advance(session,frameStep)){
        const {course,result,rules}=timedRun;
        const record=courseRecords[course];
        const newRecord=rules.par?result>0&&(!record||result<record):result>record;
        if(newRecord){
          courseRecords[course]=result;
          saveSetting('record.'+course,result);
        }
        if(rules.gates&&!rules.tram&&result>0) updateSkills(()=>skills.finishRace(timedRun));
        if(rules.calls&&result>0) updateSkills(()=>skills.finishTrickList(timedRun));
        if(rules.bowl&&result>0) updateSkills(()=>skills.finishBowlJam(timedRun));
        setActive(false);
        break;
      }
    }
    if(!session.cleanRide&&!arenaRide&&!sceneWorld.yantai&&!sceneWorld.tram){
      if(!timedRun&&!practiceRun&&session.score>best){best=session.score;saveSetting('best',best);}
      checkRideSkills();
    }
    if(session===yantaiFree&&!session.cleanRide&&session.score>yantaiBest){
      yantaiBest=session.score;
      saveSetting('best.yantai',yantaiBest);
    }
    sound.update(session,sceneWorld);
    if(time-lastHud>=1/30){
      refreshHud();
      lastHud=time;
    }
  }
  if(!rendererLost&&(active||now-lastDraw>=1000/30)){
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
      appendSceneryMotion(model,sceneWorld,view,time,preset);
      if(sceneWorld.tram) appendTramTraffic(model,session.tramTraffic,view.eye);
      if(active) appendSkateEffects(model,session,sceneWorld,time,preset);
      const gate=active&&gates[timedRun?.course]?.[timedRun.passed];
      if(gate) model.data.push(...gate.data);
      if(active&&practiceRun?.course==='rail') model.data.push(...railGuide.data);
      renderer.draw(view,model,time,preset,sceneLight,sceneWorld.lamps);
    }
  }
  requestAnimationFrame(tick);
}

const drivingKeys=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space',
  'KeyJ','KeyK','KeyU','KeyI','KeyG','KeyC','KeyL','KeyM','KeyN','KeyH','KeyQ','KeyE','KeyR','Escape']);
for(const layout of duelKeyboards) for(const key of Object.values(layout)) drivingKeys.add(key);
window.addEventListener('keydown',event=>{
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
  rendererLost=true;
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
  for(const [key,kit] of Object.entries(riderLooks)) $('rider-kit').add(new Option(kit.name,key));
  for(const [key,spot] of Object.entries(rideSpots)) $('start-spot').add(new Option(spot.name,key));
  for(const [key,spot] of Object.entries(yantaiSpots)) $('yantai-start-spot').add(new Option(spot.name,key));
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
  if(!defaultTouch){
    for(const [key,course] of Object.entries(timedCourses)){
      if(course.localDuel) $('ride-mode').add(new Option('2 players · '+course.name,key));
    }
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
  for(const id of ['cheat-speed','cheat-jump','cheat-grind','cheat-slow']) $(id).value='off';
  $('keyboard-info').addEventListener('click',()=>{
    const help=$('keyboard-help'), open=help.hidden;
    setKeyboardHelp(open);
    if(open) help.scrollIntoView({block:'nearest'});
  });
  $('camera-follow').value=readSetting('cameraFollow','chase')==='steady'?'steady':'chase';
  $('camera-y').value=readSetting('cameraY','normal')==='inverted'?'inverted':'normal';
  $('vibration').value=readSetting('vibration','on')==='off'?'off':'on';
  const selectedLight=readSetting('lighting','sunset');
  $('scene-light').value=Object.hasOwn(lightingLooks,selectedLight)?selectedLight:'sunset';
  const selectedKit=readSetting('riderKit','rhino');
  $('rider-kit').value=Object.hasOwn(riderLooks,selectedKit)?selectedKit:'rhino';
  best=Math.max(0,Number(readSetting('best',0))||0);
  updateSetting();
  $('board').addEventListener('change',updateSetting);
  $('quality').addEventListener('change',updateSetting);
  $('steering').addEventListener('change',updateSetting);
  $('sound-level').addEventListener('change',updateSetting);
  $('music-level').addEventListener('change',updateSetting);
  $('music-track').addEventListener('change',updateSetting);
  for(const id of ['stick-layout','camera-follow','camera-y','scene-light','vibration']) $(id).addEventListener('change',updateSetting);
  $('ride-mode').addEventListener('change',refreshRideMenu);
  $('start-spot').addEventListener('change',refreshRideMenu);
  $('yantai-start-spot').addEventListener('change',refreshRideMenu);
  $('restart-run').addEventListener('click',restartSelectedRun);
  $('rider-kit').addEventListener('change',updateSetting);
  $('gear-view').addEventListener('click',()=>setGearPreview(!gearPreview));
  $('play').addEventListener('click',()=>setActive(true));
  $('pause').addEventListener('click',()=>setActive(false));
  $('duel-pause').addEventListener('click',()=>setActive(false));
  $('leave-level').addEventListener('click',()=>{
    timedRun=null;
    practiceRun=null;
    returnToCoast();
    $('ride-mode').value='free';
    setActive(false);
  });
  refreshRideMenu();
  requestAnimationFrame(tick);
}catch(error){
  $('play').disabled=true;
  $('menu-note').textContent=error.message;
  console.error(error);
}
