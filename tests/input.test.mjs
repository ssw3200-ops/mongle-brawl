import test from 'node:test';
import assert from 'node:assert/strict';
import {InputSystem,AIM_WAIT} from '../docs/src/input.js';
class Pad extends EventTarget{
 constructor(){super();this.ids=new Set();this.classList={add(){},remove(){}};this.style={setProperty(){}}}
 getBoundingClientRect(){return {x:0,y:0,width:100,height:100}}
 setPointerCapture(id){this.ids.add(id)}
 hasPointerCapture(id){return this.ids.has(id)}
 releasePointerCapture(id){this.ids.delete(id);this.dispatchEvent(ptr('lostpointercapture',id))}
}
function ptr(type,id,x=50,y=50){
 const event=new Event(type,{cancelable:true});
 Object.assign(event,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,button:0});return event;
}
function setup(){
 globalThis.window=new EventTarget();globalThis.document=new EventTarget();document.hidden=false;
 const move=new Pad(),atk=new Pad(),sup=new Pad();
 return [new InputSystem(move,atk,sup),move,atk,sup];
}
test('three pointers held independently, release one preserves others',()=>{
 const [input,move,atk,sup]=setup();
 move.dispatchEvent(ptr('pointerdown',11,85,50));
 atk.dispatchEvent(ptr('pointerdown',12,50,15));
 sup.dispatchEvent(ptr('pointerdown',13));
 assert.deepEqual(input.activePointers,{move:11,attack:12,super:13});
 let frame=input.sample();assert.ok(frame.move.x>.9);assert.equal(frame.attack,true);assert.equal(frame.super,true);assert.ok(frame.aim.y<-.9);
 atk.dispatchEvent(ptr('pointerup',12)); frame=input.sample();
 assert.ok(frame.move.x>.9);assert.equal(frame.attack,false);assert.equal(frame.super,false);
 assert.equal(input.activePointers.move,11);assert.equal(input.activePointers.super,13);
 sup.dispatchEvent(ptr('pointercancel',13));move.dispatchEvent(ptr('pointerup',11));
 assert.deepEqual(input.activePointers,{move:null,attack:null,super:null});assert.deepEqual(input.sample().move,{x:0,y:0});
});
test('foreign pointer cannot move or release another control',()=>{
 const [input,move]=setup();
 move.dispatchEvent(ptr('pointerdown',3,85,50));move.dispatchEvent(ptr('pointermove',7,10,50));move.dispatchEvent(ptr('pointercancel',7));
 assert.equal(input.activePointers.move,3);assert.ok(input.sample().move.x>.9);
 move.dispatchEvent(ptr('lostpointercapture',3));assert.equal(input.activePointers.move,null);
});
test('quick tap survives up before frame; cancellation and blur clear queued taps',()=>{
 const [input,move,atk,sup]=setup();
 atk.dispatchEvent(ptr('pointerdown',9));atk.dispatchEvent(ptr('pointerup',9));assert.equal(input.sample().attack,true);assert.equal(input.sample().attack,false);
 atk.dispatchEvent(ptr('pointerdown',10));atk.dispatchEvent(ptr('pointercancel',10));assert.equal(input.sample().attack,false);
 move.dispatchEvent(ptr('pointerdown',6,90,50));sup.dispatchEvent(ptr('pointerdown',7));window.dispatchEvent(new Event('blur'));
 assert.deepEqual(input.activePointers,{move:null,attack:null,super:null});assert.equal(input.sample().super,false);
});
test('attack waits briefly for a drag so the first shot goes the dragged way',()=>{
 const [input,,atk]=setup();
 atk.dispatchEvent(ptr('pointerdown',4));assert.equal(input.sample().attack,false);
 atk.dispatchEvent(ptr('pointermove',4,10,50));
 const frame=input.sample();assert.equal(frame.attack,true);assert.ok(frame.aim.x<-.9);
});
test('holding without dragging starts firing after the short wait',async()=>{
 const [input,,atk]=setup();
 atk.dispatchEvent(ptr('pointerdown',4));assert.equal(input.sample().attack,false);
 await new Promise(r=>setTimeout(r,AIM_WAIT+20));assert.equal(input.sample().attack,true);assert.equal(input.sample().attack,true);
});
test('a slow drag still waits for its direction instead of auto-aiming',async()=>{
 const [input,,atk]=setup();
 atk.dispatchEvent(ptr('pointerdown',4));atk.dispatchEvent(ptr('pointermove',4,42,50));
 await new Promise(r=>setTimeout(r,AIM_WAIT+40));assert.equal(input.sample().attack,false);
 atk.dispatchEvent(ptr('pointermove',4,20,50));
 const frame=input.sample();assert.equal(frame.attack,true);assert.ok(frame.aim.x<-.9);
});
