import * as T from './lib/three.module.min.js';
const tau=Math.PI*2;
const ease=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
const V=value=>({value});
const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
const surface=`
 varying vec3 local,normalV,eye;
 void main(){
   local=position;
   normalV=normalMatrix*normal;
   vec4 v=modelViewMatrix*vec4(position,1.);
   eye=-v.xyz;gl_Position=projectionMatrix*v;
 }`;
const lacquer=`
 varying vec3 local,normalV,eye;
 uniform sampler2D grain,stamp;
 uniform float heat,clock,stampOn;
 float ink(vec3 p){
   vec2 i=floor(p.xy),t=fract(p.xy);
   vec2 q=i+t*t*(3.-2.*t)+floor(p.z)*vec2(57.,17.);
   vec2 n=texture2D(grain,(q+.5)/256.).rg;
   float z=fract(p.z);return mix(n.x,n.y,z*z*(3.-2.*z));
 }
 void main(){
   vec3 n=normalize(normalV),v=normalize(eye),p=normalize(local);
   float edge=1.-abs(dot(n,v)),lat=abs(p.y);
   float haze=ink(p*3.3);
   float swirl=ink(p*9.+haze*3.);
   float fleck=ink(p*47.+swirl*2.);
   float coarse=ink(p*114.+2.3*fleck);
   float dust=texture2D(grain,p.xy*1.61+p.z*.2).b;
   float stone=.32*haze+.37*swirl+.20*fleck+.11*coarse;
   vec3 l=normalize(vec3(-.73,.9,.24));
   float diffuse=max(dot(l,n),0.);
   float shine=pow(max(dot(n,normalize(v+l)),0.),16.);
   float rim=pow(edge,2.)*(.30+1.45*diffuse);
   vec3 color=vec3(.032,.029,.042)+vec3(.15,.145,.15)*(diffuse*.53+shine)*(.18+stone);
   color+=vec3(.24,.18,.13)*max(0.,stone-.42)*(.35+diffuse*.7);
   vec3 gold=mix(vec3(.69,.29,.075),vec3(1.,.86,.53),.28+.7*fleck);
   float tide=p.y+.18*p.x+.065*p.z+.16*(swirl-.5)+.055*(fleck-.5);
   float goldleaf=smoothstep(.45,.78,stone+.35*(dust-.5));
   float veining=exp(-abs(tide-.33)*26.)+.63*exp(-abs(tide+.45)*35.);
   color+=gold*(.2+.8*diffuse)*(.17+1.6*veining)*goldleaf;
   color+=gold*rim*(.25+.9*stone)+vec3(.38,.42,.5)*pow(edge,4.)*(1.-diffuse);
   float line=abs(lat-.005-.005*coarse);
   float seam=(1.-smoothstep(.002,.009,line))*(.32+.78*dust+heat);
   float etch=(1.-smoothstep(.0,.0032,abs(lat-.026)))*(.15+.65*dust);
   float spark=pow(max(0.,dot(normalize(p.xz),vec2(sin(clock*1.3),cos(clock*1.3)))),18.);
   color+=gold*((seam+etch)*(.64+.24*swirl+spark)+exp(-lat*25.)*(.085+heat*.64));
   color+=vec3(1.,.79,.42)*pow(edge,6.)*(.35+diffuse);
   if(!gl_FrontFacing)color=gold*(.22+heat*.95)*(.4+stone+2.*exp(-lat*10.));
   if(p.z>.93&&stampOn>.0){
     vec2 uv=p.xy*2.02+.5;
     if(min(uv.x,uv.y)>.0&&max(uv.x,uv.y)<1.){
       vec4 seal=texture2D(stamp,uv);
       color=mix(color,seal.rgb*(.85+.25*coarse)+shine*.09,seal.a*stampOn*smoothstep(.12,.36,seal.r));
     }
   }
   color+=vec3((dust-.5)*.032);
   gl_FragColor=vec4(color,1.);
 }`;

// A quiet corona behind the shell. Its size responds to the separation.
const halo=`
 varying vec2 coord;uniform float heat,pulse,part,clock;
 void main(){
   vec2 q=coord;float d=length(q);
   float phi=atan(q.y,q.x);
   float haze=.78+.09*sin(6.*phi+clock*.65)+.13*cos(13.*phi-clock*.4);
   float a=exp(-d*d*.55)*(.10+.18*heat)*haze;
   a+=exp(-abs(d-1.)*10.)*.14*haze*(1.-part);
   a+=pulse*(.56*exp(-d*d*2.4)+.32*exp(-d*4.));
   a*=1.-smoothstep(.86,1.,part);
   gl_FragColor=vec4(mix(vec3(.85,.46,.21),vec3(1.,.8,.54),pulse),a);
 }`;
const pointFragment=`
 varying vec4 fire;
 void main(){
   vec2 p=gl_PointCoord-.5;float r=dot(p,p);
   float a=exp(-r*22.)+.53*exp(-r*75.);
   gl_FragColor=vec4(fire.rgb,fire.a*a);
 }`;
// The bright bead and the spacing of the other 27 beads come from the
// determinative stars at assignment. The track itself is an artistic orbit.
const necklace=`
 uniform float clock,motion,heat,part,px,shine,spin;
 attribute vec3 seed;
 varying vec4 fire;
 void main(){
   float a=position.x+spin+motion*3.9+clock*.043*(1.+seed.y*.22*(1.-step(.999,seed.z)));
   float r=position.y+part*(1.4+seed.z*1.7);
   vec3 p=vec3(r*sin(a),position.z+.045*sin(a*2.+clock*.35),r*cos(a));
   p.y+=part*(seed.x-.5)*1.5;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   float star=step(.999,seed.z);
   float picked=step(1.5,seed.z);
   gl_PointSize=px*(1.1+2.1*seed.x+star*3.+picked*(5.+9.*heat));
   float light=.55+.45*sin(seed.y*40.+clock*.61+a);
   fire=vec4(mix(vec3(.93,.54,.24),vec3(1.,.91,.68),seed.y),
     (.07+.32*light+.55*star+picked*shine)*(1.-part));
 }`;

function texture(random){
 const data=new Uint8Array(256*256*4);
 for(let i=0;i<data.length;i+=4){data[i]=random()*255;data[i+2]=random()*255;data[i+3]=255;}
 for(let i=0;i<65536;i++)data[4*i+1]=data[4*((i+57+17*256)%65536)];
 const t=new T.DataTexture(data,256,256);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
 return t;
}
function mansions(sky,random){
 const {stars,moon}=sky,beads=[],verts=[];
 // Angular distance relative to the Moon's mansion. Declination lifts the thread.
 const theta=i=>(stars[i].ra-stars[moon.lodge.i].ra)*Math.PI/180;
 for(let j=0;j<28;j++){
   verts.push(theta(j),1.42,stars[j].dec*.004);
   beads.push(random(),random(),j===moon.lodge.i?2:1);
 }
 for(let j=0;j<4400;j++){
   const a=random()*tau;
   let r=j<2100?1.42:1.46+.27*Math.cos(a+.41);
   const width=j<1800?.002:.065*(.5+.5*Math.sin(3*a));
   verts.push(a,r+width*(random()-.5),width*(random()-.5)+(j<2100?0:.24*Math.sin(a+.5)));
   beads.push(random(),random(),random()*.98);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 g.setAttribute('seed',new T.Float32BufferAttribute(beads,3));
 return g;
}
// The only object here is a closed, hand-turnable sphere.
export function createMoon({sky,small,reduced,invalidate}){
 let seed=(Math.floor(+sky.date/1000)%2147483646)+1;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const stage=new T.Scene(),lens=new T.PerspectiveCamera(small ? 41 : 46,1,.05,60);
 const U={heat:V(0),part:V(0),pulse:V(0),clock:V(0),motion:V(0),px:V(1),shine:V(1),spin:V(0),stampOn:V(0),
   stamp:V(null),grain:V(texture(random))};
 U.stamp.value=new T.TextureLoader().load(new URL('./seal-192.png',import.meta.url).href,()=>{
   U.stampOn.value=1;invalidate();
 });
 const skin=new T.ShaderMaterial({uniforms:U,vertexShader:surface,fragmentShader:lacquer});
 const shell=new T.Mesh(new T.SphereGeometry(1,112,56),skin);
 const corona=new T.Mesh(new T.PlaneGeometry(9,9),new T.ShaderMaterial({...add,uniforms:U,
    vertexShader:'varying vec2 coord;void main(){coord=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:halo}));
 corona.renderOrder=-10;corona.position.z=-1.1;
 const beads=new T.Points(mansions(sky,random),new T.ShaderMaterial({...add,uniforms:U,vertexShader:necklace,fragmentShader:pointFragment}));
 beads.frustumCulled=false;
 stage.add(shell,corona,beads);
 let t=0,angle=0,goal=0,press=0,active=false;
 return {
   turn(dx,down){if(reduced())return;goal+=dx;active=down},
   draw(renderer,dt){
     if(!reduced())t+=dt;
     angle+=(goal-angle)*(1-Math.exp(-dt*14));
     if(!active)goal*=Math.exp(-dt*2.8);
     const {width,height}=renderer.domElement;
     lens.aspect=width/height;
     lens.fov=Math.max(small ? 41 : 46,2*Math.atan(.316/lens.aspect)*180/Math.PI);
     lens.position.z=5.55;lens.updateProjectionMatrix();
     U.px.value=renderer.getPixelRatio()*Math.min(1.28,Math.max(.95,height/renderer.getPixelRatio()/810));
     U.clock.value=t;
     press+=((active?1:0)-press)*(1-Math.exp(-dt*7));
     U.heat.value=.20*press;U.spin.value=angle*.4;
     U.shine.value=.7+.29*Math.sin(t*1.4);
     const orbit=.068*Math.sin(t*.51);
     shell.rotation.set(-.11+orbit,angle+orbit,.215+.036*Math.sin(t*.57),'ZXY');
     shell.position.y=.023*Math.sin(t*.94);
     shell.scale.setScalar(1-.055*press);
     beads.rotation.set(-.25+.085*Math.cos(t*.45),0,.30,'ZXY');
     renderer.render(stage,lens);
   }
 };
}
