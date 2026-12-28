// Two atmospheric depths and soft mist from the exhibition, without the collector scene.
import * as T from './shared/lib/three.module.min.js';
const A=self.Astronomy;
const R=Math.PI/180,LAT=13.7563,LON=100.5018;               // Bangkok
const wrap=x=>((x+180)%360+360)%360-180, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};

function horizon(ra,dec,gst){const h=(gst*15+LON-ra)*R,d=dec*R,f=LAT*R;const alt=Math.asin(Math.sin(f)*Math.sin(d)+Math.cos(f)*Math.cos(d)*Math.cos(h));
 const az=Math.atan2(-Math.cos(d)*Math.sin(h),Math.sin(d)*Math.cos(f)-Math.cos(d)*Math.cos(h)*Math.sin(f));return{alt:alt/R,az:(az/R+360)%360};}
function ofDate(body,time){const v=A.GeoVector(body,time,true),e=A.EquatorFromVector(A.RotateVector(A.Rotation_EQJ_EQD(time),v));return{ra:e.ra*15,dec:e.dec,km:e.dist*A.KM_PER_AU};}
const dir=o=>[-Math.sin(o.az*R)*Math.cos(o.alt*R),Math.sin(o.alt*R),Math.cos(o.az*R)*Math.cos(o.alt*R)];
function light(s){return{sun:dir(s.sun),day:smooth(-9,28,s.sun.alt),low:1-smooth(4,32,Math.abs(s.sun.alt)),moon:dir(s.moon),night:s.moon.lit*smooth(-6,25,s.moon.alt)*(1-smooth(-9,8,s.sun.alt))};}
const PERIOD=7200;const flowTime=date=>((+date/1000)%PERIOD+PERIOD)%PERIOD;                  // living motion runs on the clock, not on the visit

const fog = `in vec2 vU;out vec4 o;
uniform vec3 uCam,uL,uC,uTint;uniform mat4 uIV,uIP;uniform float uT,uA;uniform vec3 uW[11];
uniform vec3 uLow,uHigh,uGlow;uniform float uMist;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
// Domain-warped folds at two large radii and a participating medium throughout.
// All fields live in world coordinates, including the fine striations.
float layers(vec3 p){
 float f=0.,a=.53;
 for(int i=0;i<5;i++){
  f+=a*ns(p);
  p=mat3(.0,.8,.6,-.8,.36,-.48,-.6,-.48,.64)*p*2.075+vec3(1.,2.,4.);
  a*=.5;
 }
 return f;
}
float sphereExit(vec3 origin,vec3 rd,float radius){
 float b=dot(origin,rd);
 return sqrt(max(0.,b*b+radius*radius-dot(origin,origin)))-b;
}
vec3 stain(vec3 p,float shift){
 vec3 q=p*3.5+vec3(8.,4.,3.)+shift;
 float swell=layers(q*.73);
 float f=layers(q+vec3(1.,2.5,-.8)*swell);
 float fibre=layers(q*2.4+f*3.);
 float z=p.y-.34*p.x+.27*p.z+.27+.22*sin(p.z*4.6-p.x*2.5)+.9*(swell-.5)+.35*(f-.5)+.11*(fibre-.5);
 float g=abs(z);
 float billow=smoothstep(.23,.81,f*.59+fibre*.41);
 float dry=smoothstep(.14,.63,fibre);
 float edge=exp(-g*10.)*(.3+.7*dry);
 float streak=pow(.5+.5*sin(68.*z+1.6*fibre),5.)*exp(-g*6.)*dry;
 float veil=exp(-g*2.25)*billow;
 vec3 ink=mix(vec3(.19,.23,.36),vec3(.51,.48,.47),smoothstep(.15,.76,swell));
 vec3 mica=vec3(.76,.54,.29)*smoothstep(.34,.67,f);
 return ink*(.34*veil+.072*edge+.024*streak)+mica*(.081*edge+.075*streak);
}
void main(){
 vec4 v=uIP*vec4(vU*2.-1.,1.,1.);
 vec3 rd=normalize((uIV*vec4(v.xyz/v.w,0.)).xyz);
 if(uMist<.0001){o=vec4(uLow,1.);return;}
 vec3 drift=vec3(sin(uT*8.),.65*sin(uT*7.),cos(uT*8.));
 float sky=.5+.5*dot(rd,normalize(uL+vec3(.0,.3,0.)));
 vec3 s=mix(uLow,uHigh,clamp(layers(rd*1.51+7.)*.71+sky*.18,0.,1.));
 vec3 farPoint=(uCam+rd*sphereExit(uCam,rd,69.))/69.;
 vec3 midPoint=(uCam+rd*sphereExit(uCam,rd,32.))/32.;
 vec3 veil=stain(farPoint+drift*.04,2.)+stain(midPoint.yzx+drift*.067,7.)*.5;
 vec3 m=vec3(0.);
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 for(int i=0;i<18;i++){
   float t=.65+(float(i)+j)*1.15;
   vec3 p=uCam+rd*t;
   vec3 q=p*vec3(.125,.174,.139)+drift*.31;
   float a=ns(q);
   float b=ns(q*2.13+a*1.63);
   float ridge=abs(.32+sin(q.x-.6*q.z)*.39+q.y*.36-.4*a-.15*b);
   float ink=.22+.65*smoothstep(.27,.83,a*.56+.44*b)+exp(-ridge*8.)*1.3*b;
   float gl=0.;
   for(int k=0;k<11;k++){vec3 d=p-uW[k];gl+=1./(1.+dot(d,d)*1.18);}
   m+=ink*exp(-t*.071)*(uTint*(.29+.43*sky*sky)+uGlow*gl*1.74);
 }
 o=vec4(s+(veil*min(1.,uMist*175.)+m*uMist)*(.79+.24*uA),1.);
}
`;
const canvas=document.getElementById('charcoal'),still=matchMedia('(prefers-reduced-motion: reduce)');
const distant=Array.from(document.querySelectorAll('#depth img'));
const about=document.getElementById('story');
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const camera=new T.PerspectiveCamera(53,1,.05,200);
const uniforms={
  uLow:{value:V(4,5,9).multiplyScalar(1/255)},uHigh:{value:V(19,20,27).multiplyScalar(1/255)},
  uTint:{value:V(.57,.64,.80)},uGlow:{value:V(.28,.17,.085)},uMist:{value:.0064},
  uIV:{value:camera.matrixWorld},uIP:{value:camera.projectionMatrixInverse},uCam:{value:camera.position},
  uL:{value:V(0,1,0)},uT:{value:0},uA:{value:.9},
  uW:{value:[V(0,0,-3.3),V(-5,2,-10),V(6,-3,-12),V(12,1,-14),...Array.from({length:7},()=>V(0,0,55))]}
};
function sunlight(){
  const time=A.MakeTime(new Date()),gst=A.SiderealTime(time);
  const body=b=>{const v=ofDate(b,time);return horizon(v.ra,v.dec,gst)};
  const moon=body(A.Body.Moon);
  moon.lit=A.Illumination(A.Body.Moon,time).phase_fraction;
  const l=light({sun:body(A.Body.Sun),moon});
  const d=l.day+.02,n=(1-l.day)*(.25+l.night);
  const key=l.sun.map((v,i)=>i===1?Math.abs(v)*d+Math.abs(l.moon[i])*n+.12:v*d+l.moon[i]*n);
  uniforms.uL.value.fromArray(key).normalize();
  uniforms.uA.value=.62+.38*Math.max(l.day,l.night);
}
function start(){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});
  if(!gl)return;
  const renderer=new T.WebGLRenderer({canvas,context:gl});
  const plane=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const material=new T.ShaderMaterial({
    uniforms,glslVersion:T.GLSL3,depthTest:false,depthWrite:false,
    vertexShader:'out vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fog
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
  quad.frustumCulled=false;plane.add(quad);
  let raf=0,prev=-1,lastLight=-Infinity,tx=0,ty=0,x=0,y=0,lost=false,ok=true;
  const hide=()=>canvas.classList.remove('painted');
  renderer.debug.onShaderError=()=>{ok=false;hide()};
  function render(ms){
    raf=0;
    if(document.hidden||about.open||lost||!ok)return;
    if(prev<0||ms-prev>=65||still.matches){
      const dt=prev<0?0:Math.min(.12,(ms-prev)/1000);
      prev=ms;
      if(ms-lastLight>=60000){sunlight();lastLight=ms}
      const t=still.matches?0:ms*.001;
      x=still.matches?0:x+(tx-x)*(1-Math.exp(-dt*2.6));
      y=still.matches?0:y+(ty-y)*(1-Math.exp(-dt*2.6));
      camera.position.set(.13*x+.07*Math.sin(t/9),-.09*y+.055*Math.sin(t/8),.105*Math.sin(t/12));
      camera.rotation.set(.008*Math.sin(t/11),.01*Math.sin(t/13),0);
      camera.updateMatrixWorld();
      uniforms.uT.value=flowTime(new Date())/PERIOD*2*Math.PI+.05*Math.sin(t/24);
      renderer.render(plane,eye);
      if(ok)canvas.classList.add('painted');
      distant.forEach((el,i)=>{
        const z=[1,.65,.36][i];
        const a=z*(Math.sin(t/(9+i*2))*9-x*13),b=z*(Math.sin(t/(6+i*3))*7-y*9);
        el.style.translate=a.toFixed(2)+'px '+b.toFixed(2)+'px';
      });
    }
    if(!still.matches&&ok)raf=requestAnimationFrame(render);
  }
  function resume(){cancelAnimationFrame(raf);prev=-1;raf=requestAnimationFrame(render)}
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight,tall=w<=800||w<=h;
    if(!w||!h)return;
    const scale=Math.min(tall?.40:.48,Math.sqrt(253000/(w*h)));
    renderer.setSize(Math.ceil(w*scale),Math.ceil(h*scale),false);
    camera.fov=tall?79:52.65;
    camera.setViewOffset(w,h,tall?0:w*.21,h*(tall?.233:.011),w,h);
    resume();
  }
  new ResizeObserver(resize).observe(canvas);
  window.addEventListener('pointermove',e=>{tx=2*e.clientX/innerWidth-1;ty=2*e.clientY/innerHeight-1},{passive:true});
  const release=()=>{tx=ty=0};
  window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')release()});
  document.documentElement.addEventListener('pointerleave',release);
  document.addEventListener('visibilitychange',resume);
  about.addEventListener('close',resume);
  still.addEventListener('change',resume);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;hide()});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;resize()});
  resize();
}
if(!document.getElementById('visit'))start();
export {A,R,clamp,smooth,horizon,ofDate,flowTime,PERIOD,canvas,still,distant,about,V,camera,uniforms,sunlight,fog};
