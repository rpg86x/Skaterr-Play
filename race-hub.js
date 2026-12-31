'use strict';

// Simulate the house rider once per sprint. Using the playable course and its
// real physics keeps the racing line and gate times in sync with level edits.
const paceCourses=['hoekPierSprint','westlandSlalom','uithofDownhill'];
const paceRuns=new Map();
function makePaceGhost(course){
  if(!paceCourses.includes(course)) return null;
  if(paceRuns.has(course)) return paceRuns.get(course);
  const run=new TimedRun(course);
  const downhill=course==='uithofDownhill';
  const rider=new SkateSession(world,downhill?'downhill':'skate');
  run.reset(rider);
  const replay=GhostRace.practice(run,rider);
  for(let i=0;i<run.rules.seconds/frameStep&&!run.finished;i++){
    const gate=run.rules.gates[run.passed], next=run.rules.gates[run.passed+1];
    const distance=Math.hypot(gate.x-rider.x,gate.z-rider.z);
    const turn=wrapAngle(Math.atan2(gate.x-rider.x,rider.z-gate.z)-rider.heading);
    const bend=next?Math.abs(wrapAngle(Math.atan2(next.x-gate.x,gate.z-next.z)-rider.heading)):0;
    let speed=downhill?boards.downhill.max*.8:10.4;
    if(distance<gate.radius+(downhill?14:6)&&bend>(downhill?.45:.5)) speed=downhill?6:4.7;
    else if(Math.abs(turn)>(downhill?.6:.8)) speed=downhill?5:4.3;
    rider.step({
      steer:clamp(turn*2.7,-1,1),push:rider.speed<speed?1:0,
      brake:rider.speed>speed+(downhill?.8:1.4)?(downhill?.65:.48):0
    },frameStep);
    run.advance(rider,frameStep);
    replay.tick(rider);
  }
  paceRuns.set(course,replay.recording);
  return replay.recording;
}

function beatsTeam(course,best){
  return Boolean(best&&paceCourses.includes(course)&&best<makePaceGhost(course)?.time);
}
function phantomUnlocked(){
  return paceCourses.every(course=>beatsTeam(course,GhostRace.best(course)));
}
function formatSplit(delta){
  if(delta===0) return 'Even';
  return (delta<0?'−':'+')+(Math.abs(delta)/1000).toFixed(2)+' s';
}

const raceHub=(()=>{
  const $=id=>document.getElementById(id);
  let current='hoekPierSprint', filter='all', courses=[], visible=[];
  const dialog=document.getElementById('race-hub');
  const list=document.getElementById('race-list');
  const search=document.getElementById('race-search');
  const start=document.getElementById('race-start');
  const board=$('race-board');
  const tabs=Array.from(dialog.querySelectorAll('[data-races]'));
  function choose(key){
    current=key;
    for(const row of list.children) row.setAttribute('aria-pressed',String(row.value===key));
    const entry=visible.find(item=>item.key===key);
    start.disabled=!entry;
    $('race-preview').hidden=!entry;
    $('race-empty').hidden=Boolean(entry);
    if(!entry) return;
    const {rules,best,team}=entry;
    $('race-title').textContent=rules.name;
    const challenge=team&&(filter==='team'||!best);
    const label=challenge?'Team Rhino':best?'Your fastest replay':'First run';
    $('race-opponent').textContent=label;
    $('race-time').textContent=challenge?lapSeconds(makePaceGhost(key)?.time):best?lapSeconds(best):'Set a time';
    $('team-progress').hidden=!challenge;
    if(challenge){
      const wins=courses.filter(item=>item.team&&beatsTeam(item.key,item.best)).length;
      $('team-progress').textContent=wins===paceCourses.length?'★★★  Phantom kit unlocked':
        '★'.repeat(wins)+'☆'.repeat(paceCourses.length-wins)+'   Beat all three to unlock the Phantom kit';
    }
    $('race-instruction').textContent=challenge?(best?'Your best · '+lapSeconds(best)+'  /  '+formatSplit(best-makePaceGhost(key).time):
      key==='uithofDownhill'?'Try the Downhill Longboard for the steep descent.':
      'Chase the cyan rider. Finish to save your own ghost.'):
      best?'Beat your ghost to replace it. Each gate shows your time difference.':
      'Finish this course to record your first ghost. Race against it on your next run.';
    start.textContent=best||team?'Race ghost':'Record first run';
    $('race-gates').textContent=rules.gates.length+' gates';
    $('race-target').textContent=rules.minGrindDistance?'Grind '+rules.minGrindDistance+' m':rules.seconds+' s limit';
    drawCourse(rules);
  }
  function drawCourse(rules){
    const map=$('race-route'), ctx=map.getContext('2d');
    const points=[rules.spawn,...rules.gates];
    const xs=points.map(p=>p.x), zs=points.map(p=>p.z);
    const minX=Math.min(...xs), minZ=Math.min(...zs);
    const width=Math.max(...xs)-minX, height=Math.max(...zs)-minZ;
    const scale=Math.min((map.width-104)/Math.max(width,1),(map.height-96)/Math.max(height,1));
    const route=points.map(p=>[map.width/2+(p.x-minX-width/2)*scale,map.height/2+(p.z-minZ-height/2)*scale]);
    ctx.clearRect(0,0,map.width,map.height);
    ctx.lineJoin='round';
    ctx.lineCap='round';
    ctx.beginPath();
    for(const [x,y] of route) ctx.lineTo(x,y);
    ctx.strokeStyle='#48ebd333'; ctx.lineWidth=28; ctx.stroke();
    ctx.strokeStyle='#67ffe1'; ctx.lineWidth=7; ctx.stroke();
    const dot=(pt,size,color)=>{
      ctx.beginPath();ctx.arc(...pt,size,0,Math.PI*2);
      ctx.fillStyle=color;ctx.fill();
    };
    for(let i=1;i<route.length;i+=Math.ceil(route.length/55)) dot(route[i],4,'#efffff');
    const a=route[0], b=route.at(-1);
    dot(a,20,'#0c1932'); dot(a,14,'#5dfcd8');
    dot(b,11,'#141932'); dot(b,7,'#ff994a');
    ctx.fillStyle='#ffae71';
    ctx.fillRect(b[0]-2,b[1]-36,4,36);
    for(let i=0;i<12;i++){
      ctx.fillStyle=(i+Math.floor(i/4))%2?'#141932':'#fff9e7';
      ctx.fillRect(b[0]+2+(i%4)*7,b[1]-36+Math.floor(i/4)*7,7,7);
    }
  }
  function refresh(){
    const term=search.value.toLowerCase().trim();
    visible=courses.filter(({best,team,rules})=>(filter==='all'||(filter==='saved'?best:team))&&rules.name.toLowerCase().includes(term));
    $('race-count').textContent=String(visible.length);
    list.replaceChildren();
    for(const {key,rules,best,team} of visible){
      const row=document.createElement('button');
      row.value=key;
      const name=document.createElement('span'), status=document.createElement('small');
      name.textContent=rules.name;
      status.textContent=filter==='team'?(beatsTeam(key,best)?'★ Beaten':'Team Rhino'):
        best?lapSeconds(best):team?'Team Rhino':'First run';
      row.append(name,status);
      row.addEventListener('click',()=>choose(key));
      list.append(row);
    }
    for(const tab of tabs) tab.setAttribute('aria-pressed',String(tab.dataset.races===filter));
    choose(visible.some(item=>item.key===current)?current:visible[0]?.key);
    list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  }
  function move(step){
    if(!visible.length) return;
    const index=(visible.findIndex(item=>item.key===current)+step+visible.length)%visible.length;
    choose(visible[index].key);
    list.children[index].focus({preventScroll:true});
    list.children[index].scrollIntoView({block:'nearest'});
  }
  function setFilter(value){
    filter=value;
    refresh();
  }
  function launch(){
    if(!current||start.disabled) return;
    dialog.close();
    $('board').value=board.value;
    $('ghost-mode').value='on';
    saveSetting('ghostMode','on');
    startDestination(current,null,{ghostStart:true,team:filter==='team'});
  }
  for(const tab of tabs) tab.addEventListener('click',()=>setFilter(tab.dataset.races));
  search.addEventListener('input',refresh);
  $('race-close').addEventListener('click',()=>dialog.close());
  start.addEventListener('click',launch);
  dialog.addEventListener('keydown',event=>{
    if(event.target===board) return;
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){
      event.preventDefault();
      move(event.key==='ArrowDown'?1:-1);
    }else if(event.key==='Enter'&&(list.contains(event.target)||event.target===search)){
      event.preventDefault();
      launch();
    }
  });
  return {
    get isOpen(){return dialog.open;},
    close(){dialog.close();},
    open(){
      if(!board.options.length){
        for(const [key,spec] of Object.entries(boards)) board.add(new Option(spec.name,key));
      }
      board.value=$('board').value;
      const selectable=Object.keys(timedCourses).filter(key=>GhostRace.supports(timedCourses[key]));
      courses=selectable.map(key=>({key,rules:timedCourses[key],best:GhostRace.best(key),team:paceCourses.includes(key)}));
      const order=item=>item.best?0:item.team?1+paceCourses.indexOf(item.key):4;
      courses.sort((a,b)=>order(a)-order(b)||a.rules.name.localeCompare(b.rules.name));
      const selected=$('ride-mode').value;
      current=selectable.includes(selected)?selected:courses[0]?.key;
      search.value='';
      dialog.showModal();
      setFilter('all');
      start.focus({preventScroll:true});
    },
    input(input){
      if(input.menuCamera) dialog.close();
      else if(input.menuConfirm||input.menuContinue) launch();
      else if(input.menuQuality) move(input.menuQuality);
      else if(input.menuSteering) board.selectedIndex=(board.selectedIndex+board.length+input.menuSteering)%board.length;
      else if(input.menuBoard){
        const index=tabs.findIndex(tab=>tab.dataset.races===filter);
        setFilter(tabs[(index+input.menuBoard+tabs.length)%tabs.length].dataset.races);
      }
    }
  };
})();
