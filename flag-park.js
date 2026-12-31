'use strict';

// Two mirrored ends, one straight run down the middle. Everything above
// shoulder height is outside the chase camera's orbit.
function makeFlagPark(){
  const mesh=new Mesh(), shadows=new Mesh(), lightPools=new Mesh(), lamps=[];
  const rails=[], ramps=[], sides=[-1,1];
  const ink='24304a', white='fff0d6', gold='ffc452', shadow='281d43';
  const teams=[
    {end:1,color:'42eddf',dark:'127983',ground:'39556b',paint:'88fff2'},
    {end:-1,color:'ff694b',dark:'b44145',ground:'714658',paint:'ffbaa0'}
  ];

  // Four smooth rollers per outside line. Linear interpolation uses the exact
  // same cross sections for the deck, rider, shadows and camera.
  const rollerZ=Array.from({length:33},(_,i)=>1.15*Math.sin(i*Math.PI/16)**2);
  function kickerHeight(edge,az,back=az<17){
    // The short reverse bank lets riders roll off the rail and ride back
    // over a kicker. The 20 cm step at the lip triggers SkateSession's pop.
    const height=back?(az-14)/3:(23-az)*.2;
    return height*Math.min(1,(2.5-edge)/1.5);
  }
  function surface(x,z){
    const ax=Math.abs(x),az=Math.abs(z);
    if(ax>17&&ax<27&&az<32){
      const i=Math.floor(az);
      return lerp(rollerZ[i],rollerZ[i+1],az-i)*Math.min(1,(ax-17)/3,(27-ax)/3);
    }
    const edge=Math.abs(ax-12);
    if(edge>=2.5||az>=23||az<=14) return 0;
    return kickerHeight(edge,az);
  }
  const pumpTrack=(x,z)=>Math.abs(x)>17&&Math.abs(x)<27&&Math.abs(z)<32;

  function band(x,z,inner,outer,y,color,skip=0){
    const point=(i,r)=>[x+r*Math.cos(i*tau/48),y,z+r*Math.sin(i*tau/48)];
    for(let i=0;i<48;i++){
      if(skip&&i%skip===0) continue;
      if(inner===0) mesh.tri([x,y,z],point(i,outer),point(i+1,outer),color,0,true);
      else mesh.quad(point(i,inner),point(i,outer),point(i+1,outer),point(i+1,inner),color,0,true);
    }
  }
  function chevron(x,z,dir,span,length,y,color){
    for(const side of sides){
      const edge=x+side*span;
      mesh.quad([x,y,z],[edge,y,z-dir*length],[edge,y,z-dir*(length+.45)],[x,y,z-dir*.45],color,0,true);
    }
  }

  // The playing surface floats on a timber deck. Painted outer boards mark
  // the exact limits enforced by the match, including behind the goals.
  mesh.box(0,-.8,0,65,1.56,109,ink);
  for(const {end,color,dark,ground,paint} of teams){
    mesh.flat(0,end*26.5,62,53,0,ground);
    mesh.flat(0,end*14.5,14,29,.006,'4d5068');
    mesh.flat(0,end*53.65,65,1.7,.005,dark);
    mesh.flat(0,end*52.7,62,.6,.015,color);
    mesh.box(0,.27,end*53.8,65,.56,.45,ink);
    mesh.box(0,.55,end*53.8,65,.1,.49,color);
    for(const side of sides){
      mesh.flat(side*31.7,end*26.5,1.5,53,.005,dark);
      mesh.flat(side*30.7,end*26.2,.6,52.4,.015,color);
      mesh.box(side*31.75,.26,end*26.75,.45,.54,53.5,ink);
      mesh.box(side*31.75,.55,end*26.75,.49,.1,53.5,color);
      // Tapered lane stripes and inbound arrows frame the clear centre.
      mesh.flat(side*7,end*14.5,.15,29,.014,paint);
      mesh.quad([side*7,.014,end*29],[side*7.18,.014,end*29],
        [side*15,.014,end*43],[side*13,.014,end*43],color,0,true);
      mesh.flat(side*12,end*28.5,5,11,.008,dark);
      mesh.flat(side*22,end*36,10,8,.009,dark);
      for(const x of [12,22]) for(let i=0;i<3;i++){
        chevron(side*x,end*((x===12?24.5:33.5)+i*1.9),-end,1.6,.9,.018,i===0?white:color);
      }
      for(let i=0;i<11;i++){
        mesh.flat(side*28.9,end*(2.5+i*4.8),.7,2.4,.009,color);
        mesh.flat(side*5.7,end*(6+i*2.15),.19,.86,.016,paint);
      }
      for(let i=0;i<5;i++){
        mesh.flat(side*(11+i*3.7),end*50,2.75,.4,.01,paint);
      }
    }
    // The inner edge of the brightest ring is the 4 m pickup radius.
    const z=end*39;
    band(0,z,4.63,5.6,.015,ink);
    band(0,z,0,4,.023,dark);
    band(0,z,4,4.52,.025,color);
    band(0,z,4.52,4.63,.025,white);
    band(0,z,4.95,5.3,.025,paint,6);
    band(0,z,1.55,1.73,.029,color);
    addLightDisc(lightPools,[0,.04,z],a=>[6*Math.cos(a),.04,z+6*Math.sin(a)],color,.85);
    for(const dir of sides) for(let j=0;j<2;j++){
      chevron(0,z-dir*(6+j*1.38),dir,1.85,.78,.024,j?color:white);
    }
  }
  mesh.flat(0,0,62,.34,.018,white);
  band(0,0,0,5,.021,ink);
  band(0,0,4.62,5,.025,white);
  band(0,0,4,4.21,.025,gold,4);
  // Opposing pennants form the mark at midfield.
  for(const {end,color} of teams){
    const p=(x,z)=>[x*end,.029,z*end];
    mesh.quad(p(-3,.26),p(-1.6,2.7),p(2.2,2.7),p(.85,.26),color,0,true);
    mesh.tri(p(1.38,.26),p(2.72,2.7),p(3.2,.26),white,0,true);
  }

  for(const side of sides){
    const x=12*side;
    rails.push(makeRail([[x,1.08,-14],[x,1.08,14]],side<0?'Pier Rail':'Tribune Rail'));
    mesh.flat(x,0,3.8,28,.009,ink);
    shadows.flat(x+.36,.49,.27,28,.017,shadow,-1);
    mesh.box(x,.97,0,.24,.21,28,ink);
    mesh.box(x,1.063,0,.19,.037,28,white);
    for(let z=-13;z<=13;z+=3.25){
      mesh.box(x,.45,z,.15,.9,.19,ink);
      mesh.box(x,.15,z,.22,.3,.28,gold);
    }
    for(const {end,color,dark,paint} of teams){
      mesh.box(x,.99,end*7,.247,.095,14,color);
      for(const s of sides) mesh.flat(x+s*1.7,end*7,.1,14,.014,color);
      ramps.push({x,z:end*20,w:5,d:6,h:1.2,dir:-end});
      const cross=[-2.5,-1,-.82,.82,1,2.5];
      function row(az,back){
        return cross.map(dx=>[x+dx,.005+kickerHeight(Math.abs(dx),az,back),end*az]);
      }
      const rows=[row(23),row(17.37),row(17),row(17,true),row(14)];
      for(let i=0;i<rows.length-1;i++) for(let j=0;j<cross.length-1;j++){
        const a=rows[i], b=rows[i+1];
        const shade=i===1?white:i===2?ink:[dark,color,'a2a3ae',color,dark][j];
        mesh.quad(a[j],a[j+1],b[j+1],b[j],shade,0,true);
      }
      for(let az=0;az<32;az++){
        const point=(u,v)=>[side*u,surface(side*u,end*v)+.006,end*v];
        const edges=[17,20,20.18,23.82,24,27];
        for(let i=0;i<edges.length-1;i++){
          const a=edges[i], b=edges[i+1];
          const shade=[dark,paint,az%16===7||az%16===8?color:'8a899e',paint,dark][i];
          mesh.quad(point(a,az),point(b,az),point(b,az+1),point(a,az+1),shade,0,true);
        }
      }
    }
  }

  // Numbered end gates and racing pennants sit beyond the collision line.
  for(const [index,{end,color,dark}] of teams.entries()){
    const z=62*end, front=z-end*.64;
    mesh.box(0,6.6,z,21,2.1,1.15,ink);
    mesh.box(0,7.7,z,21,.14,1.22,color);
    mesh.box(0,5.55,z,21,.2,1.23,color);
    for(const side of sides){
      const x=side*9.65;
      mesh.box(x,2.6,z,1.16,6.2,1.16,ink);
      mesh.box(x,2.6,front,.7,5.6,.16,color);
      mesh.box(x,.45,z,1.6,2,1.6,dark);
      mesh.box(side*6,6.6,front,6,1.28,.17,dark);
      for(let j=0;j<4;j++){
        const a=side*(2.5+j*1.6);
        for(const v of sides){
          mesh.quad([a,6.6,front-end*.12],[a+side*.69,6.6+v*.74,front-end*.12],
            [a+side*1.24,6.6+v*.74,front-end*.12],[a+side*.55,6.6,front-end*.12],color,0,true);
        }
      }
      lamps.push([x,5.44,z]);
      for(let j=0;j<3;j++){
        const u=side*(15+6*j), h=9-j*1.2;
        mesh.box(u,h/2-1,z,.16,h+2,.16,ink);
        mesh.quad([u,h,z],[u,h-4,z],[u+2*side,h-2.7,z],[u+2*side,h-.35,z],j===1?white:color,0,true);
      }
    }
    const digit=index===0?['010','110','010','010','111']:['111','001','111','100','111'];
    digit.forEach((row,i)=>{
      for(let j=0;j<3;j++) if(row[j]==='1') mesh.box((1-j)*end*.37,7.26-i*.33,front,.38,.34,.2,white);
    });
  }

  // Beach-side grandstands, with low-cost cutout spectators facing the court.
  mesh.flat(53,0,42,128,-.58,'d9ab89');
  for(const {end,color,dark} of teams){
    for(let n=0;n<2;n++){
      const z=end*(13+n*25);
      for(let row=0;row<4;row++){
        const x=40+row*1.55, y=.48+row*.86;
        mesh.box(x,y/2-.4,z,1.6,y+.8,23,ink);
        mesh.box(x,y-.15,z,1.7,.3,23,row%2?dark:color);
        for(let j=0;j<20;j++){
          const k=j*17+row*23+n*9+end;
          if(k%7===0) continue;
          const pz=z-10.65+j*1.1+.18*Math.cos(k);
          const h=y+1.12+.17*Math.sin(k);
          const shirt=[color,white,ink,'493454',gold,dark,'6f5982'][Math.abs(k)%7];
          const p=(u,v)=>[x,v,pz+u];
          mesh.quad(p(-.23,y),p(.23,y),p(.31,h),p(-.31,h),shirt);
          mesh.quad(p(-.18,h),p(.18,h),p(.15,h+.37),p(-.15,h+.37),k%3?'593747':'f4b888');
          if(k%4===0) mesh.quad(p(.25,h-.3),p(.41,h-.12),p(.61,h+.55),p(.47,h+.57),shirt);
        }
      }
      mesh.box(44,7.25,z,10,.37,23,ink);
      mesh.box(38.9,7.18,z,.2,.4,23,color);
      for(const sign of sides) mesh.box(46,3.55,z+sign*11,.38,7.5,.4,ink);
    }
    for(let k=0;k<8;k++){
      const z=end*(6+12*k), h=9+12*(.5+.5*Math.cos(k*26));
      mesh.box(67,h/2-1,z,15,h+2,11,k%2?'9b7481':'906e8c');
      for(let y=2;y<h-1;y+=2.6) mesh.box(59.45,y,z,.2,1.23,9.7,y>12?'efb998':'655578');
    }
  }

  // Open sea, a low timber pier, the observation wheel and a striped beacon.
  mesh.flat(0,0,910,910,-1.7,'397e9c',1);
  mesh.flat(0,0,66,110,-.85,'785162');
  for(let i=0;i<20;i++){
    const x=-58-i*5.2,z=Math.sin(i*1.91)*137;
    const h=3+(i%5);
    mesh.box(x,-1.45,z,.97,.63,4.7,ink);
    mesh.tri([x,-1,z],[x,h,z],[x,-1,z+2.6],i%2?white:'ffa586',0,true);
    mesh.tri([x,-.75,z-.26],[x,h-.85,z-.26],[x,-.75,z-1.8],i%3?white:'e67174',0,true);
  }
  for(const end of sides){
    mesh.box(0,-.7,59*end,65,.4,10,ink);
    for(let x=-30;x<=30;x+=6) mesh.box(x,-1,62*end,.65,2,.65,ink);
  }
  mesh.box(-28,.1,-80,124,1.15,11,'805364');
  mesh.box(-28,.67,-80,124,.23,11.3,white);
  for(let x=-89;x<=33;x+=6) mesh.box(x,-1,-76,.64,2,.64,ink);
  const wheel=makeWheelMotion(), scale=2.05;
  const place=(u,v,w)=>[-29+scale*u,19+scale*v,-80+scale*w];
  for(const side of sides) mesh.tube(place(side*4,-9,0),place(0,0,0),.7,.33,ink,6);
  mesh.addModel(wheel.near.data,place);
  for(let i=0;i<14;i++){
    const angle=i*tau/14;
    mesh.addModel(wheel.cabins[i%2].data,(u,v,w)=>place(8*Math.cos(angle)+u,8*Math.sin(angle)+v,w));
  }
  mesh.tube(place(0,0,-.48),place(0,0,.48),1.85,1.85,'fc8870',12);
  mesh.tube(place(0,0,.48),place(0,0,.56),1.35,1.35,white,12);
  mesh.box(-24,-.24,77,32,1,16,ink);
  for(let i=0;i<7;i++){
    mesh.tube([-26,i*3.5,77],[-26,(i+1)*3.5,77],4-i*.29,4-(i+1)*.29,i%2?white:'db5048',12);
  }
  mesh.tube([-26,24.5,77],[-26,25.3,77],3.2,3.2,ink,12);
  mesh.tube([-26,25.3,77],[-26,28,77],1.85,1.85,'ffef9d',10);
  mesh.tube([-26,28,77],[-26,30.7,77],2.65,.18,ink,12);
  lamps.push([-26,26.8,75]);

  const none=()=>false, empty=()=>[];
  return {arena:true,flagPark:true,mesh,shadows,lightPools,lamps,murals:[],rails,ramps,
    surface,pumpTrack,nearbySolids:empty,cameraSolids:empty,district:()=>2,
    bowlAt:none,bowlSpot:none,pier:none,bridge:none,harbor:none};
}
