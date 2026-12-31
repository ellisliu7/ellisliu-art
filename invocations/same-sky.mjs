// Same Sky. Load the duet only after the visitor requests sound in 360°.
export function sameSky(sound,report,wake){
  let context,colour,recording,current=null,pending=false,serial=0,desired=0;
  function sync(){
    sound.setAttribute('aria-pressed',String(!!current));
    sound.setAttribute('aria-busy',String(pending));
    sound.title=pending?'Cancel loading Same Sky':current?'Stop Same Sky':'Play Same Sky';
    sound.querySelector('span').textContent=pending?'Loading…':current?'Same Sky':'Sound off';
  }
  // Start the audio device inside the touch handler, before any fetch or decode.
  function unlock(){
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
    if(!context){
      context=new (window.AudioContext||window.webkitAudioContext)();
      colour=context.createBiquadFilter();
      colour.type='highshelf';colour.frequency.value=700;colour.connect(context.destination);
      context.onstatechange=()=>{
        if(current&&context.state==='interrupted')stop(true);
      };
    }
    const run=context.resume();
    const click=context.createBufferSource();
    click.buffer=context.createBuffer(1,1,context.sampleRate);
    click.connect(colour);click.onended=()=>click.disconnect();click.start();
    return run;
  }
  function load(){
    if(!recording){
      recording=fetch(new URL('./same-sky.mp3',import.meta.url)).then(res=>{
        if(!res.ok)throw Error('Audio missing');
        return res.arrayBuffer();
      }).then(bytes=>context.decodeAudioData(bytes)).then(buffer=>{
        // Some decoders keep MP3 priming samples. Blend across that seam.
        if(buffer.duration>62.003){
          const n=Math.round(.080*buffer.sampleRate);
          const count=buffer.length-3*n;
          const out=context.createBuffer(buffer.numberOfChannels,count,buffer.sampleRate);
          for(let i=0;i<out.numberOfChannels;i++){
            const x=buffer.getChannelData(i),y=out.getChannelData(i);
            y.set(x.subarray(2*n,2*n+count));
            for(let j=0;j<n;j++){
              const a=.5-.5*Math.cos(Math.PI*j/n);
              y[count-n+j]=(1-a)*y[count-n+j]+a*x[n+j];
            }
          }
          return out;
        }
        return buffer;
      }).catch(err=>{recording=null;throw err});
    }
    return recording;
  }
  // Only a dark first reflection moves. Keep the direct duet in the centre so
  // the melody carries through every turn and remains clear on a single speaker.
  function reflection(source,gain){
    if(!context.createStereoPanner)return null;
    const delay=context.createDelay(.2),shade=context.createBiquadFilter();
    const side=context.createStereoPanner(),wet=context.createGain();
    delay.delayTime.value=.081;
    shade.type='lowpass';shade.frequency.value=1900;shade.Q.value=.45;
    side.channelCount=1;side.channelCountMode='explicit';
    wet.gain.value=0;
    source.connect(delay).connect(shade).connect(side).connect(wet).connect(gain);
    let previous=0,level=0;
    return {
      aim(dot,x){
        const facing=dot===null?0:Math.min(1,Math.max(0,(dot-.48)/.5));
        const position=dot===null?0:Math.max(-.86,Math.min(.86,x*1.22));
        const send=dot===null?0:.165*facing;
        if(Math.abs(previous-position)>.018){
          side.pan.setTargetAtTime(position,context.currentTime,.33);
          previous=position;
        }
        if(Math.abs(level-send)>.002){
          wet.gain.setTargetAtTime(send,context.currentTime,.45);
          level=send;
        }
      },
      close(){for(const n of [delay,shade,side,wet])n.disconnect()}
    };
  }
  function release(voice,span){
    if(!voice)return;
    const now=context.currentTime,level=voice.gain.gain;
    if(level.cancelAndHoldAtTime)level.cancelAndHoldAtTime(now);
    else{
      const value=level.value;
      level.cancelScheduledValues(now);level.setValueAtTime(value,now);
    }
    level.linearRampToValueAtTime(0,now+span);
    voice.source.stop(now+span+.015);
  }
  function stop(immediate=false){
    serial++;pending=false;
    release(current,immediate?0:.23);current=null;sync();
  }
  async function toggle(){
    if(current||pending)return stop();
    const id=++serial;
    pending=true;sync();
    try{
      const [,buffer]=await Promise.all([unlock(),load()]);
      if(id!==serial||document.hidden)return;
      if(context.state!=='running')throw Error('Tap again');
      const source=context.createBufferSource(),gain=context.createGain();
      source.loop=true;source.buffer=buffer;source.connect(gain);gain.connect(colour);
      const now=context.currentTime;
      gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.94,now+.44);
      const room=reflection(source,gain);
      source.onended=()=>{source.disconnect();room?.close();gain.disconnect()};
      source.start(now);current={source,gain,room};wake();
    }catch{
      if(id===serial)report('Tap sound to retry or open in Safari.');
    }finally{
      if(id===serial){pending=false;sync()}
    }
  }
  // The rhythm stays free. Facing the nearest painting opens the top of the sound.
  function light(dot,x){
    if(!current)return;
    current.room?.aim(dot,x);
    const value=dot===null?0:-4.5+5.4*Math.min(1,Math.max(0,(dot-.88)/.116));
    if(Math.abs(desired-value)>.08){
      desired=value;
      colour.gain.setTargetAtTime(value,context.currentTime,.34);
    }
  }
  return {toggle,stop,light,get playing(){return !!current}};
}
