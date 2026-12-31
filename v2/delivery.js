// Lim finishes his usual cursor trick, then returns with a letter.
;(()=>{
 const bird=el('postman'), seal=el('seal')
 const prompt=document.createElement('button')
 prompt.id='limPrompt';prompt.type='button';prompt.hidden=true
 prompt.setAttribute('aria-label','Get a letter from Lim')
 document.body.append(prompt)
 const touchOnly=matchMedia('(pointer:coarse)')
 const clue=()=>touchOnly.matches?'Psst. Tap me!':motion.matches?'Psst. Click me!':'Psst. Shake your cursor ↔'
 let locationHint,noticeTimer,quietTimer,reminded=false
 function updateHint(info){
   if(info) locationHint=info
   if(!locationHint||document.body.hasAttribute('data-letter-found'))return
   const {x,y,parked,mood}=locationHint
   const noShow=!ready()||state!=='idle'||['steal','flee','grumpy','poke'].includes(mood)
   prompt.hidden=noShow
   if(noShow)return
   const msg=clue()
   if(prompt.textContent!==msg)prompt.textContent=msg
   prompt.classList.toggle('perched',parked)
   const width=touchOnly.matches||motion.matches?67:110
   const above=y>145
   prompt.style.setProperty('--pin',Math.round(x-clamp(x,width,innerWidth-width))+'px')
   prompt.style.transform='translate3d('+Math.round(clamp(x,width,innerWidth-width))+'px,'+Math.round(y+(above?-63:64))+'px,0) translate(-50%,-50%)'
   prompt.classList.toggle('below',!above)
   if(!noticeTimer&&!motion.matches&&!touchOnly.matches&&!parked){
    noticeTimer=setTimeout(()=>{prompt.classList.add('resting')},9300)
   }
 }
 function found(){
   document.body.setAttribute('data-letter-found','')
   prompt.hidden=true
   clearTimeout(noticeTimer);clearTimeout(quietTimer)
 }
 document.addEventListener('limposition',e=>updateHint(e.detail))
 prompt.onclick=()=>deliver(null,'seal')
 document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||prompt.hidden||motion.matches||touchOnly.matches||!prompt.classList.contains('resting'))return
  clearTimeout(quietTimer)
  quietTimer=setTimeout(()=>{
    if(!ready()||prompt.hidden||reminded)return
    reminded=true
    prompt.classList.remove('resting')
    noticeTimer=setTimeout(()=>prompt.classList.add('resting'),4000)
  },4800)
 })
 const hintGuard=new MutationObserver(()=>{
  if(!ready())prompt.hidden=true
  else if(!document.body.hasAttribute('data-letter-found')){wake();updateHint()}
 })
 hintGuard.observe(document.body,{childList:true})
 for(const d of document.querySelectorAll('dialog'))hintGuard.observe(d,{attributes:true,attributeFilter:['open']})
 hintGuard.observe(el('windows'),{childList:true})
 stage.addEventListener('archivechange',()=>{prompt.hidden=true})
 setTimeout(()=>{wake();updateHint()},500)
 const mail=document.createElement('div')
 mail.id='limDelivery'
 mail.hidden=true
 mail.innerHTML=`
  <div class="limShade"></div>
  <div class="limParcel">
   <div id="limCourier" aria-hidden="true"><span class="limStolenArrow"></span></div>
   <div class="limWords" role="status">I was told to give you this.</div>
   <button class="limEnvelope" aria-label="Open the letter from Postmaster Lim">
    <span class="limPaper" aria-hidden="true"><span class="limInner"></span><span class="limFlap"></span>
    <span class="limWax"></span><span class="limFlash"></span></span>
   </button>
  </div>`
 document.body.append(mail)
 const letter=document.createElement('dialog')
 letter.id='secretDispatch'
 letter.setAttribute('aria-label','A letter from Postmaster Lim')
 letter.innerHTML=`
  <article>
   <button class="limClose" aria-label="Close letter">×</button>
   <div class="limField" aria-hidden="true"></div>
   <div class="limHaze" aria-hidden="true"></div>
   <div class="limInk">
    <button class="orbital" type="button" aria-label="Pause glyph rotation"><img loading="lazy" draggable="false" class="limHealing" src="/invocations/shared/assets/healing.png" alt="Healing, a gold glyph by Ellis Liu"></button>
    <div class="limNote">
     <h2><img loading="lazy" src="/invocations/leaf.webp" width="1632" height="319" alt="INVOCATIONS"><span>I &nbsp; Origin</span></h2>
     <p class="limMessage">I hid paintings in the sky.<br>Can you find them all?</p>
     <p class="limOpening">Public opening</p>
     <time datetime="2027-01-11T11:11:00+07:00">11 January 2027 <span>·</span> 11:11 am Bangkok</time>
     <a class="limBreak" href="/invocations/?remind"><svg aria-hidden="true" width="23" height="20" viewBox="0 0 26 22" fill="none" style="width:23px;height:20px;transform:rotate(-8deg);flex:none;overflow:visible"><g stroke="#efcb87" stroke-width="1.15" stroke-linejoin="round"><rect x="1.5" y="3.7" width="23" height="15.3" rx="1.1" fill="#33261b"/><path d="m2 18 9-7m13 7-9-7" stroke="#b39869"/><path d="m2 4.5 11 8 11-8" fill="#52402a"/></g><circle cx="13" cy="12.2" r="3.4" fill="#c03221" stroke="#ff7652" stroke-width=".6"/><path d="M13 10v4.4M11 12.2h4" stroke="#ffda98" stroke-width=".85"/></svg><span>Get an opening reminder</span></a>
     <a class="skyLink" href="/invocations/?sky"><svg width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.4" viewBox="0 0 24 24" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M5 9q-9 5 7 6t7-6"/></svg><span>Explore the sky in 360°</span></a>
    </div>
   </div>
  </article>`
 document.body.append(letter)
 const $=s=>mail.querySelector(s), parcel=$('.limParcel'), courier=$('#limCourier'), env=$('.limEnvelope')
 const field=letter.querySelector('.limField')
 for(let i=0;i<104;i++){
  const star=document.createElement('i')
  star.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;--shimmer:'+Math.random().toFixed(2)+';animation-delay:-'+(Math.random()*5)+'s'
  field.append(star)
 }
 let state='idle',timer=0,token=0,delay=0,fromSeal=false
 const reduced=()=>motion.matches
 const ready=()=>!inside&&!changing&&!document.hidden&&!document.querySelector('dialog[open],#windows .win,#threshold')
 const wait=ms=>new Promise(r=>setTimeout(r,ms))
 const wake=()=>document.dispatchEvent(new Event('limdeliverychange'))
 function clear(){
  ++token;clearTimeout(timer);clearTimeout(delay)
  for(const anim of mail.getAnimations({subtree:true}))anim.cancel()
  courier.classList.remove('leaving')
  parcel.querySelectorAll('.limSpark').forEach(p=>p.remove())
  state='idle';mail.hidden=true;mail.className='';env.disabled=true;courier.removeAttribute('style')
  delete document.body.dataset.delivering
  archiveFX.colour(20000,1,.32)
  document.documentElement.classList.remove('lim-borrowed-cursor')
  wake()
 }
 function rect(){
  const vw=innerWidth,vh=innerHeight, small=vw<640
  const half=parcel.offsetWidth/2
  return {x:clamp(parseFloat(mail.dataset.x)*vw,half+8,vw-half-8),
    y:clamp(parseFloat(mail.dataset.y)*vh,Math.min(vh*.5,158),Math.max(vh*.5,vh-(small?136:128)))}
 }
 function placeParcel(){
  const {x,y}=rect()
  parcel.style.left=x+'px';parcel.style.top=y+'px'
 }
 function courierPose(n){courier.style.backgroundPosition=(n%3*50)+'% '+(Math.floor(n/3)*50)+'%'}
 function sparkles(){
  if(reduced())return
  for(let i=0;i<22;i++){
   const a=2*Math.PI*i/22, d=60+Math.random()*57
   const p=document.createElement('i')
   p.className='limSpark'
   parcel.append(p)
   p.animate([{transform:'translate(0,0)',opacity:0},{opacity:1,offset:.15},
    {transform:'translate('+Math.cos(a)*d+'px,'+(Math.sin(a)*d*.68+8)+'px)',opacity:0}],
    {duration:650+Math.random()*500,delay:Math.random()*140,easing:'ease-out'}).onfinish=()=>p.remove()
  }
 }
 async function deliver(point,origin){
  if(!ready()||state!=='idle')return
  const k=++token
  found()
  fromSeal=origin==='seal'
  const vw=innerWidth,vh=innerHeight
  const stolen=origin==='mouse',start=bird.getBoundingClientRect()
  mail.dataset.x=stolen?clamp(point.x/vw+(point.x<vw*.65?.045:-.075),.22,.83):vw<650?.5:.54
  mail.dataset.y=stolen?point.y/vh+.065:vh>vw?.40:.49
  mail.hidden=false;env.disabled=true
  placeParcel()
  const {x,y}=rect(),edge=x<vw*.5?-x-112:vw-x+112
  const face=edge>0?1:-1,ax=start.left+start.width/2-x,ay=start.top+start.height/2-y
  state='flight'
  archiveFX.colour(490,.63,stolen?.49:.32)
  document.body.dataset.delivering='yes'
  wake()
  const ft=(dx,dy,dir,turn,scale=1)=>'translate('+dx+'px,'+dy+'px) rotate('+turn+'deg) scale('+(dir*scale)+','+scale+')'
  if(stolen&&!reduced()){
   document.documentElement.classList.add('lim-borrowed-cursor')
   courier.classList.add('leaving')
   courierPose(3)
   courier.animate([{transform:ft(ax,ay,-face,0,.84)},{transform:ft(ax+edge*.09,ay+12,-face,7*face,.8),offset:.22},
     {transform:ft(edge,ay-96,-face,-17*face,.84)}],{duration:510,easing:'cubic-bezier(.48,0,.88,.64)',fill:'forwards'})
   await wait(535)
   if(k!==token)return
   document.documentElement.classList.remove('lim-borrowed-cursor')
   await wait(260)
   if(k!==token)return
  }
  courier.classList.remove('leaving')
  courierPose(0)
  mail.classList.add('arriving')
  if(!reduced()){
   archiveFX.colour(1900,.82,.72)
   setTimeout(()=>{if(k===token)archiveFX.colour(20000,1,.24)},740)
   const landing=[{x:edge,y:-120,r:-18,t:0},{x:edge*.51,y:-70,r:6,t:.24},{x:-78,y:-65,r:11,t:.60},{x:-80,y:6,r:-6,t:.82},{x:-80,y:-5,r:2,t:.92},{x:-80,y:0,r:0,t:1}]
   courier.animate(landing.map(a=>({offset:a.t,transform:ft(a.x,a.y,-1,a.r)})),{duration:1060,fill:'forwards',easing:'ease-out'})
   env.animate(landing.slice(0,4).map((a,i)=>({offset:a.t,transform:ft(a.x+30,a.y+12,1,a.r-9,.41)})).concat([
    {offset:.92,transform:ft(32,-9,1,2,1.02)},{offset:1,transform:ft(30,0,1,-4)}]),{duration:1060,fill:'forwards',easing:'ease-out'})
   await wait(1000)
   if(k!==token)return
  }
  if(reduced())archiveFX.colour(20000,1,.14)
  sparkles()
  archiveFX.cue('pearl',.13,.84)
  state='delivered';mail.classList.add('delivered');env.disabled=false
  if(fromSeal)env.focus({preventScroll:true})
 }
 bird.addEventListener('limdelivery',e=>{
  if(state!=='idle'||!ready())return
  clearTimeout(timer)
  timer=setTimeout(()=>{if(bird.dataset.limMood==='steal'&&!bird.hidden)deliver(e.detail,'mouse')},1020)
 })
 // Let the original seven-stamp secret take priority during repeated taps.
 seal.addEventListener('click',()=>{
  clearTimeout(delay)
  if(state!=='idle')clear()
  if(stamp===0)return
  delay=setTimeout(()=>{
   if(!ready())return
   stamp=0;seal.textContent='刘'
   deliver(null,'seal')
  },550)
 })
 document.addEventListener('pointerdown',e=>{
  if(state!=='idle'||(e.pointerType!=='touch'&&!motion.matches)||bird.hidden||!ready()||e.target.closest('button:not(#plate),a'))return
  const r=bird.getBoundingClientRect()
  if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){
   e.preventDefault()
   const block=event=>{if(Math.hypot(event.clientX-e.clientX,event.clientY-e.clientY)<25&&!mail.contains(event.target)){event.preventDefault();event.stopImmediatePropagation()}}
   window.addEventListener('click',block,{capture:true,once:true})
   setTimeout(()=>window.removeEventListener('click',block,true),600)
   deliver(null,'touch')
  }
 },true)
 env.onclick=async()=>{
  if(state!=='delivered')return
  state='opening'
  const k=token
  mail.classList.add('opening')
  if(!reduced())await wait(410)
  if(k!==token)return
  const b=env.getBoundingClientRect()
  mail.hidden=true
  letter.showModal()
  if(!reduced())letter.animate([
    {opacity:.35,transform:'translate('+(b.x+b.width/2-innerWidth/2)+'px,'+(b.y+b.height/2-innerHeight/2)+'px) scale(.26) rotate(-4deg)'},
    {opacity:1,transform:'translate(0,0) scale(1)'}],{duration:550,easing:'cubic-bezier(.17,.78,.26,1)'})
  state='reading'
  archiveFX.colour(2550,.64,.68)
  archiveFX.cue('veil',.15)
 }
 letter.querySelector('.limClose').onclick=()=>letter.close()
 letter.onclick=e=>{if(e.target===letter)letter.close()}
 letter.addEventListener('close',()=>{clear();if(fromSeal)seal.focus({preventScroll:true})})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&state!=='idle'&&!letter.open)clear()
 })
 document.addEventListener('click',e=>{
  if(state!=='idle'&&!mail.contains(e.target)&&!letter.contains(e.target)&&e.target!==seal)clear()
 },true)
 const otherWindows=new MutationObserver(()=>{
  if(state!=='idle'&&!letter.open&&!ready())clear()
 })
 otherWindows.observe(el('windows'),{childList:true})
 for(const d of document.querySelectorAll('dialog:not(#secretDispatch)'))otherWindows.observe(d,{attributes:true,attributeFilter:['open']})
 stage.addEventListener('archivechange',clear)
 addEventListener('resize',()=>{if(!mail.hidden)placeParcel()})
 addEventListener('pagehide',()=>{if(letter.open)letter.close();clear()})
})()
