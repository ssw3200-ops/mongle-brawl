import { HEROES,DIFFICULTY,WORLD,WALLS,SPAWNS,clamp,length,unit,delta,dist } from './config.js?v=04';
                                                        
                                                                                                                                                                                                                  
                                                                                                                                                                                                       
                                                                                                                                        
                                                                     
const dot=(a    ,b    )=>a.x*b.x+a.y*b.y;
const segmentDistance=(p    ,a    ,b    )=>{const v=delta(a,b),d=dot(v,v);const t=d?clamp(dot(delta(a,p),v)/d,0,1):0;return dist(p,{x:a.x+v.x*t,y:a.y+v.y*t})};
const intersects=(x       ,y       ,r       ,w                                      )=>Math.hypot(x-clamp(x,w.x,w.x+w.w),y-clamp(y,w.y,w.y+w.h))<r;
export function blocked(x       ,y       ,r=0){return WALLS.some(w=>intersects(x,y,r||.1,w))}
export function clearLine(a    ,b    ){const d=dist(a,b),n=Math.ceil(d/12);for(let i=1;i<=n;i++){const t=i/n;if(blocked(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,4))return false}return true}
export function nearestEnemy(f        ,all          ,range       ,visible=true){
  let best                  , min=Infinity;
  for(const e of all){const d=dist(f,e);if(e!==f&&e.alive&&d<=range&&d<min&&(!visible||clearLine(f,e))){best=e;min=d}}
  return best;
}
export function newFighter(id       ,hero     ,x       ,y       ,easy=false)        {
  const hp=hero.hp*(easy?2:1);return {id,hero,x,y,hp,maxHp:hp,charge:0,cooldown:0,lastHit:0,facing:{x:0,y:-1},alive:true,flash:0,botThink:0,botDir:{x:0,y:0},outRank:0};
}
export class Battle {
 fighters          ;shots       =[];fx     =[];elapsed=0;mode     ;rank=0;finished=false;superNoTarget=false;
 sound                    ;
 constructor(heroId       ,mode     ,sound=(kind       )=>{}){
  this.mode=mode;this.sound=sound;const h=HEROES.find(h=>h.id===heroId)||HEROES[0];
  this.fighters=[newFighter(0,h,SPAWNS[0].x,SPAWNS[0].y,mode==='easy'),...HEROES.map((hero,i)=>newFighter(i+1,hero,SPAWNS[i+1].x,SPAWNS[i+1].y))];
  const rules=DIFFICULTY[mode];
  for(const bot of this.fighters.slice(1)){bot.hp=bot.maxHp=Math.round(bot.hero.hp*rules.botHp);bot.cooldown=mode==='easy'?3:1.8;}
 }
 get player(){return this.fighters[0]}
 effect(kind           ,p    ,radius       ,color       ,life=.35){this.fx.push({kind,x:p.x,y:p.y,radius,color,age:0,life})}
 move(f        ,dir    ,dt       ,speedScale=1){
  const v=length(dir)>1?unit(dir):dir;const speed=f.hero.speed*speedScale;
  const nx=clamp(f.x+v.x*speed*dt,WORLD.r,WORLD.w-WORLD.r),ny=clamp(f.y+v.y*speed*dt,WORLD.r,WORLD.h-WORLD.r);
  if(!blocked(nx,f.y,WORLD.r)&&!this.fighters.some(e=>e!==f&&e.alive&&dist(e,{x:nx,y:f.y})<WORLD.r*1.65&&dist(e,{x:nx,y:f.y})<dist(e,f)))f.x=nx;
  if(!blocked(f.x,ny,WORLD.r)&&!this.fighters.some(e=>e!==f&&e.alive&&dist(e,{x:f.x,y:ny})<WORLD.r*1.65&&dist(e,{x:f.x,y:ny})<dist(e,f)))f.y=ny;
  if(length(v)>.05)f.facing=unit(v);
 }
 hit(owner        ,target        ,damage       ,isSuper        ,charge=true){
  if(!target.alive||owner===target)return false;
  target.hp=Math.max(0,target.hp-damage);target.lastHit=this.elapsed;target.flash=.12;
  if(!isSuper&&owner.alive&&charge)owner.charge=Math.min(100,owner.charge+owner.hero.charge);
  this.fx.push({kind:'hit',x:target.x,y:target.y,radius:45,color:owner.hero.light,age:0,life:.5,damage});if(owner===this.player)this.sound('hit');
  if(target.hp===0){target.outRank=this.fighters.filter(f=>f.alive).length;target.alive=false;this.effect('pop',target,80,target.hero.light,.55)}
  return true;
 }
 // 자동 조준인데 맞힐 적이 없으면 필살기를 쓰지 않고 게이지를 지킨다.
 canSuper(f        ,manual    ){
  if(this.mode!=='easy'&&length(manual)>.12)return true;
  return !!nearestEnemy(f,this.fighters,this.superRange(f),true);
 }
 superRange(f        ){return f.hero.id==='bear'?530:f.hero.id==='cat'?600:820}
 chooseAim(f        ,manual    ,superAttack=false){
  const range=superAttack?this.superRange(f):f.hero.range;
  if(f===this.player&&(this.mode==='easy'||length(manual)<=.12)){
   // 일반: 짧은 탭은 자동 조준, 드래그는 직접 조준. 쉬움: 항상 자동 조준.
   const enemy=nearestEnemy(f,this.fighters,range,true);return enemy?unit(delta(f,enemy)):f.facing;
  }
  return length(manual)>.12?unit(manual):f.facing;
 }
 attack(f        ,dir    ,isSuper=false){
  if(this.finished||!f.alive||length(dir)<.1||(!isSuper&&f.cooldown>0)||(isSuper&&f.charge<100))return false;
  f.facing=unit(dir);
  if(isSuper){f.charge=0;this.sound(f===this.player?'super':'bot')}
  else{f.cooldown=f.hero.cooldown;this.sound(f===this.player?'shoot':'bot')}
  const dmg=isSuper?f.hero.superDamage:f.hero.damage;
  const scale=f!==this.player?DIFFICULTY[this.mode].botDamage:1;
  const angle=Math.atan2(f.facing.y,f.facing.x);
  const scatter=f.hero.id==='bear'&&!isSuper?[-.12,0,.12]:[0];
  const shared=new Set        ();
  for(const off of scatter){
   const v={x:Math.cos(angle+off),y:Math.sin(angle+off)};
   const start={x:f.x+v.x*30,y:f.y+v.y*30};
   const kind=f.hero.id==='cat'?'star':isSuper?'pierce':'bolt';
   const range=isSuper?this.superRange(f):f.hero.range;
   this.shots.push({owner:f,...start,dir:v,left:range-30,damage:Math.round(dmg*scale/scatter.length),speed:(f.hero.id==='cat'?680:1450)*(f!==this.player?DIFFICULTY[this.mode].botShotSpeed:1),radius:kind==='star'?(isSuper?24:15):isSuper?18:7,kind,super:isSuper,seen:new Set(),chargeSeen:shared,blastRadius:isSuper?160:96});
  }
  this.fx.push({kind:'muzzle',x:f.x+f.facing.x*36,y:f.y+f.facing.y*36,radius:isSuper?40:27,color:f.hero.light,dir:f.facing,age:0,life:.15});
  if(isSuper)this.effect('wave',f,100,f.hero.light,.35);
  return true;
 }
 splash(s     ,p    ){this.effect('wave',p,s.blastRadius,s.owner.hero.light,.45);for(const e of this.fighters)if(e!==s.owner&&e.alive&&dist(e,p)<=s.blastRadius&&clearLine(p,e)){this.hit(s.owner,e,s.damage,s.super,!s.chargeSeen.has(e.id));s.chargeSeen.add(e.id)}}
 advanceShots(dt       ){
  this.shots=this.shots.filter(s=>{
   const move=Math.min(s.left,s.speed*dt);const n=Math.max(1,Math.ceil(move/8));
   for(let i=0;i<n;i++){
    const from={x:s.x,y:s.y},next={x:s.x+s.dir.x*move/n,y:s.y+s.dir.y*move/n};
    if(next.x<0||next.x>WORLD.w||next.y<0||next.y>WORLD.h||blocked(next.x,next.y,s.radius)){
     if(s.kind==='star')this.splash(s,from);else this.effect('trail',from,22,s.owner.hero.light,.2);return false;
    }
    s.x=next.x;s.y=next.y;s.left-=move/n;
    for(const e of this.fighters){
     if(e===s.owner||!e.alive||s.seen.has(e.id)||segmentDistance(e,from,next)>WORLD.r+s.radius)continue;
     s.seen.add(e.id);if(s.kind==='star'){this.splash(s,next);return false}
     this.hit(s.owner,e,s.damage,s.super,!s.chargeSeen.has(e.id));s.chargeSeen.add(e.id);if(s.kind!=='pierce')return false;
    }
   }
   if(s.left<=.01){if(s.kind==='star')this.splash(s,s);return false}return true;
  });
 }
 // 봇이 한꺼번에 플레이어에게 몰리지 않도록, 정원(focus)이 차면 가까운 다른 봇을 노린다.
 botTarget(f        ){
  if(f.botThink>0&&f.target?.alive)return f.target;
  const p=this.player,busy=this.fighters.filter(e=>e!==f&&e!==p&&e.alive&&e.target===p).length;
  const others=this.fighters.filter(e=>e!==p);
  const full=busy>=DIFFICULTY[this.mode].focus,hunter=nearestEnemy(p,this.fighters,Infinity,false);
  // 자리가 비면 플레이어와 가장 가까운 봇이 맡는다. 봇끼리만 싸우다 판이 끝나지 않게 한다.
  if(!full&&p.alive&&f===hunter)f.target=p;
  else f.target=(full?nearestEnemy(f,others,Infinity,false):undefined)??nearestEnemy(f,this.fighters,Infinity,false);
  return f.target;
 }
 bot(f        ,dt       ){
  const easy=this.mode==='easy',rules=DIFFICULTY[this.mode],target=this.botTarget(f);if(!target)return;
  f.botThink-=dt;
  const d=dist(f,target),dir=unit(delta(f,target));
  if(f.botThink<=0){
   f.botThink=rules.botThink;
   const baseIdeal=f.hero.id==='bear'?210:f.hero.range*.76;
   const ideal=target===this.player?Math.min(baseIdeal,target.hero.range*(easy?.58:.85)):baseIdeal;
   // 어린이 모드에서는 적이 사거리 밖에서 도망만 다니지 않도록 접근 후 멈춘다.
   const forward=d>ideal||!clearLine(f,target)?dir:easy?{x:0,y:0}:d<ideal*.65?{x:-dir.x,y:-dir.y}:{x:-dir.y,y:dir.x};
   const opts=[forward,{x:-forward.y,y:forward.x},{x:forward.y,y:-forward.x},dir,{x:-dir.x,y:-dir.y}];
   f.botDir=opts.find(v=>!blocked(f.x+v.x*65,f.y+v.y*65,WORLD.r))||{x:0,y:0};
   if(d<=f.hero.range&&clearLine(f,target)&&f.cooldown<=0){
    const err=(Math.random()-.5)*rules.botSpread,a=Math.atan2(dir.y,dir.x)+err;
    if(this.attack(f,{x:Math.cos(a),y:Math.sin(a)}))f.cooldown*=rules.botCooldown;
   }
   if(rules.botSuper&&f.charge>=100&&d<=Math.max(f.hero.range,460)&&clearLine(f,target)&&Math.random()>.85)this.attack(f,dir,true);
  }
  this.move(f,f.botDir,dt,rules.botSpeed);
 }
 step(dt       ,input         ){
  if(this.finished)return;
  dt=clamp(dt,0,.05);this.elapsed+=dt;
  for(const f of this.fighters){
   if(!f.alive)continue;f.cooldown=Math.max(0,f.cooldown-dt);f.flash=Math.max(0,f.flash-dt);
   const isPlayer=f===this.player,rules=DIFFICULTY[this.mode];
   const delay=isPlayer?rules.healDelay:5,rate=isPlayer?rules.healRate:.035;
   if(this.elapsed-f.lastHit>delay)f.hp=Math.min(f.maxHp,f.hp+f.maxHp*rate*dt);
  }
  const p=this.player;this.superNoTarget=false;
  if(p.alive){
   this.move(p,input.move,dt);
   if(input.attack){const aim=this.chooseAim(p,input.aim);if(aim)this.attack(p,aim)}
   if(input.super&&p.charge>=100&&!this.canSuper(p,input.aim))this.superNoTarget=true;
   else if(input.super){const dir=this.chooseAim(p,input.aim,true);if(dir)this.attack(p,dir,true)}
  }
  for(const f of this.fighters.slice(1))if(f.alive)this.bot(f,dt);
  this.advanceShots(dt);
  this.fx=this.fx.filter(e=>(e.age+=dt)<e.life);
  const alive=this.fighters.filter(f=>f.alive);
  if(!p.alive||alive.length===1||this.elapsed>=WORLD.time){
   this.finished=true;
   this.rank=!p.alive?p.outRank:1+alive.filter(f=>f!==p&&(f.hp/f.maxHp>p.hp/p.maxHp+1e-9||(Math.abs(f.hp/f.maxHp-p.hp/p.maxHp)<=1e-9&&f.hero.damage>p.hero.damage))).length;
  }
 }
}
