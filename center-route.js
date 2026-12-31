'use strict';

const centerBounds={left:655,right:940,north:30,south:365};
const hofvijver={left:752,right:820,north:266,south:301};
const centerStart={x:600,z:193,heading:Math.PI/2};
const centerPath=[[600,193],[624,193],[650,193],[675,193],[698,195],[712,212],[712,240],[712,265],
  [728,282],[744,284],[744,309],[760,319],[785,319],[810,319],[831,308],[831,282],[831,256],
  [831,237],[813,222],[786,222],[759,222],[738,222],[728,207],[736,185],[760,174],[788,174],
  [812,174],[833,169],[849,153],[849,126],[849,103],[872,91],[899,91],[918,77],[901,58],
  [872,58],[840,58],[808,58],[776,58],[744,58],[712,58],[682,58],[668,72],[668,95],
  [648,95],[625,95],[608,103],[608,130],[608,155],[608,175],[600,193]];
const centerNames={'744,284':'Hofvijver','785,319':'Binnenhof','786,222':'Lange Voorhout','849,126':'Malieveld','608,155':'Archipelbuurt','600,193':'Plein 1813'};
const centerGates=centerPath.slice(1).map(([x,z],i)=>{
  const [a,b]=centerPath[i],last=i===centerPath.length-2;
  return {x,z,heading:Math.atan2(x-a,b-z),radius:last?3.5:Math.min(4.5,Math.hypot(x-a,z-b)*.37),minY:-.35,
    ...(centerNames[[x,z]]?{name:centerNames[[x,z]]}:{}),...(last?{finishLine:true}:{})};
});
const centerSpots={
  binnenhof:{name:'Binnenhof',spawn:{x:747,z:312,heading:Math.atan2(38,-17)}},
  hofvijver:{name:'Hofvijver',spawn:{x:744,z:281,heading:Math.PI}},
  voorhout:{name:'Lange Voorhout',spawn:{x:803,z:222,heading:-Math.PI/2}},
  malieveld:{name:'Malieveld',spawn:{x:866,z:153,heading:Math.PI/2}}
};
const centerKicker={x:880,z:146,w:5.2,d:7,h:1.04,dir:-1};
centerKicker.height=z=>centerKicker.h*clamp((centerKicker.z-z)/centerKicker.d+.5,0,1)**1.55;

function centerLandAt(x,z){
  const b=centerBounds;
  return x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south;
}
function centerLakeAt(x,z){
  const b=hofvijver;
  return x>b.left&&x<b.right&&z>b.north&&z<b.south;
}
function centerRoadAt(x,z,radius=8){
  for(let i=1;i<centerPath.length;i++){
    const [a,b]=centerPath[i-1],[c,d]=centerPath[i],dx=c-a,dz=d-b;
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    if(Math.hypot(x-a-dx*t,z-b-dz*t)<=radius) return true;
  }
  return false;
}
function centerPlace(x,z){
  if(!centerLandAt(x,z)) return null;
  if(x>=745&&x<=840&&z>=310) return 'Binnenhof';
  if(x>=728&&x<=834&&z>=250&&z<=310) return 'Hofvijver';
  if(x>=728&&x<=830&&z>=188&&z<250) return 'Lange Voorhout';
  if(x>=832&&z<190) return 'Malieveld';
  return 'Den Haag Centrum';
}
function centerSurface(x,z){
  if(centerLakeAt(x,z)) return -8;
  const r=centerKicker;
  return Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2?r.height(z):0;
}

function addCenter(mesh,solids,rails,lamps){
  const paint='83d8e6',stone='d0bfae',brick='a87565',roof='765568';
  const rect=(l,r,n,s,y,c,water=0)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c,water);
  const box=(x,z,w,d,h,c,base=0)=>{
    mesh.box(x,base+h/2,z,w,h,d,c);solids.push({x,z,w,d,base,top:base+h});
  };
  const trim=(x,y,z,w,h,d,c=stone)=>mesh.box(x,y,z,w,h,d,c);
  const hip=(x,z,w,d,y,h,ridge,c=roof)=>{
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],f=[x+w/2,y,z+d/2],g=[x-w/2,y,z+d/2];
    const p=[x-ridge/2,y+h,z],q=[x+ridge/2,y+h,z];
    mesh.quad(a,p,q,b,c);mesh.tri(b,q,f,'8a6574');mesh.quad(f,q,p,g,c);mesh.tri(g,p,a,'8a6574');
  };
  const tree=(x,z,i,scale=1)=>{
    const h=(3.6+(i%3)*.35)*scale;
    mesh.tube([x,0,z],[x+.09,h,z],.18*scale,.09*scale,'806b59',6);
    mesh.ellipsoid(x,h+.5*scale,z,1.8*scale,2.1*scale,1.65*scale,i%2?'719781':'89a27b',9,5);
    mesh.ellipsoid(x+.6*scale,h+.7*scale,z+.35*scale,1.15*scale,1.35*scale,1.1*scale,'8da78c',8,4);
    solids.push({x,z,w:.33*scale,d:.33*scale,base:0,top:h});
  };
  const lamp=(x,z)=>{
    mesh.tube([x,0,z],[x,4.0,z],.082,.054,'625c71',6);
    mesh.box(x,3.98,z,.42,.25,.35,'ffe1ad');mesh.box(x,4.16,z,.53,.1,.47,'625c71');lamps.push([x,3.86,z]);
  };
  const rail=(name,a,b,c='c9dbe0')=>{
    mesh.tube(a,b,.064,.064,c,7);
    for(const t of [.06,.35,.65,.94]){
      const [x,y,z]=a.map((v,i)=>lerp(v,b[i],t));
      mesh.tube([x,0,z],[x,y,z],.047,.042,'655b72',6);
    }
    rails.push(makeRail([a,b],name));
  };
  const sign=(text,x,z,facing=1)=>{
    const glyphs={...signLetters,J:['001','001','001','101','111'],C:['111','100','100','100','111']};
    const t=.14,w=(text.length*4-1)*t;
    trim(x,2.45,z,w+.55,1.14,.18,'546f80');
    for(const side of [-.35,.35]) mesh.tube([x+w*side,0,z],[x+w*side,1.92,z],.063,.063,'696272',5);
    const at=(u,v)=>[x+u*facing,2.45+v,z+facing*.102];
    for(let i=0;i<text.length;i++){
      const glyph=glyphs[text[i]];
      if(!glyph) continue;
      for(let j=0;j<5;j++) for(let k=0;k<3;k++) if(glyph[j][k]==='1'){
        const u=-w/2+(4*i+k)*t,v=.35-j*t;
        mesh.quad(at(u,v),at(u,v-t*.88),at(u+t*.88,v-t*.88),at(u+t*.88,v),'f1ebd6',0,true);
      }
    }
  };
  const window=(x,y,z,w,h,face=1,pointed=false)=>{
    trim(x,y,z,w+.19,h+.14,.12,stone);trim(x,y,z+face*.09,w,h,.10,'536c83');
    if(pointed) mesh.tri([x-w/2,y+h/2,z+face*.14],[x+w/2,y+h/2,z+face*.14],[x,y+h/2+w*.62,z+face*.14],'536c83',0,true);
    trim(x,y,z+face*.16,.07,h,.07,stone);trim(x,y-.05,z+face*.16,w,.07,.07,stone);
    trim(x,y-h/2,z+face*.16,w+.22,.12,.19,stone);
  };
  const bench=(x,z)=>{box(x,z,2.4,.62,.44,'8f716d');trim(x,.78,z-.22,2.4,.42,.17,'b58d76');};

  // Four pieces of land surround an actual water cutout, so its physical and visual shoreline agree.
  const b=centerBounds,l=hofvijver;
  rect(b.left,b.right,b.north,l.north,-.02,'aaa895');rect(b.left,b.right,l.south,b.south,-.02,'aaa895');
  rect(b.left,l.left,l.north,l.south,-.02,'aaa895');rect(l.right,b.right,l.north,l.south,-.02,'aaa895');
  rect(l.left,l.right,l.north,l.south,-1.45,'457d99',1);
  for(const [a,c] of [[[l.left,l.north],[l.right,l.north]],[[l.left,l.south],[l.right,l.south]],
    [[l.left,l.north],[l.left,l.south]],[[l.right,l.north],[l.right,l.south]]]){
    mesh.quad([a[0],-1.6,a[1]],[c[0],-1.6,c[1]],[c[0],0,c[1]],[a[0],0,a[1]],'9f8c87',0,true);
  }
  rect(730,841,252,l.north,.014,'c0b3ac');rect(730,841,l.south,330,.014,'c0b3ac');
  rect(730,l.left,l.north,l.south,.014,'c0b3ac');rect(l.right,841,l.north,l.south,.014,'c0b3ac');
  mesh.ellipsoid(788,-1.34,283,7.2,.27,3.5,'7d9d80',10,4);
  mesh.tube([788,-1.25,283],[788,.9,283],.12,.08,'766b5b',5);
  mesh.ellipsoid(788,1,283,1.3,1.0,1.1,'8ba57e',8,5);
  for(const x of [759,772,785,798,811]){
    rail('Hofvijver_North_Quay_'+x,[x,.61,265.25],[x+10,.61,265.25],'d1c6b6');
  }
  rail('Hofvijver_West_Quay',[750.5,.65,270],[750.5,.65,297]);
  rail('Hofvijver_South_Quay',[757,.58,302.15],[782,.58,302.15]);
  rail('Hofvijver_East_Quay',[821.1,.62,272],[821.1,.62,296]);
  for(const [x,z] of [[749,258],[737,295],[756,308],[817,308],[825,272]]) lamp(x,z);
  sign('HOFVIJVER',748,260);

  // The Binnenhof courtyard and Ridderzaal. Original low-poly sculpture inspired by the gabled hall and twin spires.
  rect(748,834,310,363,.023,'c5b7ad');
  for(let x=748;x<834;x+=3.1) rect(x,x+.05,310,363,.029,'afa1a0');
  for(let z=310;z<363;z+=3.1) rect(748,834,z,z+.05,.029,'afa1a0');
  box(785,338,24,18,10.6,brick);hip(785,338,24.8,19.1,10.65,7,0,'774f62');
  // The north-facing gable rises above the stone-framed entrance.
  mesh.tri([773,10.6,328.9],[797,10.6,328.9],[785,17.4,328.9],brick,0,true);
  mesh.tube([773,10.65,328.83],[785,17.46,328.83],.16,.16,stone,5);
  mesh.tube([785,17.46,328.83],[797,10.65,328.83],.16,.16,stone,5);
  for(const x of [772.8,797.2]){
    box(x,329.9,4.25,5.2,13.4,'a36d62');
    for(const y of [5.4,10.4,13.35]) trim(x,y,329.9,4.6,.24,5.5,stone);
    hip(x,329.9,4.7,5.6,13.48,6.6,0,'71566f');
    mesh.tube([x,19.9,329.9],[x,21.7,329.9],.12,.025,'d3b480',6);
    for(const y of [3.7,8.0,11.8]) window(x,y,327.25,1.02,1.62,-1,true);
  }
  trim(785,2.2,328.85,4.2,4.4,.20,'555b6b');
  mesh.tri([782.9,4.38,328.72],[787.1,4.38,328.72],[785,6.5,328.72],'555b6b',0,true);
  for(const x of [778.3,791.7]) window(x,7.5,328.93,2.5,3.3,-1,true);
  mesh.ellipsoid(785,10.65,328.7,2.2,2.2,.15,'d9c0a3',16,6);
  mesh.ellipsoid(785,10.65,328.54,1.8,1.8,.14,'5e758a',16,6);
  for(let i=0;i<8;i++){
    const a=i*tau/8;mesh.tube([785,10.65,328.35],[785+Math.cos(a)*1.75,10.65+Math.sin(a)*1.75,328.39],.055,.055,stone,5);
  }
  for(const x of [760,810]){
    box(x,345,14,24,7.7,'b39381');hip(x,345,14.7,24.7,7.8,4.2,5);
    for(const z of [335.5,341.5,347.5,353.5]) for(const y of [2.4,5.5]){
      trim(x+(x<785?7.04:-7.04),y,z,.17,2.0,1.73,stone);
      trim(x+(x<785?7.17:-7.17),y,z,.12,1.68,1.38,'61758a');
    }
    for(const dx of [-3.6,0,3.6]) window(x+dx,4.2,332.92,1.45,2.0,-1,true);
  }
  // The small Torentje stands on the eastern bank and frames the lake view.
  box(817,305.8,5.8,6.4,6.6,'b18b78');hip(817,305.8,6.4,7,6.7,4.5,0,'685c77');
  window(817,3.8,302.53,1.6,2.15,-1,true);
  sign('BINNENHOF',792,324,-1);
  rail('Binnenhof_Courtyard_Ledge',[756,.52,324],[768,.52,324],'c2c9d2');
  box(762,324,12,1.5,.33,'ae9da0');
  rail('Binnenhof_Plein_Rail',[821,.64,330],[821,.64,352]);
  bench(751,315);bench(832,347);

  // Lange Voorhout's tree-lined promenade, historic houses and technical street spots.
  rect(727,824,204,241,.012,'b9b0a7');
  rect(731,820,209,215,.018,'8da27c');rect(731,820,229,235,.018,'8da27c');
  for(let x=736,i=0;x<=815;x+=8.7,i++){
    if(!centerRoadAt(x,211,7.6)) tree(x,211,i,1.1);
    if(!centerRoadAt(x,233,7.6)) tree(x,233,i+2,1.1);
  }
  const house=(x,z,w,d,i,face=1)=>{
    const h=6.7+(i%4)*.65,front=z+face*d/2;
    const colors=['c4a28d','b58d81','cdb39f','ae909a','b6a293'];
    box(x,z,w,d,h,colors[i%colors.length]);hip(x,z,w+.5,d+.5,h,2.4,w*.45,'716578');
    for(const y of [2.1,4.35,h-1.1]) for(const dx of [-w*.28,w*.28]) window(x+dx,y,front+face*.035,1.2,1.45,face);
    trim(x,h-.16,front+face*.05,w+.2,.22,.25,stone);trim(x,1.13,front+face*.11,1.08,2.15,.16,'60576a');
  };
  for(const [i,x] of [748,761,774,787,800,813].entries()){
    house(x,196,10.2,12,i,1);
    if(x<799) house(x,248,10.2,11,i+3,-1);
  }
  sign('LANGE VOORHOUT',788,216,-1);
  rail('Lange_Voorhout_Grind',[756,.56,238],[779,.56,238]);
  for(const x of [744,768,792,809]){lamp(x,227.7);bench(x,234.7);}

  // Malieveld as a spacious event lawn with a separate fictional skatepark and rideable peripheral paths.
  rect(834,925,82,184,-.006,'819c72');
  rect(861,913,121,174,.013,'b9b0ae');
  for(let x=863;x<=913;x+=4) rect(x,x+.045,121,174,.019,'a59aa2');
  for(let z=121;z<=174;z+=4) rect(861,913,z,z+.045,.019,'a59aa2');
  rail('Malieveld_Long_Rail',[892,.65,134],[892,.65,161],'e8c89f');
  box(903,157,10.5,1.65,.42,'918a9c');rail('Malieveld_Ledge',[898,.52,157],[908,.52,157]);
  const r=centerKicker,left=r.x-r.w/2,right=r.x+r.w/2;
  for(let i=0;i<12;i++){
    const a=r.z-r.d/2+i*r.d/12,c=a+r.d/12;
    mesh.quad([left,r.height(a),a],[left,r.height(c),c],[right,r.height(c),c],[right,r.height(a),a],'ad8ca4');
    mesh.quad([left,0,a],[left,0,c],[left,r.height(c),c],[left,r.height(a),a],'866f85');
    mesh.quad([right,0,c],[right,0,a],[right,r.height(a),a],[right,r.height(c),c],'866f85');
  }
  mesh.quad([left,0,r.z-r.d/2],[right,0,r.z-r.d/2],[right,r.h,r.z-r.d/2],[left,r.h,r.z-r.d/2],'866f85');
  mesh.tube([left,r.h+.03,r.z-r.d/2],[right,r.h+.03,r.z-r.d/2],.053,.053,paint,6);
  // Small event stage, banners and open lawn beyond the bowl-free skate area.
  box(908,177,20,7.0,.74,'a097ac');box(908,179.1,20,.4,4.0,'70718a',.74);
  trim(908,4.92,177,21,.35,7.4,'7a6a8c');
  for(const x of [898.5,917.5]) box(x,174, .52,.52,3.75,'68647c',.75);
  for(const [i,[x,z]] of [[841,91],[830,105],[830,125],[830,146],[830,161],[865,82],[886,82],
    [926,90],[926,115],[926,137],[926,159],[926,182],[876,184],[912,192]].entries()) if(!centerRoadAt(x,z,9)) tree(x,z,i);
  for(const [x,z] of [[858,116],[858,142],[858,164],[920,128],[920,166],[906,116]]) lamp(x,z);
  sign('MALIEVELD',862,155);
  for(const x of [865,878,906,918]) bench(x,170);

  // Side streets and a varied skyline extend through the surrounding city blocks without sealing the loop.
  for(const [i,z] of [80,109,138,165,222,247,284,312,341].entries()){
    if(z<222&&!centerRoadAt(680,z,13)) house(680,z,12,12,i,1);
    if(z<222&&!centerRoadAt(703,z,13)) house(703,z,12,12,i+3,-1);
  }
  for(const [i,x] of [690,714,738,762,786,810].entries()){
    if(!centerRoadAt(x,80,13)) house(x,80,12,12,i+2,1);
    if(!centerRoadAt(x,143,13)) house(x,143,12,12,i,-1);
  }
  for(const [i,[x,z,w,h]] of [[864,270,18,13],[889,272,18,19],[917,270,20,27],[856,325,15,12],[891,325,20,21],[919,325,21,30]].entries()){
    box(x,z,w,15,h,['b4aab0','9cabb7','a9a3b0'][i%3]);
    for(let y=2.3;y<h-1;y+=2.6) for(let dx=-w/2+2;dx<w/2-1;dx+=3.2) trim(x+dx,y,z-7.57,2.5,1.65,.14,'6e8aa1');
    trim(x,h+.14,z,w+.35,.28,15.4,'70758b');
  }
  for(const [i,[x,z]] of [[693,184],[722,236],[721,311],[690,47],[722,47],[753,47],[784,47],[816,47],
    [854,47],[885,47],[919,47],[862,226],[891,218],[918,222]].entries()) if(!centerRoadAt(x,z,9)) tree(x,z,i);

  // Cyan arrows tie the centre race and the surrounding streets into the existing gold City Loop.
  const parts=centerPath.map(([x,z],i)=>{
    const [a,b]=centerPath[Math.max(0,i-1)],[c,d]=centerPath[Math.min(centerPath.length-1,i+1)];
    const length=Math.hypot(c-a,d-b);return {x,z,sx:-(d-b)/length,sz:(c-a)/length};
  });
  const point=(p,side,y)=>[p.x+p.sx*side,y,p.z+p.sz*side];
  for(let i=1;i<parts.length;i++){
    const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    const band=(l,r,y,c)=>mesh.quad(point(a,l,y),point(b,l,y),point(b,r,y),point(a,r,y),c);
    if(i<45){band(-7,7,.034,'b3a5a1');band(-5.3,5.3,.047,'80828e');}
    for(const side of [-1,1]) band(side*3.4-.10,side*3.4+.10,.069,paint);
    const nx=dx/len,nz=dz/len;
    for(let d=3;d<len-2;d+=8.5){
      const x=a.x+nx*d,z=a.z+nz*d;
      const p=(u,v)=>[x+nx*u-nz*v,.071,z+nz*u+nx*v];
      mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
    }
  }
  for(const [x,z] of [[665,183],[701,207],[720,261],[723,275],[838,279],[841,239],[820,211],
    [723,195],[778,184],[819,183],[861,93],[917,65],[870,69],[807,69],[714,68],[674,87]]) lamp(x,z);
}
