import {HEROES,WORLD,WALLS,clamp} from './config.js?v=04';
                                                 
import {Battle} from './combat.js?v=04';
                                         
import {InputSystem} from './input.js?v=04';
import {AudioSystem} from './audio.js?v=04';
import {SaveSystem} from './save.js?v=04';
import {assets,drawActor,paintMap,paintShot,paintFX} from './visual.js?v=04';
                         
const $=(id       )=>document.getElementById(id) ;
const save=new SaveSystem(),audio=new AudioSystem();
const input=new InputSystem($('move'),$('attack'),$('super'));
let selected       ='bear',mode     ='normal',battle            =null,paused=false,game    =null,awarded=false;
let noticeUntil=0;
// 별을 쓰기 전에 시작 버튼으로 한 번 더 확인받는 캐릭터.
let unlocking            =null;
const tint={bear:'#ff852a',rabbit:'#39c8ff',cat:'#e955c7'};
function showHome(){
 input.reset();if(game){game.destroy(true);game=null}$('arena').replaceChildren();battle=null;paused=false;$('battle').hidden=true;$('home').hidden=false;renderHome();
}
function renderHome(){
 unlocking=null;
 $('stars').textContent=String(save.data.stars);$('storage-warning').hidden=save.persistent;
 $('heroes').replaceChildren();
 for(const h of HEROES){
  const unlocked=save.data.unlocked.includes(h.id),btn=document.createElement('button');
  btn.className='hero';btn.setAttribute('aria-pressed',String(selected===h.id));btn.dataset.hero=h.id;btn.style.setProperty('--tint',tint[h.id]);
  btn.innerHTML='<div class="portrait"><img alt="" src="./assets/'+assets[h.id]+'.webp"><span class="callsign">'+assets[h.id].toUpperCase()+'</span></div><div class="info"><b>'+h.name+'</b><small>'+h.role+'</small><div class="stat"><span>HP '+h.hp.toLocaleString()+'</span><span>DMG '+h.damage+'</span></div><small>'+h.desc+'</small></div><span class="cost">'+(unlocked?'보유':'★ '+h.cost)+'</span>';
  btn.addEventListener('click',()=>{if(unlocked){selected=h.id;renderHome();return}const lack=h.cost-save.data.stars;unlocking=lack>0?null:h.id;$('start').textContent=lack>0?'별 '+lack+'개가 더 필요해요':'★ '+h.cost+'개로 '+h.name+' 열기';$('start').scrollIntoView({block:'nearest'})});$('heroes').append(btn);
 }
 $('normal').setAttribute('aria-pressed',String(mode==='normal'));$('easy').setAttribute('aria-pressed',String(mode==='easy'));
 $('start').innerHTML='전투 시작 <span>▶</span>';
}
function updateHud(){
 if(!battle)return;const p=battle.player;const left=Math.max(0,Math.ceil(WORLD.time-battle.elapsed));
 $('alive').textContent=String(battle.fighters.filter(f=>f.alive).length);$('timer').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 $('battle-name').textContent=p.hero.name+' · '+(mode==='easy'?'쉬움':'일반');$('hp-fill').style.width=(p.hp/p.maxHp*100)+'%';$('hp-value').textContent=Math.ceil(p.hp).toLocaleString()+' / '+p.maxHp.toLocaleString();
 $('charge').textContent=Math.floor(p.charge)+'%';$('super').style.setProperty('--charge',p.charge+'%');$('super').classList.toggle('ready',p.charge>=100);
 if(battle.elapsed>noticeUntil)$('notice').hidden=true;
}
function overlay(result        ){
 input.reset();paused=true;$('overlay').hidden=false;$('resume').hidden=result;$('again').hidden=!result;
 if(result&&battle){
  const rank=battle.rank;
  if(!awarded){const amount=save.reward(rank);awarded=true;$('modal-stars').textContent='★ +'+amount;audio.play(rank===1?'win':'hit')}
  $('modal-title').textContent=rank===1?'멋져요! 1위!':rank+'위로 마무리!';
  $('modal-detail').textContent='별을 모으면 새로운 친구를 만날 수 있어요.'+(!save.persistent?' (기기 저장 불가)':'');
 }else{$('modal-title').textContent='잠깐 쉬기';$('modal-detail').textContent='준비되면 다시 시작해요.';$('modal-stars').textContent=''}
}
function start(){
 if(unlocking){const id=unlocking;if(save.unlock(id))selected=id;renderHome();return}
 if(!save.data.unlocked.includes(selected))return;
 audio.unlock();input.reset();if(game){game.destroy(true);game=null}$('arena').replaceChildren();
 battle=new Battle(selected,mode,k=>audio.play(k));paused=false;awarded=false;$('home').hidden=true;$('battle').hidden=false;$('battle').classList.toggle('easy',mode==='easy');$('overlay').hidden=true;
 $('notice').hidden=false;$('notice').textContent=mode==='easy'?'발사 버튼을 누르면 가까운 적을 자동 조준!':'탭하면 자동 조준, 드래그하면 직접 조준!';noticeUntil=5;
 updateHud();
 const scene={
  preload(        ){for(const id of Object.keys(assets))this.load.image(id,'./assets/'+assets[id]+'.webp')},
  create(        ){
   const map=this.add.graphics();paintMap(map);map.generateTexture('arena-floor',WORLD.w,WORLD.h);map.destroy();this.add.image(0,0,'arena-floor').setOrigin(0);
   this.ground=this.add.graphics().setDepth(2);this.effects=this.add.graphics().setDepth(200);
   this.sprites=battle .fighters.map(f=>this.add.image(f.x,f.y,f.hero.id).setOrigin(.5,.76));
   this.labels=battle .fighters.map(f=>this.add.text(f.x,f.y,'',{fontFamily:'Arial, sans-serif',fontSize:'13px',fontStyle:'bold',color:f.id===0?'#7affcf':'#ffffff',stroke:'#0c1726',strokeThickness:4}).setOrigin(.5,1).setDepth(210));
   this.damageLabels=Array.from({length:32},()=>this.add.text(0,0,'',{fontFamily:'Arial',fontSize:'24px',fontStyle:'bold',color:'#ffebae',stroke:'#1b1423',strokeThickness:5}).setOrigin(.5).setDepth(220).setVisible(false));
   this.cameras.main.setBounds(0,0,WORLD.w,WORLD.h);this.cameras.main.roundPixels=false;
  },
  update(         _time       ,deltaMs       ){
   if(!battle)return;
   if(!paused){
    battle.step(deltaMs/1000,input.sample());
    if(battle.superNoTarget){$('notice').textContent='적이 가까이 있을 때 써 보세요!';$('notice').hidden=false;noticeUntil=battle.elapsed+2}
    if(battle.finished)overlay(true);
   }
   const cam=this.cameras.main,w=this.scale.width,h=this.scale.height,zoom=clamp(Math.min(w/1050,h/750),.43,1.35);
   cam.setZoom(zoom);cam.centerOn(battle.player.x,battle.player.y);
   const ground=this.ground,g=this.effects;ground.clear();g.clear();
   for(const f of battle.fighters)drawActor(this,ground,g,f,battle.elapsed,f.id===0);
   for(const s of battle.shots)paintShot(g,s);
   let count=0;for(const fx of battle.fx){paintFX(g,fx);if(fx.kind==='hit'&&fx.damage&&count<this.damageLabels.length){const label=this.damageLabels[count++];label.setVisible(true).setText('-'+fx.damage).setPosition(fx.x,fx.y-65-fx.age*62).setAlpha(1-fx.age/fx.life)}}
   for(let i=count;i<this.damageLabels.length;i++)this.damageLabels[i].setVisible(false);
   updateHud();
  }
 };
 game=new Phaser.Game({type:Phaser.AUTO,parent:'arena',backgroundColor:'#192a3c',scene,scale:{mode:Phaser.Scale.RESIZE,width:$('arena').clientWidth,height:$('arena').clientHeight},render:{antialias:true,pixelArt:false},input:{keyboard:false,mouse:false,touch:false},audio:{noAudio:true},fps:{target:60}});
}
function unlock(){void audio.unlock()}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
// Safari의 터치 활성화 정책을 고려해 pointerup/click에서도 재개를 시도.
document.addEventListener('pointerup',unlock,{capture:true,passive:true});document.addEventListener('click',unlock,{capture:true,passive:true});
document.addEventListener('keydown',unlock,{capture:true,passive:true});
$('normal').addEventListener('click',()=>{mode='normal';renderHome()});$('easy').addEventListener('click',()=>{mode='easy';renderHome()});
$('start').addEventListener('click',start);$('again').addEventListener('click',start);$('pause').addEventListener('click',()=>{if(battle&&!battle.finished)overlay(false)});$('home-btn').addEventListener('click',showHome);
$('resume').addEventListener('click',()=>{input.reset();paused=false;$('overlay').hidden=true;audio.unlock()});
$('mute').addEventListener('click',()=>{audio.setMuted(!audio.muted);paintMute()});
function paintMute(){$('mute').textContent=audio.muted?'×':'♪'}
paintMute();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&battle&&!battle.finished&&!paused)overlay(false)});
window.addEventListener('blur',()=>{if(battle&&!battle.finished&&!paused)overlay(false)});
$('battle').addEventListener('contextmenu',e=>e.preventDefault());
if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('test'))(window       ).__demo={get battle(){return battle},get game(){return game},get audio(){return audio.context?.state},input,save};
renderHome();
