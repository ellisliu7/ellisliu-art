// Optional effects share the archive's opt-in and film priority.
const archiveFX=(()=>{
 let ctx,master,active=null,last=-Infinity,ready={},tone,level
 const dry=new URLSearchParams(location.search).get('fx')==='off'
 // Only shape the existing Temple Circuit player. No change to the source track.
 function colour(low,hushed,seconds){
  if(!tone||ctx.state!=='running')return
  for(const [control,target] of [[tone.frequency,low],[level.gain,hushed]]){
   const t=ctx.currentTime
   const current=control.value
   control.cancelScheduledValues(t)
   control.setValueAtTime(Math.max(.001,current),t)
   control.exponentialRampToValueAtTime(target,t+seconds)
  }
 }
 function enable(){
  try{
   if(!ctx){
    ctx=new AudioContext()
    master=ctx.createGain()
    master.connect(ctx.destination)
    if(!dry && ctx.createMediaElementSource){
      // Configure the complete chain before routing the audio element.
      const filter=ctx.createBiquadFilter(),trim=ctx.createGain()
      filter.type='lowpass';filter.frequency.value=20000;filter.Q.value=-3
      filter.connect(trim);trim.connect(ctx.destination)
      try{
        const source=ctx.createMediaElementSource(wind)
        source.connect(filter)
        tone=filter;level=trim
      }catch{}
    }
    for(const name of ['pearl','veil']){
     fetch('/v2/media/'+name+'.mp3').then(r=>r.arrayBuffer()).then(bytes=>ctx.decodeAudioData(bytes)).then(buf=>ready[name]=buf).catch(()=>{})
    }
   }
   ctx.resume().catch(()=>{})
  }catch{}
 }
 function stop(){if(active){try{active.stop()}catch{} active=null}}
 function cue(name,volume,rate=1){
  if(!sound||document.hidden||filmSound||wind.paused||!ready[name]||!ctx||ctx.state!=='running'||performance.now()-last<470)return
  last=performance.now()
  if(active){let old=active;old.gainNode.gain.setTargetAtTime(0,ctx.currentTime,.03);old.stop(ctx.currentTime+.15)}
  const src=ctx.createBufferSource(),level=ctx.createGain()
  src.buffer=ready[name];src.playbackRate.value=rate;level.gain.value=volume
  src.connect(level);level.connect(master);src.gainNode=level;active=src
  src.onended=()=>{if(active===src)active=null}
  src.start()
 }
 return {enable,stop,cue,colour}
})()

// Homepage follower. Portraits and the dragon world retain their own space.
;(()=>{
 const lim=document.createElement('span')
 lim.id='postman';lim.hidden=true;lim.setAttribute('aria-hidden','true')
 document.body.append(lim)
 let pointer=null,x=0,y=0,frame=0,previous=0,facing=1
 const tricks=limMoods(lim,wake)
 const demo=new URLSearchParams(location.search).get('lim')==='1'
 const templeActive=()=>sound&&!wind.paused&&!wind.ended
 // Park beside the Liu seal while waiting for a pointer.
 const coarse=matchMedia('(pointer:coarse)')
 let perch
 function locate(){
  const mode=document.body.dataset.scene
  const mark=el('seal').getBoundingClientRect()
  let cx=mark.left+mark.width/2,cy=mark.top+mark.height/2+Math.min(20,mark.height*.14)
  if(mode==='front'){
    cx=innerWidth<=innerHeight?clamp(mark.right+(innerWidth-mark.right)*.54,mark.right+43,innerWidth-60):innerWidth*.67
    cy=innerWidth<=innerHeight?mark.top-3:innerHeight*.57
  }else if(mode==='night'){
    cx=innerWidth<=innerHeight?innerWidth*.88:innerWidth*.87
    cy=innerWidth<=innerHeight?innerHeight*.557:innerHeight*.51
  }
  perch={x:cx-34,y:cy-34,cx,cy,side:1,mail:true}
 }
 locate()
 document.fonts.ready.then(()=>{locate();wake()})
 window.addEventListener('resize',locate)

 // A touch device, keyboard start, or cursor leaving the page gets a safe
 // little dance spot near the bottom-right, away from the control bar.
 const danceSpot=()=>{
  const dx=clamp(innerWidth-104,8,Math.max(8,innerWidth-76))
  const dy=clamp(innerHeight-148,38,Math.max(38,innerHeight-85))
  return {x:dx,y:dy,cx:dx+33,cy:dy+33,side:-1,mail:false}
 }
 const point=()=>{
  if(!pointer && !document.body.hasAttribute('data-letter-found'))return perch
  if(!pointer && templeActive())return perch
  if(!templeActive())return pointer
  return pointer?{...pointer,y:clamp(pointer.y,68,Math.max(68,innerHeight-88))}:danceSpot()
 }
 function hide(){
  cancelAnimationFrame(frame);frame=0;lim.hidden=true;tricks.reset()
 }
 function allowed(){
  return !document.body.hasAttribute('data-delivering')&&!!point()&&(!inside||document.body.dataset.scene==='night')&&!changing&&(!motion.matches||!document.body.hasAttribute('data-letter-found')||(demo&&templeActive()))&&!document.hidden&&
   !document.querySelector('dialog[open],#windows .win')
 }
 function walk(time){
  frame=0
  if(!allowed())return hide()
  const dt=Math.min(50,Math.max(1,time-previous));previous=time
  const target=point();if(!target)return hide()
  const s=tricks.state(time,target,x,y)
  const dx=s.tx-x,dy=s.ty-y,d=Math.hypot(dx,dy),moving=d>1.5
  if(moving){
   const fraction=Math.min(1-Math.exp(-dt/(s.busy?60:95)),dt*(s.busy?2.4:1.55)/d)
   x+=dx*fraction;y+=dy*fraction
   if(Math.abs(dx)>3)facing=dx>0?-1:1
  }else{x=s.tx;y=s.ty;if(!s.busy||s.mode==='dance')facing=target.side}
  const step=Math.floor(time/(s.busy?80:125))%4
  const pose=s.pose??(s.mode==='sleep'?4:s.mode==='steal'?3:moving?[1,0,2,0][step]:s.mode==='flee'?7:target.mail?3:0)
  lim.style.backgroundPosition=(pose%3*50)+'% '+(Math.floor(pose/3)*50)+'%'
  lim.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y-(moving&&step%2===0?2:0)-s.lift)+'px,0) rotate('+s.tilt+'deg) scale('+facing+','+s.stretch+')'
  tricks.face(facing)
  document.dispatchEvent(new CustomEvent('limposition',{detail:{x:x+34,y:y+34,parked:!pointer,mood:s.mode}}))
  if(moving||s.busy)frame=requestAnimationFrame(walk)
 }
 function wake(){
  if(!allowed())return hide()
  if(motion.matches && !(demo&&templeActive())){
   cancelAnimationFrame(frame);frame=0
   lim.hidden=false
   lim.style.backgroundPosition='0% 50%'
   lim.style.transform='translate('+perch.x+'px,'+perch.y+'px)'
   document.dispatchEvent(new CustomEvent('limposition',{detail:{x:perch.cx,y:perch.cy,parked:true,mood:'still'}}))
   return
  }
  if(frame)return
  const target=point();if(!target)return hide()
  if(lim.hidden){x=target.x;y=target.y;lim.hidden=false}
  previous=performance.now();frame=requestAnimationFrame(walk)
 }
 document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'&&e.pointerType!=='pen'){pointer=null;wake();return}
  if(motion.matches)return
  if(e.target.closest('#limPrompt'))return
  const side=e.clientX<80?1:-1
  pointer={x:clamp(e.clientX+side*46-34,0,innerWidth-68),
   y:clamp(e.clientY+(e.clientY>innerHeight-83?-76:10),0,innerHeight-68),
   cx:e.clientX,cy:e.clientY,side,mail:!!e.target.closest('[data-open="Contact"]')}
  if(!allowed())return hide()
  wake();tricks.move(e,pointer,x,y,true)
 },{passive:true})
 document.addEventListener('keydown',e=>tricks.keys(e,point(),x,y,allowed()),true)
 document.addEventListener('pointerdown',e=>tricks.pointerDown(e,pointer,x,y,allowed()),true)
 document.addEventListener('click',tricks.consumeClick,true)
 // Wake independently of mouse movement. The state machine handles the
 // continuously beat-synced dance, even if playing began while Lim was hidden.
 wind.addEventListener('playing',wake)
 wind.addEventListener('pause',wake)
 wind.addEventListener('ended',wake)
 wind.addEventListener('timeupdate',()=>{if(templeActive()&&!frame)wake()})
 function forget(){pointer=null;wake()}
 document.documentElement.addEventListener('pointerleave',forget)
 window.addEventListener('blur',forget)
 window.addEventListener('resize',forget)
 window.addEventListener('focus',wake)
 document.addEventListener('visibilitychange',forget)
 motion.addEventListener('change',wake)
 const observer=new MutationObserver(wake)
 observer.observe(el('windows'),{childList:true})
 for(const panel of document.querySelectorAll('dialog'))observer.observe(panel,{attributes:true,attributeFilter:['open','hidden']})
 stage.addEventListener('archivechange',wake)
 document.addEventListener('limdeliverychange',wake)
 document.addEventListener('scenechange',()=>{hide();locate();forget()})
 wake()
})()
