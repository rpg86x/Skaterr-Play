'use strict';

// Historic streets west and south of the Binnenhof connect to the new Spui and Turfmarkt approach to Centraal.
const downtownBounds=[{left:900,right:1080,north:365,south:480},{left:940,right:1080,north:251,south:365},
  {left:1048,right:1080,north:180,south:251}];
const downtownStart={x:785,z:319,heading:-Math.PI/2};
const downtownConnector=[[785,319],[760,319],[744,309],[744,284],[728,282],[712,265],[700,274],[681,274],
  [667,293],[667,316],[680,333],[704,354],[715,370],[738,373],[764,373],[790,373],[816,373],
  [842,373],[872,373],[897,373],[922,373],[945,381],[966,398],[990,398],[1015,385],[1035,366],
  [1057,345],[1057,315],[1057,285],[1057,255],[1057,225],[1057,200],[1040,190],[1015,190],[990,190],[967,190]];
const downtownPath=[...downtownConnector,[952,170],[952,150],[952,120],[950,90],[936,77],[918,77],
  [899,91],[872,91],[849,103],[849,126],[849,153],[833,169],[812,174],[788,174],[760,174],[736,185],
  [728,207],[738,222],[759,222],[786,222],[813,222],[831,237],[831,256],[831,282],[831,308],[810,319],[785,319]];
const downtownNames={'681,274':'Paleis Noordeinde','667,316':'Hofkwartier','704,354':'Grote Kerk','738,373':'Grote Markt',
  '790,373':'Grote Marktstraat','966,398':'Spui','1015,385':'Turfmarkt','990,190':'Den Haag Centraal','849,126':'Malieveld','785,319':'Binnenhof'};
const downtownGates=downtownPath.slice(1).map(([x,z],i)=>{
  const [a,b]=downtownPath[i],last=i===downtownPath.length-2;
  return {x,z,heading:Math.atan2(x-a,b-z),radius:last?3.5:Math.min(4.5,Math.hypot(x-a,z-b)*.37),minY:-.35,
    ...(downtownNames[[x,z]]?{name:downtownNames[[x,z]]}:{}),...(last?{finishLine:true}:{})};
});
const downtownSpots={
  noordeinde:{name:'Paleis Noordeinde',spawn:{x:687,z:274,heading:0}},
  hofkwartier:{name:'Hofkwartier',spawn:{x:667,z:302,heading:Math.PI}},
  groteKerk:{name:'Grote Kerk',spawn:{x:699,z:370,heading:Math.atan2(22.5,29)}},
  groteMarkt:{name:'Grote Markt',spawn:{x:723,z:373,heading:Math.PI/2}},
  groteMarktstraat:{name:'Grote Marktstraat',spawn:{x:789,z:373,heading:Math.PI/2}},
  spui:{name:'Spui',spawn:{x:961,z:393,heading:Math.PI}}
};
const downtownKicker={x:949,z:405,w:5.2,d:7.5,h:1.04,dir:-1};
downtownKicker.height=z=>downtownKicker.h*clamp((downtownKicker.z-z)/downtownKicker.d+.5,0,1)**1.55;

function downtownLandAt(x,z){return downtownBounds.some(b=>x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south);}
function downtownPlace(x,z){
  if(x>=655&&x<=710&&z>=215&&z<=282) return 'Paleis Noordeinde';
  if(x>=650&&x<708&&z>282&&z<=353) return 'Hofkwartier';
  if(x>=700&&x<=746&&z>=327&&z<=362||x>=695&&x<=710&&z>362&&z<=374) return 'Grote Kerk';
  if(x>=695&&x<=749&&z>362&&z<=389) return 'Grote Markt';
  if(x>749&&x<=927&&z>=364&&z<=394) return 'Grote Marktstraat';
  if(x>=928&&x<=1080&&z>=350&&z<=445) return 'Spui';
  return downtownLandAt(x,z)?'Turfmarkt':null;
}
function downtownRoadAt(x,z,radius=8){
  for(let i=1;i<downtownConnector.length;i++){
    const [a,b]=downtownConnector[i-1],[c,d]=downtownConnector[i],dx=c-a,dz=d-b;
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    if(Math.hypot(x-a-dx*t,z-b-dz*t)<=radius) return true;
  }
  return false;
}
function downtownSurface(x,z){
  const r=downtownKicker;
  return Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2?r.height(z):0;
}

function addDowntown(mesh,solids,rails,lamps){
  const paint='c7a6eb',stone='e1d3c2',brick='ad786a';
  const rect=(l,r,n,s,y,c)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c);
  const box=(x,z,w,d,h,c,base=0)=>{
    mesh.box(x,base+h/2,z,w,h,d,c);solids.push({x,z,w,d,base,top:base+h});
  };
  const trim=(x,y,z,w,h,d,c=stone)=>mesh.box(x,y,z,w,h,d,c);
  const hip=(x,z,w,d,y,h,ridge,c='7b6079')=>{
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],f=[x+w/2,y,z+d/2],g=[x-w/2,y,z+d/2];
    const p=[x-ridge/2,y+h,z],q=[x+ridge/2,y+h,z];
    mesh.quad(a,p,q,b,c);mesh.tri(b,q,f,'8a6c85');mesh.quad(f,q,p,g,c);mesh.tri(g,p,a,'8a6c85');
  };
  const tree=(x,z,i,scale=1)=>{
    const h=(3.0+(i%3)*.51)*scale;
    mesh.tube([x,0,z],[x+.09,h,z],.15*scale,.08*scale,'806b59',6);
    mesh.ellipsoid(x+.08,h+.37*scale,z,1.56*scale,1.65*scale,1.48*scale,i%2?'719783':'92a783',8,5);
    mesh.ellipsoid(x+.67*scale,h+.50*scale,z+.23*scale,1.0*scale,1.13*scale,.93*scale,'86a387',7,4);
    solids.push({x,z,w:.32*scale,d:.32*scale,base:0,top:h});
  };
  const lamp=(x,z)=>{
    mesh.tube([x,0,z],[x,3.8,z],.083,.054,'625c71',6);
    mesh.box(x,3.8,z,.41,.25,.35,'ffe0a4');mesh.box(x,3.96,z,.54,.11,.44,'625c71');lamps.push([x,3.65,z]);
  };
  const bench=(x,z)=>{box(x,z,2.4,.62,.44,'90726d');trim(x,.78,z-.22,2.4,.42,.17,'b58d76');};
  const rail=(name,a,b,c='e8c3a9')=>{
    mesh.tube(a,b,.063,.063,c,7);
    for(const t of [.06,.35,.65,.94]){
      const [x,y,z]=a.map((v,i)=>lerp(v,b[i],t));
      mesh.tube([x,0,z],[x,y,z],.047,.042,'655b72',6);
    }
    rails.push(makeRail([a,b],name));
  };
  const label=(text,x,y,z,facing=1,cell=.14)=>{
    const glyphs={...signLetters,C:['111','100','100','100','111'],J:['001','001','001','101','111'],Q:['111','101','101','111','001']};
    const w=(text.length*4-1)*cell;
    trim(x,y,z,w+.55,cell*7.7,.18,'60667d');
    const at=(u,v)=>[x+u*facing,y+v,z+facing*.102];
    for(let i=0;i<text.length;i++){
      const glyph=glyphs[text[i]];
      if(!glyph) continue;
      for(let j=0;j<5;j++) for(let k=0;k<3;k++) if(glyph[j][k]==='1'){
        const u=-w/2+(4*i+k)*cell,v=2.5*cell-j*cell;
        mesh.quad(at(u,v),at(u,v-cell*.88),at(u+cell*.88,v-cell*.88),at(u+cell*.88,v),'f1ebd6',0,true);
      }
    }
    return w;
  };
  const sign=(text,x,z,facing=1)=>{
    const w=label(text,x,2.45,z,facing);
    for(const side of [-.35,.35]) mesh.tube([x+w*side,0,z],[x+w*side,1.92,z],.063,.063,'696272',5);
  };
  const patio=(x,z,i)=>{
    mesh.tube([x,0,z],[x,2.35,z],.055,.052,'8c7974',6);
    mesh.tube([x,2.06,z],[x,2.57,z],1.3,.055,i%2?'cc9b88':'82aaa0',10);
    mesh.tube([x,.72,z],[x,.83,z],.51,.51,'bca284',8);
    box(x-.8,z,.39,.39,.46,'9e8d92');box(x+.8,z,.39,.39,.46,'9e8d92');
  };
  const tile=(l,r,n,s)=>{
    rect(l,r,n,s,.021,'c5b9b2');
    for(let x=l;x<r;x+=3.4) rect(x,x+.05,n,s,.026,'a8a2aa');
    for(let z=n;z<s;z+=3.4) rect(l,r,z,z+.05,.026,'a8a2aa');
  };
  for(const b of downtownBounds) rect(b.left,b.right,b.north,b.south,-.02,'aaa895');

  // Paleis Noordeinde and its classical white facade, central pediment, gated forecourt and gardens.
  rect(654,708,216,259,.018,'8ca47e');tile(655,708,259,283);
  box(679,247,34,18,8.5,'ded0be');hip(679,247,35,19,8.55,3.9,22,'747085');
  box(663,253,8.8,14,7.6,'e0d1bf');hip(663,253,9.3,14.7,7.65,3,4,'747085');
  box(695,253,8.8,14,7.6,'e0d1bf');hip(695,253,9.3,14.7,7.65,3,4,'747085');
  const front=256.04;
  for(const x of [651,656,663,669,675,683,689,695,702,707]) if(x>=656&&x<=702){
    for(const y of [2.4,5.7]){
      trim(x,y,front,2.05,2.1,.12,'f1dfcb');trim(x,y,front+.10,1.56,1.72,.09,'638094');
      trim(x,y,front+.15,.07,1.72,.07,'e8d8c8');trim(x,y-.88,front+.14,2.13,.14,.22,'d8bcab');
    }
  }
  trim(679,4.52,front+.13,34.4,.24,.31,'eee0cf');trim(679,8.27,front+.13,34.6,.32,.40,'eee0cf');
  for(const wing of [663,695]){
    for(const dx of [-2.4,0,2.4]) for(const y of [2.4,5.65]){
      trim(wing+dx,y,260.04,1.71,2.05,.14,'f1dfcb');trim(wing+dx,y,260.15,1.35,1.72,.09,'638094');
      trim(wing+dx,y-.86,260.22,1.83,.12,.19,'d8bcab');trim(wing+dx,y,260.22,.065,1.72,.07,'e8d8c8');
    }
    trim(wing,7.36,260.11,9.12,.25,.36,'eee0cf');trim(wing,4.34,260.11,9.10,.19,.27,'eee0cf');
  }
  for(const x of [673.2,676.9,681.1,684.8]){
    mesh.tube([x,0,257.24],[x,7.5,257.24],.28,.25,'e9ddcc',10);
    trim(x,7.56,257.24,.74,.24,.73,'eee0cf');trim(x,.13,257.24,.72,.24,.73,'e2d2c0');
  }
  trim(679,7.78,257.28,13.3,.44,.74,'f0e2d1');
  mesh.tri([672.2,8.02,257.70],[685.8,8.02,257.70],[679,11.38,257.70],'e8d8c6',0,true);
  mesh.tube([672.2,8.03,257.76],[679,11.39,257.76],.12,.12,'eee0cf',5);
  mesh.tube([679,11.39,257.76],[685.8,8.03,257.76],.12,.12,'eee0cf',5);
  trim(679,1.53,front+.22,3.1,3.1,.18,'596575');
  mesh.tube([679,12,247],[679,15.2,247],.055,.045,'d6c3a5',6);
  for(const [i,c] of ['c97576','eee2ca','6388ab'].entries()) mesh.quad([679,15.1-i*.36,247],[679,14.74-i*.36,247],[680.65,14.74-i*.36,247],[680.65,15.1-i*.36,247],c,0,true);
  label('PALEIS NOORDEINDE',679,6.6,257.77,1,.14);
  for(const [i,[x,z]] of [[658,225],[666,221],[691,221],[700,226],[658,265],[700,265]].entries()) tree(x,z,i);
  rail('Noordeinde_Plaza_Rail',[664,.60,267],[687,.60,267]);
  bench(703,277);lamp(655,270);lamp(706,266);

  // Hofkwartier is a close-set historic shopping lane with varied gables and colored awnings.
  const house=(x,z,i,face=1,w=9.4,d=11.4,axis='z')=>{
    const h=6.9+(i%4)*.60,colors=['b27c73','c9a38c','b69491','c6b099','aa7b70','cba6a2'];
    const color=colors[i%colors.length];box(x,z,w,d,h,color);hip(x,z,w+.48,d+.48,h,2.0,w*.45);
    const isX=axis==='x',span=isX?d:w,front=isX?x+face*w/2:z+face*d/2;
    const at=(u,y,v)=>isX?[front+face*v,y,z+u]:[x+u,y,front+face*v];
    const pane=(u,y,v,width,height,depth,c)=>{
      const [px,py,pz]=at(u,y,v);trim(px,py,pz,isX?depth:width,height,isX?width:depth,c);
    };
    for(const y of [4.1,h-1.08]) for(const u of [-span*.28,0,span*.28]){
      pane(u,y,.045,1.6,1.65,.12,stone);pane(u,y,.12,1.35,1.39,.09,'607b8b');
      pane(u,y,.18,.065,1.39,.06,stone);pane(u,y-.69,.18,1.72,.11,.18,stone);
    }
    pane(0,h-.16,.11,span+.18,.24,.25,stone);
    pane(0,1.15,.10,span-.7,2.3,.15,'647787');
    for(const u of [-span*.25,span*.25]) pane(u,1.15,.18,span*.36,1.9,.09,'90a8aa');
    pane(0,2.52,.14,span-.5,.36,.19,i%2?'845e73':'668a81');
    for(let k=0;k<8;k++){
      const a=-(span-.55)/2+(span-.55)*k/8,b=a+(span-.55)/8;
      mesh.quad(at(a,2.58,.20),at(a,2.25,1.35),at(b,2.25,1.35),at(b,2.58,.20),k%2?'e7c7a6':i%2?'ab7488':'799c90',0,true);
    }
    for(const side of [-1,1]) for(const y of [2.7,4.65,h-1]){
      const px=x+side*(w/2+.065);trim(px,y,z,.14,1.45,1.35,stone);trim(px+side*.075,y,z,.09,1.2,1.11,'668091');
    }
  };
  for(const [i,z] of [292,305,318,331].entries()){
    house(655.5,z,i,1,8.5,11.3,'x');
    if(z<327) house(684,z,i+3,-1,9.6,11.3,'x');
  }
  for(const [i,[x,z]] of [[674,349],[686,355],[701,327],[708,338]].entries()) if(!downtownRoadAt(x,z,11)&&!centerRoadAt(x,z,10)) house(x,z,i+2,-1);
  sign('HOFKWARTIER',674,294,-1);
  rail('Hofkwartier_Ledge',[675.5,.57,301],[675.5,.57,315]);
  for(const z of [292,314,333]) lamp(672,z);

  // Grote Kerk: a gothic brick hall with the characteristic six-sided clock tower.
  box(733,347,22,12,10.8,brick);hip(733,347,22.7,12.7,10.85,6.1,16,'785c70');
  const towerX=721.5,towerZ=341;
  mesh.tube([towerX,0,towerZ],[towerX,20.8,towerZ],4.15,4.15,'a77768',6);
  solids.push({x:towerX,z:towerZ,w:7.3,d:7.3,base:0,top:20.8});
  for(const y of [5.0,10.6,16.3,20.4]) mesh.tube([towerX,y,towerZ],[towerX,y+.31,towerZ],4.38,4.38,'d2bba9',6);
  mesh.tube([towerX,20.8,towerZ],[towerX,23.1,towerZ],3.44,2.96,'917d83',6);
  mesh.tube([towerX,23.1,towerZ],[towerX,29.3,towerZ],3.16,.22,'79637b',6);
  mesh.tube([towerX,29.2,towerZ],[towerX,31.0,towerZ],.11,.025,'dbbf83',6);
  for(const a of [0,Math.PI/3,Math.PI*2/3,Math.PI,Math.PI*4/3,Math.PI*5/3]){
    const nx=Math.cos(a),nz=Math.sin(a),rotation=Math.atan2(nx,nz);
    for(const y of [3.4,8.1,13.6]) mesh.box(towerX+nx*3.59,y,towerZ+nz*3.59,1.25,2.35,.16,'66788b',rotation);
  }
  mesh.ellipsoid(towerX,18.3,towerZ+3.68,1.24,1.24,.14,'e9d8b2',16,5);
  trim(towerX,18.73,towerZ+3.83,.11,.86,.07,'675b69');trim(towerX+.45,18.3,towerZ+3.83,.78,.11,.07,'675b69');
  mesh.ellipsoid(towerX-3.66,18.3,towerZ,.14,1.24,1.24,'e9d8b2',16,5);
  trim(towerX-3.82,18.73,towerZ,.07,.86,.11,'675b69');trim(towerX-3.82,18.3,towerZ+.45,.07,.11,.78,'675b69');
  for(const x of [725.8,731.8,737.8,743]){
    trim(x,6.4,353.08,1.84,4.4,.20,'dcc0a3');trim(x,6.4,353.22,1.52,3.9,.13,'557388');
    mesh.tri([x-.76,8.35,353.32],[x+.76,8.35,353.32],[x,9.42,353.32],'557388',0,true);
    trim(x,6.4,353.36,.1,3.9,.06,stone);trim(x-2.7,5.0,353.12,.4,9.8,.34,'d7b6a0');
  }
  sign('GROTE KERK',725,355,1);

  // Grote Markt terraces and event plaza. The street line is open, with grindable edges on the south side.
  tile(698,747,357,390);
  for(const [i,x] of [705,718,731,744].entries()) if(!downtownRoadAt(x,392,10)) house(x,392,i+1,-1,10.6,9.7);
  for(const [i,[x,z]] of [[704,380],[716,383],[738,384],[741,361]].entries()) if(!downtownRoadAt(x,z,8.5)) patio(x,z,i);
  rail('Grote_Markt_Plaza_Rail',[709,.62,381],[731,.62,381]);
  box(739,381,9.8,1.5,.35,'a899a1');rail('Grote_Markt_Ledge',[734,.45,381],[744,.45,381]);
  sign('GROTE MARKT',733,365,-1);lamp(704,383);lamp(742,383);

  // Grote Marktstraat wide shopping street. Distinct modern glass and masonry department stores.
  for(const [i,[x,z,w,h]] of [[767,391,21,11.2],[792,391,23,14],[817,391,22,12.6],
    [874,387,23,13.6],[900,390,24,16],[927,397,22,17.4]].entries()){
    const d=13;box(x,z,w,d,h,['b8b3b0','c0ada4','9faeb9'][i%3]);
    const front=z-d/2-.06;
    trim(x,h+.16,z,w+.54,.31,d+.5,'697d91');
    for(let y=2.0;y<h-1;y+=2.45) for(let u=-w/2+2;u<w/2-1;u+=3.4){
      trim(x+u,y,front,2.95,1.93,.16,'7498aa');trim(x+u,y+.95,front-.10,3.05,.10,.08,'d0c8bf');
    }
    trim(x,2.01,front-.18,w-.9,3.1,.16,'5e8197');
    trim(x,3.88,front-.23,w-.55,.42,.35,i%2?'96798e':'78968e');
    for(let u=-w/2+3;u<w/2;u+=5.2) trim(x+u,2,front-.26,.14,3.1,.09,'d8d1c9');
  }
  for(const x of [760,789,817,865,893,915]) lamp(x,363.8);
  rail('Grote_Marktstraat_Shopping_Rail',[760,.61,380.5],[803,.61,380.5],'d9d4e5');
  sign('GROTE MARKTSTRAAT',799,365,-1);

  // Spui: the white city hall/library and an original patterned glass concert hall frame a large skate plaza.
  tile(916,1015,365,442);
  box(980,430,42,19,17.6,'d9d8d5');trim(980,17.85,430,43.2,.49,20.2,'c7c7c9');
  for(let y=2.5;y<17;y+=2.65) for(let u=-18;u<=18;u+=4.4){
    trim(980+u,y,420.43,3.5,1.90,.15,'9ab2c0');trim(980+u,y+.98,420.31,3.8,.11,.10,'ece7e0');
  }
  for(const x of [961,969.5,978,986.5,995.2,1000]) trim(x,8.8,420.30,.36,17.6,.28,'f0e9df');
  trim(980,2.0,420.17,20,3.8,.29,'7195aa');
  label('STADHUIS',980,6.0,420.05,-1,.21);
  box(929,430,30,20,12.4,'979fae');trim(929,12.65,430,31,.45,21,'6d7f95');
  for(let i=0;i<9;i++){
    const x=915.5+i*3.36;trim(x,6.1,419.88,3.0,10.8,.18,i%2?'7890a8':'8ba8b5');
    mesh.tube([x-1.45,1.0,419.75],[x+1.45,11.5,419.75],.09,.09,'d0c3b6',5);
    mesh.tube([x+1.45,1.0,419.75],[x-1.45,11.5,419.75],.09,.09,'c5c6cb',5);
  }
  label('AMARE',929,7.2,419.50,-1,.28);
  const r=downtownKicker,left=r.x-r.w/2,right=r.x+r.w/2;
  for(let i=0;i<12;i++){
    const a=r.z-r.d/2+i*r.d/12,b=a+r.d/12;
    mesh.quad([left,r.height(a),a],[left,r.height(b),b],[right,r.height(b),b],[right,r.height(a),a],'ad91b1');
    mesh.quad([left,0,a],[left,0,b],[left,r.height(b),b],[left,r.height(a),a],'866f85');
    mesh.quad([right,0,b],[right,0,a],[right,r.height(a),a],[right,r.height(b),b],'866f85');
  }
  mesh.quad([left,0,r.z-r.d/2],[right,0,r.z-r.d/2],[right,r.h,r.z-r.d/2],[left,r.h,r.z-r.d/2],'866f85');
  mesh.tube([left,r.h+.03,r.z-r.d/2],[right,r.h+.03,r.z-r.d/2],.053,.053,paint,6);
  rail('Spui_Long_Rail',[958,.63,410],[980,.63,410],'e9cb9d');
  box(997,411,12,1.6,.38,'a79bb5');rail('Spui_Ledge',[991,.48,411],[1003,.48,411]);
  for(const [x,z] of [[921,405],[937,410],[986,411],[1007,402]]) if(!downtownRoadAt(x,z,8.5)) patio(x,z,x%3);
  sign('SPUI',959,388,-1);sign('TURFMARKT',1024,348,1);
  for(const [x,z] of [[925,389],[940,416],[985,385],[1010,407],[1042,375],[1044,320],[1044,269],[1042,222]]) lamp(x,z);

  // A modern skyline and canopy-lined pavements along the station corridor.
  for(const [i,[x,z,w,h]] of [[968,353,22,19],[995,350,21,24],[1020,333,18,29],[1020,300,18,18],[1015,273,20,24],
    [974,300,22,13],[946,294,16,19],[1021,458,22,16],[985,461,20,11]].entries()){
    if(downtownRoadAt(x,z,16)) continue;
    box(x,z,w,15,h,['b7b2ba','a3b0bd','b8aeb9'][i%3]);trim(x,h+.16,z,w+.54,.31,15.45,'748396');
    for(let y=2.4;y<h-1;y+=2.6) for(let u=-w/2+2;u<w/2-1;u+=3.4) trim(x+u,y,z-7.57,2.65,1.76,.14,'6e8aa1');
  }
  for(const [i,[x,z]] of [[965,336],[990,319],[949,322],[1038,290],[1037,245],[939,449],[953,452],[1012,449],[1071,265],[1071,310],[1071,370]].entries()) if(!downtownRoadAt(x,z,9)) tree(x,z,i);

  // Lavender markings connect the old Binnenhof streets to the new shopping and station corridors.
  const parts=downtownConnector.map(([x,z],i)=>{
    const [a,b]=downtownConnector[Math.max(0,i-1)],[c,d]=downtownConnector[Math.min(downtownConnector.length-1,i+1)],length=Math.hypot(c-a,d-b);
    return {x,z,sx:-(d-b)/length,sz:(c-a)/length};
  });
  const point=(p,side,y)=>[p.x+p.sx*side,y,p.z+p.sz*side];
  for(let i=1;i<parts.length;i++){
    const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    const band=(l,r,y,c)=>mesh.quad(point(a,l,y),point(b,l,y),point(b,r,y),point(a,r,y),c);
    if(i>5&&i<parts.length-1){band(-6.9,6.9,.040,'b9ada4');band(-5.3,5.3,.054,'82818b');}
    for(const side of [-1,1]) band(side*3.1-.10,side*3.1+.10,.084,paint);
    const nx=dx/len,nz=dz/len;
    for(let d=3;d<len-2;d+=8){
      const x=a.x+nx*d,z=a.z+nz*d;
      const p=(u,v)=>[x+nx*u-nz*v,.086,z+nz*u+nx*v];
      mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
    }
  }
}
