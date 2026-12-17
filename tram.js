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

class TramTraffic {
  constructor(){this.reset();}
  reset(){
    this.next=0;
    this.car=null;
    this.warning=0;
    this.warningDistance=null;
    this.hits=0;
  }
  step(rider,dt){
    this.warning=0;
    this.warningDistance=null;
    if(!this.car&&this.next===tramSections.length) return false;
    const {distance,side}=tramProject(rider.x,rider.z);
    if(!this.car&&distance>=tramSections[this.next]){
      this.car={distance:Math.min(distance+92,tramLength-tramHalfLength),lane:Math.sign(side)||-1};
      this.next++;
    }
    if(!this.car) return false;
    const car=this.car;
    car.distance-=8.2*dt;
    const gap=car.distance-distance;
    if(car.distance<0||gap < -tramHalfLength-24){this.car=null;return false;}
    const noseGap=gap-tramHalfLength;
    if(side*car.lane>.40&&noseGap>0&&noseGap<52){
      this.warning=-car.lane;
      this.warningDistance=noseGap;
      if(!car.bellSounded){
        car.bellSounded=true;
        rider.emitCue('tram-bell');
      }
    }
    if(Math.abs(gap)>tramHalfLength||Math.abs(side-car.lane*tramTrackCenter)>1.24||rider.y>3.1) return false;
    this.hits++;
    const grindDistance=rider.tramGrindDistance;
    rider.resetAt(tramPose(distance-7,-car.lane*3.8));
    rider.tramGrindDistance=grindDistance;
    rider.tell('Tram · back on the clear side');
    rider.emitCue('bail');
    return true;
  }
}

function makeTramCar(cab){
  const mesh=new Mesh(), red='ca3b4e', body='eee5dd', glass='43596b', dark='504553';
  mesh.box(0,.37,0,2.38,.46,6.56,dark);
  mesh.box(0,1.66,0,2.4,2.32,6.48,body);
  mesh.box(0,2.79,0,2.28,.25,6.40,'b5a9ae');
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
  const car=traffic?.car;
  if(!car) return;
  const center=tramPose(car.distance,car.lane*tramTrackCenter);
  if(Math.hypot(center.x-eye[0],center.z-eye[2])>165) return;
  tramCarModels??={cab:makeTramCar(true),middle:makeTramCar(false)};
  for(const [i,d] of [-10.1,-3.37,3.37,10.1].entries()){
    const point=tramPose(car.distance+d,car.lane*tramTrackCenter);
    const heading=point.heading+(i===3?0:Math.PI), sin=Math.sin(heading), cos=Math.cos(heading);
    const model=i===0||i===3?tramCarModels.cab:tramCarModels.middle;
    mesh.addModel(model.data,(x,y,z)=>[point.x+x*cos-z*sin,y,point.z+x*sin+z*cos]);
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
      mesh.tube(pole,[pole[0],4.22,pole[2]],.075,.055,'574e61',5);
      mesh.tube([pole[0],4.18,pole[2]],offset(point,1.6,4.18),.036,.025,'69576a',5);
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
  const none=()=>false, empty=()=>[];
  return {tram:true,mesh,shadows,lightPools,lamps,murals:[],rails,ramps:[],nearbySolids:empty,cameraSolids:empty,
    surface:(x,z)=>x>=left&&x<=right&&z>=north&&z<=south?0:-8,district:()=>1,
    bowlAt:none,bowlSpot:none,pumpTrack:none,pier:none,bridge:none,harbor:none};
}
