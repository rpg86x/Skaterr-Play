'use strict';

const boards = {
  skate:{name:'Street Skateboard',badge:'STREET',note:'Quick flips and a strong pop for rails and stairs.',
    max:12.8,push:7.8,turn:2.55,drag:.42,jump:5.7,flip:.43,manual:2.4,length:.89,width:.28,wheel:.066,color:'f48078',grip:'4b3b58'},
  long:{name:'Cruiser Longboard',badge:'CRUISER',note:'Easy rolling on the boulevard. Hold H or both bumpers for a cross-step.',
    max:16.5,push:6.5,turn:1.75,drag:.24,jump:4.7,flip:.56,manual:2.4,dance:1.4,length:1.22,width:.31,wheel:.078,color:'5bd0c3',grip:'364c5a'},
  downhill:{name:'Downhill Longboard',badge:'DOWNHILL',note:'The fastest deck with a planted stance and wide turns.',
    max:19.1,push:6.05,turn:1.38,drag:.17,jump:4.25,flip:.63,manual:2.1,length:1.17,width:.34,wheel:.084,color:'b3a5f2',grip:'493a60'},
  dancer:{name:'Dancer Longboard',badge:'DANCER',note:'Cross-step and link manuals. Hold H or both bumpers while rolling.',
    max:14.8,push:6.7,turn:2.03,drag:.28,jump:4.85,flip:.53,manual:3.25,dance:1.10,length:1.40,width:.32,wheel:.075,color:'f1bd76',grip:'5a4846'},
  surf:{name:'Surfskate',badge:'SURFSKATE',note:'Carve left and right in rhythm to pump without pushing.',
    max:13.6,push:7.15,turn:3.23,drag:.48,jump:4.95,flip:.49,manual:2.0,length:.96,width:.34,wheel:.072,color:'82d5a2',grip:'315d5e',pump:1.12}
};
const steeringPresets={relaxed:.72,standard:1,sharp:1.28};
const ollieBuffer=.14;
const flipBuffer=.18;
const highOllieWindow=.30;
const pushDoubleTap=.38;
const grindTapWindow=.95;
const riderLooks={
  rhino:{name:'Rhino Sunset',coat:'385678',sleeve:'6d8eaa',trim:'ed855b',cap:'eb7950',pants:'514069',shoe:'ffd09c'},
  harbor:{name:'Harbor Crew',coat:'35546b',sleeve:'6c9a9d',trim:'bad08a',cap:'99b87e',pants:'3d475f',shoe:'e7dfa3'},
  dune:{name:'Dune Runner',coat:'617d65',sleeve:'a7a175',trim:'f2bc77',cap:'f2b570',pants:'614b68',shoe:'f4d0a6'},
  afterglow:{name:'Afterglow',coat:'57376c',sleeve:'8b5a91',trim:'78d5bf',cap:'70cbb9',pants:'474060',shoe:'a0e3c9'}
};
const airTricks={
  'Kickflip':{points:220,roll:1,yaw:0,duration:1},
  'Heelflip':{points:255,roll:-1,yaw:0,duration:1.11},
  'Shuv-it':{points:180,roll:0,yaw:.5,duration:1},
  '360 Shuv-it':{points:320,roll:0,yaw:1,duration:1.35},
  'Indy Grab':{points:220}
};
const grindTricks=new Set(['50–50 Grind','Boardslide']);
const skillGoals=[
  {id:'bank',name:'First Bank',task:'Land and bank any combo.'},
  {id:'link',name:'Flip to Balance',task:'Bank a flip and a manual in the same combo.'},
  {id:'steel',name:'Steel Line',task:'Bank a 50–50 grind or boardslide.'},
  {id:'rail-link',name:'Rail Link',task:'Bank a grind and a flip in the same combo.'},
  {id:'coping',name:'Above Coping',task:'Bank a bowl air after taking off from a transition.'},
  {id:'variety',name:'Trick Mixer',task:'Bank 850 points with at least three different tricks.'},
  {id:'decks',name:'Three Decks',task:'Bank combos on three different boards.'},
  {id:'explorer',name:'District Explorer',task:'Visit the seafront, inland streets, Westbroekpark and Mega Park.'},
  {id:'finisher',name:'Through the Gates',task:'Finish a checkpoint run.'},
  {id:'gold',name:'Gold Time',task:'Earn gold in a checkpoint run.'},
  {id:'graduate',name:'Coast School',task:'Complete First Ride and Transition Lab.'},
  {id:'trick-list',name:'On Call',task:'Finish the Harbor Trick List.'},
  {id:'dance',name:'Dancing Line',task:'Bank a cross-step and a manual in the same combo.'},
  {id:'high-tide',name:'High Tide',task:'Land an air at least 1 m above the coping in High Tide.'}
];

class SkillBook {
  constructor(saved={}){
    const list=key=>Array.isArray(saved?.[key])?saved[key]:[];
    this.earned=new Set(list('earned').filter(id=>skillGoals.some(goal=>goal.id===id)));
    this.boards=new Set(list('boards').filter(id=>Object.hasOwn(boards,id)));
    this.visited=new Set(list('visited').filter(zone=>[1,2,3,4].includes(zone)));
    this.lessons=new Set(list('lessons').filter(id=>Object.hasOwn(practiceCourses,id)));
  }
  visit(zone){
    if(![1,2,3,4].includes(zone)||this.visited.has(zone)) return false;
    this.visited.add(zone);
    if(this.visited.size===4) this.earned.add('explorer');
    return true;
  }
  bank(combo){
    const previous=this.earned.size, newDeck=!this.boards.has(combo.board);
    const tricks=new Set(combo.tricks);
    this.earned.add('bank');
    this.boards.add(combo.board);
    if(this.boards.size>=3) this.earned.add('decks');
    const flipped=combo.tricks.some(trick=>airTricks[trick]?.duration);
    if(combo.tricks.some(trick=>grindTricks.has(trick))){
      this.earned.add('steel');
      if(flipped) this.earned.add('rail-link');
    }
    if(tricks.has('Bowl Air')) this.earned.add('coping');
    if(tricks.size>=3&&combo.points>=850) this.earned.add('variety');
    if(tricks.has('Cross-step')&&(tricks.has('Manual')||tricks.has('Nose Manual'))) this.earned.add('dance');
    if((tricks.has('Manual')||tricks.has('Nose Manual'))&&flipped){
      this.earned.add('link');
    }
    return newDeck||previous!==this.earned.size;
  }
  finishRace(run){
    if(!run.rules.gates||!run.result) return false;
    const previous=this.earned.size;
    this.earned.add('finisher');
    if(run.result<=run.rules.par[0]*1000) this.earned.add('gold');
    return previous!==this.earned.size;
  }
  finishTrickList(run){
    if(!run.rules.calls||!run.result||this.earned.has('trick-list')) return false;
    this.earned.add('trick-list');
    return true;
  }
  finishBowlJam(run){
    if(run.course!=='hightide'||run.result<100||this.earned.has('high-tide')) return false;
    this.earned.add('high-tide');
    return true;
  }
  finishPractice(run){
    if(!run.finished||this.lessons.has(run.course)) return false;
    this.lessons.add(run.course);
    if(this.lessons.has('first')&&this.lessons.has('transition')) this.earned.add('graduate');
    return true;
  }
  snapshot(){
    return {earned:[...this.earned],boards:[...this.boards],visited:[...this.visited],lessons:[...this.lessons]};
  }
}
const hartSpawn={x:-33,z:43.1,heading:Math.PI};
const bowlDropIn={x:hartBowl.x,z:65.15,heading:0};
const megaSpawn={x:82.5,z:-169,heading:0};
const southSpawn={x:13,z:166,heading:Math.PI/2};
const roofsSpawn={x:59.6,z:93,heading:Math.PI/2};
const arenaStart=arenaCircuit.point(-Math.PI/2), arenaNext=arenaCircuit.point(-Math.PI/2+.01);
const pumpArenaRide={
  venue:'pump',track:arenaCircuit,
  spawn:{x:arenaStart[0],z:arenaStart[1],heading:Math.atan2(arenaNext[0]-arenaStart[0],arenaStart[1]-arenaNext[1]),speed:6},
};
const spawnPoints=[
  {x:3,z:-3,heading:0},{x:7,z:-72,heading:0},
  {x:-16,z:-99,heading:-Math.PI/2},{x:-32,z:-72,heading:0},
  {x:59,z:27,heading:0},{x:94,z:51,heading:0},{x:18,z:-139,heading:Math.PI},
  {x:8,z:92,heading:Math.PI},{x:18,z:-224,heading:Math.PI},
  {x:155,z:50,heading:-Math.PI/2},hartSpawn,megaSpawn,southSpawn,roofsSpawn,{x:132,z:93,heading:Math.PI/2},
  sunsetSlide.spawn,roofDescent.spawn,megaFlow.spawn,megaBanks.spawn,freightLine.spawn,boardwalkLine.spawn,duneBank.spawn
];
const rideSpots={
  plaza:{name:'Skate Plaza',spawn:spawnPoints[0]},
  pier:{name:'De Pier',spawn:{x:-27,z:-99,heading:-Math.PI/2}},
  hart:{name:'Hart Beach Bowl',spawn:hartSpawn},
  harbor:{name:'Inner Harbor',spawn:{x:38,z:83,heading:Math.PI}},
  dunes:{name:'Oostduinpark',spawn:{x:7,z:-179,heading:.22}},
  park:{name:'Westbroekpark',spawn:{x:94,z:37,heading:0}},
  mega:{name:'North Sea Mega Park',spawn:megaSpawn},
  dogleg:{name:'Mega Park Rail Line',spawn:{x:65,z:-173.8,heading:0}},
  south:{name:'Zuiderstrand Pump Track',spawn:southSpawn},
  roofs:{name:'Haven Rooftops',spawn:roofsSpawn},
  sculpture:{name:'Beelden aan Zee',spawn:{x:26.15,z:-34,heading:Math.PI/2}},
  muzee:{name:'Muzee Forecourt',spawn:{x:62.2,z:-36.1,heading:Math.PI/2}},
  sunsetSlide:{name:sunsetSlide.name,spawn:sunsetSlide.spawn},
  roofDescent:{name:roofDescent.name,spawn:roofDescent.spawn},
  megaFlow:{name:megaFlow.name,spawn:megaFlow.spawn},
  megaBanks:{name:megaBanks.name,spawn:megaBanks.spawn},
  freightLine:{name:freightLine.name,spawn:freightLine.spawn},
  boardwalkLine:{name:boardwalkLine.name,spawn:boardwalkLine.spawn},
  duneBank:{name:duneBank.name,spawn:duneBank.spawn}
};
const timedCourses={
  tram9:{name:'Tram 9 · Zwarte Pad to Centraal',tram:true,spawn:tramSpawn,
    seconds:180,par:[96,119,150],minGrindDistance:200,mapRoute:true,gates:tramStops},
  plaza:{name:'Skate Plaza',spawn:spawnPoints[0],seconds:45},
  harbor:{name:'Harbor Lines',spawn:{x:38,z:83,heading:Math.PI},seconds:45},
  mega:{name:'Mega Line',spawn:rideSpots.mega.spawn,seconds:50},
  flowTrial:{name:'North Sea Flow Trial',spawn:megaFlow.spawn,seconds:30,par:[6.5,10,17],
    calls:[
      {name:'50–50 Grind',key:'Hold ↑, then hold S',pad:'Hold RT, then hold Y',touch:'Hold Push, then tap Grind'},
      {name:'Kickflip',key:'W, then A',pad:'A, then X',touch:'Ollie, then Flip'}
    ]},
  sprint:{name:'Boulevard Sprint',spawn:{x:-7,z:43,heading:0},seconds:45,par:[14.5,19,29],
    gates:[{x:-7,z:30,radius:3.3},{x:-10,z:12,radius:2.3},{x:-4.7,z:-8,radius:2.2},{x:-10,z:-30,radius:2.3},
      {x:-4.8,z:-54,radius:2.2},{x:-10,z:-80,radius:2.3},{x:-7,z:-106,radius:3.2}]},
  parkloop:{name:'Westbroekpark Pond Loop',spawn:{x:96,z:49,heading:Math.atan2(-3,11)},seconds:65,par:[24,32,43],mapRoute:true,
    gates:[
      {x:93,z:38,radius:3},{x:93.5,z:20,radius:3},{x:93.6,z:1,radius:3},
      {x:96,z:-17.5,radius:3.8,heading:.55},{x:108,z:-20,radius:3.4,heading:Math.PI/2},
      {x:121.5,z:-17.8,radius:3.8,heading:2.41},{x:123,z:-4,radius:3.2},{x:126,z:13,radius:3.4},
      {x:128,z:27,radius:3.5},{x:125.5,z:41,radius:3.3},{x:124.5,z:50.7,radius:3.9,heading:-2.34},
      {x:111.5,z:50.5,radius:3.7,heading:-Math.PI/2},{x:96.5,z:51,radius:3.6,heading:-Math.PI/2}
    ]},
  bridgeDash:{name:'Westbroekpark Bridge Dash',spawn:{x:94,z:parkBridgeZ,heading:Math.PI/2},
    seconds:20,par:[4.5,6.5,10],mapRoute:true,gates:[
      {x:101,z:parkBridgeZ,radius:2.22},{x:114,z:parkBridgeZ,radius:2.25},
      {x:124,z:parkBridgeZ,radius:2.22},{x:130,z:parkBridgeZ,radius:2.22}
    ]},
  airgates:{name:'Big Air Gates',spawn:megaSpawn,seconds:34,par:[7.2,10,16],
    gates:[{x:82.5,z:-177,radius:3.8},{x:82.5,z:-191,radius:3.3},
      {x:82.5,z:-202,radius:3.2,minY:4.15,maxY:8,centerY:5.7},
      {x:82.5,z:-213.5,radius:3.5},{x:82.5,z:-226,radius:3.8}]},
  harborcalls:{name:'Harbor Trick List',spawn:{x:-7,z:43,heading:0},seconds:55,par:[19,29,43],
    calls:[
      {name:'Kickflip',key:'W, then A',pad:'A, then X'},
      {name:'Shuv-it',key:'W, then D',pad:'A, then B'},
      {name:'Manual',key:'Hold M while rolling',pad:'Hold RB while rolling'},
      {name:'Heelflip',key:'W, then U',pad:'A, then LB + X'}
    ]},
  hightide:{name:'High Tide',spawn:bowlDropIn,seconds:50,bowl:hartBowl},
  bowlflow:{name:'Hart Beach Bowl Flow',spawn:{x:hartBowl.x,z:hartBowl.z+8.65,heading:0,speed:5.7},
    seconds:60,bowl:hartBowl,venue:'bowl'},
  precisionPump:{...pumpArenaRide,name:'North Sea Precision Pump',arena:true,
    seconds:85,laps:1,minPumps:12,par:[39,52,68]},
  pumplap:{name:'Zuiderstrand Pump Lap',spawn:{...southSpawn,speed:6},seconds:75,laps:2,par:[25,32,49],venue:'pump'},
  yantaiSnake:{name:'Yantai · 420 m Gravity Snake',spawn:yantaiCourseStart(yantaiCourses.snake,0,6),
    seconds:85,par:[41,52,70],venue:'pump',yantai:true,track:yantaiCourses.snake.guide,finishDistance:yantaiCourses.snake.length},
  yantaiRace:{name:'Yantai · Competition Circuit',spawn:yantaiCourseStart(yantaiCourses.race,0,6),
    seconds:90,par:[40,55,72],venue:'pump',yantai:true,track:yantaiCourses.race.guide,laps:2},
  yantaiBeginner:{name:'Yantai · Beginner Loop',spawn:yantaiCourseStart(yantaiCourses.beginner,0,5),
    seconds:60,par:[20,29,44],venue:'pump',yantai:true,track:yantaiCourses.beginner.guide,laps:2,maxSpeed:10.4},
  yantaiPavilion:{name:'Yantai · Pavilion Crossing',spawn:{x:125,z:60.5,heading:0},seconds:70,par:[31,43,58],
    yantai:true,mapRoute:true,gates:[
      {x:125,z:52,radius:1.2},{x:125,z:43,radius:1.2,minY:2.1},
      {x:125,z:36.3,radius:.82,minY:3.05},
      {x:126.7,z:33.35,radius:.85,minY:3.05,heading:1.1},
      {x:132,z:33.25,radius:1.3,minY:3.05,heading:Math.PI/2},
      {x:145,z:33.25,radius:1.5,minY:3.05,heading:Math.PI/2},
      {x:156.2,z:33.3,radius:1,minY:3.05,heading:Math.PI/2},
      {x:158.9,z:35.55,radius:.85,minY:3.05,heading:Math.PI*.83},
      {x:159,z:42,radius:1.2,minY:2.1},{x:159,z:51,radius:1.2,maxY:1.5},
      {x:159,z:58.4,radius:1.5,maxY:.55}
    ]},
  coastDuel:{name:'Duindorp to Carlton Beach',seconds:95,finishGrace:25,localDuel:true,
    starts:[{x:51.25,z:151.5,heading:0},{x:53.75,z:151.5,heading:0}],
    trickLine:{firstGate:11,lastGate:12,points:[[-7,-16],[-1,-14.5],[3,-17],[3,-24],[3,-37],[-2,-49],[-7,-61]]},
    gates:[
      {x:52.5,z:143,radius:2.8},{x:52.5,z:122,radius:2.8},{x:52.5,z:108,radius:3.1},
      {x:51.5,z:98,radius:3.1,heading:-.36},{x:44,z:88,radius:3.7,heading:-1.1},
      {x:31,z:88,radius:3.8,heading:-Math.PI/2},{x:16,z:88,radius:3.7,heading:-Math.PI/2},
      {x:-2,z:78,radius:4.2,heading:-.91},{x:-11,z:65,radius:4,heading:-.41},
      {x:-11,z:44,radius:4.4},{x:-8,z:22,radius:4.6},{x:-7,z:-18,radius:5},
      {x:-7,z:-61,radius:5},{x:-8,z:-102,radius:5},{x:-8,z:-139,radius:5},
      {x:-5,z:-167,radius:5,finishLine:true}
    ]}
};
timedCourses.coastChase={
  ...timedCourses.coastDuel,name:'Police & Thief',seconds:65,chase:true,catchDistance:2.25,catchSeconds:.5,
  starts:[{x:51.25,z:146.7,heading:0},{x:53.75,z:156.1,heading:0}]
};

class CoastDuel {
  constructor(world,board,course='coastDuel'){
    this.course=course;
    this.rules=timedCourses[course];
    this.players=this.rules.starts.map(spawn=>{
      const rider=new SkateSession(world,board);
      rider.venue={spawn};
      rider.cruiseEnabled=true;
      rider.resetAt(spawn);
      return {rider,passed:0,finish:null};
    });
    this.countdown=3;
    this.elapsed=0;
    this.cutoff=this.rules.seconds;
    this.result=null;
    this.catchTime=0;
    this.gap=this.distanceBetweenRiders();
    this.configure(board,'standard');
  }
  get finished(){return this.result!==null;}
  configure(board,steering){
    for(const {rider} of this.players){
      rider.board=board;
      rider.steering=steering;
    }
    if(this.rules.chase) this.players[1].rider.venue.maxSpeed=boards[board].max+.85;
  }
  distanceBetweenRiders(){
    const a=this.players[0].rider, b=this.players[1].rider;
    return Math.hypot(a.x-b.x,a.z-b.z);
  }
  step(inputs,dt){
    if(this.finished) return true;
    if(this.countdown>0){
      this.countdown=Math.max(0,this.countdown-dt);
      return false;
    }
    this.elapsed+=dt;
    if(this.rules.chase&&this.elapsed>this.cutoff+1e-8){
      this.elapsed=this.cutoff;
      this.result={winner:1,reason:'timeout'};
      return true;
    }
    for(let i=0;i<this.players.length;i++){
      const player=this.players[i], {rider}=player;
      if(player.finish!==null) continue;
      const previousZ=rider.z;
      const input=inputs[i];
      rider.step(this.rules.chase&&i===1?{...input,push:input.push*1.08}:input,dt);
      const gate=this.rules.gates[player.passed];
      if(!gate) continue;
      const finishGate=player.passed===this.rules.gates.length-1;
      const crossed=finishGate?previousZ>=gate.z&&rider.z<=gate.z&&Math.abs(rider.x-gate.x)<=gate.radius:
        Math.hypot(rider.x-gate.x,rider.z-gate.z)<=gate.radius;
      if(!crossed) continue;
      player.passed++;
      const next=this.rules.gates[player.passed];
      rider.emitCue('gate');
      if(next){
        rider.venue.spawn={x:gate.x,z:gate.z,heading:Math.atan2(next.x-gate.x,gate.z-next.z)};
      }else{
        if(this.rules.chase&&i===1) continue;
        if(rider.grounded) rider.bankCombo();
        player.finish=this.elapsed;
        this.cutoff=Math.min(this.cutoff,this.elapsed+this.rules.finishGrace);
        rider.resetAt({x:rider.x,z:rider.z,heading:rider.heading});
      }
    }
    if(this.rules.chase){
      if(this.players[0].finish!==null){this.result={winner:0,reason:'escaped'};return true;}
      const thief=this.players[0].rider, police=this.players[1].rider;
      this.gap=this.distanceBetweenRiders();
      const inReach=this.gap<=this.rules.catchDistance&&Math.abs(thief.y-police.y)<=.85;
      this.catchTime=inReach?this.catchTime+dt:0;
      if(this.catchTime+1e-8>=this.rules.catchSeconds) this.result={winner:1,reason:'caught'};
      else if(this.elapsed+1e-8>=this.cutoff) this.result={winner:1,reason:'timeout'};
      return this.finished;
    }
    if(this.elapsed<this.cutoff&&this.players.some(player=>player.finish===null)) return false;
    for(const {rider,finish} of this.players){
      if(finish===null&&rider.grounded) rider.bankCombo();
    }
    const [first,second]=this.players;
    const a=first.finish??Infinity, b=second.finish??Infinity;
    const time=a===b?null:a<b?0:1;
    const points=first.rider.score===second.rider.score?null:first.rider.score>second.rider.score?0:1;
    this.result={time,points};
    return true;
  }
}

const practiceCourses={
  first:{name:'First Ride',spawn:{x:7,z:12,heading:0},steps:[
    {key:'Hold ↑ to push until you reach 15 km/h',pad:'Hold RT to push until you reach 15 km/h',done:r=>r.speed>=4.16},
    {key:'Release ↑ and hold ↓ to stop',pad:'Release RT and hold LT to stop',done:r=>r.grounded&&r.speed<.40},
    {key:'Press W for an ollie',pad:'Press A for an ollie',done:r=>Boolean(r.air?.ollie)},
    {key:'Press A early in an ollie, land, then roll to bank it',pad:'Press X early in an ollie, land, then roll to bank it',
      done:r=>Boolean(r.lastBank?.tricks.some(trick=>airTricks[trick]?.duration))}
  ]},
  transition:{name:'Transition Lab',spawn:bowlDropIn,steps:[
    {key:'Push with ↑ and drop into the bowl',pad:'Push with RT and drop into the bowl',
      done:r=>r.world.bowlAt(r.x,r.z)===hartBowl&&r.y<.22&&r.speed>3.4},
    {key:'Ride up the opposite wall with speed',pad:'Ride up the opposite wall with speed',
      done:r=>Boolean(r.air?.fromBowl)||(r.world.bowlAt(r.x,r.z)===hartBowl&&r.z<hartBowl.z&&r.y>.52&&r.speed>2.5)},
    {key:'Carry speed over the coping, land and roll to bank a Bowl Air',
      pad:'Carry speed over the coping, land and roll to bank a Bowl Air',done:r=>Boolean(r.lastBank?.tricks.includes('Bowl Air'))}
  ]},
  rail:{name:'Rail Lab',spawn:{x:3,z:-11.2,heading:0},steps:[
    {key:'Hold ↑ and follow the arrows up the ramp',pad:'Hold RT and follow the arrows up the ramp',
      touch:'Hold Push and follow the arrows up the ramp',done:r=>!r.grounded&&r.z<-25.9&&Math.abs(r.x-3)<2.9},
    {key:'Tap S to catch the rail ahead',pad:'Hold Y to catch the rail ahead',
      touch:'Tap Grind to catch the rail ahead',done:r=>r.rail?.name===plazaRailName},
    {key:'Roll away to bank the grind',pad:'Keep holding Y to the end, then roll away',
      touch:'Roll away to bank the grind',done:r=>Boolean(r.lastBank?.tricks.some(trick=>grindTricks.has(trick)))}
  ]}
};

class PracticeRun {
  constructor(course){
    this.course=course;
    this.rules=practiceCourses[course];
    this.index=0;
    this.finished=false;
  }
  reset(rider){
    rider.resetAt(this.rules.spawn);
    rider.lastBank=null;
    this.index=0;
    this.finished=false;
  }
  advance(rider){
    if(this.finished||!this.rules.steps[this.index].done(rider)) return false;
    this.index++;
    rider.emitCue('gate');
    this.finished=this.index===this.rules.steps.length;
    return this.finished;
  }
}

class TimedRun {
  constructor(course){
    this.course=course;
    this.rules=timedCourses[course];
    this.remaining=this.rules.seconds;
    this.finished=false;
    this.passed=0;
    this.result=0;
    this.lastBank=null;
    this.highest=0;
    this.lastBowlLanding=null;
    this.lapAngle=null;
    this.lapDistance=0;
    this.cleanPumps=0;
    this.grindDistance=0;
  }
  get goal(){return this.rules.gates?.length??this.rules.calls?.length??this.rules.laps??(this.rules.finishDistance?1:0);}
  resetLaps(){
    this.lapAngle=null;
    this.lapDistance=0;
    this.passed=0;
  }
  updateLaps(rider){
    const period=this.rules.track?.loopLength??tau;
    const position=this.rules.track?this.rules.track.progressAt(rider.x,rider.z):pumpAngle(rider.x,rider.z);
    if(this.lapAngle!==null&&rider.world.pumpTrack(rider.x,rider.z)){
      const progress=(((position-this.lapAngle)/period+1.5)%1-.5)*period;
      if(Math.abs(progress)<period*.04) this.lapDistance=Math.max(0,this.lapDistance+progress);
      const complete=Math.min(this.rules.laps,Math.floor(this.lapDistance/period));
      if(complete!==this.passed){
        if(complete>this.passed) rider.emitCue('gate');
        this.passed=complete;
      }
    }
    this.lapAngle=position;
  }
  advance(rider,dt){
    if(this.finished) return false;
    this.remaining=Math.max(0,this.remaining-dt);
    if(this.rules.minPumps) this.cleanPumps=rider.cleanPumps;
    if(this.rules.minGrindDistance) this.grindDistance=rider.tramGrindDistance;
    if(this.rules.gates){
      const gate=this.rules.gates[this.passed];
      if(Math.hypot(rider.x-gate.x,rider.z-gate.z)<=gate.radius&&
         rider.y>=(gate.minY??-Infinity)&&rider.y<=(gate.maxY??Infinity)){
        this.passed++;
        rider.emitCue('gate');
      }
    }else if(this.rules.calls&&rider.lastBank&&rider.lastBank!==this.lastBank){
      this.lastBank=rider.lastBank;
      for(const trick of this.lastBank.tricks){
        if(trick===this.rules.calls[this.passed]?.name){
          this.passed++;
          rider.emitCue('gate');
        }
      }
    }
    if(this.rules.bowl&&rider.lastBowlLanding&&rider.lastBowlLanding!==this.lastBowlLanding){
      this.lastBowlLanding=rider.lastBowlLanding;
      if(this.lastBowlLanding.bowl===this.rules.bowl&&this.lastBowlLanding.height>this.highest){
        this.highest=this.lastBowlLanding.height;
        rider.tell('Above the coping · '+(this.highest/100).toFixed(2)+' m');
      }
    }
    if(this.rules.laps) this.updateLaps(rider);
    if(this.rules.finishDistance&&this.rules.track.progressAt(rider.x,rider.z)>=this.rules.finishDistance-.65){
      this.passed=1;
      rider.emitCue('gate');
    }
    if(this.goal&&this.passed===this.goal){
      const pumped=!this.rules.minPumps||this.cleanPumps>=this.rules.minPumps;
      const enoughGrinding=!this.rules.minGrindDistance||this.grindDistance>=this.rules.minGrindDistance;
      if(pumped&&enoughGrinding){
        this.result=Math.max(1,Math.round((this.rules.seconds-this.remaining)*1000));
      }
      this.finished=true;
      return true;
    }
    if(this.remaining>1e-8) return false;
    this.remaining=0;
    this.finished=true;
    if(!this.goal&&rider.grounded){
      rider.finishManual();
      rider.bankCombo();
    }
    if(!this.goal) this.result=this.rules.bowl?this.highest:rider.score;
    return true;
  }
}

class PumpArenaRun {
  constructor(){
    this.laps=0;
    this.resetLap();
  }
  resetLap(){
    this.angle=null;
    this.progress=0;
    this.elapsed=0;
  }
  advance(rider,dt){
    const angle=arenaCircuit.angle(rider.x,rider.z);
    if(this.angle!==null){
      this.elapsed+=dt;
      const step=wrapAngle(angle-this.angle);
      if(Math.abs(step)<.24) this.progress=Math.max(0,this.progress+step);
    }
    this.angle=angle;
    if(this.progress<tau) return 0;
    const result=Math.round(this.elapsed*1000);
    this.progress-=tau;
    this.elapsed=0;
    this.laps++;
    rider.emitCue('gate');
    return result;
  }
}

function makeGateModels(world){
  const models={};
  for(const [name,course] of Object.entries(timedCourses)){
    if(!course.gates||Boolean(course.yantai)!==Boolean(world.yantai)||Boolean(course.tram)!==Boolean(world.tram)) continue;
    if(course.chase){
      models[name]=models.coastDuel;
      continue;
    }
    models[name]=course.gates.map((gate,index)=>{
      const mesh=new Mesh(), aerial=gate.centerY!==undefined;
      const ground=world.surface(gate.x,gate.z), y=gate.centerY??ground+1.52;
      const rightX=Math.cos(gate.heading??0),rightZ=Math.sin(gate.heading??0);
      const point=i=>{
        const angle=i*tau/24, offset=Math.cos(angle)*gate.radius*.82;
        return [gate.x+rightX*offset,y+Math.sin(angle)*(aerial?1.82:1.55),gate.z+rightZ*offset];
      };
      for(let i=0;i<24;i++){
        const bright=aerial?'ffbc8f':index===course.gates.length-1?'fff0a8':'8cf6db';
        mesh.tube(point(i),point(i+1),.065,.065,i%4===0?'46496d':bright,5);
      }
      if(!aerial){
        for(const side of [-1,1]){
          const offset=side*gate.radius*.82, x=gate.x+offset*rightX, z=gate.z+offset*rightZ;
          mesh.box(x,world.surface(x,z)+.09,z,.34,.19,.68,'765a83',gate.heading??0);
        }
      }
      if(gate.finishLine){
        const tileWidth=2*gate.radius/12;
        for(let tile=0;tile<12;tile++){
          for(let row=0;row<2;row++){
            const x=gate.x-gate.radius+(tile+.5)*tileWidth, z=gate.z+(row-.5)*.37;
            mesh.flat(x,z,tileWidth,.37,ground+.025,(tile+row)%2?'3e304f':'fff1c9');
          }
        }
      }
      return mesh;
    });
  }
  return models;
}

function makeRailPracticeGuide(world){
  const mesh=new Mesh(), {x,z}=practiceCourses.rail.spawn;
  const point=(x,z)=>[x,world.surface(x,z)+.045,z];
  for(let marker=z-2.75;marker>-24.5;marker-=2.2){
    mesh.quad(point(x-.68,marker+.30),point(x,marker-.45),point(x,marker-.08),point(x-.68,marker+.66),'b9fae2',0,true);
    mesh.quad(point(x,marker-.45),point(x+.68,marker+.30),point(x+.68,marker+.66),point(x,marker-.08),'b9fae2',0,true);
  }
  const rail=world.rails.find(rail=>rail.name===plazaRailName);
  const [railX,,end]=rail.segments[0].from, [,,entry]=rail.segments[0].to;
  for(const side of [-1,1]){
    const edge=railX+side*.85;
    for(let marker=entry-.36;marker>end;marker-=1.4){
      mesh.flat(edge,marker,.18,.63,world.surface(edge,marker)+.035,'b9fae2');
    }
  }
  return mesh;
}

class SkateSession {
  constructor(world,board='skate'){
    this.world=world;
    this.tramTraffic=world.tram?new TramTraffic():null;
    this.board=board;
    this.steering='standard';
    this.cruiseEnabled=false;
    this.speedCheat=false;
    this.jumpCheat=false;
    this.grindCheat=false;
    this.slowMotion=false;
    this.cleanRide=null;
    this.venue=null;
    this.score=0;
    this.cueId=0;
    this.cue='';
    this.lastBank=null;
    this.lastBowlLanding=null;
    this.message='';
    this.messageTime=0;
    this.resetAt(spawnPoints[0]);
  }
  get topSpeed(){return this.speedCheat?100/3.6:boards[this.board].max;}
  configureCheats(speed,jump,grind,slowMotion=false){
    const enabled=speed||jump||grind||slowMotion;
    if(enabled&&!this.cleanRide){
      this.cleanRide={x:this.x,z:this.z,heading:this.heading,score:this.score,lastBank:this.lastBank};
      this.score=0;
    }else if(!enabled&&this.cleanRide){
      const {x,z,heading,score,lastBank}=this.cleanRide;
      if(this.world.surface(x,z)>-8) this.resetAt({x,z,heading});
      else this.respawn();
      this.score=score;
      this.lastBank=lastBank;
      this.cleanRide=null;
    }
    this.speedCheat=speed;
    this.jumpCheat=jump;
    this.grindCheat=grind;
    this.slowMotion=slowMotion;
  }
  resetAt(p){
    Object.assign(this,p,{
      y:this.world.surface(p.x,p.z),vy:0,speed:p.speed??0,turnLean:0,grounded:true,
      rail:null,air:null,pending:[],comboTime:0,bumpTime:0,turnRate:0,jumpBuffer:0,pushMotion:0,pushPhase:0,
      cruise:0,pushTapTime:0,pushKick:0,boostTime:0,brakeHold:0,stopping:false,grindQueue:0,
      flowWalls:0,pumpRequest:0,pumpCooldown:0,pumpReady:false,cleanPumps:0,tramGrindDistance:0,
      manual:null,manualLatch:false,dance:null,danceLatch:false,carveSide:0,carveAge:0,pumping:false,impactTime:0
    });
  }
  respawn(message='Back on the board'){
    if(this.world.tram){
      this.resetAt(tramSpawn);
      this.tell(message);
      return;
    }
    if(this.venue){
      this.resetAt(this.venue.spawn);
      this.tell(message);
      return;
    }
    const nearBeachBowl=this.x<promenadeEdge&&this.z>=33&&this.z<=75;
    const candidates=this.world.yantai?Object.values(yantaiSpots).map(spot=>spot.spawn):
      nearBeachBowl?spawnPoints:spawnPoints.filter(point=>point!==hartSpawn);
    const nearest=candidates.reduce((a,b)=>Math.hypot(this.x-a.x,this.z-a.z)<Math.hypot(this.x-b.x,this.z-b.z)?a:b);
    this.resetAt(nearest);
    this.tell(message);
  }
  tell(message){
    this.message=message;
    this.messageTime=1.65;
  }
  emitCue(cue){
    this.cue=cue;
    this.cueId++;
    if(cue==='land'||cue==='bail') this.impactTime=.26;
  }
  enterAir(vy,ollie=false,fromBowl=null){
    this.finishManual();
    this.dance=null;
    this.grounded=false;
    this.vy=vy;
    this.air={age:0,ollie,fromBowl,boosted:false,extraPops:0,apex:this.y,flip:null,nextFlip:null,done:[],
      grabTime:0,grabbing:false,spin:0,travelHeading:this.heading};
    if(ollie) this.emitCue('pop');
  }
  boostOllie(taps=1){
    if(!this.air?.ollie) return false;
    if(this.jumpCheat){
      const pops=Math.min(taps,4-this.air.extraPops);
      if(pops<=0) return false;
      this.air.extraPops+=pops;
      this.air.boosted=true;
      this.vy=Math.max(0,this.vy)+2.75*pops;
      this.tell('Ollie · '+(1+this.air.extraPops)+' / 5');
      this.emitCue('pop');
      return true;
    }
    if(this.air.boosted||this.air.age>highOllieWindow||this.vy<=.2) return false;
    this.air.boosted=true;
    this.vy+=2.75;
    this.tell('High Ollie');
    this.emitCue('pop');
    return true;
  }
  startFlip(kind){
    this.finishGrab(this.air);
    this.air.flip={kind,age:0,duration:boards[this.board].flip*airTricks[kind].duration};
    this.air.nextFlip=null;
  }
  updateCruise(input,dt){
    if(!this.cruiseEnabled) return input.brake;
    this.pushTapTime=Math.max(0,this.pushTapTime-dt);
    this.pushKick=Math.max(0,this.pushKick-dt);
    this.boostTime=Math.max(0,this.boostTime-dt);
    this.brakeHold=input.brake>.1?this.brakeHold+dt:0;
    if(input.brakePress||input.brake>.1){
      this.pushTapTime=this.pushKick=this.boostTime=0;
      if(input.brakePress){
        if(input.brakePress>=2||this.cruise===2){
          this.cruise=0;
          this.stopping=true;
        }else if(this.cruise===1) this.cruise=2;
      }
      if(this.brakeHold>.31&&this.cruise){
        this.cruise=0;
        this.stopping=true;
      }
    }else if(input.pushPress){
      const doubleTap=input.pushPress>=2||this.pushTapTime>0;
      this.stopping=false;
      if(doubleTap){
        this.cruise=1;
        this.pushTapTime=0;
        this.boostTime=0;
        this.tell('Cruise');
      }else{
        this.pushTapTime=pushDoubleTap;
        if(this.cruise) this.boostTime=1.15;
        else this.pushKick=.20;
      }
    }
    if(this.stopping){
      if(this.speed>.025) return 1;
      this.speed=0;
      this.stopping=false;
    }
    return this.cruise?0:input.brake;
  }
  addTrick(name,value){
    const repetition=this.pending.filter(trick=>trick.name===name).length;
    this.pending.push({name,value:Math.round(value*Math.max(.35,1-repetition*.28))});
    this.comboTime=1.05;
  }
  finishGrab(air){
    if(air.grabTime>=.21) air.done.push('Indy Grab');
    air.grabTime=0;
    air.grabbing=false;
  }
  finishManual(){
    if(!this.manual) return;
    const {name,seconds,distance}=this.manual;
    if(seconds>=.30) this.addTrick(name,Math.round((name==='Nose Manual'?85:65)+seconds*85+distance*4));
    this.manual=null;
  }
  updateManual(input,dt,held){
    if(!held) this.manualLatch=false;
    const safe=this.grounded&&this.jumpBuffer===0&&input.brake<=.12;
    if(this.manual&&(!safe||!held||this.speed<1.6)) this.finishManual();
    if(!this.manual&&!this.manualLatch&&safe&&held&&this.speed>=2.4){
      this.manual={name:input.nose?'Nose Manual':'Manual',seconds:0,distance:0};
      this.manualLatch=true;
    }
    if(this.manual){
      this.manual.seconds+=dt;
      this.manual.distance+=this.speed*dt;
      const duration=boards[this.board].manual*(this.manual.name==='Nose Manual' ? .84 : 1);
      if(this.manual.seconds>=duration) this.finishManual();
    }
  }
  updateDance(input,dt,duration){
    if(!input.dance) this.danceLatch=false;
    const safe=input.dance&&this.grounded&&this.jumpBuffer===0&&input.brake<=.12&&
      this.speed>=2.4&&this.speed<=9.4&&Math.abs(input.steer)<.48;
    if(!safe){this.dance=null;return;}
    if(!this.dance&&!this.danceLatch){
      this.dance={age:0,distance:0,duration};
      this.danceLatch=true;
    }
    if(this.dance){
      this.dance.age+=dt;
      this.dance.distance+=this.speed*dt;
      if(this.dance.age>=duration){
        this.addTrick('Cross-step',Math.round(155+this.dance.distance*6));
        this.dance=null;
      }
    }
  }
  updatePump(input,spec,dt){
    if(!spec.pump) return;
    this.carveAge+=dt;
    if(!this.grounded||this.manual||input.brake>.1||this.speed<2.1||Math.abs(input.steer)<.48) return;
    const side=Math.sign(input.steer);
    if(side===this.carveSide) return;
    if(this.carveSide&&this.carveAge>.16&&this.carveAge<1.10){
      this.speed=Math.min(this.topSpeed,this.speed+spec.pump);
      this.emitCue('carve');
    }
    this.carveSide=side;
    this.carveAge=0;
  }
  comboValue(){
    const multiplier=1+Math.min(7,this.pending.length-1)*.5;
    return this.pending.length?Math.round(this.pending.reduce((sum,t)=>sum+t.value,0)*multiplier):0;
  }
  bankCombo(){
    if(!this.pending.length) return;
    const points=this.comboValue();
    this.lastBank={points,tricks:this.pending.map(trick=>trick.name),board:this.board};
    this.score+=points;
    this.pending=[];
    this.comboTime=0;
    this.tell('Landed · +'+points.toLocaleString());
    this.emitCue('bank');
  }
  bail(){
    this.pending=[];
    this.comboTime=0;
    this.air=null;
    this.cruise=this.boostTime=this.pushKick=0;
    this.flowWalls=0;
    this.speed*=.19;
    this.tell('Bail · combo lost');
    this.emitCue('bail');
  }
  land(y){
    this.y=y;
    this.vy=0;
    this.grounded=true;
    const air=this.air;
    if(!air) return;
    if(air.flip){this.bail();return;}
    if(air.fromBowl&&air.age>.45){
      const height=Math.max(0,Math.round((air.apex-air.fromBowl.rim)*100));
      this.lastBowlLanding={bowl:air.fromBowl,height};
    }
    this.finishGrab(air);
    if(air.age>.2) this.emitCue('land');
    if(air.ollie) this.addTrick(air.boosted?'High Ollie':'Ollie',air.boosted?145:75);
    else if(air.age>.45) this.addTrick(air.fromBowl?'Bowl Air':'Ramp air',air.fromBowl?135:90);
    for(const trick of air.done) this.addTrick(trick,airTricks[trick].points);
    const rotations=Math.floor((Math.abs(air.spin)+.23)/Math.PI);
    if(rotations>0) this.addTrick(String(rotations*180)+'°',rotations*130);
    this.air=null;
  }
  railCandidate(input){
    if((!input.grind&&!this.grindQueue)||this.grounded||this.vy>.9||this.speed<1.8||this.air?.flip) return null;
    const range=this.grindCheat?{end:.42,across:1.85,below:.38,above:.82}:{end:.24,across:1.12,below:.27,above:.52};
    let best=null, nearest=Infinity;
    const vx=Math.sin(this.air.travelHeading), vz=-Math.cos(this.air.travelHeading);
    for(const rail of this.world.rails) for(const segment of rail.segments){
      if(this.air.tramTransfer&&rail.tramSide!==this.air.tramTransfer.target) continue;
      const {from,to,dx,dz,length}=segment;
      const x=this.x-from[0], z=this.z-from[2];
      const offset=x*dx+z*dz;
      const crossTrack=x*dz-z*dx;
      const distanceAlong=clamp(offset,0,length);
      const height=this.y-lerp(from[1],to[1],distanceAlong/length);
      if(offset<-range.end||offset>length+range.end||Math.abs(crossTrack)>range.across||height<-range.below||height>range.above) continue;
      const trajectory=vx*dx+vz*dz;
      if(Math.abs(trajectory)<.26) continue;
      const distance=Math.hypot(crossTrack,offset-distanceAlong)+Math.abs(height)*.68+(1-Math.abs(trajectory))*.30;
      if(distance>=nearest) continue;
      const sign=Math.sign(trajectory);
      const travelHeading=Math.atan2(sign*dx,-sign*dz);
      const turnAcrossRail=wrapAngle(this.heading-travelHeading);
      const sliding=Math.abs(Math.cos(turnAcrossRail))<.67;
      nearest=distance;
      best={...rail,offset:segment.offset+distanceAlong,sign,time:0,travelHeading,
        deckTurn:sliding?Math.sign(turnAcrossRail)*Math.PI/2:0,
        tapLock:this.grindQueue>0,trick:sliding?'Boardslide':'50–50 Grind'};
    }
    return best;
  }
  placeOnRail(r){
    const offset=clamp(r.offset,0,r.length);
    const segment=r.segments.find(s=>offset<s.offset+s.length)??r.segments.at(-1);
    const t=(offset-segment.offset)/segment.length;
    const {from,to,dx,dz}=segment;
    this.x=lerp(from[0],to[0],t);
    this.y=lerp(from[1],to[1],t);
    this.z=lerp(from[2],to[2],t);
    r.travelHeading=Math.atan2(r.sign*dx,-r.sign*dz);
    this.heading=wrapAngle(r.travelHeading+r.deckTurn);
  }
  rideRail(input,dt){
    const r=this.rail;
    const previousOffset=r.offset;
    r.offset+=r.sign*this.speed*dt;
    r.time+=dt;
    if(this.world.tram&&input.push>.1&&input.brake<=.1){
      this.speed=Math.min(this.topSpeed,this.speed+input.push*5*dt);
    }else this.speed=Math.max(2.3,this.speed-dt*.72);
    if(this.world.tram) this.tramGrindDistance+=Math.abs(clamp(r.offset,0,r.length)-previousOffset);
    this.placeOnRail(r);
    if((input.grind||r.tapLock)&&!input.jump&&r.offset>0&&r.offset<r.length) return;
    this.rail=null;
    this.addTrick(r.trick,Math.round((r.trick==='Boardslide'?290:250)+r.time*195));
    this.heading=r.travelHeading;
    this.enterAir(input.jump?boards[this.board].jump*.87:1.4,input.jump);
    if(input.jump){
      if(this.world.tram&&input.steer*r.sign*Math.sign(r.tramSide)<-.24){
        const from=tramProject(this.x,this.z);
        this.air.tramTransfer={distance:from.distance,side:r.tramSide,
          target:-Math.sign(r.tramSide)*(tramTrackCenter-tramGauge),sign:r.sign};
        this.vy=Math.max(this.vy,4.6);
      }
      if(input.jumpCount>1) this.boostOllie(input.jumpCount-1);
      if(airTricks[input.flip]?.duration) this.startFlip(input.flip);
    }
  }
  collide(x,z){
    if(this.world.arena) return false;
    for(const solid of this.world.nearbySolids(x,z)){
      if(this.y>=solid.top-.09||this.y+1.35<solid.base) continue;
      if(Math.abs(x-solid.x)<solid.w/2+.24&&Math.abs(z-solid.z)<solid.d/2+.24) return true;
    }
    if(this.world.yantai){
      const deck=this.world.pavilionHeight(x,z);
      return !this.world.dry(x,z)||deck>this.y+.37;
    }
    const inPier=this.world.pier(this.x,this.z);
    const outPier=!this.world.pier(x,z)&&x<promenadeEdge;
    if(inPier&&outPier&&this.y<.85) return true;
    if(this.x>=promenadeEdge&&x<promenadeEdge&&this.y<.65&&
       !this.world.pier(x,z)&&!this.world.beachRamp(x,z)&&!this.world.harbor(x,z)&&!this.world.bowlSpot(x,z)) return true;
    if(this.world.harbor(this.x,this.z)&&!this.world.harbor(x,z)&&this.y<.65&&this.world.surface(x,z)<0) return true;
    const next=this.world.surface(x,z);
    if(this.world.bridge(this.x,this.z)&&!this.world.bridge(x,z)&&next<0&&
       this.y<this.world.surface(this.x,this.z)+.68) return true;
    return next>this.y+.37&&(this.world.surface(this.x,this.z)<next-.37);
  }
  reenterBowl(x,z,heading,holdingPump){
    const bowl=this.venue.bowl, radius=bowlRadius(bowl,x,z);
    const lip=.984;
    if(radius<lip) return [x,z];
    const normal=normalize([(x-bowl.x)/(bowl.rx*bowl.rx),(z-bowl.z)/(bowl.rz*bowl.rz)]);
    const vx=Math.sin(heading), vz=-Math.cos(heading);
    const outward=vx*normal[0]+vz*normal[1];
    const caught=[bowl.x+(x-bowl.x)*lip/radius,bowl.z+(z-bowl.z)*lip/radius];
    if(outward<=.04) return caught;
    let returned=Math.atan2(vx-2*outward*normal[0],-(vz-2*outward*normal[1]));
    if(outward<.29) returned=Math.atan2(-normal[0],normal[1]);
    this.heading=returned;
    this.turnRate=0;
    if(this.air){
      this.air.travelHeading=returned;
    }else if(this.speed>4.65&&outward>.29){
      this.y=Math.max(this.y,transitionY(bowl,lip));
      this.flowWalls++;
      const lift=2.1+this.speed*outward*.55+Math.min(7,this.flowWalls)*.28;
      this.enterAir(clamp(lift,3.4,8.75),false,bowl);
      this.speed=Math.min(boards[this.board].max,this.speed*(holdingPump ? .99 : .88)+(holdingPump ? .46 : 0));
    }else this.speed*=.81;
    return caught;
  }
  step(input,dt){
    const spec=boards[this.board];
    const topSpeed=this.topSpeed;
    this.messageTime=Math.max(0,this.messageTime-dt);
    this.bumpTime=Math.max(0,this.bumpTime-dt);
    this.impactTime=Math.max(0,this.impactTime-dt);
    if(input.reset){this.respawn();return;}
    if(this.tramTraffic?.step(this,dt)) return;
    const brake=this.updateCruise(input,dt);
    if(brake!==input.brake) input={...input,brake};
    if(this.rail){this.rideRail(input,dt);return;}

    const venue=this.venue?.venue;
    const circuit=venue==='pump'?(this.venue.track??zuiderstrandCircuit):null;
    const holdingPump=input.pump||input.push>.1;
    if(circuit){
      const [x,z]=circuit.point(circuit.progressAt(this.x,this.z)+circuit.lookahead,input.steer*circuit.lane);
      const laneHeading=Math.atan2(x-this.x,this.z-z);
      input={...input,steer:clamp(wrapAngle(laneHeading-this.heading)*2.5,-1,1)};
      this.pumpRequest=input.pushPress||input.pumpPress ? .28 : Math.max(0,this.pumpRequest-dt);
      this.pumpCooldown=Math.max(0,this.pumpCooldown-dt);
    }
    this.grindQueue=input.grindTap ? grindTapWindow : Math.max(0,this.grindQueue-dt);
    const boosted=input.jump&&this.boostOllie(input.jumpCount||1);
    this.jumpBuffer=input.jump&&!boosted?ollieBuffer:Math.max(0,this.jumpBuffer-dt);
    this.updateManual(input,dt,input.manual&&!(spec.dance&&input.dance));
    if(spec.dance) this.updateDance(input,dt,spec.dance);
    if(!venue) this.updatePump(input,spec,dt);
    const push=venue||this.manual||this.dance||input.brake>.1?0:Math.max(input.push,this.pushKick>0 ? .72 : 0);
    const puttingFootDown=this.grounded&&this.jumpBuffer===0&&this.speed<topSpeed*.98?push:0;
    this.pushMotion=lerp(this.pushMotion,puttingFootDown,1-Math.exp(-14*dt));
    if(puttingFootDown>0){
      const before=this.pushPhase;
      this.pushPhase=(before+dt*(1.85+this.speed*.032))%1;
      if(before<.40&&this.pushPhase>=.40) this.emitCue('push');
    }else if(this.pushMotion<.02) this.pushPhase=0;
    const speedFactor=clamp(this.speed/3.25,.44,1)*(1-.26*clamp((this.speed-4)/11,0,1));
    const targetTurn=input.steer*spec.turn*steeringPresets[this.steering]*(this.grounded?speedFactor:1.47);
    this.turnRate=lerp(this.turnRate,targetTurn,input.steer?1-Math.exp(-19*dt):1-Math.exp(-30*dt));
    const steer=this.turnRate*dt;
    this.heading=wrapAngle(this.heading+steer);
    this.turnLean=lerp(this.turnLean,input.steer*clamp(this.speed/4,0,1),1-Math.exp(-9*dt));
    const activeBowl=this.world.bowlAt(this.x,this.z);
    const pumpTerrain=this.world.pumpTrack(this.x,this.z);
    let transitionGrade=0;
    this.pumpReady=false;
    if(this.grounded){
      const resistance=spec.drag+this.speed*.047+input.brake*13;
      if(activeBowl||pumpTerrain) transitionGrade=groundGrade(this.world,this.x,this.z,this.heading);
      const gravity=-9.2*transitionGrade/Math.hypot(1,transitionGrade);
      const timedPump=venue==='pump'&&this.pumpRequest>0&&this.pumpCooldown===0&&transitionGrade<-.09&&input.brake<=.1;
      if(timedPump){
        this.speed=Math.min(spec.max,this.speed+(spec.pump?2.45:2.05));
        this.pumpCooldown=.66;
        this.pumpRequest=0;
        this.cleanPumps++;
        this.emitCue('carve');
        this.tell('Good pump');
      }
      this.pumpReady=venue==='pump'&&this.pumpCooldown===0&&transitionGrade<-.09&&input.brake<=.1;
      const pumpSurface=venue==='bowl'?Boolean(activeBowl):pumpTerrain;
      const bowlFloor=venue==='bowl'&&activeBowl&&bowlRadius(activeBowl,this.x,this.z)<.59&&transitionGrade<.20;
      const pumping=pumpSurface&&(venue?holdingPump:input.pump)&&(transitionGrade<-.1||bowlFloor)&&
        input.brake<.1&&this.speed>1.4&&!this.manual&&!this.dance;
      if(pumping&&!this.pumping) this.emitCue('carve');
      this.pumping=pumping;
      const pumpPower=venue==='bowl'?4.5:venue==='pump' ? .9 : spec.pump?3.5:2.1;
      const pumpBoost=pumping?(bowlFloor?2.45:pumpPower*Math.min(1,-transitionGrade/.36)):0;
      let acceleration=push*spec.push-resistance+gravity+pumpBoost;
      if(this.cruise&&!(this.speedCheat&&input.push>.1)&&!this.manual&&!this.dance&&!activeBowl&&!pumpTerrain&&input.brake<=.1){
        const target=topSpeed*((this.cruise===1?.63:.36)+(this.boostTime>0?.23:0));
        acceleration=clamp((target-this.speed)*3.4,-5.5,spec.push*.91);
      }
      this.speed=clamp(this.speed+acceleration*dt,0,this.venue?.maxSpeed??topSpeed);
      if(venue==='pump'&&input.brake<.1) this.speed=Math.max(3.9,this.speed);
      if(venue==='bowl'&&input.brake<.1&&this.speed<.24&&transitionGrade>.22){
        this.heading=wrapAngle(this.heading+Math.PI);
        this.turnRate=0;
      }
      if(this.jumpBuffer>0){
        this.jumpBuffer=0;
        const slope=(this.world.surface(this.x+Math.sin(this.heading)*.16,this.z-Math.cos(this.heading)*.16)-this.y)/.16;
        this.enterAir(spec.jump+clamp(slope*this.speed*.37,0,2.4),true);
        if(input.jumpCount>1) this.boostOllie(input.jumpCount-1);
      }
    }else this.pumping=false;
    const air=this.air;
    if(air){
      air.age+=dt;
      air.spin+=steer;
      const requestedFlip=airTricks[input.flip]?.duration?input.flip:null;
      if(requestedFlip&&air.flip&&requestedFlip!==air.flip.kind&&air.flip.duration-air.flip.age<=flipBuffer){
        air.nextFlip=requestedFlip;
      }
      const nextFlip=requestedFlip??air.nextFlip;
      if(nextFlip&&!air.flip&&air.done.length<4) this.startFlip(nextFlip);
      if(air.flip){
        air.flip.age+=dt;
        if(air.flip.age>=air.flip.duration){
          air.done.push(air.flip.kind);
          air.flip=null;
        }
      }
      if(input.grab&&!air.flip&&!air.done.includes('Indy Grab')){
        air.grabbing=true;
        air.grabTime+=dt;
      }else if(air.grabbing) this.finishGrab(air);
    }

    const oldY=this.y;
    const travelHeading=air?.travelHeading??this.heading;
    let x=this.x+Math.sin(travelHeading)*this.speed*dt,z=this.z-Math.cos(travelHeading)*this.speed*dt;
    if(air?.tramTransfer){
      const transfer=air.tramTransfer;
      transfer.distance+=transfer.sign*this.speed*dt;
      const t=clamp(air.age/.57,0,1), side=lerp(transfer.side,transfer.target,t*t*(3-2*t));
      const point=tramPose(transfer.distance,side);
      x=point.x;
      z=point.z;
      air.travelHeading=point.heading+(transfer.sign<0?Math.PI:0);
    }
    if(venue==='bowl') [x,z]=this.reenterBowl(x,z,travelHeading,holdingPump);
    if(circuit){
      const offset=circuit.offset(x,z);
      if(Math.abs(offset)>circuit.limit) [x,z]=circuit.point(circuit.progressAt(x,z),clamp(offset,-circuit.limit,circuit.limit));
    }
    if(this.collide(x,z)){
      if(this.speed>3&&this.bumpTime===0){
        this.tell('Watch the edge');
        this.bumpTime=.5;
        this.cruise=this.boostTime=0;
      }
      this.speed*=Math.exp(-16*dt);
      // A wall blocks its normal direction but allows travel along it.
      if(!this.collide(x,this.z)) this.x=x;
      if(!this.collide(this.x,z)) this.z=z;
    }else{
      this.x=x;
      this.z=z;
    }
    let floor=this.world.surface(this.x,this.z);
    for(const solid of this.world.nearbySolids(this.x,this.z)){
      if(oldY>=solid.top-.09&&Math.abs(this.x-solid.x)<solid.w/2&&Math.abs(this.z-solid.z)<solid.d/2) floor=Math.max(floor,solid.top);
    }

    if(this.grounded){
      const insideBowl=this.world.bowlAt(this.x,this.z);
      if(activeBowl&&!insideBowl&&oldY>activeBowl.rim-.30&&transitionGrade>.28&&this.speed>5.2){
        this.y=Math.max(oldY,floor);
        this.enterAir(clamp(this.speed*transitionGrade*.78,1.2,5.7),false,activeBowl);
      }else if(oldY-floor>.12&&!insideBowl){
        const lip=this.world.ramps.find(r=>Math.abs(this.x-r.x)<r.w/2+.2&&Math.abs(this.z-(r.z+r.dir*r.d/2))<.5);
        this.enterAir(lip?clamp(this.speed*lip.h/lip.d*1.35,.8,5.1):.15);
      }else this.y=floor;
    }else{
      this.vy-=11.5*dt;
      this.y+=this.vy*dt;
      this.air.apex=Math.max(this.air.apex,this.y);
      const rail=this.railCandidate(input);
      if(rail){
        this.rail=rail;
        this.placeOnRail(rail);
        this.turnRate=0;
        this.jumpBuffer=this.grindQueue=0;
        this.emitCue('rail');
        this.finishGrab(this.air);
        for(const trick of this.air.done) this.addTrick(trick,airTricks[trick].points);
        this.air=null;
      }else if(this.y<=floor&&this.vy<0) this.land(floor);
    }
    if(floor<=-8&&this.y< -2.05){this.respawn('Back to dry land');return;}
    if(this.grounded&&!this.manual&&!this.dance&&this.pending.length){
      this.comboTime-=dt;
      if(this.comboTime<=0) this.bankCombo();
    }
  }
}

function groundGrade(world,x,z,heading){
  const dx=Math.sin(heading)*.23,dz=-Math.cos(heading)*.23;
  return (world.surface(x+dx,z+dz)-world.surface(x-dx,z-dz))/.46;
}

function riderJacket(look){
  const upper=new Mesh();
  upper.ellipsoid(0,1.035,-.005,.281,.312,.201,look.coat,13,6);
  upper.box(0,.827,0,.48,.104,.32,look.trim,-.28);
  upper.ellipsoid(0,1.27,-.015,.169,.069,.147,look.trim,11,4);
  upper.ellipsoid(.034,1.51,-.034,.215,.246,.209,'f1b293',14,8);
  upper.ellipsoid(.012,1.624,.013,.235,.175,.221,'43304f',13,6);
  for(const side of [-1,1]){
    upper.ellipsoid(.214*side,1.507,-.012,.052,.075,.061,'e6a184',8,5);
    upper.box(.20*side,1.552,.066,.059,.138,.152,'4b3657',-.15*side);
  }
  upper.ellipsoid(.008,1.705,-.006,.210,.13,.211,look.cap,13,6);
  upper.box(.042,1.626,-.211,.29,.038,.19,look.cap,-.17);
  upper.box(.003,1.662,.185,.12,.046,.026,look.trim);
  for(const x of [-.040,.118]){
    upper.box(x,1.521,-.225,.046,.065,.028,'3c2a43');
    upper.box(x+.004,1.536,-.243,.016,.018,.009,'fff1d2');
    upper.box(x+.008,1.571,-.228,.065,.014,.028,'54364f',-.08);
  }
  upper.box(.025,1.414,-.230,.074,.013,.024,'a76570');
  // The jacket patch is a small geometric rhino profile.
  upper.box(0,1.065,.191,.265,.194,.026,'332a49');
  const patch=.211;
  upper.quad([-.10,1.06,patch],[-.07,1.137,patch],[.035,1.137,patch],[.074,1.052,patch],look.trim,0,true);
  upper.tri([.01,1.067,patch],[.103,1.137,patch],[.078,1.047,patch],look.trim,0,true);
  upper.box(.024,1.097,patch+.004,.026,.016,.009,'42324f');
  return upper;
}

function makeSkaterModels(){
  const riders=Object.fromEntries(Object.entries(riderLooks).map(([id,look])=>[id,riderJacket(look)]));
  const models={riders};
  for(const [id,spec] of Object.entries(boards)){
    const mesh=new Mesh(), {length,width,wheel,color,grip}=spec;
    const short=id==='skate'||id==='surf', widthAt=z=>width*(id==='surf'&&z===1?.71:1);
    mesh.box(0,.151,0,width*.97,.046,length*(short?.80:.78),color);
    mesh.box(0,.179,0,width*.91,.015,length*.74,grip);
    for(let i=0;i<3;i++) mesh.box(0,.188,(i-1)*length*.13,width*.56,.007,.018,color,-.25);
    for(const z of [-1,1]){
      mesh.ellipsoid(0,.156,z*length*.39,widthAt(z)*.51,id==='skate'?.035:.024,length*.14,color,9,4);
      const axle=z*length*(short?.30:.34);
      mesh.tube([-width*.55,wheel,axle],[width*.55,wheel,axle],.027,.027,'a5a2b1',6);
      for(const x of [-1,1]){
        mesh.tube([x*width*.49,wheel,axle],[x*width*.69,wheel,axle],wheel,wheel,id==='downhill'?'dbb0f3':'ffe4a9',8);
      }
    }
    models[id]=mesh;
  }
  return models;
}

function drawSkater(rider,models,world,kit='rhino'){
  const model=new Mesh(), body=new Mesh();
  const look=riderLooks[kit];
  const air=rider.air;
  const grabbing=air?.grabbing??false;
  const kick=rider.grounded?rider.pushMotion*Math.sin(rider.pushPhase*Math.PI)**2:0;
  const danceProgress=rider.dance?rider.dance.age/rider.dance.duration:0;
  const crouch=(rider.rail ? .17 : 0)+(air?.flip ? .16 : 0)+(rider.manual ? .07 : 0)+
    (grabbing ? .20 : 0)+(rider.pumping ? .16 : 0)+kick*.06;
  for(const side of [-1,1]){
    const hip=[side*.125,.84,side*.12];
    const knee=[side*.16,.49-crouch,side*.08-.10];
    const stroke=side===1?kick:0;
    const crossStep=Math.sin(Math.PI*clamp((danceProgress-(side===1?.01:.29))/.69,0,1))**2;
    const ankle=[side*.11+.27*stroke-side*.17*crossStep,.195-.115*stroke+.095*crossStep,
      side*.26+.49*stroke-side*.54*crossStep];
    body.tube(hip,knee,.125,.095,look.pants,7);
    body.tube(knee,ankle,.095,.07,look.pants,7);
    body.box(ankle[0],ankle[1]+.013,ankle[2]-.07,.186,.12,.29,look.shoe,side*.16);
    body.box(ankle[0],ankle[1]-.039,ankle[2]-.062,.190,.034,.30,'f8e3c8',side*.16);
    body.box(ankle[0],ankle[1]+.068,ankle[2]-.096,.124,.014,.047,look.trim,side*.16);
    const shoulder=[side*.21,1.185,0];
    const elbow=grabbing&&side===1?[.34,.66,.05]:
      [side*(.42+.12*(air?1:0)+crossStep*.10),1.0-crouch*.2+crossStep*.06,side*.13+rider.turnLean*.15];
    const hand=grabbing&&side===1?[.17,.23,.09]:[elbow[0]+side*.12,elbow[1]-.17,elbow[2]-.025];
    body.tube(shoulder,elbow,.103,.071,look.sleeve,7);
    body.tube(elbow,hand,.068,.045,'efaf91',7);
    body.ellipsoid(...hand,.06,.065,.057,'efaf91',7,4);
  }
  const sin=Math.sin(rider.heading), cos=Math.cos(rider.heading);
  const place=(x,y,z)=>[rider.x+x*cos-z*sin,rider.y+y,rider.z+x*sin+z*cos];
  const lean=-rider.turnLean*.16;
  const angle=air?.flip?tau*air.flip.age/air.flip.duration:0;
  const rotation=airTricks[air?.flip?.kind];
  const yaw=(rotation?.yaw??0)*angle;
  const roll=(rotation?.roll??0)*angle;
  const transitionTilt=rider.grounded&&(world.bowlAt(rider.x,rider.z)||world.pumpTrack(rider.x,rider.z))?
    Math.atan(groundGrade(world,rider.x,rider.z,rider.heading)):0;
  const wheelie=rider.manual ? rider.manual.name==='Nose Manual'?-.13:.13 : 0;
  const pitch=(air?.ollie ? Math.sin(Math.PI*clamp(air.age/.32,0,1))*.25 : wheelie)+transitionTilt;
  const yawCos=Math.cos(yaw), yawSin=Math.sin(yaw);
  const rollCos=Math.cos(roll), rollSin=Math.sin(roll);
  const pitchCos=Math.cos(pitch), pitchSin=Math.sin(pitch);
  const manualAxleLift=rider.manual?boards[rider.board].length*.30*Math.abs(pitchSin):0;
  model.addModel(models.riders[kit].data,(x,y,z)=>place(x+lean*y-kick*.09,y-crouch,z));
  model.addModel(body.data,(x,y,z)=>place(x+lean*y-kick*.04,y,z));
  model.addModel(models[rider.board].data,(x,y,z)=>{
    const offset=y-.14, tiltedY=offset*pitchCos-z*pitchSin, tiltedZ=offset*pitchSin+z*pitchCos;
    const cx=x*rollCos-tiltedY*rollSin;
    return place(cx*yawCos+tiltedZ*yawSin,.14+x*rollSin+tiltedY*rollCos+manualAxleLift,tiltedZ*yawCos-cx*yawSin);
  });
  const ground=world.surface(rider.x,rider.z);
  if(ground>-4){
    const radius=.49/(1+Math.max(0,rider.y-ground)*.14);
    const shadowColor=world.bowlSpot(rider.x,rider.z)?'78958f':ground<0?'cc9b89':'b5858d';
    for(let i=0;i<14;i++){
      const a=i*tau/14,b=(i+1)*tau/14,y=ground+.008;
      model.tri([rider.x,y,rider.z],[rider.x+radius*Math.cos(a),y,rider.z+1.2*radius*Math.sin(a)],
        [rider.x+radius*Math.cos(b),y,rider.z+1.2*radius*Math.sin(b)],shadowColor,0,true);
    }
  }
  return model;
}

function appendSkateEffects(mesh,rider,world,clock,quality){
  if(rider.rail){
    const heading=rider.rail.travelHeading,sin=Math.sin(heading),cos=Math.cos(heading);
    const sparks=quality==='low'?5:10;
    for(let i=0;i<sparks;i++){
      const phase=(clock*3.65+i*.171)%1,side=(i%2===0?1:-1)*(.13+.31*phase);
      const trail=phase*(.68+rider.speed*.14);
      const x=rider.x-sin*trail+cos*side,z=rider.z+cos*trail+sin*side;
      const y=rider.y+.10+Math.sin(phase*Math.PI)*(.20+(i%3)*.10);
      mesh.tri([x,y,z],[x-sin*.16,y+.065,z+cos*.16],[x+cos*.075,y-.035,z+sin*.075],
        i%3?'ffad63':'ffedb0',0,true);
    }
  }
  if(rider.impactTime>0&&rider.grounded){
    const phase=1-rider.impactTime/.26,sand=rider.y<-.65&&!world.bowlSpot(rider.x,rider.z);
    for(let i=0;i<8;i++){
      const angle=i*tau/8+clock*.45,radius=.19+phase*(.6+(i%3)*.23),rise=(1-phase)*.18;
      const x=rider.x+Math.cos(angle)*radius,z=rider.z+Math.sin(angle)*radius,y=world.surface(x,z)+.035;
      mesh.tri([x-.10,y,z],[x+.11,y,z+.03],[x+.06,y+rise,z-.03],sand?'f4c99c':'e6c6b6',0,true);
    }
  }
}
