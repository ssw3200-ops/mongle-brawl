import test from 'node:test';
import assert from 'node:assert/strict';
import {SaveSystem} from '../docs/src/save.js';
test('reward and unlock persist across instances',()=>{
 const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
 let s=new SaveSystem();assert.equal(s.data.stars,0);assert.equal(s.unlock('rabbit'),false);
 for(let i=0;i<3;i++)s.reward(1);
 assert.equal(s.unlock('rabbit'),true);assert.equal(s.data.stars,0);s=new SaveSystem();
 assert.equal(s.data.wins,3);assert.ok(s.data.unlocked.includes('rabbit'));assert.equal(s.unlock('rabbit'),false);
});
test('blocked localStorage does not crash',()=>{
 globalThis.localStorage={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 const s=new SaveSystem();assert.equal(s.reward(1),10);assert.equal(s.data.stars,10);assert.equal(s.persistent,false);
});
