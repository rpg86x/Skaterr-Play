'use strict';

// Each replay has its own course key. Numeric best times from pre-ghost builds
// can coexist with a slower, first recorded opponent.
const GhostRace=(()=>{
  const memory=new Map();
  const decks=['skate','long','downhill','dancer','surf'];
  const period=100, stride=10; // milliseconds and bytes per pose
  const key=course=>'skaterr3.ghost.1.'+course;
  const poseCount=ms=>1+Math.ceil(ms/period);
  const supports=rules=>Boolean(rules?.gates?.length&&rules.par&&!rules.localDuel);

  // Quantize X and Z in 1/8 m steps across [-2048, 6144), Y in 1/256 m.
  // Store the visible foot stroke so playback needs no input or physics.
  function writePose(view,index,rider){
    const {x,y,z,heading,speed,board}=rider;
    const deck=decks.indexOf(board), offset=index*stride;
    if(deck<0||![x,y,z,heading,speed].every(Number.isFinite)||
       x< -2048||x>6143.875||z< -2048||z>6143.875||y< -128||y>127.996) return false;
    view.setInt16(offset,Math.round((x-2048)*8));
    view.setInt16(offset+2,Math.round((z-2048)*8));
    view.setInt16(offset+4,Math.round(y*256));
    view.setUint8(offset+6,Math.round(heading*128/Math.PI));
    view.setInt8(offset+7,Math.round((rider.turnLean??0)*127));
    const speedBits=Math.min(63,Math.max(0,Math.round(speed*2)));
    view.setUint8(offset+8,speedBits|(rider.grounded?64:0)|(rider.rail?128:0));
    const kick=rider.grounded?rider.pushMotion*Math.sin(rider.pushPhase*Math.PI)**2:0;
    view.setUint8(offset+9,(deck<<5)|Math.round(kick*31));
    return true;
  }

  function playback({poses,time},ms){
    const index=Math.min(Math.floor(ms/period),poseCount(time)-2);
    const a=index*stride, b=a+stride;
    let t=(ms-index*period)/Math.min(period,time-index*period);
    const axis=offset=>poses.getInt16(a+offset)*(1-t)+poses.getInt16(b+offset)*t;
    // Never draw a streak across the city when a rider respawns.
    if(t<1&&Math.hypot(poses.getInt16(a)-poses.getInt16(b),
      poses.getInt16(a+2)-poses.getInt16(b+2))>5*8) t=0;
    const from=poses.getInt8(a+6), to=poses.getInt8(b+6);
    const heading=(from+(((to-from+384)%256)-128)*t)*Math.PI/128;
    const nearest=t<.5?a:b, flags=poses.getUint8(nearest+8);
    const grounded=Boolean(flags&64), rail=flags&128?{travelHeading:heading}:null;
    const mix=(left,right)=>left+(right-left)*t;
    return {
      x:axis(0)/8+2048,z:axis(2)/8+2048,y:axis(4)/256,heading,grounded,rail,
      air:grounded||rail?null:{},board:decks[poses.getUint8(nearest+9)>>5],
      turnLean:mix(poses.getInt8(a+7),poses.getInt8(b+7))/127,
      speed:mix(poses.getUint8(a+8)&63,poses.getUint8(b+8)&63)/2,
      pushMotion:mix(poses.getUint8(a+9)&31,poses.getUint8(b+9)&31)/31,pushPhase:.5
    };
  }

  function readReplay(course){
    const rules=timedCourses[course];
    if(!supports(rules)) return null;
    try{
      const raw=localStorage.getItem(key(course));
      if(!raw||raw.length>150000) return null;
      const {time,splits,data}=JSON.parse(raw);
      if(!Number.isInteger(time)||time<=0||time>rules.seconds*1000||
         !Array.isArray(splits)||splits.length!==rules.gates.length||splits.at(-1)!==time||
         !splits.every((ms,i)=>Number.isInteger(ms)&&ms>(splits[i-1]??0))||
         typeof data!=='string') return null;
      const packed=atob(data);
      if(packed.length!==poseCount(time)*stride) return null;
      const bytes=Uint8Array.from(packed,ch=>ch.charCodeAt(0));
      for(let i=stride-1;i<bytes.length;i+=stride){
        if((bytes[i]>>5)>=decks.length) return null;
      }
      return {time,splits,poses:new DataView(bytes.buffer)};
    }catch{ return null; }
  }

  function personalBest(course){
    const stored=readReplay(course), temporary=memory.get(course);
    return temporary&&(!stored||temporary.time<stored.time)?temporary:stored;
  }

  function saveReplay(course,recording){
    const {time,splits,poses}=recording;
    try{
      const bytes=new Uint8Array(poses.buffer,0,poses.byteLength);
      let packed='';
      for(let i=0;i<bytes.length;i+=8192){
        packed+=String.fromCharCode(...bytes.subarray(i,i+8192));
      }
      localStorage.setItem(key(course),JSON.stringify({time,splits,data:btoa(packed)}));
      memory.delete(course);
      return true;
    }catch{
      // Private browsing or a full quota still permits retries this session.
      memory.set(course,recording);
      return false;
    }
  }

  return class GhostRace {
    static supports(rules){return supports(rules);}
    static best(course){return personalBest(course)?.time??0;}
    static practice(run,rider){return new GhostRace(run,rider,true);}
    static start(run,rider,makePaceGhost,preferTeam=false){
      if(!supports(run?.rules)) return null;
      const race=new GhostRace(run,rider,false);
      race.opponent=preferTeam?null:personalBest(run.course);
      if(!race.opponent&&makePaceGhost){
        race.opponent=makePaceGhost(run.course);
        race.starter=Boolean(race.opponent);
      }
      if(!race.opponent&&preferTeam) race.opponent=personalBest(run.course);
      race.time=race.opponent?.time??0;
      return race;
    }
    constructor(run,rider,practice){
      this.run=run;
      this.practice=practice;
      this.opponent=null;
      this.starter=false;
      this.time=0;
      this.elapsed=0;
      this.delta=null;
      this.saved=false;
      this.persistent=false;
      this.recording=null;
      this.splits=[];
      this.poses=new DataView(new ArrayBuffer(poseCount(run.rules.seconds*1000)*stride));
      this.count=1;
      this.valid=!rider.cleanRide&&writePose(this.poses,0,rider);
    }
    sample(seconds=this.elapsed){
      const ms=seconds*1000;
      if(!this.opponent||!Number.isFinite(ms)||ms<0||ms>this.time+.001) return null;
      return playback(this.opponent,Math.min(ms,this.time));
    }
    // Call once after each TimedRun.advance, including the finishing tick.
    // The race clock stops on pause and is independent of render framerate.
    tick(rider){
      const run=this.run;
      if(this.recording) return;
      const ms=Math.round((run.rules.seconds-run.remaining)*1000);
      this.elapsed=ms/1000;
      if(rider.cleanRide||ms<0||ms>run.rules.seconds*1000||ms>=(this.count+1)*period||
         run.passed<this.splits.length||run.passed>this.splits.length+1) this.valid=false;
      if(run.passed>this.splits.length){
        this.splits.push(ms);
        if(this.opponent) this.delta=ms-this.opponent.splits[run.passed-1];
      }
      if(!this.valid||run.finished&&run.result<=0) return;
      if(ms>=this.count*period||run.finished){
        this.valid=writePose(this.poses,this.count++,rider);
      }
      if(!run.finished||!this.valid||run.result!==ms||this.count!==poseCount(ms)||
         this.splits.length!==run.rules.gates.length) return;
      this.recording={time:ms,splits:this.splits,poses:new DataView(this.poses.buffer,0,this.count*stride)};
      if(this.practice) return;
      const best=GhostRace.best(run.course);
      if(best&&ms>=best) return;
      this.saved=true;
      this.persistent=saveReplay(run.course,this.recording);
    }
  };
})();
