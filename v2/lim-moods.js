// Postmaster Lim's tiny state machine. The real pointer remains usable at all times.
function limMoods(host,wake){
 const extra=document.createElement('span'),bubble=document.createElement('span'),arrow=document.createElement('span')
 extra.className='limExtras';extra.setAttribute('aria-hidden','true')
 bubble.className='limThought';arrow.className='limStolenArrow'
 extra.append(bubble,arrow);host.append(extra)
 const demo=new URLSearchParams(location.search).get('lim')==='1'
 let borrowed=false,mode='',until=0,lastMotion=performance.now(),lastX=null,lastY=null,lastAt=0,dir=0,turns=0,turnTime=0,lastFlee=-Infinity,lastGrab=-Infinity,fleeX=0,fleeY=0,safe=false,side=1,idleTimer=0
 const now=()=>performance.now()
 function release(){if(borrowed){document.documentElement.classList.remove('lim-borrowed-cursor');borrowed=false}}
 function paint(s){
  host.dataset.limMood=s
  bubble.textContent=s==='sleep'?'z z z':s==='flee'?'OI!':s==='steal'?'Special delivery.':''
 }
 function reset(){
  clearTimeout(idleTimer);mode='';until=0;lastMotion=now();lastX=lastY=null;dir=turns=0;safe=false;release();paint('')
 }
 function idle(){
  clearTimeout(idleTimer);idleTimer=setTimeout(wake,4210)
 }
 function start(which,point,x,y){
  const t=now()
  mode=which
  if(which==='sleep'){until=Infinity;lastMotion=t-4500}
  else{
   until=t+(which==='steal'?1500:1050)
   const px=point.cx,py=point.cy
   let dx=x+34-px,dy=y+34-py
   if(Math.hypot(dx,dy)<20){dx=px<innerWidth/2?1:-1;dy=-.4}
   const d=Math.hypot(dx,dy)||1
   fleeX=clamp(px+dx/d*155-34,8,Math.max(8,innerWidth-76))
   fleeY=clamp(py+dy/d*155-34,36,Math.max(36,innerHeight-85))
   if(which==='steal'){lastGrab=t;turns=0}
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
  if(Math.abs(dx)>24){
   const sign=Math.sign(dx)
   if(dir&&sign!==dir&&elapsed<420)turns++
   dir=sign;turnTime=t
  }
  lastX=px;lastY=py;lastAt=t
  if(turns>=3&&t-lastGrab>12000&&mode!=='steal'){start('steal',point,x,y);return}
  if(mode===''&&dist/Math.max(16,elapsed)>1.35&&t-lastFlee>3600&&Math.hypot(x+34-px,y+34-py)<135){start('flee',point,x,y)}
 }
 function state(t,point,x,y){
  if(mode&&mode!=='sleep'&&t>=until){mode='';release();paint('');lastMotion=t;idle()}
  if(!mode&&t-lastMotion>4200){mode='sleep';paint(mode)}
  side=point.side
  extra.style.transform='scaleX('+side+')'
  if(mode==='steal'&&safe){document.documentElement.classList.add('lim-borrowed-cursor');borrowed=true}
  else release()
  return {mode,tx:mode==='flee'||mode==='steal'?fleeX:mode==='sleep'?x:point.x,ty:mode==='flee'||mode==='steal'?fleeY:mode==='sleep'?y:point.y,
    busy:mode==='flee'||mode==='steal'}
 }
 function face(sign){extra.style.transform='scaleX('+sign+')'}
 function keys(e,point,x,y,active){
  if(!demo||!active||!point||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]')||!['1','2','3'].includes(e.key))return
  e.preventDefault();e.stopPropagation()
  if(mode==='steal')release()
  start({'1':'sleep','2':'flee','3':'steal'}[e.key],point,x,y)
 }
 function cancel(){if(mode==='steal'||mode==='flee'){mode='';release();paint('');lastMotion=now();idle();wake()}}
 return {move,state,face,keys,reset,cancel}
}
