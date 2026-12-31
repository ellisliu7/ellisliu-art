// Postmaster Lim's tiny state machine. The real pointer remains usable at all times.
function limMoods(host,wake){
 const extra=document.createElement('span'),bubble=document.createElement('span'),arrow=document.createElement('span')
 extra.className='limExtras';extra.setAttribute('aria-hidden','true')
 bubble.className='limThought';arrow.className='limStolenArrow'
 extra.append(bubble,arrow);host.append(extra)
 const demo=new URLSearchParams(location.search).get('lim')==='1'
 let automaticDance=false,borrowed=false,mode='',until=0,lastMotion=performance.now(),lastX=null,lastY=null,lastAt=0,dir=0,turns=0,turnTime=0,lastFlee=-Infinity,lastGrab=-Infinity,fleeX=0,fleeY=0,safe=false,side=1,idleTimer=0,anchorX=0,anchorY=0,started=0,pokes=0,lastPoke=-Infinity,suppressed=null,lastDance=-Infinity
 const now=()=>performance.now()
 const templePlaying=()=>sound&&!wind.paused&&!wind.ended&&!document.hidden
 function release(){if(borrowed){document.documentElement.classList.remove('lim-borrowed-cursor');borrowed=false}}
 function paint(s){
  host.dataset.limMood=s
  bubble.textContent=s==='sleep'?'z z z':s==='flee'?'OI!':s==='steal'?'Special delivery.':s==='poke'?(pokes===1?'Excuse me?':'Personal space.') :s==='grumpy'?(pokes===3?'I AM ON BREAK.':'I am filing a complaint.'):s==='dance'?'♪ ♫':''
 }
 function reset(){
  clearTimeout(idleTimer);automaticDance=false;mode='';until=0;lastMotion=now();lastX=lastY=null;dir=turns=0;safe=false;pokes=0;lastPoke=-Infinity;suppressed=null;release();paint('')
 }
 function idle(){
  clearTimeout(idleTimer);idleTimer=setTimeout(wake,4210)
 }
 function start(which,point,x,y){
  const t=now()
  if(mode==='steal')release()
  mode=which;started=t;automaticDance=which==='dance'&&templePlaying()
  if(which==='poke'||which==='grumpy'||which==='dance'){
   until=t+(which==='dance'?(automaticDance?Infinity:3450):which==='grumpy'?2500:1320)
   anchorX=clamp(x,25,Math.max(25,innerWidth-94));anchorY=clamp(y,38,Math.max(38,innerHeight-76))
   lastMotion=t
  }
  else if(which==='sleep'){until=Infinity;lastMotion=t-4500}
  else{
   until=t+(which==='steal'?1500:1050)
   const px=point.cx,py=point.cy
   let dx=x+34-px,dy=y+34-py
   if(Math.hypot(dx,dy)<20){dx=px<innerWidth/2?1:-1;dy=-.4}
   const d=Math.hypot(dx,dy)||1
   fleeX=clamp(px+dx/d*155-34,8,Math.max(8,innerWidth-76))
   fleeY=clamp(py+dy/d*155-34,36,Math.max(36,innerHeight-85))
   if(which==='steal'){
    lastGrab=t;turns=0
    host.dispatchEvent(new CustomEvent('limdelivery',{detail:{x:px,y:py}}))
   }
   else lastFlee=t
  }
  paint(mode);wake()
 }
 function move(e,point,x,y,active){
  if(!active||e.pointerType!=='mouse')return
  const t=now(),px=e.clientX,py=e.clientY
  safe=!!e.target.closest('#plate')||!e.target.closest('button,a,input,textarea,select,label,[role="button"],video,[contenteditable]')
  if(!safe)release()
  if(mode==='sleep'){mode='';until=0;paint('')}
  lastMotion=t;idle()
  if(lastX===null){lastX=px;lastY=py;lastAt=t;return}
  const dx=px-lastX,dy=py-lastY,dist=Math.hypot(dx,dy)
  if(dist<18)return
  const elapsed=t-lastAt
  if(t-turnTime>800){turns=0;dir=0}
  if(Math.abs(dx)>=17){
   const sign=Math.sign(dx)
   if(dir&&sign!==dir&&elapsed<420)turns++
   dir=sign;turnTime=t
  }
  lastX=px;lastY=py;lastAt=t
  if(mode==='poke'||mode==='grumpy'||(mode==='dance'&&!automaticDance))return
  if(turns>=3&&t-lastGrab>12000&&mode!=='steal'){start('steal',point,x,y);return}
  if((mode===''||automaticDance)&&dist/Math.max(16,elapsed)>1.35&&t-lastFlee>3600&&Math.hypot(x+34-px,y+34-py)<135){start('flee',point,x,y)}
 }
 function state(t,point,x,y){
  const playing=templePlaying()
  if(automaticDance&&!playing){
   automaticDance=false;mode='';until=0;release();paint('');lastMotion=t;idle()
  }
  if(mode&&mode!=='sleep'&&t>=until){mode='';automaticDance=false;release();paint('');lastMotion=t;idle()}
  // Dancing is Lim's default mood for the entire time Temple Circuit plays.
  // Brief reactions (poke, grumpy, flee, steal) can interrupt it and then he resumes.
  if(playing&&(!mode||mode==='sleep'||mode==='dance')){
   if(!automaticDance){automaticDance=true;mode='dance';started=t;until=Infinity;paint('dance')}
  }else if(!mode&&t-lastMotion>4200){mode='sleep';paint(mode)}
  side=point.side
  extra.style.transform='scaleX('+side+')'
  if(mode==='steal'&&safe){document.documentElement.classList.add('lim-borrowed-cursor');borrowed=true}
  else release()
  const held=mode==='poke'||mode==='grumpy'||(mode==='dance'&&!automaticDance)
  const fleeing=mode==='flee'||mode==='steal'
  const elapsed=t-started
  let pose=null,lift=0,tilt=0,stretch=1
  if(mode==='poke'||mode==='grumpy'){
   pose=mode==='grumpy'?(Math.floor(elapsed/230)%2===0?7:8):(pokes===1?5:7)
   tilt=Math.sin(elapsed/70)*Math.max(0,1-elapsed/550)*(mode==='grumpy'?12:7)
   lift=Math.max(0,Math.sin(elapsed/90))*Math.max(0,1-elapsed/500)*5
  }else if(mode==='dance'){
   const temple=templePlaying(),beat=temple?60000/soundtrack.bpm:750
   // Audio clock locks the animation to the actual kick grid, even after seeking or buffering.
   const beatTime=temple?(wind.currentTime-soundtrack.beat)*1000:elapsed
   const phase=beatTime/beat*Math.PI*2
   pose=[1,5,2,0][((Math.floor(beatTime/(beat/2))%4)+4)%4];
   const gentle=motion.matches
   lift=2+Math.max(0,Math.sin(phase))*(gentle?3:19);tilt=Math.sin(phase/2)*(gentle?3:17);stretch=1+Math.sin(phase)*(gentle?.025:.12)
  }
  return {mode,tx:fleeing?fleeX:held?anchorX:mode==='sleep'?x:point.x,ty:fleeing?fleeY:held?anchorY:mode==='sleep'?y:point.y,busy:fleeing||held||mode==='dance',pose,lift,tilt,stretch}
 }
 function face(sign){extra.style.transform='scaleX('+sign+')'}
 function poke(point,x,y,active){
  if(!active||!point)return false
  const t=now();pokes=t-lastPoke<2200?pokes+1:1;lastPoke=t
  start(pokes>=3?'grumpy':'poke',point,x,y);return true
 }
 function dance(point,x,y,active,force=false){
  if(!active||!point||(!force&&(now()-lastDance<4000||mode==='steal'||mode==='flee'||mode==='grumpy')))return
  lastDance=now();start('dance',point,x,y)
 }
 function pointerDown(e,point,x,y,active){
  if(!active||!point)return
  if(mode==='steal'||mode==='flee'){cancel();return}
  if(e.pointerType!=='mouse'||e.button!==0)return
  const interactive=e.target.closest('button,a,input,textarea,select,label,[role="button"],video,[contenteditable]')
  if(interactive&&!e.target.closest('#plate'))return
  const r=host.getBoundingClientRect()
  if(e.clientX<r.left+r.width*.20||e.clientX>r.right-r.width*.20||e.clientY<r.top+r.height*.08||e.clientY>r.bottom-r.height*.08)return
  suppressed={x:e.clientX,y:e.clientY,time:now()}
  e.preventDefault();e.stopPropagation();poke(point,x,y,true)
 }
 function consumeClick(e){
  if(!suppressed)return
  const hit=now()-suppressed.time<800&&e.detail>0&&Math.hypot(e.clientX-suppressed.x,e.clientY-suppressed.y)<20
  suppressed=null
  if(hit){e.preventDefault();e.stopImmediatePropagation()}
 }
 function keys(e,point,x,y,active){
  if(!demo||!active||!point||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]')||!['1','2','3','4','5'].includes(e.key))return
  e.preventDefault();e.stopPropagation()
  if(mode==='steal')release()
  if(e.key==='4'){poke(point,x,y,true);return}
  if(e.key==='5'){dance(point,x,y,true,true);return}
  start({'1':'sleep','2':'flee','3':'steal'}[e.key],point,x,y)
 }
 function cancel(){if(mode==='steal'||mode==='flee'){mode='';release();paint('');lastMotion=now();idle();wake()}}
 return {move,state,face,keys,reset,cancel,poke,dance,pointerDown,consumeClick}
}
