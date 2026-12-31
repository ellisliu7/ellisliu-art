const media = file => '/v2/media/' + file
const works = [
  ['Venus', '2026 · Graphite, charcoal & gold on paper · 38.5 × 56.5 cm', 'venus-art.jpg', '', 'venus'],
  ['Ganymede', '2026 · Graphite and gold acrylic on paper · 42 × 60 cm', 'ganymede-art.jpg', '', 'ganymede'],
  ['ANAMNESIS', 'Ancient Temenos', 'anamnesis.jpg'],
  ['Zeitgeist', '2026 · Graphite on paper', 'personal-zeitgeist.jpg'],
  ['AIXBT', 'Private commission', 'aixbt.jpg'],
  ['Lemuria Awakening', '2025 · Oil & resin on canvas · Ø 80 cm', 'lemuria.jpg', 'round'],
  ['Portal of Infinite Reflections', '2025 · Oil & resin on canvas · Ø 80 cm', 'portal.jpg', 'round'],
  ['The Glitch Between Realms', '2025 · Oil & resin on canvas · Ø 80 cm', 'glitch.jpg', 'round'],
  ['Birth and Beginnings', '2024 · Oil on canvas · 46 × 46 cm', 'birth.png'],
  ['Evolution and Growth', '2024 · Oil on canvas · 46 × 46 cm', 'evolution.jpg'],
  ['Scarlet Slumber', 'Digital art', 'scarlet.jpg'],
  ['Ebisu', 'Modern Renaissance · AVAX', 'ebisu.jpg']
].map(([title,meta,file,shape,process]) => ({title,meta,img:media(file),shape,process,file}))

works.find(work=>work.file==='lemuria.jpg').twin='/v2/media/lemuria-twin.mp4'
works.find(work=>work.file==='aixbt.jpg').companion='/v2/media/companion.jpg'
const movie = (title,meta,id,extra={}) => ({title,meta,id,img:media(id+'.jpg'),...extra})
const sections = {
  Artworks:works,
  Worlds:[
    movie('Ubikistan','Meet the strange, tender inhabitants of Ubikistan. Walkthrough · 0:29','ubikistan',{url:'https://ubikistan.ellisliu.art/',action:'Enter Ubikistan'}),
    movie('UBIK Moon','World preview · 0:22','ubik-moon-preview',{url:'https://moon.ellisliu.art/',action:'Enter UBIK Moon'}),
    {title:'UBIK × AIXBT: Journeys to Ancient Temenos',meta:'Follow UBIK and AIXBT across the threshold of an ancient sanctuary.',img:media('temple-portal.jpg'),url:'https://journeys.ancienttemenos.art/',action:'Enter the journey',process:'temenos'},
    {title:'Kastleveo',meta:'Step into Pronoia. What if the universe is conspiring in your favour?',img:media('pronoia.jpg'),url:'https://kastleveo.ellisliu.art/',action:'Enter Kastleveo'}
  ],
  Games:[
    {title:'UBIK Arcade',meta:'Game collection',img:media('arcade.jpg'),url:'https://moon.ellisliu.art/arcade/',action:'Open arcade'},
    movie('Moon Run','Gameplay teaser · 0:19','moon-run-teaser',{url:'https://moon.ellisliu.art/moonrun/',action:'Play Moon Run'}),
    movie('UBIK Hotel','Pixel art · Prototype walkthrough · 0:24','hotel',{thumb:media('hotel-poster.png'),poster:media('hotel-poster.png')})
  ],
  Films:[
    movie('Kopi Kakis','Episode 01 · Got Strike or Not? · 0:27','kopi-kakis-01',{
      img:media('kopi-kakis.webp'),url:'https://kopi.ellisliu.art/?place=mama',action:'Watch the series'
    }),
    movie('UBIK After Hours 001','Short film · 0:30','ep001-paradox-you-came-back'),
    movie('ubik:native','Short film · 0:19','native',{
      post:'https://x.com/ellisliu9/status/2133829210267631638',
      clips:[media('ubik-native.mp4')]
    }),
    movie('A Tour of UBIK','Four clips · Ubikistan, UBIK Moon, Ancient Temenos & UBIK Arcade','tour',{
      post:'https://x.com/ellisliu9/status/2126209524025729427',
      clips:[
        media('ubik-tour-1.mp4'),
        media('ubik-tour-2.mp4'),
        media('ubik-tour-3.mp4'),
        media('ubik-tour-4.mp4')
      ]
    }),
    movie('Ancient Temenos × UBIK','Short film · 2:20','temenos',{cross:['Enter the world','Worlds',2]}),
    movie('Journeys','Teaser · 0:19','journeys'),
    movie('Venus','In the studio · 0:19','venus',{cross:['See drawing','Artworks',0]}),
    movie('Ganymede','In the studio · 0:54','ganymede',{cross:['See drawing','Artworks',1]})
  ],
  Experiments:[
    movie('UBIK Player One','Two animation styles · 0:12','player',{alternate:'flat'}),
    movie('Persephone','Motion study · 0:05','persephone'),
    {title:'Feed the dragon',meta:'Place seven pearls in the sky.',img:'/v2/temple.png',run:'feed',action:'Enter the sky'},
    {title:'Ink memory',meta:'A glyph drawn from the path of seven pearls.',symbol:'ink',run:'Ink memory',action:'Reveal glyph'},
    {title:'GODDESS.EXE',meta:'Enlightenment utility · Experimental build',img:'/dragon.png',run:'GODDESS.EXE',action:'Run'},
    {title:'Void',meta:'A staring contest.',symbol:'eye',run:'Void',action:'Begin'}
  ]
}

// Link each work to a still from its room and back to the artwork.
const temenos='https://ancienttemenos.art/'
const rooms=[
  ['The Foyer','Ancient Temenos · Choose Venus on the left or Ganymede on the right.',2],
  ['Temple of Venus','Ancient Temenos · Choose Venus on the left in the foyer.',0],
  ['Ganymede’s Cave','Ancient Temenos · Choose Ganymede on the right in the foyer.',1]
]
for(const [i,[title,meta,art]] of rooms.entries()){
  works[art].cross=[title+' →','Worlds',sections.Worlds.length]
  sections.Worlds.push({title,meta,img:media(['temenos-foyer.jpg', 'temple-of-venus.jpg', 'ganymedes-cave.jpg'][i]),url:temenos,action:'Enter Ancient Temenos',cross:['See '+works[art].title,'Artworks',art]})
}
works[4].cross=['Ubikistan →','Worlds',0]
sections.Worlds[0].cross=['See AIXBT','Artworks',4]
sections.Films[1].cross=['Meet the cast →','Worlds',0]
sections.Films[5].cross=['Enter the journey →','Worlds',2]

const shelf=el('collection'), display=el('display'), actions=el('actions'), choices=el('choices')
let section, picked, playing, variant
const ordinal=n=>String(n).padStart(2,'0')
function control(parent,label,handler,href){
  const item=document.createElement(href?'a':'button')
  item.textContent=label
  if(href){item.href=href;item.target='_blank';item.rel='noopener noreferrer'}
  if(handler)item.onclick=handler
  parent.append(item)
  return item
}
function visual(item){
  if(item.symbol){
    const wrap=document.createElement('span')
    wrap.className='symbol'
    const marks=item.symbol==='ink'
      ? '<circle cx="50" cy="50" r="45" stroke-width=".4"/><path fill="currentColor" stroke="none" d="M19 51Q60 26 71 20Q39 42 19 51 M71 20Q43 86 34 79Q45 76 71 20 M34 79Q34 56 52 48Q29 47 34 79 M28 34Q59 42 79 64Q59 31 28 34 M62 48Q58 69 36 72Q52 71 62 48"/><circle cx="74" cy="74" r="2"/>'
      : '<path d="M4 50 Q50 3 96 50 Q50 97 4 50Z"/><circle cx="50" cy="50" r="23"/><circle fill="currentColor" r="7" cx="50" cy="50"/>'
    wrap.innerHTML='<svg aria-hidden="true" viewBox="0 0 100 100" stroke="currentColor" stroke-width="1.5" fill="none">'+marks+'</svg>'
    return wrap
  }
  const img=new Image()
  img.alt=''
  img.decoding='async'
  img.src=item.img
  img.className=item.shape||''
  return img
}
function releasePlayer(){
  if(!playing)return
  playing.pause()
  playing.removeAttribute('src')
  playing.load()
  playing=null
  setFilmSound(false)
}
function startMovie(item,part=0){
  releasePlayer()
  const video=document.createElement('video')
  const tour=item.clips?.length>1
  video.controls=true
  video.playsInline=true
  video.poster=variant===item.id?item.img:media(variant+'.jpg')
  playing=video
  function playPart(index){
    part=index
    if(tour)Array.from(actions.children).forEach((button,i)=>{
      button.setAttribute('aria-pressed',i===part)
    })
    video.setAttribute('aria-label',item.title+(tour?' · Clip '+(part+1):''))
    video.src=item.clips?.[part]||media(variant+'.mp4')
    video.play().catch(()=>{if(video.paused)filmState(false)})
  }
  video.onerror=()=>{
    if(playing!==video||!video.hasAttribute('src'))return
    const message=document.createElement('p')
    message.textContent='Couldn’t play this clip. '
    control(message,item.post?'Watch on X':'Open video file',null,item.post||video.src)
    display.replaceChildren(message)
    releasePlayer()
  }
  const filmState=active=>{if(playing===video)setFilmSound(active)}
  video.addEventListener('play',()=>filmState(true))
  video.addEventListener('pause',()=>filmState(false))
  video.addEventListener('ended',()=>{
    if(playing!==video)return
    if(tour&&part+1<item.clips.length)playPart(part+1)
    else filmState(false)
  })
  display.replaceChildren(video)
  playPart(part)
}
function swapStyle(item,button){
  variant=variant===item.id?item.alternate:item.id
  button.textContent=variant===item.id?'Switch to 2D':'Switch to 3D'
  if(!playing){
    display.querySelector('img').src=media(variant+'.jpg')
    return
  }
  const video=playing, time=video.ended?0:video.currentTime, resume=!video.paused
  video.pause()
  video.poster=media(variant+'.jpg')
  video.src=media(variant+'.mp4')
  video.currentTime=time
  if(resume)video.play().catch(()=>{})
}
let previewGold=null
function releasePreviewGold(){previewGold?.destroy();previewGold=null}
function preview(item){
  releasePreviewGold()
  display.replaceChildren()
  const selectable=section==='Artworks'||item.id||item.run||item.url
  const holder=document.createElement(selectable?'button':'div')
  holder.className='exhibit'
  const image=visual(item)
  if(image.tagName==='IMG' && item.img?.includes('/media/')){
    const file=item.img.split('/').pop()
    const low=new Image();low.alt='';low.className='placeholder'
    low.src=media('tiny/'+file+'.jpg')
    holder.append(low)
    const done=()=>{if(image.naturalWidth)low.remove()}
    image.addEventListener('load',()=>image.decode().then(done,done),{once:true})
    if(image.complete)done()
  }
  holder.append(image)
  display.append(holder)
  if(item.id){
    holder.setAttribute('aria-label','Play '+item.title+(section==='Films'?'':' preview'))
    const play=document.createElement('span')
    play.className='play'
    holder.append(play)
    if(section==='Games'){
      const label=document.createElement('span')
      label.className='teaserLabel'
      label.textContent=item.id==='hotel'?'Watch walkthrough':'Watch teaser'
      holder.append(label)
    }
    holder.onclick=()=>startMovie(item)
  }else if(section==='Artworks'){
    holder.setAttribute('aria-label','View '+item.title+' in full')
    holder.onclick=()=>openGallery(picked)
    holder.classList.add('enlarge')
    if(window.LivingGold?.eligible(item.process))previewGold=LivingGold.attach({image,parent:holder,kind:item.process})
  }else{
    holder.setAttribute('aria-label',item.action)
    holder.onclick=()=>actions.firstElementChild.click()
  }
}
function revealChoice(active){
  if(!shelf.open || !active)return
  if(getComputedStyle(choices).display!=='flex'){
    active.scrollIntoView({block:'nearest',inline:'nearest'})
    return
  }
  const offset=active.getBoundingClientRect().left-choices.getBoundingClientRect().left
  const left=choices.scrollLeft+offset+(active.offsetWidth-choices.clientWidth)/2
  choices.scrollTo({left,behavior:motion.matches?'instant':'smooth'})
}
window.addEventListener('resize',()=>revealChoice(choices.children[picked]))
function selectItem(index){
  resetSelection()
  const list=sections[section]
  picked=(index+list.length)%list.length
  const item=list[picked]
  releasePlayer()
  releasePreviewGold()
  variant=item.id
  el('selectedTitle').textContent=item.title
  el('selectedMeta').textContent=item.meta
  el('position').textContent=ordinal(picked+1)+' / '+ordinal(list.length)
  Array.from(choices.children).forEach((entry,i)=>entry.setAttribute('aria-pressed',i===picked))
  actions.replaceChildren()
  if(section==='Artworks')control(actions,'Immersive View',()=>openGallery(picked))
  if(section==='Artworks')configureSelection(item)
  if(item.clips?.length>1)item.clips.forEach((_,i)=>{
    const jump=control(actions,ordinal(i+1),()=>startMovie(item,i))
    jump.setAttribute('aria-label','Play clip '+(i+1))
    jump.setAttribute('aria-pressed','false')
  })
  if(item.url)control(actions,item.action,null,item.url)
  if(item.more)control(actions,item.more[0],null,item.more[1])
  if(item.process)control(actions,item.process==='temenos'?'See film':'Studio film',()=>openCollection('Films',sections.Films.findIndex(f=>f.id===item.process)))
  if(item.cross)control(actions,item.cross[0],()=>followWork(item.cross))
  if(item.alternate)control(actions,'Switch to 2D',e=>swapStyle(item,e.currentTarget))
  if(item.poster)control(actions,'View poster',e=>{
    const button=e.currentTarget
    if(button.dataset.poster){
      preview(item);button.textContent='View poster';delete button.dataset.poster
    }else{
      releasePlayer()
      const img=visual({img:item.poster})
      img.alt='UBIK Hotel poster'
      display.replaceChildren(img)
      button.dataset.poster='yes';button.textContent='Walkthrough'
    }
  })
  if(item.run)control(actions,item.action,()=>{
    shelf.close()
    if(item.run==='feed'){closeAll();zen(false);enter()}
    else show(item.run)
  })
  preview(item)
  revealChoice(choices.children[picked])
  resident.visit(item)
  syncLink()
}
function openCollection(name,index=0){
  const focusHere=!!actions.contains(document.activeElement)
  section=name
  shelf.dataset.section=name
  const useStrip=name!=='Experiments'
  shelf.classList.toggle('thumbnail-strip',useStrip)
  if(!shelf.open){
    archiveFX.cue('pearl',.13,.78)
    aim=portalR=0;aperture(0,0,0)
    shelf.showModal()
  }
  for(const tab of shelf.querySelectorAll('.tabs button'))tab.setAttribute('aria-pressed',tab.textContent===section)
  el('collectionTitle').textContent=section
  choices.replaceChildren()
  sections[name].forEach((item,i)=>{
    const row=control(choices,'',()=>selectItem(i))
    row.setAttribute('aria-label',item.title)
    const title=document.createElement('span')
    title.textContent=item.title
    const thumb=visual(item.thumb?{img:item.thumb}:item)
    thumb.classList.add('thumb')
    if(thumb.tagName==='IMG')thumb.loading=useStrip?'eager':'lazy'
    if(item.file==='scarlet.jpg')row.classList.add('digital-start')
    row.append(thumb,title)
  })
  const extra=name==='Films'?['YouTube','https://youtube.com/@ancienttemenos']:null
  el('browse').querySelector('a, .askWork')?.remove()
  if(name==='Artworks')control(el('browse'),'Enquire',openWorkLetter).className='askWork'
  if(extra)control(el('browse'),extra[0],null,extra[1])
  choices.scrollTo(0,0)
  selectItem(index)
  if(focusHere)display.querySelector('button')?.focus({preventScroll:true})
}
for(const name of Object.keys(sections).filter(name=>name!=='Experiments'))control(shelf.querySelector('.tabs'),name,()=>openCollection(name))
el('closeCollection').onclick=()=>shelf.close()
el('previousItem').onclick=()=>selectItem(picked-1)
el('nextItem').onclick=()=>selectItem(picked+1)
shelf.addEventListener('keydown',e=>{
  if(e.target.tagName==='VIDEO'||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault()
    const focusList=choices.contains(document.activeElement)
    selectItem(picked+(e.key==='ArrowRight'?1:-1))
    if(focusList)choices.children[picked].focus({preventScroll:true})
  }
})
shelf.onclose=()=>{
  resetSelection()
  if(shelf.open)return
  resident.leave()
  syncLink()
  releasePreviewGold()
  releasePlayer()
  display.replaceChildren()
  choices.replaceChildren()
  syncBackgroundSound()
}

// One small resident. The homepage follower sleeps while a dialog is open.
const resident=(()=>{
  const perch=document.createElement('button')
  perch.id='resident'
  perch.type='button'
  perch.innerHTML='<span class="limBird" aria-hidden="true"></span><span class="limMail" aria-hidden="true"></span>'
  const bird=perch.firstChild
  const portal=document.createElement('span')
  portal.className='limPortal'
  const walker=document.createElement('span')
  walker.className='limWalker'
  walker.setAttribute('aria-hidden','true')
  walker.append(portal,bird)
  perch.prepend(walker)
  const heading=shelf.querySelector('.shelf-title')
  const note=document.createElement('dialog')
  note.id='limLetter'
  note.setAttribute('aria-label','A letter from Postmaster Lim')
  note.innerHTML='<small>DEPT. OF STRANGE THINGS &nbsp; / &nbsp; № 0006</small><p></p><i>Postmaster Lim</i><button type="button">Fold letter ×</button>'
  shelf.append(note)
  note.querySelector('button').onclick=()=>note.close()
  note.onkeydown=e=>e.stopPropagation()
  const notes={
    Artworks:'The lady in the drawing asked me to look away. I did. When I looked back, she had moved.',
    Worlds:'I posted a letter to the moon. It came back full of sand.',
    Games:'I used your last life. I thought it was a stamp.',
    Films:'Please tell me how it ends. I was resting my eyes.'
  }
  const visited=new Set()
  let taps=0,lastTap=0,timers=[],letter=false,lastX=0,lastTime=0,direction=0,turns=0
  // Leave deliveries on the shelf. The bird itself never steals a click.
  let mouse=null,frame=0,x=0,y=0,previous=0,facing=1,nap=0,acting=false
  const tricks=limMoods(walker,follow)
  function dock(){
    cancelAnimationFrame(frame)
    frame=0
    tricks.reset()
    perch.classList.remove('following')
    walker.style.transform=''
    if(!acting)pose(0)
  }
  function trail(time){
    frame=0
    if(!mouse||!shelf.open||motion.matches||note.open||gallery.open||playing&&!playing.paused)return dock()
    const base=point()
    if(!perch.classList.contains('following')){
      perch.classList.add('following');x=base.x;y=base.y
    }
    const dt=clamp(time-previous,1,50);previous=time
    const s=tricks.state(time,base,x,y)
    const dx=s.tx-x,dy=s.ty-y,d=Math.hypot(dx,dy)
    const moving=d>1.5,step=Math.floor(time/(s.busy?80:125))%4
    if(moving){
      const fraction=Math.min(1-Math.exp(-dt/(s.busy?60:95)),dt*(s.busy?2.4:1.55)/d)
      x+=dx*fraction;y+=dy*fraction
      if(Math.abs(dx)>3)facing=dx>0?-1:1
    }else{x=s.tx;y=s.ty;if(!s.busy)facing=base.side}
    if(s.mode&&acting)stop()
    if(!acting)pose(s.pose??(s.mode==='sleep'?4:s.mode==='steal'?3:moving?[1,0,2,0][step]:s.mode==='flee'?7:0))
    const lift=moving&&step%2===0?2:0
    walker.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y-lift-s.lift)+'px,0) rotate('+s.tilt+'deg) scale('+facing+','+s.stretch+')'
    tricks.face(facing)
    if(moving||s.busy)frame=requestAnimationFrame(trail)
  }
  function point(){
    if(!mouse)return null
    const side=mouse.x<85?1:-1
    return {x:clamp(mouse.x+side*46-32,0,innerWidth-64),y:clamp(mouse.y+(mouse.y>innerHeight-80?-74:10),0,innerHeight-64),cx:mouse.x,cy:mouse.y,side}
  }
  function activeFollower(){return mouse&&shelf.open&&!motion.matches&&!note.open&&!gallery.open&&!(playing&&!playing.paused)}

  function follow(){
    if(mouse&&shelf.open&&!frame&&!motion.matches){
      previous=performance.now()
      frame=requestAnimationFrame(trail)
    }
  }
  function forget(){mouse=null;dock()}
  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'){if(mouse)forget();return}
    mouse={x:e.clientX,y:e.clientY}
    if(!shelf.open||note.open||gallery.open||motion.matches)return
    follow()
    tricks.move(e,point(),x,y,activeFollower())
  },{passive:true})
  document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){forget();return}tricks.pointerDown(e,point(),x,y,activeFollower())},true)
  document.addEventListener('click',tricks.consumeClick,true)
  wind.addEventListener('playing',()=>tricks.dance(point(),x,y,activeFollower()))
  document.addEventListener('keydown',e=>tricks.keys(e,point(),x,y,activeFollower()),true)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)forget()})
  document.documentElement.addEventListener('pointerleave',forget)
  window.addEventListener('blur',forget)
  gallery.addEventListener('close',follow)
  note.addEventListener('close',follow)
  shelf.addEventListener('keydown',e=>{
    if(e.key.toLowerCase()==='l'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!note.open){
      e.preventDefault()
      perch.click()
    }
  })
  function snooze(){
    clearTimeout(nap)
    nap=setTimeout(follow,4300)
  }
  function position(){
    if(!shelf.open)return
    follow()
    if(heading.offsetHeight>=42){if(perch.parentNode!==heading)heading.insertBefore(perch,el('position'))}
    else if(perch.parentNode!==el('browse'))el('nextItem').after(perch)
  }
  window.addEventListener('resize',position)
  function stop(){
    clearTimeout(nap)
    acting=false
    timers.forEach(clearTimeout)
    timers=[]
    perch.getAnimations({subtree:true}).forEach(a=>a.cancel())
  }
  function later(ms,fn){timers.push(setTimeout(fn,ms))}
  function pose(n){
    bird.style.backgroundPosition=(n%3*50)+'% '+(Math.floor(n/3)*50)+'%'
  }
  function act(n,frames,ms){
    stop()
    pose(n)
    if(motion.matches){pose(0);return}
    acting=true
    bird.animate({transform:frames},{duration:ms,easing:'ease-in-out'})
    later(ms,()=>{acting=false;pose(0);snooze()})
  }
  function react(){
    if(!shelf.open)return
    const still='none'
    switch(section){
      case 'Artworks':
        act(0,[still,'rotate(-14deg)','rotate(-14deg)','rotate(6deg)',still],1750)
        if(!motion.matches)later(1100,()=>pose(8))
        break
      case 'Worlds':
        act(5,[still,'rotate(15deg)','translateY(5px) rotate(-100deg) scale(.04)','scale(.04)','translateY(-3px) scale(1.08)',still],1400)
        if(!motion.matches)portal.animate([
          {opacity:0,transform:'scale(.2)'},
          {opacity:1,transform:'scale(1.05)'},
          {opacity:.8,transform:'scale(.8)'},
          {opacity:0,transform:'scale(.1)'}
        ],{duration:1250,easing:'ease-in-out'})
        break
      case 'Games':
        act(5,[still,'translateY(-8px)','scaleY(.88)','translateY(-5px)',still],620)
        break
      case 'Films':
        act(0,[still,'translateY(2px) scaleY(.92)',still],950)
    }
  }
  function mail(on){
    letter=on
    perch.classList.toggle('hasMail',on)
    perch.title=on?'Open a letter from Postmaster Lim':'Poke Postmaster Lim'
    perch.setAttribute('aria-label',perch.title)
  }
  perch.onclick=()=>{
    if(letter){
      note.querySelector('p').textContent=notes[section]
      mail(false)
      visited.clear()
      note.showModal()
      return
    }
    if(activeFollower()&&tricks.poke(point(),x,y,true)){stop();follow();return}
    const now=performance.now()
    taps=now-lastTap<1600?taps+1:1
    lastTap=now
    act(taps===1?5:taps===2?7:8,['none','rotate(9deg)','rotate(-8deg)','none'],taps<3?620:2200)
  }
  // Keep the audience quiet during playback.
  display.addEventListener('play',()=>{dock();stop();pose(0)},true)
  display.addEventListener('pause',follow,true)
  display.addEventListener('ended',react,true)
  motion.addEventListener('change',()=>{stop();dock();follow()})
  return {
    visit(item){
      position()
      visited.add(item)
      mail(visited.size>=3)
      taps=turns=0
      react()
    },
    leave(){dock();stop();turns=0;pose(0)}
  }
})()
