import {HEROES,WORLD,WALLS,clamp} from './config.js';
import type {HeroId,Mode,Vec} from './config.js';
import {Battle} from './combat.js';
import type {Fighter} from './combat.js';
import {InputSystem} from './input.js';
import {AudioSystem} from './audio.js';
import {SaveSystem} from './save.js';
declare const Phaser:any;
const $=(id:string)=>document.getElementById(id)!;
const save=new SaveSystem(),audio=new AudioSystem();
const input=new InputSystem($('move'),$('attack'),$('super'));
let selected:HeroId='bear',mode:Mode='normal',battle:Battle|null=null,paused=false,game:any=null,awarded=false;
let noticeUntil=0;
const icons={bear:'🐻',rabbit:'🐰',cat:'🐱'};
const tint={bear:'#896442',rabbit:'#4c6c99',cat:'#775298'};
function showHome(){
 input.reset();if(game){game.destroy(true);game=null}$('arena').replaceChildren();battle=null;paused=false;$('battle').hidden=true;$('home').hidden=false;renderHome();
}
function renderHome(){
 $('stars').textContent=String(save.data.stars);$('storage-warning').hidden=save.persistent;
 $('heroes').replaceChildren();
 for(const h of HEROES){
  const unlocked=save.data.unlocked.includes(h.id),btn=document.createElement('button');
  btn.className='hero';btn.setAttribute('aria-pressed',String(selected===h.id));btn.dataset.hero=h.id;btn.style.setProperty('--tint',tint[h.id]);
  btn.innerHTML='<div class="portrait"><span>'+icons[h.id]+'</span></div><div class="info"><b>'+h.name+'</b><small>'+h.role+' · '+h.hp.toLocaleString()+' HP</small><small>'+h.desc+'</small></div><span class="cost">'+(unlocked?'보유':'★ '+h.cost)+'</span>';
  btn.addEventListener('click',()=>{if(unlocked){selected=h.id}else if(save.unlock(h.id)){selected=h.id}else{$('start').textContent='별 '+(h.cost-save.data.stars)+'개가 더 필요해요';return}renderHome()});$('heroes').append(btn);
 }
 $('normal').setAttribute('aria-pressed',String(mode==='normal'));$('easy').setAttribute('aria-pressed',String(mode==='easy'));
 $('start').innerHTML='아레나 입장 <span>▶</span>';
}
function updateHud(){
 if(!battle)return;const p=battle.player;const left=Math.max(0,Math.ceil(WORLD.time-battle.elapsed));
 $('alive').textContent=String(battle.fighters.filter(f=>f.alive).length);$('timer').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 $('battle-name').textContent=p.hero.name+' · '+(mode==='easy'?'쉬움':'일반');$('hp-fill').style.width=(p.hp/p.maxHp*100)+'%';$('hp-value').textContent=Math.ceil(p.hp).toLocaleString()+' / '+p.maxHp.toLocaleString();
 $('charge').textContent=Math.floor(p.charge)+'%';$('super').style.setProperty('--charge',p.charge+'%');$('super').classList.toggle('ready',p.charge>=100);
 if(battle.elapsed>noticeUntil)$('notice').hidden=true;
}
function overlay(result:boolean){
 input.reset();paused=true;$('overlay').hidden=false;$('resume').hidden=result;$('again').hidden=!result;
 if(result&&battle){
  const rank=battle.rank;
  if(!awarded){const amount=save.reward(rank);awarded=true;$('modal-stars').textContent='★ +'+amount;audio.play(rank===1?'win':'hit')}
  $('modal-title').textContent=rank===1?'멋져요! 1위!':rank+'위로 마무리!';
  $('modal-detail').textContent='별을 모으면 새로운 친구를 만날 수 있어요.'+(!save.persistent?' (기기 저장 불가)':'');
 }else{$('modal-title').textContent='잠깐 쉬기';$('modal-detail').textContent='준비되면 다시 시작해요.';$('modal-stars').textContent=''}
}
function drawHero(g:any,f:Fighter,time:number,player:boolean){
 if(!f.alive)return;
 const {x,y,hero}=f,s=player?1.10:1;
 const hue=f.flash>0?0xffffff:hero.color;const light=hero.light;
 const bob=Math.sin(time*7+f.id*1.5)*1.5;
 g.fillStyle(0x153c42,.32);g.fillEllipse(x,y+22*s,73*s,33*s);
 if(player){g.lineStyle(4,0xc8ffb9,.93);g.strokeEllipse(x,y+18*s,80*s,34*s)}
 g.fillStyle(0x284549);g.fillEllipse(x-15*s,y+18*s,24*s,20*s);g.fillEllipse(x+15*s,y+18*s,24*s,20*s);
 g.fillStyle(hue);g.fillEllipse(x,y+4*s,58*s,63*s);g.fillStyle(light);g.fillEllipse(x,y+12*s,33*s,35*s);
 const hy=y-20*s+bob,hx=x+f.facing.x*6*s;
 g.fillStyle(hue);
 if(hero.id==='rabbit'){g.fillEllipse(hx-15*s,hy-32*s,20*s,47*s);g.fillEllipse(hx+15*s,hy-32*s,20*s,47*s);g.fillStyle(0xffc9da);g.fillEllipse(hx-15*s,hy-34*s,8*s,26*s);g.fillEllipse(hx+15*s,hy-34*s,8*s,26*s)}
 else if(hero.id==='cat'){g.fillTriangle(hx-33*s,hy-10*s,hx-25*s,hy-41*s,hx-5*s,hy-20*s);g.fillTriangle(hx+33*s,hy-10*s,hx+25*s,hy-41*s,hx+5*s,hy-20*s)}
 else{g.fillCircle(hx-24*s,hy-20*s,14*s);g.fillCircle(hx+24*s,hy-20*s,14*s);g.fillStyle(light);g.fillCircle(hx-24*s,hy-20*s,7*s);g.fillCircle(hx+24*s,hy-20*s,7*s)}
 g.fillStyle(hue);g.fillEllipse(hx,hy,67*s,58*s);g.fillStyle(light);g.fillEllipse(hx,hy+10*s,39*s,28*s);
 g.fillStyle(0x263540);g.fillCircle(hx-12*s,hy-3*s,4*s);g.fillCircle(hx+12*s,hy-3*s,4*s);g.fillEllipse(hx,hy+8*s,9*s,6*s);
 g.fillStyle(0xffffff);g.fillCircle(hx-13*s,hy-4*s,1.6*s);g.fillCircle(hx+11*s,hy-4*s,1.6*s);
 g.lineStyle(3,0x263540,.85);g.beginPath();g.arc(hx,hy+12*s,6*s,0,Math.PI);g.strokePath();
 const ax=x+f.facing.x*34*s,ay=y+f.facing.y*27*s;
 g.fillStyle(0x304b57);g.fillCircle(ax,ay,14*s);g.fillStyle(hero.light);g.fillCircle(ax,ay-3*s,10*s);
 g.fillStyle(0x213944,.9);g.fillRoundedRect(x-35,hy-56*s,70,8,4);g.fillStyle(player?0xa8ee91:0xffba8e);g.fillRoundedRect(x-33,hy-54*s,66*clamp(f.hp/f.maxHp,0,1),4,2);
}
function paintMap(g:any){
 g.fillStyle(0x4a8473);g.fillRect(0,0,WORLD.w,WORLD.h);
 g.lineStyle(1,0xb6dfb8,.08);
 for(let x=0;x<=WORLD.w;x+=80)g.lineBetween(x,0,x,WORLD.h);
 for(let y=0;y<=WORLD.h;y+=80)g.lineBetween(0,y,WORLD.w,y);
 g.fillStyle(0xa1c9a4,.15);g.fillRoundedRect(95,95,1410,1010,55);
 g.fillStyle(0x86b496,.22);g.fillCircle(800,650,330);
 g.lineStyle(8,0xd4e4b4,.35);g.strokeCircle(800,650,330);
 g.lineStyle(14,0x234d52,.5);g.strokeRoundedRect(10,10,WORLD.w-20,WORLD.h-20,45);
 for(let i=0;i<150;i++){const x=(i*173)%1510+45,y=(i*311)%1110+45;g.fillStyle(i%3?0xd6e7ac:0xe3bd85,.35);g.fillCircle(x,y,2+(i%4))}
 for(const w of WALLS){g.fillStyle(0x24534f,.45);g.fillRoundedRect(w.x+6,w.y+13,w.w,w.h,14);g.fillStyle(0x8e7556);g.fillRoundedRect(w.x,w.y,w.w,w.h,12);g.fillStyle(0xc9ac76);g.fillRoundedRect(w.x+2,w.y+2,w.w-4,w.h-17,10);g.lineStyle(3,0xf5d9a0,.55);g.strokeRoundedRect(w.x+7,w.y+7,w.w-14,w.h-27,8);g.lineStyle(2,0x8e7556,.5);for(let x=w.x+45;x<w.x+w.w-10;x+=45)g.lineBetween(x,w.y+9,x,w.y+w.h-20)}
}
function start(){
 if(!save.data.unlocked.includes(selected))return;
 audio.unlock();input.reset();if(game){game.destroy(true);game=null}$('arena').replaceChildren();
 battle=new Battle(selected,mode,k=>audio.play(k));paused=false;awarded=false;$('home').hidden=true;$('battle').hidden=false;$('battle').classList.toggle('easy',mode==='easy');$('overlay').hidden=true;
 $('notice').hidden=false;$('notice').textContent=mode==='easy'?'공격 버튼을 누르면 가까운 적을 자동 조준!':'공격 버튼을 누르거나 드래그해 조준!';noticeUntil=5;
 updateHud();
 const scene={
  create(this:any){
   const map=this.add.graphics();paintMap(map);
   this.actors=this.add.graphics();this.cameras.main.setBounds(0,0,WORLD.w,WORLD.h);this.cameras.main.roundPixels=false;
  },
  update(this:any,_time:number,deltaMs:number){
   if(!battle)return;
   if(!paused){
    battle.step(deltaMs/1000,input.sample());
    if(battle.finished)overlay(true);
   }
   const cam=this.cameras.main,w=this.scale.width,h=this.scale.height,zoom=clamp(Math.min(w/960,h/650),.41,1.4);
   cam.setZoom(zoom);cam.centerOn(battle.player.x,battle.player.y);
   const g=this.actors;g.clear();
   for(const f of [...battle.fighters].sort((a,b)=>a.y-b.y))drawHero(g,f,battle.elapsed,f.id===0);
   for(const s of battle.shots){g.fillStyle(s.owner.hero.light,.3);g.fillCircle(s.x,s.y,s.radius*1.8);g.fillStyle(s.owner.hero.light);g.fillCircle(s.x,s.y,s.radius);g.fillStyle(0xffffff,.9);g.fillCircle(s.x-2,s.y-3,s.radius*.35)}
   for(const fx of battle.fx){const t=fx.age/fx.life,alpha=1-t;g.lineStyle(fx.kind==='wave'?6:3,fx.color,alpha);g.strokeCircle(fx.x,fx.y,fx.radius*(.28+.72*t));for(let k=0;k<8;k++){const a=k*Math.PI/4;g.fillStyle(fx.color,alpha);g.fillCircle(fx.x+Math.cos(a)*fx.radius*t,fx.y+Math.sin(a)*fx.radius*t,3+2*alpha)}}
   updateHud();
  }
 };
 game=new Phaser.Game({type:Phaser.AUTO,parent:'arena',backgroundColor:'#2b695f',scene,scale:{mode:Phaser.Scale.RESIZE,width:$('arena').clientWidth,height:$('arena').clientHeight},render:{antialias:true,pixelArt:false},input:{keyboard:false,mouse:false,touch:false},audio:{noAudio:true},fps:{target:60}});
}
function unlock(){void audio.unlock()}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
// Safari의 터치 활성화 정책을 고려해 pointerup/click에서도 재개를 시도.
document.addEventListener('pointerup',unlock,{capture:true,passive:true});document.addEventListener('click',unlock,{capture:true,passive:true});
document.addEventListener('keydown',unlock,{capture:true,passive:true});
$('normal').addEventListener('click',()=>{mode='normal';renderHome()});$('easy').addEventListener('click',()=>{mode='easy';renderHome()});
$('start').addEventListener('click',start);$('again').addEventListener('click',start);$('pause').addEventListener('click',()=>{if(battle&&!battle.finished)overlay(false)});$('home-btn').addEventListener('click',showHome);
$('resume').addEventListener('click',()=>{input.reset();paused=false;$('overlay').hidden=true;audio.unlock()});
$('mute').addEventListener('click',()=>{audio.muted=!audio.muted;$('mute').textContent=audio.muted?'×':'♪'});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&battle&&!battle.finished&&!paused)overlay(false)});
window.addEventListener('blur',()=>{if(battle&&!battle.finished&&!paused)overlay(false)});
$('battle').addEventListener('contextmenu',e=>e.preventDefault());
if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('test'))(window as any).__demo={get battle(){return battle},get game(){return game},get audio(){return audio.context?.state},input,save};
renderHome();
