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
  $('about').onclick = () => story.showModal();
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
      glints.map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#shine)"/>').join('')+'</svg>';
  }
})();
