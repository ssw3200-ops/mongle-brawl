import {HEROES} from './config.js?v=03';
                                        
const KEY='mongle-brawl-save-v1';
                                                              
export class SaveSystem {
 data     ={stars:0,unlocked:['bear'],wins:0};
 persistent=true;
 constructor(){
  try{const raw=localStorage.getItem(KEY);if(raw){const s=JSON.parse(raw);this.data={stars:Number.isSafeInteger(s.stars)&&s.stars>=0?s.stars:0,unlocked:['bear',...HEROES.filter(h=>h.id!=='bear'&&Array.isArray(s.unlocked)&&s.unlocked.includes(h.id)).map(h=>h.id)],wins:Number.isSafeInteger(s.wins)&&s.wins>=0?s.wins:0}}}catch{this.persistent=false}
 }
 write(){try{localStorage.setItem(KEY,JSON.stringify(this.data));this.persistent=true}catch{this.persistent=false}}
 unlock(id       ){const h=HEROES.find(h=>h.id===id);if(!h||this.data.unlocked.includes(id)||this.data.stars<h.cost)return false;this.data.stars-=h.cost;this.data.unlocked.push(id);this.write();return true}
 reward(rank       ){const stars=[0,10,5,3,1][rank]||0;this.data.stars+=stars;if(rank===1)this.data.wins++;this.write();return stars}
}
