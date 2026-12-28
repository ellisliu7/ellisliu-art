import * as T from './lib/three.module.min.js';
const R=Math.PI/180,LAT=13.7563,LON=100.5018;               // Bangkok
function horizon(ra,dec,gst){const h=(gst*15+LON-ra)*R,d=dec*R,f=LAT*R;const alt=Math.asin(Math.sin(f)*Math.sin(d)+Math.cos(f)*Math.cos(d)*Math.cos(h));
 const az=Math.atan2(-Math.cos(d)*Math.sin(h),Math.sin(d)*Math.cos(f)-Math.cos(d)*Math.cos(h)*Math.sin(f));return{alt:alt/R,az:(az/R+360)%360};}
// Two depths, with one small public impression of Healing.
const vertex = `
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
const varnish=`
 varying vec2 vUv;
 uniform float elapsed,phase,bearing,twist,moonLight;
 
float lSeed(vec2 p) {
  vec3 r=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
  r+=dot(r,r.yzx+19.19);
  return fract((r.x+r.y)*r.z);
}
float lSilk(vec2 xy) {
  vec2 cell=floor(xy), f=fract(xy);
  f=f*f*(3.-2.*f);
  return mix(mix(lSeed(cell),lSeed(cell+vec2(1,0)),f.x),
             mix(lSeed(cell+vec2(0,1)),lSeed(cell+1.),f.x),f.y);
}
// Premultiplied colour. The translucent atmosphere does not darken the stars.
vec4 lMoon(vec2 q,float px,float phase,float azimuth,float clock) {
  float d=length(q);
  if(d>1.85) return vec4(0.);
  float lit=.5-.5*cos(phase);
  vec2 axis=normalize(vec2(sin(phase),.49-.26*cos(azimuth)));
  vec2 dir=q/max(d,.0001);
  float lobe=clamp(.5+.5*dot(axis,dir),0.,1.);
  vec3 amber=vec3(.94,.63,.31);
  vec3 silk=vec3(1.,.86,.59);
  float halo=(exp(-abs(d-1.)*18.)*.099+exp(-abs(d-1.)*3.9)*.065)
             *pow(lobe,3.)*(.57+.43*lit)*(1.-smoothstep(1.37,1.85,d));
  vec3 glow=halo*mix(amber,silk,.57);
  if(d>1.+px) return vec4(glow,0.);
  float z=sqrt(max(0.,1.-d*d));
  vec3 n=vec3(q,z);
  float lightZ=-cos(phase);
  vec3 light=vec3(axis*abs(sin(phase)),lightZ);
  float diffuse=max(dot(n,light),0.);
  float glaze=pow(max(0.,dot(n,normalize(light+vec3(.0,.07,1.)))),21.);
  // With the tilt, the grain and the mark of the two lacquer halves move
  // across the same surface. They never swim independently of one another.
  float roll=.255+.026*sin(clock*.39);
  float pitch=.133+.062*sin(clock*.48);
  float spin=twist+.29*sin(clock*.231);
  vec3 v=n;
  v.xy=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*v.xy;
  v.yz=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*v.yz;
  v.xz=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*v.xz;
  vec2 u=v.xy+vec2(.17,-.14)*v.z;
  float cloud=lSilk(3.3*u+6.21);
  float swirl=lSilk(vec2(6.6,10.7)*u+2.1*cloud);
  float veins=lSilk(24.*u+3.1*swirl);
  float grain=lSilk(78.*u+1.1*veins);
  float grit=lSilk(190.*u);
  float stone=.26*cloud+.35*swirl+.22*veins+.12*grain+.05*grit;
  float copper=smoothstep(.511,.789,stone+.22*(grain-.5)+.13*(grit-.5));
  vec3 gold=mix(amber,silk,.21+.74*veins);
  vec3 shell=vec3(.016,.015,.025)+vec3(.034,.036,.045)*stone;
  shell+=vec3(.12,.116,.123)*(.18+.82*stone)*(.58*diffuse+.61*glaze)*(.7+.3*lit);
  shell+=vec3(.068,.048,.03)*max(0.,stone-.39);
  float tide=v.y+.091*v.x+.074*v.z+.154*(swirl-.5)+.048*(veins-.5);
  float islands=exp(-abs(tide-.322)*22.)+.81*exp(-abs(tide+.451)*31.);
  float scatter=copper*(.14+.95*diffuse)*(.14+.98*islands);
  float seam=abs(v.y+.005*(veins-.5)+.003*(grain-.5));
  float width=max(px*.8,.004);
  float cut=(1.-smoothstep(.0,width+.005,seam))*(.31+.48*grain+.41*veins)
            +.18*(1.-smoothstep(.0,width,abs(seam-.019)));
  float glitter=exp(-55.*pow(abs(v.x-.73*sin(clock*.54+.78)),2.));
  float suture=(.28+.53*diffuse+glitter)*cut*min(1.,.014/width);
  float edge=1.-z;
  float chalk=exp(-max(0.,1.-d)*75.)*pow(lobe,2.5);
  float rim=(.066+.93*lobe*lobe)*pow(edge,2.6)*(.29+1.1*stone);
  shell+=gold*(scatter+suture+rim+.039*exp(-seam*22.))*1.0000;
  shell+=silk*chalk*(.28+.32*grain);
  shell+=vec3(.16,.144,.156)*pow(edge,4.)*(1.-lobe);
  float a=1.-smoothstep(1.-px,1.+px,d);
  return vec4(shell*a+glow*(1.-a),a);
}

 void main(){
   vec2 q=(vUv-.5)*3.74;
   gl_FragColor=lMoon(q,max(.00075,fwidth(q.x)),phase,bearing,elapsed)*moonLight;
 }
`;
const pigment=`
 varying vec2 vUv;
 uniform sampler2D paint;
 uniform float elapsed,phase,twist,awakening;
 uniform vec2 glance;
 float heightAt(vec2 p){
   vec4 c=texture2D(paint,p);
   return c.a*(.36+.64*c.g);
 }
 void main(){
   vec2 q=vUv;
   vec4 ink=texture2D(paint,q);
   if(ink.a<.003)discard;
   // Raking light follows the ridges of the photographed pigment.
   vec2 e=vec2(2./446.,2./768.);
   vec2 slope=vec2(heightAt(q-vec2(e.x,0.))-heightAt(q+vec2(e.x,0.)),
              heightAt(q-vec2(0.,e.y))-heightAt(q+vec2(0.,e.y)));
   vec3 n=normalize(vec3(slope*1.54,1.));
   vec3 key=normalize(vec3(-.56+.22*glance.x+.11*sin(elapsed*.38)+.18*sin(twist),
                          .58-.17*glance.y,.67));
   float lit=smoothstep(-.42,.95,dot(n,key));
   float lum=dot(ink.rgb,vec3(.3,.59,.11));
   float crest=fract(elapsed*.092+phase*.19-(1.-q.y+.1*q.x)*.68+.15)-.5;
   float vein=exp(-crest*crest*147.);
   float tide=sin(elapsed*.72+phase-5.*q.y+2.*q.x);
   vec3 gold=ink.rgb*vec3(1.04,.88,.69)*(.67+.40*smoothstep(.30,.82,lum));
   gold*=mix(vec3(.41,.34,.28),vec3(1.10,1.09,1.1),lit);
   gold*=.94+(.029+.055*awakening)*tide+(.085+.17*awakening)*vein;
   float glint=pow(max(dot(n,normalize(key+vec3(0.,0.,1.))),0.),17.);
   gold+=vec3(1.,.81,.48)*glint*(.08+(.14+.26*awakening)*vein);
   gl_FragColor=vec4(gold*ink.a,ink.a);
 }
`;
export function createMoon({sky,reduced,image}){
 const stage=new T.Scene(),eye=new T.OrthographicCamera(0,1,1,0,.01,30);
 eye.position.z=10;
 const paint=new T.Texture(image);
 paint.needsUpdate=true;
 const u={moonLight:{value:.92},awakening:{value:.38},paint:{value:paint},elapsed:{value:0},phase:{value:0},bearing:{value:0},twist:{value:0},glance:{value:new T.Vector2()}};
 const plane=(fragmentShader,z)=>{
   const m=new T.Mesh(new T.PlaneGeometry(),new T.ShaderMaterial({
     uniforms:u,transparent:true,premultipliedAlpha:true,depthWrite:false,
     vertexShader:vertex,fragmentShader
   }));
   m.position.z=z;stage.add(m);return m;
 };
 const orb=plane(varnish,0),work=plane(pigment,2);
 const constellation=new T.BufferGeometry();
 const coords=new T.BufferAttribute(new Float32Array(28*3),3);
 constellation.setAttribute('position',coords);
 const lights=new T.Points(constellation,new T.PointsMaterial({
   sizeAttenuation:false,transparent:true,opacity:.32,color:0xf3d7a6,depthWrite:false
 }));
 lights.frustumCulled=false;
 stage.add(lights);
 let t=0,angle=0,goal=0,active=false,tx=0,ty=0,next=0;
 let x,y,r,gx,gy,scale;
 function orient(now){
   const s=next===0?sky:SKY.sky(new Date(now));
   const moon=s.moon;
   u.phase.value=Astronomy.MoonPhase(s.date)*R;
   u.bearing.value=horizon(moon.ra,moon.dec,Astronomy.SiderealTime(s.date)).az*R;
   s.stars.forEach((star,i)=>{
     const a=(star.ra-s.stars[moon.lodge.i].ra)*R;
     coords.setXYZ(i,1.34*Math.sin(a),star.dec*.004+.32*Math.cos(a),0);
   });
   coords.needsUpdate=true;
   next=now+60000;
 }
 const satellite=document.querySelector('#still i');
 return {
   resize(w,h){
     eye.right=w;eye.top=h;eye.updateProjectionMatrix();
     x=satellite.offsetLeft;y=h-satellite.offsetTop;r=satellite.offsetHeight*.5;
     gx=image.offsetLeft;gy=h-image.offsetTop;
     orb.scale.set(3.74*r,3.74*r,1);work.scale.set(image.offsetWidth,image.offsetHeight,1);
     lights.scale.set(r,r,1);lights.material.size=Math.min(1.32,r*.022);
     scale=Math.min(1,h/640);
   },
   look(px,py){tx=px;ty=py},
   turn(dx,down){if(reduced())return;goal+=dx;active=down},
   draw(renderer,dt){
     const now=Date.now();
     if(now>=next)orient(now);
     const still=reduced();
     if(!still)t+=dt;
     angle=still?0:angle+(goal-angle)*(1-Math.exp(-dt*14));
     if(!active)goal*=Math.exp(-dt*2.8);
     const g=u.glance.value,k=1-Math.exp(-dt*3.8);
     if(still)g.set(0,0);else g.set(g.x+(tx-g.x)*k,g.y+(ty-g.y)*k);
     const time=still?0:t;
     u.elapsed.value=time;u.twist.value=angle;
     orb.position.set(x+scale*(3.1*Math.sin(time*.27)-2*g.x),y+scale*(4.8*Math.sin(time*.46)+1.8*g.y),0);
     lights.position.copy(orb.position);lights.position.z=-.1;
     lights.rotation.z=.26+.02*Math.sin(time*.39);
     work.position.set(gx+scale*(1.8*Math.sin(time*.29)-7*g.x+6*Math.sin(angle)),gy+scale*(2.4*Math.sin(time*.32)+4*g.y),2);
     renderer.render(stage,eye);
   }
 };
}

export {vertex,pigment,varnish};
