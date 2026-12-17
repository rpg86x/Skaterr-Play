'use strict';

const yantaiDrop=8.64;
const yantaiBounds={left:-160,right:166,north:-67,south:64};
const yantaiShore=x=>-71+.00062*x*x;
function yantaiDam(x,z){
  const eastSlope=Math.max(0,x-6)*.066*clamp((z-yantaiShore(x)-4)/9,0,1)*clamp((9-z)/24,0,1);
  return yantaiDrop*clamp((16-z-.00032*x*x-eastSlope)/61,0,1);
}
const yantaiBowl={x:42,z:34,rx:14,rz:8.8,deckX:16.5,deckZ:11.2,rim:.12,depth:2.08,
  base:-2.1,bowlColor:'495661',wallColor:'626573',deckColor:'7e7d7e'};
const yantaiPractice={x:139,z:37,rx:13,rz:8};
const yantaiPavilion={left:122,right:162,north:30.36,south:36,wingEnd:40,y:3.16};
const yantaiPavilionRamps=[
  {left:123,right:127,top:40,bottom:56},
  {left:157,right:161,top:40,bottom:55},
];

function yantaiPavilionHeight(x,z){
  const {left,right,north,south,wingEnd,y}=yantaiPavilion;
  const wing=x<=128||x>=155;
  if(x>=left&&x<=right&&z>=north&&z<=(wing?wingEnd:south)) return y;
  const ramp=yantaiPavilionRamps.find(r=>x>=r.left&&x<=r.right&&z>=r.top&&z<=r.bottom);
  if(ramp) return y*(ramp.bottom-z)/(ramp.bottom-ramp.top);
}

function yantaiSpline(points,closed){
  const at=i=>points[closed?(i+points.length)%points.length:clamp(i,0,points.length-1)];
  const samples=[];
  for(let i=0;i<points.length-(closed?0:1);i++){
    const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];
    const steps=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/.85));
    for(let j=0;j<steps;j++){
      const t=j/steps;
      samples.push(b.map((v,k)=>(2*v+(-a[k]+c[k])*t+
        (2*a[k]-5*v+4*c[k]-d[k])*t*t+(-a[k]+3*v-3*c[k]+d[k])*t*t*t)*.5));
    }
  }
  samples.push(at(closed?0:points.length-1).slice());
  return samples;
}

function makeYantaiRoute(name,points,{closed=false,width=3,roll=.64,waves=24,bank=1,meters,record=false}={}){
  let samples=yantaiSpline(points,closed);
  const arcLength=path=>path.reduce((sum,[x,z],i)=>i?sum+Math.hypot(x-path[i-1][0],z-path[i-1][1]):sum,0);
  if(meters){
    const factor=meters/arcLength(samples);
    samples=samples.map(([x,z])=>[34+(x-34)*factor,-22+(z+22)*factor]);
  }
  const segments=[], cells=new Map(), cellSize=9;
  const nodeDistance=[0];
  for(let i=0;i<samples.length-1;i++){
    const [x,z]=samples[i],[endX,endZ]=samples[i+1];
    const length=Math.hypot(endX-x,endZ-z), dx=(endX-x)/length,dz=(endZ-z)/length;
    const segment={x,z,dx,dz,length,start:nodeDistance[i]};
    segments.push(segment);
    nodeDistance.push(segment.start+length);
    const margin=width+3;
    for(let a=Math.floor((Math.min(x,endX)-margin)/cellSize);a<=Math.floor((Math.max(x,endX)+margin)/cellSize);a++){
      for(let b=Math.floor((Math.min(z,endZ)-margin)/cellSize);b<=Math.floor((Math.max(z,endZ)+margin)/cellSize);b++){
        const key=a+':'+b;
        if(!cells.has(key)) cells.set(key,[]);
        cells.get(key).push(segment);
      }
    }
  }
  const length=nodeDistance.at(-1);
  const turns=samples.map((_,i)=>{
    const previous=segments[i-1]??(closed?segments.at(-1):segments[0]);
    const next=segments[i]??(closed?segments[0]:segments.at(-1));
    return clamp((previous.dx*next.dz-previous.dz*next.dx)*17,-1,1);
  });
  function project(x,z){
    const nearby=cells.get(Math.floor(x/cellSize)+':'+Math.floor(z/cellSize));
    let best=null, nearest=Infinity;
    for(const segment of nearby??[]){
      const dx=x-segment.x,dz=z-segment.z;
      const t=clamp(dx*segment.dx+dz*segment.dz,0,segment.length);
      const distance2=(dx-t*segment.dx)**2+(dz-t*segment.dz)**2;
      if(distance2>=nearest) continue;
      nearest=distance2;
      best={along:segment.start+t,side:Math.sign(dx*segment.dz-dz*segment.dx)*Math.sqrt(distance2),distance2};
    }
    return best;
  }
  function segmentIndex(along){
    let low=0, high=segments.length-1;
    while(low<high){
      const mid=(low+high+1)>>1;
      if(nodeDistance[mid]>along) high=mid-1; else low=mid;
    }
    return low;
  }
  function point(distance,side=0){
    const along=closed?((distance%length)+length)%length:clamp(distance,0,length);
    const {x,z,dx,dz,start}=segments[segmentIndex(along)];
    return [x+dx*(along-start)+dz*side,z+dz*(along-start)-dx*side];
  }
  function height(x,z,distance,side){
    const phase=distance/length*tau*waves;
    const fade=closed?1:Math.min(1,distance/9,(length-distance)/9);
    const wave=(.5-.5*Math.cos(phase))**1.55*roll*fade;
    const outer=clamp(Math.abs(side)/width,0,1);
    const i=segmentIndex(distance), segment=segments[i];
    const turn=lerp(turns[i],turns[i+1],(distance-segment.start)/segment.length);
    const berm=bank*outer**2.5*(.44+.36*Math.abs(turn)+.32*Math.max(0,turn*Math.sign(side)));
    return record?clamp(yantaiDam(x,z)+wave+berm,0,yantaiDrop):yantaiDam(x,z)+.035+wave+berm;
  }
  const guide={
    progressAt:(x,z)=>project(x,z)?.along??0,
    offset:(x,z)=>project(x,z)?.side??0,
    point,lookahead:5.5,lane:width*.46,limit:width*.81,loopLength:closed?length:0,
  };
  return {name,samples,nodeDistance,length,width,closed,height,point,project,guide};
}

const yantaiCourses={
  snake:makeYantaiRoute('GRAVITY SNAKE',[
    [-4,-54],[54,-56],[84,-57],[96,-55],[100,-49],[97,-42],[88,-39],
    [35,-38],[-12,-36],[-23,-33],[-26,-27],[-21,-22],[-10,-21],
    [44,-23],[77,-23],[86,-19],[87,-13],[82,-8],[72,-6],[27,-5],[-11,-3],
    [-22,1],[-25,7],[-18,13],[-5,14],[22,13],[37,16],[40,22],[36,30],
  ],{meters:420,width:2.35,waves:42,roll:.61,bank:.68,record:true}),
  race:makeYantaiRoute('COMPETITION CIRCUIT',[
    [-118,24],[-132,24],[-143,17],[-146,6],[-144,-5],[-138,-13],[-129,-13],[-123,-7],
    [-119,-1],[-109,-1],[-103,-9],[-95,-13],[-84,-11],[-79,-8],[-82,-1],[-77,6],
    [-68,7],[-64,14],[-68,25],[-78,28],[-95,27],[-106,20],[-110,19],
  ],{closed:true,width:2.8,waves:24,roll:.81,bank:1.04}),
  beginner:makeYantaiRoute('BEGINNER LOOP',[
    [113,14],[128,8],[139,8],[145,15],[141,22],[128,22],[118,19],
  ],{closed:true,width:2.2,waves:10,roll:.39,bank:.54}),
  rollers:makeYantaiRoute('INTRO ROLLERS',[
    [82,18],[93,8],[105,9],[108,15],[100,22],[90,28],[83,26],
  ],{closed:true,width:2.05,waves:8,roll:.52,bank:.64}),
};

function yantaiCourseStart(route,distance=1,speed=0){
  const [x,z]=route.point(distance),[nextX,nextZ]=route.point(distance+2);
  return {x,z,heading:Math.atan2(nextX-x,z-nextZ),speed};
}

const yantaiSpots={
  entrance:{name:'Main Entrance',spawn:{x:147,z:43,heading:-.73}},
  snake:{name:'Gravity Snake · Upper Dam',spawn:yantaiCourseStart(yantaiCourses.snake)},
  race:{name:'Competition Circuit',spawn:yantaiCourseStart(yantaiCourses.race)},
  beginner:{name:'Beginner Loop',spawn:yantaiCourseStart(yantaiCourses.beginner)},
  rollers:{name:'Intro Rollers',spawn:yantaiCourseStart(yantaiCourses.rollers)},
  flat:{name:'Flat Practice Plaza',spawn:{x:142,z:39,heading:-Math.PI/2}},
  bowl:{name:'Practice Bowl',spawn:{x:42,z:43.1,heading:0}},
  pavilion:{name:'Pavilion Overlook',spawn:{x:125,z:33.4,heading:Math.PI/2}},
  dam:{name:'Lakeside Promenade',spawn:{x:-102,z:-58.8,heading:Math.PI/2}},
};

function makeYantaiWorld(){
  const mesh=new Mesh(), shadows=new Mesh(), lightPools=new Mesh(), lamps=[], solids=[];
  const routes=Object.values(yantaiCourses);
  const dry=(x,z)=>x>=yantaiBounds.left&&x<=yantaiBounds.right&&z>=Math.max(yantaiShore(x)+.7,yantaiBounds.north)&&z<=yantaiBounds.south;
  function routeAt(x,z){
    let nearest=Infinity, result=null;
    for(const route of routes){
      const contact=route.project(x,z);
      if(!contact||contact.distance2>route.width**2||contact.distance2>=nearest) continue;
      nearest=contact.distance2;
      result={route,...contact};
    }
    return result;
  }
  function surface(x,z){
    const pavilion=yantaiPavilionHeight(x,z);
    if(pavilion!==undefined) return pavilion;
    if(bowlDeck(yantaiBowl,x,z)) return transitionY(yantaiBowl,bowlRadius(yantaiBowl,x,z));
    const onTrack=routeAt(x,z);
    if(onTrack) return onTrack.route.height(x,z,onTrack.along,onTrack.side);
    return yantaiDam(x,z);
  }
  // The park sits on the landward side of the lake's raised path.
  for(let x=-250;x<250;x+=10){
    mesh.quad([x,7.92,-280],[x,7.92,yantaiShore(x)+.16],
      [x+10,7.92,yantaiShore(x+10)+.16],[x+10,7.92,-280],'5795a6',1);
  }
  mesh.flat(0,137,550,135,-1.02,'929479');
  for(let x=-184;x<186;x+=5){
    for(let z=-68;z<80;z+=4){
      const a=Math.max(z,yantaiShore(x)),b=Math.max(z,yantaiShore(x+5));
      const c=Math.max(z+4,yantaiShore(x+5)),d=Math.max(z+4,yantaiShore(x));
      if(a===d&&b===c) continue;
      if(bowlDeck(yantaiBowl,x+2.5,z+2)) continue;
      const ground=(px,pz)=>[px,yantaiDam(px,pz)-.055,pz];
      const shade=Math.round((x*13+z*17)%19);
      mesh.quad(ground(x,a),ground(x,d),ground(x+5,c),ground(x+5,b),shade< -5?'76945f':shade>8?'91a96a':'839f63');
    }
    const p=(xx,z)=>[xx,yantaiDam(xx,z)+.013,z];
    const z=Math.max(-61.6,yantaiShore(x)+2);
    const nextZ=Math.max(-61.6,yantaiShore(x+5)+2);
    mesh.quad(p(x,z),p(x,z+3.6),p(x+5,nextZ+3.6),p(x+5,nextZ),'bcb2a2');
    const rail=(xx,zz)=>[xx,yantaiDam(xx,zz)+1.08,zz];
    mesh.tube(p(x,z),rail(x,z),.045,.045,'d5dfd9',5);
    mesh.tube(rail(x,z),rail(x+5,nextZ),.043,.043,'f2e7d7',5);
  }
  mesh.flat(3,60,355,11,-.028,'626a76');
  for(let x=-160;x<=160;x+=12) mesh.flat(x,60,5,.13,-.018,'e9d8bd');
  const paving=(x,z,w,d,color)=>mesh.flat(x,z,w,d,yantaiDam(x,z)+.012,color);
  paving(129,41,57,14,'aca5a7');
  paving(-99,43,60,9,'b7a99a');
  paving(142,34,25,11,'828583');
  paving(28,48,230,3.8,'c0aa8c');
  for(let z=-57;z<33;z+=2){
    const lane=(x,zz)=>[x,yantaiDam(x,zz)+.019,zz];
    mesh.quad(lane(-28,z),lane(-28,z+2),lane(-24,z+2),lane(-24,z),'b9a79a');
    mesh.quad(lane(-26.1,z),lane(-26.1,z+2),lane(-25.8,z+2),lane(-25.8,z),'e0b48a');
  }

  for(const route of routes){
    const sample=(index,side,lift=0)=>{
      const [x,z]=route.samples[index], count=route.samples.length-1;
      const before=route.samples[index-1]??(route.closed?route.samples[count-1]:route.samples[0]);
      const after=route.samples[index+1]??(route.closed?route.samples[1]:route.samples[count]);
      const dx=after[0]-before[0],dz=after[1]-before[1],size=Math.hypot(dx,dz);
      const px=x+dz/size*side,pz=z-dx/size*side;
      return [px,route.height(px,pz,route.nodeDistance[index],side)+lift,pz];
    };
    const width=route.width;
    for(let i=0;i<route.samples.length-1;i++){
      const band=[-1.22,-1,-.9,-.60,-.28,0,.28,.60,.9,1,1.22].map(side=>side*width);
      const a=band.map(side=>sample(i,side)),b=band.map(side=>sample(i+1,side));
      for(let j=0;j<a.length-1;j++){
        if(j===0||j===a.length-2){
          const outer=j===0?j:j+1;
          for(const row of [a,b]) row[outer][1]=yantaiDam(row[outer][0],row[outer][2])-.03;
        }
        const color=j===0||j===9?'688a52':j===1||j===8?'ce766d':(i%37<4?'595b65':'4d535e');
        mesh.quad(a[j],b[j],b[j+1],a[j+1],color);
      }
      if(i%20<8&&route===yantaiCourses.snake){
        mesh.quad(sample(i,-.06,.023),sample(i+1,-.06,.023),sample(i+1,.06,.023),sample(i,.06,.023),'e4d7ae');
      }
    }
    for(const i of [1,...(route.closed?[]:[route.samples.length-3])]){
      for(let j=0;j<8;j++){
        const left=width*(-1+j/4),right=left+width/4;
        mesh.quad(sample(i,left,.031),sample(i+1,left,.031),sample(i+1,right,.031),sample(i,right,.031),
          j%2?'f4e4c6':'594758');
      }
    }
  }
  addTransitionBowl(mesh,yantaiBowl);

  function block(x,z,w,d,h,color,y=yantaiDam(x,z)){
    mesh.box(x,y+h/2,z,w,h,d,color);
    solids.push({x,z,w,d,base:y,top:y+h});
  }
  function lamp(x,z,y,height=6){
    mesh.tube([x,y,z],[x,y+height,z],.085,.065,'636d80',6);
    mesh.box(x,y+height,z,.86,.14,.37,'fff0bc');
    lamps.push([x,y+height-.08,z]);
  }
  function markedSign(label,x,y,z,width){
    mesh.box(x,y,z,width,1.28,.19,'333947');
    const gap=.135, start=x-(label.length*4-1)*gap*.5;
    for(let i=0;i<label.length;i++){
      const pixels=signLetters[label[i]];
      if(!pixels) continue;
      for(let row=0;row<5;row++) for(let col=0;col<3;col++){
        if(pixels[row][col]==='1') mesh.box(start+(i*4+col)*gap,y+.27-row*gap,z+.109,.101,.101,.024,'ffe4bb');
      }
    }
  }
  for(const x of [133,145,157]){
    block(x,28,10.6,4.6,2.85,'474e5d',0);
    mesh.box(x,3.04,28,11,.24,4.9,'b96462');
    mesh.box(x,4.16,28,10.6,2.05,4.3,'606e82');
    mesh.box(x,5.27,28,11.1,.22,4.82,'ab5359');
    mesh.box(x-3.3,1.48,30.34,2,1.92,.1,'879ead');
    mesh.box(x+2,1.52,30.34,3,1.14,.11,'9fb2bb');
    mesh.quad([x-5.3,3.14,30.26],[x-3.1,5.21,30.26],[x-5.3,5.21,30.26],[x-5.3,3.14,30.26],'c96064');
    mesh.quad([x+5.25,3.14,30.26],[x+5.25,5.21,30.26],[x+3.4,5.21,30.26],[x+5.25,3.14,30.26],'c96064');
    for(const offset of [-4,-2,0,2,4]) mesh.box(x+offset,4.16,30.22,.11,2.02,.16,'333c4e');
  }
  // The viewing balcony and the two skateable approaches share a continuous floor.
  const deck=yantaiPavilion;
  for(const [left,right,north,south] of [[deck.left,deck.right,deck.north,deck.south],
    [deck.left,128,deck.south,deck.wingEnd],[155,deck.right,deck.south,deck.wingEnd]]){
    mesh.box((left+right)*.5,deck.y-.11,(north+south)*.5,right-left,.22,south-north,'b29994');
  }
  for(const x of [122.7,130.3,142.1,153.8,161.3]){
    mesh.box(x,1.46,35.65,.24,2.92,.24,'626777');
  }
  function balconyFence(x1,z1,x2,z2,ground){
    const thickness=.08, height=.96, segments=Math.ceil(Math.hypot(x2-x1,z2-z1)/1.8);
    for(let i=0;i<segments;i++){
      const t=i/segments, next=(i+1)/segments;
      const x=lerp(x1,x2,t),z=lerp(z1,z2,t),endX=lerp(x1,x2,next),endZ=lerp(z1,z2,next);
      const y=ground(x,z), endY=ground(endX,endZ);
      mesh.tube([x,y,z],[x,y+height,z],.036,.036,'c1c6c6',5);
      mesh.tube([x,y+height,z],[endX,endY+height,endZ],.045,.045,'d6c6ad',6);
      mesh.tube([x,y+.39,z],[endX,endY+.39,endZ],.025,.025,'a1a5b1',5);
      solids.push({x:(x+endX)*.5,z:(z+endZ)*.5,w:Math.abs(endX-x)+thickness,d:Math.abs(endZ-z)+thickness,
        base:Math.min(y,endY),top:Math.max(y,endY)+height});
    }
  }
  const upper=()=>deck.y;
  for(const [x1,z1,x2,z2] of [[128,36,155,36],[122,30.47,122,40],[162,30.47,162,40],
    [128,36,128,40],[155,36,155,40],[122,40,123,40],[127,40,128,40],[155,40,157,40],[161,40,162,40]]){
    balconyFence(x1,z1,x2,z2,upper);
  }
  for(const ramp of yantaiPavilionRamps){
    const {left,right,top,bottom}=ramp;
    mesh.quad([left,deck.y,top],[left,0,bottom],[right,0,bottom],[right,deck.y,top],'939098');
    for(const x of [left,right]){
      mesh.tri([x,deck.y,top],[x,0,bottom],[x,0,top],'7a7b86');
      balconyFence(x,top,x,bottom,yantaiPavilionHeight);
    }
    const width=right-left;
    for(let z=top+1;z<bottom-1;z+=2.1){
      const a=left+width*.46,b=right-width*.46;
      mesh.quad([a,yantaiPavilionHeight(a,z)+.017,z],[a,yantaiPavilionHeight(a,z+.78)+.017,z+.78],
        [b,yantaiPavilionHeight(b,z+.78)+.017,z+.78],[b,yantaiPavilionHeight(b,z)+.017,z],'ead0a4');
    }
  }
  markedSign('PHOENIX LAKE',147,2.07,48,15.2);
  markedSign('GRAVITY SNAKE',-11,10.28,-58,11.8);
  markedSign('RACE',-109,2.41,40,9.5);
  block(-116,36,19,3.7,.3,'b8abad',0);
  block(-116,34.8,19,2.7,.62,'c2b9af',0);
  block(-116,33.8,19,1.46,.92,'b2adb0',0);
  mesh.box(-151,4.02,10,8.2,3.3,.52,'333746');
  mesh.box(-151,4.02,10.29,7.65,2.78,.09,'687a92');
  markedSign('YANTAI',-151,4.05,10.46,7.18);
  for(const x of [-154.6,-147.4]) mesh.tube([x,0,10],[x,5.4,10],.11,.095,'616577',6);
  for(const [x,z,h] of [[-144,-30,8],[-75,32,7],[7,44,6],[66,44,6],[121,-44,7],[148,44,8],[-108,-58,4],[-48,-59,4],[32,-62,4],[93,-61,4]]) lamp(x,z,yantaiDam(x,z),h);

  for(const x of [68,91,114]){
    mesh.flat(x,78,20,23,-.047,'548da4');
    mesh.flat(x,78,20,.14,-.035,'fae5c4');
    for(const side of [-1,1]){
      const z=78+side*10;
      mesh.flat(x,z-side*1.7,7.5,4.2,-.032,'ce9180');
      mesh.tube([x,-.06,z],[x,3.3,z],.085,.085,'5f677a',5);
      mesh.box(x,3.04,z-side*.18,1.66,.94,.13,'e9d3be');
      mesh.box(x,2.77,z-side*.52,.52,.06,.47,'b96562');
    }
  }
  for(let i=0;i<26;i++){
    const x=-171+i*13.4, z=107+Math.sin(i*4.2)*8;
    const h=14+i%5*4.7;
    mesh.box(x,h*.5-1,z,9.2,h,7.5,i%3===0?'aa8e9d':'a49aac');
    mesh.box(x,h-.83,z,9.5,.4,7.7,'857e94');
    for(let floor=3;floor<h-1;floor+=2.45){
      for(const side of [-2.8,0,2.8]) mesh.box(x+side,floor-1,z-3.78,1.28,.9,.09,
        (i+side+floor)%4<1?'edc3a2':'68718e');
    }
  }
  for(let i=0;i<34;i++){
    const x=-151+i*9.3,z=i%2?-50+Math.sin(i*3)*4:50+Math.cos(i)*2.5;
    if(routeAt(x,z)||Math.abs(x-147)<18&&z>32) continue;
    const y=yantaiDam(x,z);
    mesh.tube([x,y,z],[x+.11,y+2.85,z],.14,.09,'7e6a66',6);
    mesh.ellipsoid(x,y+3.67,z,1.07,1.56,1.14,i%3?'75915e':'a1aa63',8,5);
    mesh.ellipsoid(x+.38,y+3.25,z+.15,.91,1.14,.83,'8ca36b',8,5);
  }
  const none=()=>false;
  return {
    yantai:true,mesh,shadows,lightPools,lamps,murals:[],rails:[],ramps:[],surface,dry,pavilionHeight:yantaiPavilionHeight,
    district:()=>3,pier:none,bridge:none,harbor:none,
    nearbySolids:()=>solids,cameraSolids:()=>solids,
    pumpTrack:(x,z)=>Boolean(routeAt(x,z)),
    bowlAt:(x,z)=>bowlRadius(yantaiBowl,x,z)<1?yantaiBowl:undefined,
    bowlSpot:(x,z)=>bowlDeck(yantaiBowl,x,z),
    place(x,z){
      if(bowlDeck(yantaiBowl,x,z)) return 'PRACTICE BOWL';
      if((yantaiPavilionHeight(x,z)??0)>.15) return 'PAVILION TERRACE';
      if(x>=145&&z>42) return 'MAIN ENTRANCE';
      if(Math.abs(x-yantaiPractice.x)<yantaiPractice.rx&&Math.abs(z-yantaiPractice.z)<yantaiPractice.rz) return 'PRACTICE PLAZA';
      return routeAt(x,z)?.route.name??(z< -48?'LAKESIDE DAM':'PHOENIX LAKE PARK');
    },
  };
}
