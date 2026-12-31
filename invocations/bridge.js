(()=>{
 const query=new URLSearchParams(location.search)
 window.showReminder=()=>{
  const form=document.getElementById('reminder')
  form.classList.add('arrival')
  form.scrollIntoView({block:'center',behavior:'instant'})
  document.getElementById('email').focus({preventScroll:true})
  setTimeout(()=>form.classList.remove('arrival'),5000)
 }
 if(query.has('remind'))window.addEventListener('load',()=>requestAnimationFrame(window.showReminder))
 window.welcomeStars=()=>{
  if(!query.has('stars'))return
  let data
  try{data=JSON.parse(sessionStorage.getItem('ink.arrival'));sessionStorage.removeItem('ink.arrival')}catch{}
  if(!data||Date.now()-data.at>120000||!Array.isArray(data.dots)||data.dots.length!==7)return
  const raw=data.dots.map(([x,y])=>[Number(x)*Number(data.aspect),Number(y)])
  if(!raw.flat().every(Number.isFinite))return
  const xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1])
  const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2
  const scale=294/Math.max(.34,...raw.map(([x,y])=>Math.hypot(x-cx,y-cy)))
  const dots=raw.map(([x,y])=>[Math.round(450+(x-cx)*scale),Math.round(450+(y-cy)*scale)])
  const carry=document.createElement('div');carry.id='carry';carry.setAttribute('aria-hidden','true')
  carry.innerHTML='<svg viewBox="0 0 900 900"><polyline points="'+dots.join(' ')+'" stroke="#ffd884" stroke-width="2.7" fill="none"/>'+dots.map(([x,y])=>'<path transform="translate('+x+' '+y+')" fill="#ffecba" d="M0-28Q3-3 22 0Q3 3 0 28Q-3 3-22 0Q-3-3 0-28"/>').join('')+'</svg>'
  document.getElementById('visit').append(carry)
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches
  if(still){setTimeout(()=>carry.remove(),2000);return}
  carry.animate([{opacity:0},{opacity:1,offset:.16},{opacity:1,offset:.61},{opacity:0}],{duration:3900,fill:'forwards'}).onfinish=()=>carry.remove()
  carry.querySelector('svg').animate([{transform:'scale(.76)'},{transform:'scale(1.15)'}],{duration:3900,easing:'ease-out'})
 }
})()
