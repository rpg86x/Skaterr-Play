'use strict';

// Coordinates in the connected, compressed game world.
const haagseLink=[[396.5,352],[383.5,352],[383.5,330],[383.5,310],[376,285],
  [350,255],[320,229],[286,196],[254,161],[222,126],[194,90],[178,68],[169,55]];
const haagseForestSpawn={x:194,z:90,heading:Math.atan2(-16,22)};
const haagseStart={x:74.5,z:251,heading:Math.PI/2};
const haagseWorldPoint=([x,z])=>[x+duindorpLinkOffset.x,z+duindorpLinkOffset.z];
const haagseParkPath=[[159,53],[144,53],[132,50],[128,39],[130,24],[120,24],[105,24],
  [94,24],[93,20],[86,20],[82,24],[73,24],[62,24],[50,24],[35,24],[25,24],[-8,22]];
const haagsePath=[
  [haagseStart.x,haagseStart.z],
  ...canalLoopPath.slice(0,canalLoopPath.findIndex(([x,z])=>x===222&&z===74)+1).map(haagseWorldPoint),
  ...statenRoute.slice(1).map(haagseWorldPoint),
  ...forumRoute.slice(1,18).map(haagseWorldPoint),
  ...haagseLink.slice(1),...haagseParkPath,
  [-11,44],[-11,65],[-2,78],[16,88],[31,88],[44,88],[51.5,98],[52.5,108],[52.5,122],
  [52.5,143],[52.5,156],...duindorpLinkPath.slice(1,-1),[haagseStart.x,haagseStart.z]
];
const haagseGates=haagsePath.slice(1).map(([x,z],i)=>{
  const [fromX,fromZ]=haagsePath[i],last=i===haagsePath.length-2;
  return {x,z,heading:Math.atan2(x-fromX,fromZ-z),radius:last?3.5:Math.min(4.5,Math.hypot(x-fromX,z-fromZ)*.38),
    minY:-.35,...(last?{name:'Havenkade',finishLine:true}:{})};
});

const haagsePathSections=haagseLink.map(([x,z],i)=>{
  const [a,b]=haagseLink[Math.max(0,i-1)], [c,d]=haagseLink[Math.min(haagseLink.length-1,i+1)];
  const dx=c-a,dz=d-b,length=Math.hypot(dx,dz);
  return {x,z,sx:-dz/length,sz:dx/length};
});
function haagseLinkAt(x,z){
  if(x<167||x>416||z<52||z>368) return false;
  for(let i=1;i<haagseLink.length;i++){
    const [a,b]=haagseLink[i-1],[c,d]=haagseLink[i],dx=c-a,dz=d-b;
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    if(Math.hypot(x-a-dx*t,z-b-dz*t)<=16) return true;
  }
  return false;
}
function haagseGreenAt(x,z){
  return x>171&&x<=455&&z>=30&&z<223||x>282.5&&x<=455&&z>=223&&z<321;
}
function haagseLandAt(x,z){return haagseLinkAt(x,z)||haagseGreenAt(x,z);}
function haagseLinkPlace(x,z){
  if(!haagseLandAt(x,z)||z>=324||x<=172) return null;
  return z<112?'Scheveningse Bosjes':z<255?'Scheveningseweg':'Adriaan Goekooplaan';
}

function addHaagseLink(mesh,solids,rails,lamps){
  const marker='f6a7c7';
  const point=(p,side,y)=>[p.x+p.sx*side,y,p.z+p.sz*side];
  const band=(a,b,left,right,y,c)=>mesh.quad(point(a,left,y),point(b,left,y),point(b,right,y),point(a,right,y),c);
  const tree=(x,z,i)=>{
    if(cityRoadAt(x,z,8.5)) return;
    const h=2.9+Math.sin(i*1.52)*.65;
    mesh.tube([x,0,z],[x+.12,h,z],.17,.085,'876e58',6);
    mesh.ellipsoid(x+.12,h+.32,z,1.55,1.6,1.5,i%2?'719680':'8fa77b',8,5);
    solids.push({x,z,w:.33,d:.33,base:0,top:h});
  };
  // The paths sit inside an explorable woodland rather than on a thin corridor.
  mesh.flat((171+455)/2,(30+223)/2,455-171,223-30,-.025,'8ba17d');
  mesh.flat((282.5+455)/2,(223+321)/2,455-282.5,321-223,-.025,'8ba17d');
  let woodlandIndex=0;
  for(let z=40;z<320;z+=19) for(let x=182;x<454;x+=21){
    const tx=x+3.1*Math.sin(z*.7+x),tz=z+2.7*Math.cos(x*.3+z);
    if(!haagseGreenAt(tx,tz)||haagseLinkAt(tx,tz)) continue;
    tree(tx,tz,woodlandIndex++);
  }
  for(let i=1;i<haagsePathSections.length;i++){
    const a=haagsePathSections[i-1],b=haagsePathSections[i];
    const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
    if(i>2) band(a,b,-16,16,.003,'859e7b');
    band(a,b,-6.5,6.5,.034,'878c97');
    for(const side of [-1,1]) band(a,b,side*5.7-.16,side*5.7+.16,.047,marker);
    const nx=dx/length,nz=dz/length;
    for(let distance=4;distance<length-2;distance+=8){
      const x=a.x+nx*distance,z=a.z+nz*distance;
      const paint=(depth,side)=>[x+nx*depth-nz*side,.052,z+nz*depth+nx*side];
      mesh.quad(paint(.95,0),paint(-.48,-.64),paint(-.18,0),paint(-.48,.64),marker,0,true);
    }
    if(i>2&&i<haagsePathSections.length-1) for(let d=5;d<length-3;d+=8){
      const x=a.x+nx*d,z=a.z+nz*d;
      for(const side of [-1,1]){
        const offset=side*(11.2+Math.sin(d+i)*1.3);
        tree(x-nz*offset,z+nx*offset,i*17+d+(side+1));
      }
      if(Math.round(d)%16===5){
        const x1=x-nz*8,z1=z+nx*8;
        mesh.tube([x1,0,z1],[x1,3.8,z1],.08,.055,'625e76',6);
        mesh.box(x1,3.78,z1,.5,.14,.29,'e1c4a0');
        lamps.push([x1,3.62,z1]);
      }
    }
  }
  // A low rail running beside the straight approach to the forest bend.
  const from=[353,.65,266],to=[366,.65,281];
  mesh.tube(from,to,.067,.067,'efc3ab',7);
  for(const t of [.1,.45,.9]){
    const x=lerp(from[0],to[0],t),z=lerp(from[2],to[2],t);
    mesh.tube([x,0,z],[x,.65,z],.048,.043,'616273',6);
  }
  rails.push(makeRail([from,to],'Scheveningseweg_Forest_Rail'));
  const sign=(label,x,z,rotation)=>{
    const cell=.117,w=(label.length*4-1)*cell;
    mesh.box(x,2.95,z,w+.5,1.05,.18,'516a6b',rotation);
    const sin=Math.sin(rotation),cos=Math.cos(rotation);
    const at=(u,v)=>[x+u*cos+.1*sin,2.95+v,z-u*sin+.1*cos];
    for(const side of [-.38,.38]){
      const top=at(w*side,-.4);
      mesh.tube([top[0],0,top[2]],top,.07,.07,'6b6574',5);
    }
    for(let i=0;i<label.length;i++){
      const glyph=label[i]==='C'?['111','100','100','100','111']:signLetters[label[i]];
      if(!glyph) continue;
      for(let row=0;row<5;row++) for(let col=0;col<3;col++) if(glyph[row][col]==='1'){
        const left=-w/2+(4*i+col)*cell,top=.32-row*cell;
        mesh.quad(at(left,top),at(left,top-.9*cell),at(left+.9*cell,top-.9*cell),at(left+.9*cell,top),'ffedcc',0,true);
      }
    }
  };
  sign('MADURODAM',390.7,337,0);
  sign('SCHEVENINGSEWEG',335,253,.85);
  sign('WORLD FORUM',184,88,Math.atan2(-1,-1));
}
