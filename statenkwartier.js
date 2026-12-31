'use strict';

const statenBounds={left:218,right:548,north:54,south:168};
const statenPlaza={left:431,right:548,north:94,south:151};
const statenLandmarks={kunst:{x:482,z:76},museon:{x:501,z:154},dome:{x:532,z:151}};
const statenMuseumViews={kunst:[482,110],museon:[512,137]};
const statenSpots={
  fred:{name:'Frederik Hendriklaan',spawn:{x:310,z:88,heading:Math.PI/2}},
  museum:{name:'Museumplaza',spawn:{x:453,z:119,heading:Math.PI/2}}
};
const statenRoute=[
  [222,74],[225,79.8],[242,79.8],[258,79.8],[273,80],[292,83],
  [323,91],[355,99],[390,104],[423,109],[447,116],[466,116]
];
const statenKicker={x:509,z:126,w:5,d:8,h:1.04,dir:-1};
const statenRamps=[statenKicker];
const statenManualPad={left:459,right:477,north:134,south:139,height:.26,rise:2.2};
const statenStairs={start:500.59,z:104.1,depth:5.2,tread:1.12,rise:.17,count:4,platform:4.54};

function statenGround(x,z){
  return x>258&&x<=statenBounds.right&&z>=statenBounds.north&&z<=statenBounds.south;
}

function statenRampHeight(x,z){
  const ramp=statenKicker;
  const rise=(ramp.z+ramp.d/2-z)/ramp.d;
  if(Math.abs(x-ramp.x)<=ramp.w/2&&rise>=0&&rise<=1) return rise*ramp.h;
  const pad=statenManualPad;
  if(x>=pad.left&&x<=pad.right&&z>=pad.north&&z<=pad.south){
    return Math.min(1,(x-pad.left)/pad.rise,(pad.right-x)/pad.rise)*pad.height;
  }
  const steps=statenStairs,distance=x-steps.start;
  if(distance>=0&&distance<=steps.count*steps.tread+steps.platform&&Math.abs(z-steps.z)<=steps.depth/2){
    return Math.min(steps.count,1+Math.floor(distance/steps.tread))*steps.rise;
  }
  return 0;
}

function statenPlace(x,z){
  if(!statenGround(x,z)) return null;
  if(x>=458&&x<=504&&z>=90&&z<=113) return 'Kunstmuseum';
  if(x>=496&&z>=135) return 'Museon-Omniversum';
  return x>=statenPlaza.left?'Museumplaza':'Frederik Hendriklaan';
}

function addStatenkwartier({mesh,solids,rails,lamps},surface){
  const ground='a7a483', paving='c3b0a7', lane='787684', routePaint='90d5f3';
  const rect=(left,right,north,south,y,color)=>{
    mesh.flat((left+right)/2,(north+south)/2,right-left,south-north,y,color);
  };
  const block=(x,z,w,d,h,color,base=0)=>{
    mesh.box(x,base+h/2,z,w,h,d,color);
    solids.push({x,z,w,d,base,top:base+h});
  };
  const rail=(name,from,to,color)=>{
    mesh.tube(from,to,.061,.061,color,7);
    for(const t of [.06,.43,.75,.95]){
      const [x,y,z]=from.map((coordinate,i)=>lerp(coordinate,to[i],t));
      mesh.tube([x,surface(x,z)+.02,z],[x,y,z],.05,.045,'555672',5);
    }
    rails.push(makeRail([from,to],name));
  };
  const lamp=(x,z)=>{
    const y=surface(x,z);
    mesh.tube([x,y,z],[x,y+3.75,z],.079,.054,'4e5068',6);
    mesh.box(x,y+3.74,z,.53,.15,.32,'545371');
    mesh.box(x,y+3.64,z,.40,.09,.25,'ffce92');
    lamps.push([x,y+3.54,z]);
  };
  const tree=(x,z,index)=>{
    const h=2.85+(index%3)*.51;
    mesh.tube([x,.07,z],[x+.09,h,z],.115,.079,'7b594a',5);
    mesh.ellipsoid(x+.07,h+.45,z,1.42,1.58,1.24,index%2?'81a47e':'779181',8,5);
    mesh.ellipsoid(x+.48,h+.55,z+.44,.9,1.2,.89,index%2?'789379':'87aa81',7,4);
    solids.push({x,z,w:.245,d:.245,base:0,top:h});
  };
  const sign=(label,x,z,facingX,facingZ,color='3c627d',y=2.88,posts=true)=>{
    const cell=.115,span=(label.length*4-1)*cell;
    const at=(a,b,depth)=>[x+a*facingZ+depth*facingX,y+b,z-a*facingX+depth*facingZ];
    mesh.box(x,y,z,span+.56,1.01,.18,color,Math.atan2(facingX,facingZ));
    mesh.tube(at(-span/2-.23,-.38,.096),at(span/2+.23,-.38,.096),.025,.025,routePaint,4);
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
        mesh.quad(at(left,top,.096),at(left,bottom,.096),at(right,bottom,.096),at(right,top,.096),'e6f4f4',0,true);
      }
    }
  };

  // The new shore neighborhood continues past the old canal edge at the same grade.
  rect(257.96,statenBounds.right,statenBounds.north,statenBounds.south,.011,ground);
  rect(263,428,56,62,.015,'8e9b7c');
  rect(261,431,151,167,.015,'899a7c');
  rect(435,547,55,61,.018,'8c9a7d');
  rect(435,547,163,168,.014,'8c9a7d');
  for(const z of [57.2,165.4]) for(let x=269;x<536;x+=13.7) tree(x,z,(x+z)|0);
  for(const z of [70,90,116,137,156]) tree(545,z,z|0);

  const parts=statenRoute.map(([x,z],i)=>{
    const [beforeX,beforeZ]=statenRoute[Math.max(0,i-1)], [afterX,afterZ]=statenRoute[Math.min(statenRoute.length-1,i+1)];
    const dx=afterX-beforeX,dz=afterZ-beforeZ,distance=Math.hypot(dx,dz);
    return {x,z,sideX:-dz/distance,sideZ:dx/distance};
  });
  const along=(point,side,y)=>[point.x+point.sideX*side,y,point.z+point.sideZ*side];
  const band=(a,b,left,right,y,color)=>{
    mesh.quad(along(a,left,y),along(b,left,y),along(b,right,y),along(a,right,y),color);
  };
  for(let i=2;i<parts.length;i++){
    const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
    if(a.x>=258&&b.x<450){
      band(a,b,-10.65,10.65,.029,paving);
      band(a,b,-6.8,6.8,.038,lane);
      band(a,b,-6.95,-6.67,.048,'e0babe');
      band(a,b,6.67,6.95,.048,'e0babe');
    }
    if(a.x>=258&&b.x<465){
      for(const side of [-1,1]) band(a,b,side*5.25-.09,side*5.25+.09,.052,routePaint);
    }
    for(let distance=4;distance<length-1.6;distance+=8){
      const nx=dx/length,nz=dz/length,x=a.x+nx*distance,z=a.z+nz*distance;
      const paint=(depth,side)=>[x+nx*depth-nz*side,.075,z+nz*depth+nx*side];
      mesh.quad(paint(.95,0),paint(-.46,-.57),paint(-.24,0),paint(-.46,.57),routePaint,0,true);
    }
  }
  rect(352.7,365.5,65,136,.033,'837e88');
  for(const x of [348.2,369.3]) for(let z=93.7;z<104.2;z+=1.38){
    rect(x-.82,x+.82,z,z+.43,.054,'f2d5a5');
  }

  // Narrow storefronts keep both skating lanes open along De Fred.
  const brick=['b77d76','bb8172','cf9b80','b27b7b','d6a987','c78d76'];
  const storefront=['658390','8e656e','5e7685','9a756e','77738a'];
  function house(x,z,front,index){
    const width=8.3,depth=8.2,h=5.1+(index%4)*.26;
    const color=brick[index%brick.length],face=z+front*depth/2,peak=h+1.5;
    block(x,z,width,depth,h,color);
    mesh.quad([x-4.32,h,z-depth/2-.14],[x+4.32,h,z-depth/2-.14],[x+4.32,peak,z],[x-4.32,peak,z],'66596f');
    mesh.quad([x-4.32,peak,z],[x+4.32,peak,z],[x+4.32,h,z+depth/2+.14],[x-4.32,h,z+depth/2+.14],'786478');
    for(const side of [-1,1]) mesh.tri([x+side*width/2,h,z-depth/2],[x+side*width/2,peak,z],[x+side*width/2,h,z+depth/2],color);
    mesh.box(x,h-.16,face+front*.045,width+.18,.22,.21,'ebc9a8');
    mesh.box(x,2.55,face+front*.068,width,.18,.23,'c99a92');
    for(const dx of [-2.64,0,2.64]){
      mesh.box(x+dx,3.98,face+front*.035,1.53,1.72,.13,'eac4aa');
      mesh.box(x+dx,4.0,face+front*.112,1.26,1.41,.03,index%3?'516579':'819597');
      mesh.box(x+dx,3.82,face+front*.129,1.27,.064,.035,'e7c7b1');
      mesh.box(x+dx,4.06,face+front*.129,.058,1.34,.033,'e7c7b1');
    }
    if(index%3===1){
      mesh.box(x-.45,1.28,face+front*.12,5.63,2.07,.22,storefront[index%storefront.length]);
      for(const dx of [-2.04,-.31,1.41]){
        mesh.box(x+dx,1.28,face+front*.243,1.4,1.72,.044,dx<0?'b1a99c':'6d8190');
        mesh.box(x+dx,.51,face+front*.27,1.42,.09,.08,'d9b3a5');
      }
      const awning=(dx,distance,y)=>[x+dx,y,face+front*distance];
      for(let stripe=0;stripe<8;stripe++){
        const left=-3+stripe*.68,right=left+.68;
        mesh.quad(awning(left,.25,2.36),awning(left,1.53,2.07),awning(right,1.53,2.07),awning(right,.25,2.36),
          stripe%2?'f3c4a4':storefront[index%storefront.length]);
      }
    }else{
      mesh.box(x-2.08,1.09,face+front*.08,1.22,2.18,.16,storefront[index%storefront.length]);
      for(const dx of [.65,2.59]){
        mesh.box(x+dx,1.5,face+front*.077,1.58,1.56,.17,'f0c4aa');
        mesh.box(x+dx,1.5,face+front*.181,1.31,1.34,.037,'5e7183');
      }
    }
    if(index%4===0) mesh.box(x+2,h+1.24,z-.55,.66,1.35,.68,'a77974');
  }
  function streetCenter(x){
    const i=statenRoute.findIndex(([endX])=>endX>=x);
    const [x0,z0]=statenRoute[i-1],[x1,z1]=statenRoute[i];
    return lerp(z0,z1,(x-x0)/(x1-x0));
  }
  for(const [index,x] of [274,284,296,307,319,331,343,374,385,397,408,420].entries()){
    const z=streetCenter(x);
    house(x,z-17.5,1,index);
    house(x-1.1,z+18.6,-1,index+5);
    if(index%2===0){
      lamp(x+.7,z-9.48);
      tree(x-2.1,z+11.8,index);
    }
  }
  for(const [x,z] of [[292,144],[312,150],[373,151],[396,147],[412,147]]){
    block(x,z,11,9,4.5,'a67e7d');
    mesh.box(x,4.7,z,11.4,.4,9.5,'766e7c');
  }
  sign('FREDERIK HENDRIKLAAN',268,74,-1,0);
  sign('MUSEUMPLAZA',416,101,-1,0);
  sign('GEUZENKWARTIER',269,86,1,0);

  // Open plaza between the museum fronts, with painted approaches clear of the main line.
  const {left,right,north,south}=statenPlaza;
  rect(left,right,north,south,.025,'c6a9a8');
  for(let x=left+.8;x<right;x+=2.8) rect(x,x+.043,north,south,.031,'ae94a0');
  for(let z=north+.64;z<south;z+=2.8) rect(left,right,z,z+.043,.031,'ae94a0');
  rect(437,465,112.8,119.35,.048,'aa9cad');
  rect(438,466,113,113.18,.055,routePaint);
  rect(438,466,119.12,119.30,.055,routePaint);
  for(const x of [450,459]) mesh.quad([x+1,.060,116],[x-.5,.060,115.30],[x-.25,.060,116],
    [x-.5,.060,116.70],routePaint,0,true);

  // Golden brick, layered roof shapes, and a glazed center entrance recall Berlage's museum.
  const ochre='c4976e', sandstone='dfad78', roof='5c716e';
  block(481,76,45,32,8.0,ochre);
  block(454.75,77,11.5,28,6.2,'cda175');
  block(508,77,12,30,7.0,'caa079');
  block(481,72.5,18,16,2.05,sandstone,8);
  block(506,72,5.2,5.5,6.6,'b78964',7);
  mesh.box(506,13.72,72,5.6,.24,5.9,roof);
  mesh.box(481,10.18,72.5,18.55,.27,16.45,roof);
  mesh.box(481,8.16,76,45.55,.24,32.4,roof);
  mesh.box(454.75,6.35,77,11.9,.26,28.5,roof);
  mesh.box(508,7.15,77,12.42,.26,30.45,roof);
  rect(459.5,502.5,92,95.35,.042,'b9978c');
  for(const x of [462.4,466.9,471.4,491.2,495.7,500.2]){
    mesh.box(x,4.75,92.038,2.74,2.72,.12,'deae82');
    mesh.box(x,4.75,92.113,2.40,2.40,.035,'46566c');
    mesh.box(x,4.63,92.136,2.44,.095,.023,'cc9e83');
    for(const dx of [-.75,0,.75]) mesh.box(x+dx,4.75,92.139,.083,2.40,.024,'cc9e83');
  }
  for(const y of [2.4,6.78]) mesh.box(481,y,92.035,45.1,.128,.145,'dfa97b');
  mesh.box(481.5,1.61,93.08,8.0,3.22,.19,'546776');
  for(const x of [478.25,480.15,482.10,484.0]) mesh.box(x,1.61,93.18,.095,3.22,.055,'c6ae9c');
  mesh.box(481.5,3.35,93.92,9.2,.27,3.15,'788577');
  for(const x of [477.62,485.35]) block(x,94.82,.20,.21,3.28,'b99a72');
  sign('KUNSTMUSEUM',481.5,93.63,0,1,'916a5c',6.82,false);
  const pools=[{x:466.4,w:10.4},{x:496.2,w:10.4}];
  for(const {x,w} of pools){
    block(x,98.2,w,5.5,.38,'7a9e9c');
    mesh.flat(x,98.2,w-.56,4.98,.389,'84b6b9');
    for(const side of [-1,1]) mesh.box(x,.385,98.2+side*2.65,w,.13,.2,'e6c6af');
    for(const y of [-1.4,0,1.4]) mesh.flat(x,98.2+y,w-1.8,.065,.393,'b3d2c8');
  }

  // Museon glazing and a glazed entry wing frame the adjacent projection dome.
  block(501,156,41,20,5.08,'c2b8a9');
  block(497,156.85,27.7,15.2,1.06,'b8c5c0',5.08);
  mesh.box(501,5.18,156,41.55,.24,20.45,'657f83');
  mesh.box(497,6.24,156.85,28.2,.20,15.7,'6b878d');
  for(let i=0;i<9;i++){
    const x=483.3+i*4.34;
    mesh.box(x,2.63,145.92,3.86,3.82,.17,i%3?'5e8791':'6d98a2');
    mesh.box(x,2.04,145.815,3.86,.13,.05,'d0ccc4');
    mesh.box(x+.87,2.65,145.814,.14,3.78,.054,'cbd0c5');
    mesh.box(x,1.3,145.79,3.86,.27,.15,'537581');
  }
  mesh.box(505.5,3.41,144.75,12.45,.27,3.3,'708991');
  for(const x of [499.8,511.45]) block(x,143.43,.17,.22,3.37,'879b99');
  sign('MUSEON OMNIVERSUM',502,145.67,0,-1,'406c76',4.28,false);
  const dome=statenLandmarks.dome, radius=11.4, baseY=2.9;
  block(dome.x,dome.z,22.3,21.8,baseY,'899c9e');
  mesh.tube([dome.x,baseY-.28,dome.z],[dome.x,baseY+.06,dome.z],11.53,11.53,'5f7c89',22);
  const domePoint=(step,ring)=>{
    const azimuth=step*tau/22, phi=ring*Math.PI/12;
    const r=radius*Math.cos(phi);
    return [dome.x+r*Math.cos(azimuth),baseY+10.7*Math.sin(phi),dome.z+r*Math.sin(azimuth)];
  };
  for(let ring=0;ring<6;ring++) for(let segment=0;segment<22;segment++){
    const color=(segment+ring)%5===0?'cedad6':ring<2?'bbcbd0':'d7ddd4';
    const a=domePoint(segment,ring),b=domePoint(segment,ring+1),c=domePoint(segment+1,ring+1),d=domePoint(segment+1,ring);
    if(ring===5) mesh.tri(a,b,d,color);
    else mesh.quad(a,b,c,d,color);
  }
  mesh.box(dome.x,1.33,dome.z-11.02,6.15,2.65,.30,'5d7b87');
  mesh.box(dome.x,2.81,dome.z-11.15,7.35,.21,1.9,'9baeb0');
  sign('OMNIVERSUM',dome.x,dome.z-11.22,0,-1,'426e82',2.24,false);

  // Long straight rails and a low manual pad sit beside the thoroughfare.
  rail('staten-plaza-ledge',[468,.51,126],[488,.51,126],'82dad5');
  block(478.4,126,17.1,1.36,.40,'9a7b94');
  rail('staten-plaza-handrail',[478,.74,112],[493,.74,112],'e8b288');
  const pad=statenManualPad;
  const padPoint=(x,z)=>[x,statenRampHeight(x,z)+.036,z];
  const padBreaks=[pad.left,pad.left+pad.rise,pad.right-pad.rise,pad.right];
  for(let i=1;i<padBreaks.length;i++){
    const a=padBreaks[i-1],b=padBreaks[i];
    mesh.quad(padPoint(a,pad.north),padPoint(a,pad.south),padPoint(b,pad.south),padPoint(b,pad.north),
      i===2?'839ba2':'96afb1');
    for(const z of [pad.north,pad.south]) mesh.quad([a,.031,z],[b,.031,z],padPoint(b,z),padPoint(a,z),'73778c');
  }
  rail('staten-manual-ledge',[462,.54,139],[473.5,.54,139],'ddb294');

  // The steps run across the square; their handrail follows the descending edge.
  const steps=statenStairs;
  for(let step=0;step<steps.count;step++){
    const height=(step+1)*steps.rise;
    mesh.box(steps.start+(step+.5)*steps.tread,height/2,steps.z,steps.tread,height,steps.depth,
      step%2?'b68d96':'c49ca0');
  }
  const stepHeight=steps.count*steps.rise;
  mesh.box(steps.start+steps.count*steps.tread+steps.platform/2,stepHeight/2,steps.z,
    steps.platform,stepHeight,steps.depth,'c49ca0');
  rail('staten-stair-handrail',[500.45,.57,105.95],[506.9,1.20,105.95],'edaa84');

  const ramp=statenKicker,west=ramp.x-ramp.w/2,east=ramp.x+ramp.w/2,lip=ramp.z-ramp.d/2,foot=ramp.z+ramp.d/2;
  mesh.quad([west,.033,foot],[west,ramp.h+.033,lip],[east,ramp.h+.033,lip],[east,.033,foot],'668e99');
  mesh.tri([west,.033,foot],[west,.033,lip],[west,ramp.h+.033,lip],'547284');
  mesh.tri([east,.033,foot],[east,ramp.h+.033,lip],[east,.033,lip],'547284');
  mesh.quad([west,.033,lip],[east,.033,lip],[east,ramp.h+.033,lip],[west,ramp.h+.033,lip],'4a687d');
  for(const z of [124.8,127.1,129.15]) mesh.flat(ramp.x,z,ramp.w-.6,.095,statenRampHeight(ramp.x,z)+.046,routePaint);

  // Seating and an original abstract sculpture sit outside the fast lines.
  for(const [x,z] of [[441.5,103.3],[445.2,139],[487.2,139.9],[531.85,116]]){
    mesh.box(x,.46,z,3.08,.14,.76,'c4957a');
    for(const side of [-1,1]) block(x+side*1.12,z,.18,.59,.39,'626077');
  }
  for(const [i,[x,z]] of [[437,99],[438,143],[454,141],[481,140.8],[517.3,99],[538,130]].entries()){
    block(x,z,1.62,1.62,.24,'9c8592');
    tree(x,z,i);
  }
  for(const [x,z] of [[439,109],[439,131],[473,108],[494,134],[519,109],[530,131]]) lamp(x,z);
  block(531,104.7,4.9,4.9,.53,'a98d9b');
  mesh.tube([531,.55,104.7],[530.38,4.16,105.35],.34,.19,'d39b8d',5);
  mesh.tube([531,.57,104.7],[532.66,3.10,104.10],.27,.17,'81bbbf',5);
  mesh.ellipsoid(530.38,4.16,105.35,.43,.43,.43,'e1c4a1',7,4);
}
