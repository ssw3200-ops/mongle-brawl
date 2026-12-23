const MUTE_KEY='mongle-brawl-muted';
export class AudioSystem{
 context:AudioContext|null=null;muted=false;
 constructor(){try{this.muted=localStorage.getItem(MUTE_KEY)==='1'}catch{}}
 setMuted(muted:boolean){this.muted=muted;try{localStorage.setItem(MUTE_KEY,muted?'1':'0')}catch{}}
 async unlock(){try{const Ctor=window.AudioContext||(window as any).webkitAudioContext;if(!Ctor)return false;if(!this.context)this.context=new Ctor();if(this.context.state!=='running')await this.context.resume();return this.context.state==='running'}catch{return false}}
 play(kind:string){
  const c=this.context;if(!c||c.state!=='running'||this.muted||kind==='bot')return;
  const t=c.currentTime,superShot=kind==='super',shot=kind==='shoot'||superShot;
  const osc=c.createOscillator(),gain=c.createGain();osc.type=shot?'triangle':'sine';
  const start=superShot?175:shot?380:kind==='hit'?960:820;
  osc.frequency.setValueAtTime(start,t);osc.frequency.exponentialRampToValueAtTime(shot?Math.max(58,start*.23):kind==='win'?1300:440,t+.13);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(shot?.13:.075,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+.2);
  osc.connect(gain);gain.connect(c.destination);osc.start(t);osc.stop(t+.21);
  if(shot){const len=Math.floor(c.sampleRate*(superShot?.17:.085)),buffer=c.createBuffer(1,len,c.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*(1-i/len)**3;
   const noise=c.createBufferSource(),filter=c.createBiquadFilter(),ng=c.createGain();noise.buffer=buffer;filter.type='lowpass';filter.frequency.value=superShot?1200:2500;ng.gain.value=superShot?.16:.09;noise.connect(filter);filter.connect(ng);ng.connect(c.destination);noise.start(t);
  }
 }
}
