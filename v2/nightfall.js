// All scenes use the same audio element, so the song and Lim's dance never restart.
const gates=[
 [2,'Ancient Temenos','UBIK × AIXBT   /   JOURNEYS'],
 [4,'The Foyer','ANCIENT TEMENOS'],
 [5,'Temple of Venus','ANCIENT TEMENOS'],
 [6,'Ganymede’s Cave','ANCIENT TEMENOS'],
 [1,'UBIK Moon','UBIK'],
 [0,'Ubikistan','UBIK'],
 [3,'Kastleveo','PRONOIA']
]
let gate=0,passage=null,sceneTicket=0
const scene=()=>document.body.dataset.scene
const pageTitle=el('home').querySelector('span')
for(const [i,[index,title]] of gates.entries()){
 const button=document.createElement('button')
 button.setAttribute('aria-label',title)
 const image=new Image()
 image.src=sections.Worlds[index].img;image.alt=''
 button.append(image)
 button.onclick=()=>showGate(i)
 el('stills').append(button)
}
function showGate(i){
 gate=(i+gates.length)%gates.length
 const [index,title,by]=gates[gate]
 const entry=sections.Worlds[index]
 const panorama=el('panorama'),img=new Image()
 img.src=entry.img;img.alt='';img.className='scene'+index
 panorama.append(img)
 for(const child of [...panorama.children].slice(0,-2))child.remove()
 if(!motion.matches&&scene()==='night'){
  img.animate([{opacity:0,transform:'scale(1.04)'},{opacity:1,transform:'none'}],{duration:570,easing:'ease-out'})
  el('worldCopy').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:390,easing:'ease-out'})
 }
 el('worldTitle').textContent=title
 el('worldBy').textContent=by
 el('nightCounter').textContent='WORLDS   /   '+ordinal(gate+1)+' — '+ordinal(gates.length)
 el('lookInside').setAttribute('aria-label','Preview '+title)
 for(const [k,thumb] of [...el('stills').children].entries())thumb.setAttribute('aria-pressed',gate===k)
}
showGate(0)
el('backWorld').onclick=()=>showGate(gate-1)
el('nextWorld').onclick=()=>showGate(gate+1)
el('lookInside').onclick=()=>openCollection('Worlds',gates[gate][0])
let startTouch=null
el('night').addEventListener('touchstart',e=>{
 startTouch=e.touches.length===1?e.touches[0]:null
},{passive:true})
el('night').addEventListener('touchend',e=>{
 if(!startTouch||!e.changedTouches.length)return
 const x=e.changedTouches[0].clientX-startTouch.clientX,y=e.changedTouches[0].clientY-startTouch.clientY
 startTouch=null
 if(Math.abs(x)>46&&Math.abs(x)>1.4*Math.abs(y)){e.preventDefault();showGate(gate+(x<0?1:-1))}
},{passive:false})
function switchScene(to,event){
 if(window.starFlight?.drawing||changing||to===scene())return
 const ticket=++sceneTicket
 passage?.skipTransition()
 const root=document.documentElement
 const night=to==='night'
 const x=event?.clientX||innerWidth*.5,y=event?.clientY||innerHeight*.45
 root.style.setProperty('--iris',x+'px '+y+'px')
 root.dataset.path=to
 const update=()=>{
  if(ticket!==sceneTicket)return
  closeAll()
  aim=portalR=0;aperture(0,0,0)
  document.body.dataset.scene=to
  el('room').inert=night||!inside
  el('cover').inert=night||inside
  pageTitle.textContent=night?'Back to archive':inside?'Exit ELLIS.OS':'Forbidden Archive'
  el('returnArchive').textContent=inside?'← Ellis.OS':'← Home'
  document.dispatchEvent(new Event('scenechange'))
  if(event?.detail===0)el(night?'returnArchive':'home').focus({preventScroll:true})
 }
 const fallback=()=>{
   if(motion.matches||ticket!==sceneTicket)return
   const surface=el(night?'night':inside?'room':'cover')
   surface.animate([{opacity:.06},{opacity:1}],{duration:510,easing:'ease-out'})
 }
 if(motion.matches||!document.startViewTransition){update();fallback()}
 else{
  passage=document.startViewTransition(update)
  // An iPhone browser toolbar can resize the visual viewport during a reveal.
  passage.ready.catch(fallback)
  passage.finished.catch(()=>{}).finally(()=>{if(ticket===sceneTicket)passage=null})
 }
 if(!wind.paused&&sound){
  archiveFX.colour(night?480:1850,.76,.24)
  setTimeout(()=>{if(ticket===sceneTicket&&!document.body.hasAttribute('data-delivering'))archiveFX.colour(20000,1,.56)},300)
  archiveFX.cue(night?'veil':'pearl',.075,night?.83:1)
 }
}
el('returnArchive').onclick=e=>switchScene('front',e)
const goHome=el('home').onclick
el('home').onclick=e=>scene()==='night'?switchScene('front',e):goHome(e)
// Restore the original dragon desktop and artwork viewer. Only the Worlds entrance takes the new route.
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.open==='Worlds'&&!b.closest('dialog')){
  e.stopPropagation()
  closeAll()
  if(scene()==='night')openCollection('Worlds',gates[gate][0])
  else switchScene('night',e)
 }else if(scene()==='night'&&['toggle','start'].includes(b.dataset.action)){
  e.stopPropagation()
  closeAll()
  switchScene('front',e)
 }
},true)
document.addEventListener('keydown',e=>{
 if(scene()!=='night'||changing||e.target.matches('select,input,textarea')||document.querySelector('dialog[open],#windows .win,body[data-delivering]'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();showGate(gate+(e.key==='ArrowRight'?1:-1))
 }
 if(e.key==='Escape'){e.stopPropagation();switchScene('front',e)}
},true)
shelf.addEventListener('close',()=>{
 if(scene()==='night'&&section==='Worlds'){
  const i=gates.findIndex(([index])=>index===picked)
  if(i>=0&&gate!==i)showGate(i)
 }
})
// A coded message resolves once. The title has a stable accessible name throughout.
const codeAlphabet='01アヲカサシソネケトニハルマヤヌエホスチテツコ'
const rain=document.querySelector('#secretDispatch .rain')
for(let i=0;i<18;i++){
 const strand=document.createElement('span')
 strand.textContent=Array.from({length:13+i%9},()=>codeAlphabet[Math.floor(Math.random()*codeAlphabet.length)]).join('')
 strand.style.cssText='left:'+((i+.5)*100/18)+'%;animation-delay:-'+((i*2.35)%10)+'s;animation-duration:'+(8+i%6)+'s;top:'+(-28+(i*19)%66)+'%'
 rain.append(strand)
}
let decodeFrame
function decodeInvitation(letter){
 const title=letter.querySelector('h2'),word=title.dataset.title
 title.setAttribute('aria-label',word)
 cancelAnimationFrame(decodeFrame)
 if(motion.matches){title.textContent=word;return}
 let start=performance.now(),tick=-1
 function render(t){
  const n=Math.max(0,Math.floor((t-start)/62))
  if(tick!==n){
   tick=n
   title.textContent=Array.from(word,(c,i)=>n>=i+3?c:'1010#%+01$/|?><:'.charAt((i*5+n*3)%16)).join('')
  }
  if(n<word.length+3&&letter.open)decodeFrame=requestAnimationFrame(render)
  else title.textContent=word
 }
 decodeFrame=requestAnimationFrame(render)
}
