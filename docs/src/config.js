                                    
                                         
                                 
                                                                                                                                                                                                          
export const HEROES       =[
 {id:'bear',name:'브릭',role:'중장갑 산탄총',hp:6000,damage:900,range:365,speed:240,cooldown:.58,charge:20,superDamage:2200,cost:0,color:0xff831e,light:0xffca68,desc:'3연발 산탄 · 과충전 샷'},
 {id:'rabbit',name:'볼트',role:'정밀 에너지 저격',hp:3200,damage:1100,range:610,speed:280,cooldown:.7,charge:25,superDamage:2800,cost:30,color:0x2ec7ff,light:0xb8f9ff,desc:'고속 라이플 · 관통 레이저'},
 {id:'cat',name:'노바',role:'플라즈마 런처',hp:4200,damage:700,range:470,speed:255,cooldown:.72,charge:20,superDamage:1800,cost:60,color:0xef4ebd,light:0xffaff3,desc:'폭발 탄 · 대형 플라즈마탄'}
];
// 난이도별 CPU 보정. 한 판이 몇 초 만에 끝나지 않게 봇은 단단하고 약하다. focus는 동시에 플레이어를 노리는 봇 수. 플레이어 무기 성능·캐릭터 해금은 동일하게 유지.
export const DIFFICULTY={
 normal:{focus:1,botHp:2.4,botDamage:.20,botCooldown:1.6,botSpeed:.70,botThink:.35,botSpread:.42,botShotSpeed:.80,botSuper:true,healDelay:3,healRate:.10},
 easy:{focus:1,botHp:1.6,botDamage:.15,botCooldown:2.6,botSpeed:.48,botThink:.65,botSpread:1.05,botShotSpeed:.62,botSuper:false,healDelay:1.8,healRate:.16}
}         ;
export const WORLD={w:1600,h:1200,r:30,time:120};
// 맵의 발판에서 시작하며 처음부터 서로 사거리 안에 놓이지 않게 한다. 0번이 플레이어.
// 모서리는 작은 화면에서 조이스틱에 가려지므로 플레이어는 아래 가운데에 둔다.
export const SPAWNS=[{x:800,y:1020},{x:170,y:170},{x:800,y:175},{x:1430,y:170}];
export const WALLS=[
 {x:340,y:285,w:180,h:80},{x:1065,y:285,w:195,h:80},
 {x:675,y:480,w:250,h:95},{x:675,y:730,w:250,h:95},
 {x:300,y:795,w:185,h:80},{x:1115,y:810,w:180,h:80},
 {x:205,y:485,w:90,h:185},{x:1305,y:485,w:90,h:185}
];
export const clamp=(v       ,min       ,max       )=>Math.max(min,Math.min(max,v));
export const length=(v    )=>Math.hypot(v.x,v.y);
export const unit=(v    )    =>{const n=length(v);return n>0?{x:v.x/n,y:v.y/n}:{x:0,y:0}};
export const delta=(a    ,b    )    =>({x:b.x-a.x,y:b.y-a.y});
export const dist=(a    ,b    )=>length(delta(a,b));
