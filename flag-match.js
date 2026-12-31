'use strict';

// Standalone duel. Team indices are also the indices of their own base and flag.
timedCourses.captureFlag={
  name:'Capture the Flag',localDuel:true,capture:true,seconds:180,target:3,
  overtimeSeconds:45,stalemateSeconds:20,returnSeconds:10,pickupRadius:4,tagRadius:2.5,
  bases:[{x:0,z:39},{x:0,z:-39}],
  starts:[1,-1].map(side=>({x:-side*3.25,z:side*39,heading:Math.atan2(side*3.25,side*78)}))
};

class FlagMatch {
  constructor(park,board){
    this.course='captureFlag';
    this.rules=timedCourses[this.course];
    this.players=this.rules.starts.map(spawn=>{
      const rider=new SkateSession(park,board);
      rider.venue={spawn};
      rider.cruiseEnabled=true;
      rider.resetAt(spawn);
      return {rider,captures:0,tags:0,returns:0,carrying:false,notice:'',noticeTime:0,
        grace:0,recovery:0,brakeWindow:0};
    });
    this.flags=this.rules.bases.map(base=>({...base,y:park.surface(base.x,base.z),
      state:'home',carrier:null,returnIn:0}));
    this.countdown=3;
    this.elapsed=0;
    this.cutoff=this.rules.seconds;
    this.overtime=false;
    this.stalemate=0;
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
  objective(i){
    const own=this.flags[i], enemy=this.flags[1-i];
    // Chasing a carrier across midfield exposes our rider without enabling a tag.
    const side=Math.sign(this.rules.bases[i].z);
    if(own.state==='carried'&&own.z*side<0){
      if(enemy.state==='carried') return {x:own.x,z:side*3,label:'Defend midfield'};
      return {x:enemy.x,z:enemy.z,label:'Steal to block'};
    }
    if(own.state==='carried') return {x:own.x,z:own.z,label:'Tag on your side'};
    if(own.state==='dropped') return {x:own.x,z:own.z,label:'Return your flag'};
    if(this.players[i].carrying) return {...this.rules.bases[i],label:'Bring it home'};
    return {x:enemy.x,z:enemy.z,label:enemy.state==='home'?'Steal flag':'Grab flag'};
  }
  announce(event,i,message,other=message){
    this.event=event;
    this.eventId++;
    this.eventPlayer=i;
    this.players.forEach((p,index)=>{
      p.notice=index===i?message:other;
      p.noticeTime=2;
    });
  }
  placeFlag(owner,position,seconds=0){
    const {x,z}=position, y=this.players[owner].rider.world.surface(x,z);
    Object.assign(this.flags[owner],{state:seconds?'dropped':'home',x,y,z,carrier:null,returnIn:seconds});
    this.players[1-owner].carrying=false;
    this.stalemate=0;
  }
  respawn(i,recovery){
    const p=this.players[i];
    p.rider.resetAt(this.rules.starts[i]);
    p.recovery=recovery;
    p.grace=p.brakeWindow=0;
  }
  drop(i){
    this.placeFlag(1-i,this.players[i].rider,this.rules.returnSeconds);
  }
  // Arena physics bypass street collisions. Bounce back from any edge, including in an ollie.
  contain(rider){
    const edgeX=Math.abs(rider.x)>31, edgeZ=Math.abs(rider.z)>53;
    if(!edgeX&&!edgeZ) return;
    rider.x=clamp(rider.x,-31,31);
    rider.z=clamp(rider.z,-53,53);
    const heading=rider.air?.travelHeading??rider.heading;
    let reflected=edgeX?-heading:heading;
    if(edgeZ) reflected=Math.PI-reflected;
    rider.heading=wrapAngle(rider.heading+reflected-heading);
    if(rider.air) rider.air.travelHeading=wrapAngle(reflected);
    rider.turnRate=0;
    rider.speed*=.86;
  }
  skate(i,input,dt){
    const p=this.players[i], {rider}=p;
    p.grace=Math.max(0,p.grace-dt);
    p.recovery=Math.max(0,p.recovery-dt);
    p.brakeWindow=Math.max(0,p.brakeWindow-dt);
    if(input.reset){
      if(p.carrying){
        this.drop(i);
        this.announce('drop',i,'Flag dropped','Recover your flag');
      }
      this.respawn(i,1);
      return;
    }
    // Turn the carrier around without losing all momentum to the normal cruise-stop gesture.
    if(p.carrying&&rider.grounded&&input.brakePress){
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
  updateFlag(owner,dt){
    const flag=this.flags[owner], defender=this.players[owner], thief=this.players[1-owner];
    const close=(p,radius)=>!p.recovery&&Math.abs(p.rider.y-flag.y)<1.5&&
      Math.hypot(p.rider.x-flag.x,p.rider.z-flag.z)<=radius;
    const dropped=flag.state==='dropped';
    if(dropped){
      flag.returnIn-=dt;
      // A contested loose flag goes to its owner. No steal on the same tick as a return.
      const recovered=close(defender,2.5);
      if(recovered||flag.returnIn<=1e-8){
        if(recovered) defender.returns++;
        this.placeFlag(owner,this.rules.bases[owner]);
        if(this.event==='tag'&&this.eventPlayer===owner&&defender.noticeTime>0){
          this.announce('return',owner,'Tagged · Flag recovered','Tagged · Back at base');
        }else this.announce('return',owner,'Flag returned','Enemy flag returned');
        return;
      }
    }
    if(flag.state!=='carried'&&close(thief,dropped?2.5:this.rules.pickupRadius)){
      flag.state='carried';
      flag.carrier=1-owner;
      flag.returnIn=0;
      thief.carrying=true;
      thief.grace=.65;
      if(defender.carrying) this.announce('steal',1-owner,'Both stolen · Brake ×2 to turn');
      else this.announce('steal',1-owner,'Flag stolen · Brake ×2 to turn','Stop the carrier');
    }
    if(flag.state==='carried'){
      const {x,y,z}=thief.rider;
      Object.assign(flag,{x,y,z});
    }
  }
  checkTag(){
    const a=this.players[0].rider, b=this.players[1].rider;
    if(Math.hypot(a.x-b.x,a.z-b.z)>this.rules.tagRadius||Math.abs(a.y-b.y)>1.05) return;
    // Both must be on the same half. A close pass across midfield is safe.
    if(a.z*b.z<0||Math.abs(a.z+b.z)<1e-8) return;
    const i=a.z+b.z>0?0:1, defender=this.players[i], carrier=this.players[1-i];
    if(!carrier.carrying||carrier.grace||defender.recovery) return;
    defender.tags++;
    this.drop(1-i);
    this.respawn(1-i,1);
    this.announce('tag',i,'Tagged · Recover your flag','Tagged · Back at base');
  }
  capture(i){
    this.players[i].captures++;
    this.placeFlag(1-i,this.rules.bases[1-i]);
    this.announce('capture',i,'Flag captured!','Rival scored');
    if(this.overtime||this.players[i].captures>=this.rules.target){
      this.result={winner:i,reason:this.overtime?'overtime':'target'};
      return;
    }
    this.respawn(0,0);
    this.respawn(1,0);
    this.countdown=2;
  }
  step(inputs,dt){
    if(this.finished) return true;
    for(const p of this.players) p.noticeTime=Math.max(0,p.noticeTime-dt);
    if(this.countdown>0){
      this.countdown=this.countdown<=dt+1e-8?0:this.countdown-dt;
      return false;
    }
    this.elapsed+=dt;
    for(let i=0;i<2;i++) this.skate(i,inputs[i],dt);
    for(let i=0;i<2;i++) this.updateFlag(i,dt);
    this.checkTag();
    if(this.players.every(p=>p.carrying)){
      this.stalemate=(this.stalemate||this.rules.stalemateSeconds)-dt;
      if(this.stalemate<=1e-8){
        for(let i=0;i<2;i++) this.placeFlag(i,this.rules.bases[i]);
        this.announce('stalemate',null,'Standoff · Both flags returned');
      }
    }
    for(let i=0;i<2;i++){
      const {rider,carrying}=this.players[i], own=this.flags[i];
      if(carrying&&own.state==='home'&&Math.hypot(rider.x-own.x,rider.z-own.z)<=this.rules.pickupRadius){
        this.capture(i);
        break;
      }
    }
    if(!this.finished&&this.elapsed+1e-8>=this.cutoff){
      this.elapsed=this.cutoff;
      const diff=this.players[0].captures-this.players[1].captures;
      if(diff){
        this.countdown=0;
        this.result={winner:diff>0?0:1,reason:'timeout'};
      }
      else if(this.overtime) this.result={winner:null,reason:'draw'};
      else{
        this.overtime=true;
        this.cutoff+=this.rules.overtimeSeconds;
        this.announce('overtime',null,'Overtime · Next capture wins');
      }
    }
    return this.finished;
  }
}
