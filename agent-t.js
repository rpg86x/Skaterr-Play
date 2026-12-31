'use strict';

// Each rigid part shares indexed vertices. Pose them once, then emit the game's
// usual XYZ + RGB + material stream. No external files are needed at run time.
function decodeAgentPart(encoded){
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  const view=new DataView(bytes.buffer), count=view.getUint16(0,true);
  const rest=new Float32Array(count*3), posed=new Float32Array(count*6);
  for(let i=0;i<count;i++){
    const p=2+i*9;
    for(let j=0;j<3;j++){
      rest[i*3+j]=view.getInt16(p+2*j,true)/30000;
      posed[i*6+3+j]=bytes[p+6+j]/255;
    }
  }
  const start=2+count*9,indices=new Uint32Array((bytes.length-start)/2);
  for(let i=0;i<indices.length;i++) indices[i]=view.getUint16(start+2*i,true)*6;
  return (data,transform)=>{
    for(let i=0;i<count;i++){
      const p=transform(rest[3*i],rest[3*i+1],rest[3*i+2]);
      posed[6*i]=p[0];posed[6*i+1]=p[1];posed[6*i+2]=p[2];
    }
    for(let i=0;i<indices.length;i++){
      const n=indices[i];
      data.push(posed[n],posed[n+1],posed[n+2],posed[n+3],posed[n+4],posed[n+5],0);
    }
  };
}

let agentParts;
function drawAgentT(model,rider,place,pose){
  agentParts??=Object.fromEntries(Object.entries(agentTParts).map(([k,data])=>[k,decodeAgentPart(data)]));
  const {lean,kick,danceProgress,crouch,grabbing,pitchCos,pitchSin,manualAxleLift}=pose;
  const limbs=new Mesh(),navy='192e52',stripe='faff48',jacket='1b3c70';
  const tuck=Math.min(.235,crouch*.76+(rider.air?.ollie ? .045 : 0));
  const pelvis=.672-tuck+manualAxleLift;
  const weight=-.045-kick*.083+lean*.49;
  const twist=.82-.31*kick+.10*Math.sin(tau*danceProgress);
  const s=Math.sin(twist),c=Math.cos(twist);
  const torso=(x,y,z)=>[weight+x*c-z*s+y*(.14+lean+tuck),pelvis+y,x*s+z*c-y*(.085+tuck*.4)];
  const neck=torso(0,.428,0);
  const look=.13-rider.turnLean*.48+.09*kick;
  const hs=Math.sin(look),hc=Math.cos(look);
  const deck=(x,y,z)=>[x,.14+(y-.14)*pitchCos-z*pitchSin+manualAxleLift,(y-.14)*pitchSin+z*pitchCos];
  const between=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));

  agentParts.torso(model.data,(x,y,z)=>place(...torso(x*1.14,y*1.14,z*1.14)));
  agentParts.head(model.data,(x,y,z)=>place(neck[0]+(x*hc-z*hs)*1.13+lean*.33,
    neck[1]+.186+1.13*y,neck[2]+(x*hs+z*hc)*1.13-.028));
  limbs.ellipsoid(weight,pelvis,0,.165,.096,.143,navy);
  limbs.tube(neck,[neck[0]+lean*.33,neck[1]+.18,neck[2]],.087,.083,'efad75');

  for(const side of [-1,1]){
    // Both soles follow the slope and the manual. A flipping board spins free.
    const stroke=side===1?kick:0;
    const crossStep=Math.sin(Math.PI*clamp((danceProgress-(side===1?.01:.29))/.69,0,1))**2;
    const stance=Math.min(.258,boards[rider.board].length*.234);
    const footYaw=(side===1?1.52:1.04)-stroke*1.28;
    const fs=Math.sin(footYaw),fc=Math.cos(footYaw);
    const foot=(x,y,z)=>deck(-.04+side*.048+.288*stroke-side*.134*crossStep+1.11*(x*fc-z*fs),
      .189-.17*stroke+.116*crossStep+y*1.11,
      side*stance*(1-2*crossStep)+.39*stroke+1.11*(x*fs+z*fc));
    agentParts.boot(model.data,(x,y,z)=>place(...foot(x,y,z)));
    const ankle=foot(0,.105,0),hip=torso(side*.112,0,0);
    const knee=between(ankle,hip,.53);
    knee[0]+=.088+.50*tuck+side*.023;
    knee[2]+=side*.039-.056-.18*tuck;
    limbs.tube(hip,knee,.108,.086,navy);
    limbs.ellipsoid(...knee,.087,.089,.087,'20385d',8,5);
    limbs.tube(knee,ankle,.084,.069,navy);
    limbs.tube(between(knee,ankle,.67),between(knee,ankle,.76),.078,.077,'8095b3');

    const shoulder=torso(side*.191,.339,0);
    const lift=(rider.air ? .157 : rider.rail ? .12 : 0)+crossStep*.105-side*lean*.44;
    const reach=grabbing&&side===1;
    const elbow=reach?[.37,pelvis+.012,.14]:torso(side*.37,.192+lift*.57,-.047+side*kick*.127);
    const hand=reach?deck(.158,.234,.075):torso(side*.525,.066+lift,-.175+side*kick*.24);
    limbs.ellipsoid(...shoulder,.094,.094,.094,jacket,8,5);
    limbs.tube(shoulder,elbow,.095,.073,jacket);
    for(const t of [.22,.42]) limbs.tube(between(shoulder,elbow,t),between(shoulder,elbow,t+.106),
      .098-.022*t,.096-.022*t,stripe);
    limbs.ellipsoid(...elbow,.074,.074,.074,jacket,8,4);
    limbs.tube(elbow,hand,.073,.047,'153260');
    limbs.tube(between(elbow,hand,.77),between(elbow,hand,.89),.058,.057,'0d203d');
    limbs.ellipsoid(...hand,.066,.071,.067,'ffb880',9,5);
    limbs.ellipsoid(hand[0],hand[1]+.023,hand[2]-.047,.036,.044,.035,'f9a870',7,4);
  }
  model.addModel(limbs.data,place);
}
