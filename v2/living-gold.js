/* Living Gold — a reversible light study of Ellis Liu's original scans.
   The artwork files remain untouched. Only selected warm-pigment pixels are lit. */
(() => {
  'use strict';
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const smooth=(lo,hi,x)=>{const t=clamp((x-lo)/(hi-lo));return t*t*(3-2*t)};
  const eligible=kind=>kind==='venus'||kind==='ganymede';
  function attach({image,parent,kind,controlsHost}) {
    if(!image||!parent||!eligible(kind)) return null;
    let alive=true,ready=false,live=true,wander=false,suspended=false,raf=0,last=0,render=null,observer=null;
    let point=[.48,.36],target=[.48,.36],strength=.8,drag=null,skipClick=false;
    const canvas=document.createElement('canvas');
    canvas.className='living-gold-canvas';canvas.hidden=true;canvas.setAttribute('aria-hidden','true');
    const positioned=getComputedStyle(parent).position==='static';
    if(positioned)parent.classList.add('living-gold-host');
    parent.append(canvas);
    let controls,original,living,auto,hint,slider;
    const active=()=>alive&&ready&&live&&!suspended;
    const update=()=>{
      canvas.hidden=!active();
      parent.classList.toggle('living-gold-active',active());
      if(controls){
        controls.hidden=!ready;
        original.disabled=living.disabled=suspended;
        auto.disabled=slider.disabled=!active();
        original.setAttribute('aria-pressed',String(!live));
        living.setAttribute('aria-pressed',String(live));
        auto.setAttribute('aria-pressed',String(wander&&active()));
        hint.textContent=suspended?'Zoom shows the original scan.':live?'Move your cursor or drag to guide the light.':'Original scan — unchanged.';
      }
    };
    function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
    function tick(t){
      raf=0;
      if(!active())return;
      if(wander)target=[.5+.39*Math.sin(t*.00051),.47+.38*Math.sin(t*.00039+1.2)];
      const dt=last?Math.min(50,t-last):16;last=t;
      const ease=1-Math.exp(-dt*.012);
      point[0]+=(target[0]-point[0])*ease;point[1]+=(target[1]-point[1])*ease;
      render();
      if(wander||Math.hypot(point[0]-target[0],point[1]-target[1])>.0015)raf=requestAnimationFrame(tick);
      else last=0;
    }
    function schedule(){if(active()&&!raf)raf=requestAnimationFrame(tick)}
    function setMode(next){live=next;if(!next){wander=false;stop()} update();if(active()){position();render();schedule()}}
    function button(label,onClick){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',onClick);return b}
    if(controlsHost){
      controls=document.createElement('div');controls.className='living-gold-controls';controls.hidden=true;
      const row=document.createElement('div');row.className='living-gold-options';
      original=button('Original scan',()=>setMode(false));
      living=button('Living gold',()=>setMode(true));
      auto=button('Let the light wander',()=>{wander=!wander;update();schedule()});
      const intensity=document.createElement('label');intensity.className='living-gold-intensity';intensity.textContent='Intensity';
      slider=document.createElement('input');slider.type='range';slider.min='0';slider.max='1';slider.step='.05';slider.value=String(strength);
      slider.addEventListener('input',()=>{strength=Number(slider.value);if(active())render()});
      intensity.append(slider);row.append(original,living,auto,intensity);
      hint=document.createElement('small');controls.append(row,hint);controlsHost.append(controls);
    }
    function position(){
      if(!ready)return;
      // In Immersive View the parent itself animates. Measure in its local space.
      const local=parent.id==='photo';
      const r=local?{left:image.offsetLeft,top:image.offsetTop,width:image.offsetWidth,height:image.offsetHeight}:image.getBoundingClientRect();
      const p=local?{left:0,top:0}:parent.getBoundingClientRect();
      if(!r.width||!r.height)return;
      const scale=Math.min(r.width/image.naturalWidth,r.height/image.naturalHeight);
      const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
      canvas.style.left=(r.left-p.left-parent.clientLeft+(r.width-w)/2+parent.scrollLeft)+'px';
      canvas.style.top=(r.top-p.top-parent.clientTop+(r.height-h)/2+parent.scrollTop)+'px';
      canvas.style.width=w+'px';canvas.style.height=h+'px';
    }
    function light(e){
      if(!active()||!canvas.clientWidth)return;
      const r=canvas.getBoundingClientRect();
      target=[clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)];
      if(wander){wander=false;update()}schedule();
    }
    function down(e){if(!active()||e.pointerType==='mouse')return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};light(e)}
    function move(e){if(!active())return;if(e.pointerType!=='mouse'&&!drag)return;
      if(drag&&e.pointerId===drag.id&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8)drag.moved=true;
      light(e);
    }
    function up(e){if(drag&&drag.id===e.pointerId){skipClick=drag.moved;drag=null;if(skipClick)setTimeout(()=>{skipClick=false},400)}}
    function click(e){if(skipClick){skipClick=false;e.preventDefault();e.stopImmediatePropagation()}}
    parent.addEventListener('pointerdown',down);parent.addEventListener('pointermove',move);
    parent.addEventListener('pointerup',up);parent.addEventListener('pointercancel',up);
    parent.addEventListener('click',click,true);
    function start(){
      if(!alive||ready||!image.naturalWidth)return;
      try{
        const ctx=canvas.getContext('2d',{alpha:true,willReadFrequently:true});
        if(!ctx)throw Error('Canvas unavailable');
        const w=image.naturalWidth,h=image.naturalHeight;
        canvas.width=w;canvas.height=h;ctx.drawImage(image,0,0,w,h);
        const data=ctx.getImageData(0,0,w,h).data,frame=ctx.createImageData(w,h),out=frame.data,pixels=[];
        const lum=i=>(data[i]*.299+data[i+1]*.587+data[i+2]*.114)/255;
        const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
        for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
          const u=x/w,v=y/h,i=(y*w+x)*4,r=data[i]/255,g=data[i+1]/255,b=data[i+2]/255;
          let mask;
          if(kind==='venus'){
            const body=u>=.365&&u<=.655&&v>=.17&&v<=.719,eyes=u>=.654&&u<=.78&&v>=.729&&v<=.785;
            if(!body&&!eyes)continue;
            mask=smooth(.047,.175,r-b)*smooth(.018,.095,g-b)*smooth(.012,.062,r-g)*(body?1:.63);
          }else{
            const stream=u>=.506&&u<=.547&&v>=.28&&v<=.490,bowl=u>=.43&&u<=.636&&v>=.472&&v<=.515,tail=u>=.525&&u<=.564&&v>=.49&&v<=.640;
            if(!stream&&!bowl&&!tail)continue;
            mask=tail?smooth(.035,.12,r-b)*smooth(.018,.075,g-b)*smooth(.007,.038,r-g):smooth(.047,.14,r-b)*smooth(.020,.085,g-b)*smooth(.012,.056,r-g);
          }
          if(mask<.012)continue;
          const nx=-(lum(i+4)-lum(i-4))*1.1+(hash(x,y)-.5)*.045;
          const ny=-(lum(i+w*4)-lum(i-w*4))*1.1+(hash(x+19,y+19)-.5)*.045;
          const n=1/Math.hypot(nx,ny,1);
          pixels.push({i,u,v,mask,nx:nx*n,ny:ny*n,nz:n,shade:.77+.29*lum(i)+.13*(hash(x,y)-.5)});
        }
        const bronze=[.31,.195,.062],gold=[.91,.58,.17],pale=[1,.92,.63],aspect=kind==='venus'?.78:.716;
        render=()=>{
          for(const p of pixels){
            const ox=(point[0]-p.u)*aspect,oy=point[1]-p.v,radius2=ox*ox+oy*oy;
            const len=Math.hypot(ox*2.4,oy*2.4,.48);
            const hx=ox*2.4/len,hy=oy*2.4/len,hz=.48/len+1,hl=Math.hypot(hx,hy,hz);
            const spec=Math.pow(Math.max(0,(p.nx*hx+p.ny*hy+p.nz*hz)/hl),18);
            const broad=Math.exp(-radius2*5),band=Math.exp(-Math.pow((ox+oy*.27)*5.8,2));
            const energy=clamp(.12+spec*.71+broad*.23+band*.14),t=smooth(0,.59,energy),q=smooth(.48,1,energy);
            for(let k=0;k<3;k++)out[p.i+k]=clamp(((bronze[k]+(gold[k]-bronze[k])*t)*(1-q)+pale[k]*q)*p.shade)*255;
            out[p.i+3]=Math.round(p.mask*strength*255);
          }
          ctx.putImageData(frame,0,0);
        };
        ready=true;position();render();update();
        if('ResizeObserver' in window){observer=new ResizeObserver(()=>{if(!suspended)position()});observer.observe(parent);observer.observe(image)}
        window.addEventListener('resize',position);
      }catch(err){console.warn('Living Gold: original scan preserved',err);canvas.hidden=true}
    }
    image.addEventListener('load',start);
    if(image.complete&&image.naturalWidth)start();
    return {
      isActive:active,
      setSuspended(next){suspended=next;if(next)stop();update();if(active()){position();render();schedule()}},
      destroy(){
        alive=false;stop();observer?.disconnect();window.removeEventListener('resize',position);
        image.removeEventListener('load',start);
        parent.removeEventListener('pointerdown',down);parent.removeEventListener('pointermove',move);
        parent.removeEventListener('pointerup',up);parent.removeEventListener('pointercancel',up);parent.removeEventListener('click',click,true);
        if(positioned)parent.classList.remove('living-gold-host');parent.classList.remove('living-gold-active');
        canvas.remove();controls?.remove();
      }
    };
  }
  window.LivingGold={attach,eligible};
})();
