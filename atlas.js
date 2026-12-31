'use strict';

// The atlas is a paused view. Its only exit into gameplay uses the normal ride picker.
const travelAtlas=(()=>{
  const ink='#121831', cream='#fff8e6', peach='#ff935a', mint='#7ff2d2';
  const get=id=>document.getElementById('atlas-'+id);
  const normalizeName=name=>name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const spots=[], regions=[], routes=new Map(), duels=new Map();
  let dialog, canvas, onTravel, current, results, favorites, onlySaved=false;
  let activeStick=0, repeatAt=0;

  // Use world-space spawns, including the translated Duindorp starts.
  function catalog(){
    const available=new Set(Array.from(document.getElementById('ride-mode').options,option=>option.value));
    for(const [key,course] of Object.entries(timedCourses)){
      if(course.localDuel&&course.gates?.length&&available.has(key)) duels.set(course.gates,key);
    }
    function add(name,keys,courses,mode='duindorp'){
      const source=mode==='duindorp'?linkedDuindorpSpots:keys;
      const races=courses.split(' ').filter(id=>available.has(id));
      const region={name,races};
      regions.push(region);
      for(const id of races){
        if(!routes.has(id)) routes.set(id,coursePath(id));
      }
      for(const key of Object.keys(keys)){
        const {name:title,spawn}=source[key];
        const words=[title,name];
        spots.push({mode,key,region,title,spawn,id:mode+'.'+key,search:words.map(normalizeName).join(' ')});
      }
    }
    add('Scheveningen',rideSpots,'sprint parkloop bridgeDash airgates tram9','free');
    add('Duindorp',{...duindorpSpots,...canalLoopSpots},'duindorpLoop canalLoop haagseLoop');
    add('Statenkwartier',{...statenSpots,...forumSpots,forest:true},'forumLoop haagseLoop');
    add('Archipelbuurt',citySpots,'cityLoop');
    add('Den Haag Centrum',{...centerSpots,centraal:true,tramRijswijkLink:true},'centerLoop tram9 rijswijkTramLink');
    add('Kijkduin',{...southSpots,nieboerweg:true},'kijkduinLoop westlandTour');
    add('Zeehelden & Duinoord',hoodSpots,'hoodLoop');
    add('Hofkwartier',downtownSpots,'downtownLoop');
    add('Haagse Bos',royalSpots,'royalLoop');
    add('Oostduinen',northSpots,'northDuneLoop wassLoop');
    add('Stationsbuurt',hsSpots,'hsLoop');
    add('Haagse Markt',marketSpots,'marketLoop');
    add('Laakhavens',industrialSpots,'industrialLoop');
    add('Zuiderpark',southsideSpots,'southsideLoop');
    add('De Uithof',westsideSpots,'westsideLoop uithofDownhill');
    add('Ypenburg',eastsideSpots,'eastsideLoop vbwGrind');
    add('Segbroek',segbroekSpots,'segbroekLoop segbroekTramGrind');
    add('Wateringse Veld',wateringSpots,'wateringLoop erasmusGrind');
    add('Loosduinen',loosduinenSpots,'loosduinenLoop zkdRoofRun loosduinenMarketSlalom');
    add('Urban Canal',urbanSpots,'urbanCanalLoop schenkGrind');
    add('Rijswijk',rijswijkSpots,'rijswijkLoop vlietLongboard rijswijkTramLink');
    add('Delft',delftSpots,'delftLoop delftRooftop delftHoutRace delftVlietGrind leidsDelftTour');
    add('Voorburg & Leidschendam',leidsSpots,'leidsLoop leidsDelftTour leidsVlietlandRace leidsGrind wassTour');
    add('Wassenaar',wassSpots,'wassLoop wassTour wassDownhill wassCoasterGrind');
    add('Westland',wlSpots,'westlandLoop westlandTour westlandSlalom greenhouseGrind hoekTour');
    add('Hoek van Holland',hkSpots,'hoekLoop hoekTour hoekPierSprint hoekMetroGrind hoekBarrierGrind');
    add('Tram 9',{tram:{name:'Zwarte Pad to Centraal',spawn:coastTransitSpawn}},'tram9','tramFree');
    add('Pump Arena',{arena:{name:'North Sea Pumptrack',spawn:pumpArenaRide.spawn}},'precisionPump','pump-arena');
    add('Yantai Phoenix Lake',yantaiSpots,'yantaiPavilion yantaiSnake yantaiRace yantaiBeginner','yantai');
  }

  function coursePath(id){
    const course=timedCourses[id];
    if(course.arena) return Array.from({length:161},(_,i)=>arenaCircuit.point(i*tau/160-Math.PI/2));
    if(course.track){
      const shape=Object.values(yantaiCourses).find(track=>track.guide===course.track);
      return shape.samples;
    }
    // Tram 9 has a separate local coordinate system. Show its two connected gateways.
    if(course.tram) return [coastTransitSpawn,stationSpawn].map(({x,z})=>[x,z]);
    return [course.spawn,...course.gates].map(point=>{
      const {x,z}=course.duindorp?linkedDuindorpPoint(point):point;
      return [x,z];
    });
  }

  function build(){
    catalog();
    dialog=document.createElement('dialog');
    dialog.id='atlas';
    dialog.setAttribute('aria-labelledby','atlas-title');
    dialog.innerHTML=`
      <section class="atlas-browser">
        <header><h2 id="atlas-title">World map</h2><span id="atlas-count"></span></header>
        <div class="atlas-filters">
          <input id="atlas-search" type="search" placeholder="Find a spot or race" aria-label="Find a spot or race" autocomplete="off" spellcheck="false">
          <button id="atlas-saved" aria-pressed="false" aria-label="Show favorites only" title="Show favorites only">★</button>
          <select id="atlas-region" aria-label="Filter by region"><option value="">All regions</option></select>
        </div>
        <div id="atlas-list" aria-label="Start spots"></div>
        <p id="atlas-help"></p>
      </section>
      <section class="atlas-chart">
        <canvas id="atlas-map" aria-label="Skate routes and start spots. Drag to pan, scroll to zoom."></canvas>
        <button id="atlas-close" aria-label="Close world map" title="Back (Esc)">×</button>
        <div class="atlas-tools">
          <button id="atlas-plus" aria-label="Zoom in" title="Zoom in">+</button>
          <button id="atlas-minus" aria-label="Zoom out" title="Zoom out">−</button>
          <button id="atlas-fit" aria-label="Show all spots" title="Show all spots">⤢</button>
        </div>
        <div id="atlas-caption" aria-hidden="true"></div>
      </section>
      <section id="atlas-actions">
        <div class="atlas-destination" aria-live="polite">
          <small id="atlas-area"></small><strong id="atlas-name"></strong>
        </div>
        <button id="atlas-favorite" aria-label="Toggle favorite" title="Toggle favorite (F)">☆</button>
        <button id="atlas-ride">Ride here <span>↗</span></button>
        <div class="atlas-course">
          <label for="atlas-course" id="atlas-stats"></label>
          <select id="atlas-course" aria-label="Race route"></select>
        </div>
        <div class="atlas-race-actions"><button id="atlas-race">Solo</button><button id="atlas-duel">2P</button></div>
      </section>`;
    document.body.append(dialog);
    canvas=get('map');
    for(const group of regions) get('region').add(new Option(group.name,group.name));
    dialog.addEventListener('cancel',event=>{event.preventDefault(); close();});
    get('close').onclick=close;
    get('search').oninput=()=>filter();
    get('region').onchange=()=>filter();
    get('course').onchange=()=>showCourse(true);
    get('saved').onclick=()=>{onlySaved=!onlySaved;filter();};
    get('favorite').onclick=star;
    get('ride').onclick=()=>ride();
    get('race').onclick=()=>ride(get('course').value);
    get('duel').onclick=()=>ride(duels.get(timedCourses[get('course').value].gates));
    get('plus').onclick=()=>zoomBy(1.7);
    get('minus').onclick=()=>zoomBy(1/1.7);
    get('fit').onclick=()=>fitMap(true);
    get('list').onclick=event=>{
      const row=event.target.closest('button');
      if(row?.dataset.spot) select(results[Number(row.dataset.index)],true);
    };
    dialog.addEventListener('pointerdown',()=>help(false));
    window.addEventListener('keydown',handleKey,true);
    new ResizeObserver(()=>{if(dialog.open) fitMap();}).observe(canvas);
    bindMap();
  }

  function open(options){
    if(!dialog) build();
    if(dialog.open) return;
    onTravel=options.onTravel;
    onlySaved=false;
    try{favorites=new Set(JSON.parse(readSetting('atlasFavorites','[]')));}
    catch{favorites=new Set();}
    get('search').value=get('region').value='';
    const {mode,spot}=options;
    const race=Object.keys(timedCourses).find(key=>!timedCourses[key].localDuel&&timedCourses[key].gates&&
      timedCourses[key].gates===timedCourses[mode]?.gates);
    current=spots.find(item=>item.mode===mode&&(!spot||item.key===spot))||
      spots.find(item=>item.region.races.includes(race||mode))||spots[0];
    help(false);
    // Focus the close button on open to keep the mobile keyboard tucked away.
    get('close').autofocus=true;
    dialog.showModal();
    filter(race||mode);
    get('ride').focus({preventScroll:true});
  }
  function close(){
    if(!dialog?.open) return;
    dialog.close();
    onTravel=null;
    drag=null;
    activeStick=0;
  }
  function ride(mode){
    if(!current) return;
    const launch=onTravel;
    close();
    const standalone=current.mode==='pump-arena'||current.mode==='tramFree';
    launch(mode||current.mode,mode||standalone?null:current.key);
  }

  function filter(course){
    const words=get('search').value.trim().split(/\s+/).map(normalizeName);
    const group=get('region').value;
    const possible=spots.filter(item=>(!group||item.region.name===group)&&(!onlySaved||favorites.has(item.id)));
    results=possible.filter(item=>words.every(word=>item.search.includes(word)));
    const matches=id=>words.every(word=>normalizeName(timedCourses[id].name).includes(word));
    if(!results.length){
      results=possible.filter(item=>item.region.races.some(matches));
    }
    get('count').textContent=results.length+' '+(results.length===1?'spot':'spots');
    get('saved').setAttribute('aria-pressed',String(onlySaved));
    const list=get('list');
    list.replaceChildren();
    let last;
    for(const [index,item] of results.entries()){
      if(last!==item.region){
        last=item.region;
        const heading=document.createElement('h3');
        heading.textContent=last.name;
        list.append(heading);
      }
      const row=document.createElement('button');
      row.tabIndex=-1;
      Object.assign(row.dataset,{index,mode:item.mode,spot:item.key});
      row.textContent=item.title;
      row.toggleAttribute('data-saved',favorites.has(item.id));
      list.append(row);
    }
    if(!results.length){
      const empty=document.createElement('p');
      empty.textContent=onlySaved&&!favorites.size?'Star a spot to save it here.':'No spots found.';
      const clear=document.createElement('button');
      clear.textContent='Show all spots';
      clear.onclick=()=>{onlySaved=false;get('search').value=get('region').value='';filter();};
      empty.append(clear);
      list.append(empty);
    }
    const selected=results.includes(current)?current:results[0];
    if(!course&&words.some(Boolean)) course=selected?.region.races.find(matches);
    select(selected,false,course);
    fitMap();
  }

  function select(item,focusMap=false,preferredRace){
    const previous=current;
    current=item;
    get('actions').toggleAttribute('data-empty',!item);
    if(!item) return;
    const list=get('list');
    const old=list.querySelector('[aria-current]');
    if(old){old.removeAttribute('aria-current');old.tabIndex=-1;}
    const row=list.querySelector('[data-index="'+results.indexOf(item)+'"]');
    row.setAttribute('aria-current','true');
    row.tabIndex=0;
    row.scrollIntoView({block:'nearest'});
    get('area').textContent=item.region.name;
    get('name').textContent=item.title;
    get('name').title=item.title;
    const saved=favorites.has(item.id);
    get('favorite').setAttribute('aria-pressed',String(saved));
    get('favorite').textContent=saved?'★':'☆';
    const picker=get('course');
    const race=preferredRace||(item.region===previous?.region?picker.value:null);
    picker.replaceChildren(...item.region.races.map(id=>new Option(timedCourses[id].name,id)));
    if(item.region.races.includes(race)) picker.value=race;
    get('caption').hidden=true;
    showCourse(false);
    if(focusMap) fitMap(false,item.region);
  }

  function showCourse(reframe){
    const course=timedCourses[get('course').value];
    get('duel').hidden=!duels.has(course.gates);
    get('stats').textContent='Race  /  '+(course.gates?course.gates.length+' gates':course.seconds+' s');
    if(reframe) fitMap(false,current.region);
  }

  function star(){
    if(!current) return;
    if(favorites.has(current.id)) favorites.delete(current.id);
    else favorites.add(current.id);
    saveSetting('atlasFavorites',JSON.stringify([...favorites]));
    if(onlySaved) filter();
    else{
      get('list').querySelector('[aria-current]').toggleAttribute('data-saved',favorites.has(current.id));
      select(current);
      drawMap();
    }
  }

  function move(delta,byRegion=false){
    if(!results.length) return;
    const items=byRegion?[...new Set(results.map(item=>item.region))]:results;
    const index=items.indexOf(byRegion?current.region:current);
    const next=items[(index+delta+items.length)%items.length];
    select(byRegion?results.find(item=>item.region===next):next,true);
    if(document.activeElement!==get('search')) get('list').querySelector('[aria-current]').focus({preventScroll:true});
  }

  function help(pad){
    const hints=pad?'↑ ↓ Spot · ← → Region · LB/RB Route · A Ride · X Solo · View 2P · Y Star · B Back':
      '↑ ↓ Spot   ·   ← → Region   ·   Enter Ride   ·   F Star';
    if(get('help').textContent!==hints) get('help').textContent=hints;
  }

  function handleKey(event){
    if(!dialog.open||event.code==='F11') return;
    event.stopPropagation();
    help(false);
    const key=event.key, typing=event.target===get('search');
    if(key==='Escape') close();
    else if(event.target.tagName==='SELECT'||event.metaKey||event.ctrlKey||event.altKey) return;
    else if(key==='ArrowUp'||key==='ArrowDown') move(key==='ArrowUp'?-1:1);
    else if(key==='Enter'&&(typing||event.target.dataset.spot)) ride();
    else if(typing) return;
    else if(key==='ArrowLeft'||key==='ArrowRight') move(key==='ArrowLeft'?-1:1,true);
    else if(key==='f'||key==='F'){if(!event.repeat) star();}
    else if(key==='/') get('search').focus();
    else if(key==='+'||key==='=') zoomBy(1.7);
    else if(key==='-') zoomBy(1/1.7);
    else return;
    event.preventDefault();
  }

  function input(command){
    const {menuY:y,menuX:x}=command;
    const stick=Math.abs(y)>.6?Math.sign(y)*2:Math.abs(x)>.6?Math.sign(x):0;
    const now=performance.now();
    const step=stick&&(stick!==activeStick||now>=repeatAt);
    if(step) repeatAt=now+(stick===activeStick?140:340);
    activeStick=stick;
    const vertical=command.menuQuality||(step&&Math.abs(stick)===2?Math.sign(stick):0);
    const horizontal=command.menuBoard||(step&&Math.abs(stick)===1?stick:0);
    if(command.menuCamera) close();
    else if(command.menuConfirm||command.menuContinue) ride();
    else if(command.menuRestart&&current) ride(get('course').value);
    else if(command.menuLayout) star();
    else if(command.menuRide&&current&&!get('duel').hidden) get('duel').click();
    else if(vertical||horizontal) move(vertical||horizontal,!vertical);
    else if(command.menuSteering&&current){
      const picker=get('course');
      picker.selectedIndex=(picker.selectedIndex+command.menuSteering+picker.length)%picker.length;
      showCourse(true);
    }else if(command.menuSound) zoomBy(1.7**command.menuSound);
    else return;
    help(true);
  }

  // Rotate the long coastline into a diagonal so the connected world fits landscape screens.
  // The pump arena and Yantai use their own local coordinate systems.
  const project=(x,z)=>lake||arena?[x,z]:[.6*x-.8*z,.8*x+.6*z];
  const sameMap=item=>(item.mode==='yantai')===lake&&(item.mode==='pump-arena')===arena;
  const screen=(x,z)=>{
    const [u,v]=project(x,z);
    return [width/2+(u-center[0])*scale,height/2+(v-center[1])*scale];
  };
  let width,height,lake,arena,scale,minimum,center,drag,markers=[];
  function fitMap(all=false,region=null){
    if(!dialog.open) return;
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    if(!width||!height) return;
    lake=current?.mode==='yantai';
    arena=current?.mode==='pump-arena';
    const available=spots.filter(sameMap);
    const frame=points=>{
      const projected=points.map(([x,z])=>project(x,z));
      const us=projected.map(p=>p[0]), vs=projected.map(p=>p[1]);
      const l=Math.min(...us),r=Math.max(...us),t=Math.min(...vs),b=Math.max(...vs);
      center=[(l+r)/2,(t+b)/2];
      const spanX=Math.max(width*.55,Math.min(width*.82,width-148));
      scale=Math.min(spanX/Math.max(r-l,lake?40:170),height*.77/Math.max(b-t,lake?30:140));
    };
    const position=({spawn})=>[spawn.x,spawn.z];
    frame(arena?routes.get('precisionPump'):available.map(position));
    minimum=scale;
    if(!all&&current){
      const subset=results.filter(item=>sameMap(item)&&(!region||item.region===region));
      if(subset.length<available.length||region){
        frame([...subset.map(position),...routes.get(get('course').value)]);
        scale=Math.max(minimum,scale);
      }
    }
    drawMap();
  }

  function zoomBy(factor,x,y){
    const target=clamp(scale*factor,minimum,minimum*(lake?8:40));
    if(target===minimum){fitMap(true);return;}
    if(x===undefined&&current) [x,y]=screen(current.spawn.x,current.spawn.z);
    const shift=1/scale-1/target;
    center[0]+=((x??width/2)-width/2)*shift;
    center[1]+=((y??height/2)-height/2)*shift;
    scale=target;
    drawMap();
  }

  function bindMap(){
    const hit=(x,y)=>{
      let best, nearest=18;
      for(const pin of markers){
        const distance=Math.hypot(pin.x-x,pin.y-y);
        if(distance<nearest){nearest=distance;best=pin;}
      }
      return best;
    };
    canvas.onwheel=event=>{
      event.preventDefault();
      zoomBy(event.deltaY>0?.8:1.25,event.offsetX,event.offsetY);
    };
    canvas.onpointerdown=event=>{
      if(!event.isPrimary) return;
      canvas.setPointerCapture(event.pointerId);
      drag={x:event.offsetX,y:event.offsetY,center:[...center],moved:false};
      get('caption').hidden=true;
    };
    canvas.onpointermove=event=>{
      if(!event.isPrimary) return;
      const {offsetX:x,offsetY:y}=event, caption=get('caption');
      if(drag){
        const dx=x-drag.x, dy=y-drag.y;
        if(!drag.moved&&Math.hypot(dx,dy)<5) return;
        drag.moved=true;
        center=[drag.center[0]-dx/scale,drag.center[1]-dy/scale];
        drawMap();
      }else{
        const pin=hit(x,y);
        canvas.style.cursor=pin?'pointer':'grab';
        caption.hidden=!pin||pin.item===current;
        if(!caption.hidden){
          caption.textContent=pin.item.title;
          caption.style.left=clamp(x-caption.offsetWidth/2,4,width-caption.offsetWidth-4)+'px';
          caption.style.top=Math.max(4,y-42)+'px';
        }
      }
    };
    canvas.onpointerup=event=>{
      if(!event.isPrimary||!drag) return;
      const pin=hit(event.offsetX,event.offsetY);
      if(!drag.moved&&pin) select(pin.item,true);
      drag=null;
    };
    canvas.onpointercancel=()=>{drag=null;};
    canvas.onpointerleave=()=>{get('caption').hidden=true;};
  }

  const coast=[[-40,-6500],[-10,-2400],[21,-1630],[-22,-1100],[4,-860],[-20,-612],
    [-65,-262],[-42,-90],[-48,48],[-35,97],[-54,178],[-9,339],[3,730],[22,1040],
    [5,1570],[18,1950],[4,2250],[28,2550],[18,2920],[18,4115],[1200,4115],[2700,4320],[7800,4220]];
  const parks=[
    [[35,-1480],[760,-1560],[720,-970],[380,-640],[40,-735]],
    [[75,-540],[735,-735],[1150,-405],[975,-238],[610,-210],[170,-280]],
    [[1030,-90],[1480,-260],[1860,-110],[1600,125],[1330,55],[1080,80]],
    [[65,335],[190,520],[135,800],[63,1030],[25,970]],
    [[460,875],[695,831],[865,1042],[759,1197],[485,1090]],
    [[53,1160],[168,1315],[450,1450],[675,1420],[810,1660],[94,1700]],
    [[1670,1800],[1910,1610],[1910,2080],[1590,2160]],
    [[1950,2180],[2275,2200],[2225,2620],[2000,2620]],
    [[37,2300],[152,2450],[175,2680],[105,2940],[211,3150],[230,3450],[60,3500]]
  ];
  const canals=[
    [[2650,-200],[2730,-64],[2715,890],[2500,1680],[2140,2070],[1920,2250],[1920,2750],[1820,3180]],
    [[1880,1420],[1900,1860],[1930,2230]],[[1080,770],[1150,995],[1390,963],[1600,830]],
    [[765,3180],[765,4115]],[[1050,385],[1190,500],[1170,730]],
    [[25,253],[134,258],[214,400],[252,475]]
  ];
  const names=[
    ['Scheveningen',8,-55],['Den Haag',755,303],['Delft',1690,2580],
    ['Hoek van Holland',230,3770],['Wassenaar',1200,-1080],['Westland',535,2580],
    ['Leidschendam',2670,-75],['Kijkduin',81,962],['Rijswijk',1510,1810],
    ['Duindorp',106,374],['Voorburg',2620,760],['Meijendel',475,-452],
    ['De Uithof',465,1618],['Ypenburg',2310,1000],['Zuiderpark',677,1010],
    ['Segbroek',376,554],['Laakhavens',1250,960],['Haagse Bos',1430,-80]
  ];

  function drawMap(){
    if(!width||!dialog.open) return;
    const density=Math.min(window.devicePixelRatio||1,2);
    const w=Math.round(width*density), h=Math.round(height*density);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const ctx=canvas.getContext('2d');
    ctx.setTransform(density,0,0,density,0,0);
    ctx.lineJoin=ctx.lineCap='round';
    const line=points=>{
      ctx.beginPath();
      for(const p of points) ctx.lineTo(...screen(...p));
    };
    const stroke=(color,size)=>{
      ctx.lineWidth=size;ctx.strokeStyle=color;ctx.stroke();
    };
    const fill=color=>{ctx.fillStyle=color;ctx.fill();};
    const dot=(x,y,r,color)=>{
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);fill(color);
    };
    const ocean=ctx.createLinearGradient(0,0,width*.5,height*.75);
    ocean.addColorStop(0,'#1b4573');ocean.addColorStop(1,'#299fb1');
    ctx.fillStyle=ocean;ctx.fillRect(0,0,width,height);
    for(let i=0;i<height;i+=32){
      for(let j=(i/32%2)*30;j<width;j+=60){
        ctx.beginPath();
        ctx.moveTo(j,i);ctx.quadraticCurveTo(j+3,i+4,j+7,i);ctx.quadraticCurveTo(j+11,i+4,j+14,i);
        stroke('#c0ffff32',1);
      }
    }
    const edge=arena?[[-110,-80],[110,-80]]:lake?Array.from({length:44},(_,i)=>[-172+i*8,yantaiShore(-172+i*8)]):coast;
    const outer=arena?[[110,80],[-110,80]]:lake?[[172,75],[-172,75]]:[[8200,-6500]];
    line([...edge,...outer]);ctx.closePath();
    for(const [size,color] of [[105,'#77f1ea24'],[70,'#9bfff72b'],[38,'#b3fffd4f'],[11,'#ebffff']]) stroke(color,size);
    fill('#e9e2c7');
    ctx.save();ctx.clip();
    stroke('#ffc679',lake?10:clamp(65*scale,9,38));
    // Tint the walkable loops and use the actual gates for the local road network.
    if(!lake&&!arena){
      for(const park of parks){line(park);fill('#83c2a0');}
      for(const path of canals){line(path);stroke('#65b8c5',clamp(20*scale,3,14));}
      line([[330,3900],[460,3900],[460,4115],[330,4115]]);fill('#399eb6');
    }
    const paths=arena?[routes.get('precisionPump')]:lake?Object.values(yantaiCourses).map(course=>course.samples):
      [...routes].filter(([id])=>!timedCourses[id].yantai&&!timedCourses[id].arena&&id!=='tram9').map(([,path])=>path);
    const roadWidth=lake?clamp(6*scale,6,18):clamp(28*scale,6,26);
    for(const [color,size] of [['#c5b8b2',roadWidth],['#fffae9',roadWidth*.62]]){
      for(const path of paths){line(path);stroke(color,size);}
    }
    ctx.restore();
    if(!lake&&!arena){
      line(hkPierOut);
      stroke('#19314a',clamp(31*scale,4,36));
      stroke(cream,clamp(27*scale,2,34));
    }
    ctx.beginPath();
    for(let i=0;i<width;i+=64){ctx.moveTo(i,0);ctx.lineTo(i,height);}
    for(let i=0;i<height;i+=64){ctx.moveTo(0,i);ctx.lineTo(width,i);}
    stroke('#14234a12',1);
    if(!lake&&!arena){
      const [x,y]=screen(-1280,1600);
      ctx.save();ctx.translate(x,y);ctx.rotate(-.64);
      ctx.fillStyle='#beeeebcf';ctx.font='italic 900 '+clamp(Math.min(width*.025,height*.04),12,30)+'px system-ui';
      ctx.textAlign='center';ctx.fillText('N O R T H   S E A',0,0);ctx.restore();
      // Hand-drawn boats mark the approaches to the two harbours.
      for(const [u,v] of [[-740,3170],[-690,-285],[-480,1660]]){
        const [cx,cy]=screen(u,v);
        const size=clamp(height/570,.55,1.3);
        ctx.save();ctx.translate(cx,cy);ctx.scale(size,size);
        ctx.beginPath();ctx.moveTo(-16,0);ctx.lineTo(17,-2);ctx.lineTo(10,5);ctx.lineTo(-10,6);fill(ink);
        ctx.beginPath();ctx.moveTo(-1,-25);ctx.lineTo(-1,-4);ctx.lineTo(-14,-3);fill(cream);
        ctx.beginPath();ctx.moveTo(2,-20);ctx.lineTo(12,-5);ctx.lineTo(2,-4);fill(peach);
        ctx.beginPath();ctx.moveTo(-15,9);ctx.lineTo(10,8);ctx.moveTo(-6,13);ctx.lineTo(1,13);stroke('#b8ecec',1.8);
        ctx.restore();
      }
    }

    if(current){
      const id=get('course').value;
      line(routes.get(id));
      stroke(ink,7);
      stroke(peach,4);
      ctx.setLineDash([2,10]);stroke(cream,2);ctx.setLineDash([]);
    }
    markers=[];
    // At overview scale spread the links visually. A click expands that district.
    const occupied=new Set();
    const pins=results.filter(sameMap).sort((a,b)=>Number(b===current)-Number(a===current)||
      Number(favorites.has(b.id))-Number(favorites.has(a.id)));
    for(const item of pins){
      const [x,y]=screen(item.spawn.x,item.spawn.z);
      if(x<0||x>width||y<0||y>height) continue;
      const cell=Math.round(x/12)+':'+Math.round(y/12);
      if(occupied.has(cell)&&scale<minimum*2.3) continue;
      occupied.add(cell);
      markers.push({item,x,y});
      const saved=favorites.has(item.id);
      const r=saved?6:clamp(scale/minimum+1.6,2.7,4.4);
      dot(x,y,r+1.6,ink);dot(x,y,r,saved?peach:mint);
    }

    const busy=[];
    const selected=markers.find(pin=>pin.item===current);
    if(selected){
      const {x,y}=selected;
      ctx.font='800 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
      const boxWidth=Math.min(width-20,ctx.measureText(current.title).width+24);
      const mid=clamp(x,boxWidth/2+6,width-boxWidth/2-6), top=y<68?y+20:y-66;
      ctx.fillStyle=ink;
      ctx.fillRect(mid-boxWidth/2,top,boxWidth,27);
      ctx.fillStyle=cream;
      ctx.fillText(current.title,mid,top+13,boxWidth-12);
      busy.push([mid-boxWidth/2-6,Math.min(top,y-38),mid+boxWidth/2+6,Math.max(y+8,top+27)]);
      dot(x,y,16,'#ff8b5066');dot(x,y,5,ink);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-11,y-15);
      ctx.arc(x,y-22,13,Math.PI*.82,Math.PI*2.18);
      ctx.closePath();fill(peach);stroke(ink,2.4);
      dot(x,y-22,5,cream);
    }
    const labels=scale/minimum>2.3||lake||arena?markers.map(pin=>[pin.item.title,pin.item.spawn.x,pin.item.spawn.z]):names;
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='800 '+clamp(width*.014,11,15)+'px system-ui';
    for(const [label,x,z] of labels){
      const [cx,cy]=screen(x,z);
      const half=ctx.measureText(label).width/2+5;
      if(cx<half||cx>width-half||cy<24||cy>height-36) continue;
      const top=cy+16;
      if(busy.some(([l,t,r,b])=>cx+half>l&&cx-half<r&&top+10>t&&top-10<b)) continue;
      busy.push([cx-half,top-12,cx+half,top+12]);
      ctx.strokeStyle=cream;ctx.lineWidth=3.5;ctx.strokeText(label,cx,top);
      ctx.fillStyle=ink;ctx.fillText(label,cx,top);
    }
  }

  return {open,close,input,get isOpen(){return Boolean(dialog?.open);}};
})();
