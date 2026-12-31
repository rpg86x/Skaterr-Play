'use strict';

// Keep a repeatable field in world space. Sample the same particles in the
// same order at every quality level, adding more at higher settings.
const rideWeatherParticles=(()=>{
  let seed=137;
  const random=()=>(seed=(1664525*seed+1013904223)>>>0)/4294967296;
  return Array.from({length:600},()=>({
    x:random()*28,y:random()*14,z:random()*28,
    phase:random()*Math.PI*2,rate:.7+random()*.65,size:.68+random()*.56
  }));
})();

function appendWeatherEffects(mesh,camera,clock,preset,weather){
  if(!weather) return;
  const {season,windX=0,windZ=0}=weather;
  const wind=clamp(weather.strength/12,0,1);
  const summer=season==='summer',winter=season==='winter',spring=season==='spring';
  if(summer&&!wind) return;
  const {eye,target}=camera;
  const heading=camera.heading??Math.atan2(target[0]-eye[0],eye[2]-target[2]);
  const sin=Math.sin(heading),cos=Math.cos(heading);
  const cx=eye[0]+sin*8,cz=eye[2]-cos*8;
  const wrap=(v,span)=>v-span*Math.round(v/span);
  const detail=preset==='low'?.36:preset==='high'?1:.67;
  const count=Math.round(detail*(winter?540:summer?88:spring?262:194));
  const streaks=wind?Math.round(detail*(10+38*wind)):0;
  const fall=winter?1.55:summer?.14:spring?.81:1.04;
  const gust=wind*(clock*4.8+.65*Math.sin(clock*1.7));

  for(let n=0;n<count+streaks;n++){
    const streak=n>=count,f=rideWeatherParticles[streak?540+n-count:n];
    const phase=f.phase+clock*f.rate,sway=Math.sin(phase*1.7);
    const travel=gust*(streak?1.28:.76+.22*f.rate);
    const x=cx+wrap(f.x+travel*windX+.53*sway-cx,28);
    const z=cz+wrap(f.z+travel*windZ+.48*Math.cos(phase*1.38)-cz,28);
    const depth=(x-eye[0])*sin-(z-eye[2])*cos;
    if(depth<1.8||Math.abs((x-eye[0])*cos+(z-eye[2])*sin)>depth*1.38) continue;
    const dy=wrap(f.y-eye[1]-(streak?0:clock*fall*f.rate)+.19*Math.sin(phase*2.35),14);
    if(Math.abs(dy)>depth+.6) continue;
    const y=eye[1]+dy;
    // Taper at the wrap boundary and near the lens so a passing leaf never
    // fills the frame or pops into view when the camera turns.
    const fade=Math.min(1,(depth-1.8)/4,7-Math.abs(dy),(14-Math.hypot(x-cx,z-cz))/2);
    if(fade<=.05) continue;
    const scale=fade*f.size;
    if(streak){
      // Short, tapered ribbons move downwind in intermittent gusts.
      const length=wind*scale*(.48+.38*sway);
      if(length<.1) continue;
      const dx=windX*length,dz=windZ*length,w=.013*length;
      mesh.quad([x-dx,y-.008,z-dz],[x,y+w,z],[x+dx,y+.035*sway,z+dz],
        [x,y-w,z],summer?'ffe4a8':'d2edf6',0,true);
    }else if(winter||summer){
      // A few tiny sunlit flecks in a summer breeze, more numerous flakes
      // in winter. Horizontal offsets face the camera throughout an orbit.
      const s=scale*(winter?.027:.021*(.6+.4*Math.sin(phase*3)));
      const dx=cos*s,dz=sin*s;
      mesh.quad([x-dx,y,z-dz],[x,y+1.24*s,z],[x+dx,y,z+dz],[x,y-1.24*s,z],
        winter?(n%3?'f5fdff':'cee9ff'):'ffe088',0,true);
    }else{
      // Tumble two folded halves about a shared centre vein. A notched,
      // rounded petal and a pointed, lobed leaf read differently in flight.
      const yaw=phase*1.62,tilt=.76*sway,roll=phase*(n%2?2.16:-1.85);
      const ux=Math.cos(yaw),uz=Math.sin(yaw),rise=Math.sin(tilt),run=Math.cos(tilt);
      const twist=Math.sin(roll),flat=Math.cos(roll),s=scale*(spring?.068:.104);
      const point=(u,v)=>{
        const along=u*run-v*rise*twist,across=v*flat;
        return [x+s*(ux*along-uz*across),y+s*(u*rise+v*run*twist+.24*v*v),
          z+s*(uz*along+ux*across)];
      };
      const root=point(-.82,0),tip=point(spring?.6:1,0);
      for(const side of [-1,1]){
        if(spring){
          mesh.quad(root,point(-.08,.67*side),point(.91,.42*side),tip,
            side<0?'ff91bc':'ffd0de',0,true);
        }else{
          const color=n%2?(side<0?'c53c29':'ff6c36'):(side<0?'e88919':'ffca45');
          const notch=point(.36,.3*side);
          mesh.quad(root,point(-.35,.49*side),point(.55,.79*side),notch,color,0,true);
          mesh.tri(root,notch,tip,color,0,true);
        }
      }
    }
  }
}

// Project the direction the wind blows onto the board's forward axis.
// At full strength the adjustment is at most 0.42 m/s per second.
function applyRideWind(rider,controls,dt,weather){
  if(!weather?.strength||!rider.grounded||rider.rail||rider.air||rider.tramRoof||
      rider.stopping||controls.reset||controls.jump||controls.brakePress||controls.brake>0) return;
  const {heading,speed,topSpeed}=rider;
  if(speed<.5||speed>topSpeed) return;
  const along=weather.windX*Math.sin(heading)-weather.windZ*Math.cos(heading);
  const change=along*clamp(weather.strength,0,12)*.035*dt*Math.min(1,speed/4);
  rider.speed=clamp(speed+change,0,topSpeed);
}
