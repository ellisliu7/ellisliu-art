(() => {
  let icon = document.getElementById('tabSeal')
  if (!icon) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const colours = ['/seal-cinnabar.png', '/seal-ink.png']
  let index = 0
  let timer
  function sync() {
    clearInterval(timer)
    if (document.hidden || reduced.matches) return
    timer = setInterval(() => {
      index = 1 - index
      const next = icon.cloneNode(false)
      next.href = colours[index]
      icon.replaceWith(next)
      icon = next
    }, 6000)
  }
  document.addEventListener('visibilitychange', sync)
  reduced.addEventListener('change', sync)
  sync()
})()
