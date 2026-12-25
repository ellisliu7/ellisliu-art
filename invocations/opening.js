(() => {
  const $ = id => document.getElementById(id);
  const opens = Date.parse($('date').dateTime);
  const early = opens - 24 * 3600000;
  // Fragments never choose a payment state. The invitation displays the
  // earlier time only. Admission requires an active studio record at checkout.
  const isInvitation = /^#invitation=[0-9a-f]{48}$/.test(location.hash || '');
  const deadline = isInvitation ? early : opens;
  if (isInvitation) {
    $('date').dateTime = '2027-01-10T11:11:00+07:00';
    $('date').innerHTML = '10 January 2027 <span>·</span> 11:11 am Bangkok';
    $('clock').setAttribute('aria-label','Time until the private opening');
    $('calendar').href = './invitation.ics';
    $('calendar').download = 'INVOCATIONS invitation.ics';
  }
  window.addEventListener('hashchange',()=>location.reload());
  const digits = $('clock').querySelectorAll('b');
  const form = $('reminder');
  const preview = !form.hasAttribute('action');
  const submit = form.querySelector('button');
  const note = $('note');
  const access = $('access');
  const before = access.textContent;
  const story = $('story');
  $('about').onclick = () => {
    story.showModal();
    $('brushwork').preload = 'metadata';
    story.querySelector('.storyBody').scrollTop = 0;
  };
  story.addEventListener('close', () => $('brushwork').pause());
  story.addEventListener('click', e => {
    if (e.target !== story) return;
    const b = story.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) story.close();
  });
  let phase;
  function update() {
    const now = Date.now();
    let left = Math.max(0, Math.ceil((deadline-now)/1000));
    const next = now >= opens ? 'due' : now >= early ? 'invitation' : 'waiting';
    if (next !== phase) {
      phase = next;
      const due = phase === 'due';
      const privateWindow = isInvitation && phase === 'invitation';
      $('clock').hidden = $('calendar').hidden = due || privateWindow;
      $('notify').hidden = $('explain').hidden = isInvitation || due;
      // This locked edition never redirects to a checkout on the strength of a device clock.
      $('phase').textContent = isInvitation ? 'Private invitation' : 'Public opening';
      access.textContent = due || privateWindow ? 'The collection is still sealed. Please check back soon.'
        : isInvitation ? 'Keep your personal link for entry. The public opening follows 24 hours later.'
        : phase === 'invitation' ? 'Collector access is by personal invitation.' : before;
    }
    if (phase === 'due') return;
    [86400,3600,60,1].forEach((unit,i)=>{
      const value = String(Math.floor(left/unit)).padStart(2,'0');
      if (digits[i].textContent !== value) digits[i].textContent = value;
      left %= unit;
    });
  }
  update();
  setInterval(update,1000);
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pageshow', update);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (isInvitation || submit.disabled || form.hidden || Date.now() >= opens || !form.reportValidity() || form.elements._gotcha.value) return;
    submit.disabled = true;
    try {
      if (!preview) {
        if (location.origin !== 'https://ellisliu.art') throw new Error();
        const fields = new FormData(form);
        fields.set('list','invocations');
        fields.set('subject','INVOCATIONS opening notice');
        fields.set('notice','One public opening email only · January 2027');
        const response = await fetch(form.action, {method:'POST',body:fields,headers:{Accept:'application/json'},
          credentials:'omit',referrerPolicy:'origin',signal:globalThis.AbortSignal?.timeout?.(15000)});
        if (!response.ok) throw new Error();
      }
      form.reset();
      form.hidden = true;
      note.classList.add('done');
      note.textContent = preview ? 'Signup preview complete. Nothing saved or sent.' : 'Thank you. Look for one email when the collection opens.';
      note.tabIndex = -1;
      note.focus({preventScroll:true});
    } catch {
      note.textContent = 'Signup could not be confirmed. Try again or add the opening to your calendar.';
    } finally {
      submit.disabled = false;
    }
  });

  if (typeof studies !== 'undefined') {
    const mark = studies.d;
    const glints = [[6.5,4,13],[121,96,9],[210,11,11],[343,69,8],[387,2,13],[518,48,8],[638,5,11]];
    $('name').innerHTML = '<span class="sr">INVOCATIONS</span><svg class="mark" viewBox="'+mark.box+'" aria-hidden="true">'+
      '<defs><linearGradient id="gold" x1="0" x2=".15" y1="0" y2="1"><stop stop-color="#ffe4a8"/><stop offset=".21" stop-color="#fffbe1"/><stop offset=".6" stop-color="#fff4cd"/><stop offset="1" stop-color="#ffdf9e"/></linearGradient>'+
      '<radialGradient id="shine"><stop stop-color="#ffffef"/><stop offset=".1" stop-color="#fffbd3"/><stop offset=".36" stop-color="#ffe299" stop-opacity=".43"/><stop offset="1" stop-color="#ffbe65" stop-opacity="0"/></radialGradient></defs>'+
      '<g fill-rule="evenodd" fill="url(#gold)">'+mark.drawing+'</g>'+
      '<g class="glints">'+glints.map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#shine)"/>').join('')+'</g></svg>';
  }

  // Only the title and its caption float. Keep the clock and all tap targets still.
  const type = $('type');
  if (!type) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const style = type.style;
  let px=0, py=0, x=0, y=0, frame=0, last=0;
  function release(){ px=py=0; }
  function follow(e){
    if (!e.isPrimary || story.open || reduced.matches) return;
    px = Math.max(-1,Math.min(1,2*e.clientX/innerWidth-1));
    py = Math.max(-1,Math.min(1,2*e.clientY/innerHeight-1));
  }
  function float(ms){
    frame = requestAnimationFrame(float);
    if (ms-last < 32) return;
    const ease = 1-Math.exp(-Math.min(64,ms-last)/410);
    last=ms;
    const width = Math.min(1,innerWidth/950);
    x += (width*(7*px + 2.7*Math.sin(ms*.00038))-x)*ease;
    y += (width*(4*py + 2.5*Math.sin(ms*.00051))-y)*ease;
    for(const [key,v] of [['sx',-x*1.6],['sy',-y*1.3],['gx',x*.21],['gy',y*.23]]){
      const value=v.toFixed(1)+'px';
      if(style.getPropertyValue('--'+key)!==value) style.setProperty('--'+key,value);
    }
    style.transform='perspective(1100px) translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) rotateY('+(x*.23).toFixed(2)+'deg) rotateX('+(-y*.19).toFixed(2)+'deg)';
  }
  function rest(){
    cancelAnimationFrame(frame);
    release();
    if(reduced.matches){
      type.removeAttribute('style');
      x=y=0;
    } else if(!document.hidden && !story.open) frame=requestAnimationFrame(float);
  }
  window.addEventListener('pointermove',follow,{passive:true});
  window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')release();});
  window.addEventListener('pointercancel',release);
  document.documentElement.addEventListener('pointerleave',release);
  reduced.addEventListener('change',rest);
  document.addEventListener('visibilitychange',rest);
  story.addEventListener('close',rest);
  $('about').addEventListener('click',rest);
  rest();
})();
