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
  sunset:{sky:'784483',horizon:'ffb28e',mist:'bf8298',disc:'ffe6a3',tint:[1.06,.98,.99],
    light:[-.79,.18,-.58],shadow:.25,glow:.17},
  afternoon:{sky:'5294d4',horizon:'e1ece0',mist:'bdd6d7',disc:'fff2bd',tint:[1.04,1.08,1.12],
    light:[-.62,.54,-.58],shadow:.19,glow:0},
  twilight:{sky:'26284d',horizon:'88678f',mist:'83749d',disc:'e7e8ff',tint:[.68,.74,.98],
    light:[-.62,.25,-.72],shadow:.29,glow:.64}
};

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
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,`
    attribute vec3 position;
    attribute vec3 color;
    attribute float water;
    uniform mat4 view;
    uniform mat4 projection;
    uniform mediump float time;
    varying vec3 tint;
    varying vec3 world;
    varying float distanceToEye;
    varying float wet;
    void main(){
      world=position;
      wet=water;
      if((water>.5 && water<1.5)||water>2.5) world.y+=0.13*sin(world.x*.66+world.z*.19+time*1.65)+0.06*cos(world.z*.69-time*2.15);
      vec4 camera=view*vec4(world,1.);
      gl_Position=projection*camera;
      distanceToEye=-camera.z;
      tint=color;
    }`));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    uniform mediump float time;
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
        base=mix(vec3(.13,.35,.52),vec3(.39,.64,.68),.44+.19*waves+.16*swell);
        float glint=pow(max(0.,waves),22.)*pow(max(0.,swell),5.);
        float foam=wet>2.5?.22+.46*smoothstep(-.4,.8,waves):0.;
        base=mix(base,vec3(1.,.79,.66),min(.75,glint*.56*detail+foam));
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
    uniform float stars;
    void main(){
      vec3 ray=normalize(rightVector*uv.x*spread.x+upVector*uv.y*spread.y-backVector);
      float rise=smoothstep(-.035,.63,ray.y);
      vec3 tint=mix(horizon,zenith,rise);
      float alignment=dot(ray,normalize(light));
      float disc=smoothstep(.99815,.9989,alignment);
      float halo=pow(smoothstep(.89,1.,alignment),3.);
      tint=mix(tint,discColor,disc+(1.-disc)*halo*.25);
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
  const skyUniform=Object.fromEntries(['rightVector','upVector','backVector','spread','zenith','horizon','light','discColor','stars']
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
    draw(camera, model, clock, quality, skyMode, lamps, pane=null){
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
      const look=lightingLooks[skyMode];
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
      gl.uniform3fv(mist,rgb(look.mist));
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
        gl.uniform3fv(paintUniform.mistColor,rgb(look.mist));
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
      gl.uniform3fv(skyUniform.zenith,rgb(look.sky));
      gl.uniform3fv(skyUniform.horizon,rgb(look.horizon));
      gl.uniform3fv(skyUniform.light,look.light);
      gl.uniform3fv(skyUniform.discColor,rgb(look.disc));
      gl.uniform1f(skyUniform.stars,skyMode==='twilight'?1:0);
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
      gl.depthMask(true);
      if(pane!==null) gl.disable(gl.SCISSOR_TEST);
    }
  };
}
