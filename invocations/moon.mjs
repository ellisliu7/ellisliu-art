// The opening shows the closed shell only. No assigned painting is requested.
const moon = document.getElementById('moon');
const backdrop = document.getElementById('sky');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const scene = SKY.sky(new Date());
function sky() {
  const ratio = Math.min(2,devicePixelRatio || 1);
  const w = backdrop.clientWidth, h = backdrop.clientHeight;
  backdrop.width = w*ratio; backdrop.height = h*ratio;
  const pen = backdrop.getContext('2d');
  pen.scale(ratio,ratio);
  // Wrap the catalogue around the current lunar longitude, east to the left.
  for(const [ra,dec,mag] of STARS){
    const x = ((scene.moon.ra-ra+468)%360)/360*w;
    const y = (.5-dec/180)*h;
    const brightness = Math.min(1,Math.max(.12,(7.3-mag)/6));
    const radius = (.22+.78*brightness)*Math.min(1.16,Math.max(.75,w/1120));
    const strength = brightness*.88;
    pen.globalAlpha = strength;
    if(brightness>.78){
      const glow = pen.createRadialGradient(x,y,0,x,y,8);
      glow.addColorStop(0,'rgba(255,218,171,.16)');
      glow.addColorStop(1,'rgba(255,218,171,0)');
      pen.fillStyle=glow;pen.fillRect(x-8,y-8,16,16);
    }
    pen.fillStyle = dec>10 ? '#fbddba' : '#dbd9f3';
    pen.beginPath();pen.arc(x,y,radius,0,Math.PI*2);pen.fill();
  }
}
sky();
new ResizeObserver(sky).observe(backdrop);

async function illuminate() {
  const ctx=moon.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'});
  if(!ctx)return;
  const image=document.querySelector('#still img'),story=document.getElementById('story');
  const [T,{createMoon}]=await Promise.all([
    import('./shared/lib/three.module.min.js'),import('./shared/sphere.mjs?v=orbit1'),image.decode()
  ]);
  const renderer=new T.WebGLRenderer({canvas:moon,context:ctx,alpha:true,antialias:false});
  renderer.setClearColor(0,0);
  const shell=createMoon({sky:scene,reduced:()=>motion.matches,image});
  let frame=0,visible=true,last=-1,lost=false,failed=false;
  const show=ok=>moon.parentElement.classList.toggle('ready',ok);
  renderer.debug.onShaderError=()=>{failed=true;show(false)};
  function draw(ms) {
    frame=0;
    if(lost||failed||document.hidden||story.open||!visible)return;
    const dt=last<0?0:Math.min(.07,(ms-last)/1000);
    if(last<0||dt>=.032||motion.matches){
      shell.draw(renderer,dt);
      if(failed)return;
      show(true);last=ms;
    }
    if(!motion.matches)frame=requestAnimationFrame(draw);
  }
  function resume(){
    last=-1;cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);
  }
  function resize(){
    const w=moon.clientWidth,h=moon.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(2,devicePixelRatio||1,Math.sqrt(1650000/(w*h))));
    renderer.setSize(w,h,false);
    shell.resize(w,h);resume();
  }
  new ResizeObserver(resize).observe(moon);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(moon);
  motion.addEventListener('change',resume);
  document.addEventListener('visibilitychange',resume);
  story.addEventListener('close',resume);
  moon.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;show(false)});
  moon.addEventListener('webglcontextrestored',()=>{lost=false;resize()});
  window.addEventListener('pointermove',e=>{
    if(e.isPrimary&&!story.open&&!motion.matches)shell.look(2*e.clientX/innerWidth-1,2*e.clientY/innerHeight-1);
  },{passive:true});
  const center=()=>shell.look(0,0);
  document.documentElement.addEventListener('pointerleave',center);
  window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')center()});
  window.addEventListener('pointercancel',center);
  let pointer=null,previous;
  moon.onpointerdown = event => {
    if (event.button!==0 || pointer!==null) return;
    pointer=event.pointerId;
    previous=event.clientX;
    moon.setPointerCapture(pointer);
    shell.turn(0,true);
  };
  moon.onpointermove = event => {
    if(event.pointerId!==pointer)return;
    shell.turn((event.clientX-previous)*6/moon.clientWidth,true);
    previous=event.clientX;
  };
  moon.onlostpointercapture = event => {
    if(event.pointerId!==pointer)return;
    pointer=null;
    shell.turn(0,false);
  };
  resize();
}
illuminate().catch(()=>moon.parentElement.classList.remove('ready'));
