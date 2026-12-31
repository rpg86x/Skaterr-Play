'use strict';

timedCourses.snowBattle={
  name:'Snowball Battle',localDuel:true,snow:true,seconds:120,target:7,overtimeSeconds:30,
  starts:[{x:0,z:25,heading:0},{x:0,z:-25,heading:Math.PI}],
  capacity:4,refillSeconds:1.5,throwSeconds:.55,shieldSeconds:1.15,
  speed:36,gravity:9.8,radius:.16,cone:Math.PI/8
};

class SnowMatch {
  constructor(park,board){
    this.course='snowBattle';
    this.rules=timedCourses[this.course];
    this.park=park;
    this.players=this.rules.starts.map(spawn=>{
      const rider=new SkateSession(park,board);
      rider.venue={spawn};
      rider.cruiseEnabled=true;
      rider.resetAt(spawn);
      return {rider,hits:0,throws:0,ammo:this.rules.capacity,refill:0,cooldown:0,shield:0,
        throwTime:0,notice:'',noticeTime:0,brakeWindow:0,resetIn:0};
    });
    this.balls=[];
    this.bursts=[];
    this.countdown=3;
    this.elapsed=0;
    this.cutoff=this.rules.seconds;
    this.overtime=false;
    this.eventId=0;
    this.event='';
    this.eventPlayer=null;
    this.result=null;
  }
  get finished(){return this.result!==null;}
  configure(board,steering){
    for(const {rider} of this.players){
      rider.board=board;
      rider.steering=steering;
    }
  }
  signal(event,i){
    this.event=event;
    this.eventId++;
    this.eventPlayer=i;
  }
  // Reflect travel as well as facing, preserving any spin in progress.
  contain(rider){
    const heading=rider.air?.travelHeading??rider.heading;
    let edgeX=Math.abs(rider.x)>25,edgeZ=Math.abs(rider.z)>33;
    rider.x=clamp(rider.x,-25,25);
    rider.z=clamp(rider.z,-33,33);
    for(const f of this.park.forts){
      // SkateSession handles landings on the flat tops.
      if(rider.y>=f.h-.04) continue;
      const dx=rider.x-f.x,dz=rider.z-f.z;
      const overlapX=f.w/2+.24-Math.abs(dx),overlapZ=f.d/2+.24-Math.abs(dz);
      if(overlapX<=0||overlapZ<=0) continue;
      if(overlapX<overlapZ){
        rider.x+=(dx<0?-1:1)*overlapX;
        edgeX=dx*Math.sin(heading)<0;
      }else{
        rider.z+=(dz<0?-1:1)*overlapZ;
        edgeZ=dz*Math.cos(heading)>0;
      }
    }
    if(!edgeX&&!edgeZ) return;
    let reflected=edgeX?-heading:heading;
    if(edgeZ) reflected=Math.PI-reflected;
    rider.heading=wrapAngle(rider.heading+reflected-heading);
    if(rider.air) rider.air.travelHeading=wrapAngle(reflected);
    rider.turnRate=0;
    rider.speed*=.86;
  }
  skate(i,input,dt){
    const p=this.players[i],{rider}=p;
    const tick=seconds=>seconds<=dt+1e-8?0:seconds-dt;
    p.cooldown=tick(p.cooldown);
    p.shield=tick(p.shield);
    p.throwTime=tick(p.throwTime);
    p.brakeWindow=tick(p.brakeWindow);
    p.resetIn=tick(p.resetIn);
    p.noticeTime=tick(p.noticeTime);
    if(p.ammo<this.rules.capacity){
      p.refill-=dt*(rider.rail?3:1);
      if(p.refill<=1e-8){
        p.ammo++;
        p.refill=p.ammo===this.rules.capacity?0:this.rules.refillSeconds+p.refill;
      }
    }
    // Resetting cannot restock, grant protection, or cancel a shot in flight.
    if(input.reset){
      if(!p.resetIn){
        rider.resetAt(this.rules.starts[i]);
        p.resetIn=3;
        p.cooldown=1;
        p.brakeWindow=p.throwTime=0;
        return;
      }
      input={...input,reset:false};
    }
    if(rider.grounded&&input.brakePress){
      if(p.brakeWindow>0||input.brakePress>=2){
        rider.heading=wrapAngle(rider.heading+Math.PI);
        rider.turnRate=0;
        rider.stopping=false;
        rider.speed=Math.max(4,rider.speed);
        if(rider.cruise) rider.cruise=1;
        p.brakeWindow=0;
        input={...input,brakePress:0,brake:0};
      }else p.brakeWindow=.42;
    }
    rider.step(input,dt);
    this.contain(rider);
  }
  obstructed(x,y,z){
    const bottom=y-this.rules.radius;
    if(Math.abs(x)>25||Math.abs(z)>33||bottom<=this.park.surface(x,z)) return true;
    return this.park.forts.some(f=>bottom<=f.h&&Math.abs(x-f.x)<=f.w/2+this.rules.radius&&
      Math.abs(z-f.z)<=f.d/2+this.rules.radius);
  }
  aim(i){
    const r=this.players[i].rider,t=this.players[1-i].rider;
    const {speed,gravity,cone}=this.rules;
    const dx=t.x-r.x,dz=t.z-r.z,distance=Math.hypot(dx,dz);
    const heading=Math.atan2(dx,-dz),aligned=Math.abs(wrapAngle(heading-r.heading))<=cone;
    const startY=r.y+1.1;
    let direction=r.heading,vy=3.5,blocked=false;
    let x=t.x,y=t.y+.85,z=t.z;
    if(aligned){
      // Intercept the current line of travel. Once released, a ball never homes.
      const travel=t.air?.travelHeading??t.rail?.travelHeading??t.heading;
      const ux=Math.sin(travel)*t.speed,uz=-Math.cos(travel)*t.speed;
      const a=speed*speed-t.speed*t.speed,dot=dx*ux+dz*uz;
      const lead=(dot+Math.sqrt(dot*dot+a*distance*distance))/a;
      x=clamp(x+ux*lead,-25,25);
      z=clamp(z+uz*lead,-33,33);
      const flight=Math.hypot(x-r.x,z-r.z)/speed;
      if(t.air) y=Math.max(this.park.surface(x,z),t.y+t.vy*flight-skateGravity*flight*flight/2)+.85;
      direction=Math.atan2(x-r.x,r.z-z);
      vy=clamp((y-startY)/Math.max(.05,flight)+gravity*flight/2,-12,14);
      // Check the actual arc for cover, including the raised side lanes.
      for(let time=1/120;time<flight;time+=1/120){
        if(this.obstructed(lerp(r.x,x,time/flight),startY+(vy-gravity*time/2)*time,lerp(r.z,z,time/flight))){
          blocked=true;
          break;
        }
      }
    }
    return {locked:aligned&&!blocked,blocked,distance,heading,x,y,z,
      vx:Math.sin(direction)*speed,vy,vz:-Math.cos(direction)*speed};
  }
  fire(i){
    const p=this.players[i],{rider}=p;
    if(!p.ammo||p.cooldown) return;
    const {vx,vy,vz}=this.aim(i);
    if(p.ammo===this.rules.capacity) p.refill=this.rules.refillSeconds;
    p.ammo--;
    p.throws++;
    p.cooldown=this.rules.throwSeconds;
    p.throwTime=.32;
    this.balls.push({owner:i,x:rider.x,y:rider.y+1.1,z:rider.z,vx,vy,vz});
    this.signal('throw',i);
  }
  advanceBalls(dt){
    const scored=[];
    this.balls=this.balls.filter(ball=>{
      ball.x+=ball.vx*dt;
      ball.z+=ball.vz*dt;
      ball.y+=(ball.vy-this.rules.gravity*dt/2)*dt;
      ball.vy-=this.rules.gravity*dt;
      const {x,y,z,owner}=ball,target=this.players[1-owner],{rider}=target;
      const blocked=this.obstructed(x,y,z);
      const contact=Math.hypot(x-rider.x,z-rider.z)<=.85&&y>=rider.y-.08&&y<=rider.y+1.85;
      if(!blocked&&!contact) return true;
      const hit=!blocked&&!target.shield;
      this.bursts.push({x,y,z,age:0,owner,hit});
      if(hit){
        this.players[owner].hits++;
        target.shield=this.rules.shieldSeconds;
        scored.push(owner);
      }else this.signal('block',owner);
      return false;
    });
    // Resolve the entire volley before awarding a win, including at the buzzer.
    if(!scored.length) return;
    this.signal('hit',scored.length===2?null:scored[0]);
    this.players.forEach((p,i)=>{
      p.notice=scored.length===2?'Both hit · +1':i===scored[0]?'Hit! +1':'Hit · Shield up';
      p.noticeTime=this.rules.shieldSeconds;
    });
  }
  step(inputs,dt){
    if(this.finished) return true;
    if(this.countdown>0){
      this.countdown=this.countdown<=dt+1e-8?0:this.countdown-dt;
      return false;
    }
    this.elapsed=Math.min(this.cutoff,this.elapsed+dt);
    this.bursts=this.bursts.filter(b=>(b.age+=dt)<.45);
    for(let i=0;i<2;i++) this.skate(i,inputs[i],dt);
    for(let i=0;i<2;i++) if(inputs[i].throw) this.fire(i);
    this.advanceBalls(dt);
    const [a,b]=this.players,diff=a.hits-b.hits;
    const timedOut=this.elapsed+1e-8>=this.cutoff;
    if(timedOut) this.elapsed=this.cutoff;
    const reached=Math.max(a.hits,b.hits)>=this.rules.target;
    if(diff&&(this.overtime||reached||timedOut)){
      this.result={winner:diff>0?0:1,reason:this.overtime?'overtime':reached?'target':'timeout'};
    }else if(this.overtime&&timedOut){
      this.result={winner:null,reason:'draw'};
    }else if(!this.overtime&&(reached||timedOut)){
      this.overtime=true;
      this.cutoff=this.elapsed+this.rules.overtimeSeconds;
      this.signal('overtime',null);
      for(const p of this.players){
        p.notice='Overtime · Next hit wins';
        p.noticeTime=2;
      }
    }
    return this.finished;
  }
}

// Estimate the closest approach to the current skating line. Ignore shots
// headed into a fort, or due to arrive while the rider is still protected.
function snowThreat(match,i){
  const {shield,rider:r}=match.players[i];
  if(shield>.72||r.air) return false;
  const heading=r.rail?.travelHeading??r.heading;
  for(const b of match.balls){
    if(b.owner===i) continue;
    const dx=r.x-b.x,dz=r.z-b.z;
    const vx=b.vx-Math.sin(heading)*r.speed,vz=b.vz+Math.cos(heading)*r.speed;
    const t=(dx*vx+dz*vz)/(vx*vx+vz*vz);
    if(t<=shield||t>.72||Math.hypot(dx-vx*t,dz-vz*t)>1.15) continue;
    const height=s=>b.y+s*(b.vy-match.rules.gravity*s*.5);
    if(height(t)>r.y+1.9||height(t)<r.y-.1) continue;
    let blocked=false;
    for(let s=0;s<t;s+=1/60){
      if(match.obstructed(b.x+b.vx*s,height(s),b.z+b.vz*s)){blocked=true;break;}
    }
    if(!blocked) return true;
  }
  return false;
}
