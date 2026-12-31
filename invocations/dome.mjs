// Public entrance and the new A4 room. No collector materials or commerce.
import {hang} from './nine.mjs?v=threads1';
import {constellation} from './constellation.mjs?v=goldcode1';
import * as T from './shared/lib/three.module.min.js';
import {vertex,pigment} from './shared/sphere.mjs?v=dec28a';
import {A,R,clamp,smooth,horizon,ofDate,flowTime,PERIOD,canvas,still,distant,about,V,camera,uniforms,sunlight,fog} from './charcoal.mjs?v=dec28a';
import {brushSound} from './dome-sound.mjs?v=dec28a';
const $=id=>document.getElementById(id), D=document, body=D.body;
const hero=$('still').querySelector('img');
const visit=$('visit'), pad=$('move'), button=$('enter');
const mobile=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
const mix=T.MathUtils.lerp,tau=Math.PI*2;
let lost=false,active=false,frame=0;
function fallback(){
 lost=true;cancelAnimationFrame(frame);
 if(active)$('back').click();
 button.hidden=true;canvas.classList.remove('painted');body.classList.remove('lit','wander');
}
async function openSky(){
 const ctx=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});
 if(!ctx)return;
 await Promise.all([hero,...distant].map(img=>img.decode()));
 const r=new T.WebGLRenderer({canvas,context:ctx,alpha:false,antialias:false});
 r.debug.onShaderError=(gl,program,vs,fs)=>{console.error(gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs));fallback()};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});

 r.autoClear=false;
 const quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const quad=new T.PlaneGeometry(2,2), layer=new T.Scene(),screen=new T.Scene(),room=new T.Scene();
 const haze=new T.WebGLRenderTarget(2,2,{depthBuffer:false,stencilBuffer:false});
 const vs='out vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
 function pass(stage,fragmentShader,props){
   const m=new T.Mesh(quad,new T.ShaderMaterial({uniforms:props,glslVersion:T.GLSL3,depthTest:false,depthWrite:false,vertexShader:vs,fragmentShader}));
   m.frustumCulled=false;stage.add(m);
 }
 pass(layer,fog,uniforms);
 pass(screen,'in vec2 vU;out vec4 o;uniform sampler2D haze;void main(){o=texture(haze,vU);}',{haze:{value:haze.texture}});
 const makeTex=img=>{const m=new T.Texture(img);m.needsUpdate=true;return m};
 const paintMap=makeTex(hero), veils=distant.map(makeTex);
 const u={awakening:{value:0},paint:{value:paintMap},elapsed:{value:0},phase:{value:0},twist:{value:0},glance:{value:new T.Vector2()}};
 function panel(glsl,props,subdiv=false){
   const mat=new T.ShaderMaterial({vertexShader:subdiv?relief:vertex,fragmentShader:glsl,uniforms:props,transparent:true,premultipliedAlpha:true,depthWrite:false,side:T.DoubleSide});
   mat.forceSinglePass=true;
   const p=new T.Mesh(subdiv?new T.PlaneGeometry(1,1,96,158):new T.PlaneGeometry(),mat);
   room.add(p);return p;
 }
 // The public 446 x 768 impression carries a small physical relief, not the private stroke layers.
 const relief='varying vec2 vUv; uniform sampler2D paint; void main(){vUv=uv; vec4 ink=texture2D(paint,uv); vec3 pos=position; pos.z+=ink.a*(.012+.044*ink.g); gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);}';

 const firstLight={value:1};
 const entryInk='uniform float entryLight;\n#define main paintEntry\n'+pigment+
   '\n#undef main\nvoid main(){paintEntry();gl_FragColor*=entryLight;}';
 const painting=panel(entryInk,{...u,entryLight:firstLight},true);
 const nine=hang({room,uniforms,sky:u,wake});
 const star=$('trailStar');
 const trail=constellation({paintings:nine.paintings,visit,pad,star,turn:face,model:()=>vault,wake});
 // Load small derivatives after the first sky frame. The countdown does not wait for them.
 const preload=()=>{if(!lost)nine.load()};
 if('requestIdleCallback' in window)requestIdleCallback(preload,{timeout:2000});
 else setTimeout(preload,600);

 const mistInk=`varying vec2 vUv;uniform sampler2D ink;uniform float amount;
 void main(){vec2 p=vUv-.5;vec4 g=texture2D(ink,vUv,1.15);
 float a=g.a*amount*(1.-smoothstep(.25,.59,length(p)));
 gl_FragColor=vec4(g.rgb*a*vec3(1.25,1.17,1.08),a*.65);}`;
 // The three existing public veils reappear in different depths. None is a distributable painting.
 const directions=[
 [-39,11,10,2.7,34,-6],[35,-13,11.2,2.4,-41,12],[70,7,15,2.5,18,-11],
 [-91,-14,9,3.3,-24,18],[132,19,12,3.1,27,8],[-158,1,7.6,3.45,-19,-6],
 [113,-54,10.6,3.45,-21,29],[-32,69,9.5,3.15,8,-24],[-130,54,16,5.2,40,5],[12,-61,10,2.75,45,4]
 ];
 const ghosts=directions.map(([az,el,d,h,a,b],i)=>{
   const p=panel(mistInk,{ink:{value:veils[i%3]},amount:{value:.25}});
   const q=new T.Quaternion().setFromEuler(new T.Euler(el*R,-az*R,0,'YXZ'));
   const pos=V(0,0,-d).applyQuaternion(q);
   const rotation=q.multiply(new T.Quaternion().setFromEuler(new T.Euler(0,a*R,b*R)));
   return {p,pos,rotation,d,h};
 });
 const stars=new T.BufferGeometry(),positions=[],luminance=[];
 for(const [ra,dec,mag] of STARS){
   const a=-ra*R, c=Math.cos(dec*R);
   positions.push(89*Math.sin(a)*c,89*Math.sin(dec*R),-89*Math.cos(a)*c);
   luminance.push(clamp((7.5-mag)/6,.19,1));
 }
 stars.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 stars.setAttribute('radiance',new T.Float32BufferAttribute(luminance,1));
 const starMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{px:{value:1}},
  vertexShader:'attribute float radiance; varying float k; uniform float px; void main(){k=radiance;gl_PointSize=px*(1.35+3.05*k*k);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float k; void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(.80,.81,.97),vec3(1.,.86,.67),k),(.15+.65*k)*exp(-d*d*29.));}'});
 const vault=new T.Points(stars,starMaterial);vault.frustumCulled=false;vault.renderOrder=-9;room.add(vault);
 const lodges=new T.BufferGeometry(),coords=new T.BufferAttribute(new Float32Array(84),3);
 lodges.setAttribute('position',coords);
 const marks=new T.Points(lodges,new T.PointsMaterial({color:0xf3d7a6,sizeAttenuation:false,transparent:true,opacity:.39,depthWrite:false}));
 marks.frustumCulled=false;room.add(marks);
 // The sky shares one public timeline. An invitation never advances the visual clock.
// Only light changes. No date or URL is capable of unlocking a painting.
 const opening=Date.parse('2027-01-11T11:11:00+07:00');
 const day=86400000;
 const veilsLit=new Float32Array(ghosts.length);
 let strength=0;
 function advanceSky(now){
   const days=clamp(14-(opening-now)/day,0,14);
   strength=days/14;
   // Each of the fourteen days brings another patch of mist into the light.
   // The closer impressions return near opening. Smooth intervals overlap by a day.
   const rise=[0,4,7,2,6,1,9,5,8,3,0,1,5,2];
   veilsLit.fill(.45+.22*strength);
   for(let i=0;i<rise.length;i++){
     const k=rise[i],portion=smooth(Math.max(0,i-.55),Math.min(14,i+1.45),days);
     veilsLit[k]+=portion*([0,1,2,5].includes(k)?.26:.45);
   }
   u.awakening.value=strength;
   uniforms.uMist.value=.0057+.0018*strength;
   uniforms.uGlow.value.set(.25+.108*strength,.154+.057*strength,.08+.027*strength);
   uniforms.uHigh.value.set(18+3*strength,19+2*strength,26+2*strength).multiplyScalar(1/255);
 }
 // Keep the mansion stars and lunar light, with no visible lunar disc.
 const lunarFace=new T.Quaternion().setFromEuler(new T.Euler(12*R,-59*R,0,'YXZ'));
 const lunarAnchor=V(0,0,-8.1).applyQuaternion(lunarFace),viewRay=V();

 const audioSky={sun:{alt:0}}, audioSource={position:V(0,0,-3.3),lit:0};
 let updated=-1;
 function updateSky(ms){
   const date=new Date(),s=SKY.sky(date),time=A.MakeTime(date),gst=A.SiderealTime(time);
   sunlight();
   advanceSky(+date);
   u.phase.value=A.MoonPhase(date)*R;
   const sun=ofDate(A.Body.Sun,time);
   audioSky.sun.alt=horizon(sun.ra,sun.dec,gst).alt;
   audioSource.lit=.5-.5*Math.cos(u.phase.value);
   vault.rotation.y=-s.moon.ra*R;
   s.stars.forEach((star,i)=>{
     const a=(star.ra-s.stars[s.moon.lodge.i].ra)*R;
     coords.setXYZ(i,1.34*Math.sin(a),star.dec*.004+.32*Math.cos(a),-.02);
   });
   coords.needsUpdate=true;updated=ms;
 }
 let w,h,h0,ox,oy,ratio,gSize,origin=[],short=false;
 let t=0,amount=0,last=-1,hazeAt=-1;
 const aim=new T.Vector2(),glance=u.glance.value;
 function measure(){
   const b=hero.getBoundingClientRect();
   ox=b.x+b.width/2;oy=b.y+b.height/2;
   h0=b.height;
   origin=distant.map(el=>{const b=el.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,el.offsetHeight]});
 }
 function size(){
   w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
   short=w<=800||w<h;
   ratio=Math.min(mobile?1.55:1.85,devicePixelRatio||1,Math.sqrt(1950000/(w*h)));
   r.setPixelRatio(ratio);r.setSize(w,h,false);
   const q=Math.min(mobile?.41:.49,Math.sqrt(242000/(w*h)));
   haze.setSize(Math.max(1,Math.round(w*q)),Math.max(1,Math.round(h*q)));
   starMaterial.uniforms.px.value=ratio*(mobile?1.07:.94);marks.material.size=1.25*ratio;
   gSize=Math.min(.705*h,1.075*w);measure();hazeAt=-1;wake();
 }
 // Keep the viewer anchored. Only pinch, scroll or keyboard input moves the eye.
 const offset=V(),goal=V(),base=V(),forward=V();
 const manual=new T.Quaternion(),eye=new T.Quaternion(),angle=new T.Euler(0,0,0,'YXZ');
 let pitch=0,yaw=0,started=false;
 const pointers=new Map();
 let focusTurn=null;
 function face(point){
   if(!point)return;
   const d=V().subVectors(point,goal).normalize();
   yaw=Math.atan2(-d.x,-d.z);pitch=Math.asin(clamp(d.y,-1,1));
   const target=new T.Quaternion().setFromEuler(angle.set(pitch,yaw,0,'YXZ'));
   if(tracking)anchor(target);
   const distance=eye.angleTo(target);
   focusTurn={from:eye.clone(),elapsed:0,duration:clamp(.36+.46*distance,.36,.8)};
   reveal();wake();
 }
 function interruptTurn(){
   if(!focusTurn)return;
   focusTurn=null;
   if(tracking)anchor(eye);
   else{angle.setFromQuaternion(eye,'YXZ');yaw=angle.y;pitch=angle.x}
 }
 function place(p,x,y,d){
   return p.set((x-ox)*d*2*hTan()/h,(oy-y)*d*2*hTan()/h,-d);
 }
 const hTan=()=>Math.tan(camera.fov*R*.5);
 const earlier=new T.Quaternion();
 function position(dt,ms,transition){
   const calm=still.matches;
   amount=calm?Number(active):clamp(amount+(active?1:-1)*transition/(active?1.38:1.06),0,1);
   const f=smooth(0,1,amount),ease=calm?1:1-Math.exp(-dt*10);
   if(!calm)t+=dt*(.80+.33*strength);
   offset.lerp(goal,ease);
   if(still.matches)aim.set(0,0);
   glance.lerp(aim,1-Math.exp(-dt*3.8));
   base.set(.066*Math.sin(t/8)+.063*glance.x,.034*Math.sin(t/7)-.045*glance.y,.052*Math.sin(t/11));
   base.multiplyScalar(calm?0:1-f);
   camera.position.copy(base).add(offset);
   camera.position.z=Math.max(camera.position.z,-1.75);
   manual.setFromEuler(angle.set(pitch,yaw,0,'YXZ'));
   if(tracking)manual.premultiply(head);
   if(focusTurn){
     // A single eased turn. Sensor changes still adjust the destination.
     const a=focusTurn;
     a.elapsed+=dt;
     const k=calm?1:smooth(0,a.duration,a.elapsed);
     eye.slerpQuaternions(a.from,manual,k);
     if(k>=1)focusTurn=null;
   }else eye.slerp(manual,calm?1:1-Math.exp(-dt*(tracking?18:10)));
   camera.quaternion.copy(eye);
   camera.fov=short?mix(76,65,f):mix(52.65,56,f);
   camera.setViewOffset(w,h,w/2-mix(ox,w/2,f),h/2-mix(oy,h/2,f),w,h);
   camera.updateMatrixWorld();
   const unit=2*hTan()/h;
   const size=mix(h0,gSize,f),scale=size*unit*3.3;
   painting.scale.set(scale*446/768,scale,1);
   painting.position.set(.011*Math.sin(.29*t),.012*Math.sin(.32*t),-3.3);
   painting.rotation.y=.055*Math.sin(.21*t)+.06*glance.x;
   u.elapsed.value=t;u.twist.value=glance.x*.1+camera.position.x*.41;
   // The 28 faint markers emerge as the visitor turns.
   const turnAway=1+camera.getWorldDirection(viewRay).z;
   const seen=f*smooth(.023,.17,turnAway);
   marks.visible=seen>.001;
   if(marks.visible){
     const radius=.445;
     marks.position.copy(lunarAnchor);marks.scale.set(radius,radius,1);
     marks.quaternion.copy(lunarFace);marks.rotateZ(.26+.022*Math.sin(t*.38));
     marks.material.opacity=.34*seen;
   }

   uniforms.uW.value[0].copy(painting.position);
   for(let i=0;i<ghosts.length;i++){
     const {p,pos,rotation,d,h:height}=ghosts[i];
     let opacity=[.35,.30,.17][i]||0,ph=height;
     if(i<3){
       const [x,y,hh]=origin[i];place(p.position,x,y,d).lerp(pos,f);
       ph=mix(hh*unit*d,height,f);
       earlier.setFromEuler(angle.set(0,[.78,-.93,.94][i],[-.13,.21,-.16][i]));
       p.quaternion.copy(earlier).slerp(rotation,f);
     }else{p.position.copy(pos);p.quaternion.copy(rotation)}
     p.position.y+=.087*Math.sin(.19*t+i);
     p.rotateY(.085*Math.sin(.27*t+4*i));
     p.scale.set(ph*92/158,ph,1);
     p.material.uniforms.amount.value=mix(opacity,[.38,.35,.31,.38,.27,.49,.33,.3,.24,.34][i],f)*veilsLit[i];
     uniforms.uW.value[i+1].copy(p.position);
   }
   const change=nine.show({camera,t,f,short,dt,calm,scale,origin:painting.position});
   if(active&&(!pointers.size||moved))trail.update(camera,w,h,ms,calm,f<.94||!!focusTurn);
   firstLight.value=1.-change;
   painting.visible=firstLight.value>.001;
   for(const {p} of ghosts){
     p.material.uniforms.amount.value*=1.-change;
     p.visible=p.material.uniforms.amount.value>.001;
   }
   audioSource.position.copy(nine.source||painting.position);
   uniforms.uT.value=flowTime(new Date())/PERIOD*tau+.05*Math.sin(t/24);
 }
 function draw(ms){
   frame=0;
   if(lost||document.hidden||about.open)return;
   if(last>=0&&ms-last<(active||amount>0?13:31)&&!still.matches){wake();return}
   const transition=last<0?0:Math.min(.35,(ms-last)*.001),dt=Math.min(.1,transition);last=ms;
   if(updated<0||ms-updated>=60000)updateSky(ms);
   position(dt,ms,transition);
   if(hazeAt<0||ms-hazeAt>(active||amount>0?28:78)||still.matches){
     r.setRenderTarget(haze);r.clear();r.render(layer,quadCam);r.setRenderTarget(null);hazeAt=ms;
   }
   r.clear();r.render(screen,quadCam);r.render(room,camera);
   if(lost)return;
   if(!started){started=true;body.classList.add('lit');canvas.classList.add('painted');button.hidden=false;requestAnimationFrame(size);if(new URLSearchParams(location.search).has('sky'))requestAnimationFrame(()=>{enter(false);window.welcomeStars?.()})}
   if(audio)brushSound.update({listener:camera,paintings:[audioSource],alignment:strength,sky:audioSky});
   if(!still.matches||tracking||pointers.size)wake();
 }
 function wake(){if(!frame&&!lost)frame=requestAnimationFrame(safeDraw)}
 function safeDraw(ms){try{draw(ms)}catch(error){console.error(error);fallback()}}
 const info=$('guide'), back=$('back'), sound=$('sound'), motion=$('motion');
 const manualHint=mobile?'Drag to look · Pinch to travel':'Drag to look · Scroll to travel';
 let idle,guideTimer,standby,audio=false;
 function guide(text){
   info.textContent=text;info.classList.remove('gone');clearTimeout(guideTimer);
   guideTimer=setTimeout(()=>info.classList.add('gone'),5800);
 }
 function quiet(on){visit.classList.toggle('quiet',on);if(on)pad.focus({preventScroll:true})}
 function reveal(){
   quiet(false);clearTimeout(idle);
   if(tracking)idle=setTimeout(()=>{if(active&&tracking&&!visit.querySelector('button:focus-visible'))quiet(true)},4000);
 }
 function center(){
   focusTurn=null;
   goal.set(0,0,0);yaw=pitch=0;
   if(tracking)anchor(new T.Quaternion());
   wake();
 }
 function enter(fromButton=false){
   if(active||lost||!started||about.open)return;
   nine.load();active=true;body.classList.add('wander');visit.hidden=false;quiet(false);
   document.querySelector('header').inert=true;document.querySelector('main').inert=true;
   pad.focus({preventScroll:true});aim.set(0,0);
   guide(manualHint);wake();
   // Direct links navigate to a new document. Request permission only in a real tap.
   if(!motion.hidden&&!still.matches&&!manualOnly){
     if(fromButton)startMotion();
     else if(motionEnabled())startMotion(true);
     else guide('Tap Enable motion to look around with your phone.');
   }
 }
 function leave(){
   if(!active)return;
   active=false;trail.reset();focusTurn=null;endMotion();pointers.clear();
   yaw=pitch=0;goal.set(0,0,0);aim.set(0,0);
   visit.hidden=true;body.classList.remove('wander');clearTimeout(idle);
   document.querySelector('header').inert=false;document.querySelector('main').inert=false;
   if(audio){audio=false;brushSound.disable();soundUI()}
   button.focus({preventScroll:true});measure();wake();
 }
 button.onclick=()=>enter(true);back.onclick=leave;
 $('skyReminder').onclick=()=>{leave();window.showReminder()};

 $('homeView').onclick=()=>{center();reveal()};
 function soundUI(){sound.setAttribute('aria-pressed',String(audio));sound.querySelector('span').textContent=audio?'Sound on':'Sound off'}
 sound.onclick=async()=>{
   reveal();sound.disabled=true;
   try{
     if(audio){audio=false;await brushSound.disable()}
     else{await brushSound.enable();if(!active){await brushSound.disable();return}audio=true;brushSound.paper(audioSource.position,0)}
   }catch{audio=false;guide('Sound is unavailable here.')}
   finally{sound.disabled=false;soundUI();wake()}
 };
 const sample=new T.Quaternion(),basis=new T.Quaternion(),level=new T.Quaternion(),head=new T.Quaternion();
 const deviceEuler=new T.Euler(0,0,0,'YXZ'),stand=new T.Quaternion().setFromAxisAngle(V(1,0,0),-Math.PI/2);
 const up=V(0,1,0),z=V(0,0,1),turn=new T.Quaternion();
 let manualOnly=false,tracking=false,waiting=false,rotationTimer,rotating=false,relock=false,oldAngle,id=0;
 const screenAngle=()=>Number(screen.orientation?.angle??window.orientation??0);
 function anchor(target){
   const heading=deviceEuler.setFromQuaternion(sample,'YXZ').y;
   const facing=deviceEuler.setFromQuaternion(target,'YXZ').y;
   basis.setFromAxisAngle(up,facing-heading);
   level.copy(basis).multiply(sample).invert().multiply(target);
   head.copy(target);yaw=pitch=0;
 }
 function track(e){
   if(!active||document.hidden||![e.alpha,e.beta,e.gamma].every(Number.isFinite))return;
   const a=screenAngle();
   if(tracking&&a!==oldAngle){oldAngle=a;rotating=true;clearTimeout(rotationTimer);rotationTimer=setTimeout(()=>{rotating=false;relock=true},310)}
   if(rotating)return;
   sample.setFromEuler(deviceEuler.set(e.beta*R,e.alpha*R,-e.gamma*R,'YXZ')).multiply(stand).multiply(turn.setFromAxisAngle(z,-a*R)).normalize();
   if(waiting||relock){
     focusTurn=null;anchor(camera.quaternion);oldAngle=a;relock=false;
     if(waiting){
       clearTimeout(standby);waiting=false;tracking=true;manualOnly=false;
       keepMotion(true);motionUI();guide('Move your phone to look around');reveal();
     }
   }
   head.copy(basis).multiply(sample).multiply(level);wake();
 }
 function motionEnabled(){
   try{return sessionStorage.getItem('invocations.motion')==='on'}catch{return false}
 }
 function keepMotion(on){
   try{if(on)sessionStorage.setItem('invocations.motion','on');else sessionStorage.removeItem('invocations.motion')}catch{}
 }
 function motionUI(){
   motion.setAttribute('aria-pressed',String(tracking));
   motion.querySelector('span').textContent=waiting?'Cancel':tracking?'Motion on':'Enable motion';
   motion.setAttribute('aria-label',waiting?'Cancel motion request':tracking?'Turn off motion':'Enable motion');
 }
 function endMotion(){
   id++;clearTimeout(standby);clearTimeout(rotationTimer);removeEventListener('deviceorientation',track);
   if(tracking){focusTurn=null;angle.setFromQuaternion(camera.quaternion,'YXZ');yaw=angle.y;pitch=angle.x}
   rotating=waiting=tracking=relock=false;motionUI();reveal();wake();
 }
 motion.hidden=!mobile||!isSecureContext||!window.DeviceOrientationEvent;
 motionUI();
 function manualView(){
   manualOnly=true;keepMotion(false);
   endMotion();
   guide(manualHint);
 }
 async function startMotion(resume=false){
   if(!active||waiting||tracking||motion.hidden)return;
   const O=window.DeviceOrientationEvent;
   waiting=true;motionUI();reveal();guide(resume?'Connecting to your phone…':'Allow motion to look around.');
   const job=++id;
   // Keep touch interaction live even if a WebView never answers the prompt.
   const fallback=(why='No motion detected. Drag to look or try again.')=>{
     if(!active||!waiting||job!==id)return;
     manualView();guide(why);
   };
   standby=setTimeout(fallback,30000);
   try{
     const permission=!resume&&typeof O.requestPermission==='function'?await O.requestPermission():'granted';
     if(job!==id||!active)return;
     if(permission!=='granted'){fallback('Motion access is off. Allow it in your browser or drag to look.');return}
     clearTimeout(standby);
     standby=setTimeout(fallback,resume?2200:4600);
     addEventListener('deviceorientation',track);
   }catch{fallback('Motion is unavailable. Open in Safari or drag to look.')}
 }
 motion.onclick=()=>{if(waiting||tracking)manualView();else startMotion()};
 function look(x,y){
   interruptTurn();
   yaw+=x;pitch=clamp(pitch+y,-Math.PI*.497,Math.PI*.497);wake();
 }
 function travel(step){
   interruptTurn();
   forward.set(0,0,-1).applyQuaternion(camera.quaternion);
   goal.addScaledVector(forward,step).clampLength(0,1.44);wake();
 }
 const gap=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 let press=null,moved=false;
 $('still').onpointerdown=e=>{if(!lost&&e.button===0&&e.isPrimary)press={id:e.pointerId,x:e.clientX,y:e.clientY}};
 function startPoint(e,pt){
   pointers.set(e.pointerId,pt);
   pad.setPointerCapture(e.pointerId);if(pointers.size===1)moved=false;
   else moved=true;
 }
 // A drag starting on the number is still a normal drag. Capture on the pad
 // so a slight movement of the phone cannot carry the number out from under a tap.
 pad.onpointerdown=star.onpointerdown=e=>{
   if(e.button===0)startPoint(e,{x:e.clientX,y:e.clientY,star:e.currentTarget===star});
 };
 window.addEventListener('pointermove',e=>{
   if(!started||about.open||lost)return;
   if(!active&&amount===0&&e.pointerType==='mouse'&&!still.matches)aim.set(e.clientX/w*2-1,e.clientY/h*2-1);
   if(press&&e.pointerId===press.id){
     const dx=e.clientX-press.x,dy=e.clientY-press.y;
     if(e.pointerType!=='mouse'&&Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>6){press=null;return}
     if(Math.hypot(dx,dy)>9){const a=press;press=null;enter();startPoint(e,a);moved=true}
   }
   if(!active||!pointers.has(e.pointerId))return;
   const prev=pointers.get(e.pointerId),d=pointers.size===2?gap():0;
   const dx=e.clientX-prev.x,dy=e.clientY-prev.y;
   // A finger can settle a few pixels without turning a tap into a drag.
   if(!moved&&Math.hypot(dx,dy)<(e.pointerType==='mouse'?4:9))return;
   moved=true;
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pointers.size===2){travel((gap()-d)*.006);return}
   const k=2.06/Math.max(340,Math.min(w,h));
   look(dx*k,dy*k);
   if(audio)brushSound.paper(audioSource.position,0);
 },{passive:true});
 function lift(e){
   if(press?.id===e.pointerId){press=null;if(e.type==='pointerup'&&!active)enter();return}
   const start=pointers.get(e.pointerId);
   if(!pointers.delete(e.pointerId)||!active)return;
   wake();
   if(!moved&&e.type==='pointerup'){
     if(start.star){trail.follow();return}
     const rect=canvas.getBoundingClientRect();
     const point=nine.pick(camera,e.clientX-rect.left,e.clientY-rect.top,rect.width,rect.height,e.pointerType==='mouse'?14:24);
     if(point)face(point);
     else if(visit.classList.contains('quiet'))reveal();
     else{quiet(true);clearTimeout(idle);if(!tracking)idle=setTimeout(()=>quiet(false),6500)}
   }
 }
 ['pointerup','pointercancel'].forEach(k=>window.addEventListener(k,lift));
 pad.addEventListener('lostpointercapture',lift);
 pad.addEventListener('wheel',e=>{if(!active||e.ctrlKey)return;e.preventDefault();travel(clamp(-e.deltaY*(e.deltaMode?.044:.0028),-.45,.45))},{passive:false});
 window.addEventListener('keydown',e=>{
   if(!active)return;
   reveal();
   if(e.key==='Tab'){
     const order=[pad,...visit.querySelectorAll('button:not([hidden])')].filter(x=>!x.disabled),delta=e.shiftKey?-1:1;
     const j=order.indexOf(document.activeElement);e.preventDefault();order[(j+delta+order.length)%order.length].focus();return
   }
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.key==='Enter'&&e.target===pad){e.preventDefault();face(nine.source);return}
   const keys={ArrowRight:()=>look(-.125,0),ArrowLeft:()=>look(.125,0),ArrowUp:()=>look(0,.1),ArrowDown:()=>look(0,-.1),Escape:leave,Home:center,'+':()=>travel(.18),'=':()=>travel(.18),'-':()=>travel(-.18),w:()=>travel(.18),s:()=>travel(-.18)};
   if(Object.hasOwn(keys,e.key)){e.preventDefault();keys[e.key]()}
 });
 D.addEventListener('visibilitychange',()=>{if(audio)brushSound.pause(D.hidden);relock=tracking;updated=last=hazeAt=-1;wake()});
 setInterval(()=>{if(still.matches&&!D.hidden){updated=-1;wake()}},60000);
 addEventListener('pagehide',leave);
 D.documentElement.addEventListener('pointerleave',()=>aim.set(0,0));
 addEventListener('scroll',()=>{if(!active){measure();wake()}},{passive:true});
 still.addEventListener('change',()=>{
   if(still.matches&&(tracking||waiting))manualView();
   wake();
 });
 about.addEventListener('close',()=>{last=-1;wake()});
 new ResizeObserver(size).observe(canvas);new ResizeObserver(size).observe($('still'));
 size();
}
openSky().catch(e=>{console.error(e);fallback()});
