// Keep existing links to the dragon landscape working.
if(new URLSearchParams(location.search).has('dragon')){
 const openLandscape=()=>el('threshold')?setTimeout(openLandscape,120):enter(true)
 openLandscape()
}
