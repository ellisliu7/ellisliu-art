const icons={
Artworks:'M2 20H22 M12 18Q5 11 12 3Q19 11 12 18M12 18Q3 18 2 8L9 12M12 18Q21 18 22 8L15 12',
Worlds:'M1 19L8 7L14 16L17 12L23 19ZM6 11L9 12L10 10 M18 3a3 3 0 1 0 .1 0',
Games:'M5 7H19Q21 7 22 10L23 16Q24 21 20 19L16 15H8L4 19Q0 21 1 16L2 10Q3 7 5 7ZM6 10V16M3 13H9M17 11H17.5M20 14H20.5',
Films:'M2 5H22V19H2ZM10 9L15 12L10 15ZM5 5V19M19 5V19',

Ellis:'M1 12Q12 -2 23 12Q12 26 1 12ZM12 8a4 4 0 1 0 .1 0',
Contact:'M2 5H22V19H2ZM2 5L12 13L22 5'}
const link=(url,t)=>'<a target="_blank" rel="noopener" href="'+url+'">'+t+'</a>'
const btn=t=>'<button data-open="'+t+'">'+t+'</button>'
const liveMail=['ellisliu.art','www.ellisliu.art'].includes(location.hostname)
const postcard=`
<div class="letter">
 <div class="letterhead"><h2>Write to Ellis</h2><span class="postage" aria-hidden="true"></span></div>
 <form class="postcard" method="post">
  <label>Your name<input name="name" required autocomplete="name" maxlength="100"></label>
  <label>Your email<input type="email" name="email" autocomplete="email" maxlength="254" required></label>
  <label>Message<textarea name="message" rows="4" maxlength="4000" required></textarea></label>
  <button type="submit">${liveMail?'Send letter':'Preview delivery'}</button>
 </form>
 <div class="receipt" hidden><h3 tabindex="-1"></h3><p>He sorts letters by how much the sender misses you. Bills arrive last.</p><button type="button"></button></div>
 <p class="mailNote" role="status">${liveMail?'':'Preview only. No email will be sent.'}</p>
 <div class="addresses">${link('mailto:studio@ellisliu.art','studio@ellisliu.art')}${link('https://instagram.com/ellisliu.art/','Instagram')}${link('https://x.com/ellisliu9','X ↗')}</div>
</div>`
function mountLetter(win){
 const box=win.querySelector('.letter'),form=box.querySelector('form'),send=form.querySelector('button')
 const note=box.querySelector('.mailNote'),receipt=box.querySelector('.receipt'),again=receipt.querySelector('button')
 const title=receipt.querySelector('h3'),fields=[...form.querySelectorAll('input,textarea')]
 let busy=false
 function lock(v){busy=v;send.disabled=v;fields.forEach(f=>f.readOnly=v);form.setAttribute('aria-busy',v)}
 form.oninput=e=>{e.target.setCustomValidity('');box.dataset.pose='watch'}
 again.textContent=liveMail?'Write another letter':'Back to letter'
 again.onclick=()=>{
  box.dataset.pose='';receipt.hidden=true;form.hidden=false
  note.textContent=liveMail?'':'Preview only. No email will be sent.'
  fields[0].focus()
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(busy)return
  for(const f of fields){
   if(!f.value.trim()){f.setCustomValidity('Please fill in this field.');f.reportValidity();return}
  }
  const data=Object.fromEntries(fields.map(f=>[f.name,f.value.trim()]))
  lock(true);box.dataset.pose='stamp';note.textContent=''
  send.textContent=liveMail?'Sending…':'Stamping…'
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),15000)
  try{
   const beat=new Promise(done=>setTimeout(done,750))
   if(liveMail){
    const response=await fetch('https://formspree.io/f/xkoakgkk',{
     method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},
     body:JSON.stringify({...data,_subject:'Write to Ellis · ellisliu.art'}),signal:controller.signal
    })
    if(!response.ok)throw Error()
   }
   await beat
   if(liveMail)form.reset()
   form.hidden=true;receipt.hidden=false
   title.textContent=liveMail?'Letter entrusted to Postmaster Lim.':'Delivery preview'
   note.textContent=liveMail?'':'No email was sent.'
   box.dataset.pose='deliver';title.focus()
   if(win.isConnected)archiveFX.cue('pearl',.15)
  }catch{
   box.dataset.pose='watch'
   note.textContent='Couldn’t confirm delivery. Your message is still here. Try again or email Ellis directly.'
   note.scrollIntoView({block:'nearest'})
  }finally{
   clearTimeout(timer);lock(false);send.textContent=liveMail?'Send letter':'Preview delivery'
  }
 }
}

const artistRecord=`
<details class="artistRecord">
 <summary>A Brief History</summary>
 <dl>
  <dt>2026</dt><dd>Ancient Temenos<small>Ongoing immersive web artwork</small></dd>
  <dt>2025</dt><dd>Mirrors &amp; Portals<small>Solo exhibition, WASUKA Gallery, Singapore</small></dd>
  <dd>Colours of Our Youth<small>Charity exhibition supporting St. Andrew’s Autism Centre, Singapore</small></dd>
  <dd>Quarantine Residency<small>Lazaretto Island, Menorca</small></dd>
  <dt>2024</dt><dd>Group exhibition<small>WASUKA Gallery, Singapore</small></dd>
  <dt>2023</dt><dd>RE:PLAY<small>SCAPE Youth Park, Singapore</small></dd>
  <dd>Avaissance Artist-in-Residence</dd>
  <dd>People’s Choice Award<small>PleinAir Salon Art Competition</small></dd>
  <dt>Training</dt><dd>Barcelona Academy of Art<small>Classical realism, Bargue method</small></dd>
 </dl>
</details>`
const pages={
Index:'<a href="/invocations/">INVOCATIONS</a>'+Object.keys(icons).map(btn).join('')+'<button data-action="toggle">Switch between cover and desktop</button>',
Ellis:'<h2>Ellis Liu</h2><p class="artistLine"><em>Currently investigating existence.</em></p>'+artistRecord+'<button data-open="Contact">Write to Ellis</button>',
Contact:postcard,
'GODDESS.EXE':'<img src="../dragon.png" alt="A coiled chrome dragon" style="width:100%"><p>Enlightenment not found.</p>'+btn('Try again'),
'Try again':'<p>Still looking. Go outside for a moment.</p>'+btn('Worlds'),
Void:'<div class="void"></div><p>The void is staring back.</p><button data-action="blink">Continue staring</button>',
'Room 007':'<h2>Room 007</h2><p>He kept a record of every pearl you fed him.</p>'+btn('Ink memory')+link('https://ancienttemenos.art/','A door left unlocked'),
'Ink memory':''}
el('desk').innerHTML=Object.entries(icons).map(([t,path])=>'<button data-open="'+t+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg><span>'+t+'</span></button>').join('')
let z=10,stamp=0,trace=null
try{trace=JSON.parse(localStorage.getItem('archive.ink.v2'))}catch{}
function saveTrace(data){
 trace=data.slice()
 try{localStorage.setItem('archive.ink.v2',JSON.stringify(trace))}catch{}
}
function inkMemory(){
 if(!trace)return '<h2>Ink memory</h2><p>Seven pearls make one mark. Touch seven places in the sky and wait for him to swallow each pearl.</p><button data-action="start">Enter the landscape</button>'
 const coords=trace.map(([x,y],i)=>[48+x*302,48+y*304])
 const parts=[]
 for(let i=0;i<6;i++){
   const [x,y]=coords[i],[u,v]=coords[i+1],bend=Math.hypot(x-u,y-v)*.23
   const cx=(x+u)/2+(i%2?bend:-bend),cy=(y+v)/2+(i%3-1)*bend
   parts.push('<path fill="#dcb677" d="M'+x+' '+y+'Q'+cx+' '+cy+' '+u+' '+v+'Q'+(cx+2+i*2)+' '+(cy-8)+' '+x+' '+y+'"/>')
 }
 coords.forEach(([x,y],i)=>parts.push('<circle cx="'+x+'" cy="'+y+'" r="'+(2+i/2)+'" fill="#fae6aa"/>'))
 return '<svg id="glyphCanvas" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 415"><rect width="400" height="415" fill="#0d0c0b"/><circle cx="200" cy="193" r="153" fill="none" stroke="#5e4832"/>'+parts.join('')+'<text x="28" y="387" fill="#d3c6ae" font-size="12" font-family="monospace">ELLIS LIU   /   INK MEMORY</text><text x="345" y="388" font-size="25" fill="#ff3928">刘</text></svg><a id="saveInk" download="Ink-memory.svg">Save my glyph · SVG</a><button data-action="start">Draw another</button>'
}
const panes=()=>[...el('windows').children]
function place(win,x,y){
 const top=stage.offsetTop
 win.style.left=clamp(x,5,innerWidth-win.offsetWidth-5)+'px'
 win.style.top=clamp(y,top+4,top+h-win.offsetHeight-5)+'px'
}
function closeAll(){el('windows').replaceChildren();el('gallery').close();el('collection').close()}
function show(t){
 if(changing)return
 if(Object.hasOwn(sections,t)){openCollection(t);return}
 if(t==='Room 007')archiveFX.cue('veil',.18,.86)
 if(t==='Ink memory')pages[t]=inkMemory()
 let win=panes().find(p=>p.dataset.name===t)
 if(innerWidth<700||t==='Room 007'||t==='Ink memory'){closeAll();win=null}
 if(!win){
  win=document.createElement('article');win.className='win';win.dataset.name=t;win.setAttribute('aria-label',t)
  win.innerHTML='<div class="bar">'+t+'<button aria-label="Close">×</button></div><div class="inside">'+pages[t]+'</div>'
  el('windows').append(win)
  if(t==='Contact')mountLetter(win)
  if(t==='Ellis')win.querySelector('details').ontoggle=()=>place(win,win.offsetLeft,win.offsetTop)
  if(t==='Ink memory'&&trace){
   const svg=el('glyphCanvas')
   const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
   el('saveInk').href=url
   const hold=new Image();hold.src=url;hold.id='glyphCanvas';hold.alt='Gold ink memory drawn from seven pearl positions'
   svg.replaceWith(hold)
  }
  place(win,(innerWidth-win.offsetWidth)/2+(panes().length-1)*24,(innerHeight-win.offsetHeight)/2+(panes().length-1)*24)
  const bar=win.firstChild
  bar.firstElementChild.onclick=()=>win.remove()
  win.onpointerdown=()=>win.style.zIndex=++z
  bar.onpointerdown=e=>{
   if(e.target!==bar)return
   const x=e.clientX-win.offsetLeft,y=e.clientY-win.offsetTop
   bar.setPointerCapture(e.pointerId);bar.onpointermove=p=>place(win,p.clientX-x,p.clientY-y)
   bar.onlostpointercapture=()=>bar.onpointermove=null
  }
 }
 win.style.zIndex=++z;win.querySelector('button').focus({preventScroll:true})
}
function zen(quiet){
 el('room').classList.toggle('quiet',quiet);el('desk').inert=quiet
 el('hide').textContent=quiet?'Show icons':'Hide icons';el('hide').setAttribute('aria-pressed',quiet)
}
el('hide').onclick=()=>zen(!el('desk').inert)
el('seal').onclick=()=>{
 stamp++;if(stamp>1)el('seal').textContent=stamp
 if(stamp===7){
   stamp=0;el('seal').textContent='刘';show('Room 007')
   if(!trace)el('windows').querySelector('p').textContent='The dragon left a door open. And a very long receipt.'
 }
}

document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.open)show(b.dataset.open)
 switch(b.dataset.action){

  case 'toggle': inside?leave():enter();break
  case 'start':closeAll();zen(false);enter();break
  case 'blink':b.previousElementSibling.textContent='The void blinked. You win.';b.remove();break
 }
})
const wind=el('wind')
const mixes={
 night:{name:'Temple Circuit · After Hours',volume:.308,file:'/v2/after-hours.mp3',bpm:120,beat:.024},
 original:{name:'Temple Circuit',volume:.36,file:'/v2/temple-circuit.mp3',bpm:118,beat:.42}
}
const mixPicker=el('mixPicker')
const previewMix=new URLSearchParams(location.search).get('mix')
mixPicker.value=previewMix==='original'?'original':'night'
// Audition each mix at the cue used in its corresponding teaser, then loop the full track.
function cueTeaser(){
 if(new URLSearchParams(location.search).get('start')==='0')return
 wind.currentTime=mixPicker.value==='original'?29.263:15.786
}
let soundtrack=mixes[mixPicker.value]
wind.src=soundtrack.file
cueTeaser()
mixPicker.onchange=()=>{
 const active=sound
 muteSound()
 soundtrack=mixes[mixPicker.value]
 wind.src=soundtrack.file
 wind.load()
 cueTeaser()
 if(active)playSound()
 else syncSoundUI()
}
try{localStorage.removeItem('ellis-soundtrack')}catch{}
let sound=false, audioRequest=0, filmSound=false
function syncSoundUI(message){
 el('immersiveSound').textContent=message||(sound?'Sound on':'Sound off')
 el('immersiveSound').setAttribute('aria-pressed',String(sound))
 el('sound').title=(sound?'Mute ':'Play ')+soundtrack.name
 el('soundLabel').textContent=message||(sound?'Mute':'Play')
 el('sound').setAttribute('aria-pressed',String(sound))
 el('sound').setAttribute('aria-label',message||((sound?'Mute':'Play')+' '+soundtrack.name))
}
function muteSound(){
 archiveFX.stop();audioRequest++;wind.pause();sound=false;syncSoundUI()
}
async function playSound(){
 archiveFX.enable()
 const request=++audioRequest
 wind.volume=soundtrack.volume
 sound=true
 syncSoundUI()
 if(document.hidden||filmSound)return
 try{await wind.play()}
 catch{
   if(request===audioRequest&&!document.hidden&&!filmSound){
     sound=false;syncSoundUI('Sound unavailable')
   }
 }
}
syncSoundUI()
el('sound').onclick=()=>sound?muteSound():playSound()
function syncBackgroundSound(){
 if(!sound||document.hidden||filmSound){archiveFX.stop();wind.pause();return}
 if(wind.paused)wind.play().catch(()=>{})
}
function setFilmSound(active){filmSound=active;syncBackgroundSound()}
document.addEventListener('visibilitychange',syncBackgroundSound)
let current=0,zoom=false
const gallery=el('gallery'),pic=el('work')
let galleryGold=null
function releaseGalleryGold(){galleryGold?.destroy();galleryGold=null}
function view(step){
 resetFullView()
 releaseGalleryGold()
 current=(current+step+works.length)%works.length;setZoom(false)
 const {title,meta,img,shape}=works[current]
 el('loadStatus').textContent='Loading artwork…';pic.style.opacity=0
 el('name').textContent=title;el('info').textContent=meta;el('number').textContent=(current+1)+' / '+works.length
 pic.alt=title+' by Ellis Liu'
 pic.onload=()=>{pic.style.opacity=1;el('loadStatus').textContent='';el('zoom').disabled=!!fullPlayer}
 pic.onerror=()=>{el('loadStatus').textContent='This artwork couldn’t load. Please try again.';el('zoom').disabled=true}
 pic.className=shape||'';pic.src=img
 configureFullView(works[current])
 if(window.LivingGold?.eligible(works[current].process))galleryGold=LivingGold.attach({image:pic,parent:el('photo'),kind:works[current].process,controlsHost:el('caption')})
}
function openGallery(index){current=index;gallery.showModal();view(0)}
function origin(e){
 const frame=el('photo').getBoundingClientRect()
 const r={left:frame.x+pic.offsetLeft,top:frame.y+pic.offsetTop,width:pic.offsetWidth,height:pic.offsetHeight}
 pic.style.transformOrigin=clamp((e.clientX-r.left)/r.width*100,0,100)+'% '+clamp((e.clientY-r.top)/r.height*100,0,100)+'%'
}
function setZoom(active){
 zoom=active;pic.style.transform='scale('+(zoom?2.35:1)+')'
 galleryGold?.setSuspended(active)
 el('zoom').textContent=zoom?'Zoom −':'Zoom +';el('photo').style.cursor=zoom?'zoom-out':'pointer'
 el('photo').setAttribute('aria-label',zoom?'View full artwork':'Toggle viewing controls')
}
el('photo').onclick=()=>{if(zoom)setZoom(false);else toggleImmersion()}
el('photo').onpointermove=e=>{if(zoom)origin(e)}
gallery.onclose=()=>{
 if(gallery.open)return
 endImmersion()
 resetFullView()
 releaseGalleryGold()
 if(shelf.open && section==='Artworks' && current!==picked && !changingRoute)selectItem(current)
 else syncLink()
}
el('zoom').onclick=()=>{pic.style.transformOrigin='center';setZoom(!zoom)}
el('prev').onclick=()=>view(-1);el('next').onclick=()=>view(1);el('closeGallery').onclick=()=>gallery.close()
addEventListener('keydown',e=>{
 if(el('shareLink').open || el('workLetter').open)return
 if(gallery.open){
  if(e.target.tagName==='VIDEO')return
  if(e.key==='ArrowLeft')view(-1)
  if(e.key==='ArrowRight')view(1)
  return
 }
 if(el('collection').open)return
 if(e.key==='Escape'){
  const top=panes().sort((a,b)=>b.style.zIndex-a.style.zIndex)[0]
  if(top)top.remove()
  else if(inside)leave()
 }
})
addEventListener('resize',()=>panes().forEach(p=>place(p,p.offsetLeft,p.offsetTop)))

