'use strict';

// Compressed city streets between the existing museum district and historic centre.
const hoodBounds=[{left:598.5,right:900,north:388,south:535},{left:655,right:900,north:365,south:388}];
const hoodStart={x:477.5,z:447,heading:Math.PI/2};
const hoodConnector=[[477.5,447],[490.5,447],[519.5,447],[540.5,445],[564.5,449],[575.5,447],
  [580.5,435],[596,432],[616,432],[642,432],[660,448],[657,461],[667,472],[684,475],
  [704,470],[720,454],[738,446],[756,438],[772,424],[794,424],[817,424],[837,410],
  [837,385],[837,365],[835,344],[831,319]];
const hoodPath=[...hoodConnector,[810,319],[785,319],[760,319],[744,309],[744,284],[728,282],
  [712,265],[712,240],[712,212],[698,195],[675,193],[650,193],[624,193],[600,193],
  [580,193],[553,193],[530,208],[530,234],[530,260],[554,276],[580,276],[610,276],
  [628,285],[628,321],[628,350],[614,367],[594,367],[578.5,367],[580.5,388],[580.5,415],
  [580.5,440],[575.5,447],[564.5,449],[540.5,445],[519.5,447],[490.5,447],[477.5,447]];
const hoodGateNames={'642,432':'Reinkenstraat','684,475':'Sweelinckplein','756,438':'Prins Hendrikplein',
  '794,424':'Piet Heinstraat','837,385':'Anna Paulownaplein','785,319':'Binnenhof','580,276':'Vredespaleis','578.5,367':'World Forum','477.5,447':'Museumplaza'};
const hoodGates=hoodPath.slice(1).map(([x,z],i)=>{
  const [a,b]=hoodPath[i],last=i===hoodPath.length-2;
  return {x,z,heading:Math.atan2(x-a,b-z),radius:last?3.5:Math.min(4.5,Math.hypot(x-a,z-b)*.37),minY:-.35,
    ...(hoodGateNames[[x,z]]?{name:hoodGateNames[[x,z]]}:{}),...(last?{finishLine:true}:{})};
});
const hoodSpots={
  reinkenstraat:{name:'Duinoord · Reinkenstraat',spawn:{x:625,z:432,heading:Math.PI/2}},
  sweelinckplein:{name:'Duinoord · Sweelinckplein',spawn:{x:660,z:461,heading:Math.atan2(7,-11)}},
  prinsHendrikplein:{name:'Zeeheldenkwartier · Prins Hendrikplein',spawn:{x:739,z:446,heading:Math.atan2(17,8)}},
  pietHeinstraat:{name:'Piet Heinstraat',spawn:{x:783,z:424,heading:Math.PI/2}},
  annaPaulownaplein:{name:'Anna Paulownaplein',spawn:{x:837,z:400,heading:0}}
};
const hoodKicker={x:773,z:466,w:4.7,d:7,h:.93,dir:-1};
hoodKicker.height=z=>hoodKicker.h*clamp((hoodKicker.z-z)/hoodKicker.d+.5,0,1)**1.55;

function hoodLandAt(x,z){return hoodBounds.some(b=>x>=b.left&&x<=b.right&&z>=b.north&&z<=b.south);}
function hoodRoadAt(x,z,radius=8){
  for(let i=1;i<hoodConnector.length;i++){
    const [a,b]=hoodConnector[i-1],[c,d]=hoodConnector[i],dx=c-a,dz=d-b;
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    if(Math.hypot(x-a-dx*t,z-b-dz*t)<=radius) return true;
  }
  return false;
}
function hoodPlace(x,z){
  if(!hoodLandAt(x,z)) return null;
  if(x<650) return 'Reinkenstraat';
  if(x<720) return z>442?'Sweelinckplein':'Duinoord';
  if(x<774&&z>435) return 'Prins Hendrikplein';
  if(x>=823&&z<418) return 'Anna Paulownaplein';
  return z<=440?'Piet Heinstraat':'Zeeheldenkwartier';
}
function hoodSurface(x,z){
  const r=hoodKicker;
  return Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2?r.height(z):0;
}

function addNeighbourhoods(mesh,solids,rails,lamps){
  const paint='e8a08d',stone='dbc7af';
  const rect=(l,r,n,s,y,c)=>mesh.flat((l+r)/2,(n+s)/2,r-l,s-n,y,c);
  const box=(x,z,w,d,h,c,base=0)=>{
    mesh.box(x,base+h/2,z,w,h,d,c);solids.push({x,z,w,d,base,top:base+h});
  };
  const trim=(x,y,z,w,h,d,c=stone)=>mesh.box(x,y,z,w,h,d,c);
  const hip=(x,z,w,d,y,h,ridge,c='775c75')=>{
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
  const oval=(x,z,rx,rz,y,c)=>{
    for(let i=0;i<32;i++){
      const a=i*tau/32,b=(i+1)*tau/32;
      mesh.tri([x,y,z],[x+Math.cos(b)*rx,y,z+Math.sin(b)*rz],[x+Math.cos(a)*rx,y,z+Math.sin(a)*rz],c);
    }
  };
  const sign=(text,x,z,facing=1)=>{
    const glyphs={...signLetters,J:['001','001','001','101','111'],C:['111','100','100','100','111']};
    const t=.14,w=(text.length*4-1)*t;
    trim(x,2.45,z,w+.55,1.15,.18,'6b707a');
    for(const side of [-.35,.35]) mesh.tube([x+w*side,0,z],[x+w*side,1.92,z],.063,.063,'696272',5);
    const at=(u,v)=>[x+u*facing,2.45+v,z+facing*.102];
    for(let i=0;i<text.length;i++){
      const glyph=glyphs[text[i]];
      if(!glyph) continue;
      for(let j=0;j<5;j++) for(let k=0;k<3;k++) if(glyph[j][k]==='1'){
        const u=-w/2+(4*i+k)*t,v=.35-j*t;
        mesh.quad(at(u,v),at(u,v-t*.88),at(u+t*.88,v-t*.88),at(u+t*.88,v),'fff1cc',0,true);
      }
    }
  };
  // Decorative nineteenth-century facades, alternating red brick and pale dressed stone, with real collision volumes.
  const house=(x,z,i,face=1,shop=false,w=9.6,d=11.4)=>{
    if(urbanReservedAt(x,z)||urbanRoadAt(x,z,Math.max(w,d)/2+5)) return;
    const h=7.1+(i%4)*.6,front=z+face*d/2;
    const color=['b27c73','c9a38c','b69491','c6b099','aa7b70','cba6a2'][i%6];
    box(x,z,w,d,h,color);hip(x,z,w+.48,d+.48,h,2.0,w*.45);
    // Narrow front gable, central stone band, and contrasting bay windows.
    mesh.tri([x-w*.38,h,front+face*.06],[x+w*.38,h,front+face*.06],[x,h+1.6,front+face*.06],color,0,true);
    mesh.tube([x-w*.38,h,front+face*.12],[x,h+1.6,front+face*.12],.09,.09,stone,5);
    mesh.tube([x,h+1.6,front+face*.12],[x+w*.38,h,front+face*.12],.09,.09,stone,5);
    for(const y of [2.4,4.35,h-1.08]){
      if(y===2.4&&shop) continue;
      for(const dx of [-w*.30,0,w*.30]){
        trim(x+dx,y,front+face*.045,1.58,1.65,.12,stone);
        trim(x+dx,y,front+face*.12,1.32,1.38,.092,'617a8b');
        trim(x+dx,y,front+face*.183,.065,1.38,.065,stone);
        trim(x+dx,y-.69,front+face*.183,1.72,.11,.18,stone);
      }
      trim(x,y+.9,front+face*.055,w+.14,.12,.19,'d4b8aa');
    }
    for(const side of [-1,1]){
      trim(x+side*(w/2-.16),h/2,front+face*.06,.25,h,.25,stone);
      for(const y of [2.5,4.5,h-1]){
        trim(x+side*(w/2+.03),y,z,.12,1.55,1.45,stone);
        trim(x+side*(w/2+.10),y,z,.085,1.26,1.15,'617a8b');
      }
    }
    trim(x,h-.16,front+face*.11,w+.22,.24,.25,stone);
    if(shop){
      trim(x,1.13,front+face*.10,w-.7,2.24,.15,'647787');
      for(const dx of [-w*.25,w*.25]) trim(x+dx,1.15,front+face*.18,w*.36,1.94,.09,'8ea8aa');
      trim(x,2.51,front+face*.14,w-.5,.36,.19,i%2?'845e73':'668a81');
      for(let k=0;k<8;k++){
        const a=x-(w-.55)/2+(w-.55)*k/8,b=a+(w-.55)/8;
        mesh.quad([a,2.58,front+face*.20],[a,2.25,front+face*1.35],[b,2.25,front+face*1.35],[b,2.58,front+face*.20],
          k%2?'e7c7a6':i%2?'ab7488':'799c90',0,true);
      }
    }else{
      trim(x-w*.27,1.08,front+face*.13,1.17,2.16,.19,'5e687b');
      trim(x,1.48,front+face*.12,1.42,1.63,.15,'728e98');
      trim(x+w*.28,1.48,front+face*.12,1.42,1.63,.15,'728e98');
      trim(x,3.65,front+face*.20,2.4,.32,.6,'b7958b');
      mesh.tube([x-1.1,4.12,front+face*.44],[x+1.1,4.12,front+face*.44],.035,.035,'766e7a',5);
      for(const dx of [-1.1,-.55,0,.55,1.1]) mesh.tube([x+dx,3.80,front+face*.44],[x+dx,4.12,front+face*.44],.028,.028,'766e7a',5);
    }
  };
  const patio=(x,z,i)=>{
    mesh.tube([x,0,z],[x,2.35,z],.055,.052,'8c7974',6);
    mesh.tube([x,2.06,z],[x,2.57,z],1.3,.055,i%2?'c69496':'82aaa0',10);
    mesh.tube([x,.72,z],[x,.83,z],.51,.51,'bca284',8);
    box(x-.8,z,.39,.39,.46,'9e8d92');box(x+.8,z,.39,.39,.46,'9e8d92');
  };

  for(const b of hoodBounds) rect(b.left,b.right,b.north,b.south,-.02,'aaa895');
  // Side streets link both blocks through a loose grid and leave side entrances for free riding.
  for(const [l,r,n,s] of [[603,885,493,503],[603,885,513,522],[630,639,400,530],[714,723,397,530],
    [858,867,389,530],[603,720,400,409],[747,886,480,489]]){
    rect(l,r,n,s,.009,'c2ac9e');
    if(r-l>s-n) rect(l,r,n+1.4,s-1.4,.016,'8a858e');else rect(l+1.4,r-1.4,n,s,.016,'8a858e');
  }

  // Reinkenstraat and the oval, green Sweelinckplein anchor the Duinoord side.
  for(const [i,x] of [608,619,630,641,652].entries()){
    if(!hoodRoadAt(x,416,11)) house(x,416,i,1,true);
    if(x<=641&&!hoodRoadAt(x,448,11)) house(x,448,i+3,-1,true);
  }
  rect(650,719,440,487,.023,'c2b3ad');
  oval(684,455,19,10.7,.028,'94a77e');
  oval(684,455,14.4,7.2,.032,'87a07e');
  for(const [i,[x,z]] of [[672,455],[680,450],[688,450],[696,455],[687,460]].entries()) tree(x,z,i,1.07);
  for(const [i,x] of [653,665,677,689,701,713].entries()) house(x,489,i+2,-1,false);
  for(const [x,z] of [[660,441],[704,444],[664,480],[698,481]]){if(!hoodRoadAt(x,z,7.2)) bench(x,z);lamp(x,z);}
  rail('Sweelinckplein_Park_Rail',[669,.62,481.5],[689,.62,481.5]);
  sign('REINKENSTRAAT',623,425,-1);sign('SWEELINCKPLEIN',684,463,1);

  // Prins Hendrikplein has a central fountain, small terraces, and a dedicated skate line on the south side.
  rect(726,786,429,478,.024,'c5b7ad');
  for(let x=726;x<786;x+=3.2) rect(x,x+.05,429,478,.029,'aca0aa');
  for(let z=429;z<478;z+=3.2) rect(726,786,z,z+.05,.029,'aca0aa');
  oval(751,455,10,7.0,.034,'91a57c');
  mesh.tube([752,0,455],[752,.53,455],3.05,3.05,'b9aba6',20);
  solids.push({x:752,z:455,w:5.7,d:5.7,base:0,top:.53});
  mesh.tube([752,.54,455],[752,.55,455],2.65,2.65,'80b9c9',20);
  mesh.tube([752,.55,455],[752,1.55,455],.55,.29,'c3b0a3',10);
  mesh.ellipsoid(752,1.69,455,.47,.23,.47,'e1c9a8',10,5);
  for(let i=0;i<7;i++){
    const angle=i*tau/7;const rim=[752+Math.cos(angle)*1.75,.58,455+Math.sin(angle)*1.75];
    mesh.tube([752,1.70,455],[752+Math.cos(angle)*.86,1.42,455+Math.sin(angle)*.86],.032,.025,'c5dfe0',5);
    mesh.tube([752+Math.cos(angle)*.86,1.42,455+Math.sin(angle)*.86],rim,.025,.02,'c5dfe0',5);
  }
  for(const [i,[x,z]] of [[733,460],[742,470],[764,453],[781,462]].entries()){
    if(!hoodRoadAt(x,z,9)) patio(x,z,i);
  }
  for(const [x,z] of [[729,470],[765,470],[782,445]]) if(!hoodRoadAt(x,z,8)) lamp(x,z);
  rail('Prins_Hendrikplein_Grind',[742,.60,464],[761,.60,464]);
  box(755,473,12,1.4,.35,'a899a1');rail('Prins_Hendrikplein_Ledge',[749,.45,473],[761,.45,473]);
  sign('PRINS HENDRIKPLEIN',743,435,-1);

  // Piet Heinstraat and Anna Paulownaplein continue the historic shopfronts and café terraces toward the centre.
  for(const [i,x] of [768,779,790,801,812,823].entries()){
    if(!hoodRoadAt(x,410,11)) house(x,410,i+1,1,true);
    if(!hoodRoadAt(x,439,11)) house(x,439,i+4,-1,true);
  }
  for(const [i,x] of [731,742,753,764,775,786,797,808,819,830].entries()) if(!hoodRoadAt(x,511,11)&&!urbanReservedAt(x,511)&&!urbanRoadAt(x,511,13)) house(x,511,i+1,-1,false);
  for(const [i,z] of [405,430,455,477,501].entries()){
    if(!hoodRoadAt(879,z,12)) house(879,z,i+3,1,i%2===0,12,12);
    if(!hoodRoadAt(855,z,12)&&z>421) house(855,z,i+1,-1,false,10.5,12);
  }
  rect(832,873,372,414,.023,'c1b5b1');
  oval(854,391,10.7,8,.029,'8fa183');
  for(const [i,[x,z]] of [[849,389],[857,385],[858,395]].entries()) tree(x,z,i,1.05);
  for(const [i,[x,z]] of [[866,381],[866,397],[846,407]].entries()) if(!hoodRoadAt(x,z,8)) patio(x,z,i+4);
  bench(850,400);lamp(866,408);sign('ANNA PAULOWNAPLEIN',850,382,1);
  sign('PIET HEINSTRAAT',794,416,-1);
  rail('Piet_Heinstraat_Rail',[778,.60,431.5],[801,.60,431.5]);
  rail('Anna_Paulownaplein_Rail',[845,.61,396],[845,.61,412]);
  for(const [i,x] of [778,795,810].entries()){
    if(!hoodRoadAt(x,433.5,8)) lamp(x,433.5);if(i%2===0&&!hoodRoadAt(x,404,9)) tree(x,404,i);
  }
  for(const [i,[x,z]] of [[612,476],[629,480],[648,514],[671,525],[699,520],[723,522],[778,485],[815,481],
    [868,464],[885,513],[895,400],[892,441],[742,405],[700,413],[669,409],[637,391]].entries()) if(!hoodRoadAt(x,z,9)&&!urbanReservedAt(x,z)&&!urbanRoadAt(x,z,10)) tree(x,z,i);

  const r=hoodKicker,left=r.x-r.w/2,right=r.x+r.w/2;
  for(let i=0;i<12;i++){
    const a=r.z-r.d/2+i*r.d/12,b=a+r.d/12;
    mesh.quad([left,r.height(a),a],[left,r.height(b),b],[right,r.height(b),b],[right,r.height(a),a],'b8878c');
    mesh.quad([left,0,a],[left,0,b],[left,r.height(b),b],[left,r.height(a),a],'8f687c');
    mesh.quad([right,0,b],[right,0,a],[right,r.height(a),a],[right,r.height(b),b],'8f687c');
  }
  mesh.quad([left,0,r.z-r.d/2],[right,0,r.z-r.d/2],[right,r.h,r.z-r.d/2],[left,r.h,r.z-r.d/2],'8f687c');
  mesh.tube([left,r.h+.03,r.z-r.d/2],[right,r.h+.03,r.z-r.d/2],.053,.053,paint,6);

  // Coral route connects Museumplaza through both districts to the existing Binnenhof route.
  const parts=hoodConnector.map(([x,z],i)=>{
    const [a,b]=hoodConnector[Math.max(0,i-1)],[c,d]=hoodConnector[Math.min(hoodConnector.length-1,i+1)],length=Math.hypot(c-a,d-b);
    return {x,z,sx:-(d-b)/length,sz:(c-a)/length};
  });
  const point=(p,side,y)=>[p.x+p.sx*side,y,p.z+p.sz*side];
  for(let i=1;i<parts.length;i++){
    const a=parts[i-1],b=parts[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    const band=(l,r,y,c)=>mesh.quad(point(a,l,y),point(b,l,y),point(b,r,y),point(a,r,y),c);
    if(i>5&&i<parts.length-1){band(-6.9,6.9,.037,'b9ada4');band(-5.3,5.3,.051,'82818b');}
    for(const side of [-1,1]) band(side*3.1-.10,side*3.1+.10,.084,paint);
    const nx=dx/len,nz=dz/len;
    for(let d=3;d<len-2;d+=8){
      const x=a.x+nx*d,z=a.z+nz*d;
      const p=(u,v)=>[x+nx*u-nz*v,.086,z+nz*u+nx*v];
      mesh.quad(p(.9,0),p(-.48,-.58),p(-.22,0),p(-.48,.58),paint,0,true);
    }
  }
  for(const [x,z] of [[605,422],[650,427],[649,473],[717,465],[737,436],[767,430],[805,432],[829,401],[848,365]]) if(!hoodRoadAt(x,z,7.6)) lamp(x,z);
  sign('DUINOORD',608,421,-1);sign('ZEEHELDENKWARTIER',735,451,-1);
}
