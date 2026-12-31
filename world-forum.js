'use strict';

const forumBounds={left:258,right:574,north:-7,south:168};
const forumPlaza={left:469,right:557,north:13,south:51};
const forumLandmark={x:514,z:5};
const forumStart={x:453,z:119,heading:Math.PI/2};
const forumSpots={forum:{name:'World Forum Plaza',spawn:{x:526,z:24,heading:-Math.PI/2}}};
const forumRoute=[
  [453,119],[466,119],[495,119],[516,117],[540,121],[551,119],
  [556,112],[556,87],[556,60],[554,39],[548,29],[533,24],
  [507,24],[478,24],[450,24],[420,24],[390,24],[372,24],
  [362,32],[359,44],[359,65],[359,87],[363,98],[378,101],
  [390,104],[423,109],[447,116],[453,119]
];
const forumGateNames={5:'Johan de Wittlaan',11:'World Forum Plaza',13:'Statenlaan',21:'Frederik Hendriklaan',26:'Museumplaza'};
const forumGates=forumRoute.slice(1).map(([x,z],index)=>{
  const [fromX,fromZ]=forumRoute[index];
  const straight=x===556||z===24;
  return {x,z,heading:Math.atan2(x-fromX,fromZ-z),radius:straight?4.7:3.8,
    ...(forumGateNames[index]?{name:forumGateNames[index]}:{}),
    ...(index===forumRoute.length-2?{finishLine:true}:{})};
});
const forumKicker={x:544,z:39,w:5,d:8,h:.94,dir:-1};
const forumManualPad={left:477,right:497,north:30.4,south:34.8,height:.24,rise:2.5};
const forumRamps=[forumKicker];

function forumGround(x,z){
  return x>forumBounds.left&&x<=forumBounds.right&&z>=forumBounds.north&&
    (z<54||(x>548&&z<=forumBounds.south));
}

function forumRampHeight(x,z){
  const ramp=forumKicker, rise=(ramp.z+ramp.d/2-z)/ramp.d;
  if(Math.abs(x-ramp.x)<=ramp.w/2&&rise>=0&&rise<=1) return rise*ramp.h;
  const pad=forumManualPad;
  if(x>=pad.left&&x<=pad.right&&z>=pad.north&&z<=pad.south){
    return Math.min(1,(x-pad.left)/pad.rise,(pad.right-x)/pad.rise)*pad.height;
  }
  return 0;
}

function forumPlace(x,z){
  if(!forumGround(x,z)) return null;
  if(z<54&&x>=forumPlaza.left) return 'World Forum Plaza';
  if(z>=54) return 'Johan de Wittlaan';
  return 'Statenlaan';
}

function addWorldForum({mesh,solids,rails,lamps},surface){
  const base='a7aa92', paving='b9b0ad', road='767788', paint='cbb8f2';
  const rect=(left,right,north,south,y,color)=>{
    mesh.flat((left+right)/2,(north+south)/2,right-left,south-north,y,color);
  };
  const boxSolid=(x,z,w,d,h,color,baseY=0)=>{
    mesh.box(x,baseY+h/2,z,w,h,d,color);
    solids.push({x,z,w,d,base:baseY,top:baseY+h});
  };
  const rail=(name,from,to,color)=>{
    mesh.tube(from,to,.062,.062,color,7);
    for(const t of [.06,.34,.68,.94]){
      const [x,y,z]=from.map((coordinate,i)=>lerp(coordinate,to[i],t));
      mesh.tube([x,surface(x,z)+.02,z],[x,y,z],.05,.043,'58586c',5);
    }
    rails.push(makeRail([from,to],name));
  };
  const lamp=(x,z)=>{
    const y=surface(x,z);
    mesh.tube([x,y,z],[x,y+3.7,z],.082,.054,'57586d',6);
    mesh.box(x,y+3.73,z,.51,.14,.31,'55536e');
    mesh.box(x,y+3.62,z,.40,.09,.26,'ffcf9c');
    lamps.push([x,y+3.53,z]);
  };
  const tree=(x,z,index)=>{
    const h=2.75+(index%3)*.42;
    mesh.tube([x,.04,z],[x+.09,h,z],.117,.082,'795f57',5);
    mesh.ellipsoid(x+.08,h+.37,z,1.27,1.37,1.16,index%2?'85a18a':'718e82',8,5);
    mesh.ellipsoid(x+.54,h+.44,z+.34,.81,1.01,.75,index%3?'86a18b':'98ad83',7,4);
    solids.push({x,z,w:.245,d:.245,base:0,top:h});
  };
  const sign=(label,x,z,facingX,facingZ,color='5d597c',y=2.78,posts=true)=>{
    const cell=.115,span=(label.length*4-1)*cell;
    const at=(a,b,depth)=>[x+a*facingZ+depth*facingX,y+b,z-a*facingX+depth*facingZ];
    mesh.box(x,y,z,span+.56,1.01,.18,color,Math.atan2(facingX,facingZ));
    mesh.tube(at(-span/2-.23,-.38,.096),at(span/2+.23,-.38,.096),.025,.025,paint,4);
    if(posts) for(const side of [-.35,.35]){
      const top=at(side*span,-.31,0),foot=[top[0],surface(top[0],top[2]),top[2]];
      mesh.tube(foot,top,.061,.055,'4e5268',5);
    }
    for(let i=0;i<label.length;i++){
      const glyph=signLetters[label[i]];
      if(!glyph) continue;
      for(let row=0;row<5;row++) for(let col=0;col<3;col++){
        if(glyph[row][col]==='0') continue;
        const left=-span/2+(i*4+col)*cell,top=(2.65-row)*cell,right=left+.88*cell,bottom=top-.88*cell;
        mesh.quad(at(left,top,.096),at(left,bottom,.096),at(right,bottom,.096),at(right,top,.096),'ede8fa',0,true);
      }
    }
  };

  // The new north-side streets and the eastern crossing continue at the old ground grade.
  rect(forumBounds.left,forumBounds.right,forumBounds.north,54,.012,base);
  rect(548,forumBounds.right,54,forumBounds.south,.012,base);
  rect(264,466,-5,2,.017,'829b89');
  rect(263,348,48.5,53,.018,'879d88');
  rect(558.9,574,56,168,.016,'8c9c8b');
  rect(forumPlaza.left,forumPlaza.right,forumPlaza.north,forumPlaza.south,.024,'c4b8b8');
  for(let x=forumPlaza.left+.7;x<forumPlaza.right;x+=3.1){
    rect(x,x+.036,forumPlaza.north,forumPlaza.south,.029,'aca0af');
  }
  for(let z=forumPlaza.north+.8;z<forumPlaza.south;z+=3.1){
    rect(forumPlaza.left,forumPlaza.right,z,z+.036,.029,'aca0af');
  }

  // Draw full roads on the new sections. The shared Museumplaza and De Fred legs retain their previous paving.
  const parts=forumRoute.map(([x,z],index)=>{
    const before=forumRoute[Math.max(0,index-1)], after=forumRoute[Math.min(forumRoute.length-1,index+1)];
    const dx=after[0]-before[0],dz=after[1]-before[1],length=Math.hypot(dx,dz);
    return {x,z,sideX:-dz/length,sideZ:dx/length};
  });
  const along=(point,side,y)=>[point.x+point.sideX*side,y,point.z+point.sideZ*side];
  const band=(a,b,left,right,y,color)=>mesh.quad(along(a,left,y),along(b,left,y),along(b,right,y),along(a,right,y),color);
  for(let i=1;i<parts.length;i++){
    const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
    const newRoad=i>=6&&i<=21;
    const plaza=a.z<=29&&b.z<=29&&a.x>=469&&b.x>=469;
    if(newRoad&&!plaza){
      band(a,b,-7.3,7.3,.032,paving);
      band(a,b,-5.35,5.35,.045,road);
      for(const side of [-1,1]) band(a,b,side*5.45-.08,side*5.45+.08,.052,'dbbfc3');
    }
    if(i<=22){
      for(const side of [-1,1]) band(a,b,side*3.2-.075,side*3.2+.075,.084,paint);
    }
    for(let distance=3.0;distance<length-.9;distance+=8){
      const nx=dx/length,nz=dz/length,x=a.x+nx*distance,z=a.z+nz*distance;
      const offset=i>22?1.6:0;
      const mark=(depth,side)=>[x+nx*depth-nz*(side+offset),.089,z+nz*depth+nx*(side+offset)];
      mesh.quad(mark(.92,0),mark(-.47,-.54),mark(-.25,0),mark(-.47,.54),paint,0,true);
    }
  }
  rect(353.2,364.8,54,71,.034,road);
  for(const z of [49,67]) for(let x=353.8;x<364.8;x+=1.38){
    rect(x,x+.53,z-.34,z+.34,.067,'e9d8bd');
  }

  // A glazed conference building is the visual anchor of the open square.
  boxSolid(514,3,44,19.5,8.0,'b2b1ad');
  boxSolid(483.5,5,15,16,5.8,'b8aeb0');
  boxSolid(547,2.4,19,17.5,6.8,'969fae');
  mesh.box(514,8.27,3,45.2,.52,20.3,'656e86');
  mesh.box(483.5,5.99,5,15.8,.33,16.9,'797284');
  mesh.box(547,7.00,2.4,19.7,.35,18.3,'69758c');
  boxSolid(504,-.3,17,11.8,1.6,'959bb0',8);
  mesh.box(504,9.78,-.3,17.55,.29,12.25,'686d87');
  const front=12.78;
  for(let i=0;i<10;i++){
    const x=494+i*4.42;
    mesh.box(x,4.14,front,4.08,5.98,.17,i%3?'607f99':'7494a7');
    for(const y of [2.4,5.6]) mesh.box(x,y,front+.10,4.13,.11,.08,'b4c3c4');
    mesh.box(x-.93,4.12,front+.1,.12,6.02,.08,'abbfc5');
  }
  for(const x of [492.1,503,514,525.05,535.86]){
    mesh.box(x,4.04,front+.14,.29,6.54,.21,'d1cdc2');
  }
  mesh.box(514,2.55,14.22,17.4,.42,4.8,'75839a');
  mesh.box(514,2.83,13.1,17.8,.17,3.8,'a8abb7');
  for(const x of [506.24,521.76]) boxSolid(x,16.21,.26,.26,2.37,'8d959f');
  for(const x of [509.2,512.4,515.6,518.8]) mesh.box(x,1.07,front+.22,3.0,2.14,.20,'4b6c85');
  sign('WORLD FORUM',514,13.05,0,1,'53617e',7.23,false);
  for(const x of [478.5,483.5,488.5]){
    mesh.box(x,2.91,13.04,3.44,3.45,.16,'678697');
    mesh.box(x,2.91,13.14,.10,3.48,.06,'d3c8b9');
  }
  for(const x of [539,544.4,549.8,555.2]){
    mesh.box(x,3.48,11.18,4.42,3.96,.14,'728c9d');
    mesh.box(x,4.0,11.28,4.48,.095,.075,'c2c6c3');
  }
  for(const [x,z,height,color] of [[566,0,14.5,'a4a8b7'],[466,1.5,9.8,'b49aa5']]){
    boxSolid(x,z,11.5,10.5,height,color);
    for(let y=1.8;y<height-.4;y+=2.05) for(const dx of [-3.65,0,3.65]){
      mesh.box(x+dx,y,z+5.28,2.64,1.25,.13,'647f94');
    }
    mesh.box(x,height+.15,z,12.05,.3,11,'706e88');
  }
  for(const x of [480,485,542,547]){
    const height=6.2;
    mesh.tube([x,0,16.7],[x,height,16.7],.055,.046,'627084',5);
    mesh.quad([x,height,16.7],[x,height-.68,16.7],[x+1.15,height-.72,16.7],[x+1.15,height-.04,16.7],
      x%2?'c4a8e3':'91cbd6',0,true);
  }

  // Statenlaan is lined by mixed storefronts on either side of the purple street.
  const brick=['b78983','bd9483','cfaa87','b497a0','aa8d8a','d2b292'];
  function house(x,z,front,index){
    const width=9.6,depth=9.3,h=4.8+(index%4)*.36,face=z+front*depth/2,peak=h+1.35;
    const color=brick[index%brick.length];
    boxSolid(x,z,width,depth,h,color);
    mesh.quad([x-5,h,z-4.85],[x+5,h,z-4.85],[x+5,peak,z],[x-5,peak,z],'6c6074');
    mesh.quad([x-5,peak,z],[x+5,peak,z],[x+5,h,z+4.85],[x-5,h,z+4.85],'816e80');
    for(const side of [-1,1]) mesh.tri([x+side*width/2,h,z-depth/2],[x+side*width/2,peak,z],[x+side*width/2,h,z+depth/2],color);
    mesh.box(x,h-.16,face+front*.05,width+.17,.20,.21,'dfc8b4');
    mesh.box(x,2.5,face+front*.04,width,.18,.18,'ceb2af');
    for(const dx of [-3.0,0,3.0]){
      mesh.box(x+dx,h-1.42,face+front*.04,1.6,1.75,.12,'e6c6ab');
      mesh.box(x+dx,h-1.42,face+front*.12,1.36,1.44,.04,'657c94');
      mesh.box(x+dx,h-1.5,face+front*.147,1.36,.055,.043,'d5c9bf');
    }
    if(index%3===0){
      mesh.box(x-1.0,1.18,face+front*.10,6.3,1.95,.17,'73879a');
      for(const dx of [-3.0,-.8,1.5]) mesh.box(x+dx,1.18,face+front*.20,1.75,1.60,.04,'b1aab8');
      for(let stripe=0;stripe<8;stripe++){
        const left=x-3.8+stripe*.71,right=left+.71;
        mesh.quad([left,2.15,face+front*.18],[left,1.90,face+front*1.35],
          [right,1.90,face+front*1.35],[right,2.15,face+front*.18],stripe%2?'e2c6a9':'8b94bc');
      }
    }else{
      mesh.box(x-2.65,1.08,face+front*.06,1.32,2.16,.145,'5c7189');
      for(const dx of [.20,2.96]){
        mesh.box(x+dx,1.46,face+front*.055,1.66,1.58,.15,'d9b8a5');
        mesh.box(x+dx,1.46,face+front*.14,1.42,1.33,.034,'6f8294');
      }
    }
  }
  for(const [i,x] of [374,386,398,410,422,434,446,458].entries()){
    house(x,6.5,1,i);
    if(x>=382) house(x,43.2,-1,i+5);
  }
  for(const [i,[x,z]] of [[273,11],[286,11],[299,11],[312,11],[325,11],[338,11],
    [278,38],[291,38],[304,38],[317,38],[330,38],[342,38]].entries()){
    house(x,z,z<24?1:-1,i+2);
  }
  rect(263,351,20,28,.032,road);
  for(let x=270;x<350;x+=17) rect(x,x+6,23.91,24.09,.043,'e1c4be');
  for(const [i,[x,z]] of [[272,5],[297,5],[326,5],[348,7],[274,46],[302,46],[327,46],
    [387,34],[410,34],[435,34],[458,34],[480,47],[508,48],[552,49],
    [570,53],[570,73],[570,96],[570,119],[570,147],[566,164]].entries()) tree(x,z,i);
  for(const [x,z] of [[282,18],[318,29],[346,19],[383,17],[406,31],[430,17],[454,31],
    [470,18],[477,48],[511,18],[534,18],[546,48],[565,43],[565,66],[565,91],[565,115],[565,144]]) lamp(x,z);

  // The skate line sits at the south side of the square, away from arrivals and exits.
  rail('forum-plaza-ledge',[476,.56,38],[497,.56,38],'9cdee8');
  boxSolid(486.5,38,18.7,1.55,.38,'a49fc0');
  mesh.box(486.5,.390,38,18.8,.070,1.57,'d1c5dc');
  rail('forum-plaza-handrail',[518,.68,40],[535,.68,40],'d6b4ef');
  const pad=forumManualPad;
  const profile=[pad.left,pad.left+pad.rise,pad.right-pad.rise,pad.right];
  const padPoint=(x,z)=>[x,forumRampHeight(x,z)+.033,z];
  for(let i=1;i<profile.length;i++){
    const a=profile[i-1],b=profile[i];
    mesh.quad(padPoint(a,pad.north),padPoint(a,pad.south),padPoint(b,pad.south),padPoint(b,pad.north),
      i===2?'9daebb':'b8bec8');
    for(const z of [pad.north,pad.south]) mesh.quad([a,.030,z],[b,.030,z],padPoint(b,z),padPoint(a,z),'9297ad');
  }
  const ramp=forumKicker,west=ramp.x-ramp.w/2,east=ramp.x+ramp.w/2,foot=ramp.z+ramp.d/2,lip=ramp.z-ramp.d/2;
  mesh.quad([west,.033,foot],[west,.033+ramp.h,lip],[east,.033+ramp.h,lip],[east,.033,foot],'8e9bb8');
  mesh.tri([west,.033,foot],[west,.033,lip],[west,.033+ramp.h,lip],'6f789a');
  mesh.tri([east,.033,foot],[east,.033+ramp.h,lip],[east,.033,lip],'6f789a');
  mesh.quad([west,.033,lip],[east,.033,lip],[east,.033+ramp.h,lip],[west,.033+ramp.h,lip],'6c7694');
  for(const z of [37.6,40.5,42.15]) mesh.flat(ramp.x,z,ramp.w-.55,.09,forumRampHeight(ramp.x,z)+.046,paint);
  // Low seats and an original freestanding angular sculpture define the rest area.
  for(const [x,z] of [[470.5,46],[499,47],[513,31],[548,16],[562,137]]){
    mesh.box(x,.462,z,3.25,.14,.85,'d2b7a3');
    for(const side of [-1,1]) boxSolid(x+side*1.18,z,.19,.64,.39,'73728c');
  }
  boxSolid(508,44,4.3,3.8,.48,'ac9eaf');
  const pylon=[508,.55,44];
  mesh.tube(pylon,[507.2,3.25,44.1],.32,.19,'ad8dbf',5);
  mesh.tube(pylon,[509.45,3.75,43.7],.26,.17,'8fc6d6',5);
  mesh.tube([507.2,3.25,44.1],[509.45,3.75,43.7],.19,.115,'e0bfa1',5);
  for(const [x,z,label,fx,fz] of [
    [546.2,111,'WORLD FORUM',-1,0],[564.0,76,'JOHAN DE WITTLAAN',0,1],
    [542,29,'WORLD FORUM',1,0],[472,17,'STATENLAAN',1,0],
    [365.5,48,'FREDERIK HENDRIKLAAN',0,-1],[350,65.8,'WORLD FORUM',0,1]
  ]) sign(label,x,z,fx,fz);
}
