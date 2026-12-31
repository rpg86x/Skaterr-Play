'use strict';

const canalLoopEast=258;
const canalLoopSpots={canal:{name:'Kanaalroute',spawn:{x:116,z:-76,heading:Math.PI/2}}};
const canalLoopPlaza={left:228,right:252,north:52,south:80};
const canalLoopRamp={x:237,z:65,w:4,d:8,h:.94,dir:-1};
const canalLoopRamps=[canalLoopRamp];
const canalLoopRoute=[
  [116,-76,'Havenkade'],[138,-76],[150,-63],[151,-42],[153,-26],[159,-20],
  [181,-20,'Duindorpdam'],[204,-20],[208,-14],[209,10,'Kranenburgweg'],[211,30],
  [219,43,'Geuzenkwartier'],[222,59],[222,74],[219,86,'Gemaalplein'],[219,94],[208,94],
  [188,94,'Gemaalbrug'],[168,94],[148,94,'Houtrustweg'],[138,92],[132,85],
  [132,65],[132,44],[132,20],[132,-10],[132,-40],[131,-58],[123,-71],[116,-76,'Havenkade']
];
const canalLoopPath=canalLoopRoute.map(([x,z])=>[x,z]);
const canalLoopGates=canalLoopRoute.slice(1).map(([x,z,name],index)=>{
  const [fromX,fromZ]=canalLoopRoute[index];
  const narrow=x>=164&&x<=202&&(z===-20||z===94);
  return {x,z,heading:Math.atan2(x-fromX,fromZ-z),radius:narrow?3.15:4.6,
    ...(name?{name}:{}),...(index===canalLoopRoute.length-2?{finishLine:true}:{})};
});

function canalLoopGround(x,z){
  return x>215&&x<=canalLoopEast&&z>=-42&&z<=122;
}

function canalLoopBridge(x,z){
  return x>=164&&x<=214&&Math.abs(z-94)<=4.2;
}

function canalLoopRampHeight(x,z){
  const ramp=canalLoopRamp;
  const rise=(ramp.z+ramp.d/2-z)/ramp.d;
  return Math.abs(x-ramp.x)<=ramp.w/2&&rise>=0&&rise<=1?rise*ramp.h:0;
}

function canalLoopPlace(x,z){
  if(canalLoopBridge(x,z)&&x>=duindorpWestBank(z)-2&&x<=duindorpEastBank(z)+2) return 'Gemaalbrug';
  if(duindorpBridge(x,z)) return 'Duindorpdam';
  if(x>=duindorpEastBank(z)&&x<=canalLoopEast&&z>=-42&&z<=122){
    if(x>=223&&z>=49&&z<=86) return 'Gemaalplein';
    return z<30?'Kranenburgweg':'Geuzenkwartier';
  }
  return null;
}

function addCanalLoop({mesh,solids,rails,lamps},surface){
  const block=(x,z,w,d,h,color,base=0)=>{
    mesh.box(x,base+h/2,z,w,h,d,color);
    solids.push({x,z,w,d,base,top:base+h});
  };
  const rail=(name,from,to,color)=>{
    mesh.tube(from,to,.058,.058,color,6);
    for(const t of [.07,.35,.65,.93]){
      const [x,y,z]=from.map((coordinate,i)=>lerp(coordinate,to[i],t));
      mesh.tube([x,surface(x,z)+.018,z],[x,y,z],.05,.043,'54556a',5);
    }
    rails.push(makeRail([from,to],name));
  };
  const lamp=(x,z)=>{
    const y=surface(x,z);
    mesh.tube([x,y,z],[x,y+3.45,z],.081,.055,'4f5269',6);
    mesh.box(x,y+3.45,z,.47,.13,.31,'55516a');
    mesh.box(x,y+3.36,z,.39,.09,.26,'ffd0a1');
    lamps.push([x,y+3.29,z]);
  };
  const tree=(x,z,index)=>{
    const h=2.65+(index%3)*.51;
    mesh.tube([x,0,z],[x+.13,h,z],.118,.083,'77574c',5);
    mesh.ellipsoid(x+.1,h+.38,z,1.12,1.39,1.03,index%2?'78a471':'779789',8,5);
    mesh.ellipsoid(x+.56,h+.11,z+.48,.77,1.06,.74,index%2?'91b17a':'639887',7,4);
    solids.push({x,z,w:.26,d:.26,base:0,top:h});
  };
  const sign=(label,x,z,facingX,facingZ,color='41566c')=>{
    const y=2.65,cell=.109,span=(label.length*4-1)*cell;
    const toWorld=(a,b,depth)=>[x+a*facingZ+depth*facingX,y+b,z-a*facingX+depth*facingZ];
    mesh.box(x,y,z,span+.56,.98,.18,color,Math.atan2(facingX,facingZ));
    const trimLeft=toWorld(-span/2-.23,-.38,.096),trimRight=toWorld(span/2+.23,-.38,.096);
    mesh.tube(trimLeft,trimRight,.026,.026,'ecad80',4);
    for(const side of [-.32,.32]){
      const top=toWorld(side*span,-.31,0),foot=[top[0],surface(top[0],top[2]),top[2]];
      mesh.tube(foot,top,.061,.055,'514e65',5);
    }
    for(let i=0;i<label.length;i++){
      const glyph=signLetters[label[i]];
      if(!glyph) continue;
      for(let row=0;row<5;row++) for(let col=0;col<3;col++){
        if(glyph[row][col]==='0') continue;
        const left=-span/2+(i*4+col)*cell,top=(2.65-row)*cell,right=left+.88*cell,bottom=top-.88*cell;
        mesh.quad(toWorld(left,top,.096),toWorld(left,bottom,.096),toWorld(right,bottom,.096),
          toWorld(right,top,.096),'ffe6be',0,true);
      }
    }
  };

  // The added bank connects flush with the narrow strip that was already rideable.
  mesh.flat((214.95+canalLoopEast)/2,40,canalLoopEast-214.95,164,.007,'a5998a');
  mesh.flat(241,-27,34,26,.016,'889985');
  mesh.flat(244,111,27,19,.016,'879681');
  mesh.box(canalLoopEast-.29,-.19,40,.58,.38,164,'726f81');
  mesh.box(236.5,-.19,121.8,43,.38,.42,'726f81');

  // Flush deck at the gemaal crossing and two low parapets outside the riding lane.
  mesh.box(189,-.21,94,50,.42,8.4,'92889c');
  mesh.flat(189,94,49.9,8.25,.04,'ad9a9c');
  for(const z of [89.91,98.09]){
    block(188.5,z,46,.24,.40,'73657b');
    for(let x=167;x<=211;x+=4.2) mesh.box(x,.57,z,.11,.61,.12,'c5a69c');
    mesh.box(188.5,.87,z,46,.12,.17,'d2a793');
  }
  rail('canal-duindorpdam-rail',[168,.64,-17.35],[196,.64,-17.35],'f0b887');
  rail('canal-gemaal-rail',[206,.62,91.63],[172,.62,91.63],'80d7c6');

  const route=canalLoopPath;
  const sections=route.map(([x,z],i)=>{
    const [beforeX,beforeZ]=route[i===0?route.length-2:i-1];
    const [afterX,afterZ]=route[i===route.length-1?1:i+1];
    const dx=afterX-beforeX,dz=afterZ-beforeZ,distance=Math.hypot(dx,dz);
    return {x,z,rightX:-dz/distance,rightZ:dx/distance};
  });
  const at=(p,side,y)=>[p.x+p.rightX*side,y,p.z+p.rightZ*side];
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i],x=(a.x+b.x)/2,z=(a.z+b.z)/2;
    const nearBridge=duindorpBridge(x,z)||canalLoopBridge(x,z);
    const edge=nearBridge?3.14:3.85;
    const height=nearBridge?.049:.051;
    mesh.quad(at(a,-edge,height),at(b,-edge,height),at(b,edge,height),at(a,edge,height),
      nearBridge?'9a8588':'827c89');
    for(const side of [-1,1]){
      const near=side*(edge-.23),far=side*(edge-.43);
      mesh.quad(at(a,near,height+.004),at(b,near,height+.004),at(b,far,height+.004),at(a,far,height+.004),
        'f0af80',0,true);
    }
    const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
    for(let along=4;along<length-2;along+=10){
      const nx=dx/length,nz=dz/length,xx=a.x+nx*along,zz=a.z+nz*along;
      const paint=(depth,side)=>[xx+nx*depth-nz*side,height+.008,zz+nz*depth+nx*side];
      mesh.quad(paint(.95,0),paint(-.42,-.57),paint(-.22,0),paint(-.42,.57),'ffd297',0,true);
    }
  }

  // Kranenburgweg terraces leave their fronts open for street skating.
  const brick=['b37672','b57767','c98a72','a86c72','ce9a7f','ad776c'];
  function house(x,z,index){
    const width=7.6,depth=7.25,h=4.55+(index%4)*.26;
    block(x,z,width,depth,h,brick[index%brick.length]);
    const wall=x-width/2,peak=h+1.23;
    mesh.quad([wall,h,z-3.85],[wall,h,z+3.85],[x,peak,z+3.85],[x,peak,z-3.85],'664e67');
    mesh.quad([x,peak,z-3.85],[x,peak,z+3.85],[x+width/2,h,z+3.85],[x+width/2,h,z-3.85],'75566b');
    mesh.tri([wall,h,z-3.62],[x,peak,z-3.62],[x+width/2,h,z-3.62],brick[index%brick.length]);
    mesh.tri([wall,h,z+3.62],[x,peak,z+3.62],[x+width/2,h,z+3.62],brick[index%brick.length]);
    mesh.box(wall-.04,h-.19,z,.13,.23,depth+.13,'ecc0a5');
    for(const dz of [-2.19,1.63]) for(const y of [1.71,3.54]){
      mesh.box(wall-.045,y,z+dz,.12,1.49,1.37,'eebca7');
      mesh.box(wall-.117,y,z+dz,.028,1.18,1.02,index%3===0?'d8a78d':'486775');
      mesh.box(wall-.143,y,z+dz,.025,1.17,.055,'dcc4ad');
    }
    mesh.box(wall-.075,1.03,z-.37,.15,2.06,1.09,index%2?'474b61':'536f7b');
    mesh.box(wall-.26,.095,z-.36,.49,.19,1.29,'b69b92');
    if(index%3===0) mesh.box(x+.81,h+1.13,z-2.21,.56,1.28,.61,'976565');
  }
  for(const [index,z] of [-32,-22,-12,-2,8,18,28,38].entries()) house(index<6?230.5:236.5,z,index);
  for(const [index,z] of [2,13,24,35,46,87,98,109].entries()) house(253.5,z,index+3);

  // Short street spots sit beside the marked lane, with a clear path for the lap.
  mesh.flat(202,22,10,26,.027,'a38f93');
  for(let step=0;step<3;step++) block(199.2,17.15+step*1.03,3.4,1.05,(step+1)*.17,'9b8492');
  rail('canal-kranenburgweg-ledge',[203.5,.52,29],[203.5,.52,16],'f4b389');
  for(const [x,z] of [[225,-30],[224,-7],[225,19],[229,45],[230,88],[238,99],[246,115]]) tree(x,z,Math.round(z));
  for(const [x,z] of [[201,-12],[214,16],[215,35],[227,52],[227,78],[214,99],[168,99],[155,87]]) lamp(x,z);

  // The plaza is reached through two open sides. The kickers and rails do not cover the street line.
  const {left,right,north,south}=canalLoopPlaza;
  mesh.flat((left+right)/2,(north+south)/2,right-left,south-north,.025,'c0a3a0');
  for(let x=left+.4;x<right;x+=2.1) mesh.flat(x,(north+south)/2,.035,south-north,.032,'ab8a94');
  for(let z=north+.5;z<south;z+=2.1) mesh.flat((left+right)/2,z,right-left,.035,.032,'ab8a94');
  mesh.flat(227,76.8,7.1,6.8,.027,'ae9497');
  mesh.flat(226,57,6.1,6.8,.029,'ae9497');
  const ramp=canalLoopRamp,foot=ramp.z+ramp.d/2,lip=ramp.z-ramp.d/2,west=ramp.x-ramp.w/2,east=ramp.x+ramp.w/2;
  mesh.quad([west,.033,foot],[west,ramp.h+.033,lip],[east,ramp.h+.033,lip],[east,.033,foot],'679b99');
  mesh.tri([west,.034,foot],[west,.034,lip],[west,ramp.h+.034,lip],'4d7680');
  mesh.tri([east,.034,foot],[east,ramp.h+.034,lip],[east,.034,lip],'4d7680');
  mesh.quad([west,.033,lip],[east,.033,lip],[east,ramp.h+.033,lip],[west,ramp.h+.033,lip],'4d7680');
  for(const z of [63.6,65.6,67.6]) mesh.flat(ramp.x,z,3.55,.09,canalLoopRampHeight(ramp.x,z)+.045,'f3bc8c');
  rail('canal-gemaalplein-handrail',[244,.72,75],[244,.72,61],'f4bb92');
  rail('canal-gemaalplein-ledge',[232.1,.48,75],[232.1,.48,62],'82d9c6');
  block(232.1,68.5,1.03,13,.39,'8d7188');
  block(239,54.1,14.4,1.08,.38,'947486');
  mesh.box(239,.45,54.1,14.5,.14,1.15,'d0aaa0');
  tree(248.8,76,4);
  block(250.4,57.4,3.05,4.2,2.68,'b77f70');
  mesh.box(250.4,2.75,57.4,3.39,.14,4.52,'675c72');
  mesh.box(248.83,1.57,57.6,.09,.79,1.72,'5e7d89');
  mesh.tube([250.3,2.77,56],[250.3,3.82,56],.19,.15,'826475',6);

  sign('DUINDORPDAM',162.7,-26,1,0);
  sign('KRANENBURGWEG',214.5,-20,0,-1,'825c69');
  sign('GEUZENKWARTIER',229,41,-.42,-.91,'625477');
  sign('GEMAALPLEIN',230.6,82,0,1,'4c736f');
  sign('GEMAALBRUG',212.5,102,0,1,'4c736f');
  sign('HOUTRUSTWEG',155.3,101,0,-1,'625477');
}
