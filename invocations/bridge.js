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
})()
