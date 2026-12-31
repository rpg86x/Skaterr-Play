'use strict';

// P2 uses the same analog controls, carrier turns and board physics as P1.
class FlagBot {
  constructor(difficulty='normal'){
    this.difficulty=difficulty;
    this.skill={
      easy:   {pace:.54,push:.71,think:.38,start:.6,turn:.24,lead:.25},
      normal: {pace:.85,push:.93,think:.17,start:.26,turn:.15,lead:.75},
      hard:   {pace:1,push:1,think:.08,start:.1,turn:.10,lead:1}
    }[difficulty];
  }
  input(match,dt){
    const idle={push:0,brake:0,steer:0};
    if(match.finished) return idle;
    const [human,bot]=match.players;
    if(this.player!==bot){
      this.player=bot;
      this.plays=0;
      this.start=true;
    }
    if(match.countdown||bot.recovery){
      this.start=true;
      return idle;
    }
    if(this.start){
      this.start=false;
      this.plan=null;
      this.think=this.skill.start;
      this.coverUntil=match.elapsed+9;
      this.turnDelay=0;
      this.plays++;
    }
    // Sample the play at a human cadence. Balance and steering continue
    // between decisions, including when a board or steering preset changes.
    this.think-=dt;
    this.turnDelay-=dt;
    const decide=this.think<=0;
    if(decide){
      this.plan=this.choose(match,human,bot);
      this.think+=this.skill.think;
    }
    if(!this.plan) return idle;
    const controls=this.skate(bot,this.plan);
    if(this.difficulty==='hard'&&bot.carrying){
      // Pop a high ollie over a closing defender. The second tap has to
      // land inside the normal boost window, just as on a human's board.
      const r=bot.rider,h=human.rider;
      if(r.air?.ollie&&!r.air.boosted&&r.air.age>.1&&r.air.age<.2) controls.jump=true;
      if(decide&&r.grounded&&r.z>0&&h.z>0&&bot.grace<.4&&!controls.brakePress&&Math.cos(r.heading)>.4){
        const heading=h.air?.travelHeading??h.heading;
        const dx=h.x-r.x+.45*(h.speed*Math.sin(heading)-r.speed*Math.sin(r.heading));
        const dz=h.z-r.z-.45*(h.speed*Math.cos(heading)-r.speed*Math.cos(r.heading));
        if(Math.hypot(dx,dz)<3) controls.jump=true;
      }
    }
    return controls;
  }
  choose(match,human,bot){
    const [enemy,own]=match.flags, home=match.rules.bases[1];
    const r=bot.rider, h=human.rider, speed=r.topSpeed*this.skill.pace;
    const distance=p=>Math.hypot(p.x-r.x,p.z-r.z);
    if(own.state!=='home'||bot.carrying||r.z>=-7) this.coverUntil=0;

    // Beat the automatic return to a loose flag, or use the time to get
    // into scoring position when the flag is too far away to recover.
    if(own.state==='dropped'&&distance(own)<speed*own.returnIn+2)
      return {x:own.x,z:own.z};
    if(human.carrying&&h.z<0&&(bot.carrying||r.z<7)){
      const heading=h.air?.travelHeading??h.heading;
      // When already in the return lane, a full U-turn would carve out
      // of reach. Hold the line until the runner swerves or passes us.
      if(r.z<0&&h.z<r.z&&r.speed<4.2&&h.speed>3){
        const x=h.x+Math.sin(heading)*(r.z-h.z);
        if(Math.abs(x-r.x)<1.9&&(Math.cos(heading)<-.5||human.grace))
          return {x:r.x,z:r.z,stop:true};
      }
      // Lead the runner up to midfield. Beyond that line a tag is illegal.
      const ahead=Math.min(1.6,distance(h)/(speed+h.speed))*this.skill.lead;
      return {x:clamp(h.x+h.speed*Math.sin(heading)*ahead,-30,30),
        z:clamp(h.z-h.speed*Math.cos(heading)*ahead,-50,-1.5)};
    }
    if(bot.carrying){
      // Use the outside of the lane to get around a defender in the middle.
      if(r.z>h.z&&h.z>0&&!human.carrying&&Math.abs(h.x)<5)
        return {x:h.x<0?8:-8,z:h.z-5};
      if(human.carrying){
        if(r.z>0) return {x:clamp(h.x,-10,10),z:-5};
        // Patrol our half until the other carrier ventures back across
        // midfield. Move up to the line as the standoff clock runs out.
        const phase=match.stalemate*.74;
        return {x:clamp(h.x*.45+8*Math.sin(phase),-14,14),
          z:match.stalemate<2?-3:-8-2*Math.cos(phase),stop:true};
      }
      return {x:home.x,z:home.z,stop:own.state!=='home'};
    }
    if(enemy.state==='dropped') return {x:enemy.x,z:enemy.z};
    // Mix a quick opening steal with a defensive start against a rush.
    // Never wait at home for a stationary opponent.
    const cover=this.difficulty==='hard'||
      (this.difficulty==='normal'?human.captures>=bot.captures:(human.captures+bot.captures)%3===1);
    if(match.elapsed<this.coverUntil&&cover&&h.z<32&&h.z>-41&&h.speed>3&&Math.cos(h.heading)>.4&&
        Math.abs(h.x+(h.z-home.z)*Math.sin(h.heading))<15)
      return {x:clamp(h.x*.45,-9,9),z:-16-.14*h.z,stop:true};
    const lane=[0,6,-6][this.plays%3];
    if(r.z<-7&&lane) return {x:lane,z:4};
    // Take the edge of the pickup circle if someone camps at the flag.
    if(h.z>20&&Math.abs(h.x)<3) return {x:h.x<0?3.5:-3.5,z:enemy.z};
    return {x:enemy.x,z:enemy.z};
  }
  skate(bot,plan){
    const r=bot.rider, spec=boards[r.board], turn=spec.turn*steeringPresets[r.steering];
    const dx=plan.x-r.x, dz=plan.z-r.z, distance=Math.hypot(dx,dz);
    if(plan.stop&&distance<.85) return {push:0,brake:1,steer:0};
    const error=wrapAngle(Math.atan2(dx,-dz)-r.heading);
    const angle=Math.abs(error);
    // Two separate brake taps, only while grounded and carrying the flag.
    if(bot.carrying&&r.grounded&&angle>2&&this.turnDelay<=0&&(!plan.stop||distance>6)){
      const press=!bot.brakeWindow||bot.brakeWindow<=.42-this.skill.turn;
      if(press&&bot.brakeWindow) this.turnDelay=.8;
      return {push:0,brake:+press,brakePress:+press,steer:0};
    }
    const steer=r.grounded?clamp((error-r.turnRate*.045)*7/turn,-1,1):0;
    // Limit turning radius on tight approaches. This is especially important
    // for a downhill deck circling a loose flag with relaxed steering.
    let speed=r.topSpeed*this.skill.pace;
    if(angle>.12){
      const arc=distance*turn*.36/Math.sin(Math.min(angle,Math.PI/2));
      speed=Math.min(speed,Math.max(1.5,arc));
    }
    if(angle>1.3) speed=Math.min(speed,4.5);
    if(plan.stop) speed=Math.min(speed,Math.sqrt(19*distance),1.8*(distance-.7));
    const push=clamp(speed-r.speed,0,this.skill.push);
    const brake=clamp((r.speed-speed-.5)*.5,0,1);
    return {push,brake,steer};
  }
}
