// One brush on paper. Movement stirs the texture and stillness lets it fall away.
// No sound sources, worklets or AudioContext exist until the listener chooses Sound.
export const brushSound=(()=>{
 let ctx,master,voices=[],enabled=false,latest=-1,muted=false;
 const smooth=(p,v,t,s=.05)=>p.setTargetAtTime(v,t,s);
 function xyz(node,kind,x,y,z,t){
  const X=node[kind+'X'],Y=node[kind+'Y'],Z=node[kind+'Z'];
  if(!X)return false;
  smooth(X,x,t);smooth(Y,y,t);smooth(Z,z,t);return true;
 }
 function brush(i){
  const src=ctx.createBufferSource();
  const buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*(3.12+i*.113)),ctx.sampleRate);
  const data=buffer.getChannelData(0);
  let seed=11383+31*i,soft=0,slow=0,grain=0;
  for(let j=0;j<data.length;j++){
   seed=seed*16807%2147483647;
   const x=(seed/2147483647)*2-1;
   soft+=.16*(x-soft);slow+=.023*(x-slow);
   grain+=.003*(Math.abs(soft)-grain);
   const edge=Math.min(j,data.length-j,400)/400;
   data[j]=edge*(.9*soft+1.35*slow+.18*x)*(.24+grain*5.2);
  }
  src.buffer=buffer;src.loop=true;
  const filter=ctx.createBiquadFilter(),hp=ctx.createBiquadFilter();
  filter.type='lowpass';filter.Q.value=.43;filter.frequency.value=1300;
  hp.type='highpass';hp.frequency.value=100+i*12;
  const level=ctx.createGain();level.gain.value=0;
  const point=ctx.createPanner();
  point.panningModel='HRTF';point.distanceModel='inverse';point.refDistance=1.8;point.maxDistance=45;point.rolloffFactor=1.26;
  src.connect(hp).connect(filter).connect(level).connect(point).connect(master);
  src.start(0,i*.19);
  return {src,level,point,filter};
 }
 function init(){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=ctx.createGain();master.gain.value=0;
  const limit=ctx.createDynamicsCompressor();
  limit.threshold.value=-14;limit.ratio.value=5;limit.knee.value=10;limit.release.value=.28;
  master.connect(limit).connect(ctx.destination);
  voices=[brush(0)];
 }
 // A single brief paper contact. No oscillator or recurring clock.
 let lastTouch=-1,lastMove=0,previous=null;
 function paper(at,index){
  if(!ctx||!enabled||muted||ctx.currentTime-lastTouch<.58)return;
  const t=lastTouch=lastMove=ctx.currentTime,src=ctx.createBufferSource(),p=ctx.createPanner(),a=ctx.createGain(),f=ctx.createBiquadFilter();
  const length=.21+Math.random()*.26;
  src.buffer=voices[index%voices.length].src.buffer;
  p.panningModel='HRTF';p.refDistance=1.55;p.setPosition(at.x,at.y,at.z);
  f.type='bandpass';f.Q.value=.43;f.frequency.setValueAtTime(1200+Math.random()*500,t);f.frequency.exponentialRampToValueAtTime(620,t+length);
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.122,t+.055);a.gain.exponentialRampToValueAtTime(.0001,t+length);
  src.playbackRate.value=.70+Math.random()*.6;
  src.connect(f).connect(a).connect(p).connect(master);
  src.onended=()=>{src.disconnect();f.disconnect();a.disconnect();p.disconnect()};
  src.start(t,Math.random()*1.6);src.stop(t+length+.01);
 }
 function pause(on){
  muted=on;if(!ctx)return;
  master.gain.cancelScheduledValues(ctx.currentTime);
  smooth(master.gain,enabled&&!muted?.56:0,ctx.currentTime,on?.024:.23);
 }
 async function enable(){
  if(!ctx)init();
  await ctx.resume();enabled=true;latest=-1;lastMove=ctx.currentTime;previous=null;pause(false);
 }
 async function disable(){
  enabled=false;pause(true);
  await new Promise(resolve=>setTimeout(resolve,150));
  if(!enabled)await ctx.suspend();
 }
 function update({listener,paintings,sky,alignment}){
  if(!enabled||muted)return;
  const t=ctx.currentTime;if(t-latest<.025)return;latest=t;
  const l=ctx.listener,e=listener.matrixWorld.elements;
  // Ignore the automatic breathing of the resting camera.
  if(previous){
   const dt=Math.max(.01,t-previous.time);
   const travel=Math.hypot(...[12,13,14].map(i=>e[i]-previous.m[i]))/dt;
   const turn=Math.hypot(...[8,9,10].map(i=>e[i]-previous.m[i]))/dt;
   if(travel>.049||turn>.009)lastMove=t;
  }
  previous={time:t,m:e.slice()};
  const motion=Math.exp(-Math.max(0,t-lastMove-1.15)*1.63);
  if(!xyz(l,'position' ,e[12],e[13],e[14],t))l.setPosition(e[12],e[13],e[14]);
  if(!xyz(l,'forward',-e[8],-e[9],-e[10],t))l.setOrientation(-e[8],-e[9],-e[10],e[4],e[5],e[6]);
  else xyz(l,'up',e[4],e[5],e[6],t);
  for(const [i,k] of paintings.entries()){
   const {level,point,filter}=voices[i],{x,y,z}=k.position;
   if(!xyz(point,'position',x,y,z,t))point.setPosition(x,y,z);
   const d=listener.position.distanceTo(k.position);
   const lapse=(t/(15.7+i*.87)+i*.381966+.015)%1;
   const paint=.30+.20*Math.cos(lapse*12.566)+.09*Math.sin(lapse*31.416);
   const lunar=k.lit;
   const sun=Math.max(0,Math.sin(sky.sun.alt*Math.PI/180));
   const air=Math.exp(-d*.059);
   smooth(filter.frequency,320+(800+i*188+1540*paint+810*sun)*air,t,.11);
   smooth(level.gain,motion*(.004+.245*paint*paint)*(.77+.44*k.lit+.2*lunar+alignment*.12)*air,t,.065);
  }
 }
 return {enable,disable,update,pause,paper,get running(){return !!ctx&&ctx.state==='running'}};
})();
