'use strict';

// The compressed northern dune belt closes a second connection between Scheveningen and Haagse Hout.
const northBounds=[{left:32,right:945,north:-650,south:-241},{left:945,right:1400,north:-650,south:-265}];
const northCoastLink={left:26,right:44,north:-253,south:-228};
const northAccess=[[22,-228],[30,-234],[44,-252]];
const northStart={x:70,z:-262,heading:Math.atan2(55,16)};
const northAnchors=[
  [70,-262],[125,-278],[175,-320],[230,-346],[290,-350],[340,-390],[400,-420],
  [465,-448],[520,-448],[585,-415],[650,-380],[720,-350],[795,-350],[850,-327],[920,-305],
  [1000,-300],[1100,-300],[1185,-285],[1185,-202],[1185,-65],[1205,-15],[1240,14],[1290,15],
  [1340,-10],[1380,-40],[1360,-70],[1350,-110],[1350,-160],[1325,-200],[1290,-240],
  [1270,-285],[1230,-335],[1170,-370],[1090,-390],[1000,-390],[920,-420],[850,-470],
  [790,-510],[720,-540],[640,-560],[565,-570],[500,-585],[430,-570],[370,-545],[300,-525],
  [245,-490],[200,-455],[160,-415],[120,-380],[85,-340],[55,-300],[44,-275],[44,-252],[70,-262]
];
const northEntryRoad=northAnchors.slice(0,northAnchors.findIndex(([x,z])=>x===1185&&z===-202)+1);
const northReturnRoad=northAnchors.slice(northAnchors.findIndex(([x,z])=>x===1380&&z===-40));
const northForestRoad=northReturnRoad.slice(0,7);
const northPath=[northAnchors[0]];
for(let i=1;i<northAnchors.length;i++){
  const [a,b]=northAnchors[i-1],[c,d]=northAnchors[i];
  const n=Math.ceil(Math.hypot(c-a,d-b)/30);
  for(let j=1;j<=n;j++) northPath.push([lerp(a,c,j/n),lerp(b,d,j/n)]);
}
const northNames={'125,-278':'Oostduinen','520,-448':'Meijendel','850,-327':'Clingendael',
  '1185,-202':'Benoordenhout','1380,-40':'Haagse Bos','430,-570':'Meijendel overlook','70,-262':'Zwarte Pad'};
const northGates=northPath.slice(1).map(([x,z],i)=>{
  const [a,b]=northPath[i],last=i===northPath.length-2;
  return {x,z,heading:Math.atan2(x-a,b-z),radius:last?3.5:Math.min(4.5,Math.hypot(x-a,z-b)*.37),minY:-.35,
    ...(northNames[[x,z]]?{name:northNames[[x,z]]}:{}),...(last?{finishLine:true}:{})};
});
const northSpots={
  northDuneStart:{name:'Zwarte Pad · Duinroute',spawn:northStart},
  oostduinen:{name:'Oostduinen',spawn:{x:125,z:-278,heading:Math.atan2(50,42)}},
  meijendel:{name:'Meijendel',spawn:{x:520,z:-448,heading:0}},
  clingendael:{name:'Clingendael',spawn:{x:882,z:-330,heading:0}},
  meijendelView:{name:'Meijendel · Uitkijkpunt',spawn:{x:430,z:-570,heading:0}}
};
const northPonds=[
  {left:320,right:375,north:-473,south:-415},
  {left:550,right:620,north:-520,south:-470},
  {left:805,right:842,north:-411,south:-371}
];
const northGardenBridge={left:800,right:847,north:-393,south:-387};
const northKicker={x:540,z:-461,w:5.2,d:8,h:1.04,dir:-1};
northKicker.height=z=>northKicker.h*clamp((northKicker.z-z)/northKicker.d+.5,0,1)**1.55;

const northInside=(b,x,z)=>x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;
function northLandAt(x,z){return northBounds.some(b=>northInside(b,x,z))||northInside(northCoastLink,x,z);}
function northWaterAt(x,z){return northPonds.some(b=>northInside(b,x,z))&&!northInside(northGardenBridge,x,z);}
function northPlace(x,z){
  if(!northLandAt(x,z)) return null;
  if(x<85&&z>-285) return 'Zwarte Pad · Duinroute';
  if(x<275) return 'Oostduinen';
  if(x>=390&&x<=465&&z<-550) return 'Meijendel · Uitkijkpunt';
  if(x<700||z<-455&&x<900) return 'Meijendel';
  if(x<1100) return 'Clingendael';
  return 'Haagse Hout · Duinroute';
}
function northPathNear(path,x,z,radius){
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i],dx=c-a,dz=d-b;
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    if(Math.hypot(x-a-dx*t,z-b-dz*t)<=radius) return true;
  }
  return false;
}
function northForestRoadAt(x,z,radius=8){
  return northPathNear(northForestRoad,x,z,radius)||northPathNear([[1185,-285],[1185,-202]],x,z,radius);
}
function northRoadAt(x,z,radius=8){
  return northPathNear(northEntryRoad,x,z,radius)||northPathNear(northReturnRoad,x,z,radius)||northPathNear(northAccess,x,z,radius)||wassRoadAt(x,z,radius);
}
function northTerrain(x,z){
  // The actual riding surface is a smooth series of dune crests, blending to the old map and the visitor plaza.
  const edge=clamp((x-44)/50,0,1)*clamp((-241-z)/38,0,1)*clamp((700-x)/105,0,1);
  const plaza=clamp((Math.hypot((x-520)*.7,z+453)-44)/24,0,1);
  let lake=1;
  for(let i=0;i<2;i++){
    const p=northPonds[i];
    const dx=Math.max(p.left-x,0,x-p.right),dz=Math.max(p.north-z,0,z-p.south);
    lake=Math.min(lake,clamp(Math.hypot(dx,dz)/18,0,1));
  }
  return edge*plaza*lake*(1.1+2.5*Math.sin(x*.021+z*.019)**2+3.4*Math.cos(x*.013-z*.030)**2);
}
function northSurface(x,z){
  if(northWaterAt(x,z)) return -8;
  const r=northKicker,ground=northTerrain(x,z);
  return Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2?Math.max(ground,r.height(z)):ground;
}

function addNorthDunes(mesh,solids,rails,lamps){
  const paint='ffb36b',sand='cdb788',stone='e1d6b7';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const ground=(x,z)=>northTerrain(x,z);
  const trim=(x,y,z,w,h,d,c)=>mesh.box(x,y,z,w,h,d,c);
  const box=(x,z,w,d,h,c,base=ground(x,z))=>{
    trim(x,base+h/2,z,w,h,d,c);solids.push({x,z,w,d,base,top:base+h});
  };
  const hip=(x,z,w,d,y,h,ridge,c)=>{
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],f=[x+w/2,y,z+d/2],g=[x-w/2,y,z+d/2];
    const p=[x-ridge/2,y+h,z],q=[x+ridge/2,y+h,z];
    mesh.quad(a,p,q,b,c);mesh.tri(b,q,f,'8a737b');mesh.quad(f,q,p,g,c);mesh.tri(g,p,a,'8a737b');
  };
  const tree=(x,z,i,scale=1,autumn=false)=>{
    const y=ground(x,z),h=(3.1+i%4*.55)*scale;
    mesh.tube([x,y,z],[x+.12,y+h,z],.18*scale,.08*scale,'806b51',6);
    const colors=autumn?['c18d65','b97365','ceae76']:['719676','8ea879','a6b27e','678d80'];
    mesh.ellipsoid(x,y+h+.4*scale,z,1.8*scale,2.1*scale,1.55*scale,colors[i%colors.length],8,5);
    mesh.ellipsoid(x+.6*scale,y+h+.68*scale,z-.2*scale,1.1*scale,1.45*scale,1.0*scale,colors[(i+1)%colors.length],7,4);
    solids.push({x,z,w:.36*scale,d:.36*scale,base:y,top:y+h});
  };
  const shrub=(x,z,i)=>{
    const y=ground(x,z);
    mesh.ellipsoid(x,y+.28,z,1.1,.62,.85,i%3?'9aaa76':'b7ae72',7,4);
  };
  const grass=(x,z,i)=>{
    const y=ground(x,z);
    for(let j=0;j<4;j++){
      const a=j*tau/4+i,dx=Math.cos(a)*.35,dz=Math.sin(a)*.35;
      mesh.tri([x-.07,y,z],[x+.07,y,z],[x+dx,y+.38+(i%4)*.06,z+dz],i%2?'9a9d67':'c3b37a',0,true);
    }
  };
  const lamp=(x,z)=>{
    const y=ground(x,z);mesh.tube([x,y,z],[x,y+3.6,z],.075,.05,'627270',6);
    trim(x,y+3.6,z,.43,.25,.36,'ffe0a4');trim(x,y+3.79,z,.53,.12,.43,'627270');lamps.push([x,y+3.45,z]);
  };
  const bench=(x,z)=>{
    const y=ground(x,z);box(x,z,2.4,.62,.45,'90745c',y);trim(x,y+.78,z-.22,2.4,.42,.18,'b59a74');
  };
  const rail=(name,a,b,c='d2c8a9')=>{
    const from=[a[0],ground(...a)+.62,a[1]],to=[b[0],ground(...b)+.62,b[1]];
    mesh.tube(from,to,.063,.063,c,7);
    for(const t of [.06,.35,.65,.94]){
      const [x,y,z]=from.map((v,i)=>lerp(v,to[i],t));
      mesh.tube([x,ground(x,z),z],[x,y,z],.047,.042,'6d7068',6);
    }
    rails.push(makeRail([from,to],name));
  };
  const label=(text,x,y,z,facing=1,cell=.15)=>{
    const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','001','101','111'],Q:['111','101','101','111','001']};
    const w=(text.length*4-1)*cell;
    trim(x,y,z,w+.6,cell*7.7,.18,'60736c');
    const at=(u,v)=>[x+u*facing,y+v,z+facing*.102];
    for(let i=0;i<text.length;i++){
      const glyph=glyphs[text[i]];if(!glyph) continue;
      for(let j=0;j<5;j++) for(let k=0;k<3;k++) if(glyph[j][k]==='1'){
        const u=-w/2+(4*i+k)*cell,v=2.5*cell-j*cell;
        mesh.quad(at(u,v),at(u,v-cell*.88),at(u+cell*.88,v-cell*.88),at(u+cell*.88,v),'f1ebd6',0,true);
      }
    }
    return w;
  };
  const sign=(text,x,z,facing=1)=>{
    const y=ground(x,z),w=label(text,x,y+2.4,z,facing);
    for(const side of [-.35,.35]) mesh.tube([x+w*side,y,z],[x+w*side,y+1.92,z],.065,.065,'606d65',5);
  };
  const window=(x,y,z,w,h,face=1)=>{
    trim(x,y,z,w+.18,h+.2,.12,stone);trim(x,y,z+face*.09,w,h,.10,'60828f');
    trim(x,y,z+face*.16,.07,h,.07,stone);trim(x,y,z+face*.16,w,.07,.07,stone);
  };
  const tile=(l,r,n,s)=>{
    rect(l,r,n,s,.021,'c5b8a2');
    for(let x=l;x<r;x+=3.8) rect(x,x+.05,n,s,.026,'a8a397');
    for(let z=n;z<s;z+=3.8) rect(l,r,z,z+.05,.026,'a8a397');
  };
  // Ground tessellation follows the same analytic surface used by the board. Pond boundaries are shared exactly.
  for(const bounds of northBounds){
    const xs=[bounds.left,bounds.right],zs=[bounds.north,bounds.south];
    const step=bounds.left<700?4:8;
    for(let x=bounds.left+step;x<bounds.right;x+=x<700?4:8) xs.push(x);
    for(let z=bounds.north+step;z<bounds.south;z+=step) zs.push(z);
    for(const p of northPonds){
      for(const x of [p.left,p.right]) if(x>bounds.left&&x<bounds.right) xs.push(x);
      for(const z of [p.north,p.south]) if(z>bounds.north&&z<bounds.south) zs.push(z);
    }
    const xGrid=[...new Set(xs)].sort((a,b)=>a-b),zGrid=[...new Set(zs)].sort((a,b)=>a-b);
    const point=(x,z)=>[x,ground(x,z)-.018,z];
    for(let i=1;i<xGrid.length;i++) for(let j=1;j<zGrid.length;j++){
      const l=xGrid[i-1],r=xGrid[i],n=zGrid[j-1],s=zGrid[j],x=(l+r)/2,z=(n+s)/2;
      if(northPonds.some(p=>northInside(p,x,z))) continue;
      const patch=Math.sin(x*.035+z*.019)+Math.sin(z*.06-x*.012);
      const color=x<180?patch>1.2?'b8ad7b':sand:x<700?patch>1.2?'a5ac78':'9eab80':'8da977';
      mesh.quad(point(l,n),point(l,s),point(r,s),point(r,n),color);
    }
  }
  rect(northCoastLink.left,northCoastLink.right,northCoastLink.north,northCoastLink.south,-.025,sand);
  // Extend the distant ocean and a narrow sand strip to the north of the old coastal mesh.
  rect(-437,-57,-690,-325,-1.62,'407b94',1);
  rect(-57,32,-650,-242,-1.46,'d9bb8f');
  for(const p of northPonds){
    rect(p.left,p.right,p.north,p.south,-1.12,'4d8993',1);
    for(const [a,b] of [[[p.left,p.north],[p.right,p.north]],[[p.left,p.south],[p.right,p.south]],
      [[p.left,p.north],[p.left,p.south]],[[p.right,p.north],[p.right,p.south]]]){
      mesh.quad([a[0],-1.6,a[1]],[b[0],-1.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],'929775',0,true);
    }
  }
  // Oostduinen: sandy crests, marram grass and a marked junction beside Zwarte Pad.
  sign('OOSTDUINEN',136,-292,1);sign('ZWARTE PAD',54,-261,1);
  for(let i=0;i<400;i++){
    const x=48+i*61%620,z=-255-i*113%385;
    if(!northLandAt(x,z)||northRoadAt(x,z,7.8)||northPonds.some(p=>northInside(p,x,z))||Math.hypot(x-520,z+453)<52) continue;
    grass(x,z,i);if(i%5===0) shrub(x,z,i);
  }
  for(let i=0;i<90;i++){
    const x=85+i*83%580,z=-285-i*67%350;
    if(northRoadAt(x,z,12)||northPonds.some(p=>northInside(p,x,z))||Math.hypot(x-520,z+453)<56) continue;
    if(x>220) tree(x,z,i,.68+(i%5)*.11);
    else shrub(x,z,i);
  }
  // Dense pockets of marram grass and low shrubs along the rolling riding lanes.
  for(const path of [northEntryRoad,northReturnRoad]) for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i],dx=c-a,dz=d-b,len=Math.hypot(dx,dz);
    for(let distance=3;distance<len-3;distance+=5) for(const side of [-1,1]){
      const offset=8.5+2*Math.sin(i+distance*.8),x=a+dx*distance/len-dz/len*side*offset,
        z=b+dz*distance/len+dx/len*side*offset;
      if(x>690||!northLandAt(x,z)||northRoadAt(x,z,7.2)||northPonds.some(p=>northInside(p,x,z))||
        Math.hypot(x-520,z+453)<52) continue;
      for(let j=0;j<3;j++) grass(x+j*.55,z+side*j*.45,i+j);
      if(Math.round(distance)%4===0) shrub(x,z,i);
    }
  }
  // Meijendel's original farm-style visitor centre, open courtyard and technical practice features.
  tile(477,562,-468,-438);
  box(520,-480,35,20,6.6,'b17e65',0);hip(520,-480,36,21,6.6,4.6,27,'8b6570');
  for(const x of [506,513,520,527,534]) window(x,3.8,-469.93,2.4,2.6);
  trim(520,1.55,-469.77,3.8,3.1,.24,'657d76');
  label('DE TAPUIT',520,5.75,-469.81,1,.20);
  for(const [i,x] of [482,557].entries()){
    box(x,-481,21,17,5.3,'c49c7a',0);hip(x,-481,22,18,5.3,4,13,'8f6e70');
    for(const dx of [-6,0,6]) window(x+dx,2.9,-472.42,1.9,1.9);
    label(i?'BOERDERIJ':'MEIJENDEL',x,4.65,-472.28,1,.15);
  }
  for(const x of [487,496,550]){bench(x,-442);lamp(x+3,-442);}
  rail('Meijendel_Courtyard_Rail',[495,-459],[530,-459],'e2c29c');
  const r=northKicker,left=r.x-r.w/2,right=r.x+r.w/2;
  for(let i=0;i<12;i++){
    const a=r.z-r.d/2+i*r.d/12,b=a+r.d/12;
    mesh.quad([left,r.height(a),a],[left,r.height(b),b],[right,r.height(b),b],[right,r.height(a),a],'bca785');
    mesh.quad([left,0,a],[left,0,b],[left,r.height(b),b],[left,r.height(a),a],'948976');
    mesh.quad([right,0,b],[right,0,a],[right,r.height(a),a],[right,r.height(b),b],'948976');
  }
  mesh.quad([left,0,r.z-r.d/2],[right,0,r.z-r.d/2],[right,r.h,r.z-r.d/2],[left,r.h,r.z-r.d/2],'948976');
  mesh.tube([left,r.h+.03,r.z-r.d/2],[right,r.h+.03,r.z-r.d/2],.053,.053,paint,6);
  sign('MEIJENDEL',535,-440,-1);
  // A viewpoint turnout on the hill, with rails following the actual terrain.
  sign('UITKIJKPUNT',423,-588,1);
  for(const [x,z] of [[419,-587],[435,-584],[443,-581]]) bench(x,z);
  rail('Meijendel_View_Rail',[409,-588],[438,-582],'e0cca1');
  for(let x=402;x<448;x+=3) for(let z=-588;z<-575;z+=3){
    const point=(a,b)=>[a,ground(a,b)+.025,b];
    mesh.quad(point(x,z),point(x,z+3),point(x+3,z+3),point(x+3,z),'c7b99b');
  }
  // Clingendael: a stately brick manor, formal garden, red garden bridge and pavilion.
  tile(852,923,-349,-322);
  box(885,-368,40,22,10.8,'b68d74',0);hip(885,-368,41,23,10.8,4.8,26,'776c79');
  trim(885,10.7,-356.9,40.5,.4,.32,stone);
  for(const y of [2.8,6.6,9.0]) for(const x of [869,877,885,893,901]) window(x,y,-356.91,2.2,2.6);
  trim(885,1.9,-356.7,3.5,3.8,.26,'656968');
  mesh.tri([878,10.8,-356.65],[892,10.8,-356.65],[885,14.4,-356.65],'d2bca0',0,true);
  for(const x of [858,912]){
    box(x,-368,14,17,7.3,'b49a7d',0);hip(x,-368,15,18,7.3,3.4,6,'7b6e79');
    for(const y of [2.6,5.5]) for(const dx of [-3.6,3.6]) window(x+dx,y,-359.43,1.65,2.1);
  }
  label('CLINGENDAEL',885,8,-356.6,1,.21);
  for(const x of [856,866,904,914]) {shrub(x,-346,x);bench(x,-340);}
  rail('Clingendael_Forecourt_Rail',[884,-344],[910,-344],'dfcab0');
  for(const [x,z] of [[854,-328],[918,-330],[858,-350],[915,-350]]) lamp(x,z);
  const b=northGardenBridge;
  rect(b.left,b.right,b.north,b.south,.023,'ad7566');
  for(let x=b.left;x<b.right;x+=1.2) rect(x,x+.045,b.north,b.south,.03,'866559');
  rail('Clingendael_Red_Bridge_North',[800,-392.7],[847,-392.7],'bd6e5d');
  rail('Clingendael_Red_Bridge_South',[800,-387.3],[847,-387.3],'bd6e5d');
  rect(788,805,-394,-386,.018,'baad8d');rect(842,851,-394,-386,.018,'baad8d');
  const pavilionX=824,pavilionZ=-424;
  rect(817,831,-430,-417,.022,'c3ac8d');
  for(const x of [819,829]) for(const z of [-428,-420]) box(x,z,.45,.45,3.9,'9b6054',0);
  trim(pavilionX,3.9,pavilionZ,12,.3,10,'9b6054');hip(pavilionX,pavilionZ,13,11,4.0,2.1,5,'586e67');
  hip(pavilionX,pavilionZ,8.5,7.5,5.56,1.4,2,'586e67');
  sign('JAPANSE TUIN',798,-375,1);
  for(const [i,[x,z]] of [[791,-402],[800,-420],[845,-421],[852,-405],[851,-372],[799,-365],[816,-362]].entries()) tree(x,z,i,1.0,true);
  // The inland woodland borders the open estate and the return to Haagse Bos.
  for(let i=0;i<170;i++){
    const x=704+i*97%685,z=-630+i*59%348;
    if(!northLandAt(x,z)||northRoadAt(x,z,11)||northPonds.some(p=>northInside(p,x,z))||
      x>775&&x<935&&z>-434&&z<-314) continue;
    tree(x,z,i,.85+(i%5)*.12);if(i%3===0) shrub(x+2,z+2,i);
  }
  // Road strips are subdivided over the same dune heights so slope, collision and rendering agree.
  const road=path=>{
    const points=path.map(([x,z],i)=>{
      const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],len=Math.hypot(c-a,d-b);
      return {x,z,sx:-(d-b)/len,sz:(c-a)/len};
    });
    const at=(a,b,t,side,y)=>{
      const x=lerp(a.x,b.x,t)+lerp(a.sx,b.sx,t)*side,z=lerp(a.z,b.z,t)+lerp(a.sz,b.sz,t)*side;
      return [x,ground(x,z)+y,z];
    };
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),steps=Math.ceil(len/2.5);
      for(let j=0;j<steps;j++){
        const u=j/steps,v=(j+1)/steps;
        const band=(l,r,y,c)=>mesh.quad(at(a,b,u,l,y),at(a,b,v,l,y),at(a,b,v,r,y),at(a,b,u,r,y),c);
        // Keep the entire cross-section on the curved terrain, including the centre of a crest.
        band(-7.3,-6.3,.069,'c5b18c');band(-6.3,-5.3,.069,'c5b18c');
        band(5.3,6.3,.069,'c5b18c');band(6.3,7.3,.069,'c5b18c');
        for(let lane=0;lane<10;lane++){
          const l=lerp(-5.3,5.3,lane/10),r=lerp(-5.3,5.3,(lane+1)/10);
          band(l,r,.086,'848683');
        }
        for(const side of [-1,1]) band(side*3.3-.11,side*3.3+.11,.119,paint);
      }
      const nx=dx/len,nz=dz/len;
      for(let d=3;d<len-2;d+=9){
        const x=a.x+nx*d,z=a.z+nz*d;
        const p=(u,v)=>{const xx=x+nx*u-nz*v,zz=z+nz*u+nx*v;return [xx,ground(xx,zz)+.124,zz];};
        mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
      }
    }
  };
  road(northAccess);road(northEntryRoad);road(northReturnRoad);
}
