'use strict';

function makeSnowPark(){
  const mesh=new Mesh(), shadows=new Mesh(), lightPools=new Mesh(), lamps=[];
  const rails=[], ramps=[], forts=[], sides=[-1,1];
  const teams=[
    {end:1,color:'42eddf',dark:'177784',pale:'a4fff8'},
    {end:-1,color:'ff694b',dark:'ba4854',pale:'ffcab2'}
  ];
  const snow='f7fbff', frost='cbebff', blue='85bbdf', ink='233353', shadow='293658';
  const pine='174957', wood='773f42', beam='422d41', gold='ffc362', bulb='fff3b3';

  // Four rolling crests per outside lane. Interpolate each shoulder along
  // the mesh diagonal from outer low corner to inner high corner.
  const rollers=Array.from({length:29},(_,i)=>1.15*Math.sin(i*Math.PI/14)**2);
  const pumpTrack=(x,z)=>Math.abs(x)>18&&Math.abs(x)<24&&Math.abs(z)<28;
  function kicker(dx,az,reverse=az<13){
    // The lip drops 20 cm onto the reverse bank to trigger the board's pop.
    const across=(2.5-dx)/1.5;
    return reverse?Math.min(across,(az-10)/3):1.2*Math.min(across,(19-az)/6);
  }
  function surface(x,z){
    const ax=Math.abs(x), az=Math.abs(z);
    if(pumpTrack(x,z)){
      const i=Math.floor(az), low=Math.min(rollers[i],rollers[i+1]), high=Math.max(rollers[i],rollers[i+1]);
      const across=Math.min(1,(ax-18)/1.65,(24-ax)/1.65);
      const along=rollers[i]<rollers[i+1]?az-i:i+1-az;
      return low*across+(high-low)*Math.min(across,along);
    }
    const dx=Math.abs(ax-15);
    return dx<2.5&&az>10&&az<19?kicker(dx,az):0;
  }

  // Paint is just above the deck. A local projection lets the same six-arm
  // crystal appear on the centre dot and on both lodge gables.
  function snowflake(point,r,color){
    for(let i=0;i<6;i++){
      const a=i*tau/6, c=Math.cos(a), s=Math.sin(a);
      const p=(u,v)=>point(r*(u*c-v*s),r*(u*s+v*c));
      mesh.quad(p(0,-.055),p(1,-.055),p(1,.055),p(0,.055),color,0,true);
      for(const sign of sides){
        mesh.quad(p(.4,0),p(.75,.34*sign),p(.9,.34*sign),p(.55,0),color,0,true);
      }
    }
  }
  function circle(x,z,inner,outer,y,color,skip=0){
    const p=(i,r)=>[x+r*Math.cos(i*tau/48),y,z+r*Math.sin(i*tau/48)];
    for(let i=0;i<48;i++){
      if(skip&&i%skip===0) continue;
      if(inner) mesh.quad(p(i,inner),p(i,outer),p(i+1,outer),p(i+1,inner),color,0,true);
      else mesh.tri([x,y,z],p(i,outer),p(i+1,outer),color,0,true);
    }
  }
  function arrow(x,z,end,span,color){
    for(const side of sides){
      const p=(u,v)=>[x+side*u,.024,z+end*v];
      mesh.quad(p(0,0),p(span,span*.53),p(span,span*.53+.4),p(0,.4),color,0,true);
    }
  }

  // Ice-blue asphalt. Broad shards catch the sky between the curved
  // wheel marks. The lighter edge bands show where the boards rebound.
  mesh.flat(0,0,350,350,-.32,'abc8e1');
  mesh.box(0,-.23,0,51,.42,67,ink);
  mesh.flat(0,0,50,66,0,'79a8c9');
  for(const {end,color,dark,pale} of teams){
    const p=(x,z)=>[x,.002,z*end];
    mesh.quad(p(-19,0),p(-25,20),p(21,33),p(25,14),'75a5c6',0,true);
    mesh.tri(p(-19,0),p(25,14),p(14,0),'79a9ca',0,true);
    mesh.tri(p(-25,20),p(21,33),p(-25,33),'7daecd',0,true);
    for(let k=0;k<11;k++){
      const x=Math.sin(7.7*k)*9, z=end*(4+(k*13)%25), r=3+k%4;
      const point=(i,radius)=>[x+radius*Math.cos(k+i*.12),.004,z+radius*Math.sin(k+i*.12)];
      for(let i=0;i<10;i++){
        mesh.quad(point(i,r),point(i+1,r),point(i+1,r+.042),point(i,r+.042),'92c2db',0,true);
      }
    }
    mesh.flat(0,32.45*end,50,1.1,.008,dark);
    mesh.flat(0,31.8*end,50,.2,.009,color);
    mesh.flat(0,19.5*end,49,.16,.008,pale);
    mesh.box(0,.34,33.3*end,51.2,.72,.56,ink);
    mesh.box(0,.53,33.3*end,51.25,.25,.6,color);
    mesh.box(0,.78,33.3*end,51.35,.17,.69,snow);
    for(const side of sides){
      mesh.flat(side*24.65,end*16,.7,32,.009,dark);
      mesh.flat(side*24.19,end*16,.18,32,.01,color);
      mesh.box(side*25.3,.34,end*16.5,.56,.72,33,ink);
      mesh.box(side*25.3,.53,end*16.5,.6,.25,33,color);
      mesh.box(side*25.3,.78,end*16.5,.69,.17,33,snow);
      for(let i=0;i<8;i++){
        mesh.flat(side*(5+i*2.6),end*32.43,1.35,.46,.016,color);
        mesh.flat(side*24.65,end*(1.8+i*4),.35,1.75,.016,color);
      }
      const p=(x,z)=>[side*x,.012,end*z];
      mesh.quad(p(4.55,11),p(4.75,11),p(11.5,26),p(10,26),color,0,true);
      mesh.quad(p(5.5,11),p(5.68,11),p(11.8,24),p(11.38,24),pale,0,true);
      for(let i=0;i<4;i++) mesh.flat(side*4.65,end*(5.2+i*1.52),.18,.88,.015,snow);
      for(let i=0;i<3;i++) arrow(side*15,end*(20.5+i*1.6),end,1.6,i===0?snow:color);
      arrow(side*21,end*29,end,1.45,snow);
    }
    const z=25*end;
    circle(0,z,0,4.35,.006,'5482a7');
    circle(0,z,3.98,4.35,.014,color);
    circle(0,z,4.51,4.63,.014,snow);
    circle(0,z,3.28,3.49,.014,pale,4);
    circle(0,z,1.05,1.24,.014,color);
    for(let i=0;i<2;i++) arrow(0,end*(16.1+i*1.35),end,1.8,i?snow:color);
    addLightDisc(lightPools,[0,.03,z],a=>[5*Math.cos(a),.03,z+5*Math.sin(a)],color,.49);
  }
  mesh.flat(0,0,49,.31,.015,snow);
  circle(0,0,0,4.8,.019,'385e87');
  circle(0,0,4.4,4.8,.022,snow);
  circle(0,0,3.93,4.08,.022,'87d5ff',4);
  snowflake((x,z)=>[x,.025,z],3.24,frost);

  // Each fort is made of two staggered courses of snow blocks and one
  // continuous cap. All three courses fit inside the collision bounds.
  for(const {end,color,dark} of teams) for(const side of sides){
    const fort={x:8*side,z:9*end,w:6,d:2,h:1.4};
    forts.push(fort);
    const {x,z,w,d,h}=fort;
    shadows.flat(x+.43,z+.45,w+.28,d+.16,.028,shadow,-1);
    mesh.box(x,.63,z,w-.08,1.26,d-.08,'79a7cf');
    for(let row=0;row<2;row++){
      const joints=row?[-3,-2.25,-.75,.75,2.25,3]:[-3,-1.5,0,1.5,3];
      for(let i=1;i<joints.length;i++){
        const left=joints[i-1],right=joints[i];
        mesh.box(x+(left+right)/2,.31+row*.63,z,right-left-.044,.59,d,(i+row)%3?frost:'b6dcf8');
      }
    }
    mesh.box(x,h-.087,z,w,.174,d,snow);
    for(const sign of sides){
      const p=(u,v,offset=.009)=>[x+u,v,z+sign*(1+offset)];
      mesh.quad(p(-3,.76,.004),p(3,.76,.004),p(3,1.08,.004),p(-3,1.08,.004),dark,0,true);
      for(let i=0;i<5;i++){
        const u=-3+i*1.22;
        mesh.quad(p(u,.77),p(u+1,.77),p(u+1.12,1.07),p(u+.12,1.07),color,0,true);
      }
      mesh.flat(x+sign*2.52,z,.34,1.94,h+.006,color);
    }
  }

  for(const side of sides){
    const x=15*side;
    rails.push(makeRail([[x,1.08,-10],[x,1.08,10]],side<0?'Glacier Rail':'Summit Rail'));
    mesh.flat(x,0,3.8,20,.009,'416a92');
    shadows.flat(x+.45,.41,.26,20,.022,shadow,-1);
    mesh.box(x,.97,0,.24,.21,20,ink);
    mesh.box(x,1.06,0,.21,.04,20,snow);
    for(let z=-9;z<=9;z+=3){
      mesh.box(x,.45,z,.17,.9,.18,ink);
      mesh.box(x,.12,z,.31,.24,.34,gold);
    }
    for(const {end,color,dark,pale} of teams){
      mesh.box(x,.97,end*5,.25,.095,10,color);
      for(const sign of sides) mesh.flat(x+sign*1.73,end*5,.12,10,.017,color);
      ramps.push({x,z:16*end,w:5,d:6,h:1.2,dir:-end});
      const edges=[-1,-.81,.81,1];
      const row=(az,reverse)=>edges.map(dx=>[x+dx,.007+kicker(Math.abs(dx),az,reverse),end*az]);
      const rows=[row(19),row(13.45),row(13),row(13,true),row(10)];
      for(let i=0;i<rows.length-1;i++) for(let j=0;j<edges.length-1;j++){
        const a=rows[i], b=rows[i+1];
        const shade=i===1?snow:i===2?ink:j===1?'47789c':color;
        mesh.quad(a[j],a[j+1],b[j+1],b[j],shade,0,true);
      }
      for(const sign of sides){
        const outer=az=>[x+2.5*sign,.007,end*az];
        const j=sign<0?0:edges.length-1;
        mesh.quad(outer(19),rows[0][j],rows[2][j],outer(13),dark,0,true);
        mesh.tri(outer(13),rows[2][j],rows[3][j],ink,0,true);
        mesh.quad(outer(10),rows[4][j],rows[3][j],outer(13),dark,0,true);
      }
      const point=(u,v)=>[side*u,surface(side*u,end*v)+.012,end*v];
      const lane=[18,19.65,19.86,22.14,22.35,24];
      for(let z=0;z<28;z++) for(let i=0;i<lane.length-1;i++){
        const a=lane[i],b=lane[i+1];
        const shade=[dark,pale,z%14===6||z%14===7?color:'5587ac',pale,dark][i];
        const flip=(i===4)!==(rollers[z]>rollers[z+1]);
        const u=flip?b:a, v=flip?a:b;
        mesh.quad(point(u,z),point(v,z),point(v,z+1),point(u,z+1),shade,0,true);
      }
    }
  }

  // Keep the entire camera orbit free. Snowbanks immediately outside the
  // boards are low, and all poles, buildings and trees are over 9 m back.
  function panel(p,x,y,w,h,color,offset=0){
    mesh.quad(p(x-w/2,y-h/2,offset),p(x+w/2,y-h/2,offset),
      p(x+w/2,y+h/2,offset),p(x-w/2,y+h/2,offset),color,0,true);
  }
  function garland(p,width,high,sag,count){
    const point=(i,dy=0)=>{
      const t=2*i/count-1;
      return p(width*t/2,high+dy-sag*(1-t*t));
    };
    for(let i=0;i<count;i++){
      mesh.quad(point(i),point(i+1),point(i+1,.065),point(i,.065),beam);
      const [x,y,z]=point(i+.5,-.12);
      const lamp=(u,v)=>p(width*((i+.5)/count-.5)+u,y+v,.07);
      panel(lamp,0,0,.24,.28,i%3?bulb:gold);
      if(i%3===1) lamps.push([x,y,z]);
    }
  }
  for(const {end,color,dark,pale} of teams){
    // Chalet end stands, with two storeys of golden windows, timber
    // rafters and a crystal over the front door.
    const face=(u,v,offset=0)=>[u,v,end*(46-offset)];
    mesh.box(0,3.24,end*51,19,7,10,wood);
    mesh.tri(face(-9.5,6.74),face(9.5,6.74),face(0,12.12),wood,0,true);
    mesh.box(0,1.9,end*46,3.1,3.8,.5,beam);
    mesh.box(0,.27,end*45,4.6,.64,2.4,frost);
    mesh.box(0,4,end*45.9,19.5,.57,.79,beam);
    mesh.box(0,4.2,end*45.65,19.7,.2,1.52,snow);
    panel(face,0,1.96,2.33,2.89,dark,.28);
    panel(face,0,2.58,1.65,1.02,bulb,.31);
    for(const side of sides){
      for(const x of [1.71,5.47,9.21]) mesh.box(side*x,3.34,end*46,.4,6.9,.61,beam);
      for(const x of [3.59,7.35]) for(const y of [2.12,5.5]){
        const u=x*side, h=y>4?1.54:2.26;
        panel(face,u,y,2.89,h+.36,beam,.06);
        panel(face,u,y,2.52,h,gold,.07);
        panel(face,u,y+.2,2.52,h-.4,bulb,.08);
        panel(face,u,y,.14,h,wood,.09);
        panel(face,u,y+.13,2.52,.13,wood,.10);
      }
      const eave=side*10.88;
      const roof=(x,y)=>[face(x,y,1.46),face(x,y,-11.46)];
      const [fa,ba]=roof(0,12.18), [fb,bb]=roof(eave,6.09);
      const [ta,ua]=roof(0,12.87), [tb,ub]=roof(eave,6.78);
      mesh.quad(ta,tb,ub,ua,snow,0,true);
      mesh.quad(fa,fb,tb,ta,frost,0,true);
      mesh.quad(fb,bb,ub,tb,blue,0,true);
      mesh.quad(fa,ba,bb,fb,beam);
      mesh.quad(fa,fb,face(eave,5.57,1.46),face(0,11.66,1.46),beam,0,true);
      mesh.quad(face(side*8.9,4.3,.16),face(side*8.9,5.1,.16),
        face(side*7.7,6.69,.16),face(side*7.1,6.69,.16),beam);
      mesh.box(side*6,7.08,end*45.79,4.7,.42,.78,beam);
    }
    mesh.box(6*end,9.65,51*end,1.48,5,1.7,'90414b');
    mesh.box(6*end,12.16,51*end,1.87,.55,2,beam);
    mesh.box(6*end,12.5,51*end,1.95,.28,2.1,snow);
    const badge=(u,v)=>face(u,8.52+v,.6);
    for(let j=0;j<12;j++){
      const p=(i,r)=>face(r*Math.cos(i*tau/12),8.52+r*Math.sin(i*tau/12),.52);
      mesh.tri(face(0,8.52,.52),p(j,2.03),p(j+1,2.03),dark,0,true);
      mesh.quad(p(j,2.03),p(j+1,2.03),p(j+1,2.23),p(j,2.23),color,0,true);
    }
    snowflake(badge,1.7,snow);
    garland((u,v,d=0)=>face(u,v,1.73+d),20,6.4,1.37,18);
    for(const side of sides){
      const x=side*25, z=43*end;
      mesh.box(x,5,z,.23,10.6,.23,beam);
      mesh.box(x,9.78,z,.37,1.3,.38,gold);
      mesh.quad([x,9.1,z],[x,5.6,z],[x+2.6*side,6.22,z],[x+2.6*side,9.52,z],color,0,true);
      mesh.quad([x,8.3,z-.02*end],[x,7.78,z-.02*end],[x+2.59*side,8.36,z-.02*end],
        [x+2.59*side,8.88,z-.02*end],pale,0,true);
      garland((u,v,d=0)=>[side*(17.5+u),v,end*(43-d)],15,9.55,3.23,13);
      mesh.box(side*10,4.84,z,.21,10.25,.21,beam);
      mesh.box(side*10,9.85,z,.56,.81,.56,bulb);
      lamps.push([side*10,9.85,z-end*.3]);

      // Short grandstands sideline the rollers. Coat, scarf and hat are
      // simple cutouts because skaters only see them from inside the rink.
      const cz=13*end;
      for(let row=0;row<3;row++){
        const cx=36+row*1.65,y=.69+.95*row;
        mesh.box(side*cx,y/2-.2,cz,1.65,y+.4,21,wood);
        mesh.box(side*cx,y-.15,cz,1.7,.31,21,row%2?dark:color);
        for(let i=0;i<16;i++){
          const k=41+17*i+9*row+3*end+side;
          if(k%7===0) continue;
          const z=cz-9.73+1.29*i+.16*Math.sin(k);
          const h=1.1+.19*Math.cos(k);
          const p=(u,v,d=0)=>[side*(cx-d),y+v,z+u];
          const coat=[ink,dark,'5061a1',gold,color,'773756','31717d'][k%7];
          mesh.quad(p(-.28,0),p(.28,0),p(.35,h),p(-.35,h),coat);
          panel(p,0,h+.19,.39,.39,k%3?'f8bd99':'8a5055');
          panel(p,0,h-.06,.6,.16,k%2?snow:color,.03);
          panel(p,0,h+.39,.51,.22,k%3?color:gold,.03);
          if(k%4===0) mesh.quad(p(.27,h-.3),p(.39,h-.33),p(.71,h+.49),p(.52,h+.5),coat);
        }
      }
      mesh.box(40.9*side,3.18,cz,.5,7.1,21,beam);
      mesh.box(37.8*side,6.95,cz,8.5,.6,22,beam);
      mesh.box(37.8*side,7.37,cz,8.7,.4,22.2,snow);
      for(const sign of sides) mesh.box(34.56*side,3.3,cz+10.3*sign,.38,6.99,.38,beam);
      garland((u,v,d=0)=>[side*(33.45-d),v,cz+u],21,6.66,1.41,16);
    }
  }

  function drift(x,z,rx,rz,h){
    const rim=(i,r,y)=>[x+rx*r*Math.cos(i*tau/8),y,z+rz*r*Math.sin(i*tau/8)];
    for(let i=0;i<8;i++){
      const a=rim(i,.52,h*.77), b=rim(i+1,.52,h*.77);
      mesh.quad(rim(i,1,-.38),a,b,rim(i+1,1,-.38),frost);
      mesh.tri(a,[x,h,z],b,snow,0,true);
    }
  }
  // The hems of the three overlapping tiers alternate between pine needles
  // and a scalloped layer of snow. Open bottoms save faces in the forest.
  function fir(x,z,h){
    mesh.box(x,h*.1,z,h*.07,h*.29,h*.07,beam);
    for(let tier=0;tier<3;tier++){
      const ring=(i,r,y)=>{
        const a=i*tau/6+tier*.49;
        const radius=h*(.26-.046*tier)*r;
        return [x+radius*Math.cos(a),h*(y+tier*.216),z+radius*Math.sin(a)];
      };
      for(let i=0;i<6;i++){
        const lip=j=>ring(j,.88,j%2?.18:.24);
        const a=lip(i), b=lip(i+1);
        mesh.quad(ring(i,1,.13),a,b,ring(i+1,1,.13),i%3?pine:'277075');
        mesh.tri(a,ring(0,0,.57),b,i%2?frost:snow);
      }
    }
  }
  for(const {end,color,dark} of teams){
    for(let i=-3;i<=3;i++){
      drift(8.35*i,37*end,6.6,3.8,.51+.57*Math.cos(i*1.6)**2);
      drift(28.8*end,9.3*i,3.25,7.9,.61+.45*Math.sin(i*1.79)**2);
    }
    for(const side of sides){
      for(const [x,z,h] of [[13,55,14],[18,51,9],[22,57,17],[29,48,12],[32,36,13],[37,32,8],[42,37,16],[47,18,14],[43,2,11]]){
        fir(x*side,z*end,h+1.6*Math.cos(x*side+end*z));
      }
    }
    fir(-16*end,44*end,11);
    fir(-20*end,43*end,6.2);
    // Giant snowman in the open space opposite each pair of firs.
    const x=15*end, z=43.7*end;
    drift(x,z,4.2,3.9,.39);
    mesh.ellipsoid(x,1.42,z,1.62,1.56,1.62,snow,9,5);
    mesh.ellipsoid(x,3.35,z,1.2,1.18,1.2,snow,9,5);
    mesh.ellipsoid(x,4.97,z,.91,.93,.91,snow,9,5);
    mesh.tube([x,4,z],[x,4.37,z],1.02,.92,color,9);
    mesh.box(x+.46,3.62,z-end*1.08,.41,1.54,.21,dark);
    mesh.box(x+.46,3.08,z-end*1.08,.45,.21,.23,color);
    mesh.tube([x,5.43,z],[x,5.74,z],1,.94,dark,9);
    mesh.tube([x,5.74,z],[x,6.38,z],.91,.37,color,9);
    mesh.ellipsoid(x,6.55,z,.31,.33,.31,snow,6,3);
    for(const side of sides){
      mesh.box(x+side*.36,5.11,z-end*.8,.18,.22,.21,ink);
      mesh.tube([x+side*.97,3.35,z],[x+side*2.26,4.45,z],.095,.079,wood,5);
      mesh.tube([x+side*1.72,4,z],[x+side*2.35,3.98,z],.082,.067,wood,5);
    }
    mesh.tube([x,4.85,z-end*.74],[x-.4,4.79,z-end*1.63],.19,.01,'ff812d',7);
    for(let i=-1;i<=1;i++) mesh.box(x,3.29+i*.42,z-end*(1.17-.09*Math.abs(i)),.19,.2,.17,ink);
  }

  // Two closed mountain ranges. Each summit fans into a broken snowline
  // and a set of ridges, with the nearer foothills visible between peaks.
  const polar=(a,r,y)=>[r*Math.cos(a),y,r*Math.sin(a)];
  function mountains(radius,count,height,turn){
    const point=(i,r,h)=>polar((i+turn)*tau/count,r*radius,h*height);
    for(let i=0;i<count;i++){
      const peak=i+.5+.13*Math.cos(21*i);
      const h=.71+.29*Math.sin(i*7.7+turn)**2;
      const summit=point(peak,1,h);
      const ridge=j=>{
        const t=j/8;
        const shoulder=j===0||j===8;
        const y=shoulder?.34:h*(.4+.34*Math.sin(13*i+2*j)**2);
        return point(i+t,.83+(shoulder?0:.09*Math.sin(j*3.4)),y);
      };
      for(let j=0;j<8;j++){
        const a=ridge(j),b=ridge(j+1),lit=j<4;
        const ice=lit?(j%2?'fdf6ed':'d7e9f9'):(j%2?'8fa9d8':'acbee4');
        const cliff=lit?(j%2?'7790b9':'819ec0'):(j%2?'425681':'506995');
        mesh.tri(a,b,summit,ice,0,true);
        mesh.quad(a,b,point(i+(j+1)/8,.72,-.06),point(i+j/8,.72,-.06),cliff,0,true);
      }
    }
  }
  mountains(178,26,40,.23);
  mountains(117,19,27,.08);
  for(let i=0;i<214;i++){
    const a=i*tau/214, r=68+5*Math.sin(i*13.4), h=5+8*Math.cos(i*4.76)**2;
    mesh.tri(polar(a-.06,r,-.5),polar(a,r,h),polar(a+.06,r,-.5),i%2?'366479':'2c556b',0,true);
    mesh.tri(polar(a-.025,r-.4,h*.58),polar(a,r-.4,h),polar(a+.025,r-.4,h*.58),'abccdf',0,true);
  }

  const fortSolids=forts.map(f=>({...f,base:0,top:f.h}));
  const none=()=>false, empty=()=>[];
  return {arena:true,snowPark:true,mesh,shadows,lightPools,lamps,murals:[],rails,ramps,forts,
    surface,pumpTrack,nearbySolids:()=>fortSolids,cameraSolids:empty,district:()=>2,
    bowlAt:none,bowlSpot:none,pier:none,bridge:none,harbor:none};
}
