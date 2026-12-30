const photo = el('photo')
const fullAction = document.createElement('button')
fullAction.id = 'fullAction'
el('caption').append(fullAction)
let showingCompanion = false
let fullPlayer = null

function makePlayer(item) {
  const player = document.createElement('video')
  player.className = 'twin'
  player.src = item.twin
  player.controls = true
  player.playsInline = true
  player.loop = true
  player.setAttribute('aria-label', item.title + ' · Animated digital twin')
  player.onplay = () => setFilmSound(true)
  player.onpause = () => {
    if (player.isConnected) setFilmSound(false)
  }
  return player
}
function enableMediaSwipe(surface) {
  let start = null
  surface.addEventListener('touchstart', event => {
    start = null
    if (event.touches.length !== 1 || (gallery.open && zoom)) return
    if (section !== 'Artworks' && getComputedStyle(choices).display !== 'flex') return
    const touch = event.touches[0]
    const video = event.target.closest('video')
    if (video) {
      // Keep the native transport controls and fullscreen buttons available.
      const bounds = video.getBoundingClientRect()
      if (touch.clientY > bounds.bottom - Math.min(72, bounds.height * .32) ||
          touch.clientY < bounds.top + Math.min(48, bounds.height * .2)) return
    }
    start = { x: touch.clientX, y: touch.clientY, time: event.timeStamp }
  }, { passive: true })
  surface.addEventListener('touchcancel', () => { start = null })
  surface.addEventListener('touchend', event => {
    const down = start
    start = null
    if (!down || event.touches.length || event.changedTouches.length !== 1) return
    const touch = event.changedTouches[0]
    const dx = touch.clientX - down.x
    const dy = touch.clientY - down.y
    if (Math.abs(dx) < 44 || Math.abs(dx) < 1.6 * Math.abs(dy)) return
    // Leave deliberate drags available for moving the light across gold.
    if (event.timeStamp - down.time > 450 && event.target.closest('.living-gold-active')) return
    event.preventDefault()
    const step = dx < 0 ? 1 : -1
    if (gallery.open) view(step)
    else selectItem(picked + step)
    if (!motion.matches) {
      const frame = gallery.open ? photo : display
      frame.animate([
        { transform: 'translateX(' + step * 22 + 'px)', opacity: .45 },
        { transform: 'translateX(0)', opacity: 1 }
      ], { duration: 190, easing: 'ease-out' })
    }
  }, { passive: false })
}
enableMediaSwipe(display)
enableMediaSwipe(photo)

// Size the phone preview from the visible poster or clip, including poster swaps.
function fitMediaPreview({target}) {
  if (section === 'Artworks') return
  const width = target.videoWidth || target.naturalWidth
  const height = target.videoHeight || target.naturalHeight
  if (!width || !height) return
  shelf.style.setProperty('--media-height', (100 * height / width) + 'vw')
  if (target.tagName === 'VIDEO') {
    // Cap vertical cropping on tall clips even when the available height is small.
    target.style.setProperty('--max-video-width', (122 * width / height) + 'cqh')
  }
}
display.addEventListener('load', fitMediaPreview, true)
display.addEventListener('loadedmetadata', fitMediaPreview, true)
const videoSize = el('videoSize')
videoSize.onclick = () => {
  const full = shelf.classList.toggle('full-frame')
  videoSize.textContent = full ? 'Enlarge' : 'Full frame'
}
function playTwin(player) {
  player.play().catch(() => {
    if (player.isConnected) player.focus()
  })
}
function resetSelection() {
  showingCompanion = false
}
function configureSelection(item) {
  if (item.twin) {
    const button = control(actions, 'Play digital twin', () => {
      if (playing) {
        releasePlayer()
        preview(item)
        button.textContent = 'Play digital twin'
        syncLink()
        return
      }
      playing = makePlayer(item)
      display.replaceChildren(playing)
      button.textContent = 'View painting'
      syncLink()
      if (!changingRoute) playTwin(playing)
    })
    actions.firstElementChild.onclick = () => {
      const position = playing?.currentTime
      const paused = playing?.paused
      const muted = playing?.muted
      if (playing) button.click()
      openGallery(picked)
      if (position !== undefined) {
        fullAction.click()
        fullPlayer.currentTime = position
        fullPlayer.muted = muted
        if (paused) fullPlayer.pause()
      }
    }
  }
  if (item.companion) {
    const button = control(actions, 'Related painting', () => {
      showingCompanion = !showingCompanion
      syncLink()
      const img = display.querySelector('img')
      img.src = showingCompanion ? item.companion : item.img
      el('selectedTitle').textContent = showingCompanion ? 'Related painting' : item.title
      el('selectedMeta').textContent = showingCompanion ? 'Sold work' : item.meta
      button.textContent = showingCompanion ? 'Back to AIXBT' : 'Related painting'
      img.parentElement.setAttribute('aria-label','View ' + el('selectedTitle').textContent + ' in full')
    })
  }
}
function resetFullView() {
  if (fullPlayer) {
    fullPlayer.pause()
    fullPlayer.remove()
    fullPlayer = null
    setFilmSound(false)
  }
  photo.style.visibility = ''
  el('zoom').disabled = false
  fullAction.hidden = true
  fullAction.onclick = null
}
function configureFullView(item) {
  fullRelated = false
  fullWorld.hidden = !item.cross
  if (item.cross) {
    fullWorld.textContent = item.cross[0]
    fullWorld.onclick = () => followWork(item.cross)
  }
  syncLink()
  scheduleImmersion()
  if (item.twin) {
    fullAction.hidden = false
    fullAction.textContent = 'Play digital twin'
    fullAction.onclick = () => {
      if (fullPlayer) {
        resetFullView()
        configureFullView(item)
        return
      }
      setZoom(false)
      fullPlayer = makePlayer(item)
      photo.style.visibility = 'hidden'
      el('zoom').disabled = true
      enableMediaSwipe(fullPlayer)
      fullPlayer.addEventListener('play',scheduleImmersion)
      fullPlayer.addEventListener('pause',()=>{
        if (gallery.open && gallery.classList.contains('unframed')) endImmersion()
      })
      fullPlayer.addEventListener('pointerup',()=>{
        if (gallery.classList.contains('unframed')) toggleImmersion()
      })
      gallery.append(fullPlayer)
      fullAction.textContent = 'View painting'
      syncLink()
      scheduleImmersion()
      if (!changingRoute) playTwin(fullPlayer)
    }
  }
  if (item.companion) {
    let related = current === picked && showingCompanion
    function render() {
      setZoom(false)
      fullRelated = related
      syncLink()
      pic.src = related ? item.companion : item.img
      el('name').textContent = related ? 'Related painting' : item.title
      pic.alt = el('name').textContent + ' by Ellis Liu'
      el('info').textContent = related ? 'Sold work' : item.meta
      fullAction.textContent = related ? 'Back to AIXBT' : 'Related painting'
    }
    fullAction.hidden = false
    fullAction.onclick = () => { related = !related; render() }
    render()
  }
}

// Immersive View uses the whole dialog so it also works in iPhone Safari.
const fullWorld = control(el('caption'), '', null)
fullWorld.id = 'fullWorld'
const sharePanel = el('shareLink')
let fullRelated = false
let immersiveTimer, framingAnimation
let keyboardUse = false
let changingRoute = false
el('immersiveSound').onclick = () => el('sound').click()
function endImmersion() {
  clearTimeout(immersiveTimer)
  framingAnimation?.cancel()
  keyboardUse = false
  gallery.classList.remove('unframed')
}
function scheduleImmersion() {
  clearTimeout(immersiveTimer)
  if (!gallery.open || gallery.classList.contains('unframed') || motion.matches) return
  immersiveTimer = setTimeout(() => {
    if (!gallery.open || sharePanel.open || zoom || fullPlayer?.paused || gallery.matches(':active') ||
        keyboardUse || el('loadStatus').textContent) return
    toggleImmersion()
  }, 3500)
}
function toggleImmersion() {
  const surface = fullPlayer || photo
  framingAnimation?.cancel()
  const before = surface.getBoundingClientRect()
  const entering = gallery.classList.toggle('unframed')
  if (!entering) scheduleImmersion()
  if (motion.matches || fullPlayer || !pic.naturalWidth) return
  const after = surface.getBoundingClientRect()
  const fit = r=>Math.min(r.width/pic.naturalWidth, r.height/pic.naturalHeight)
  const x = before.left - after.left + (before.width-after.width)/2
  const y = before.top - after.top + (before.height-after.height)/2
  const start = 'translate('+x+'px,'+y+'px) scale('+fit(before)/fit(after)+')'
  framingAnimation = surface.animate([{transform:start},{transform:'none'}],
    {duration:420,easing:'cubic-bezier(.22,.7,.3,1)'})
}
gallery.addEventListener('pointerdown',()=>{keyboardUse=false;clearTimeout(immersiveTimer)})
gallery.addEventListener('pointerup',scheduleImmersion)
gallery.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')scheduleImmersion()})
gallery.addEventListener('keydown',e=>{
  if (e.key==='Tab') { endImmersion(); keyboardUse = true }
})
pic.addEventListener('load',scheduleImmersion)

// Stable, static-host-friendly links.
const linkIndex = new Map()
for (const name of ['Artworks','Worlds','Games','Films']) {
  sections[name].forEach((item,index)=>{
    const slug = item.title.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
    item.route = '#/'+name.toLowerCase()+'/'+slug
    linkIndex.set(item.route, {name,index})
  })
}
function selectionLink() {
  const large = gallery.open
  const item = large ? works[current] : shelf.open ? sections[section][picked] : null
  if (!item?.route) return {hash:'', title:'Ellis Liu'}
  let hash = item.route, title = item.title
  if (item.twin && (large ? fullPlayer : playing)) {
    hash += '/twin'
    title += ' · Digital twin'
  } else if (item.companion && (large ? fullRelated : showingCompanion)) {
    hash += '/related'
    title += ' · Related painting'
  }
  return {hash:hash+(large?'/view':''),title}
}
function syncLink() {
  if (changingRoute) return
  const {hash,title} = selectionLink()
  document.title = title+(hash?' · Ellis Liu':'')
  if (location.hash!==hash) {
    const url = new URL(location.href)
    url.hash = hash
    history.replaceState(null,'',url)
  }
}
function followWork([label,name,index]) {
  history.pushState(null,'',sections[name][index].route)
  readSelection()
}
function readSelection() {
  const hash = location.hash==='#collection' ? works[0].route :
    location.hash==='#worlds' ? sections.Worlds[0].route : location.hash
  if (hash && !hash.startsWith('#/')) return
  const expanded = hash.endsWith('/view')
  const base = hash.replace(/\/view$/,'')
  const route = linkIndex.get(base.replace(/\/(twin|related)$/,''))
  changingRoute = true
  try {
    if (sharePanel.open) sharePanel.close()
    if (workLetter.open) workLetter.close()
    if (gallery.open) {
      gallery.close()
      endImmersion()
      resetFullView()
      releaseGalleryGold()
    }
    if (!route) {
      if (shelf.open) shelf.close()
      return
    }
    const {name,index} = route
    openCollection(name,index)
    current = index
    if (name!=='Artworks') return
    const item = works[index]
    const variant = (item.twin && base.endsWith('/twin')) || (item.companion && base.endsWith('/related'))
    if (expanded) openGallery(index)
    if (variant) (expanded ? fullAction : actions.children[1]).click()
  } finally {
    changingRoute = false
    syncLink()
  }
}
addEventListener('hashchange',readSelection)

const field = el('linkText')
function selectLinkText() {
  field.focus()
  field.select()
  field.setSelectionRange(0,field.value.length)
}
field.onclick = selectLinkText
document.querySelectorAll('.shareWork').forEach(button=>{
  button.onclick = ()=>{
    const {title,hash} = selectionLink()
    if (!hash) return
    const url = new URL('https://ellisliu.art/')
    url.hash = hash
    field.value = url.href
    el('linkTitle').textContent = title
    el('copyStatus').textContent = ''
    sharePanel.showModal()
    el('copyLink').focus()
  }
})
el('copyLink').onclick = async ()=>{
  let copied = false
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(field.value)
      copied = true
    } else {
      selectLinkText()
      copied = document.execCommand('copy')
    }
  } catch {}
  if (!copied) selectLinkText()
  el('copyStatus').textContent = copied ? 'Link copied' : 'Select the link and tap Copy.'
}
el('closeShare').onclick = ()=>sharePanel.close()
sharePanel.onclose = scheduleImmersion

const workLetter = el('workLetter')
const letterDrafts = new Map()
function openWorkLetter() {
  const {hash,title} = selectionLink()
  const body = workLetter.querySelector('.inside')
  if (!letterDrafts.has(hash)) {
    const content = document.createElement('div')
    content.innerHTML = postcard
    mountLetter(content)
    content.querySelector('textarea').defaultValue = 'I’d like to know more about '+title+'.'
    const email = content.querySelector('a[href^="mailto:"]')
    email.href += '?subject='+encodeURIComponent('Enquiry · '+title)
    letterDrafts.set(hash,content)
  }
  body.replaceChildren(letterDrafts.get(hash))
  if (playing) playing.pause()
  workLetter.showModal()
  body.scrollTop = 0
}
workLetter.querySelector('.bar button').onclick=()=>workLetter.close()
if (location.hash) readSelection()
