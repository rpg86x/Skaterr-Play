'use strict';

// Riding through a marked end of the compact tram corridor changes scene while keeping the rider.
const tramApproach=(anchor,distance,reverse=false)=>({
  x:anchor.x+Math.sin(anchor.heading)*distance,z:anchor.z-Math.cos(anchor.heading)*distance,
  heading:anchor.heading+(reverse?Math.PI:0)
});
const coastTransitSpawn={x:20,z:-222,heading:0};
const stationSpawn={x:989,z:200,heading:Math.PI/2};
const stationBounds={left:940,right:1048,north:55,south:251};
const stationRoute=[[918,77],[936,77],[950,90],[952,120],[952,150],[952,170],[967,190],[990,200],[1015,200],[1030,200]];
const coastTransitRoute=[[14,-220],[19,-229],[20,-239],[20,-249]];
const transitGates={
  coastNorth:{x:20,z:-240,heading:0,width:5.7,depth:9,label:'TRAM 9',tram:false,destination:'tram',spawn:tramApproach(tramStart,-9),message:'Tram 9 · Direction Den Haag Centraal'},
  tramNorth:{...tramApproach(tramStart,-19,true),width:6.5,depth:7,label:'ZWARTE PAD',tram:true,destination:'coast',spawn:{x:20,z:-233,heading:Math.PI},message:'Zwarte Pad · Scheveningen'},
  tramSouth:{...tramApproach(tramEnd,14),width:6.5,depth:7,label:'CENTRUM',tram:true,destination:'coast',spawn:{x:1015,z:200,heading:-Math.PI/2},message:'Den Haag Centraal · Welcome to the city'},
  station:{x:1023,z:200,heading:Math.PI/2,width:6.5,depth:7,label:'TRAM 9',tram:false,destination:'tram',spawn:tramApproach(tramEnd,7,true),message:'Tram 9 · Direction Scheveningen'}
};

function transitLandAt(x,z){
  return x>=9&&x<=32&&z>=-251&&z<=-228||stationLandAt(x,z);
}
function stationLandAt(x,z){
  const b=stationBounds;
  return x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;
}
function nearestTramStop(x,z){
  return tramStops.reduce((a,b)=>Math.hypot(x-a.x,z-a.z)<=Math.hypot(x-b.x,z-b.z)?a:b);
}
function transitExit(rider,previous){
  if(!(rider.grounded||rider.rail)||rider.speed<.5) return null;
  for(const gate of Object.values(transitGates)){
    if(Boolean(rider.world.tram)!==gate.tram) continue;
    const dx=Math.sin(gate.heading),dz=-Math.cos(gate.heading);
    const depth=(rider.x-gate.x)*dx+(rider.z-gate.z)*dz;
    const across=(rider.x-gate.x)*(-dz)+(rider.z-gate.z)*dx;
    const movement=(rider.x-previous.x)*dx+(rider.z-previous.z)*dz;
    if(depth>=0&&depth<=gate.depth&&Math.abs(across)<=gate.width&&movement>0) return gate;
  }
  return null;
}

function addTransitGate(mesh,gate,solids=null){
  const dx=Math.sin(gate.heading),dz=-Math.cos(gate.heading),sx=-dz,sz=dx;
  const p=(u,v,d=0)=>[gate.x+u*sx+d*dx,v,gate.z+u*sz+d*dz];
  const span=gate.width+.45;
  for(const side of [-1,1]){
    const [x,y,z]=p(side*span,0);mesh.box(x,2.4,z,.33,4.8,.33,'68768a');
    if(solids) solids.push({x,z,w:.33,d:.33,base:y,top:4.8});
    const [a,b,c]=p(side*span,4.9);mesh.ellipsoid(a,b,c,.24,.25,.24,'f1cc86',8,5);
  }
  mesh.box(gate.x,4.8,gate.z,span*2+.4,.95,.30,'526779',-gate.heading);
  const letters={...signLetters,C:['111','100','100','100','111'],J:['001','001','001','101','111'],9:['111','101','111','001','111']};
  const cell=.135,w=(gate.label.length*4-1)*cell;
  for(let i=0;i<gate.label.length;i++){
    const glyph=letters[gate.label[i]];
    if(!glyph) continue;
    for(let j=0;j<5;j++) for(let k=0;k<3;k++) if(glyph[j][k]==='1'){
      const u=-w/2+(4*i+k)*cell,v=5.13-j*cell;
      mesh.quad(p(u,v,-.182),p(u,v-cell*.87,-.182),p(u+cell*.87,v-cell*.87,-.182),p(u+cell*.87,v,-.182),'fff1cc',0,true);
    }
  }
  for(let i=0;i<12;i++){
    const u=-gate.width+i*gate.width/6,v=u+gate.width/6;
    mesh.quad(p(u,.075,-.34),p(u,.075,.34),p(v,.075,.34),p(v,.075,-.34),i%2?'f0c77e':'53788a',0,true);
  }
}

function addStation(mesh,solids,rails,lamps){
  const rect=(l,r,n,s,y,c)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c);
  const box=(x,z,w,d,h,c,base=0)=>{
    mesh.box(x,base+h/2,z,w,h,d,c);solids.push({x,z,w,d,base,top:base+h});
  };
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const lamp=(x,z)=>{
    mesh.tube([x,0,z],[x,4.1,z],.085,.06,'626479',6);
    mesh.box(x,4.15,z,.55,.16,.36,'ffdd9e');lamps.push([x,4.01,z]);
  };
  const road=(path,width=5.6)=>{
    const points=path.map(([x,z],i)=>{
      const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],length=Math.hypot(c-a,d-b);
      return {x,z,sx:-(d-b)/length,sz:(c-a)/length};
    });
    const at=(p,side,y)=>[p.x+p.sx*side,y,p.z+p.sz*side];
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
      const band=(l,r,y,c)=>mesh.quad(at(a,l,y),at(b,l,y),at(b,r,y),at(a,r,y),c);
      band(-width-1.6,width+1.6,.035,'b6aa9f');band(-width,width,.052,'767f8b');
      for(const side of [-1,1]) band(side*3.8-.13,side*3.8+.13,.066,'f0c77e');
      for(let d=3;d<length-1;d+=8){
        const x=a.x+dx*d/length,z=a.z+dz*d/length,nx=dx/length,nz=dz/length;
        const p=(u,v)=>[x+nx*u-nz*v,.071,z+nz*u+nx*v];
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),'f0c77e',0,true);
      }
    }
  };
  // Zwarte Pad approach extends the existing coastal promenade to the marked tram entrance.
  rect(9,32,-251,-228,-.025,'d3b59b');road(coastTransitRoute);
  addTransitGate(mesh,transitGates.coastNorth,solids);
  for(const x of [11.3,28.5]) lamp(x,-242);

  const b=stationBounds;
  rect(b.left,b.right,b.north,b.south,-.02,'aaa895');
  rect(970,1040,182,239,.019,'c3b9b2');
  for(let x=970;x<1040;x+=3.4) rect(x,x+.05,182,239,.026,'a8a2aa');
  for(let z=182;z<239;z+=3.4) rect(970,1040,z,z+.05,.026,'a8a2aa');
  road(stationRoute);
  // A glass and steel station hall with a broad open entrance, clock, and sheltered platform plaza.
  box(1007,229,57,23,11.8,'a3aab5');trim(1007,12.05,229,58.4,.51,24.4,'65778d');
  const facade=217.47;
  for(let i=0;i<11;i++){
    const x=981+i*5.2;
    trim(x,6.35,facade,4.86,9.1,.14,i%3?'6f9aad':'8eb0bf');
    for(const y of [2.4,5.1,7.9,10.4]) trim(x,y,facade-.11,4.87,.14,.08,'d0d5d3');
    trim(x,6.35,facade-.11,.14,9.06,.08,'c3cdd0');
  }
  for(const x of [980,990.5,1001,1011.5,1022,1032.5]) trim(x,6.2,facade-.18,.43,11.4,.26,'cbd1d1');
  for(const x of [994,1000,1006,1012,1018]) trim(x,1.3,facade-.21,5.2,2.65,.18,'57798c');
  trim(1007,3.8,214.8,31,.38,6,'8399a6');trim(1007,4.06,214.8,31.7,.14,6.6,'bfc6c5');
  for(const x of [992.2,1021.8]) box(x,212, .25,.25,3.6,'a4b0ba');
  // Lettered facade panel uses the same in-world signage as the route gates.
  const words='DEN HAAG CENTRAAL',size=.27,w=(words.length*4-1)*size;
  trim(1007,7.3,facade-.31,w+.8,1.95,.22,'506b85');
  for(let i=0;i<words.length;i++){
    const glyph=words[i]==='C'?['111','100','100','100','111']:signLetters[words[i]];
    if(!glyph) continue;
    for(let j=0;j<5;j++) for(let k=0;k<3;k++) if(glyph[j][k]==='1'){
      const x=1007+w/2-(i*4+k)*size,y=7.95-j*size,z=facade-.45;
      mesh.quad([x,y,z],[x,y-size*.88,z],[x-size*.88,y-size*.88,z],[x-size*.88,y,z],'f4efcb',0,true);
    }
  }
  mesh.ellipsoid(1007,10.2,facade-.34,1.04,1.04,.15,'f6e5bb',14,5);
  trim(1007,10.56,facade-.51,.10,.72,.07,'575b75');trim(1007.35,10.2,facade-.51,.66,.10,.07,'575b75');
  for(const [x,z,w,h] of [[968,226,13,16.9],[1040,226,11,20.5],[974,246,14,13.4]]){
    box(x,z,w,15,h,'afa8b7');trim(x,h+.16,z,w+.45,.31,15.4,'6a7289');
    for(let y=2;y<h-1;y+=2.2) for(let d=-w/2+1.7;d<w/2-1;d+=3.3) trim(x+d,y,z-7.58,2.6,1.42,.15,'6d8ca0');
  }
  for(const x of [976,1008]){
    trim(x,3.4,185,12,.27,4.5,'738799');
    for(const side of [-1,1]) box(x+side*5.6,185,.24,.24,3.27,'757b93');
    box(x,187.1,8,.52,.45,'ba9389');
  }
  // Grindable station rails run parallel to the street, leaving the central travel lane clear.
  for(const [name,z] of [['Centraal_Street_Rail',194],['Centraal_Platform_Rail',206]]){
    const a=[985,.60,z],c=[1013,.60,z];mesh.tube(a,c,.065,.065,'d4c6a9',7);
    for(const x of [986,994,1003,1012]) mesh.tube([x,0,z],[x,.60,z],.046,.044,'666278',6);
    rails.push(makeRail([a,c],name));
  }
  box(1003,209,13,1.45,.37,'9f9cae');
  for(const [x,z] of [[944,82],[960,110],[942,140],[960,171],[980,192],[1014,188],[1034,191],[985,211],[1034,212]]) lamp(x,z);
  for(const [i,[x,z]] of [[968,69],[986,69],[1003,69],[1021,69],[1034,80],[974,103],[997,111],[1019,115],
    [968,134],[993,139],[1026,148],[972,161],[1000,165],[1034,169]].entries()){
    const h=3.0+(i%3)*.36;
    mesh.tube([x,0,z],[x,h,z],.15,.08,'786956',6);mesh.ellipsoid(x,h+.45,z,1.55,1.65,1.5,i%2?'8ca583':'709782',8,5);
    solids.push({x,z,w:.31,d:.31,base:0,top:h});
  }
  addTransitGate(mesh,transitGates.station,solids);
}
