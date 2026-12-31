const el=id=>document.getElementById(id), stage=el('stage'), motion=matchMedia('(prefers-reduced-motion:reduce)')
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),rand=Math.random,PI=Math.PI,tau=2*PI
let w,h,eye,rad,scale,inside=false,changing=false,px=0,py=0,aim=0,portalR=0,portalX=0,portalY=0,focusX=0,focusY=0
let pending=[],pearl=null,drift=null,points=[],bursts=[],following=false,clock=0
const dust=el('dust').getContext('2d'), ink=el('flight').getContext('2d'),head=new Image()
head.src='/v2/head.png'
function size(){
 ink.canvas.dataset.static="0"
 w=stage.clientWidth;h=stage.clientHeight
 const small=innerWidth<=innerHeight
 // Coordinates are local to the right-hand illustration in the original print.
 const a=small?Math.max(w*1.16,h*.59*1.37):Math.max(w*.715,h*1.25)
 const b=a/1.37,x=small?Math.max(0,w*.50-a*.415):Math.max(w*.265,w*1.01-a),y=small?-b*.03:(h-b)*.34
 eye={x:x+a*.307,y:y+b*.238}
 Object.assign(el('drawing').style,{width:a+'px',height:b+'px',top:y+'px',left:x+'px'})
 for(const layer of [dust,ink]){
   const d=Math.min(devicePixelRatio,1.65)
   layer.canvas.width=w*d;layer.canvas.height=h*d;layer.setTransform(d,0,0,d,0,0)
 }
 scale=clamp(Math.min(w/1200,h/630),.57,1.43)
 px=focusX=portalX=eye.x;py=focusY=portalY=eye.y
 pending=[];pearl=drift=null
 startDragon()
}
const particles=Array.from({length:98},()=>[rand(),rand(),rand(),rand()*tau])
function motes(t){
 dust.clearRect(0,0,w,h)
 for(const [a,b,c,d] of particles){
   const x=(a*w+Math.sin(d+t*.42)*15+c*t*7+w)%w
   const y=((b*h-(t*c*15))%h+h)%h
   dust.globalAlpha=(.55+.42*Math.cos(d+t*1.32))*(inside?.89:.63)
   dust.fillStyle=c>.77?'#ff4c2a':'#fcd89a'
   dust.beginPath();dust.ellipse(x,y,c*1.55+.2,c*.85+.25,d+t,0,tau);dust.fill()
 }
 for(const f of bursts){
   dust.globalAlpha=clamp(f.life,0,1)
   dust.fillStyle=f.c;dust.fillRect(f.x,f.y,2.5,2.5)
   f.x+=f.dx;f.y+=f.dy;f.dy+=.055;f.life-=.022
 }
 dust.globalAlpha=1;bursts=bursts.filter(f=>f.life>0)
}
function sparks(x,y){
 if(motion.matches)return
 for(let i=0;i<48;i++)bursts.push({x,y,dx:(rand()-.5)*9,dy:(rand()-.63)*9,life:rand()+.3,c:i%3?'#ffcf75':'#fa3627'})
}
function aperture(x,y,r){
 el('lens').style.clipPath='circle('+r+'px at '+x+'px '+y+'px)'
 Object.assign(el('rim').style,{width:2*r+'px',height:2*r+'px',transform:'translate('+(x-r)+'px,'+(y-r)+'px)',opacity:r>1?1:0})
}
function enter(skip=false){
 if(changing||inside)return
 archiveFX.cue('veil',.16);changing=true;stage.dispatchEvent(new Event('archivechange'));following=false;aim=0;closeAll()
 const x0=portalR>8?portalX:eye.x,y0=portalR>8?portalY:eye.y,r0=portalR
 const start=performance.now()
 sparks(x0,y0)
 function step(now){
   const p=skip||motion.matches?1:clamp((now-start)/1150,0,1)
   const e=p*p*(3-2*p),r=r0+(Math.hypot(w,h)*.8-r0)*e*e
   aperture(x0+(w*.5-x0)*e,y0+(h*.34-y0)*e,r)
   if(p<1)return requestAnimationFrame(step)
   aperture(0,0,0);inside=true;changing=false;portalR=0
   stage.classList.add('in');el('room').inert=false;el('cover').inert=true
   el('home').querySelector('span').textContent='Exit ELLIS.OS'
   el('feed').focus({preventScroll:true});startDragon()
 }
 requestAnimationFrame(step)
}
function leave(){
 if(changing)return
 if(window.starFlight?.drawing){starFlight.finish();return}
 if(el('room').classList.contains('feeding'))zen(false)
 closeAll();inside=false;stage.classList.remove('in');stage.dispatchEvent(new Event('archivechange'));el('room').inert=true;el('cover').inert=false
 el('home').querySelector('span').textContent='Forbidden Archive'
 el('drawing').style.transform='';pending=[];pearl=drift=null;el('enter').focus({preventScroll:true})
}
el('plate').onpointermove=e=>{
 if(e.pointerType==='touch'||inside||changing||motion.matches)return
 const x=e.clientX,y=e.clientY-stage.offsetTop
 const near=Math.hypot(x-eye.x,y-eye.y)<Math.min(155,w*.1)
 focusX=near?eye.x:x;focusY=near?eye.y:y
 aim=near?Math.min(w*.165,210):clamp(w*.049,44,86)
 el('drawing').style.transform='translate('+((x/w-.5)*14)+'px,'+((y/h-.5)*10)+'px)'
}
el('plate').onpointerleave=()=>{aim=0;el('drawing').style.transform=''}
el('enter').onpointerenter=e=>{if(e.pointerType==='mouse'&&!motion.matches){focusX=eye.x;focusY=eye.y;aim=clamp(w*.11,60,165)}}
el('enter').onpointerleave=()=>aim=0
el('enter').onclick=el('plate').onclick=()=>enter()
el('home').onclick=()=>inside?leave():show('Ellis')
const worm=Array.from({length:106},()=>({x:0,y:0}))
function startDragon(){
 ink.canvas.dataset.static="0"
 for(let i=0;i<worm.length;i++){worm[i].x=w*.49-i*4.1*scale;worm[i].y=h*.58+Math.sin(i*.062)*h*.075}
}
function goal(e){return {x:clamp(e.clientX,15,w-15),y:clamp(e.clientY-stage.offsetTop,12,h-12)}}
el('feed').onpointermove=e=>{
 if(e.pointerType==='mouse'&&!motion.matches)drift={...goal(e),end:clock+2.1}
}
el('feed').onclick=e=>{
 if(window.starFlight?.drawing)return
 if(points.length+pending.length+(pearl?1:0)>=7)return
 if(!points.length&&!pending.length&&!pearl&&!el('desk').inert){el('room').classList.add('feeding');zen(true)}
 const item=e.detail?goal(e):{x:w*(.29+rand()*.49),y:h*(.4+rand()*.29)}
 if(pearl)pending.push(item);else pearl=item
 if(motion.matches){eat();ink.canvas.dataset.static='0'}
}
function eat(){
 const p=pearl;pearl=pending.shift()||null;sparks(p.x,p.y)
 if(points.length<6)archiveFX.cue('pearl',.22,.91+points.length*.035)
 points.push([p.x/w,p.y/h]);drift=null
 if(points.length===7){saveTrace(points);starFlight.begin()}
 updateCount()
}
function updateCount(){
 const a=['Tap to feed the dragon','Six more. He insists.','He’s still hungry.','Crunchy.','He’s writing…','Two more pearls.','One last pearl.']
 el('hint').textContent=points.length===7?'He’s tracing your stars…':a[points.length]
 el('count').innerHTML=Array.from({length:7},(_,i)=>'<i class="'+(i<points.length?'fed':'')+'"></i>').join('')
 el('count').setAttribute('aria-label',points.length+' of 7 pearls')
}
const tile=document.createElement('canvas');tile.width=72;tile.height=92
const ctx=tile.getContext('2d')
const gradient=ctx.createLinearGradient(0,12,0,82)
;['#211d18','#a09180','#faf2d9','#6b6864','#302f33','#514946','#978570','#443830','#0c0a08'].forEach((c,i)=>gradient.addColorStop(i/8,c))
ctx.fillStyle=gradient;ctx.strokeStyle='#171210';ctx.lineWidth=2
ctx.beginPath();ctx.ellipse(36,46,34,34,0,0,tau);ctx.fill();ctx.stroke()
for(let y=19;y<78;y+=12){
 ctx.beginPath();ctx.moveTo(39,y-6);ctx.quadraticCurveTo(13,y,39,y+6);ctx.stroke()
 ctx.strokeStyle='#efe5cd90';ctx.stroke();ctx.strokeStyle='#171210'
}
let facing=1,tilt=0
function paintDragon(t,delta){
 ink.clearRect(0,0,w,h)
 const lead=worm[0],s=scale
 const guide=starFlight.target(t)
 const chase=guide||pearl||(drift&&drift.end>t?drift:null)
 const dest=chase||{x:w*(.54+.29*Math.sin(.55*t)),y:h*(.56+.143*Math.sin(1.16*t+.8))}
 const dx=dest.x-lead.x,dy=dest.y-lead.y,dist=Math.hypot(dx,dy)
 if(Math.abs(dx)>18*s)facing=Math.sign(dx)
 tilt+=(clamp(Math.atan2(dy,Math.abs(dx)+9),-.72,.72)-tilt)*.09*delta
 const maxStep=pearl?Math.max(13*s,dist*.072):(chase?6.5:4.4)*s
 const portion=Math.min(.68,Math.min(pearl ? .17 : .073,maxStep/(dist||1))*delta)
 if(guide){lead.x=guide.x;lead.y=guide.y}else{lead.x+=dx*portion;lead.y+=dy*portion}
 starFlight.paint(ink,t)
 if(pearl&&dist<50*s)eat()
 for(let i=1;i<worm.length;i++){
   const p=worm[i],prev=worm[i-1]
   let a=Math.atan2(p.y-prev.y,p.x-prev.x)
   if(i>1){
     const front=worm[i-2],b=Math.atan2(prev.y-front.y,prev.x-front.x)
     a=b+clamp(Math.atan2(Math.sin(a-b),Math.cos(a-b)),-.145,.145)
   }
   const l=s*(4.1+Math.sin(t*2-i*.12)*.15)
   p.x=prev.x+Math.cos(a)*l
   p.y=prev.y+Math.sin(a)*l
 }
 for(const orb of (pearl?[pearl,...pending]:[])){
   const {x,y}=orb,rg=ink.createRadialGradient(x,y,2,x,y,32)
   rg.addColorStop(0,'#fff6c5');rg.addColorStop(.2,'#ffcf64');rg.addColorStop(1,'#ff7b0000')
   ink.fillStyle=rg;ink.fillRect(x-32,y-32,64,64)
   ink.beginPath();ink.arc(x,y,13+Math.sin(7*t)*3,0,tau);ink.strokeStyle='#ffe5ac';ink.stroke()
 }
 const pose=worm.map((p,i)=>{
   const a=worm[Math.max(i-1,0)],b=worm[Math.min(i+1,worm.length-1)]
   const angle=Math.atan2(a.y-b.y,a.x-b.x)
   const radius=(1-Math.pow(i/worm.length,1.9))*s*13+.3
   const ripple=Math.sin(i*.107-t*3.7)*Math.min(1,i/16)*11*s
   return {x:p.x-Math.sin(angle)*ripple,y:p.y+Math.cos(angle)*ripple,angle,radius}
 })
 for(let i=pose.length-1;i>=0;i--){
   const {x,y,angle,radius:r}=pose[i]
   ink.save();ink.translate(x,y);ink.rotate(angle)
   if(Math.cos(angle)<0)ink.scale(1,-1)
   if(i%2===0){
     ink.fillStyle=i%4?'#ceb188':'#534537';ink.strokeStyle='#251a10';ink.lineWidth=.7
     ink.beginPath();ink.moveTo(-r*.53,-r*.5);ink.quadraticCurveTo(-r*1.55,-r*1.1,-r*1.68,-r*1.64);ink.lineTo(r*.26,-r*.54);ink.fill();ink.stroke()
   }
   if(i===22||i===61){
    ink.save();ink.scale(s,s);ink.rotate(Math.sin(t*2)*.17)
    ink.lineCap='round'
    for(let j=0;j<2;j++){
     ink.lineWidth=j?4:7;ink.strokeStyle=j?'#a69b86':'#1e1715'
     ink.beginPath();ink.moveTo(0,0);ink.quadraticCurveTo(-5,11,-19,17);ink.lineTo(-5,29);ink.stroke()
    }
    ink.strokeStyle='#eee0c4';ink.lineWidth=1.7
    for(let k=-1;k<2;k++){ink.beginPath();ink.moveTo(-6,28);ink.quadraticCurveTo(0,28+k*6,3,35+k*6);ink.stroke()}
    ink.restore()
   }
   const ww=Math.max(5*s,r*1.08)
   ink.drawImage(tile,-ww/2,-r*1.32,ww,r*2.64)
   ink.restore()
 }
 ink.save();ink.translate(lead.x,lead.y);ink.scale(s*facing,s);ink.rotate(tilt)
 if(head.naturalWidth)ink.drawImage(miniHead,-57,-38,136,68)
 else{ink.beginPath();ink.ellipse(8,0,28,16,0,0,tau);ink.fillStyle='#28201b';ink.fill()}
 ink.restore()
}
let last=0
const miniHead=document.createElement('canvas')
head.onload=()=>{
 miniHead.width=432;miniHead.height=216
 const brush=miniHead.getContext('2d');brush.imageSmoothingQuality='high'
 brush.drawImage(head,0,0,432,216)
}
function tick(now){
 requestAnimationFrame(tick)
 const dt=now-last
 if(dt<15||document.hidden||el("collection").open)return
 if(motion.matches&&last&&inside&&ink.canvas.dataset.static==="1")return
 last=now
 if(!motion.matches)clock+=Math.min(.04,dt/1000)
 if(!motion.matches)motes(clock);else dust.clearRect(0,0,w,h)
 if(inside&&window.starFlight&&document.body.dataset.scene!=='night'){paintDragon(clock,Math.min(6,dt/16.67));if(head.naturalWidth&&motion.matches)ink.canvas.dataset.static="1";return}
 if(!changing&&(aim||portalR)){
   portalX+=(focusX-portalX)*.21;portalY+=(focusY-portalY)*.21
   portalR+=(aim-portalR)*.14
   if(portalR<.6)portalR=0
   aperture(portalX,portalY,portalR)
 }
}
size();updateCount();addEventListener('resize',size);requestAnimationFrame(tick)
