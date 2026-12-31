'use strict';

// Compressed city streets extend east from World Forum; the north park road returns to Madurodam.
const cityBounds=[{left:455,right:655,north:30,south:321},{left:598.5,right:655,north:321,south:388}];
const cityStart={x:557.5,z:352,heading:Math.atan2(15,-5)};
const cityStreets=[[557.5,352],[572.5,357],[578.5,367],[594,367],[614,367],[628,350],[628,321],
  [628,295],[628,285],[610,276],[580,276],[554,276],[530,260],[530,234],[530,208],
  [553,193],[580,193],[600,193],[608,175],[608,145],[608,115],[588,95],[562,95],[534,95],
  [506,95],[478,95],[461,82],[451,60],[420,48],[389,45],[358,45],[327,45],[296,45],
  [265,45],[234,45],[204,45],[183,44],[166,42],[157,48],[160,55],[169,55]];
const cityPath=[...cityStreets,...haagseLink.slice(0,-1).reverse(),[414.5,352],[444.5,352],
  [474.5,352],[502.5,352],[531.5,352],[cityStart.x,cityStart.z]];
const cityGateNames={'580,276':'Vredespaleis','580,193':'Plein 1813','608,145':'Archipelbuurt','169,55':'Madurodam','557.5,352':'World Forum'};
const cityGates=cityPath.slice(1).map(([x,z],i)=>{
  const [a,b]=cityPath[i],last=i===cityPath.length-2;
  return {x,z,heading:Math.atan2(x-a,b-z),radius:last?3.5:Math.min(4.5,Math.hypot(x-a,z-b)*.37),minY:-.35,
    ...(cityGateNames[[x,z]]?{name:cityGateNames[[x,z]]}:{}),...(last?{finishLine:true}:{})};
});
const citySpots={
  palace:{name:'Vredespaleis',spawn:{x:587,z:292,heading:0}},
  plein1813:{name:'Plein 1813',spawn:{x:556,z:193,heading:Math.PI/2}},
  archipel:{name:'Archipelbuurt',spawn:{x:608,z:153,heading:0}}
};
const cityKicker={x:568,z:291,w:4.8,d:6.4,h:.9,dir:-1};
cityKicker.height=z=>cityKicker.h*clamp((cityKicker.z-z)/cityKicker.d+.5,0,1)**1.55;

function cityLandAt(x,z){
  return cityBounds.some(b=>x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south);
}
function cityRoadAt(x,z,radius=8){
  for(let i=1;i<cityStreets.length;i++){
    const [a,b]=cityStreets[i-1],[c,d]=cityStreets[i],dx=c-a,dz=d-b;
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    if(Math.hypot(x-a-dx*t,z-b-dz*t)<=radius) return true;
  }
  return false;
}
function cityPlace(x,z){
  if(!(cityLandAt(x,z)||(x>175&&z<72&&cityRoadAt(x,z,10)))) return null;
  if(z>=222&&z<313) return 'Vredespaleis';
  if(z>=176&&z<222) return 'Plein 1813';
  if(z<176&&x>=455) return 'Archipelbuurt';
  return z>=313?'Zorgvliet':'Kerkhoflaan';
}
function citySurface(x,z){
  const r=cityKicker;
  return Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2?r.height(z):0;
}

function addCity(mesh,solids,rails,lamps){
  const stone='dbc2aa',brick='ab665b',roof='69607e',routePaint='f4cb82';
  const rect=(l,r,n,s,y,c)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c);
  const box=(x,z,w,d,h,c,base=0)=>{
    mesh.box(x,base+h/2,z,w,h,d,c);
    solids.push({x,z,w,d,base,top:base+h});
  };
  const trim=(x,y,z,w,h,d,c=stone)=>mesh.box(x,y,z,w,h,d,c);
  const hip=(x,z,w,d,y,h,ridge,c=roof)=>{
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c1=[x+w/2,y,z+d/2],d1=[x-w/2,y,z+d/2];
    const p=[x-ridge/2,y+h,z],q=[x+ridge/2,y+h,z];
    mesh.quad(a,p,q,b,c);mesh.tri(b,q,c1,'766b86');
    mesh.quad(c1,q,p,d1,c);mesh.tri(d1,p,a,'766b86');
  };
  const window=(x,y,z,w,h,face=1)=>{
    const at=(dx,dy,depth)=>[x+dx,y+dy,z+face*depth];
    trim(x,y,z,w+.21,h+.20,.13,stone);
    trim(x,y,z+face*.09,w,h,.10,'546c83');
    for(let i=0;i<8;i++){
      const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
      mesh.tri(at(0,h/2,.095),at(Math.cos(a)*w*.50,h/2+Math.sin(a)*w*.5,.095),
        at(Math.cos(b)*w*.50,h/2+Math.sin(b)*w*.5,.095),'546c83',0,true);
    }
    trim(x,y,z+face*.16,.07,h,.07,stone);
    trim(x,y-.05,z+face*.16,w,.07,.07,stone);
    trim(x,y-h/2,z+face*.16,w+.30,.12,.19,stone);
  };
  const lamp=(x,z)=>{
    mesh.tube([x,0,z],[x,3.8,z],.085,.06,'5d596e',6);
    mesh.box(x,3.8,z,.43,.22,.35,'efd8a7');
    mesh.box(x,3.96,z,.54,.11,.44,'5d596e');lamps.push([x,3.71,z]);
  };
  const tree=(x,z,i)=>{
    mesh.tube([x,0,z],[x,3.25,z],.17,.085,'805f50',6);
    mesh.ellipsoid(x,3.6,z,1.8,1.75,1.8,i%2?'719783':'91a67f',9,5);
    solids.push({x,z,w:.33,d:.33,base:0,top:3.25});
  };
  const rail=(name,a,b)=>{
    mesh.tube(a,b,.063,.063,'e7c39a',7);
    for(const t of [.06,.35,.65,.94]){
      const [x,y,z]=a.map((v,i)=>lerp(v,b[i],t));
      mesh.tube([x,0,z],[x,y,z],.047,.042,'655b72',6);
    }
    rails.push(makeRail([a,b],name));
  };
  const sign=(text,x,z,facing=1)=>{
    const glyphs={...signLetters,C:['111','100','100','100','111'],1:['010','110','010','010','111'],8:['111','101','111','101','111'],3:['111','001','111','001','111']};
    const t=.14,w=(text.length*4-1)*t;
    trim(x,2.4,z,w+.55,1.18,.19,'576a76');
    for(const side of [-.35,.35]) mesh.tube([x+w*side,0,z],[x+w*side,1.92,z],.066,.066,'696272',5);
    const at=(u,v)=>[x+u*facing,2.4+v,z+facing*.102];
    for(let i=0;i<text.length;i++){
      const glyph=glyphs[text[i]];
      if(!glyph) continue;
      for(let j=0;j<5;j++) for(let k=0;k<3;k++) if(glyph[j][k]==='1'){
        const u=-w/2+(4*i+k)*t,v=.35-j*t;
        mesh.quad(at(u,v),at(u,v-t*.88),at(u+t*.88,v-t*.88),at(u+t*.88,v),'fff1cc',0,true);
      }
    }
  };
  for(const b of cityBounds) rect(b.left,b.right,b.north,b.south,-.02,'aaa792');
  // Side streets and brick pedestrian strips open the neighbourhood for free riding.
  for(const [l,r,n,s] of [[455,608,132,140],[532,541,95,193],[614,655,132,140],[628,655,201,209]]){
    rect(l,r,n,s,.009,'c2ac9e');
    if(r-l>s-n) rect(l,r,n+1.6,s-1.6,.015,'8e8c92');
    else rect(l+1.6,r-1.6,n,s,.015,'8e8c92');
  }
  rect(541,620,259,305,.022,'c7b6ac');
  rect(550,604,177,212,.022,'b6b3b0');
  // Two market squares with tiled paths, bounded by the streets rather than blocking the lap.
  for(const [l,r,n,s] of [[541,620,259,305],[550,604,177,212]]){
    for(let x=l;x<r;x+=3.4) rect(x,x+.05,n,s,.026,'a59aa2');
    for(let z=n;z<s;z+=3.4) rect(l,r,z,z+.05,.027,'a59aa2');
  }
  const parts=cityStreets.map(([x,z],i)=>{
    const [a,b]=cityStreets[Math.max(0,i-1)],[c,d]=cityStreets[Math.min(cityStreets.length-1,i+1)];
    const length=Math.hypot(c-a,d-b);return {x,z,sx:-(d-b)/length,sz:(c-a)/length};
  });
  const point=(p,side,y)=>[p.x+p.sx*side,y,p.z+p.sz*side];
  for(let i=1;i<parts.length;i++){
    const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    const band=(l,r,y,c)=>mesh.quad(point(a,l,y),point(b,l,y),point(b,r,y),point(a,r,y),c);
    band(-7.2,7.2,.033,'b3a5a1');band(-5.4,5.4,.046,'80828e');
    for(const side of [-1,1]) band(side*4.5-.10,side*4.5+.10,.058,routePaint);
    const nx=dx/len,nz=dz/len;
    for(let j=4;j<len-2;j+=9){
      const x=a.x+nx*j,z=a.z+nz*j;
      const p=(u,v)=>[x+nx*u-nz*v,.062,z+nz*u+nx*v];
      mesh.quad(p(.9,0),p(-.5,-.6),p(-.22,0),p(-.5,.6),routePaint,0,true);
    }
  }
  // Vredespaleis: masonry facade, steep tiled roofs, arched windows and the distinctive clock tower.
  rect(548,620,215,258,.018,'789779');
  box(584,239,43,23,9.3,brick);hip(584,239,44.3,24.3,9.4,6.1,29);
  box(584,248,14,13,11.1,'b16e60');hip(584,248,14.7,13.7,11.15,5.5,0);
  box(608,246,8.4,9.2,23.2,'ae6b5d');
  for(const y of [5.4,10.2,15.2,21.7,23.2]) trim(608,y,246,8.8,.34,9.6,stone);
  hip(608,246,8.9,9.7,23.25,8.5,0,'675b79');
  mesh.tube([608,30.5,246],[608,34,246],.17,.025,'e1bc79',6);
  box(561,246,6.7,8.8,13.5,'b07162');hip(561,246,7.2,9.3,13.6,5.2,0);
  for(const x of [566,572.2,578.2,589.8,596,602]){
    for(const y of [2.4,6.2]) window(x,y,250.58,2.1,2.35);
    trim(x-2.6,4.7,250.62,.29,9.25,.25,stone);
    window(x,5.5,227.43,1.9,2.4,-1);
  }
  trim(584,4.6,250.66,43.2,.30,.34,stone);trim(584,9,250.66,43.2,.37,.31,stone);
  trim(584,1.9,254.56,3.45,3.85,.22,'53576e');
  for(const x of [581,587]) trim(x,2.2,254.68,.56,4.5,.37,stone);
  trim(584,4.58,254.73,7.4,.5,.75,stone);
  window(584,7.7,254.61,3.3,2.8);
  for(const y of [3.1,6.8,11.9,17.5]) window(608,y,250.68,1.6,2.1);
  mesh.ellipsoid(608,20.0,250.77,1.55,1.55,.13,'f5ddad',16,6);
  trim(608,20.48,250.93,.11,1.04,.10,'67566c');trim(608.45,20.0,250.93,.93,.12,.10,'67566c');
  for(const [x,z] of [[552,254],[616,254],[553,299],[615,298]]) tree(x,z,x);
  sign('VREDESPALEIS',584,258);
  for(const x of [550,580,615]) lamp(x,284);
  // Plaza obstacles are off the racing line and accessible from either side.
  rail('Vredespaleis_Plaza_Rail',[579,.66,286],[601,.66,286]);
  box(601,297,12,1.6,.38,'9d8b91');rail('Vredespaleis_Ledge',[595,.48,297],[607,.48,297]);
  const r=cityKicker,left=r.x-r.w/2,right=r.x+r.w/2;
  for(let i=0;i<10;i++){
    const a=r.z-r.d/2+i*r.d/10,b=a+r.d/10;
    mesh.quad([left,r.height(a),a],[left,r.height(b),b],[right,r.height(b),b],[right,r.height(a),a],'b8878c');
    mesh.quad([left,0,a],[left,0,b],[left,r.height(b),b],[left,r.height(a),a],'8f687c');
    mesh.quad([right,0,b],[right,0,a],[right,r.height(a),a],[right,r.height(b),b],'8f687c');
  }
  mesh.quad([left,0,r.z-r.d/2],[right,0,r.z-r.d/2],[right,r.h,r.z-r.d/2],[left,r.h,r.z-r.d/2],'8f687c');
  mesh.tube([left,r.h+.03,r.z-r.d/2],[right,r.h+.03,r.z-r.d/2],.053,.053,routePaint,6);
  // Plein 1813 with a stylized monument in the central island and a skateable southern edge.
  rect(571,590,178,190,.041,'8ba281');
  box(580,184,6.0,5.3,.42,'af9ba0');box(580,184,4.4,4.0,.62,stone,.42);
  box(580,184,2.1,2.1,5.7,'c6ae9c',1.04);
  mesh.ellipsoid(580,7.2,184,.58,.7,.53,'657b77',8,5);
  mesh.tube([580,7.65,184],[580,8.8,184],.32,.19,'657b77',7);
  for(const x of [562,597]) tree(x,182,x);
  rail('Plein_1813_Rail',[560,.65,204],[581,.65,204]);
  box(590.8,205,12,1.5,.31,'a18f9b');rail('Plein_1813_Ledge',[585,.41,205],[597,.41,205]);
  sign('PLEIN 1813',580,178);
  for(const x of [554,599]) lamp(x,208);
  // Archipelbuurt town houses and little side squares. The street grid retains wide trick approaches.
  const colors=['b47770','c6a188','b98d81','a58c95','c9b29e'];
  const house=(x,z,w,d,i,face=1)=>{
    const h=5.8+(i%4)*.52,front=z+face*d/2;
    box(x,z,w,d,h,colors[i%colors.length]);hip(x,z,w+.5,d+.5,h,1.9,w*.55,'79677c');
    for(const y of [2.1,4.35]) for(const dx of [-w*.28,w*.28]) window(x+dx,y,front+face*.035,1.25,1.52,face);
    trim(x,h-.16,front+face*.05,w+.2,.22,.25,stone);
    trim(x,1.02,front+face*.11,1.1,2.06,.16,'655c72');
    for(const side of [-1,1]) for(const y of [2.4,4.45]) for(const offset of [-d*.26,d*.26]){
      trim(x+side*(w/2+.03),y,z+offset,.12,1.7,1.33,stone);
      trim(x+side*(w/2+.10),y,z+offset,.085,1.43,1.09,'64778a');
      trim(x+side*(w/2+.16),y,z+offset,.06,.065,1.1,stone);
    }
  };
  for(const [i,x] of [474,486,498,510,522,534,546,558,570,582,594,606,618,630,642].entries()){
    house(x,77,9.4,11,i,1);
    if(x<576||x>630) house(x,113,9.6,10.5,i+4,-1);
  }
  for(const [i,z] of [128,145,162].entries()){
    for(const x of [582,636]) house(x,z,11,11,i+3,x<608?1:-1);
  }
  for(const [i,z] of [125,146,166,188,211,235,257].entries()){
    if(z<180||z>211) house(479,z,11,12,i,1);
  }
  for(const [i,z] of [130,155,178,204,229,253].entries()) {
    if(z<172||z>217) house(505,z,10,12,i+2,-1);
  }
  for(const [i,z] of [120,152,166].entries()) for(const x of [551,567]) house(x,z,10.6,10.4,i+2,1);
  for(const z of [128,151,171]) for(const x of [598,619]) lamp(x,z);
  rail('Archipelbuurt_Street_Rail',[596,.6,120],[596,.6,140]);
  sign('ARCHIPELBUURT',624,102,-1);
  for(const [i,[x,z]] of [[473,56],[496,56],[521,55],[547,55],[573,55],[599,55],[625,55],
    [520,129],[520,151],[520,174],[558,145],[575,174],[643,180],[643,212],[642,235],[642,259],
    [643,286],[642,309],[612,320],[612,337],[645,350],[645,370]].entries()) if(!cityRoadAt(x,z,9)) tree(x,z,i);
  for(const [x,z] of [[619,344],[639,321],[640,287],[616,271],[537,240],[540,204],[616,205],
    [594,102],[543,102],[492,102],[434,56],[377,55],[321,55],[264,55],[218,55]]) lamp(x,z);
  for(const [x,z] of [[548,294],[615,292],[555,206],[600,179],[573,129],[634,176]]){
    box(x,z,2.3,.57,.45,'87676b');trim(x,.78,z-.23,2.3,.45,.16,'b68b76');
  }
  for(const [x,z] of [[628,302],[530,242],[608,162]]) for(let i=0;i<8;i++){
    rect(x-4.1+i*1.03,x-3.57+i*1.03,z-.55,z+.55,.066,'e4d7c2');
  }
}
