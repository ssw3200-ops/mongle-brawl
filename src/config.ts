export type Vec={x:number;y:number};
export type HeroId='bear'|'rabbit'|'cat';
export type Mode='normal'|'easy';
export type Hero={id:HeroId;name:string;role:string;hp:number;damage:number;range:number;speed:number;cooldown:number;charge:number;superDamage:number;cost:number;color:number;light:number;desc:string};
export const HEROES:Hero[]=[
 {id:'bear',name:'몽글곰',role:'근접 탱커',hp:6000,damage:900,range:150,speed:220,cooldown:.65,charge:20,superDamage:2200,cost:0,color:0xd89553,light:0xffdba7,desc:'솜방망이 · 쿵! 충격파'},
 {id:'rabbit',name:'번개토끼',role:'원거리 저격',hp:3200,damage:1100,range:520,speed:260,cooldown:.9,charge:25,superDamage:2800,cost:30,color:0x8db6fe,light:0xe0ecff,desc:'당근볼 · 관통 번개'},
 {id:'cat',name:'마법고양이',role:'범위 공격',hp:4200,damage:700,range:340,speed:235,cooldown:.8,charge:20,superDamage:1800,cost:60,color:0xcd9af5,light:0xf4dcff,desc:'마법 별 · 별빛 폭풍'}
];
export const WORLD={w:1600,h:1200,r:30,time:120};
export const WALLS=[
 {x:340,y:285,w:180,h:80},{x:1065,y:285,w:195,h:80},
 {x:675,y:480,w:250,h:95},{x:675,y:730,w:250,h:95},
 {x:300,y:795,w:185,h:80},{x:1115,y:810,w:180,h:80},
 {x:205,y:485,w:90,h:185},{x:1305,y:485,w:90,h:185}
];
export const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
export const length=(v:Vec)=>Math.hypot(v.x,v.y);
export const unit=(v:Vec):Vec=>{const n=length(v);return n>0?{x:v.x/n,y:v.y/n}:{x:0,y:0}};
export const delta=(a:Vec,b:Vec):Vec=>({x:b.x-a.x,y:b.y-a.y});
export const dist=(a:Vec,b:Vec)=>length(delta(a,b));
