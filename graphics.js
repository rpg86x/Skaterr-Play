'use strict';

const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const lerp = (a, b, t) => a + (b - a) * t;
const tau = Math.PI * 2;
const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));
const normalize = v => {
  const scale = Math.hypot(...v) || 1;
  return v.map(n => n / scale);
};
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0);
const minus = (a, b) => a.map((n, i) => n - b[i]);
const palette = new Map();
const pixelLimits={low:1800000,medium:3800000,high:8500000};
const lightingLooks={
  aurora:{sky:'193069',horizon:'919ee7',mist:'889bc9',disc:'fff4c8',tint:[.91,.99,1.08],
    light:[-.35,.235,.91],shadow:.26,glow:.68},
  morning:{sky:'5b9ed0',horizon:'ffcea4',mist:'e2b9ae',disc:'fff8d3',tint:[1.08,1.035,1.01],
    light:[.13,.114,-.985],shadow:.24,glow:.12},
  sunset:{sky:'784483',horizon:'ffb28e',mist:'bf8298',disc:'ffe6a3',tint:[1.06,.98,.99],
    light:[-.79,.18,-.58],shadow:.25,glow:.17},
  afternoon:{sky:'5294d4',horizon:'e1ece0',mist:'bdd6d7',disc:'fff2bd',tint:[1.04,1.08,1.12],
    light:[-.62,.54,-.58],shadow:.19,glow:0},
  twilight:{sky:'26284d',horizon:'88678f',mist:'83749d',disc:'e7e8ff',tint:[.68,.74,.98],
    light:[-.62,.25,-.72],shadow:.29,glow:.64},
  night:{sky:'040b24',horizon:'293f6b',mist:'354675',disc:'f3f8ff',tint:[.48,.61,.90],
    light:[-.41,.195,-.89],shadow:.32,glow:.96}
};

// Adjust the sky and distant haze together, leaving foreground kit and course markings alone.
const seasonalAir={
  spring:{id:1,sky:[.85,1.14,1.08],haze:[1,1.08,1.05]},
  autumn:{id:2,sky:[1.2,.98,.89],haze:[1.11,.94,.83]},
  winter:{id:3,sky:[.9,1.11,1.17],haze:[.86,1.09,1.34]}
};
function airColor(hex,filter){
  const c=rgb(hex);
  return filter?c.map((v,i)=>Math.min(1,v*filter[i])):c;
}

// Match the source swatches before baked face shading. Green rails, clothing, gates,
// sports fields and lane paint deliberately have no entry. The existing seventh
// component stores water codes 1..3, so additional scenery needs no larger buffers.
const sceneryMaterials=new Map();
for(const [kind,colors] of [
  [4,`7d977c a5a579 93a583 709577 8aa26a 548a76 86a27b a1a970 729c79 78a471 779789 91b17a 639887
      81a47e 779181 789379 87aa81 85a18a 718e82 86a18b 98ad83 719781 89a27b 8da78c 719783 91a67f
      719983 a1b47e 9eb88c 92a783 86a387 8eac7a 9bb48c 719680 8fa77b 91a780 71977a 92a47c 88a27d
      a1b58b 8da78f c18d65 b97365 ceae76 719676 8ea879 a6b27e 678d80 6c9270 87a478 8fae80 658e80
      b0af70 729782 91ad7b 91ae7e 9aaa76 b7ae72 779c7b 9bb37e`], // trees and shrubs
  [5,`829278 879774 83a183 8ba17d 819c72 86a48a 8eaa86 7e9f76 85a485 88a582 8ea27c 92aa8a 87a786
      8da27c 8ca47e 76945f 91a96a 839f63 8da977 91a98a 98b18c 9da67b a5ac78 9eab80 a9af86 829d75
      8d9b78 a4976d 8c935d 8b955f 9a9d67 c3b37a`], // park turf and marram grass
  [6,'eabb91 e1bc99 e3a778 ffca99 d9b795 b8a478 c8ac85 e0c698 cdb788 b8ad7b b0ad80'], // dry beach and dunes
  [7,'fca3a9 f8afb0'] // low banks of coastal cloud
]) for(const color of colors.split(/\s+/)) sceneryMaterials.set(color,kind);

class GraphicsBudget {
  constructor(){
    this.preset='medium';
    this.reset();
  }
  reset(){
    this.seconds=0;
    this.frames=0;
    this.fps=0;
    this.slowWindows=0;
    this.fastWindows=0;
    this.retryIn=0;
  }
  record(dt,adaptive){
    if(dt<=0) return;
    this.seconds+=dt;
    this.frames++;
    if(this.seconds<1) return;
    this.fps=this.frames/this.seconds;
    this.retryIn=Math.max(0,this.retryIn-this.seconds);
    this.seconds=0;
    this.frames=0;
    if(!adaptive) return;
    if(this.preset==='medium'){
      this.slowWindows=this.fps<48?this.slowWindows+1:0;
      if(this.slowWindows>=2){
        this.preset='low';
        this.retryIn=18;
        this.fastWindows=0;
      }
    }else{
      this.fastWindows=this.fps>57?this.fastWindows+1:0;
      if(this.retryIn===0&&this.fastWindows>=10){
        this.preset='medium';
        this.slowWindows=0;
      }
    }
  }
}

function rgb(hex) {
  if (!palette.has(hex)) {
    const n = parseInt(hex, 16);
    palette.set(hex, [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]);
  }
  return palette.get(hex);
}

class Mesh {
  constructor() { this.data = []; }
  tri(a, b, c, color, water = 0, unlit = false) {
    const normal = normalize(cross(minus(b, a), minus(c, a)));
    const shade = unlit ? 1 : .73 + .27 * Math.max(0, dot(normal, [-.46, .83, .31]));
    const [r, g, bl] = rgb(color);
    if(water===0){
      water=sceneryMaterials.get(color)??0;
      if(water===4) water+=.49*(1+normal[1]); // up-facing canopy facets collect snow
    }
    this.data.push(...a,r*shade,g*shade,bl*shade,water,...b,r*shade,g*shade,bl*shade,water,...c,r*shade,g*shade,bl*shade,water);
  }
  quad(a,b,c,d,color,water=0,unlit=false) {
    this.tri(a,b,c,color,water,unlit);
    this.tri(a,c,d,color,water,unlit);
  }
  flat(x,z,w,d,y,c,water=0) {
    this.quad([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],c,water);
  }
  box(x,y,z,w,h,d,c,rotation=0) {
    const cos = Math.cos(rotation), sin = Math.sin(rotation);
    const points = [];
    for (const height of [-1,1]) {
      for (const [px,pz] of [[-1,-1],[-1,1],[1,1],[1,-1]]) {
        points.push([x+(px*w*cos+pz*d*sin)/2,y+height*h/2,z+(-px*w*sin+pz*d*cos)/2]);
      }
    }
    const p = points;
    this.quad(p[4],p[5],p[6],p[7],c);
    this.quad(p[3],p[2],p[1],p[0],c);
    for(let i=0;i<4;i++){
      const n=(i+1)%4;
      this.quad(p[i],p[n],p[n+4],p[i+4],c);
    }
  }
  tube(a,b,r1,r2,c,sides=8) {
    const axis=normalize(minus(b,a));
    const u=normalize(cross(axis,Math.abs(axis[1])>.85?[1,0,0]:[0,1,0]));
    const v=cross(axis,u);
    const ring=(p,r,i)=>p.map((n,k)=>n+r*(u[k]*Math.cos(i*tau/sides)+v[k]*Math.sin(i*tau/sides)));
    for(let i=0;i<sides;i++){
      const p=ring(a,r1,i), q=ring(a,r1,i+1), s=ring(b,r2,i+1), t=ring(b,r2,i);
      this.quad(p,q,s,t,c);
      this.tri(a,q,p,c);
      this.tri(b,t,s,c);
    }
  }
  ellipsoid(x,y,z,rx,ry,rz,c,sides=10,rings=6) {
    const vertex=(i,j)=>{
      const theta=tau*i/sides, phi=Math.PI*j/rings;
      return [x+rx*Math.sin(phi)*Math.cos(theta),y+ry*Math.cos(phi),z+rz*Math.sin(phi)*Math.sin(theta)];
    };
    for(let j=0;j<rings;j++) for(let i=0;i<sides;i++){
      this.quad(vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1),c);
    }
  }
  addModel(data, transform) {
    for(let i=0;i<data.length;i+=7) {
      this.data.push(...transform(data[i],data[i+1],data[i+2]),data[i+3],data[i+4],data[i+5],data[i+6]);
    }
  }
}

function partitionScene(data){
  const width=42, tiles=new Map(), large={triangles:[],bounds:null};
  for(let i=0;i<data.length;i+=21){
    const minX=Math.min(data[i],data[i+7],data[i+14]), maxX=Math.max(data[i],data[i+7],data[i+14]);
    const minZ=Math.min(data[i+2],data[i+9],data[i+16]), maxZ=Math.max(data[i+2],data[i+9],data[i+16]);
    if(maxX-minX>width||maxZ-minZ>width){
      large.triangles.push(i);
      continue;
    }
    const x=Math.floor((minX+maxX)/(2*width)), z=Math.floor((minZ+maxZ)/(2*width)), key=x+':'+z;
    let tile=tiles.get(key);
    if(!tile){
      tile={x,z,triangles:[],bounds:[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]};
      tiles.set(key,tile);
    }
    tile.triangles.push(i);
    const box=tile.bounds;
    box[0]=Math.min(box[0],minX);
    box[1]=Math.min(box[1],data[i+1]-.20,data[i+8]-.20,data[i+15]-.20);
    box[2]=Math.min(box[2],minZ);
    box[3]=Math.max(box[3],maxX);
    box[4]=Math.max(box[4],data[i+1]+.20,data[i+8]+.20,data[i+15]+.20);
    box[5]=Math.max(box[5],maxZ);
  }
  const vertices=new Float32Array(data.length), chunks=[];
  let end=0;
  for(const tile of [large,...[...tiles.values()].sort((a,b)=>a.x-b.x||a.z-b.z)]){
    if(!tile.triangles.length) continue;
    const start=end;
    for(const triangle of tile.triangles){
      for(let j=0;j<21;j++) vertices[end++]=data[triangle+j];
    }
    chunks.push({start:start/7,end:end/7,bounds:tile.bounds});
  }
  return {vertices,chunks};
}

function cameraPlanes(eye,right,up,back,horizontal,vertical,near,far){
  const forward=back.map(n=>-n);
  const side=(axis,sign,slope)=>{
    const vector=axis.map((n,i)=>forward[i]*slope+n*sign);
    return [...vector,-dot(vector,eye)];
  };
  return [
    side(right,1,horizontal),side(right,-1,horizontal),
    side(up,1,vertical),side(up,-1,vertical),
    [...forward,-dot(forward,eye)-near],[...back,-dot(back,eye)+far]
  ];
}

function intersectsView(box,planes){
  if(!box) return true;
  return planes.every(([x,y,z,offset])=>
    x*box[x<0?0:3]+y*box[y<0?1:4]+z*box[z<0?2:5]+offset>=-.01);
}

function cameraClearance(anchor,eye,solids){
  const ray=minus(eye,anchor), length=Math.hypot(...ray);
  if(length<.01) return 1;
  let closest=1;
  for(const solid of solids){
    const min=[solid.x-solid.w/2-.23,solid.base-.12,solid.z-solid.d/2-.23];
    const max=[solid.x+solid.w/2+.23,solid.top+.12,solid.z+solid.d/2+.23];
    let enter=-Infinity, exit=closest;
    for(let axis=0;axis<3;axis++){
      if(Math.abs(ray[axis])<1e-7){
        if(anchor[axis]<min[axis]||anchor[axis]>max[axis]){exit=-1;break;}
        continue;
      }
      const a=(min[axis]-anchor[axis])/ray[axis], b=(max[axis]-anchor[axis])/ray[axis];
      enter=Math.max(enter,Math.min(a,b));
      exit=Math.min(exit,Math.max(a,b));
    }
    if(enter>=0&&enter<=exit) closest=enter;
  }
  return closest===1?1:Math.max(.025,closest-.12/length);
}

function addLightDisc(mesh,center,edge,color,intensity){
  const tint=rgb(color);
  const rim=Array.from({length:12},(_,i)=>edge(i*tau/12));
  for(let i=0;i<rim.length;i++){
    mesh.data.push(...center,...tint,-2-intensity,...rim[i],...tint,-2,...rim[(i+1)%rim.length],...tint,-2);
  }
}

function lampHalos(positions,eye,right,up,back,lowDetail){
  const mesh=new Mesh(), reach=lowDetail?43:77;
  for(const [x,y,z] of positions){
    const dx=x-eye[0], dy=y-eye[1], dz=z-eye[2];
    if(dx*dx+dy*dy+dz*dz>reach*reach||dx*back[0]+dy*back[1]+dz*back[2]>=-.65) continue;
    const center=[x+back[0]*.15,y+back[1]*.15,z+back[2]*.15];
    const rim=angle=>center.map((value,i)=>value+.62*(right[i]*Math.cos(angle)+up[i]*Math.sin(angle)));
    addLightDisc(mesh,center,rim,'ffd99f',1);
  }
  return mesh;
}

// A replay uses the same articulated model as the player. Its seventh vertex
// component holds rim light per face, or negative opacity for trail and marker.
function shadeGhostFaces(mesh,back){
  const vertices=mesh.data;
  for(let i=0;i<mesh.bodyCount*7;i+=21){
    const ax=vertices[i+7]-vertices[i], ay=vertices[i+8]-vertices[i+1], az=vertices[i+9]-vertices[i+2];
    const bx=vertices[i+14]-vertices[i], by=vertices[i+15]-vertices[i+1], bz=vertices[i+16]-vertices[i+2];
    const nx=ay*bz-az*by, ny=az*bx-ax*bz, nz=ax*by-ay*bx;
    const facing=Math.abs(nx*back[0]+ny*back[1]+nz*back[2])/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
    const rim=1-clamp(facing,0,1);
    vertices[i+6]=vertices[i+13]=vertices[i+20]=rim*rim;
  }
  for(let i=mesh.bodyCount*7;i<vertices.length;i+=7){
    vertices[i+3]=0;
    vertices[i+4]=.35;
    vertices[i+5]=.58;
    vertices[i+6]=-.32*mesh.opacity;
  }
}

function appendGhostTrail(mesh,pose,replay,opacity){
  if(pose.speed<1.5) return;
  let head=pose;
  const wheel=(point,side,width)=>{
    const direction=point.rail?.travelHeading??point.heading;
    const offset=side*(boards[pose.board].width*.58+width);
    return [point.x+Math.cos(direction)*offset,point.y+.095,point.z+Math.sin(direction)*offset];
  };
  // Sample the recorded trajectory so the light ribbons follow jumps and bends.
  for(let i=1;i<=7;i++){
    const tail=replay.sample(replay.elapsed-i*.04);
    if(!tail||Math.hypot(head.x-tail.x,head.y-tail.y,head.z-tail.z)>1.8) break;
    const taper=1-(i-1)/7;
    for(const side of [-1,1]){
      const onHead=width=>wheel(head,side,width*taper);
      const onTail=width=>wheel(tail,side,width*(1-i/7));
      const alpha=-opacity*taper;
      mesh.quad(onHead(-.077),onHead(.077),onTail(.077),onTail(-.077),'00baff',alpha*.34,true);
      mesh.quad(onHead(-.023),onHead(.023),onTail(.023),onTail(-.023),'aaffff',alpha*.96,true);
    }
    head=tail;
  }
}

function drawGhost(pose,player,models,world,camera,replay){
  const back=normalize(minus(camera.eye,camera.target));
  const toGhost=minus([pose.x,pose.y+.9,pose.z],camera.eye);
  const depth=-dot(toGhost,back);
  if(depth<=1||depth>=160) return null;
  const visibility=clamp((depth-1)/1.8,0,1)*clamp((160-depth)/32,0,1);
  // Fade a passing ghost when it sits between the camera and the rider.
  const toPlayer=minus([player.x,player.y+.9,player.z],camera.eye);
  const groundRay=[toPlayer[0],0,toPlayer[2]];
  const along=clamp(dot(toGhost,groundRay)/Math.max(.01,dot(groundRay,groundRay)),0,1);
  const [dx,dy,dz]=toGhost.map((value,i)=>value-along*toPlayer[i]);
  const gap=Math.hypot(dx,Math.max(0,Math.abs(dy)*along-.88),dz);
  const opacity=visibility*clamp((gap-.08)/.98,0,1);
  const markerOpacity=Math.max(visibility*(along*2-1),opacity);
  if(markerOpacity===0) return null;
  const mesh=opacity>0?drawSkater(pose,models,world):new Mesh();
  mesh.opacity=opacity;
  mesh.bodyCount=mesh.shadowStart??0;
  shadeGhostFaces(mesh,back);
  if(opacity>0) appendGhostTrail(mesh,pose,replay,opacity);

  // Billboard a chevron above the cap. It stays legible at long range and
  // still shows where the ghost is at the starting line, during overlap.
  const right=normalize(cross([0,1,0],back)), up=cross(back,right);
  const scale=Math.max(1,depth*.082);
  const base=[pose.x,pose.y+1.98+.10*scale,pose.z];
  const point=(x,y)=>base.map((value,i)=>value+scale*(right[i]*x+up[i]*y));
  for(const side of [-1,1]){
    mesh.quad(point(0,0),point(.30*side,.17),point(.30*side,.34),point(0,.18),'07334f',-markerOpacity,true);
    mesh.quad(point(0,.044),point(.26*side,.19),point(.26*side,.28),point(0,.136),'77ffff',-markerOpacity,true);
  }
  return mesh;
}

function createGhostPass(gl,shader){
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,`
    attribute vec3 position;
    attribute vec3 color;
    attribute float rim;
    uniform mat4 view;
    uniform mat4 projection;
    uniform float opacity;
    varying vec4 light;
    varying vec2 scan;
    void main(){
      gl_Position=projection*view*vec4(position,1.);
      if(rim<0.){
        light=vec4(color,-rim);
        scan=vec2(0.);
      }else{
        float shade=smoothstep(.13,.74,dot(color,vec3(.30,.60,.10)));
        vec3 tint=mix(vec3(.015,.20,.46),vec3(.06,.98,1.),shade);
        tint=mix(tint,vec3(.80,1.,1.),min(1.,rim*1.35+.55*shade*shade));
        light=vec4(tint,opacity*(.74+.23*rim));
        scan=vec2(position.y,1.);
      }
    }`));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec4 light;
    varying vec2 scan;
    uniform float phase;
    void main(){
      float band=smoothstep(.43,.50,abs(fract(scan.x*1.6-phase)-.5))*scan.y;
      gl_FragColor=vec4(light.rgb+band*vec3(.22,.38,.38),light.a);
    }`));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  const buffer=gl.createBuffer();
  const uniform=Object.fromEntries(['view','projection','phase','opacity'].map(name=>[name,gl.getUniformLocation(program,name)]));
  const attrs=[['position',3,0],['color',3,12],['rim',1,24]].map(([name,size,offset])=>[gl.getAttribLocation(program,name),size,offset]);
  return (mesh,view,projection,clock)=>{
    gl.useProgram(program);
    gl.uniformMatrix4fv(uniform.view,false,view);
    gl.uniformMatrix4fv(uniform.projection,false,projection);
    gl.uniform1f(uniform.phase,(clock*.65)%1);
    gl.uniform1f(uniform.opacity,mesh.opacity);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.data),gl.STREAM_DRAW);
    for(const [index,size,offset] of attrs){
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index,size,gl.FLOAT,false,28,offset);
    }
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLES,mesh.bodyCount,mesh.data.length/7-mesh.bodyCount);
    if(mesh.bodyCount){
      // Only blend the nearest surface of the rider, never the hidden layers
      // inside the jacket, sleeves or wheels.
      gl.colorMask(false,false,false,false);
      gl.depthMask(true);
      gl.drawArrays(gl.TRIANGLES,0,mesh.bodyCount);
      gl.depthMask(false);
      gl.colorMask(true,true,true,true);
      gl.depthFunc(gl.EQUAL);
      gl.drawArrays(gl.TRIANGLES,0,mesh.bodyCount);
      gl.depthFunc(gl.LESS);
    }
    gl.disable(gl.BLEND);
    for(const [index] of attrs) gl.disableVertexAttribArray(index);
  };
}

function createRenderer(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
  if(!gl) throw new Error('WebGL is unavailable. Try Edge or Chrome with hardware acceleration enabled.');
  const shader=(type,source)=>{
    const object=gl.createShader(type);
    gl.shaderSource(object,source);
    gl.compileShader(object);
    if(!gl.getShaderParameter(object,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(object));
    return object;
  };
  const renderGhost=createGhostPass(gl,shader);
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,`
    attribute vec3 position;
    attribute vec3 color;
    attribute float water;
    uniform mat4 view;
    uniform mat4 projection;
    uniform mediump float time;
    uniform mediump vec4 weather; // wind direction xz, strength / 12, season
    uniform mediump float moonlight;
    varying vec3 tint;
    varying vec3 world;
    varying float distanceToEye;
    varying float wet;
    vec3 surfaceColor(){
      float season=weather.w;
      if(water<4.) return color;
      if(water>=7.){
        if(moonlight>.5) return color*vec3(.41,.66,1.);
        if(season>2.5) return color*vec3(.84,1.23,1.43);
        if(season>.5 && season<1.5) return color*vec3(1.,1.24,1.25);
        return color;
      }
      if(season<.5) return color;
      if(water>=6.){
        if(season>2.5) return mix(color,vec3(.87,.91,.98),.82);
        return color*(season>1.5?vec3(1.02,.91,.79):vec3(1.,1.05,1.08));
      }
      float shade=clamp(color.g*1.52,.55,1.08);
      if(water>=5.){
        if(season>2.5) return shade*vec3(.84,.9,.98);
        if(season>1.5) return shade*vec3(.75,.57,.32);
        return color*vec3(.97,1.23,.99);
      }
      // Retain the faceted light and use each species' original hue to vary the canopy.
      float hue=color.r-color.b;
      if(season>2.5){
        float cap=smoothstep(4.45,4.76,water);
        return shade*mix(vec3(.24,.43,.48),vec3(.96,.98,1.),cap);
      }
      if(season>1.5){
        return shade*mix(vec3(.84,.26,.16),vec3(1.,.75,.26),smoothstep(-.07,.13,hue));
      }
      vec3 leaf=mix(vec3(.36,.73,.47),vec3(.76,.88,.36),smoothstep(-.11,.1,hue));
      return shade*mix(leaf,vec3(1.,.71,.79),smoothstep(.102,.132,hue));
    }
    void main(){
      world=position;
      wet=water>=4.?0.:water;
      if((wet>.5 && wet<1.5)||wet>2.5){
        float wave=.13*sin(world.x*.66+world.z*.19+time*1.65)+.06*cos(world.z*.69-time*2.15);
        if(weather.z>0.){
          float drift=dot(world.xz,weather.xy);
          wave=mix(wave,.19*sin(drift*.71-time*2.4),weather.z*.78);
        }
        world.y+=wave;
      }
      vec4 camera=view*vec4(world,1.);
      gl_Position=projection*camera;
      distanceToEye=-camera.z;
      tint=surfaceColor();
    }`));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    uniform mediump float time;
    uniform mediump vec4 weather;
    uniform mediump float moonlight;
    uniform float detail;
    uniform vec3 sceneTint;
    uniform vec3 mistColor;
    uniform float shadowOpacity;
    uniform float glowOpacity;
    varying vec3 tint;
    varying vec3 world;
    varying float distanceToEye;
    varying float wet;
    void main(){
      vec3 base=tint;
      float mist=smoothstep(56.,275.,distanceToEye);
      if(wet< -1.5){
        float glow=clamp(-wet-2.,0.,1.);
        gl_FragColor=vec4(base,glow*glow*glowOpacity*(1.-mist*.85));
        return;
      }
      if(wet<-.5){
        gl_FragColor=vec4(base,shadowOpacity*(1.-mist*.85));
        return;
      }
      if(wet>1.5 && wet<2.5){
        float ripple=sin(world.z*2.9+sin(world.x*.9)*1.5+time*.9);
        base=mix(vec3(.32,.45,.48),vec3(.44,.60,.59),.45+.22*ripple);
      }else if(wet>.5){
        float waves=sin(world.x*1.52+sin(world.z*.29+time)*1.25+time*2.);
        float swell=sin(world.z*.35-world.x*.16+time*1.2);
        if(weather.z>0.){
          float chop=sin(dot(world.xz,weather.xy)*1.46-time*4.9+swell*.85);
          waves=mix(waves,chop,.84*weather.z);
        }
        base=mix(vec3(.13,.35,.52),vec3(.39,.64,.68),.44+.19*waves+.16*swell);
        float glint=pow(max(0.,waves),22.)*pow(max(0.,swell),5.);
        float foam=wet>2.5?.22+.46*smoothstep(-.4,.8,waves):0.;
        foam+=.64*weather.z*smoothstep(1.29,1.8,waves+swell);
        vec3 crest=mix(vec3(1.,.79,.66),vec3(.86,.95,1.),max(weather.z,moonlight));
        base=mix(base,crest,min(.75,glint*.56*detail+foam));
      }
      if(wet>.5){
        if(weather.w>2.5) base=mix(base,vec3(.45,.69,.83),.25);
        else if(weather.w>1.5) base*=vec3(1.14,.91,.86);
        else if(weather.w>.5) base*=vec3(.9,1.08,1.03);
      }else if(detail>.5 && abs(world.y)<.045){
        vec2 tile=abs(fract(world.xz*vec2(.72,.39))-.5);
        float edge=smoothstep(.479,.50,max(tile.x,tile.y));
        base*=1.-edge*.08*(1.-smoothstep(12.,57.,distanceToEye));
      }
      gl_FragColor=vec4(mix(base*sceneTint,mistColor,mist*.9),1.);
    }`));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer=gl.createBuffer(), moving=gl.createBuffer(), shadowBuffer=gl.createBuffer();
  const poolBuffer=gl.createBuffer(), haloBuffer=gl.createBuffer();
  const view=gl.getUniformLocation(program,'view'), projection=gl.getUniformLocation(program,'projection');
  const time=gl.getUniformLocation(program,'time'), detail=gl.getUniformLocation(program,'detail');
  const weatherUniform=gl.getUniformLocation(program,'weather'), moonlight=gl.getUniformLocation(program,'moonlight');
  const lighting=gl.getUniformLocation(program,'sceneTint'), mist=gl.getUniformLocation(program,'mistColor');
  const shadowOpacity=gl.getUniformLocation(program,'shadowOpacity');
  const glowOpacity=gl.getUniformLocation(program,'glowOpacity');
  const attrs=[['position',3,0],['color',3,12],['water',1,24]].map(([name,size,offset])=>[gl.getAttribLocation(program,name),size,offset]);
  const paint=gl.createProgram();
  gl.attachShader(paint,shader(gl.VERTEX_SHADER,`
    attribute vec3 position;
    attribute vec2 imageUV;
    uniform mat4 view;
    uniform mat4 projection;
    varying vec2 uv;
    varying float distanceToEye;
    void main(){
      vec4 camera=view*vec4(position,1.);
      gl_Position=projection*camera;
      distanceToEye=-camera.z;
      uv=imageUV;
    }`));
  gl.attachShader(paint,shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    uniform sampler2D mural;
    uniform vec3 sceneTint;
    uniform vec3 mistColor;
    varying vec2 uv;
    varying float distanceToEye;
    void main(){
      vec3 color=texture2D(mural,uv).rgb*sceneTint;
      gl_FragColor=vec4(mix(color,mistColor,smoothstep(56.,275.,distanceToEye)*.9),1.);
    }`));
  gl.linkProgram(paint);
  if(!gl.getProgramParameter(paint,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(paint));
  const paintUniform=Object.fromEntries(['view','projection','sceneTint','mistColor','mural']
    .map(name=>[name,gl.getUniformLocation(paint,name)]));
  const paintPosition=gl.getAttribLocation(paint,'position'), paintUV=gl.getAttribLocation(paint,'imageUV');
  const paintings=[];
  const sky=gl.createProgram();
  gl.attachShader(sky,shader(gl.VERTEX_SHADER,`
    attribute vec2 screen;
    varying vec2 uv;
    void main(){ uv=screen; gl_Position=vec4(screen,1.,1.); }`));
  gl.attachShader(sky,shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec2 uv;
    uniform vec3 rightVector;
    uniform vec3 upVector;
    uniform vec3 backVector;
    uniform vec2 spread;
    uniform vec3 zenith;
    uniform vec3 horizon;
    uniform vec3 light;
    uniform vec3 discColor;
    uniform float sunrise;
    uniform float stars;
    uniform float auroraTime;
    vec3 nightSky(vec3 ray){
      vec3 tint=mix(horizon,zenith,smoothstep(-.045,.365,ray.y));
      if(ray.y<=0.) return tint;
      // Stereographic sky coordinates keep stars round all the way to the horizon.
      // A single cell lookup made from multiplies avoids per-pixel trig and textures.
      vec2 grid=ray.xz*(48./(1.+ray.y));
      vec2 cell=floor(grid);
      vec3 seed=fract(cell.xyx*vec3(.137,.213,.093));
      seed+=dot(seed,seed.yzx+3.1);
      seed=fract((seed.xxy+seed.yzz)*seed.zyx);
      if(seed.z>.918){
        vec2 delta=fract(grid)-(.14+.72*seed.xy);
        float pin=1.-smoothstep(0.,.004+.009*seed.x,dot(delta,delta));
        vec3 hue=mix(vec3(.64,.8,1.),vec3(1.,.92,.76),seed.y);
        tint+=hue*pin*(.52+.48*seed.x)*smoothstep(.015,.14,ray.y);
      }
      vec3 offset=ray-normalize(light);
      float radius=length(offset);
      float halo=1.-smoothstep(.028,.25,radius);
      tint+=vec3(.12,.22,.38)*halo*halo;
      if(radius<.05){
        vec2 face=vec2(dot(offset,vec3(.908,0.,-.418)),offset.y);
        float maria=1.-smoothstep(.010,.013,length(face-vec2(-.017,.012)));
        maria+=1.-smoothstep(.006,.008,length(face-vec2(.016,-.016)));
        maria+=1.-smoothstep(.004,.006,length(face-vec2(.024,-.003)));
        vec3 moon=discColor-vec3(.13,.1,.06)*(maria+smoothstep(.03,.05,radius));
        tint=mix(tint,moon,1.-smoothstep(.045,.048,radius));
      }
      return tint;
    }
    void main(){
      vec3 ray=normalize(rightVector*uv.x*spread.x+upVector*uv.y*spread.y-backVector);
      if(stars>1.5){
        gl_FragColor=vec4(nightSky(ray),1.);
        return;
      }
      float rise=smoothstep(-.035,mix(.63,.39,sunrise),ray.y);
      vec3 tint=mix(horizon,zenith,rise);
      if(sunrise>.5){
        float blush=1.-smoothstep(.015,.153,abs(ray.y-.137));
        tint=mix(tint,vec3(1.,.64,.67),blush*.37);
      }
      float alignment=dot(ray,normalize(light));
      float disc=smoothstep(.99815,.9989,alignment);
      float halo=pow(smoothstep(.89,1.,alignment),3.);
      tint=mix(tint,discColor,disc+(1.-disc)*halo*(.25+.29*sunrise));
      if(auroraTime>=0.0 && ray.y>0.0){
        float s=ray.x*5.+ray.z*3.+auroraTime*.13;
        float y=ray.y-.185-.054*sin(s)-.018*sin(s*2.7);
        float curtain=smoothstep(-.046,.012,y)*(1.-smoothstep(.012,.205,y));
        float folds=.72+.13*cos(s*5.-auroraTime*.4)+.09*sin(28.*s+y*9.);
        tint+=mix(vec3(.09,.62,.48),vec3(.39,.17,.48),.45+.45*sin(s*.71))*curtain*folds;
      }
      if(stars>.5 && ray.y>.19){
        vec2 cell=floor((ray.xz+1.)*128.);
        float seed=fract(sin(dot(cell,vec2(13.71,17.26)))*4375.21);
        float pin=smoothstep(.85,1.,1.-length(fract((ray.xz+1.)*128.)-.5));
        tint+=step(.985,seed)*pin*.22*smoothstep(.22,.6,ray.y);
      }
      gl_FragColor=vec4(tint,1.);
    }`));
  gl.linkProgram(sky);
  if(!gl.getProgramParameter(sky,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(sky));
  const skyScreen=gl.getAttribLocation(sky,'screen');
  const skyUniform=Object.fromEntries(['rightVector','upVector','backVector','spread','zenith','horizon','light','discColor','sunrise','stars','auroraTime']
    .map(name=>[name,gl.getUniformLocation(sky,name)]));
  const skyBuffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const [maxWidth,maxHeight]=gl.getParameter(gl.MAX_VIEWPORT_DIMS);
  const maxRenderbuffer=gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);
  const maxTextureSize=gl.getParameter(gl.MAX_TEXTURE_SIZE);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,0);
  let chunks=[], shadowCount=0, poolCount=0, submittedVertices=0, totalVertices=0, uploadId=0;

  return {
    get texturedCount(){return paintings.length;},
    get sceneTriangles(){return {drawn:submittedVertices/3,total:totalVertices/3};},
    upload({mesh,shadows,murals,lightPools}){
      const currentUpload=++uploadId;
      for(const {texture,vertexBuffer} of paintings){
        gl.deleteTexture(texture);
        gl.deleteBuffer(vertexBuffer);
      }
      paintings.length=0;
      const scene=partitionScene(mesh.data);
      chunks=scene.chunks;
      totalVertices=scene.vertices.length/7;
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,scene.vertices,gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER,shadowBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(shadows.data),gl.STATIC_DRAW);
      shadowCount=shadows.data.length/7;
      gl.bindBuffer(gl.ARRAY_BUFFER,poolBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(lightPools.data),gl.STATIC_DRAW);
      poolCount=lightPools.data.length/7;
      // WebGL restricts local images on direct file launches. The wall still renders in that edition.
      if(location.protocol==='file:') return;
      for(const {file,data} of murals){
        const picture=new Image();
        picture.onload=()=>{
          if(currentUpload!==uploadId||gl.isContextLost()||picture.width>maxTextureSize||picture.height>maxTextureSize) return;
          const texture=gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D,texture);
          try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,picture);}
          catch{gl.deleteTexture(texture);return;}
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
          const vertexBuffer=gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);
          gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
          paintings.push({texture,vertexBuffer});
        };
        picture.src=file;
      }
    },
    draw(camera, model, clock, quality, skyMode, lamps, pane=null, weather=null){
      const cssWidth=Math.max(1,canvas.clientWidth), cssHeight=Math.max(1,canvas.clientHeight);
      const requestedScale=quality==='high'?clamp(devicePixelRatio||1,1.25,1.7):quality==='low'?.65:1;
      const scale=Math.min(requestedScale,Math.sqrt(pixelLimits[quality]/(cssWidth*cssHeight)),
        Math.min(maxRenderbuffer,maxWidth)/cssWidth,Math.min(maxRenderbuffer,maxHeight)/cssHeight);
      const fullWidth=Math.max(pane===null?1:2,Math.floor(cssWidth*scale)), height=Math.max(1,Math.floor(cssHeight*scale));
      if(canvas.width!==fullWidth||canvas.height!==height){canvas.width=fullWidth;canvas.height=height;}
      const half=Math.floor(fullWidth/2), left=pane===1?half:0;
      const width=pane===null?fullWidth:pane===0?half:fullWidth-half;
      gl.viewport(left,0,width,height);
      if(pane!==null){
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(left,0,width,height);
      }
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);
      const look=lightingLooks[skyMode], air=seasonalAir[weather?.season];
      const haze=airColor(look.mist,air?.haze);
      const wind=clamp(weather?.strength??0,0,12)/12;
      const back=normalize(minus(camera.eye,camera.target)), right=normalize(cross([0,1,0],back)), up=cross(back,right);
      const viewMatrix=new Float32Array([
        right[0],up[0],back[0],0,right[1],up[1],back[1],0,right[2],up[2],back[2],0,
        -dot(right,camera.eye),-dot(up,camera.eye),-dot(back,camera.eye),1
      ]);
      const f=1/Math.tan(.55), near=.12, far=520;
      const projectionMatrix=new Float32Array([f*height/width,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0]);
      gl.uniformMatrix4fv(view,false,viewMatrix);
      gl.uniformMatrix4fv(projection,false,projectionMatrix);
      gl.uniform1f(time,clock);
      gl.uniform1f(detail,quality==='low'?0:1);
      gl.uniform3fv(lighting,look.tint);
      gl.uniform3fv(mist,haze);
      gl.uniform4f(weatherUniform,weather?.windX??0,weather?.windZ??0,wind,air?.id??0);
      gl.uniform1f(moonlight,skyMode==='night'?1:0);
      gl.uniform1f(shadowOpacity,look.shadow);
      gl.uniform1f(glowOpacity,look.glow);
      const bindMesh=buf=>{
        gl.bindBuffer(gl.ARRAY_BUFFER,buf);
        for(const [index,size,offset] of attrs){
          gl.enableVertexAttribArray(index);
          gl.vertexAttribPointer(index,size,gl.FLOAT,false,28,offset);
        }
      };
      bindMesh(buffer);
      const planes=cameraPlanes(camera.eye,right,up,back,width/(height*f),1/f,near,far);
      submittedVertices=0;
      let first=-1, end=0;
      for(const chunk of chunks){
        if(intersectsView(chunk.bounds,planes)){
          if(first<0) first=chunk.start;
          end=chunk.end;
        }else if(first>=0){
          gl.drawArrays(gl.TRIANGLES,first,end-first);
          submittedVertices+=end-first;
          first=-1;
        }
      }
      if(first>=0){
        gl.drawArrays(gl.TRIANGLES,first,end-first);
        submittedVertices+=end-first;
      }
      // Only the static terrain uses seasonal swatches. Keep moving riders and gates intact.
      if(air||wind) gl.uniform4f(weatherUniform,0,0,0,0);
      bindMesh(moving);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(model.data),gl.STREAM_DRAW);
      gl.drawArrays(gl.TRIANGLES,0,model.data.length/7);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      bindMesh(shadowBuffer);
      gl.drawArrays(gl.TRIANGLES,0,shadowCount);
      gl.disable(gl.BLEND);
      for(const [index] of attrs) gl.disableVertexAttribArray(index);
      if(paintings.length){
        gl.depthMask(true);
        gl.useProgram(paint);
        gl.uniformMatrix4fv(paintUniform.view,false,viewMatrix);
        gl.uniformMatrix4fv(paintUniform.projection,false,projectionMatrix);
        gl.uniform3fv(paintUniform.sceneTint,look.tint);
        gl.uniform3fv(paintUniform.mistColor,haze);
        gl.uniform1i(paintUniform.mural,0);
        gl.enableVertexAttribArray(paintPosition);
        gl.enableVertexAttribArray(paintUV);
        for(const {texture,vertexBuffer} of paintings){
          gl.bindTexture(gl.TEXTURE_2D,texture);
          gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);
          gl.vertexAttribPointer(paintPosition,3,gl.FLOAT,false,20,0);
          gl.vertexAttribPointer(paintUV,2,gl.FLOAT,false,20,12);
          gl.drawArrays(gl.TRIANGLES,0,6);
        }
        gl.disableVertexAttribArray(paintPosition);
        gl.disableVertexAttribArray(paintUV);
        gl.depthMask(false);
      }

      // Fill the clear-depth background without shading the pixels covered by the world.
      gl.depthFunc(gl.LEQUAL);
      gl.useProgram(sky);
      gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);
      gl.enableVertexAttribArray(skyScreen);
      gl.vertexAttribPointer(skyScreen,2,gl.FLOAT,false,0,0);
      gl.uniform3fv(skyUniform.rightVector,right);
      gl.uniform3fv(skyUniform.upVector,up);
      gl.uniform3fv(skyUniform.backVector,back);
      gl.uniform2f(skyUniform.spread,width/(height*f),1/f);
      gl.uniform3fv(skyUniform.zenith,airColor(look.sky,air?.sky));
      gl.uniform3fv(skyUniform.horizon,airColor(look.horizon,air?.haze));
      gl.uniform3fv(skyUniform.light,look.light);
      gl.uniform3fv(skyUniform.discColor,rgb(look.disc));
      gl.uniform1f(skyUniform.sunrise,skyMode==='morning'?1:0);
      gl.uniform1f(skyUniform.stars,skyMode==='night'?2:skyMode==='twilight'||skyMode==='aurora'?1:0);
      gl.uniform1f(skyUniform.auroraTime,skyMode==='aurora'?clock%600:-1);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.disableVertexAttribArray(skyScreen);
      gl.depthFunc(gl.LESS);
      if(look.glow){
        gl.useProgram(program);
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ZERO,gl.ONE);
        bindMesh(poolBuffer);
        gl.drawArrays(gl.TRIANGLES,0,poolCount);
        const halos=lampHalos(lamps,camera.eye,right,up,back,quality==='low');
        bindMesh(haloBuffer);
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(halos.data),gl.STREAM_DRAW);
        gl.drawArrays(gl.TRIANGLES,0,halos.data.length/7);
        gl.disable(gl.BLEND);
      }
      if(model.ghost) renderGhost(model.ghost,viewMatrix,projectionMatrix,clock);
      gl.depthMask(true);
      if(pane!==null) gl.disable(gl.SCISSOR_TEST);
    }
  };
}
