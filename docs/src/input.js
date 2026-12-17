import {unit,length} from './config.js?v=03';
                                     
                                          
export class InputSystem {
         ids                                            ={move:null,attack:null,super:null};
         keys=new Set        ();
         movement    ={x:0,y:0};        aim    ={x:0,y:0};
         attackTap=false;        superTap=false;
         movePad            ;        attackPad            ;        superPad            ;
 constructor(movePad            ,attackPad            ,superPad            ){
  this.movePad=movePad;this.attackPad=attackPad;this.superPad=superPad;
  const bind=(part                        ,el            )=>{
   el.addEventListener('pointerdown',e=>{
    if(this.ids[part]!==null||(e.pointerType==='mouse'&&e.button!==0))return;
    e.preventDefault();this.ids[part]=e.pointerId;
    // 각 버튼이 독립적으로 해당 손가락의 이벤트 소유권을 유지한다.
    try{el.setPointerCapture(e.pointerId)}catch{}
    if(part==='move')this.moveVector(e);else if(part==='attack'){this.attackTap=true;this.aim={x:0,y:0};this.aimVector(e)}else this.superTap=true;
    el.classList.add('pressed');
   });
   el.addEventListener('pointermove',e=>{
    if(this.ids[part]!==e.pointerId)return;
    if(part==='move')this.moveVector(e);else if(part==='attack')this.aimVector(e);
   });
   const release=(e             )=>{
    if(this.ids[part]!==e.pointerId)return;
    this.ids[part]=null;el.classList.remove('pressed');
    if(part==='move'){this.movement={x:0,y:0};this.paintKnob(0,0)}
    if(e.type!=='pointerup'){if(part==='attack'){this.attackTap=false;this.aim={x:0,y:0}}if(part==='super')this.superTap=false;}
   };
   el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);el.addEventListener('lostpointercapture',release);
  };
  bind('move',movePad);bind('attack',attackPad);bind('super',superPad);
  window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyS','KeyD','KeyE'].includes(e.code)){if(e.target instanceof HTMLButtonElement&&e.code==='Space')return;e.preventDefault();if(!e.repeat&&e.code==='Space')this.attackTap=true;if(!e.repeat&&e.code==='KeyE')this.superTap=true;this.keys.add(e.code)}});
  window.addEventListener('keyup',e=>this.keys.delete(e.code));
  window.addEventListener('blur',()=>this.reset());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.reset()});
 }
         moveVector(e             ){
  const b=this.movePad.getBoundingClientRect(),r=b.width*.36;
  const v={x:(e.clientX-b.x-b.width/2)/r,y:(e.clientY-b.y-b.height/2)/r};
  const d=length(v);this.movement=d<.12?{x:0,y:0}:d>1?unit(v):v;
  this.paintKnob(this.movement.x*r,this.movement.y*r);
 }
         paintKnob(x       ,y       ){this.movePad.style.setProperty('--dx',x+'px');this.movePad.style.setProperty('--dy',y+'px')}
         aimVector(e             ){
  const b=this.attackPad.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2;
  this.aim=Math.hypot(x,y)>b.width*.18?unit({x,y}):{x:0,y:0};
 }
 sample()         {
  const x=Number(this.keys.has('KeyD')||this.keys.has('ArrowRight'))-Number(this.keys.has('KeyA')||this.keys.has('ArrowLeft'));
  const y=Number(this.keys.has('KeyS')||this.keys.has('ArrowDown'))-Number(this.keys.has('KeyW')||this.keys.has('ArrowUp'));
  const atk=this.ids.attack!==null||this.attackTap||this.keys.has('Space');
  const sup=this.superTap; // 100%에서 누른 순간에만 발동, 누르고 있다고 자동 발동하지 않음.
  const frame={move:this.ids.move!==null?{...this.movement}:unit({x,y}),aim:{...this.aim},attack:atk,super:sup};
  this.attackTap=false;this.superTap=false;if(this.ids.attack===null)this.aim={x:0,y:0};
  return frame;
 }
 get activePointers(){return {...this.ids}}
 reset(){
  for(const [id,el] of [[this.ids.move,this.movePad],[this.ids.attack,this.attackPad],[this.ids.super,this.superPad]]                               ){
   if(id!==null&&el.hasPointerCapture(id)){try{el.releasePointerCapture(id)}catch{}}
   el.classList.remove('pressed');
  }
  this.ids={move:null,attack:null,super:null};this.movement={x:0,y:0};this.aim={x:0,y:0};this.keys.clear();this.attackTap=false;this.superTap=false;this.paintKnob(0,0);
 }
}
