'use strict';

const battleDifficulties=['easy','normal','hard'];
const battleLevel=id=>id.charAt(0).toUpperCase()+id.slice(1);
function preferredOpponent(course){
  const saved=readSetting('opponent.'+course,'');
  if(battleDifficulties.includes(saved)||saved==='local'&&!defaultTouch) return saved;
  return !defaultTouch&&padIndex!==null&&alternatePad?'local':'normal';
}
function battleRecord(course,difficulty){
  const key='battle.'+course+'.'+difficulty;
  const values=readSetting(key,'').split(',').map(Number);
  const counts=[0,1,2].map(i=>Number.isSafeInteger(values[i])&&values[i]>0?values[i]:0);
  return {key,counts};
}
function stepBattle(match,controls,dt){
  if(!match.bot) return match.step(controls,dt);
  if(!match.finished) controls[1]=match.bot.input(match,dt);
  return match.step(controls,dt);
}
function recordBattle(match){
  if(!match.bot||!match.finished||match.recorded) return;
  const {key,counts}=battleRecord(match.course,match.difficulty);
  counts[match.result.winner??2]++;
  saveSetting(key,counts.join(','));
  match.recorded=true;
}
function battlePlayerLabel(match,i){
  if(match.bot&&i) return 'CPU  EMBER  /  '+match.difficulty.toUpperCase();
  const device=duelControllers[i]?'XBOX':match.bot&&touchMode?'TOUCH':i?'IJKL':'ARROWS';
  return (i?'P2  EMBER':match.bot?'YOU  TIDAL':'P1  TIDAL')+'  /  '+device;
}
function battleTitle(match){
  const {winner}=match.result;
  if(winner===null) return 'Draw';
  if(match.bot) return winner===0?'You win':'Ember wins';
  return (winner?'P2 Ember':'P1 Tidal')+' wins';
}
function battleSide(match,i){
  return match.bot?(i?'CPU':'You'):'P'+(i+1);
}

const flagLobby=(()=>{
  const dialog=document.getElementById('flag-lobby');
  const board=document.getElementById('flag-board');
  const start=document.getElementById('flag-start');
  const opponent=document.getElementById('battle-opponent');
  const solo=document.getElementById('battle-solo'), local=document.getElementById('battle-local');
  const keyboard=[
    [['↑ ↓','Push / brake'],['← →','Steer'],['W','Ollie'],['S','Grind']],
    [['I K','Push / brake'],['J L','Steer'],['U','Ollie'],['H','Grind']]
  ];
  let devices='', course='captureFlag', lastLevel='normal';
  function choose(mode){
    if(defaultTouch&&mode==='local') mode='normal';
    const ai=mode!=='local';
    if(ai) lastLevel=mode;
    opponent.value=mode;
    solo.setAttribute('aria-pressed',String(ai));
    local.setAttribute('aria-pressed',String(!ai));
    dialog.toggleAttribute('data-solo',ai);
    $('battle-ai').hidden=!ai;
    $('flag-keys-1').hidden=ai;
    setText('arena-mode',ai?'SOLO VS AI':'LOCAL SPLIT SCREEN');
    if(ai){
      const {counts:[w,l,d]}=battleRecord(course,mode);
      setText('battle-record',w+l+d?w+' W  ·  '+l+' L  ·  '+d+' D':'First match');
    }
    devices='';
    showDevices();
  }
  solo.addEventListener('click',()=>choose(lastLevel));
  local.addEventListener('click',()=>choose('local'));
  opponent.addEventListener('change',()=>choose(opponent.value));
  dialog.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey) return;
    if(e.code==='Digit1'||e.code==='Digit2'&&!defaultTouch){
      e.preventDefault();
      choose(e.code==='Digit1'?lastLevel:'local');
      start.focus({preventScroll:true});
    }
  });
  function showDevices(){
    const pads=inputMode==='keyboard'||padIndex===null?0:alternatePad?2:1;
    const stick=stickLayout==='southpaw'?'RS':'LS';
    if(devices===pads+stick) return;
    devices=pads+stick;
    const ai=opponent.value!=='local';
    $('battle-pad').hidden=!pads;
    for(let i=0;i<2;i++){
      if(ai&&i){setText('flag-device-1','CPU');continue;}
      const xbox=ai?pads>0&&inputMode!=='touch':pads+i>=2;
      const touch=ai&&touchMode&&!xbox;
      setText('flag-device-'+i,xbox?'Xbox':touch?'Touch':'Keyboard');
      const bindings=touch?[['◀ ▶','Steer'],['Ollie','Jump'],['Push','Speed'],['Grind','Rail']]:
        xbox?[['RT LT','Push / brake'],[stick,'Steer'],['A','Ollie'],['Y','Grind']]:keyboard[i].slice();
      if(course==='snowBattle'){
        bindings.unshift([touch?'Hold':xbox?'X':i?'O':'A','Throw']);
        bindings.push([touch?'Brake ×2':xbox?'LT ×2':i?'K ×2':'↓ ×2','Turn 180°']);
      }
      const grid=$('flag-keys-'+i);
      grid.replaceChildren();
      for(const [keys,action] of bindings){
        const field=document.createElement('span'), key=document.createElement('kbd');
        key.textContent=keys;
        field.append(key,action);
        grid.append(field);
      }
    }
  }
  function open(mode='captureFlag'){
    if(active||rendererLost||dialog.open||$('flag-open').hidden) return;
    course=mode;
    devices='';
    const rules=timedCourses[mode], snow=Boolean(rules.snow);
    dialog.toggleAttribute('data-snow',snow);
    setText('arena-title',snow?'FROST PARK':'PIER ARENA');
    setText('flag-heading',rules.name);
    setText('arena-goal','First to '+rules.target+' · '+Math.floor(rules.seconds/60)+':00');
    $('snow-instructions').hidden=!snow;
    $('flag-instructions').hidden=snow;
    keys.clear();
    pressed.clear();
    board.replaceChildren(...Array.from($('board').options,option=>option.cloneNode(true)));
    board.value=$('board').value;
    local.hidden=defaultTouch;
    lastLevel='normal';
    choose(preferredOpponent(course));
    dialog.showModal();
    start.focus({preventScroll:true});
  }
  function close(){
    if(!dialog.open) return;
    dialog.close();
    keys.clear();
    pressed.clear();
  }
  function play(){
    if(!dialog.open) return;
    $('board').value=board.value;
    saveSetting('opponent.'+course,opponent.value);
    close();
    startDestination(course,null,{opponent:opponent.value});
  }
  document.getElementById('flag-close').addEventListener('click',close);
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  start.addEventListener('click',play);
  function input(command){
    showDevices();
    if(command.menuCamera) return close();
    if(command.start) return play();
    if(command.menuLayout&&!defaultTouch) choose(opponent.value==='local'?lastLevel:'local');
    const level=command.menuQuality||command.menuBoard;
    if(level&&opponent.value!=='local'){
      const n=battleDifficulties.indexOf(opponent.value);
      choose(battleDifficulties[(n+level+3)%3]);
    }
    const step=command.menuSteering||(opponent.value==='local'?command.menuBoard:0);
    if(step) board.selectedIndex=(board.selectedIndex+board.length+step)%board.length;
  }
  return {open,close,input,get isOpen(){return dialog.open;}};
})();

const flagColors=['42eddf','ff694b'];
const flagKits=(()=>{
  let outfits;
  return ()=>outfits??=flagColors.map((trim,i)=>{
    const kit={coat:i?'cc382d':'157c8e',sleeve:trim,trim:'fff5d8',cap:trim,pants:'232d4a',shoe:trim};
    kit.jacket=riderJacket(kit);
    return kit;
  });
})();

// The pole follows the board's path. The cloth trails off the outside shoulder,
// leaving the chase camera a clear view of the turn back to base.
function appendFlags(mesh,match,clock){
  match.flags.forEach((flag,i)=>{
    const carrying=flag.state==='carried', loose=flag.state==='dropped';
    const rider=carrying?match.players[flag.carrier].rider:null;
    const heading=rider?.heading??i*Math.PI;
    const sin=Math.sin(heading),cos=Math.cos(heading);
    const color=flagColors[i], shade=i?'b9273c':'057283', cream='fff8ce';
    const height=carrying?2.45:loose?2.2:4.7;
    const width=carrying?1.12:loose?1.6:3.3;
    const point=(u,y,v)=>[flag.x+u*cos-v*sin,flag.y+y,flag.z+u*sin+v*cos];
    const pole=(y)=>point(carrying?.18:0,y,carrying?.2:0);
    mesh.tube(pole(carrying?.77:0),pole(height),width*.025,width*.019,'202640',7);
    mesh.tube(pole(height-.02),pole(height+.12),width*.048,width*.022,cream,6);
    if(!carrying){
      mesh.tube(pole(.02),pole(.2),.65,.45,shade,10);
      mesh.tube(pole(.2),pole(.29),.44,.36,color,10);
      const h=height+.86+Math.sin(clock*4)*.16;
      mesh.tube(pole(h),pole(h-.54),.44,.035,color,4);
      mesh.tube(pole(h+.2),pole(h),.04,.44,cream,4);
    }
    const cloth=(u,v)=>point((carrying?.18:0)+width*(u-.14*v),
      height-.09+width*(.055*u*Math.sin(7*u-clock*5)-.55*v),
      (carrying?.2+.44*u:0)+width*.1*u*Math.sin(9*u-clock*6));
    for(let j=0;j<10;j++){
      const a=j/10,b=(j+1)/10;
      mesh.quad(cloth(a,0),cloth(a,1),cloth(b,1),cloth(b,0),
        j===2||j===4?cream:j===0||j===9?shade:color,0,true);
    }
  });
}

function drawFlagRadar(match){
  const c=duelMap;
  if(!c) return;
  c.save();
  c.clearRect(0,0,216,216);
  c.fillStyle='#10172bf2';
  c.fillRect(0,0,216,216);
  c.translate(108,108);
  c.scale(2.98,1.88);
  for(const side of [-1,1]){
    c.fillStyle=side>0?'#42eddf30':'#ff694b30';
    c.fillRect(-31,0,62,53*side);
    c.fillStyle='#b9c9eb80';
    c.fillRect(side*12-1,-14,2,28);
    c.fillStyle='#e7e5ce45';
    c.fillRect(side*22-2,-30,4,60);
  }
  c.fillStyle='#fff4c2aa';
  c.fillRect(-31,-.5,62,1);
  // CSS displays the square map in a portrait box to match the actual playing field.
  const circle=(x,z,r)=>{c.beginPath();c.arc(x,z,r,0,tau);};
  match.rules.bases.forEach(({x,z},i)=>{
    circle(x,z,5.6);
    c.lineWidth=1.2;
    c.strokeStyle='#'+flagColors[i];
    c.stroke();
  });
  match.players.forEach(({rider},i)=>{
    c.save();
    c.translate(rider.x,rider.z);
    c.rotate(rider.heading);
    c.beginPath();
    c.moveTo(0,-6);c.lineTo(4.5,4.2);c.lineTo(0,2.8);c.lineTo(-4.5,4.2);c.closePath();
    c.strokeStyle='#10172b';c.lineWidth=1.5;c.stroke();
    c.fillStyle='#'+flagColors[i];c.fill();
    c.restore();
  });
  match.flags.forEach(({x,z,state},i)=>{
    const dx=x+(x>19?-8:5), dz=Math.max(-51,z-3);
    c.fillStyle='#fff5d8';
    c.fillRect(dx,dz-4,1.2,9);
    c.fillStyle='#'+flagColors[i];
    c.fillRect(dx+1.2,dz-4,5,4.5);
    if(state==='dropped'){
      circle(x,z,3.5);
      c.lineWidth=.9;c.strokeStyle='#fff5d8';c.stroke();
    }
  });
  c.restore();
}

function refreshFlagHud(match){
  const seconds=Math.ceil(match.cutoff-match.elapsed);
  const phase=match.countdown?'GET READY':match.overtime?'GOLDEN FLAG':'FIRST TO 3';
  const timer=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  setText('duel-phase',phase);
  setText('duel-seconds',match.countdown?String(Math.ceil(match.countdown)):timer);
  match.players.forEach((p,i)=>{
    const own=match.flags[i], rider=p.rider;
    setText('duel-input-'+i,battlePlayerLabel(match,i));
    setText('duel-score-'+i,p.captures+' / '+match.rules.target);
    setText('duel-status-'+i,own.state==='home'?'Flag safe':own.state==='dropped'?'Flag down · '+Math.ceil(own.returnIn)+'s':'Flag stolen');
    setText('duel-combo-'+i,p.carrying?'CARRYING':p.recovery?'RECOVERING':'');
    if(i&&match.bot) return;
    const target=match.objective(i);
    const direction=Math.atan2(target.x-rider.x,rider.z-target.z)-(duelCameras[i]?.heading??rider.heading);
    const distance=Math.round(Math.hypot(target.x-rider.x,target.z-rider.z));
    const badge=document.querySelector('.flag-target[data-team="'+i+'"]');
    badge.firstElementChild.style.transform='rotate('+direction+'rad)';
    const label=target.label+' · '+distance+' m';
    const hint=p.noticeTime>0?p.notice:match.stalemate?'Standoff · '+Math.ceil(match.stalemate)+'s':
      p.carrying?'Brake ×2 to turn':match.countdown?(duelControllers[i]?'RT to push':match.bot&&touchMode?'Tap Push':i?'I to push':'↑ to push'):'';
    if(badge.children[1].textContent!==label) badge.children[1].textContent=label;
    if(badge.lastElementChild.textContent!==hint) badge.lastElementChild.textContent=hint;
  });
  drawFlagRadar(match);
}

function showFlagResults(match){
  const {winner,reason}=match.result;
  const title=battleTitle(match);
  $('duel-result').style.setProperty('--winner',winner===null?'#fff5d8':'#'+flagColors[winner]);
  $('duel-result').dataset.summary=reason==='overtime'?'Golden flag':reason==='draw'?'Overtime complete':
    reason==='timeout'?'Time up':'First to 3';
  setText('duel-outcome',title+'   '+match.players[0].captures+' – '+match.players[1].captures);
  match.players.forEach((p,i)=>setText(i?'duel-point-award':'duel-time-award',
    battleSide(match,i)+'   /   Flags '+p.captures+'    ·    Tags '+p.tags+'    ·    Returns '+p.returns));
}

const flagChimes={
  steal:[466,698],return:[523,392],tag:[294,196],drop:[220,165],
  capture:[392,523,659,784],overtime:[392,523,392],stalemate:[392,330,294]
};
function flagFeedback(match,previous,controls){
  for(let i=0;i<2;i++){
    const cam=duelCameras[i];
    if(controls[i].reset||cam&&Math.abs(wrapAngle(cam.heading-match.players[i].rider.heading))>2.65) duelCameras[i]=null;
  }
  if(match.eventId===previous) return;
  if(match.event==='capture') duelCameras=[null,null];
  if(match.event==='tag') duelCameras[1-match.eventPlayer]=null;
  if(!sound.playing||!soundLevels[sound.mode]||sound.context?.state!=='running') return;
  flagChimes[match.event]?.forEach((hz,i)=>sound.tone(sound.context.currentTime+i*.088,.18,hz,hz,.07,'triangle'));
}
