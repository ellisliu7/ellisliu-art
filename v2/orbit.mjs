// Turn the original brushwork in its own plane. No perspective, deformation or edge-on views.
const dialog=document.querySelector('#secretDispatch')
const mount=dialog.querySelector('.orbital')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let held=false
function sync(){
 mount.disabled=reduce.matches
 mount.classList.toggle('still',held)
 mount.setAttribute('aria-label',reduce.matches?'Healing, a gold glyph by Ellis Liu':held?'Resume glyph rotation':'Pause glyph rotation')
 mount.title=reduce.matches?'':mount.getAttribute('aria-label')
}
mount.addEventListener('click',()=>{held=!held;sync()})
reduce.addEventListener('change',sync)
dialog.addEventListener('close',()=>{held=false;sync()})
sync()
