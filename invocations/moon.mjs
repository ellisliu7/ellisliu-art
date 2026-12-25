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
  const context = moon.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if (!context) return;
  const [T,{createMoon}] = await Promise.all([import('./shared/lib/three.module.min.js'),import('./shared/sphere.mjs')]);
  const renderer = new T.WebGLRenderer({canvas:moon,context,alpha:true,antialias:true});
  renderer.setClearColor(0,0);
  let last=0, frame=0, visible=true, lost=false;
  function invalidate() {
    if (!frame && visible && !lost && !document.hidden) frame=requestAnimationFrame(draw);
  }
  const shell = createMoon({sky:scene,small:innerWidth<800,reduced:()=>motion.matches,invalidate});
  function draw(ms) {
    frame=0;
    if (lost || !visible || document.hidden) return;
    const dt = Math.min(.07,(ms-last)/1000);
    if (dt>=.032 || motion.matches || last===0) {
      shell.draw(renderer,dt);
      last=ms;
      moon.parentElement.classList.add('ready');
    }
    if (!motion.matches) invalidate();
  }
  function resize() {
    renderer.setPixelRatio(Math.min(1.8,devicePixelRatio || 1));
    renderer.setSize(moon.clientWidth,moon.clientHeight,false);
    last=0;
    invalidate();
  }
  new ResizeObserver(resize).observe(moon);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;invalidate();}).observe(moon);
  motion.addEventListener('change',invalidate);
  document.addEventListener('visibilitychange',invalidate);
  moon.addEventListener('webglcontextlost',()=>{lost=true;moon.parentElement.classList.remove('ready');});
  moon.addEventListener('webglcontextrestored',()=>{lost=false;resize();});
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
