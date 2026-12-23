import test from 'node:test';
import assert from 'node:assert/strict';
import {Battle,nearestEnemy} from '../docs/src/combat.js';
const idle={move:{x:0,y:0},aim:{x:0,y:0},attack:false,super:false};
function setup(mode='easy',hero='bear'){
 const b=new Battle(hero,mode);const [p,a,c,d]=b.fighters;
 Object.assign(p,{x:800,y:950});
 Object.assign(a,{x:900,y:950});Object.assign(c,{x:800,y:1100});Object.assign(d,{x:1300,y:1100});
 return b;
}
test('easy doubles player HP, scales bot HP and targets nearest within range',()=>{
 const b=setup();const [p,a,c,d]=b.fighters;
 assert.equal(p.hp,12000);assert.equal(a.hp,9600);assert.equal(nearestEnemy(p,b.fighters,p.hero.range,false),a);
 assert.deepEqual(b.chooseAim(p,{x:-1,y:0}),{x:1,y:0});
 for(const e of [a,c,d])e.alive=false;assert.deepEqual(b.chooseAim(p,{x:-1,y:0}),p.facing);
});
test('normal mode uses directional input and baseline HP',()=>{
 const b=setup('normal');assert.equal(b.player.maxHp,6000);
 assert.deepEqual(b.chooseAim(b.player,{x:-1,y:0}),{x:-1,y:0});
});
test('normal hits charge once per target; miss and super never charge',()=>{
 const b=setup('normal');const [p,a,c,d]=b.fighters;
 assert.equal(b.attack(p,{x:-1,y:0}),true);b.advanceShots(.3);assert.equal(p.charge,0);
 p.cooldown=0;
 for(let i=0;i<5;i++){assert.equal(b.attack(p,{x:1,y:0}),true);b.advanceShots(.3);p.cooldown=0}
 assert.equal(p.charge,100);assert.equal(b.attack(p,{x:1,y:0},true),true);assert.equal(p.charge,0);
 assert.equal(b.attack(p,{x:1,y:0},true),false);
});
test('moving and attacking in one simulation frame',()=>{
 const b=setup();const [p,a]=b.fighters;const hp=a.hp;
 b.step(.05,{move:{x:1,y:0},aim:{x:0,y:-1},attack:true,super:false});
 assert.ok(p.x>800);assert.ok(a.hp<hp);assert.ok(p.charge>0);
});
test('ranged hit does not charge until projectile arrives',()=>{
 const b=setup('normal','rabbit');const p=b.player;
 assert.equal(b.attack(p,{x:1,y:0}),true);assert.equal(p.charge,0);
 for(let i=0;i<20;i++)b.advanceShots(.01);
 assert.equal(p.charge,25);
});
test('wall blocks movement and line attacks',()=>{
 const b=setup('normal','rabbit');const [p,a,c,d]=b.fighters;
 Object.assign(p,{x:620,y:530});Object.assign(a,{x:980,y:530});c.alive=d.alive=false;
 b.attack(p,{x:1,y:0});for(let i=0;i<50;i++)b.advanceShots(.02);
 assert.equal(a.hp,a.maxHp);assert.equal(p.charge,0);
 for(let i=0;i<100;i++)b.move(p,{x:1,y:0},.02);assert.ok(p.x<=645);
});
test('super may fire in same frame as normal attack when full',()=>{
 const b=setup();b.player.charge=100;
 b.step(.016,{move:{x:1,y:0},aim:{x:1,y:0},attack:true,super:true});
 assert.equal(b.player.charge,0);assert.ok(b.fx.filter(f=>f.kind==='muzzle').length>=2);assert.ok(b.shots.some(s=>s.super));
});
test('end match on last survivor and on timeout',()=>{
 let b=setup();b.fighters.slice(1).forEach(e=>e.alive=false);b.step(.02,idle);assert.equal(b.rank,1);assert.equal(b.finished,true);
 b=setup();b.elapsed=119.99;b.player.hp=10;b.step(.02,idle);assert.equal(b.finished,true);assert.ok(b.rank>1);
});

test('shotgun emits three real projectiles and charges once per target',()=>{
 const b=setup('normal','bear'),p=b.player,e=b.fighters[1];const hp=e.hp;
 assert.ok(b.attack(p,{x:1,y:0}));assert.equal(b.shots.length,3);assert.equal(p.charge,0);
 b.advanceShots(.2);assert.equal(e.hp,hp-900);assert.equal(p.charge,20);
});
test('plasma projectile deals splash damage to two nearby opponents',()=>{
 const b=setup('normal','cat'),[p,a,c]=b.fighters;
 Object.assign(a,{x:950,y:950});Object.assign(c,{x:955,y:1000});
 const ahp=a.hp,chp=c.hp;assert.ok(b.attack(p,{x:1,y:0}));b.advanceShots(.3);
 assert.ok(a.hp<ahp);assert.ok(c.hp<chp);assert.equal(p.charge,40);
});

test('normal mode taps auto-aim, drag still aims manually',()=>{
 const b=setup('normal'),p=b.player;
 assert.deepEqual(b.chooseAim(p,{x:0,y:0}),{x:1,y:0});
 assert.deepEqual(b.chooseAim(p,{x:-1,y:0}),{x:-1,y:0});
});
test('difficulty reduces bot health, damage and projectile speed',()=>{
 const easy=setup('easy'),normal=setup('normal');
 assert.ok(easy.fighters[1].hp<normal.fighters[1].hp);
 for(const b of [easy,normal]){const e=b.fighters[1];e.cooldown=0;b.attack(e,{x:-1,y:0});}
 assert.ok(easy.shots[0].damage<normal.shots[0].damage);
 assert.ok(easy.shots[0].speed<normal.shots[0].speed);
});
test('easy bots cannot activate super through AI and player recovers sooner',()=>{
 const b=setup('easy'),p=b.player,a=b.fighters[1];
 a.charge=100;a.botThink=0;a.cooldown=0;
 b.bot(a,.05);assert.ok(!b.shots.some(s=>s.super));
 b.shots=[];for(const e of b.fighters.slice(1))e.cooldown=10;
 p.hp-=1000;b.elapsed=2;p.lastHit=0;b.step(.05,idle);
 assert.ok(p.hp>p.maxHp-1000);
});
test('auto-aimed super keeps its charge when no enemy can be hit',()=>{
 for(const mode of ['easy','normal']){
  const b=setup(mode),p=b.player;p.charge=100;for(const e of b.fighters.slice(1)){e.x=1500;e.y=60;e.cooldown=99}
  b.step(.016,{...idle,super:true});assert.equal(p.charge,100);assert.equal(b.superNoTarget,true);
 }
 const b=setup('normal'),p=b.player;p.charge=100;for(const e of b.fighters.slice(1)){e.x=1500;e.y=60;e.cooldown=99}
 b.step(.016,{...idle,aim:{x:-1,y:0},super:true});assert.equal(p.charge,0);
});
test('nobody starts within reach of another fighter',()=>{
 for(const mode of ['easy','normal']){
  const f=new Battle('rabbit',mode).fighters;
  for(const a of f)for(const b of f)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>Math.max(a.hero.range,b.hero.range));
 }
});
test('only one bot hunts the player while other bots are alive',()=>{
 const b=setup('normal'),[p,a,c,d]=b.fighters;
 assert.equal(b.botTarget(a),p);
 for(let i=0;i<240;i++){b.step(1/60,idle);p.hp=p.maxHp;for(const e of [a,c,d])e.hp=e.maxHp;
  assert.ok([a,c,d].filter(e=>e.target===p).length<=1)}
 c.alive=d.alive=false;a.botThink=0;assert.equal(b.botTarget(a),p);
});
