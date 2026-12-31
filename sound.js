'use strict';

const soundLevels={muted:0,low:.27,full:.59};

class SkateSound {
  constructor(onTrack){
    this.context=null;
    this.mode='full';
    this.playing=false;
    this.unavailable=false;
    this.lastMix=-1;
    this.lastCue=0;
    this.lastRider=null;
    this.music=null;
    this.musicEnabled=true;
    this.wheelVolume=.70;
    this.musicVolume=1;
    this.trackIndex=0;
    this.onTrack=onTrack;
  }
  setup(){
    const context=new AudioContext({latencyHint:'interactive'});
    this.context=context;
    this.master=context.createGain();
    this.master.gain.value=0;
    this.master.connect(context.destination);

    this.noise=context.createBuffer(1,context.sampleRate*2,context.sampleRate);
    const samples=this.noise.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=(Math.random()*2-1)*.84;
    const source=context.createBufferSource();
    source.buffer=this.noise;
    source.loop=true;
    this.roll=context.createGain();
    this.roll.gain.value=this.wheelVolume;
    this.roll.connect(this.master);
    this.wheels=this.noiseLayer(source,'bandpass',880,.76,this.roll);
    this.wheelGrit=this.noiseLayer(source,'bandpass',1950,.85,this.roll);
    this.surf=this.noiseLayer(source,'lowpass',470,.62);
    this.metal=this.noiseLayer(source,'bandpass',2820,2.1);
    this.railRattle=this.noiseLayer(source,'bandpass',940,1.35);
    source.start();
  }
  noiseLayer(source,type,frequency,q,bus=this.master){
    const filter=this.context.createBiquadFilter(), level=this.context.createGain();
    filter.type=type;
    filter.frequency.value=frequency;
    filter.Q.value=q;
    level.gain.value=0;
    source.connect(filter).connect(level).connect(bus);
    return {filter,level};
  }
  playback(active,mode,musicEnabled){
    this.mode=mode;
    this.playing=active;
    this.musicEnabled=musicEnabled;
    if(active&&musicEnabled){
      if(!this.music){
        this.music=new Audio('audio/'+soundtrack[this.trackIndex].id+'.mp3');
        this.music.volume=.41*this.musicVolume;
        this.music.addEventListener('ended',()=>this.setTrack((this.trackIndex+1)%soundtrack.length));
      }
      this.music.play().catch(()=>{});
    }else this.music?.pause();
    if(active&&soundLevels[mode]&&this.context===null&&!this.unavailable){
      try{this.setup();}catch{this.unavailable=true;this.context=null;}
    }
    if(!this.context) return;
    if(active&&soundLevels[mode]&&this.context.state==='suspended'){
      this.context.resume().catch(()=>{});
    }
    this.master.gain.setTargetAtTime(active?soundLevels[mode]:0,this.context.currentTime,.028);
  }
  setVolumes(wheels,music){
    this.wheelVolume=clamp(wheels,0,1);
    this.musicVolume=clamp(music,0,1);
    if(this.roll) this.roll.gain.setTargetAtTime(this.wheelVolume,this.context.currentTime,.055);
    if(this.music) this.music.volume=.41*this.musicVolume;
  }
  setTrack(index){
    if(index===this.trackIndex||!soundtrack[index]) return;
    this.trackIndex=index;
    this.onTrack(index);
    if(!this.music) return;
    this.music.src='audio/'+soundtrack[index].id+'.mp3';
    if(this.playing&&this.musicEnabled) this.music.play().catch(()=>{});
  }
  noiseHit(when,duration,frequency,volume,q=.85){
    const context=this.context;
    const source=context.createBufferSource(), filter=context.createBiquadFilter(), level=context.createGain();
    source.buffer=this.noise;
    filter.type='bandpass';
    filter.frequency.value=frequency;
    filter.Q.value=q;
    level.gain.setValueAtTime(.0001,when);
    level.gain.exponentialRampToValueAtTime(volume,when+Math.min(.004,duration*.20));
    level.gain.exponentialRampToValueAtTime(.0001,when+duration);
    source.connect(filter).connect(level).connect(this.master);
    source.onended=()=>{source.disconnect();filter.disconnect();level.disconnect();};
    source.start(when,Math.random()*.65,duration+.01);
  }
  tone(when,duration,startHz,endHz,volume,type='sine'){
    const context=this.context;
    const voice=context.createOscillator(), level=context.createGain();
    voice.type=type;
    voice.frequency.setValueAtTime(startHz,when);
    voice.frequency.exponentialRampToValueAtTime(endHz,when+duration);
    level.gain.setValueAtTime(.0001,when);
    level.gain.exponentialRampToValueAtTime(volume,when+.008);
    level.gain.exponentialRampToValueAtTime(.0001,when+duration);
    voice.connect(level).connect(this.master);
    voice.onended=()=>{voice.disconnect();level.disconnect();};
    voice.start(when);
    voice.stop(when+duration+.01);
  }
  playCue(type,now,surface,speed){
    const wood=surface==='wood', sand=surface==='sand';
    switch(type){
      case 'push':
        this.noiseHit(now,.13,sand?1260:880,.15);
        this.noiseHit(now+.009,.05,wood?1820:3900,.115);
        break;
      case 'carve':
        this.noiseHit(now,.16,1580,.11);
        this.noiseHit(now+.026,.095,2820,.055);
        break;
      case 'pop':
        this.noiseHit(now,.065,wood?1470:2230,.25,1.16);
        this.noiseHit(now+.006,.032,4550,.17);
        this.tone(now,.081,wood?241:320,wood?124:160,.16,'triangle');
        break;
      case 'land':
        this.noiseHit(now,.124,sand?1250:wood?1120:1720,.24);
        this.noiseHit(now+.014,.049,sand?2260:wood?2920:4700,.16+clamp(speed/100,0,.12));
        this.tone(now,.102,wood?200:136,wood?93:64,sand ? .072 : .16,'triangle');
        break;
      case 'bail':
        this.noiseHit(now,.20,1350,.27);
        this.noiseHit(now+.030,.19,3400,.21);
        this.tone(now,.145,143,58,.21,'triangle');
        break;
      case 'rail':
        this.noiseHit(now,.155,3800,.24,1.7);
        this.noiseHit(now+.023,.12,1200,.11);
        this.tone(now,.16,945,620,.094,'triangle');
        break;
      case 'bank':
        this.tone(now,.16,523,523,.09);
        this.tone(now+.065,.20,659,659,.10);
        break;
      case 'gate':
        this.tone(now,.12,588,735,.11);
        this.tone(now+.055,.16,784,784,.075);
        break;
      case 'tram-bell':
        for(const offset of [0,.16]){
          this.tone(now+offset,.23,910,898,.14);
          this.tone(now+offset,.12,2510,2480,.045);
        }
        break;
    }
  }
  update(rider,world){
    const {x,z,y,speed}=rider;
    const pier=world.pier(x,z), wood=pier||world.bridge(x,z), sand=y<-.65&&!world.bowlSpot(x,z);
    if(this.lastRider!==rider){
      this.lastRider=rider;
      this.lastCue=0;
    }
    if(rider.cueId!==this.lastCue){
      this.lastCue=rider.cueId;
      if(this.playing&&soundLevels[this.mode]&&this.context?.state==='running'){
        this.playCue(rider.cue,this.context.currentTime,wood?'wood':sand?'sand':'pavement',speed);
      }
    }
    if(!this.playing||!soundLevels[this.mode]||this.context?.state!=='running') return;
    const now=this.context.currentTime;
    if(now-this.lastMix<.032) return;
    this.lastMix=now;
    const moving=clamp(speed/13,0,1);
    const wheels=rider.grounded&&!rider.rail?moving**1.15:0;
    const plankBeat=wood ? .79+.21*Math.cos((x+z*.17)*Math.PI) : 1;
    const rollingGain=sand ? .15 : .135;
    const textureGain=sand ? .08 : wood ? .094 : .09;
    const beachEdge=world.duindorp?duindorpShoreX(z):world.duindorpAt?.(x,z)?
      duindorpLinkOffset.x+duindorpShoreX(z-duindorpLinkOffset.z):z>=southBounds.north?southShore(z):shoreX(z);
    const shoreDistance=Math.max(0,x-beachEdge);
    const surfLevel=world.yantai ? .014 : world.arena ? .026 :
      world.harbor(x,z)||pier ? .075 : clamp(1.0-shoreDistance/82,0,1)*.052;
    this.wheels.filter.frequency.setTargetAtTime((sand?620:wood?540:840)+moving*370,now,.079);
    this.wheels.level.gain.setTargetAtTime(wheels*rollingGain*plankBeat*(rider.manual ? .74 : 1),now,.071);
    this.wheelGrit.filter.frequency.setTargetAtTime((sand?1450:wood?1750:2020)+moving*520,now,.064);
    this.wheelGrit.level.gain.setTargetAtTime(wheels*textureGain*plankBeat,now,.066);
    this.surf.level.gain.setTargetAtTime(surfLevel*(.76+.24*Math.sin(now*1.6)),now,.11);
    this.metal.filter.frequency.setTargetAtTime(2400+moving*1050,now,.045);
    this.metal.level.gain.setTargetAtTime(rider.rail ? .18+moving*.15 : 0,now,.035);
    this.railRattle.level.gain.setTargetAtTime(rider.rail ? .12 : 0,now,.045);
  }
}
