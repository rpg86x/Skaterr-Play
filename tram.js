'use strict';

// Route and stops © OpenStreetMap contributors (ODbL), relation 153659.
const tramNodes=[
  [0.0,0.0,"Zwarte Pad"],
  [-7.99,6.76],
  [-36.35,36.07],
  [-46.24,45.53],
  [-61.21,61.64],
  [-62.83,65.28],
  [-64.06,79.25,"Kurhaus"],
  [-64.5,82.08],
  [-65.6,84.15],
  [-77.14,96.65],
  [-79.32,99.59],
  [-80.1,102.42],
  [-79.71,105.86],
  [-78.37,108.51],
  [-76.65,110.4],
  [-63.45,123.01],
  [-59.04,133.37],
  [-53.05,140.82,"Circustheater"],
  [-50.22,143.91],
  [-47.72,145.91],
  [-30.58,155.21],
  [-25.7,158.56],
  [-20.67,162.86],
  [-13.29,171.36],
  [0.46,192.0],
  [8.8,201.05,"Nieuwe Duinweg"],
  [16.47,207.31],
  [23.87,212.0],
  [54.07,225.6],
  [64.61,231.28],
  [77.97,240.44],
  [84.45,246.57],
  [93.04,257.75],
  [96.14,263.01],
  [98.81,269.11],
  [100.7,275.32],
  [102.35,283.29],
  [103.67,301.97],
  [104.49,306.74],
  [106.03,312.91],
  [107.14,315.39],
  [110.92,321.22],
  [124.41,334.67,"Wagenaarweg"],
  [126.7,337.34],
  [129.71,342.22],
  [134.48,352.46],
  [136.67,356.21],
  [139.85,360.33],
  [146.64,366.3],
  [149.0,369.26],
  [151.53,378.21],
  [153.75,381.92],
  [155.17,383.24],
  [180.57,399.57,"Madurodam"],
  [224.21,428.34],
  [231.03,433.43],
  [238.01,439.7],
  [246.95,449.28],
  [250.56,454.42],
  [257.33,467.17],
  [265.07,483.48,"Riouwstraat"],
  [297.17,545.43,"Laan Copes van Cattenburch"],
  [317.37,585.89],
  [324.75,597.85],
  [328.44,605.19,"Javabrug"],
  [355.73,659.92,"Dr. Kuyperstraat"],
  [370.84,690.08],
  [377.1,700.21],
  [386.99,717.88],
  [399.01,737.41,"Malieveld"],
  [401.59,739.83],
  [409.93,742.15],
  [418.89,746.98],
  [450.53,767.33],
  [456.07,773.02],
  [465.65,785.17],
  [469.18,790.87],
  [478.05,802.82,"Den Haag Centraal"]
];

const tramHeading=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1]);
const tramTrack=tramNodes.map(([x,z],i)=>{
  const heading=tramHeading(tramNodes[Math.max(i-1,0)],tramNodes[Math.min(i+1,tramNodes.length-1)]);
  return {x,z,heading,sideX:Math.cos(heading),sideZ:Math.sin(heading)};
});
const tramStops=tramTrack.flatMap((point,i)=>tramNodes[i][2]?
  [{...point,name:tramNodes[i][2],radius:3.3,minY:-.1,maxY:4}]:[]);
const tramStart=tramTrack[0], tramEnd=tramTrack.at(-1);
const tramSpawn={x:tramStart.x-14*Math.sin(tramStart.heading),z:tramStart.z+14*Math.cos(tramStart.heading),heading:tramStart.heading};
const tramBounds={
  left:Math.min(...tramTrack.map(p=>p.x))-32, right:Math.max(...tramTrack.map(p=>p.x))+32,
  north:Math.min(...tramTrack.map(p=>p.z))-32, south:Math.max(...tramTrack.map(p=>p.z))+32
};
const tramTrackCenter=1.74, tramGauge=.72, tramHalfLength=13.6;
const tramWireHeight=3.88, tramRoofHeight=2.92, tramSpeed=8.2, tramWireDropSpeed=.45;
const tramTransferTime=.57, tramRoofDropTime=.375;
const tramPartOffsets=[-10.1,-3.37,3.37,10.1];
const tramSections=[125,365,635,895];
const tramSegments=tramTrack.slice(1).map((b,i)=>{
  const a=tramTrack[i], dx=b.x-a.x, dz=b.z-a.z, length=Math.hypot(dx,dz);
  return {a,b,dx,dz,length,heading:Math.atan2(dx,-dz),distance:0};
});
let tramLength=0;
for(const segment of tramSegments){
  segment.distance=tramLength;
  tramLength+=segment.length;
}

function tramPose(distance,side=0){
  const d=clamp(distance,0,tramLength);
  const segment=tramSegments.find(s=>d<s.distance+s.length)??tramSegments.at(-1);
  const {a,b,length,heading}=segment, t=(d-segment.distance)/length;
  return {x:lerp(a.x+side*a.sideX,b.x+side*b.sideX,t),
    z:lerp(a.z+side*a.sideZ,b.z+side*b.sideZ,t),heading};
}

function tramProject(x,z){
  let best=Infinity, distance=0, side=0;
  for(const s of tramSegments){
    const {a,dx,dz,length}=s, x0=x-a.x, z0=z-a.z;
    const t=clamp((x0*dx+z0*dz)/(length*length),0,1);
    const squared=(x0-dx*t)**2+(z0-dz*t)**2;
    if(squared>=best) continue;
    best=squared;
    distance=s.distance+length*t;
    side=(-dz*x0+dx*z0)/length;
  }
  return {distance,side};
}

function tramPartPose(car,offset,distance=car.distance){
  return tramPose(distance+offset,car.lane*tramTrackCenter);
}

function makeTramLaunchRamp(mesh,distance,lane,height){
  const foot=tramPose(distance-8,lane*5.45), lip=tramPose(distance,lane*3.88);
  const dx=lip.x-foot.x, dz=lip.z-foot.z, length=Math.hypot(dx,dz), width=2.16;
  const forwardX=dx/length, forwardZ=dz/length, heading=Math.atan2(dx,-dz);
  const point=(t,side,y)=>[foot.x+dx*t-forwardZ*side,y,foot.z+dz*t+forwardX*side];
  const left=-width/2, right=width/2;
  const toes=[point(0,left,.01),point(0,right,.01)];
  const crest=[point(1,left,height),point(1,right,height)];
  const base=[point(1,left,.01),point(1,right,.01)];
  mesh.quad(toes[0],crest[0],crest[1],toes[1],'438b89',0,true);
  mesh.tri(toes[0],base[0],crest[0],'345968',0,true);
  mesh.tri(toes[1],crest[1],base[1],'345968',0,true);
  mesh.quad(base[0],base[1],crest[1],crest[0],'3c6b74',0,true);
  for(const side of [left+.07,right-.07]){
    mesh.tube(point(0,side,.024),point(1,side,height+.018),.028,.028,'aff3d9',5);
  }
  for(const t of [.72,.84,.93]){
    const mark=(progress,side)=>point(progress,side,progress*height+.025);
    mesh.quad(mark(t-.065,-.44),mark(t,0),mark(t+.026,0),mark(t-.039,-.44),'f9d793',0,true);
    mesh.quad(mark(t,0),mark(t-.065,.44),mark(t-.039,.44),mark(t+.026,0),'f9d793',0,true);
  }
  for(const t of [-.78,-.46,-.15]){
    mesh.tri(point(t-.12,-.44,.012),point(t,0,.012),point(t-.12,.44,.012),'9ce6cf',0,true);
  }
  return {foot,heading,height,double:height<2.5,
    wireSide:lane*tramTrackCenter,
    progress(x,z){
      const rx=x-foot.x, rz=z-foot.z;
      const t=(rx*forwardX+rz*forwardZ)/length;
      return t>=0&&t<=1&&Math.abs(-rx*forwardZ+rz*forwardX)<=width/2?t:-1;
    }};
}

class TramTraffic {
  constructor(){this.reset();}
  reset(){
    this.next=0;
    this.comboMode=false;
    this.freeRoam=false;
    this.lastFreeDistance=null;
    this.cars=[];
    this.warning=0;
    this.warningDistance=null;
    this.warningCar=null;
    this.warningPair=false;
    this.warningBehind=false;
    this.hits=0;
  }
  roofOnCar(car,x,z,distance=car.distance){
    for(const offset of tramPartOffsets){
      const {x:centerX,z:centerZ,heading}=tramPartPose(car,offset,distance);
      const dx=x-centerX, dz=z-centerZ, sin=Math.sin(heading), cos=Math.cos(heading);
      const along=dx*sin-dz*cos, across=dx*cos+dz*sin;
      const rear=offset===tramPartOffsets[0]?-3.2:-3.54;
      const front=offset===tramPartOffsets.at(-1)?3.2:3.54;
      if(along>=rear&&along<=front&&Math.abs(across)<=1.10){
        return {car,offset,along:clamp(along,-3.18,3.18),across,heading};
      }
    }
    return null;
  }
  roofContact(x,z,target){
    if(target&&this.cars.includes(target)) return this.roofOnCar(target,x,z);
    for(const car of this.cars){
      const roof=this.roofOnCar(car,x,z);
      if(roof) return roof;
    }
    return null;
  }
  roofPartner(roof){
    if(!this.cars.includes(roof.car)) return null;
    return this.cars.find(car=>car.lane!==roof.car.lane)??null;
  }
  canHopToRoof(rider,partner,flightTime,margin=0){
    const {distance}=tramProject(rider.x,rider.z);
    const direction=rider.tramRoof.car.direction;
    const contactAt=time=>{
      const landing=tramPose(distance+direction*tramSpeed*time,partner.lane*tramTrackCenter);
      return this.roofOnCar(partner,landing.x,landing.z,partner.distance+partner.direction*tramSpeed*time);
    };
    return Boolean(contactAt(flightTime)&&(!margin||
      (contactAt(flightTime-margin)&&contactAt(flightTime+margin))));
  }
  canBoardRoof(rider,margin=0){
    const rail=rider.rail;
    if(!rail?.tramWire) return false;
    const car=this.cars.find(car=>car.lane===Math.sign(rail.tramSide));
    if(!car) return false;
    const {distance,side}=tramProject(rider.x,rider.z);
    const t=tramRoofDropTime/tramTransferTime;
    const dropSide=lerp(side,car.lane*(tramTrackCenter-tramGauge),t*t*(3-2*t));
    const contactAt=time=>{
      const landing=tramPose(distance+rail.sign*rider.speed*time,dropSide);
      return this.roofOnCar(car,landing.x,landing.z,car.distance+car.direction*tramSpeed*time);
    };
    return Boolean(contactAt(tramRoofDropTime)&&(!margin||contactAt(tramRoofDropTime+margin)));
  }
  refillComboTraffic(distance,rideSign,lane){
    // Alternate approaching traffic with an overtaking tram on the other track.
    const approaching=distance+rideSign*86, following=distance-rideSign*24;
    const meeting=(approaching+following)/2;
    if(Math.min(approaching,following)<tramHalfLength||Math.max(approaching,following)>tramLength-tramHalfLength) return;
    this.cars.push({distance:approaching,lane,direction:-rideSign,meeting},
      {distance:following,lane:-lane,direction:rideSign,meeting});
  }
  step(rider,dt){
    this.warning=0;
    this.warningDistance=null;
    this.warningCar=null;
    this.warningPair=false;
    this.warningBehind=false;
    if(!this.freeRoam&&!this.comboMode&&!this.cars.length&&this.next===tramSections.length) return false;
    const {distance,side}=tramProject(rider.x,rider.z);
    const rideSign=rider.rail?.sign??rider.air?.tramTransfer?.sign??
      (Math.cos(rider.heading-tramPose(distance).heading)<0?-1:1);
    if(this.freeRoam){
      if(!this.cars.length&&(this.lastFreeDistance===null||Math.abs(distance-this.lastFreeDistance)>115)){
        const lane=Math.sign(side)||-1,approach=distance+rideSign*92;
        if(rider.rail?.tramWire) this.refillComboTraffic(distance,rideSign,lane);
        else if(approach>tramHalfLength&&approach<tramLength-tramHalfLength) this.cars.push({distance:approach,lane,direction:-rideSign});
        if(this.cars.length) this.lastFreeDistance=distance;
      }
    }else if(this.comboMode){
      if(!this.cars.length&&rider.rail?.tramWire) this.refillComboTraffic(distance,rideSign,Math.sign(rider.rail.tramSide));
    }else if(!this.cars.length&&distance>=tramSections[this.next]){
      const approach=Math.min(distance+92,tramLength-tramHalfLength), lane=Math.sign(side)||-1;
      const incoming={distance:approach,lane,direction:-1};
      this.cars.push(incoming);
      if(rider.rail?.tramWire){
        const outbound=distance-28, meeting=(approach+outbound)/2;
        incoming.meeting=meeting;
        this.cars.push({distance:outbound,lane:-lane,direction:1,meeting});
      }
      this.next++;
    }
    for(let i=this.cars.length-1;i>=0;i--){
      const car=this.cars[i];
      car.distance+=car.direction*tramSpeed*dt;
      const gap=car.distance-distance;
      // Keep the outbound tram alive before it has met the incoming tram.
      const pastMeeting=(car.distance-car.meeting)*car.direction>tramHalfLength;
      const separating=gap*(car.direction*tramSpeed-rideSign*rider.speed)>0;
      const cleared=car.meeting===undefined?gap*(this.freeRoam?rideSign:1)<-tramHalfLength-24:
        pastMeeting&&Math.abs(gap)>tramHalfLength+24&&separating;
      if(car.distance<0||car.distance>tramLength||cleared) this.cars.splice(i,1);
    }
    if(rider.y>=tramRoofHeight) return false;
    for(const car of this.cars){
      const gap=car.distance-distance, noseGap=Math.abs(gap)-tramHalfLength;
      const closing=rideSign*rider.speed-car.direction*tramSpeed;
      if(side*car.lane>.40&&gap*closing>0&&noseGap>0&&noseGap<(this.warningDistance??52)){
        this.warningPair=this.cars.some(other=>other!==car&&Math.abs(other.distance-car.distance)<2*tramHalfLength+8);
        this.warningBehind=gap*rideSign<0;
        this.warning=this.warningPair?car.lane:-car.lane;
        this.warningDistance=noseGap;
        this.warningCar=car;
      }
      if(Math.abs(gap)>tramHalfLength||Math.abs(side-car.lane*tramTrackCenter)>1.24) continue;
      this.hits++;
      const grindDistance=rider.tramGrindDistance;
      const recovery=tramPose(distance-7*(this.freeRoam?rideSign:1),-car.lane*3.8);
      if(this.freeRoam&&rideSign<0) recovery.heading+=Math.PI;
      rider.resetAt(recovery);
      rider.tramGrindDistance=grindDistance;
      rider.tell('Tram · back on the clear side');
      rider.emitCue('bail');
      return true;
    }
    if(this.warningCar&&!this.warningCar.bellSounded){
      this.warningCar.bellSounded=true;
      rider.emitCue('tram-bell');
    }
    return false;
  }
}

function makeTramCar(cab){
  const mesh=new Mesh(), red='ca3b4e', body='eee5dd', glass='43596b', dark='504553';
  mesh.box(0,.37,0,2.38,.46,6.56,dark);
  mesh.box(0,1.66,0,2.4,2.32,6.48,body);
  mesh.box(0,tramRoofHeight-.125,0,2.28,.25,6.40,'b5a9ae');
  for(const side of [-1,1]){
    mesh.box(side*1.21,.94,0,.048,.52,6.5,red);
    for(const z of [-2.25,0,2.25]) mesh.box(side*1.215,1.94,z,.05,.79,1.70,glass);
    mesh.box(side*1.226,1.46,0,.055,1.91,.73,'65576b');
    mesh.box(side*1.26,1.96,0,.025,.75,.49,'778da0');
    mesh.box(side*1.23,.59,-2.14,.065,.51,.79,'423d4d');
    mesh.box(side*1.23,.59,2.14,.065,.51,.79,'423d4d');
    for(let i=0;i<3;i++) for(let row=0;row<5;row++) for(let col=0;col<3;col++){
      if(signLetters['HTM'[i]][row][col]!=='1') continue;
      const z=side*(-1.97+(i*4+col)*.044), y=1.44-row*.044, x=side*1.203;
      mesh.quad([x,y,z],[x,y,z+.04],[x,y-.04,z+.04],[x,y-.04,z],red,0,true);
    }
  }
  if(!cab){
    mesh.tube([0,2.9,-.38],[0,3.55,.27],.034,.024,dark,5);
    mesh.tube([0,3.55,.27],[0,3.86,-.25],.026,.022,dark,5);
    mesh.tube([-.32,3.86,-.25],[.32,3.86,-.25],.025,.025,dark,5);
  }
  if(cab){
    mesh.box(0,1.48,-3.26,2.26,2.14,.20,red);
    mesh.box(0,2.06,-3.39,1.90,1.05,.10,glass);
    mesh.box(0,2.52,-3.45,.65,.25,.04,'302c3e');
    const rows=['111','101','111','001','110'];
    for(let row=0;row<5;row++) for(let col=0;col<3;col++){
      if(rows[row][col]==='1') mesh.box((col-1)*.056,2.62-row*.044,-3.48,.045,.036,.028,'ffd487');
    }
    for(const side of [-1,1]) mesh.box(side*.79,.94,-3.40,.33,.15,.06,'fff4ce');
  }
  return mesh;
}

let tramCarModels=null;
function appendTramTraffic(mesh,traffic,eye){
  for(const car of traffic?.cars??[]){
    const center=tramPose(car.distance,car.lane*tramTrackCenter);
    if(Math.hypot(center.x-eye[0],center.z-eye[2])>165) continue;
    tramCarModels??={cab:makeTramCar(true),middle:makeTramCar(false)};
    for(const [i,d] of tramPartOffsets.entries()){
      const point=tramPartPose(car,d);
      const heading=point.heading+(i===3?0:Math.PI), sin=Math.sin(heading), cos=Math.cos(heading);
      const model=i===0||i===3?tramCarModels.cab:tramCarModels.middle;
      mesh.addModel(model.data,(x,y,z)=>[point.x+x*cos-z*sin,y,point.z+x*sin+z*cos]);
    }
  }
}

function makeTramWorld(){
  const mesh=new Mesh(), shadows=new Mesh(), lightPools=new Mesh(), lamps=[];
  const {left,right,north,south}=tramBounds;
  mesh.flat((left+right)/2,(north+south)/2,right-left,south-north,-.045,'938d85');
  const offset=(point,side,y)=>[point.x+point.sideX*side,y,point.z+point.sideZ*side];
  const along=(point,distance)=>({...point,x:point.x+Math.sin(point.heading)*distance,
    z:point.z-Math.cos(point.heading)*distance});
  const corridor=[along(tramStart,-17),...tramTrack,along(tramEnd,18)];
  const strip=(a,b,left,right,y,color)=>mesh.quad(offset(a,left,y),offset(b,left,y),
    offset(b,right,y),offset(a,right,y),color,0,true);
  for(const [a,b] of [[along(tramStart,-25),corridor[0]],[corridor.at(-1),along(tramEnd,24)]]){
    strip(a,b,-6,6,-.029,'5f6073');strip(a,b,-9.6,-6,-.025,'b2a1a1');strip(a,b,6,9.6,-.025,'b2a1a1');
  }
  for(let i=1;i<corridor.length;i++){
    const a=corridor[i-1], b=corridor[i];
    strip(a,b,-6,6,-.029,'5f6073');
    strip(a,b,-9.6,-6,-.025,'b2a1a1');
    strip(a,b,6,9.6,-.025,'b2a1a1');
    strip(a,b,-2.85,2.85,-.02,'827b82');
    for(const side of [-1,1]) strip(a,b,side*4.85-.045,side*4.85+.045,.003,'ddd1b8');
  }
  const sides=[-tramTrackCenter-tramGauge,-tramTrackCenter+tramGauge,tramTrackCenter-tramGauge,tramTrackCenter+tramGauge];
  const rails=sides.map(side=>{
    const points=tramTrack.map(point=>offset(point,side,.16));
    for(let k=1;k<points.length;k++) mesh.tube(points[k-1],points[k],.038,.038,'f1a794',5);
    return {...makeRail(points,'Tram 9 · '+(side<0?'Left track':'Right track')),tramSide:side};
  });
  for(const lane of [-1,1]){
    const side=lane*tramTrackCenter;
    const points=tramTrack.map(point=>offset(point,side,tramWireHeight));
    for(let i=1;i<points.length;i++){
      mesh.tube(points[i-1],points[i],.048,.048,'96dfcd',5);
    }
    rails.push({...makeRail(points,'Tram 9 · Overhead wire'),tramSide:side,tramWire:true});
  }
  const launchRamps=[
    [33,-1,2.95],[79,1,1.95],[248,1,2.95],[305,-1,1.95],[569,1,1.95],
    [704,-1,2.95],[768,1,1.95],[837,-1,2.95],[892,1,1.95],[1002,-1,2.95]
  ].map(([distance,lane,height])=>makeTramLaunchRamp(mesh,distance,lane,height));
  const tramRampAt=(x,z)=>launchRamps.find(ramp=>ramp.progress(x,z)>=0);
  const sceneBox=(point,side,y,w,h,d,color)=>{
    const [x,,z]=offset(point,side,0);
    mesh.box(x,y,z,w,h,d,color,-point.heading);
  };
  for(let i=0;i<tramStops.length;i++){
    const stop=tramStops[i];
    const side=i%2===0?1:-1;
    sceneBox(stop,side*4.7,.11,2.38,.22,10.2,'beada9');
    sceneBox(stop,side*3.59,.23,.11,.025,9.9,'ffd389');
    sceneBox(stop,side*5.03,1.3,.09,2.2,3.8,'729197');
    sceneBox(stop,side*4.78,2.43,1.72,.24,4.35,'644f6b');
    sceneBox(along(stop,1.1),side*5.19,.44,.47,.12,2.18,'be7e71');
    sceneBox(along(stop,-3.6),side*4.9,1.48,.10,2.6,.12,'544e63');
    sceneBox(along(stop,-3.6),side*4.9,2.52,.62,.48,.12,'eab46c');
  }
  let nextPole=12, distance=0;
  for(let i=1;i<corridor.length;i++){
    const a=corridor[i-1],b=corridor[i],length=Math.hypot(b.x-a.x,b.z-a.z);
    const heading=tramHeading([a.x,a.z],[b.x,b.z]);
    while(nextPole<distance+length){
      const step=nextPole-distance, t=step/length;
      const point={x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),heading,sideX:Math.cos(heading),sideZ:Math.sin(heading)};
      const pole=offset(point,-5.7,.02);
      const beamHeight=5.8;
      mesh.tube(pole,[pole[0],beamHeight+.04,pole[2]],.075,.055,'574e61',5);
      mesh.tube([pole[0],beamHeight,pole[2]],offset(point,2.22,beamHeight),.036,.025,'69576a',5);
      for(const lane of [-1,1]){
        const side=lane*tramTrackCenter;
        const hanger=offset(point,side+lane*.68,tramWireHeight+.035);
        mesh.tube(offset(point,side+lane*.68,beamHeight),hanger,.024,.024,'69576a',5);
        mesh.tube(hanger,offset(point,side,tramWireHeight),.024,.024,'69576a',5);
      }
      const bank=nextPole<290?'b79088':nextPole<735?'ad8d7f':'9e8e9f';
      for(const side of [-1,1]){
        const height=4+(Math.round(nextPole/24+side*2)%4)*1.62;
        if(nextPole>80&&nextPole<735&&Math.round(nextPole/24+side)%3===0){
          const [x,,z]=offset(point,side*11,0);
          mesh.tube([x,0,z],[x,2.9,z],.13,.09,'8a6466',5);
          mesh.ellipsoid(x,3.02,z,1.55,1.27,1.52,'899d79',8,5);
        }else{
          sceneBox(point,side*15,height/2,8.5,height,15,bank);
          for(let row=1;row<height-1;row+=1.75){
            for(const z of [-3.8,0,3.8]) sceneBox(along(point,z),side*10.73,row,.09,.75,1.5,'718a9a');
          }
        }
      }
      nextPole+=24;
    }
    distance+=length;
  }

  // A zebra crossing and stepped office frontage mark the finish near Centraal.
  for(let i=0;i<8;i++){
    const point=along(tramEnd,5.6+i*.39);
    strip(point,along(point,.20),-6.1,6.1,.008,'ede2c9');
  }
  for(const [side,h,color] of [[17.4,14.4,'c3aeb1'],[-18.6,17,'8a879e']]){
    sceneBox(tramEnd,side,h/2,11,h,26,color);
    for(let y=2;y<h-1;y+=1.8){
      for(let d=-10;d<=10;d+=3.3){
        sceneBox(along(tramEnd,d),side-Math.sign(side)*5.54,y,.09,.95,2.39,'6e8e9e');
      }
    }
  }
  for(const side of sides) sceneBox(along(tramStart,-6.7),side,.012,.44,.024,.33,'ffcb84');
  addTransitGate(mesh,transitGates.tramNorth);
  addTransitGate(mesh,transitGates.tramSouth);
  const none=()=>false, empty=()=>[];
  return {tram:true,mesh,shadows,lightPools,lamps,murals:[],rails,ramps:[],launchRamps,tramRampAt,
    nearbySolids:empty,cameraSolids:empty,surface(x,z){
      if(x<left||x>right||z<north||z>south) return -8;
      const ramp=tramRampAt(x,z);
      return ramp?ramp.height*ramp.progress(x,z):0;
    },district:()=>1,
    bowlAt:none,bowlSpot:none,pumpTrack:none,pier:none,bridge:none,harbor:none};
}
