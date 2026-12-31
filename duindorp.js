'use strict';

const duindorpBounds={left:-25,right:215,north:-110,south:185};
const duindorpStreetXs=[54,95,132],duindorpStreetZs=[-51,-15,21,48,94,130];
const duindorpCanalWidth=13;
const duindorpCanalX=z=>181+7*Math.sin((z-10)/42);
const duindorpShoreX=z=>1+3.4*Math.sin((z+30)/47)+1.4*Math.sin(z/19);

const duindorpSpots={
  harbor:{name:'Havenkade',spawn:{x:50,z:-77,heading:Math.PI/2}},
  tesselsestraat:{name:'Tesselsestraat',spawn:{x:95,z:48,heading:Math.PI/2}},
  bosjes:{name:'Bosjes van Poot',spawn:{x:147,z:110,heading:Math.PI}},
  dunes:{name:'Westduinpark',spawn:{x:28,z:88,heading:0}}
};
const duindorpLinkOffset={x:24.5,z:328};
const duindorpLinkHalfWidth=3.5;
const duindorpLinkPath=[[52.5,156],[52.5,241],[53.5,246],[56,249.25],[60.25,251],[76,251]];
const duindorpLinkSections=duindorpLinkPath.map(([x,z],index)=>{
  const [beforeX,beforeZ]=duindorpLinkPath[Math.max(0,index-1)];
  const [afterX,afterZ]=duindorpLinkPath[Math.min(duindorpLinkPath.length-1,index+1)];
  const dx=afterX-beforeX,dz=afterZ-beforeZ;
  const length=Math.hypot(dx,dz);
  return {x,z,sideX:dz/length,sideZ:-dx/length};
});

function duindorpLinkAt(x,z){
  if(x<49||x>76||z<156||z>255) return false;
  for(let i=1;i<duindorpLinkPath.length;i++){
    const [startX,startZ]=duindorpLinkPath[i-1],[endX,endZ]=duindorpLinkPath[i];
    const dx=endX-startX,dz=endZ-startZ;
    const t=clamp(((x-startX)*dx+(z-startZ)*dz)/(dx*dx+dz*dz),0,1);
    if(Math.hypot(x-startX-t*dx,z-startZ-t*dz)<=duindorpLinkHalfWidth) return true;
  }
  return false;
}

function addDuindorpLink(mesh){
  const width=duindorpLinkHalfWidth;
  const at=(section,side,y)=>[section.x+section.sideX*side,y,section.z+section.sideZ*side];
  let distance=0,nextArrow=9;
  for(let i=1;i<duindorpLinkSections.length;i++){
    const from=duindorpLinkSections[i-1],to=duindorpLinkSections[i];
    mesh.quad(at(from,-width,.04),at(to,-width,.04),at(to,width,.04),at(from,width,.04),'a88b88');
    for(const side of [-1,1]){
      const outer=side*(width-.13),inner=side*(width-.34);
      mesh.quad(at(from,outer,.047),at(to,outer,.047),at(to,inner,.047),at(from,inner,.047),'77ada3',0,true);
    }
    const dx=to.x-from.x,dz=to.z-from.z,length=Math.hypot(dx,dz);
    const stripe=(along,side)=>[from.x+(dx*along+dz*side)/length,.05,from.z+(dz*along-dx*side)/length];
    for(let along=2;along<length-1;along+=6){
      mesh.quad(stripe(along,-.055),stripe(along+1.6,-.055),stripe(along+1.6,.055),stripe(along,.055),'ead1b6',0,true);
    }
    while(nextArrow<distance+length-1){
      const along=nextArrow-distance;
      if(along>=1) for(const [direction,color] of [[-1,'91e6d3'],[1,'f7c98e']]){
        const side=direction*1.72;
        mesh.quad(stripe(along+direction*.75,side),stripe(along-direction*.33,side+.52),
          stripe(along-direction*.08,side),stripe(along-direction*.33,side-.52),color,0,true);
      }
      nextArrow+=12;
    }
    distance+=length;
  }

  // The deck continues across the narrow seam between the beach and Duindorp.
  for(const x of [49,56]) mesh.quad([x,.04,221.6],[x,-1.4,221.6],[x,-1.4,223.4],[x,.04,223.4],'8e7c7d');
  const letterC=['111','100','100','100','111'];
  const sign=(x,z,facingX,facingZ,front,back)=>{
    const y=2.93,rotation=Math.atan2(facingX,facingZ);
    mesh.box(x,y,z,6.12,1.30,.16,'305c65',rotation);
    for(const side of [-2.4,2.4]){
      const px=x+facingZ*side,pz=z-facingX*side;
      mesh.tube([px,0,pz],[px,y+.44,pz],.092,.075,'656375',7);
    }
    for(const [direction,lines] of [[1,front],[-1,back]]){
      const point=(side,up)=>[x+direction*(facingX*.086+facingZ*side),y+up,
        z+direction*(facingZ*.086-facingX*side)];
      for(const [text,center,cell] of [[lines[0],.30,.113],[lines[1],-.31,.089]]){
        const textWidth=(text.length*4-1)*cell;
        for(let i=0;i<text.length;i++){
          const glyph=text[i]==='C'?letterC:signLetters[text[i]];
          if(!glyph) continue;
          for(let row=0;row<5;row++) for(let col=0;col<3;col++){
            if(glyph[row][col]==='0') continue;
            const left=-textWidth/2+(i*4+col)*cell,top=center+(2.5-row)*cell;
            mesh.quad(point(left,top),point(left,top-.86*cell),point(left+.86*cell,top-.86*cell),
              point(left+.86*cell,top),'fff0c8',0,true);
          }
        }
      }
    }
  };
  sign(61.5,173,0,1,['CARLTON BEACH','VIA DE BOULEVARD'],['DUINDORP','HAVENKADE']);
  sign(64.5,245.5,Math.cos(.25),Math.sin(.25),['BOULEVARD','CARLTON BEACH'],['DUINDORP','HAVENKADE']);
}

const duindorpGates=[
  [74,-77,'Havenkade'],[116,-77],[143,-66],[151,-39,'Verversingskanaal'],
  [151,2],[151,48,'De Hoge Nol'],[151,83],[147,116,'Bosjes van Poot'],
  [128,145],[97,157,'Nieboerweg'],[63,157],[42,150],
  [30,127,'Westduinpark'],[28,92],[28,59],[28,24,"'t Speelduin"],
  [28,-18],[34,-48],[46,-71,'Havenkade']
].map(([x,z,name],index,positions)=>{
  const [fromX,fromZ]=positions[index-1]??[duindorpSpots.harbor.spawn.x,duindorpSpots.harbor.spawn.z];
  return {x,z,radius:5.7,name,heading:Math.atan2(x-fromX,fromZ-z),finishLine:index===positions.length-1};
});

const duindorpKicker={x:28,z:45.5,w:4,d:7,h:.96,dir:-1};
const duindorpBoardwalk=(x,z)=>Math.abs(x-28)<=3.2&&z>=-53&&z<=145;
const duindorpBridge=(x,z)=>z>=-24&&z<=-16&&x>=162&&x<=202;
const duindorpWestBank=z=>duindorpCanalX(z)-duindorpCanalWidth/2;
const duindorpEastBank=z=>duindorpCanalX(z)+duindorpCanalWidth/2;
const duindorpQuayZ=-85;

function makeDuindorpWorld({linked=false}={}){
  const mesh=new Mesh(),shadows=new Mesh(),lightPools=new Mesh(),lamps=[],solids=[],rails=[];
  const none=()=>false;
  const bridge=(x,z)=>duindorpBridge(x,z)||linked&&canalLoopBridge(x,z);
  const dry=(x,z)=>bridge(x,z)||linked&&(canalLoopGround(x,z)||statenGround(x,z)||forumGround(x,z))||
    x>=duindorpShoreX(z)&&x<=duindorpBounds.right&&z>=-105&&z<=182&&
      (x>=duindorpEastBank(z)||x<=duindorpWestBank(z)&&(z>=duindorpQuayZ||x<39));
  function duneHeight(x,z){
    const side=clamp((x-duindorpShoreX(z))/12,0,1)*clamp((25.2-x)/8,0,1);
    return side*(.7+1.5*Math.sin(z*.038+.7)**2+.8*Math.cos(x*.27+z*.088)**2);
  }
  function surface(x,z){
    if(!dry(x,z)) return -8;
    if(duindorpBoardwalk(x,z)){
      const {x:center,z:middle,w,d,h}=duindorpKicker;
      const progress=(middle+d/2-z)/d;
      return .13+(Math.abs(x-center)<=w/2&&progress>=0&&progress<=1?h*progress:0);
    }
    return x<25.2?duneHeight(x,z):linked?Math.max(canalLoopRampHeight(x,z),statenRampHeight(x,z),forumRampHeight(x,z)):0;
  }
  function strip(z,next,left,right,y,color,water=0){
    mesh.quad([left(z),y,z],[left(next),y,next],[right(next),y,next],[right(z),y,z],color,water);
  }
  function block(x,z,w,d,h,color,base=0){
    mesh.box(x,base+h/2,z,w,h,d,color);
    solids.push({x,z,w,d,base,top:base+h});
  }
  function lamp(x,z,height=3.65){
    const y=surface(x,z);
    mesh.tube([x,y,z],[x,y+height,z],.086,.058,'583f53',6);
    mesh.box(x,y+height,z,.55,.13,.36,'5c4851');
    mesh.box(x,y+height-.09,z,.44,.08,.28,'ffd89e');
    lamps.push([x,y+height-.13,z]);
  }
  function tree(x,z,index){
    const y=surface(x,z),h=2.7+Math.sin(index*1.14)*.46,leaf=index%3;
    mesh.tube([x,y,z],[x+.12,y+h,z],.13,.09,'745550',6);
    mesh.ellipsoid(x+.1,y+h+.42,z,1.31,1.42,1.21,['709577','8aa26a','548a76'][leaf],8,5);
    mesh.ellipsoid(x+.69,y+h+.06,z+.46,.95,1.04,.91,['86a27b','a1a970','729c79'][leaf],8,4);
    solids.push({x,z,w:.26,d:.26,base:y,top:y+h});
  }
  function sign(label,x,y,z,facing=-1,color='2f6971'){
    const cell=.135,width=(label.length*4-1)*cell;
    mesh.box(x,y,z,width+.55,1.14,.20,color);
    mesh.box(x,y-.51,z,width+.50,.075,.22,'e4ab72');
    const point=(a,b)=>[x+a*facing*-1,y+b,z+facing*.103];
    for(let i=0;i<label.length;i++){
      const pixels=signLetters[label[i]];
      if(!pixels) continue;
      for(let row=0;row<5;row++) for(let col=0;col<3;col++){
        if(pixels[row][col]==='0') continue;
        const left=-width/2+(i*4+col)*cell,top=.32-row*cell;
        mesh.quad(point(left,top),point(left,top-cell*.85),point(left+cell*.88,top-cell*.85),
          point(left+cell*.88,top),'ffe2b7',0,true);
      }
    }
  }
  function rail(name,from,to,color){
    mesh.tube(from,to,.061,.061,color,7);
    for(const t of [.09,.5,.91]){
      const [x,y,z]=from.map((value,i)=>lerp(value,to[i],t));
      mesh.tube([x,surface(x,z)+.02,z],[x,y,z],.047,.038,'535667',6);
    }
    rails.push(makeRail([from,to],name));
  }

  // The sheltered harbor meets the canal at the north end of the peninsula.
  if(linked){
    const joinX=promenadeEdge-duindorpLinkOffset.x, coastEnd=coastSeaSouth-duindorpLinkOffset.z;
    const north=southBounds.south-duindorpLinkOffset.z, south=240;
    mesh.quad([joinX,-1.63,north],[joinX,-1.63,south],[-8,-.66,south],[-8,-.66,north],'407b94',1);
    mesh.flat(6.5,(north+south)/2,29,south-north,-.66,'438fa3',1);
    mesh.flat((-379+joinX)/2,(coastEnd+south)/2,joinX+379,south-coastEnd,-1.63,'407b94',1);
  }else mesh.flat(-179,29,400,630,-.66,'438fa3',1);
  for(let z=-105;z<182;z+=1){
    const next=z+1,near=duindorpShoreX(z),far=duindorpShoreX(next);
    mesh.quad([near-7,-.63,z],[far-7,-.63,next],[far+.4,-.63,next],[near+.4,-.63,z],'69aeb2',1);
    for(let i=0;i<8;i++){
      const point=(depth,side)=>{
        const edge=duindorpShoreX(depth),x=lerp(edge,25.2,side/8);
        return [x,duneHeight(x,depth),depth];
      };
      const shade=i===0?'dfbd86':i<3?'e8c591':(z+i*8)%19<8?'b4aa69':'c3b577';
      mesh.quad(point(z,i),point(next,i),point(next,i+1),point(z,i+1),shade);
    }
    strip(z,next,()=>25.2,()=>z<duindorpQuayZ?39:45,0,'b3ad74');
    if(z>=duindorpQuayZ) strip(z,next,()=>45,duindorpWestBank,0,'b5a393');
    strip(z,next,duindorpEastBank,()=>215,0,'a0a289');
    strip(z,next,duindorpWestBank,duindorpEastBank,-.63,'5397a1',1);
    for(const side of [duindorpWestBank,duindorpEastBank]){
      if(side===duindorpWestBank&&z<duindorpQuayZ) continue;
      const x=side(z),end=side(next);
      mesh.quad([x,0,z],[x,-.65,z],[end,-.65,next],[end,0,next],'6c7580');
    }
  }
  if(linked) mesh.flat(110,-95.5,142,21,-.63,'529dab',1);
  else mesh.flat(110,-99,142,28,-.63,'529dab',1);
  mesh.box(103,-.24,-85,129,.51,.47,'7b7784');
  mesh.flat(101,-75,121,20,.022,'ad9a97');
  mesh.flat(103,-83.3,124,3.2,.03,'cfbdab');
  for(let x=45;x<=160;x+=3.8) mesh.flat(x,-83.3,.043,3.15,.034,'a89796');
  for(let x=51;x<=154;x+=12.8){
    mesh.box(x,.13,-85,.32,.28,.4,'634d60');
    mesh.box(x,.27,-85,.44,.09,.43,'a08491');
    mesh.flat(x,-81,1.4,.15,.035,'f1cd8d');
  }
  for(const [x,z,c] of [[77,-93,'a85c67'],[106,-96,'338595'],[136,-94,'c17665']]){
    mesh.box(x,.07,z,3.3,.85,8.0,c);
    mesh.box(x,.52,z,3.04,.12,7.1,'d8caba');
    mesh.box(x,.94,z+.87,2.38,.85,2.7,'e5c4a3');
    mesh.box(x,1.41,z+.87,2.57,.14,3,'ab7f78');
    mesh.box(x,1.03,z-.50,1.91,.37,.065,'527684');
    mesh.tube([x,1.48,z+.92],[x,3.36,z+.92],.051,.039,'645a6b',6);
  }
  rail('duindorp-quay-rail',[60,.62,-77],[73,.62,-77],'f5be88');
  sign('DUINDORP',64,2.74,-80,1);
  sign('HAVENKADE',105,2.8,-84,1,'53617f');
  for(const x of [57.7,70.3,101.4,108.6]) mesh.tube([x,0,x<80?-80:-84],[x,2.65,x<80?-80:-84],.11,.08,'5a5868',6);

  // Residential lanes stay clear between the brick terraces.
  const road='7b7982', brick='ae796d', sidewalk='c0ab9d';
  for(const x of duindorpStreetXs){
    mesh.flat(x,43,9,214,.015,sidewalk);
    mesh.flat(x,43,6.1,214,.019,road);
    for(let z=-61;z<150;z+=7) mesh.flat(x,z,.11,2.7,.026,'baaaa0');
  }
  for(const z of duindorpStreetZs){
    mesh.flat(98,z,104,10,.011,sidewalk);
    mesh.flat(98,z,104,6.8,.021,z===48?'9b7772':brick);
    for(let x=49;x<151;x+=4) mesh.flat(x,z+.1,1.7,.062,.025,'c5937c');
  }
  mesh.flat(93,157,117,10,.018,sidewalk);
  mesh.flat(93,157,117,6.8,.025,road);
  for(let x=41;x<147;x+=6) mesh.flat(x,157,2.8,.11,.031,'d8be9f');
  // Narrow bike lanes lead around both edges of the skatable neighborhood.
  mesh.flat(151,24,7.2,186,.025,'92938c');
  mesh.flat(151,24,4.1,186,.031,'a66c68');
  mesh.flat(90,-72,109,3.15,.03,'9b736d');
  mesh.flat(107,157,85,2.05,.034,'ac7770');
  for(let z=-62;z<=113;z+=7) mesh.flat(151,z,.09,2.9,.038,'edd3a9');

  mesh.flat(103,46,22,17,.039,'c7a6a0');
  for(let x=93;x<=112;x+=1.2) mesh.flat(x,46,.04,17,.043,'ab8a8b');
  for(let z=39;z<=54;z+=1.2) mesh.flat(103,z,22,.04,.043,'ab8a8b');
  sign('TESSELSESTRAAT',110,2.3,53.7,-1,'8b585b');
  mesh.tube([110,0,53.7],[110,2.1,53.7],.07,.05,'6d5665',6);
  rail('duindorp-tessel-ledge',[98,.53,43.8],[111,.53,43.8],'f6a17f');
  for(const x of [101.4,109.2]){
    block(x,52.8,2.8,.68,.39,'796574');
    mesh.box(x,.44,52.8,2.9,.10,.7,'b26e57');
  }
  for(const center of [54,132]) for(let i=-2;i<=2;i++){
    mesh.flat(center+i*.94,52.2,.54,1.78,.036,'ebcdb0');
  }

  const walls=['bc786c','d7a38b','a76c72','cf9782','ad7373','b98880'];
  function house(x,z,facing,index){
    const h=4.75+(index%4)*.20,w=7.3,d=7.8,peak=h+1.5,edge=x+facing*w/2;
    const paint=walls[index%walls.length],roof=index%3?'765368':'65516c';
    block(x,z,w,d,h,paint);
    mesh.box(x,h-.16,z,w+.19,.20,d+.15,'dfaa8e');
    const west=x-w*.52,east=x+w*.52,near=z-d*.52,far=z+d*.52;
    mesh.quad([west,h,near],[west,h,far],[x,peak,far],[x,peak,near],roof);
    mesh.quad([x,peak,near],[x,peak,far],[east,h,far],[east,h,near],roof);
    mesh.tri([west,h,near],[x,peak,near],[east,h,near],paint);
    mesh.tri([west,h,far],[east,h,far],[x,peak,far],paint);
    if(index%3===0) mesh.box(x-.95,peak-.27,z-2.7,.50,1.22,.58,'9d6666');
    for(const dz of [-2.25,1.55]) for(const y of [1.71,3.59]){
      mesh.box(edge+facing*.03,y,z+dz,.10,1.19,1.33,'e5b3a0');
      mesh.box(edge+facing*.086,y,z+dz,.025,.94,1.08,index%4===0?'efbb8f':'58717e');
      mesh.box(edge+facing*.114,y,z+dz,.036,.94,.055,'dae0cf');
    }
    mesh.box(edge+facing*.04,1.02,z-.4,.12,2.06,1.11,index%2?'495f6f':'756075');
    mesh.box(edge+facing*.15,.105,z-.4,.55,.21,1.23,'c4a18f');
  }
  let houseIndex=0;
  const laneEnds=[-62,...duindorpStreetZs,145];
  for(let band=0;band<laneEnds.length-1;band++){
    const start=laneEnds[band]+7,end=laneEnds[band+1]-7;
    for(let z=start+4;z+3.9<end;z+=8){
      for(const [x,facing] of [[62.7,-1],[86.3,1],[103.7,-1],[123.3,1]]){
        if(Math.abs(z-48)<14&&x>=103) continue;
        house(x,z,facing,houseIndex++);
      }
    }
  }

  // The canal bridge is flush with the surrounding path. A low parapet leaves the crossing open.
  mesh.box(182,-.22,-20,40,.44,8,'9d8fa1');
  mesh.flat(182,-20,40,7.9,.032,'8c818b');
  mesh.flat(182,-20,40,.12,.038,'dfc0a1');
  for(const z of [-23.88,-16.12]){
    block(182,z,40,.23,.44,'736579');
    for(let x=164;x<=201;x+=3.7) mesh.box(x,.58,z,.09,.64,.12,'d7ad99');
    mesh.box(182,.94,z,40,.11,.15,'bb958f');
  }
  for(let z=-76;z<160;z+=4){
    const west=duindorpWestBank;
    strip(z,z+4,depth=>west(depth)-3.4,west,.014,'bdb0a1');
    strip(z,z+4,depth=>west(depth)-3.4,depth=>west(depth)-3.18,.026,'dfc2a8');
    strip(z,z+4,duindorpEastBank,depth=>duindorpEastBank(depth)+2.4,.015,'a59896');
  }
  for(const z of [-53,1,39,81,124]){
    const x=duindorpWestBank(z)-1.9;
    lamp(x,z,3.3);
    block(x-.95,z,1.12,2.6,.41,'746579');
    mesh.box(x-.95,.47,z,1.13,.13,2.73,'b57d60');
  }

  mesh.flat(159,112,19,53,.006,'829d75');
  mesh.flat(144,132,15,20,.014,'beb19a');
  for(let i=0;i<23;i++){
    const x=156+(i%4)*3.3+Math.sin(i*2),z=69+i*3.0+Math.cos(i*2)*2.1;
    if(x<duindorpWestBank(z)-3&&Math.abs(z-94)>5) tree(x,z,i);
  }
  sign('BOSJES VAN POOT',147,2.4,124,-1,'527769');
  mesh.tube([143.3,0,124],[143.3,2.1,124],.09,.065,'608177',6);
  mesh.tube([150.7,0,124],[150.7,2.1,124],.09,.065,'608177',6);
  sign('DE HOGE NOL',156,2.3,48,-1,'5d7967');
  mesh.tube([156,0,48],[156,2.25,48],.10,.075,'5d706b',6);
  sign('NIEBOERWEG',100,2.45,162,-1,'4c6578');
  mesh.tube([100,0,162],[100,2.2,162],.10,.07,'6b616c',6);

  // A timber path follows the dunes and makes the rail and kicker easy to approach in a straight line.
  mesh.flat(28,46,6.4,198,.124,'a07f70');
  for(let z=-52;z<145;z+=.53) mesh.flat(28,z,6.36,.055,.132,'bc9482');
  for(const x of [24.9,31.1]) mesh.flat(x,46,.115,198,.137,'d4b18e');
  rail('duindorp-dune-rail',[28,.68,73],[28,.68,62],'93d4c6');
  const {x,z,w,d,h}=duindorpKicker,left=x-w/2,right=x+w/2,foot=z+d/2,lip=z-d/2;
  mesh.quad([left,.135,foot],[left,.135+h,lip],[right,.135+h,lip],[right,.135,foot],'679592');
  mesh.tri([left,.135,foot],[left,.135,lip],[left,.135+h,lip],'496e75');
  mesh.tri([right,.135,foot],[right,.135+h,lip],[right,.135,lip],'4f7881');
  mesh.quad([left,.135,lip],[right,.135,lip],[right,.135+h,lip],[left,.135+h,lip],'4f7881');
  for(let i=1;i<4;i++){
    const p=z-i*.52,y=.145+h*(foot-p)/d;
    mesh.quad([x-.76,y,p],[x,y+.05,p-.36],[x+.76,y,p],[x,y,p+.12],'efd59e',0,true);
  }
  sign('WESTDUINPARK',24.3,2.2,105,-1,'577c72');
  sign('SPEELDUIN',23.8,2.05,29,1,'8f675e');
  for(const patch of [105,29]) mesh.tube([22.8,surface(22.8,patch),patch],[22.8,2.1,patch],.095,.079,'826b61',6);
  for(let i=0;i<49;i++){
    const x=7+(i%5)*3.1+Math.sin(i*.72),z=-78+i*5.2;
    if(i%4===1&&x>15){tree(x,z,i);continue;}
    const y=surface(x,z);
    for(let blade=-1;blade<=1;blade++){
      const xx=x+blade*.15,length=.35+.26*Math.sin(i+blade)**2;
      mesh.tri([xx-.08,y,z],[xx+blade*.25,y+length,z+.23],[xx+.1,y,z],'8c935d',0,true);
    }
  }
  for(let z=-48;z<=143;z+=24){lamp(32.4,z,2.86);lamp(145.5,z,3.65);}

  if(linked){
    const geometry={mesh,solids,rails,lamps};
    addCanalLoop(geometry,surface);
    addStatenkwartier(geometry,surface);
    addWorldForum(geometry,surface);
  }

  return {
    duindorp:true,duindorpSpawn:duindorpSpots.harbor.spawn,mesh,shadows,lightPools,lamps,murals:[],rails,
    ramps:linked?[duindorpKicker,...canalLoopRamps,...statenRamps,...forumRamps]:[duindorpKicker],
    surface,dry,pier:none,bridge,harbor:none,bowlAt:none,bowlSpot:none,pumpTrack:none,
    district:()=>1,
    nearbySolids:(x,z)=>solids.filter(s=>Math.abs(x-s.x)<s.w/2+1&&Math.abs(z-s.z)<s.d/2+1),
    cameraSolids:()=>solids,
    place(x,z){
      const inlandPlace=linked&&(forumPlace(x,z)||statenPlace(x,z)||canalLoopPlace(x,z));
      if(inlandPlace) return inlandPlace;
      if(z< -61&&x>39) return 'Havenkade';
      if(x>162) return 'Verversingskanaal';
      if(z>148&&x>36) return 'Nieboerweg';
      if(x>139&&z>65) return 'Bosjes van Poot';
      if(x>141&&Math.abs(z-48)<11) return 'De Hoge Nol';
      if(x<39) return z<48&&z> -4?"'t Speelduin":'Westduinpark';
      return Math.abs(z-48)<10?'Tesselsestraat':'Woonstraten';
    }
  };
}
