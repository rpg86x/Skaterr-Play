'use strict';

// Draw a front view from the same model as the game. A small depth buffer keeps
// the visor, eyes and jacket trim crisp without taking over the WebGL canvas.
function paintRiderPortrait(canvas,kit,models){
  if(canvas.dataset.kit===kit) return;
  const guest=kit==='agent-t';
  const skater={x:0,y:0,z:0,heading:guest?-.39:.34,board:'skate',turnLean:0,
    pushMotion:0,pushPhase:0,grounded:true};
  const flat={surface:()=>-8,bowlAt:()=>false,pumpTrack:()=>false};
  const {data}=drawSkater(skater,models,flat,kit);
  const {width:w,height:h}=canvas,ctx=canvas.getContext('2d');
  const image=ctx.createImageData(w,h),pixels=image.data;
  const depth=new Float32Array(w*h).fill(Infinity);
  const scale=w/(guest?1.035:1.04);
  for(let i=0;i<data.length;i+=7){
    data[i]=w*.5-(data[i]-(guest?.031:.02))*scale;
    data[i+1]=((guest?1.713:1.916)-data[i+1])*scale;
  }
  for(let i=0;i<data.length;i+=21){
    const ax=data[i],ay=data[i+1],bx=data[i+7],by=data[i+8],cx=data[i+14],cy=data[i+15];
    const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)));
    const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));
    const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
    if(x1<x0||y1<y0||Math.abs(det)<.001) continue;
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){
      const a=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det;
      const b=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det,c=1-a-b;
      if(a<0||b<0||c<0) continue;
      const index=y*w+x,z=a*data[i+2]+b*data[i+9]+c*data[i+16];
      if(z>=depth[index]) continue;
      depth[index]=z;
      for(let j=0;j<3;j++){
        const k=i+j+3;
        pixels[index*4+j]=(a*data[k]+b*data[k+7]+c*data[k+14])*(guest?264:289);
      }
      pixels[index*4+3]=255;
    }
  }
  ctx.putImageData(image,0,0);
  canvas.dataset.kit=kit;
}

class RiderPicker{
  constructor(){
    this.modal=$('rider-room');
    this.cards=[$('rider-skater'),$('rider-agent-t')];
    this.lastKit=readSetting('skaterKit','rhino');
    $('rider-open').onclick=()=>this.open();
    $('rider-back').onclick=()=>this.close();
    this.modal.addEventListener('cancel',e=>{e.preventDefault();this.close();});
    this.modal.addEventListener('click',e=>{if(e.target===this.modal)this.close();});
    this.cards.forEach((card,i)=>card.onclick=()=>{
      $('rider-kit').value=i?'agent-t':this.lastKit;
      updateSetting(false);
      this.close(true);
    });
  }
  get isOpen(){return this.modal.open;}
  sync(kit){
    const guest=kit==='agent-t';
    if(!guest&&this.lastKit!==kit){
      this.lastKit=kit;
      saveSetting('skaterKit',kit);
    }
    if(!Array.from($('rider-kit').options).some(o=>o.value===this.lastKit&&o.value!=='agent-t')) this.lastKit='rhino';
    $('rider-name').textContent=guest?'Agent T':'SkaterR';
    $('skater-kit-name').textContent=riderLooks[this.lastKit].name;
    this.cards.forEach((card,i)=>card.setAttribute('aria-pressed',String(i===Number(guest))));
  }
  open(){
    if(active||!session||rendererLost||this.isOpen) return;
    this.stickReady=false;
    const rules=timedCourses[$('ride-mode').value];
    $('rider-note').textContent=rules?.snow||rules?.capture?
      'Team games use team colours. Your rider is saved for other modes.':
      'All boards and tricks available.';
    this.cards.forEach((card,i)=>paintRiderPortrait(card.querySelector('canvas'),i?'agent-t':this.lastKit,models));
    this.modal.showModal();
    this.cards[Number(riderKit==='agent-t')].focus();
  }
  close(chosen=false){
    this.modal.close();
    $(chosen?'play':'rider-open').focus({preventScroll:true});
  }
  move(step){
    const current=this.cards.indexOf(document.activeElement);
    this.cards[current<0?(step<0?1:0):1-current].focus();
  }
  keydown(event){
    if(event.code==='Escape'||event.code==='KeyP'){
      event.preventDefault();
      if(!event.repeat) this.close();
    }else if(event.code==='Enter'||event.code==='NumpadEnter'){
      event.preventDefault();
      if(!event.repeat) document.activeElement?.click();
    }else if(event.code.startsWith('Arrow')){
      event.preventDefault();
      this.move(['ArrowLeft','ArrowUp'].includes(event.code)?-1:1);
    }
  }
  input(input){
    if(input.menuCamera){this.close();return;}
    if(input.menuConfirm||input.menuContinue){document.activeElement?.click();return;}
    const axis=Math.abs(input.menuX)>.6?input.menuX:input.menuY;
    const step=input.menuBoard||input.menuQuality;
    if(step||(this.stickReady&&Math.abs(axis)>.6)) this.move(step||Math.sign(axis));
    this.stickReady=Math.abs(axis)<=.6;
  }
}
