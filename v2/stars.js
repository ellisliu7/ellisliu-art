// The original dragon retraces the seven touches from the final pearl to the first.
window.starFlight=(()=>{
 const room=el('room'),feed=el('feed'),card=document.createElement('dialog')
 card.id='memory'
 card.setAttribute('aria-labelledby','memoryTitle')
 card.innerHTML=`<button id="memoryClose" aria-label="Close constellation" autofocus>×</button>
 <div class="keepsake"><div id="starPrint" role="img" aria-label="A gold constellation drawn from your seven pearls"></div></div>
 <div class="memoryText"><small>INK MEMORY &nbsp; / &nbsp; VII</small>
 <h2 id="memoryTitle">He drew where <br>you touched.</h2>
 <a id="followStars" href="/invocations/?sky&stars">Explore INVOCATIONS <span>↗</span></a>
 <div class="memoryActions"><a id="saveMark" download="Ink-Memory.png">Save my mark</a><a id="saveInk" aria-label="Save vector version" download="Ink-Memory.svg">SVG</a><button id="again">Feed him again</button></div>
 <p id="starStatus" role="status"></p></div>`
 document.body.append(card)
 const skip=document.createElement('button')
 skip.id='skipTrace';skip.hidden=true;skip.textContent='See my mark ↗';room.append(skip)
 let draw=null,lastFocus,urls=[],version=0,inkPath=null
 const valid=a=>Array.isArray(a)&&a.length===7&&a.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1))
 if(!valid(trace))trace=null
 const px=([x,y])=>({x:x*w,y:y*h})
 function begin(){
  draw={start:clock,origin:[worm[0].x/w,worm[0].y/h],progress:0}
  drift=null;room.classList.add('tracing');el('desk').inert=true;skip.hidden=false
  skip.focus({preventScroll:true})
  archiveFX.cue('veil',.16,.84)
  if(motion.matches)queueMicrotask(finish)
 }
 function target(t){
  if(!draw)return null
  const elapsed=t-draw.start
  if(elapsed>=4.35){finish();return null}
  // Ease into each turn, leaving the line exactly on the touched points.
  const q=clamp((elapsed-.28)/.51,0,6),i=Math.min(5,Math.floor(q)),p=q-i
  const f=p*p*(3-2*p)
  draw.progress=i+f
  const a=elapsed<.28?px(draw.origin):px(points[6-i]),b=elapsed<.28?px(points[6]):px(points[5-i])
  const k=elapsed<.28?elapsed/.28:f
  if(elapsed>3.34){
   const r=(elapsed-3.34)/1.01,first=px(points[0])
   return {x:first.x+(w*.5-first.x)*r*r,y:first.y+((first.y<h*.5?-.13:1.13)*h-first.y)*r*r}
  }
  return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k}
 }
 function paint(c,t){
  if(!points.length)return
  c.save()
  if(draw){
   const q=draw.progress
   c.beginPath()
   const first=px(points[6]);c.moveTo(first.x,first.y)
   for(let j=0;j<6&&j<q;j++){
    const a=px(points[6-j]),b=px(points[5-j]),k=Math.min(1,q-j)
    c.lineTo(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k)
   }
   c.lineWidth=3;c.strokeStyle='#5b2d0a99';c.stroke()
   c.shadowBlur=8;c.shadowColor='#ffad35';c.lineWidth=1.2;c.strokeStyle='#ffde94';c.stroke();c.shadowBlur=0
  }
  points.forEach((pair,i)=>{
   const {x,y}=px(pair),awake=draw&&draw.progress>=6-i
   const s=(awake?13:7)*(1+.12*Math.sin(t*3+i))
   c.save();c.translate(x,y)
   const halo=c.createRadialGradient(0,0,1,0,0,s*2.1)
   halo.addColorStop(0,'#fff1b3');halo.addColorStop(.19,'#ffa629b0');halo.addColorStop(1,'#da610000')
   c.fillStyle=halo;c.fillRect(-3*s,-3*s,6*s,6*s)
   c.fillStyle='#fff9df';c.beginPath()
   for(let j=0;j<4;j++){c.moveTo(-1.4,0);c.lineTo(0,-s);c.lineTo(1.4,0);c.rotate(PI/2)}
   c.fill();c.restore()
  })
  c.restore()
 }
 function chart(path){
  // Preserve the shape on the original stage, including very horizontal drawings.
  const ratio=Number(inkPath)||1
  const raw=path.map(([x,y])=>[x*ratio,y])
  const xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1])
  const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2
  const scale=294/Math.max(.34,...raw.map(([x,y])=>Math.hypot(x-cx,y-cy)))
  const dots=raw.map(([x,y])=>[Math.round(450+(x-cx)*scale),Math.round(450+(y-cy)*scale)])
  let seed=Math.floor(path.flat().reduce((n,v)=>n*1.23+v,0)*1e6)>>>0
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  let stars='',ticks='',golds=''
  for(let i=0;i<470;i++){
   const x=Math.floor(rnd()*900),y=Math.floor(rnd()*900)
   stars+='<circle cx="'+x+'" cy="'+y+'" r="'+(.42+rnd()**4*1.67).toFixed(2)+'" opacity="'+(.16+rnd()*.58).toFixed(2)+'"/>'
  }
  for(let i=0;i<120;i++){
   const l=i%10===0?17:i%5===0?10:4
   ticks+='<path transform="rotate('+i*3+' 450 450)" d="M450 106v'+l+'"/>'
  }
  dots.forEach(([x,y],i)=>{
   const size=[1.1,.7,.85,.66,.82,.73,1.26][i]
   golds+='<g transform="translate('+x+' '+y+') scale('+size+')"><circle r="60" fill="url(#fire)"/><path d="M0-31 Q2-3 23 0 Q2 2 0 31 Q-2 2-23 0 Q-2-3 0-31Z" fill="#ffe8ac"/><circle r="4.3" fill="#fffdf0"/></g>'
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1800" viewBox="0 0 900 900">
  <title>Ink Memory · Ellis Liu</title><defs>
  <radialGradient id="night" cx=".44" cy=".38" r=".64"><stop stop-color="#252530"/><stop offset=".65" stop-color="#10121a"/><stop offset="1" stop-color="#07080c"/></radialGradient>
  <radialGradient id="fire"><stop stop-color="#fff7c8"/><stop offset=".12" stop-color="#fbb241" stop-opacity=".68"/><stop offset=".45" stop-color="#f58725" stop-opacity=".18"/><stop offset="1" stop-color="#f48626" stop-opacity="0"/></radialGradient>
  <linearGradient id="thread" gradientUnits="userSpaceOnUse" x2="900" y2="900"><stop stop-color="#c99059"/><stop offset=".46" stop-color="#fff1c2"/><stop offset="1" stop-color="#d49445"/></linearGradient>
  </defs><rect width="900" height="900" fill="url(#night)"/>
  <g fill="#ffe8ba">${stars}</g>
  <g fill="none" stroke="#bc975f" stroke-width="1.4"><circle cx="450" cy="450" r="353" opacity=".5"/><circle cx="450" cy="450" r="327" opacity=".27"/><g opacity=".7">${ticks}</g></g>
  <g fill="#edce96" text-anchor="middle" font-family="monospace" font-size="20" letter-spacing="5"><text x="450" y="63">I N K   M E M O R Y</text><text x="450" y="859">ELLIS LIU   /   VII</text></g>
  <polyline points="${dots.join(' ')}" stroke="url(#thread)" stroke-linejoin="round" stroke-width="2.7" fill="none"/>${golds}
  <image x="796" y="796" width="64" height="64" href="data:image/png;base64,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"/></svg>`
 }
 function revoke(){version++;urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
 function makeURL(blob){const u=URL.createObjectURL(blob);urls.push(u);return u}
 function recall(){
  if(!valid(trace)||card.open)return
  revoke()
  const id=version
  const svg=chart(trace)
  el('starPrint').innerHTML=svg
  el('saveInk').href=makeURL(new Blob([svg],{type:'image/svg+xml'}))
  const png=el('saveMark');png.removeAttribute('href');png.textContent='Preparing…'
  const img=new Image()
  img.onload=()=>{
   if(id!==version)return
   const sheet=document.createElement('canvas');sheet.width=sheet.height=1800
   sheet.getContext('2d').drawImage(img,0,0)
   sheet.toBlob(b=>{
    if(id!==version)return
    if(!b){img.onerror();return}
    png.href=makeURL(b);png.textContent='Save my mark'
   },'image/png')
  }
  img.onerror=()=>{if(id===version){png.href=el('saveInk').href;png.download='Ink-Memory.svg';png.textContent='Save vector'}}
  png.download='Ink-Memory.png';img.src=el('saveInk').href
  lastFocus=inside?feed:el('seal')
  card.showModal()
 }
 function finish(){
  if(!draw)return
  draw=null;points=[];pending=[];pearl=null;drift=null
  skip.hidden=true;room.classList.remove('tracing');if(room.classList.contains('feeding'))zen(false);el('desk').inert=room.classList.contains('quiet')
  updateCount();ink.canvas.dataset.static='0'
  archiveFX.cue('pearl',.18,1.15);recall()
 }
 try{inkPath=Number(localStorage.getItem('archive.ink.aspect'))||1}catch{}
 skip.onclick=finish
 el('memoryClose').onclick=()=>card.close()
 card.onclose=()=>{revoke();lastFocus?.focus({preventScroll:true})}
 el('again').onclick=()=>{lastFocus=feed;card.close();zen(false);if(!inside)enter()}
 el('followStars').onclick=()=>{
  try{sessionStorage.setItem('ink.arrival',JSON.stringify({dots:trace,aspect:inkPath,at:Date.now()}))}catch{}
 }
 motion.addEventListener('change',()=>{if(motion.matches&&draw)finish()})
 stage.addEventListener('archivechange',()=>{if(draw)finish()})
 // A direct entrance for private testing, with the regular home route untouched.
 if(new URLSearchParams(location.search).has('dragon')){
  const go=()=>el('threshold')?setTimeout(go,120):enter(true)
  go()
 }
 return {begin(){inkPath=w/h;try{localStorage.setItem('archive.ink.aspect',inkPath)}catch{}begin()},target,paint,finish,recall,get drawing(){return !!draw}}
})()
