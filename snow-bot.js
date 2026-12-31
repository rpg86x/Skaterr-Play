'use strict';

// Ember drives through the same controls as P2. Sample the HUD cues at a
// human cadence, then hold the chosen line between decisions.
class SnowBot {
  constructor(difficulty='normal'){
    this.difficulty=['easy','normal','hard'].includes(difficulty)?difficulty:'normal';
    this.style={
      easy:  {react:.32,pace:7, interval:3.5, spread:.50,dodge:.20,lead:.08},
      normal:{react:.18,pace:9, interval:2.2, spread:.22,dodge:.55,lead:.25},
      hard:  {react:.11,pace:11,interval:1.4, spread:.06,dodge:.85,lead:.48}
    }[this.difficulty];
    this.think=this.style.react*2;
    this.shoot=this.style.interval;
    this.side=Math.random()<.5?-1:1;
    this.line=null;
    this.speed=0;
    this.turn=0;
    this.breakUntil=0;
    this.nextCheck=1.8;
    this.check=null;
    this.warning=false;
    this.dodge=false;
    this.cover=null;
    this.bias=this.style.spread*(2*Math.random()-1);
  }
  input(match,dt){
    const controls={push:0,brake:0,steer:0};
    if(match.countdown||match.finished) return controls;
    this.think-=dt;
    if(this.think<=0){
      this.think=this.style.react*(.85+.30*Math.random());
      this.plan(match,controls);
    }
    if(this.line===null) return controls;
    const r=match.players[1].rider;
    const facing=r.heading+(controls.brakePress?Math.PI:0);
    const error=wrapAngle(this.line-facing);
    controls.steer=clamp(error*2.3,-1,1);
    // Slow down for a tight carve, especially on the wider-turning decks.
    const pace=Math.abs(error)>1?Math.min(this.speed,4.5):this.speed;
    controls.push=clamp((pace-r.speed)*.8,0,1);
    controls.brake=clamp((r.speed-pace-.4)*.35,0,1);
    return controls;
  }
  // Pick a spot behind the nearest fort, on the side away from Tidal.
  shelter(match,r,t){
    let best=null, nearest=18;
    for(const f of match.park.forts){
      const z=f.z+(f.z>t.z?3:-3);
      const distance=Math.hypot(f.x-r.x,z-r.z);
      if(distance>5&&distance<nearest&&Math.abs(f.z-t.z)>4){
        best={x:f.x,z};
        nearest=distance;
      }
    }
    return best;
  }
  plan(match,controls){
    const [target,bot]=match.players,r=bot.rider,t=target.rider;
    const now=match.elapsed,aim=match.aim(1);
    const {pace,react,interval,spread,lead,dodge}=this.style;
    const sight=aim.heading+this.bias;
    const error=Math.abs(wrapAngle(sight-r.heading));
    const ready=now>=this.shoot&&bot.ammo&&!bot.cooldown&&!target.shield;
    // Less experienced riders sometimes release on the edge of the lock.
    // Only the match can launch or guide a throw.
    if(ready&&error<.28&&!aim.blocked&&aim.distance>2){
      controls.throw=true;
      this.shoot=now+interval*(.83+Math.random()*.42);
      this.bias=spread*(2*Math.random()-1);
      this.side=Math.random()<.7?-this.side:this.side;
      this.cover=Math.random()<.55?this.shelter(match,r,t):null;
    }
    // React on the next look, once per warning. Short-range throws can
    // arrive before Ember has a chance to respond.
    const warning=snowThreat(match,1);
    if(warning&&this.dodge&&r.grounded) controls.jump=true;
    this.dodge=warning&&!this.warning&&Math.random()<dodge;
    this.warning=warning;

    // Break away after a close pass, repeated rebounds or a long chase in
    // circles. Commit to one line, then line up a fresh shot.
    let stuck=false;
    if(now>=this.nextCheck){
      stuck=this.check&&Math.hypot(r.x-this.check.x,r.z-this.check.z)<2;
      this.check={x:r.x,z:r.z};
      this.nextCheck=now+1;
    }
    const circling=now>this.shoot+2.6;
    if(stuck||now>=this.breakUntil&&(aim.distance<5||circling)){
      this.breakUntil=now+1+Math.random()*.55;
      this.cover=null;
      if(circling){
        this.shoot=this.breakUntil;
        this.bias*=.5;
      }
      this.line=stuck||Math.abs(r.x)>15||Math.abs(r.z)>23?
        Math.atan2(-r.x,r.z)+this.side*.42:r.heading+this.side*(circling?.12:.78);
    }
    this.speed=pace;
    if(now>=this.breakUntil){
      const liningUp=now+react+.62>=this.shoot;
      if(this.cover&&Math.hypot(r.x-this.cover.x,r.z-this.cover.z)<3) this.cover=null;
      if(liningUp){
        this.line=sight;
        if(aim.distance<13) this.speed=5;
      }else if(this.cover){
        this.line=Math.atan2(this.cover.x-r.x,r.z-this.cover.z);
      }else{
        const heading=t.air?.travelHeading??t.rail?.travelHeading??t.heading;
        const shift=lead*t.speed;
        const toward=Math.atan2(t.x-r.x+shift*Math.sin(heading),r.z-t.z+shift*Math.cos(heading));
        this.line=toward+this.side*(aim.distance>22?.52:1.18);
      }
    }
    // Double-tap brake to catch a rival who has gone past.
    if(!r.grounded) return;
    if(!controls.throw&&now>=this.turn&&Math.abs(wrapAngle(this.line-r.heading))>2.42){
      controls.brakePress=2;
      this.turn=now+1.6;
    }
    // Pop over a fort in our path or rise above its lip to throw.
    const travel=r.heading+(controls.brakePress?Math.PI:0);
    const x=r.x+Math.sin(travel)*r.speed*.55,z=r.z-Math.cos(travel)*r.speed*.55;
    if(ready&&aim.blocked||match.park.forts.some(f=>r.y<f.h-.1&&
        Math.abs(x-f.x)<f.w/2+.5&&Math.abs(z-f.z)<f.d/2+.5)) controls.jump=true;
    if(controls.jump) controls.jumpCount=2;
  }
}
