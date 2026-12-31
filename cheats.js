'use strict';

// Shared by the Windows menu and the local 16-rider test. Each game owns its
// settings and score. This panel never writes flags to permanent storage.
class QuickCheats {
  static entries=[
    ['speed','100 km/h','Push past the normal speed limit.'],
    ['jump','Five ollies','Jump up to five times before landing.'],
    ['grind','Perfect grind','Catch rails from farther away.'],
    ['slow','Slow motion','Ride at half speed.']
  ];
  constructor({open,change,close}){
    this.begin=open;
    this.change=change;
    this.finish=close;
    this.flags={};
    this.launch=document.getElementById('cheats-open');
    this.launch.setAttribute('aria-haspopup','dialog');
    this.launch.onclick=()=>this.toggle();
    const modal=this.modal=document.createElement('dialog');
    modal.id='quick-cheats';
    modal.setAttribute('aria-labelledby','cheats-heading');
    modal.innerHTML='<section><div class="cheats-top">FREE RIDE <span id="cheats-total"></span></div>'+
      '<h2 id="cheats-heading">Cheats</h2><div class="cheats-list"></div>'+
      '<p id="cheats-help"></p><div class="cheats-actions">'+
      '<button id="cheats-clear" type="button">All off</button><button type="button" id="cheats-done">Done</button></div></section>';
    document.body.append(modal);
    for(const [key,name,hint] of QuickCheats.entries){
      const button=document.createElement('button');
      button.type='button';
      button.dataset.cheat=key;
      button.innerHTML='<span>'+name+'<small>'+hint+'</small></span><b aria-hidden="true"></b>';
      button.onclick=()=>this.update({...this.flags,[key]:!this.flags[key]});
      modal.querySelector('.cheats-list').append(button);
    }
    this.buttons=Array.from(modal.querySelectorAll('button'));
    modal.querySelector('#cheats-clear').onclick=()=>this.update({});
    modal.querySelector('#cheats-done').onclick=()=>this.close();
    modal.addEventListener('cancel',e=>{e.preventDefault();this.close();});
    modal.addEventListener('click',e=>{if(e.target===modal)this.close();});
    window.addEventListener('keydown',e=>{
      if(e.code==='F2'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
        if(!e.repeat)this.toggle();
      }else if(!this.isOpen)return;
      else if(e.code==='Escape'){if(!e.repeat)this.close();}
      else if(e.code==='ArrowUp'||e.code==='ArrowDown')this.move(e.code==='ArrowUp'?-1:1);
      else{
        // Native Enter, Space and Tab still operate the focused button.
        e.stopImmediatePropagation();
        return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();
    },true);
  }
  get isOpen(){return this.modal.open;}
  move(delta){
    const i=this.buttons.indexOf(document.activeElement);
    this.buttons[(i+delta+this.buttons.length)%this.buttons.length].focus();
  }
  input(input){
    if(input.menuCamera||input.menuContinue)return this.close();
    if(input.menuQuality)this.move(input.menuQuality);
    if(input.menuConfirm&&this.buttons.includes(document.activeElement))document.activeElement.click();
  }
  toggle(){
    if(this.isOpen)return this.close();
    const options=this.begin();
    if(!options)return;
    this.sync(options.flags);
    this.modal.querySelector('#cheats-help').textContent=options.note;
    this.modal.querySelector('#cheats-done').textContent=options.resume?'Resume':'Done';
    this.modal.showModal();
    this.buttons[0].focus();
  }
  close(){
    if(!this.isOpen)return;
    this.modal.close();
    this.finish();
  }
  sync(values){
    let count=0;
    for(const [key] of QuickCheats.entries){
      const on=this.flags[key]=values[key]===true;
      const button=this.modal.querySelector('[data-cheat="'+key+'"]');
      button.setAttribute('aria-pressed',String(on));
      button.querySelector('b').textContent=on?'ON':'OFF';
      if(on)count++;
    }
    this.modal.querySelector('#cheats-total').textContent=count+' / 4 ON';
    this.launch.querySelector('span').textContent=count?'Cheats · '+count:'Cheats';
    this.launch.toggleAttribute('data-on',count>0);
  }
  update(values){
    this.sync(values);
    this.change({...this.flags});
  }
}
