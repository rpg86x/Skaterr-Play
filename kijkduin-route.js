'use strict';

// Compressed southwest coast, with the inland garden district and a rolling coastal return path.
const kijkduinBounds={left:10,right:265,north:510,south:1075};
const coastSouthStart={x:119.5,z:485,heading:Math.PI};
const coastSouthPath=[[119.5,485],[119.5,504],[119.5,521],[134,539],[151,553],[171,566],[185,585],
  [185,612],[185,640],[185,670],[185,694],[173,714],[156,735],[141,757],[141,785],[141,815],
  [133,840],[119,866],[119,894],[136,916],[158,937],[159,965],[143,986],[117,1002],[88,1002],
  [65,991],[53,973],[53,945],[53,914],[53,883],[53,850],[57,817],[67,786],[64,757],[57,728],
  [57,700],[64,674],[57,646],[53,616],[53,585],[53,556],[53,527],[53,507],[53,486],[78,485],[100,485],[119.5,485]];
const coastSouthNames={'185,612':'Vogelwijk','141,757':'Laan van Poot','159,965':'Deltaplein','88,1002':'Kijkduin Boulevard',
  '53,850':'Westduinpark','53,556':'Duivelandsestraat','119.5,485':'Nieboerweg'};
const coastSouthGates=coastSouthPath.slice(1).map(([x,z],i)=>{
  const [a,b]=coastSouthPath[i],last=i===coastSouthPath.length-2;
  return {x,z,heading:Math.atan2(x-a,b-z),radius:last?3.5:Math.min(4.5,Math.hypot(x-a,z-b)*.37),minY:-.35,
    ...(coastSouthNames[[x,z]]?{name:coastSouthNames[[x,z]]}:{}),...(last?{finishLine:true}:{})};
});
const southSpots={
  vogelwijk:{name:'Vogelwijk',spawn:{x:185,z:600,heading:Math.PI}},
  westduinpark:{name:'Westduinpark · Dune trail',spawn:{x:53,z:850,heading:0}},
  kijkduin:{name:'Kijkduin Boulevard',spawn:{x:77,z:1002,heading:Math.atan2(65,20)}}
};
const vogelKicker={x:218,z:642,w:4.6,d:7,h:.88,dir:-1};
const kijkduinKicker={x:100,z:976,w:5.2,d:7.6,h:1.04,dir:-1};
const coastSouthRamps=[vogelKicker,kijkduinKicker];
for(const r of coastSouthRamps) r.height=z=>r.h*clamp((r.z-z)/r.d+.5,0,1)**1.55;

const coastSouthShore=z=>duindorpLinkOffset.x+duindorpShoreX(182)+4.2*Math.sin((z-510)/89)+2.4*Math.sin((z-510)/35);
function coastSouthLandAt(x,z){
  return z>=kijkduinBounds.north&&z<=kijkduinBounds.south&&x>=coastSouthShore(z)&&x<=kijkduinBounds.right;
}
function coastSouthTerrain(x,z){
  const shore=coastSouthShore(z),blend=clamp((z-510)/23,0,1)*clamp((944-z)/46,0,1)*
    clamp((x-shore-5)/18,0,1)*clamp((137-x)/34,0,1);
  return blend*(1.55+1.6*Math.sin(z*.038+.4)**2+2.55*Math.cos(x*.054+z*.016)**2);
}
function coastSouthSurface(x,z){
  let height=coastSouthTerrain(x,z);
  for(const r of coastSouthRamps) if(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2) height=Math.max(height,r.height(z));
  return height;
}
function coastSouthPlace(x,z){
  if(!coastSouthLandAt(x,z)) return null;
  if(z>=905) return 'Kijkduin';
  if(x>=133&&z<770) return 'Vogelwijk';
  return 'Westduinpark';
}
function coastSouthRoadAt(x,z,radius=8){
  if(wlRoadAt(x,z,radius))return true;
  for(let i=1;i<coastSouthPath.length;i++){
    const [a,b]=coastSouthPath[i-1],[c,d]=coastSouthPath[i],dx=c-a,dz=d-b;
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    if(Math.hypot(x-a-dx*t,z-b-dz*t)<=radius) return true;
  }
  return false;
}

function addCoastSouth(mesh,solids,rails,lamps){
  const paint='c7e394',stone='d0bfae';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const box=(x,z,w,d,h,c,base=0)=>{
    mesh.box(x,base+h/2,z,w,h,d,c);solids.push({x,z,w,d,base,top:base+h});
  };
  const trim=(x,y,z,w,h,d,c=stone)=>mesh.box(x,y,z,w,h,d,c);
  const hip=(x,z,w,d,y,h,ridge,c='836075')=>{
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],f=[x+w/2,y,z+d/2],g=[x-w/2,y,z+d/2];
    const p=[x-ridge/2,y+h,z],q=[x+ridge/2,y+h,z];
    mesh.quad(a,p,q,b,c);mesh.tri(b,q,f,'967587');mesh.quad(f,q,p,g,c);mesh.tri(g,p,a,'967587');
  };
  const rail=(name,a,b,c='d5d8bb')=>{
    const from=[a[0],coastSouthTerrain(...a)+.62,a[1]],to=[b[0],coastSouthTerrain(...b)+.62,b[1]];
    mesh.tube(from,to,.065,.065,c,7);
    for(const t of [.06,.35,.65,.94]){
      const [x,y,z]=from.map((v,i)=>lerp(v,to[i],t));
      mesh.tube([x,coastSouthTerrain(x,z),z],[x,y,z],.05,.044,'6c6d71',6);
    }
    rails.push(makeRail([from,to],name));
  };
  const tree=(x,z,i,scale=1)=>{
    const y=coastSouthTerrain(x,z),h=(2.7+(i%3)*.65)*scale;
    mesh.tube([x,y,z],[x+.08,y+h,z],.14*scale,.08*scale,'806b59',6);
    mesh.ellipsoid(x+.08,y+h+.36*scale,z,1.48*scale,1.58*scale,1.37*scale,i%2?'71977a':'92a47c',8,5);
    mesh.ellipsoid(x+.62*scale,y+h+.45*scale,z+.23*scale,.94*scale,1.05*scale,.88*scale,'88a27d',7,4);
    solids.push({x,z,w:.30*scale,d:.30*scale,base:y,top:y+h});
  };
  const lamp=(x,z)=>{
    const y=coastSouthTerrain(x,z);
    mesh.tube([x,y,z],[x,y+3.75,z],.082,.054,'625c71',6);
    mesh.box(x,y+3.73,z,.50,.17,.35,'ffe0a4');mesh.box(x,y+3.88,z,.54,.11,.44,'625c71');lamps.push([x,y+3.65,z]);
  };
  const bench=(x,z)=>{
    const y=coastSouthTerrain(x,z);box(x,z,2.4,.62,.44,'90726d',y);trim(x,y+.78,z-.22,2.4,.42,.17,'b58d76');
  };
  const sign=(text,x,z,facing=1)=>{
    const y=coastSouthTerrain(x,z)+2.5,glyphs={...signLetters,J:['001','001','001','101','111'],C:['111','100','100','100','111']};
    const t=.14,w=(text.length*4-1)*t;
    trim(x,y,z,w+.55,1.15,.18,'57776d');
    for(const side of [-.35,.35]) mesh.tube([x+w*side,y-2.5,z],[x+w*side,y-.53,z],.063,.063,'696272',5);
    const at=(u,v)=>[x+u*facing,y+v,z+facing*.102];
    for(let i=0;i<text.length;i++){
      const glyph=glyphs[text[i]];
      if(!glyph) continue;
      for(let j=0;j<5;j++) for(let k=0;k<3;k++) if(glyph[j][k]==='1'){
        const u=-w/2+(4*i+k)*t,v=.35-j*t;
        mesh.quad(at(u,v),at(u,v-t*.88),at(u+t*.88,v-t*.88),at(u+t*.88,v),'f1ebd6',0,true);
      }
    }
  };

  // The new shoreline continues the existing animated North Sea. The physical ground rises gradually from the beach.
  rect(-360,42,510,1135,-.88,'438da6',1);
  const {north,south,right}=kijkduinBounds;
  // Use a stable grid following the varying shoreline, with larger inland blocks beyond the dunes.
  const groundX=(z,i)=>{
    const shore=coastSouthShore(z);
    return i<4?lerp(shore,45,i/3):45+(right-45)*(i-3)/37;
  };
  const ground=(z,i)=>{const x=groundX(z,i);return [x,coastSouthTerrain(x,z)-.014,z];};
  for(let z=north;z<south;z+=5){
    const next=Math.min(south,z+5);
    for(let i=0;i<40;i++){
      const x=groundX(z,i);
      const color=i<3?'e0c698':z>918?'acae92':x<126?((i+Math.floor(z/10))%5===0?'aaa978':'9da67b'):'acb095';
      if(!segbroekLakeAt((groundX(z,i)+groundX(next,i+1))/2,(z+next)/2)) mesh.quad(ground(z,i),ground(next,i),ground(next,i+1),ground(z,i+1),color);
    }
    const a=coastSouthShore(z),b=coastSouthShore(next);
    mesh.quad([a,-.014,z],[a,-.86,z],[b,-.86,next],[b,-.014,next],'c3ae8a',0,true);
    for(const offset of [2.4,8.0]) mesh.quad([a-offset-.47,-.60,z],[b-offset-.47,-.60,next],
      [b-offset+.25,-.60,next],[a-offset+.25,-.60,z],'9ecbd0',1);
  }

  // Garden streets in Vogelwijk include low brick homes, flower gardens and a compact skating square.
  rect(160,238,551,704,.014,'bdb4a0');
  for(const z of [574,607,640,674,700]) rect(148,246,z-3.1,z+3.1,.020,'87888d');
  for(const x of [165,218,240]) rect(x-3.1,x+3.1,552,705,.020,'87888d');
  const house=(x,z,i,facing)=>{
    const h=4.7+(i%4)*.36,w=10.4,d=12.0,face=x+facing*w/2;
    const color=['b27e73','c79981','c6ad94','b48783','d0ae95'][i%5];
    rect(x-7,x+7,z-7.5,z+7.5,.024,'89a381');
    box(x,z,w,d,h,color);hip(x,z,w+.5,d+.5,h,2.7,w*.48,'846272');
    for(const offset of [-3.6,.2,3.8]) for(const y of [2,3.65]){
      trim(face+facing*.035,y,z+offset,.12,1.45,1.65,stone);
      trim(face+facing*.10,y,z+offset,.09,1.2,1.38,'6b8190');
      trim(face+facing*.17,y,z+offset,.055,.07,1.4,stone);
    }
    trim(face+facing*.12,1.05,z-1.6,.21,2.1,1.05,'626078');
    trim(x,h-.16,z,w+.16,.23,d+.15,stone);
    for(const dz of [-5,5]) mesh.ellipsoid(x+facing*6.2,.44,z+dz,.75,.44,.74,i%2?'c4a688':'8ca26f',7,4);
  };
  for(const [i,z] of [561,587,623,657,688].entries()){
    if(!coastSouthRoadAt(163,z,12)) house(163,z,i,1);
    house(207,z,i+3,-1);house(248,z,i+2,-1);
  }
  rect(205,232,628,657,.027,'c1afab');
  rail('Vogelwijk_Park_Rail',[202,631],[202,649],'d4c2a3');
  bench(229,651);sign('VOGELWIJK',177,599,-1);
  sign('LAAN VAN POOT',151,737,-1);
  sign('KIJKDUIN',130,512,-1);sign('DUINDORP',63,523,1);
  for(const [i,z] of [551,577,607,635,668,695].entries()){
    if(!coastSouthRoadAt(174,z,8)) tree(174,z,i);
    tree(198,z,i+2);lamp(191,z+3);
  }

  // Westduinpark: irregular low dunes, rough grass, sparse trees, benches and a rolling paved trail.
  let n=0;
  for(let z=527;z<926;z+=13) for(let x=39;x<127;x+=13){
    const tx=x+3.1*Math.sin(z*.31+x),tz=z+3.1*Math.cos(x*.37+z);
    if(tx<coastSouthShore(tz)+12||coastSouthRoadAt(tx,tz,9)) continue;
    const y=coastSouthTerrain(tx,tz);
    const index=n++;
    if(index%5===0) tree(tx,tz,index,.83);
    else for(const spread of [-.29,0,.29]){
      const h=.34+.22*Math.sin(tx+tz+spread)**2;
      mesh.tri([tx+spread-.09,y,tz],[tx+spread*.9,y+h,tz+.24],[tx+spread+.1,y,tz],'8b955f',0,true);
      mesh.tri([tx+spread,y,tz-.12],[tx+spread-.15,y+h*.8,tz+.13],[tx+spread+.2,y,tz+.14],'c3b27e',0,true);
    }
  }
  sign('WESTDUINPARK',64,850,1);sign('DUIVELANDSESTRAAT',65,540,1);
  for(const [x,z] of [[65,563],[42,625],[72,701],[80,774],[68,849],[65,908]]) if(!coastSouthRoadAt(x,z,8)) bench(x,z);
  rail('Westduinpark_Overlook_Rail',[87,804],[87,819],'c7dcae');
  for(const [i,z] of [550,610,670,738,810,882].entries()){
    const x=101+Math.sin(i*.75)*6;
    if(!coastSouthRoadAt(x,z,10)) tree(x,z,i+3,1.12);
  }

  // Kijkduin, a sunny paved seaside resort with a modern Deltaplein and a fictional trick plaza.
  rect(44,175,942,1035,.024,'c5b6ab');
  rect(74,146,952,1006,.030,'b8b2ad');
  for(let x=75;x<146;x+=3.4) rect(x,x+.05,952,1006,.035,'a49ba0');
  for(let z=952;z<1006;z+=3.4) rect(74,146,z,z+.05,.035,'a49ba0');
  for(const [i,[x,z,w,h]] of [[185,948,22,10.5],[215,949,22,15.2],[184,978,23,12],[215,980,23,16.3],[184,1011,23,10.4],[215,1012,22,13.7]].entries()){
    const d=19;box(x,z,w,d,h,['b8b4b1','acacb7','c3b4ab'][i%3]);
    trim(x,h+.16,z,w+.52,.30,d+.48,'738095');
    for(let y=2.3;y<h-1;y+=2.6) for(let offset=-d/2+2;offset<d/2-1;offset+=3.4){
      trim(x-w/2-.06,y,z+offset,.14,1.76,2.75,'7193a3');
      trim(x-w/2-.24,y-.72,z+offset,.72,.10,2.82,'d3c8b9');
    }
  }
  // Small beach pavilions, deck awnings and a lifeguard lookout beside the waterfront.
  for(const [i,z] of [947,981,1020].entries()){
    const x=36,w=10,d=13;
    box(x,z,w,d,3.4,['b39b89','c19785','b6a48b'][i]);
    trim(x,3.59,z,w+.6,.35,d+.6,['6d8d91','a57983','7f8e93'][i]);
    for(const dz of [-3.8,0,3.8]) trim(x+w/2+.08,1.75,z+dz,.14,2.2,2.75,'6b8f9e');
    trim(x+6.6,2.68,z,3.1,.19,d,'d9bb8d');
    for(const dz of [-5.7,5.7]) box(x+8,z+dz,.22,.22,2.58,'776d71');
    for(const offset of [-7.8,7.8]){
      const px=43,pz=z+offset;
      mesh.tube([px,0,pz],[px,2.4,pz],.052,.052,'95847b',6);
      mesh.tube([px,2.09,pz],[px,2.57,pz],1.26,.055,i%2?'e2ac80':'7eaba9',10);
      mesh.tube([px,.66,pz],[px,.76,pz],.52,.52,'b09481',8);
    }
  }
  for(const side of [-1,1]) for(const d of [-1,1]) box(37+side*1.6,1004+d*1.6,.26,.26,3.8,'8f756e');
  box(37,1004,4.6,4.7,2.2,'c19785',3.8);trim(37,6.17,1004,5.1,.35,5.2,'7e8d92');
  trim(39.35,5.05,1004,.16,1.45,3.65,'6c9099');
  rail('Kijkduin_Boulevard_Rail',[77,990],[102,990],'f2cf99');
  box(130,965,12,1.7,.37,'a49aaa');rail('Kijkduin_Deltaplein_Ledge',[124,965],[136,965]);
  rail('Kijkduin_Approach_Rail',[65,951],[65,967]);
  sign('DELTAPLEIN',149,958,-1);sign('KIJKDUIN',100,1010,1);
  for(const x of [66,94,123,150]){bench(x,1017);lamp(x,1023);}
  for(const [x,z] of [[63,940],[72,974],[146,979],[167,991],[171,939]]) lamp(x,z);
  for(const [i,[x,z]] of [[91,944],[113,944],[139,941],[168,1018],[155,1030],[92,1030],[69,1030]].entries()) if(!coastSouthRoadAt(x,z,8)) tree(x,z,i);

  for(const r of coastSouthRamps){
    const left=r.x-r.w/2,right=r.x+r.w/2;
    for(let i=0;i<12;i++){
      const a=r.z-r.d/2+i*r.d/12,c=a+r.d/12;
      mesh.quad([left,r.height(a),a],[left,r.height(c),c],[right,r.height(c),c],[right,r.height(a),a],'ad8ca4');
      mesh.quad([left,0,a],[left,0,c],[left,r.height(c),c],[left,r.height(a),a],'866f85');
      mesh.quad([right,0,c],[right,0,a],[right,r.height(a),a],[right,r.height(c),c],'866f85');
    }
    mesh.quad([left,0,r.z-r.d/2],[right,0,r.z-r.d/2],[right,r.h,r.z-r.d/2],[left,r.h,r.z-r.d/2],'866f85');
    mesh.tube([left,r.h+.03,r.z-r.d/2],[right,r.h+.03,r.z-r.d/2],.053,.053,paint,6);
  }

  // The lime markers follow the entire loop on a graduated bike path, including the two old Nieboerweg connections.
  const parts=coastSouthPath.map(([x,z],i)=>{
    const [a,b]=coastSouthPath[Math.max(0,i-1)],[c,d]=coastSouthPath[Math.min(coastSouthPath.length-1,i+1)],length=Math.hypot(c-a,d-b);
    return {x,z,sx:-(d-b)/length,sz:(c-a)/length};
  });
  for(let i=1;i<parts.length;i++){
    const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length;
    const point=(t,side,offset)=>{
      const x=lerp(a.x+a.sx*side,b.x+b.sx*side,t),z=lerp(a.z+a.sz*side,b.z+b.sz*side,t);
      return [x,coastSouthTerrain(x,z)+offset,z];
    };
    const count=Math.ceil(length/2.5);
    for(let j=0;j<count;j++){
      const t=j/count,u=(j+1)/count;
      const band=(l,r,offset,c)=>{
        const across=Math.ceil((r-l)/1.35);
        for(let k=0;k<across;k++){
          const left=lerp(l,r,k/across),right=lerp(l,r,(k+1)/across);
          mesh.quad(point(t,left,offset),point(u,left,offset),point(u,right,offset),point(t,right,offset),c);
        }
      };
      band(-6.9,-5.4,.055,'bcb4a2');band(5.4,6.9,.055,'bcb4a2');band(-5.4,5.4,.075,'85898e');
      for(const side of [-1,1]) band(side*3.9-.11,side*3.9+.11,.106,paint);
    }
    for(let d=3;d<length-1;d+=8.2){
      const x=a.x+nx*d,z=a.z+nz*d;
      const p=(u,v)=>{const px=x+nx*u-nz*v,pz=z+nz*u+nx*v;return [px,coastSouthTerrain(px,pz)+.11,pz];};
      mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
    }
  }
}
