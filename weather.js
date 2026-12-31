'use strict';

// North is -Z in the game. A northerly wind blows towards +Z.
const windPoints=['N','NE','E','SE','S','SW','W','NW'];
const rideSeasons=['spring','summer','autumn','winter'];
function weatherProfile(values){
  const season=rideSeasons.includes(values?.season)?values.season:'summer';
  const direction=windPoints.includes(values?.direction)?values.direction:'N';
  const strength=Number.isFinite(values?.strength)?clamp(Math.round(values.strength),0,12):0;
  const angle=windPoints.indexOf(direction)*Math.PI/4;
  return {season,direction,strength,windX:-Math.sin(angle),windZ:Math.cos(angle)};
}

const weatherGods=(()=>{
  const byId=id=>document.getElementById('weather-'+id);
  const dialog=byId('gods'),slider=byId('strength');
  const rows=Array.from(dialog.querySelectorAll('.weather-row'));
  const skies={twilight:'Blue hour',morning:'Morning',afternoon:'Day',sunset:'Sunset',night:'Night'};
  const skyColors={
    twilight:['#27375b','#ae86c6',13,17,'#eee8ff'],
    morning:['#53a7de','#ffdaab',32,20,'#fff9c9'],
    afternoon:['#2377cf','#8feafa',43,10,'#fff49a'],
    sunset:['#953986','#ff9156',52,24,'#ffe792'],
    night:['#0a0e30','#364f89',46,12,'#e1f4ff']
  };
  const seasonIcons=[
    '<path d="M12 5C8-1 4 5 7 9 0 7 0 15 7 15c-5 5 2 9 5 3 3 6 10 2 5-3 7 0 7-8 0-6 3-4-1-10-5-4Z"/><circle cx="12" cy="12" r="2"/>',
    '<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    '<path d="M5 18C-2 2 17 7 21 2c1 10-1 21-16 16ZM2 22 16 9m-6 5v-4m0 4h5"/>',
    '<path d="M12 1v22M2.5 6.5l19 11m-19 0 19-11M9 3l3 3 3-3M9 21l3-3 3 3M2 11l5-2-1-5m12 16-1-5 5-2M6 20l1-5-5-2m20-2-5-2 1-5"/>'
  ];
  const fields=['time','season','direction','strength'];
  const choices=[Object.keys(skies),rideSeasons,windPoints];
  const title=s=>s[0].toUpperCase()+s.slice(1);
  let current=weatherProfile(),draft,row=0,previous,stick=0,readyAt=0,padHints;
  function skyIcon(name){
    const [upper,lower,x,y,color]=skyColors[name],id='sky-'+name;
    const stars=name==='night'||name==='twilight';
    return '<svg viewBox="0 0 76 34" preserveAspectRatio="none" aria-hidden="true">'+
      '<defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+upper+'"/><stop offset="1" stop-color="'+lower+'"/></linearGradient></defs>'+
      '<path fill="url(#'+id+')" d="M0 0H76V34H0z"/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="'+(name==='sunset'?10:6)+'" fill="'+color+'"/>'+
      (stars?'<path stroke="#effcff" stroke-width="1.5" d="M7 6h1m17 3h1m36-3h1m-20 15h1m23-5h1M13 18h1"/>':
        '<path stroke="#fff4e7" opacity=".8" d="M6 11h11m-7 2h13m33 2h15m-22 2h10"/>')+
      '<path fill="#131b3d" d="M0 29h76v5H0zM0 24h9v-3h3v7h7v3H0zM58 31v-4h5v-6h5v5h8v6z"/>'+
      '<g fill="none" stroke="#131b3d"><circle cx="23" cy="21" r="7"/><path d="m19 30 4-9 4 9m-11-9h14m-7-7v14m-5-12 10 10m0-10-10 10"/></g></svg>';
  }
  for(const [index,list] of choices.entries()){
    for(const [i,value] of list.entries()){
      const button=document.createElement('button');
      button.dataset.value=value;
      if(index===0) button.innerHTML=skyIcon(value);
      if(index===1) button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+seasonIcons[i]+'</svg>';
      button.append(index===0?skies[value]:title(value));
      button.onclick=()=>{row=index;draft[fields[row]]=value;refresh();};
      byId(fields[index]).append(button);
    }
  }
  function refresh(){
    for(const [index,el] of rows.entries()){
      el.toggleAttribute('data-selected',index===row);
      for(const button of el.querySelectorAll('[data-value]')){
        button.setAttribute('aria-pressed',String(button.dataset.value===draft[fields[index]]));
      }
    }
    Object.assign(draft,weatherProfile(draft));
    const {season,time,direction,strength}=draft;
    slider.value=strength;
    slider.style.setProperty('--force',strength/12*100+'%');
    const flow=direction+' → '+windPoints[(windPoints.indexOf(direction)+4)%8];
    byId('flow').textContent=flow;
    byId('force').textContent=strength?strength+' Bft':'Calm · 0 Bft';
    byId('summary').textContent=title(season)+' / '+skies[time]+' / '+(strength?direction+' '+strength+' Bft':'Calm');
  }
  function hints(pad){
    if(pad===padHints) return;
    padHints=pad;
    byId('hint').textContent=pad?'D-pad  Adjust     A  Apply     X  Reset     B  Back':
      touchMode?'Tap a scene or drag the wind slider':'↑↓  Row     ←→  Change     Enter  Apply     Esc  Back';
  }
  function reset(){
    draft={time:'sunset',...weatherProfile()};
    row=0;
    refresh();
  }
  function step(delta){
    const field=fields[row],list=choices[row];
    draft[field]=list?list[(list.indexOf(draft[field])+delta+list.length)%list.length]:clamp(draft.strength+delta,0,12);
    refresh();
  }
  function navigate(vertical,horizontal){
    if(vertical){row=(row+vertical+rows.length)%rows.length;refresh();}
    else if(horizontal) step(horizontal);
    else return;
    const focus=rows[row].querySelector('[aria-pressed=true]')??slider;
    focus.focus({preventScroll:true});
    focus.scrollIntoView({block:'nearest'});
  }
  function open(){
    if(active||rendererLost||dialog.open||!session) return;
    previous=document.activeElement;
    keys.clear();pressed.clear();
    draft={time:sceneLight,...current};
    row=0;stick=0;readyAt=performance.now()+240;padHints=null;
    refresh();hints(controllerHints());
    $('overlay').hidden=true;
    dialog.showModal();
    rows[0].querySelector('[aria-pressed=true]').focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  function close(){
    if(!dialog.open) return;
    keys.clear();pressed.clear();
    $('overlay').hidden=false;
    dialog.close();
    if(previous?.getClientRects().length) previous.focus({preventScroll:true});
  }
  function apply(){
    current=weatherProfile(draft);
    sceneLight=draft.time;
    $('scene-light').value=sceneLight;
    const {season,direction,strength}=current;
    saveSetting('weather',JSON.stringify({season,direction,strength}));
    saveSetting('lighting',sceneLight);
    close();
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey) return;
    if(e.key==='Escape') close();
    else if(e.key==='Enter'){
      if(e.target===byId('reset')||e.target===byId('close')) return;
      apply();
    }else if(e.key==='ArrowLeft'||e.key==='ArrowRight') navigate(0,e.key==='ArrowLeft'?-1:1);
    else if(e.key==='ArrowUp'||e.key==='ArrowDown') navigate(e.key==='ArrowUp'?-1:1,0);
    else return;
    e.preventDefault();e.stopPropagation();
  });
  rows.forEach((el,i)=>el.addEventListener('focusin',()=>{if(row!==i){row=i;refresh();}}));
  slider.oninput=()=>{row=3;draft.strength=Number(slider.value);refresh();};
  byId('less').onclick=()=>{row=3;step(-1);};
  byId('more').onclick=()=>{row=3;step(1);};
  byId('apply').onclick=apply;
  byId('reset').onclick=reset;
  byId('close').onclick=close;
  byId('open').onclick=open;
  return {
    open,close,
    get isOpen(){return dialog.open;},
    get current(){return current;},
    get preview(){return draft;},
    restore(){
      try{current=weatherProfile(JSON.parse(readSetting('weather','{}')));}
      catch{current=weatherProfile();}
    },
    input(command){
      hints(controllerHints());
      if(command.menuCamera) return close();
      if(command.menuConfirm||command.menuContinue) return apply();
      if(command.menuRestart) return reset();
      const now=performance.now();
      const move=Math.abs(command.menuY)>.6?2*Math.sign(command.menuY):
        Math.abs(command.menuX)>.6?Math.sign(command.menuX):0;
      if(!move){stick=0;readyAt=0;}
      if(command.menuQuality||command.menuBoard) navigate(command.menuQuality,command.menuBoard);
      else if(move&&now>=readyAt){
        navigate(Math.abs(move)===2?move/2:0,Math.abs(move)===1?move:0);
        readyAt=now+(stick===move?150:330);stick=move;
      }
    }
  };
})();
