// Optional effects share the archive's opt-in and film priority.
const archiveFX=(()=>{
 let ctx,master,active=null,last=-Infinity,ready={}
 function enable(){
  try{
   if(!ctx){
    ctx=new AudioContext()
    master=ctx.createGain()
    master.connect(ctx.destination)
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
 return {enable,stop,cue}
})()

// Lim delivers the Contact letter. Keep the native pointer and all hit targets.
;(()=>{
 const contact=document.querySelector('header [data-open="Contact"]')
 const lim=document.createElement('span')
 lim.id='postman';lim.setAttribute('aria-hidden','true');document.body.append(lim)
 let timer,frame,hold=false,x,y,a,b,step=0
 function hide(){clearTimeout(timer);cancelAnimationFrame(frame);lim.hidden=true;hold=false}
 function follow(){
  if(inside||changing||motion.matches||document.hidden||document.querySelector('dialog[open]'))return hide()
  const walking=Math.hypot(a-x,b-y)>1
  x+=(a-x)*.19;y+=(b-y)*.19
  lim.style.transform='translate('+x+'px,'+y+'px)'
  lim.style.backgroundPosition=walking?((Math.floor(performance.now()/120)%2+1)*50)+'% 0%':'0% 50%'
  if(walking)frame=requestAnimationFrame(follow)
 }
 function aim(e){
  a=Math.max(0,Math.min(innerWidth-70,e.clientX-58));b=Math.min(innerHeight-70,e.clientY+12)
  if(hold){cancelAnimationFrame(frame);follow()}
 }
 hide()
 contact.addEventListener('pointerenter',e=>{
  if(e.pointerType!=='mouse'||inside||changing||motion.matches)return
  aim(e);timer=setTimeout(()=>{x=a-48;y=b;hold=true;lim.hidden=false;follow()},180)
 })
 contact.addEventListener('pointermove',aim)
 for(const event of ['pointerleave','pointerdown','blur'])contact.addEventListener(event,hide)
 window.addEventListener('blur',hide)
 window.addEventListener('resize',hide)
 document.addEventListener('visibilitychange',hide)
})()
