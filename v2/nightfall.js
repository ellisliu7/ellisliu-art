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
