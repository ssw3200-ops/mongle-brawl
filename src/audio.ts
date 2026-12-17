export class AudioSystem {
 context: AudioContext|null=null;muted=false;
 async unlock(){
  // 실제 사용자 이벤트의 콜스택에서 AudioContext 생성/재개를 시작한다.
  try{
   const Ctor=window.AudioContext||(window as any).webkitAudioContext;
   if(!Ctor)return false;
   if(!this.context)this.context=new Ctor();
   if(this.context.state!=='running')await this.context.resume();
   return this.context.state==='running';
  }catch{return false}
 }
 play(kind:string){
  const ctx=this.context;if(!ctx||ctx.state!=='running'||this.muted||kind==='bot')return;
  const o=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime;
  const f=kind==='super'?310:kind==='hit'?740:kind==='win'?880:470;
  o.type='sine';o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(kind==='super'?860:f*.65,now+.13);
  g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.07,now+.018);g.gain.exponentialRampToValueAtTime(.0001,now+.19);
  o.connect(g);g.connect(ctx.destination);o.start(now);o.stop(now+.21);o.onended=()=>{o.disconnect();g.disconnect()};
 }
}
