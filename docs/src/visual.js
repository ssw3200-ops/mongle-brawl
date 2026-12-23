import {WORLD,WALLS,clamp} from './config.js?v=04';
                                         
export const assets={bear:'brick',rabbit:'volt',cat:'nova'};
function aimMarker(g    ,f        ){
 const a=Math.atan2(f.facing.y,f.facing.x),d=92,tx=f.x+Math.cos(a)*d,ty=f.y+Math.sin(a)*d;
 g.lineStyle(2,0xa5f4ff,.4);g.lineBetween(f.x+f.facing.x*43,f.y+f.facing.y*43,tx,ty);
 g.lineStyle(2,0xb4faff,.88);g.strokeCircle(tx,ty,10);
 for(let k=0;k<4;k++){const rad=k*Math.PI/2;g.lineBetween(tx+Math.cos(rad)*7,ty+Math.sin(rad)*7,tx+Math.cos(rad)*15,ty+Math.sin(rad)*15)}
}
export function drawActor(scene    ,g    ,fg    ,f        ,time       ,player        ){
 const img=scene.sprites[f.id],label=scene.labels[f.id];img.setVisible(f.alive);label.setVisible(f.alive);if(!f.alive)return;
 const {x,y,hero}=f,sz=player?116:107,bob=Math.sin(time*10+f.id*1.4)*2.5;
 const kick=f.cooldown>hero.cooldown-.12?Math.max(0,(f.cooldown-hero.cooldown+.12)/.12)*6:0;
 g.fillStyle(0x060a15,.35);g.fillEllipse(x+8,y+17,84,36);g.fillStyle(0x010815,.42);g.fillEllipse(x,y+15,69,24);
 g.lineStyle(player?4:3,player?0x4ff0d5:0xff6a67,.95);g.strokeEllipse(x,y+10,76,38);
 if(player)aimMarker(g,f);
 img.setPosition(x-f.facing.x*kick,y+bob-f.facing.y*kick).setDisplaySize(sz,sz).setOrigin(.5,.76).setDepth(5+y/1000);
 if(Math.abs(f.facing.x)>.12)img.setFlipX(f.facing.x<0);
 img.setAngle(Math.max(-5,Math.min(5,f.facing.x*2.5-kick)));
 if(f.flash>0)img.setTint(0xffc6ac);else img.clearTint();
 const barY=y-83;
 fg.fillStyle(0x080d19,.85);fg.fillRoundedRect(x-43,barY,86,12,4);fg.lineStyle(1,0xf3f7ff,.4);fg.strokeRoundedRect(x-43,barY,86,12,4);
 fg.fillStyle(player?0x50f0ba:0xff525f);fg.fillRoundedRect(x-40,barY+3,80*clamp(f.hp/f.maxHp,0,1),6,3);
 label.setPosition(x,barY-7).setText(player?'YOU · '+hero.name:'BOT '+f.id+' · '+hero.name);
}
export function paintMap(g    ){
 g.fillStyle(0x192a3c);g.fillRect(0,0,WORLD.w,WORLD.h);
 for(let y=0;y<WORLD.h;y+=100)for(let x=0;x<WORLD.w;x+=100){
  const seed=(x*17+y*23)%7;g.fillStyle(seed<2?0x354961:seed<4?0x2e4056:0x32445a);g.fillRoundedRect(x+2,y+2,96,96,5);
  g.lineStyle(1,0x7290ab,.19);g.lineBetween(x+7,y+6,x+91,y+6);g.lineBetween(x+6,y+7,x+6,y+91);
  g.lineStyle(2,0x111c30,.6);g.lineBetween(x+7,y+97,x+95,y+97);g.lineBetween(x+97,y+7,x+97,y+95);
  g.fillStyle(0xa5bdd4,.25);for(const [ox,oy] of [[9,9],[91,9],[9,91],[91,91]])g.fillCircle(x+ox,y+oy,2.4);
 }
 g.fillStyle(0x24354b,.55);g.fillRoundedRect(104,104,1392,992,28);
 g.lineStyle(2,0x6f9da9,.4);g.strokeRoundedRect(110,110,1380,980,28);
 g.lineStyle(4,0x36b5cf,.5);g.strokeCircle(800,608,290);g.lineStyle(2,0x9de9f5,.3);g.strokeCircle(800,608,307);
 g.lineStyle(1,0x73cddf,.3);g.strokeCircle(800,608,110);g.lineBetween(690,608,910,608);g.lineBetween(800,498,800,718);
 for(let k=0;k<12;k++){let a=k*Math.PI/6;g.lineStyle(4,k%3===0?0x58e1f0:0x6193a8,.5);g.lineBetween(800+Math.cos(a)*308,608+Math.sin(a)*308,800+Math.cos(a)*333,608+Math.sin(a)*333)}
 g.lineStyle(18,0x111927,1);g.strokeRoundedRect(15,15,WORLD.w-30,WORLD.h-30,24);
 g.lineStyle(5,0x7a9ab7,.8);g.strokeRoundedRect(25,25,WORLD.w-50,WORLD.h-50,22);
 for(let x=50;x<WORLD.w-50;x+=75){g.fillStyle(0xffb341,.85);g.fillRect(x,20,26,9);g.fillRect(x,WORLD.h-29,26,9)}
 for(let y=50;y<WORLD.h-50;y+=75){g.fillStyle(0xffb341,.85);g.fillRect(20,y,9,26);g.fillRect(WORLD.w-29,y,9,26)}
 for(const [x,y] of [[170,170],[1430,170],[180,1040],[1420,1040],[800,175],[800,1020]]){
  g.fillStyle(0x1a2739,.85);g.fillRoundedRect(x-51,y-34,102,68,12);g.lineStyle(3,0x426982);g.strokeRoundedRect(x-47,y-30,94,60,9);
  g.fillStyle(0x4dcbdc,.25);g.fillRoundedRect(x-37,y-20,74,40,7);g.lineStyle(3,0x58d4e2,.65);g.strokeRoundedRect(x-38,y-21,76,42,7);
  g.lineStyle(3,0x131e32,.65);for(let l=-25;l<=25;l+=10)g.lineBetween(x+l,y-12,x+l,y+12);
 }
 for(const [i,w] of WALLS.entries()){
  const {x,y,w:ww,h}=w,c=i%2===0?0x51778b:0x52617f;
  g.fillStyle(0x070e1c,.4);g.fillRoundedRect(x+9,y+12,ww+8,h+6,12);
  g.fillStyle(0x0d1424);g.fillRoundedRect(x,y,ww,h,10);g.fillStyle(0x34465e);g.fillRoundedRect(x+1,y+1,ww-2,h-3,10);
  g.fillStyle(0x1b2c40);g.fillRoundedRect(x+5,y+5,ww-10,h-15,7);
  g.fillStyle(c);g.fillRoundedRect(x+7,y+6,ww-14,h-24,6);
  g.lineStyle(2,0x95b5cb,.7);g.strokeRoundedRect(x+8,y+7,ww-16,h-26,5);
  g.fillStyle(0x162337);g.fillRoundedRect(x+11,y+h-19,ww-22,10,3);
  for(let cx=x+16;cx<x+ww-20;cx+=34){g.fillStyle(0x35cfef,.7);g.fillRoundedRect(cx,y+h-17,19,4,2)}
  for(let cx=x+10;cx<x+ww-10;cx+=48){g.lineStyle(3,0x283c52);g.lineBetween(cx,y+9,cx,y+h-24);g.fillStyle(0xadc4d1,.55);g.fillCircle(cx+8,y+13,2)}
  for(const xx of [x+7,x+ww-22]){g.fillStyle(0xf2aa3c);g.fillRoundedRect(xx,y+8,15,12,2);g.lineStyle(2,0x5c3c24);g.lineBetween(xx+3,y+17,xx+11,y+9)}
 }
}
export function paintShot(g    ,s    ){
 const dx=s.dir.x,dy=s.dir.y,l=s.super?72:38,color=s.owner.hero.light;
 if(s.kind==='star'){
  g.fillStyle(color,.13);g.fillCircle(s.x,s.y,s.radius*2.2);g.fillStyle(color,.35);g.fillCircle(s.x,s.y,s.radius*1.5);g.lineStyle(s.radius*.8,color,.6);g.lineBetween(s.x-dx*36,s.y-dy*36,s.x,s.y);g.fillStyle(color,1);g.fillCircle(s.x,s.y,s.radius);g.fillStyle(0xffffff,.94);g.fillCircle(s.x,s.y,s.radius*.56);
 }else{
  g.lineStyle(s.super?22:13,color,.15);g.lineBetween(s.x-dx*l,s.y-dy*l,s.x,s.y);
  g.lineStyle(s.super?11:6,color,.83);g.lineBetween(s.x-dx*l*.72,s.y-dy*l*.72,s.x,s.y);
  g.lineStyle(s.super?5:3,0xffffff,.95);g.lineBetween(s.x-dx*l*.48,s.y-dy*l*.48,s.x,s.y);
  g.fillStyle(0xffffff);g.fillCircle(s.x,s.y,s.super?8:4);
 }
}
export function paintFX(g    ,fx    ){
 const t=fx.age/fx.life,alpha=1-t,c=fx.color,x=fx.x,y=fx.y;
 if(fx.kind==='muzzle'){
  const a=Math.atan2(fx.dir.y,fx.dir.x),r=fx.radius*(1+t);
  g.fillStyle(c,.24*alpha);g.fillCircle(x,y,r);g.fillStyle(0xffffff,alpha);g.fillCircle(x,y,r*.26);
  for(let k=0;k<5;k++){const z=a+(k-2)*.3;g.lineStyle(5,c,alpha);g.lineBetween(x,y,x+Math.cos(z)*r,y+Math.sin(z)*r)}
 }else{
  if(fx.kind==='wave'||fx.kind==='pop'){g.fillStyle(c,.16*alpha);g.fillCircle(x,y,fx.radius*(.3+.7*t));g.lineStyle(7,c,alpha);g.strokeCircle(x,y,fx.radius*(.28+.72*t));g.lineStyle(2,0xffffff,alpha);g.strokeCircle(x,y,fx.radius*(.18+.65*t))}
  for(let k=0;k<10;k++){const a=k*Math.PI/5+x*.04,rs=fx.radius*(.25+.75*t);g.lineStyle(2+3*alpha,k%2?0xffffff:c,alpha);g.lineBetween(x+Math.cos(a)*rs*.7,y+Math.sin(a)*rs*.7,x+Math.cos(a)*rs,y+Math.sin(a)*rs)}
 }
}
