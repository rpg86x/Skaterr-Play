'use strict';

const snowKits=(()=>{
  let outfits;
  return ()=>outfits??=flagColors.map((sleeve,i)=>{
    const kit={winter:true,coat:i?'bd2d39':'0b7586',cap:i?'c92036':'068794',
      sleeve,trim:'fff6df',pants:'212b4f',shoe:sleeve};
    kit.jacket=riderJacket(kit);
    return kit;
  });
})();

function appendSnowballs(mesh,match,clock){
  for(const ball of match.balls){
    const {x,y,z,owner,vx,vy,vz}=ball;
    const tail=t=>[x-vx*t,y-vy*t,z-vz*t];
    mesh.tube(tail(.068),tail(.002),.008,.124,flagColors[owner],6);
    mesh.tube(tail(.032),tail(.001),.025,.146,'abe6fc',6);
    mesh.ellipsoid(x,y,z,.19,.19,.19,'ffffff',9,6);
    const floor=match.park.surface(x,z);
    if(y>floor+.2) mesh.flat(x,z,.24,.24,floor+.045,'5c79a5');
  }
  for(const burst of match.bursts){
    const t=burst.age, fade=1-t/.45;
    for(let n=0;n<(burst.hit?20:9);n++){
      const angle=n*2.4, radius=(1.8+n%5)*t;
      const x=burst.x+Math.sin(angle)*radius,z=burst.z+Math.cos(angle)*radius;
      const y=burst.y+t*((n%7)-1-6*t), s=(.058+.025*(n%4))*fade;
      if(y>.05) mesh.box(x,y,z,s,s,s,n%4?'ffffff':flagColors[burst.owner],angle+t*3);
    }
  }
  match.players.forEach(({rider,shield},i)=>{
    if(!shield) return;
    const point=(a,y)=>[rider.x+Math.sin(a)*.69,rider.y+y,rider.z+Math.cos(a)*.69];
    for(let k=0;k<12;k++){
      const angle=k*tau/12+clock*2;
      const h=.14+.25*(k%2)+.06*Math.sin(angle*3);
      mesh.quad(point(angle,h),point(angle+.37,h),point(angle+.37,h+.075),point(angle,h+.075),
        k%2?'ffffff':flagColors[i],0,true);
    }
  });
}

// Keep a repeatable field of flakes in world space. Only the small volume
// near each camera is sampled, irrespective of how much scenery is in view.
const snowFlakes=Array.from({length:360},(_,n)=>({
  x:(n*17.139)%25,y:(n*3.713)%11,z:(n*8.5543)%25,
  size:.013+.006*(n%5),speed:.9+(n%13)*.11
}));
function appendFlurries(model,view,clock,preset){
  const count=preset==='low'?110:preset==='high'?360:235;
  const {eye,heading}=view,cos=Math.cos(heading),sin=Math.sin(heading);
  const cx=eye[0]+sin*10,cz=eye[2]-cos*10;
  const wrap=(v,center)=>v-25*Math.round((v-center)/25);
  for(let n=0;n<count;n++){
    const f=snowFlakes[n];
    const x=wrap(f.x+clock*.45+.32*Math.sin(clock+f.z),cx);
    const y=11-(f.y+clock*f.speed)%11;
    const z=wrap(f.z+clock*.21,cz);
    const depth=(x-eye[0])*sin-(z-eye[2])*cos;
    if(depth<2||Math.abs((x-eye[0])*cos+(z-eye[2])*sin)>depth*.97) continue;
    const s=f.size,dx=cos*s,dz=sin*s;
    model.quad([x-dx,y,z-dz],[x,y+1.24*s,z],[x+dx,y,z+dz],[x,y-1.24*s,z],'effaff',0,true);
  }
}

const snowPanes=Array.from(document.querySelectorAll('.snow-pane'));
function drawSnowPane(model,match,i,view,clock,preset){
  appendFlurries(model,view,clock,preset);
  const pane=snowPanes[i], marker=pane.firstElementChild, rival=match.players[1-i].rider;
  // Project the opponent in the local viewport using the renderer's vertical field of view.
  const back=normalize(minus(view.eye,view.target)),right=normalize(cross([0,1,0],back)),up=cross(back,right);
  // A small team-coloured rim keeps incoming snowballs legible against snow.
  // In world space the depth buffer still hides them behind cover.
  for(const ball of match.balls){
    const center=[ball.x,ball.y,ball.z], range=dot(minus(view.eye,center),back);
    if(range<3) continue;
    const radius=clamp(range*.011,.24,.68);
    const point=(angle,r)=>center.map((v,k)=>v+r*(Math.cos(angle)*right[k]+Math.sin(angle)*up[k]));
    for(let n=0;n<12;n++){
      const a=n*tau/12,b=(n+1)*tau/12;
      const inner=point(a,radius*.7),next=point(b,radius*.7);
      model.quad(inner,next,point(b,radius),point(a,radius),flagColors[ball.owner],0,true);
      model.tri(center,inner,next,'ffffff',0,true);
    }
  }
  const delta=minus([rival.x,rival.y+1,rival.z],view.eye),depth=-dot(delta,back);
  const scale=pane.clientHeight/(2*Math.tan(.55)*Math.max(.01,depth));
  const x=pane.clientWidth*.5+dot(delta,right)*scale;
  const y=pane.clientHeight*.5-dot(delta,up)*scale;
  marker.hidden=depth<1||x<12||x>pane.clientWidth-12||y<12||y>pane.clientHeight-12;
  if(marker.hidden) return;
  const diameter=clamp(scale*2.6,32,108);
  marker.style.width=diameter+'px';
  marker.style.transform='translate3d('+(x-diameter/2)+'px,'+(y-diameter/2)+'px,0)';
}

function drawSnowRadar(match){
  const c=duelMap;
  if(!c) return;
  c.save();
  c.fillStyle='#141e3b';
  c.fillRect(0,0,216,216);
  c.translate(108,108);
  c.scale(3.84,3);
  c.fillStyle='#2c4267';
  c.fillRect(-25,-33,50,66);
  c.fillStyle='#95abc7';
  c.fillRect(-25,-.2,50,.4);
  for(const side of [-1,1]){
    c.fillStyle='#'+flagColors[side>0?0:1];
    c.fillRect(-25,32*side,50,side);
    c.fillStyle='#7296bd';
    c.fillRect(15*side-.65,-10,1.3,20);
  }
  c.fillStyle='#e2f5ff';
  for(const f of match.park.forts) c.fillRect(f.x-f.w/2,f.z-f.d/2,f.w,f.d);
  for(const b of match.balls){
    c.fillStyle='#'+flagColors[b.owner];
    c.beginPath();c.arc(b.x,b.z,1.35,0,tau);c.fill();
  }
  match.players.forEach(({rider:r},i)=>{
    c.save();
    c.translate(r.x,r.z);c.rotate(r.heading);
    c.beginPath();c.moveTo(0,-4.4);c.lineTo(3,3);c.lineTo(0,2);c.lineTo(-3,3);c.closePath();
    c.strokeStyle='#081332';c.lineWidth=1.5;c.stroke();
    c.fillStyle='#'+flagColors[i];c.fill();
    c.restore();
  });
  c.restore();
}

function refreshSnowHud(match){
  const remaining=Math.ceil(match.cutoff-match.elapsed);
  const timer=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
  setText('duel-phase',match.countdown?'GET READY':match.overtime?'NEXT HIT WINS':'FIRST TO '+match.rules.target);
  setText('duel-seconds',match.countdown?String(Math.ceil(match.countdown)):timer);
  match.players.forEach((p,i)=>{
    const pane=snowPanes[i], aim=match.aim(i), rival=match.players[1-i];
    const key=duelControllers[i]?'X':i?'O':'A';
    setText('duel-input-'+i,battlePlayerLabel(match,i));
    setText('duel-score-'+i,p.hits+' / '+match.rules.target);
    setText('duel-status-'+i,'●'.repeat(p.ammo)+'○'.repeat(match.rules.capacity-p.ammo));
    setText('duel-combo-'+i,p.shield>0?'SHIELD  '+p.shield.toFixed(1)+'s':
      p.ammo<match.rules.capacity?(p.rider.rail?'GRIND  ×3':'RELOADING'):'');
    const card=$('duel-status-'+i).parentElement;
    card.style.setProperty('--supply',1-p.refill/match.rules.refillSeconds);
    if(i&&match.bot) return;
    pane.toggleAttribute('data-lock',aim.locked&&!rival.shield);
    pane.toggleAttribute('data-block',aim.blocked);
    pane.toggleAttribute('data-protected',rival.shield>0);
    pane.toggleAttribute('data-hit',p.shield>match.rules.shieldSeconds-.32);
    const warning=pane.lastElementChild;
    warning.hidden=!snowThreat(match,i);
    const dodge='Dodge · '+(duelControllers[i]?'A':match.bot&&touchMode?'Ollie':i?'U':'W');
    if(warning.textContent!==dodge) warning.textContent=dodge;
    const badge=document.querySelector('.flag-target[data-team="'+i+'"]');
    const heading=duelCameras[i]?.heading??p.rider.heading;
    badge.firstElementChild.style.transform='rotate('+(aim.heading-heading)+'rad)';
    const target=aim.blocked?'In cover':rival.shield?'Shielded':aim.locked?'Locked on':'Face rival';
    const label=target+' · '+Math.round(aim.distance)+' m';
    const hint=p.noticeTime>0?p.notice:!p.ammo?'Grind to reload faster':
      aim.blocked?'Move around the fort':!aim.locked&&Math.abs(wrapAngle(aim.heading-heading))>2?'Brake ×2 to turn':
      match.bot&&touchMode&&!duelControllers[i]?'Hold Throw':'Hold '+key+' to throw';
    if(badge.children[1].textContent!==label) badge.children[1].textContent=label;
    if(badge.lastElementChild.textContent!==hint) badge.lastElementChild.textContent=hint;
  });
  drawSnowRadar(match);
}

function showSnowResults(match){
  const {winner,reason}=match.result;
  const title=battleTitle(match);
  $('duel-result').style.setProperty('--winner',winner===null?'#fff5d8':'#'+flagColors[winner]);
  $('duel-result').dataset.summary=reason==='overtime'?'Sudden death':reason==='draw'?'Overtime complete':
    reason==='timeout'?'Time up':'First to '+match.rules.target;
  setText('duel-outcome',title+'   '+match.players[0].hits+' – '+match.players[1].hits);
  match.players.forEach((p,i)=>{
    const hits=p.hits+(p.hits===1?' hit':' hits');
    const throws=p.throws+(p.throws===1?' throw':' throws');
    const accuracy=p.throws?Math.round(p.hits*100/p.throws)+'%':'—';
    setText(i?'duel-point-award':'duel-time-award',battleSide(match,i)+'   /   '+hits+'   ·   '+throws+'   ·   '+accuracy);
  });
}

function snowFeedback(match,previous,controls){
  for(let i=0;i<2;i++){
    const cam=duelCameras[i],r=match.players[i].rider;
    if(controls[i].reset||cam&&Math.abs(wrapAngle(cam.heading-r.heading))>2.65) duelCameras[i]=null;
  }
  if(match.eventId===previous||!sound.playing||!soundLevels[sound.mode]||sound.context?.state!=='running') return;
  const t=sound.context.currentTime;
  switch(match.event){
    case 'throw':
      sound.noiseHit(t,.2,1800,.13,.68);
      sound.tone(t,.17,465,170,.035);
      break;
    case 'hit':
      sound.noiseHit(t,.19,620,.32,.6);
      sound.tone(t,.12,175,70,.16);
      sound.tone(t+.08,.28,match.eventPlayer===1?830:1046,1245,.058);
      break;
    case 'block': sound.noiseHit(t,.13,940,.115);break;
    case 'overtime':
      [392,494,660].forEach((hz,n)=>sound.tone(t+n*.13,.36,hz,hz,.08,'triangle'));
      break;
  }
}
