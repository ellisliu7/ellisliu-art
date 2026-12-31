// Viewing studies. Bearings and depths are a hanging, never birth data or sale inventory.
import * as T from './shared/lib/three.module.min.js';
const rad=Math.PI/180;
const smooth=T.MathUtils.smoothstep;
const clamp=T.MathUtils.clamp;
const mix=T.MathUtils.lerp;
// First row wraps the threshold. The dense centre of the second row faces the first
// across the room. The remaining strokes lead into the upper and lower sky.
// key, azimuth, altitude, depth, height, tilt, roll, light, phase of emergence
const places=[
 ['bend',    0,   0,  3.3, 0,     0,  0,1.00,0],
 ['arc',   -29, 7.5,  7.9, 3.03, 22, -5, .95,1],
 ['coil',   30,  -8,  8.5, 3.40,-20,  6, .94,2],
 ['loop',  108,   1,  6.4, 3.36, 12, -7,1.03,4],
 ['field', 163,   3,  7.2, 3.82, -5,  1, .87,6],
 ['fold', -137,  -9,  7.1, 4.16,-14,  3,1.08,5],
 ['knot',  -78,  17,  8.0, 3.50, 13, -6, .94,7],
 ['branch', 59,  56,  6.8, 4.04, -8,  5,1.10,8],
 ['ring',  -26, -49,  6.6, 3.14, 14,  4, .97,9]
];
const vx=`
varying vec2 vUv;
uniform sampler2D paint;
void main(){
  vUv=uv;
  vec4 ink=texture2D(paint,uv);
  vec3 p=position;
  p.z+=ink.a*(.016+.055*ink.g);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
// Grazing light from the exhibition study. The film supplies both colour and
// coverage. Shadows quiet the broad wash. No gold is added outside the mark.
const fs=`
varying vec2 vUv;
uniform sampler2D paint;
uniform float time, phase, wake, angle, focus, opacity, seed, wash;
uniform vec2 light;
float relief(vec2 q){
  vec4 ink=texture2D(paint,q);
  return ink.a*(.32+.68*ink.g);
}
void main(){
 vec2 q=vUv;
 vec4 a=texture2D(paint,q,1.18*(1.-focus));
 if(a.a<.004)discard;
 vec2 ex=vec2(.0039,0.),ey=vec2(0.,.0028);
 vec2 grad=vec2(relief(q-ex)-relief(q+ex),relief(q-ey)-relief(q+ey));
 vec3 n=normalize(vec3(1.38*grad,1.));
 vec3 lamp=normalize(vec3(-.52+.22*light.x+.27*sin(angle)+.12*sin(time*.30+seed),.55+.20*light.y,.69));
 float lit=smoothstep(-.42,.98,dot(n,lamp));
 float grain=dot(a.rgb,vec3(.28,.63,.09));
 float crest=fract(.074*time+phase*.19-(1.-q.y+.17*q.x)*.71+.19*seed+.11*grain)-.5;
 float vein=exp(-crest*crest*126.);
 float tide=sin(.58*time+phase-5.*q.y+2.*q.x+seed);
 vec3 gold=a.rgb*vec3(1.025,.954,.87)*(.72+.36*smoothstep(.25,.81,grain));
 gold*=mix(vec3(.39,.33,.26),vec3(1.12,1.10,1.10),lit);
 gold*=.945+(.04+.04*wake)*tide+(.126+.17*wake)*vein;
 float spec=pow(max(dot(n,normalize(lamp+vec3(0.,0.,1.))),0.),20.);
 gold+=vec3(1.,.83,.53)*spec*(.087+.36*vein);
 float recess=(1.-smoothstep(.09,.37,length((q-.5)*vec2(.85,1.))))*(1.-smoothstep(.03,.4,length(grad)));
 gold*=1.-.29*wash*recess;
 // Exclude colour leaking past the transparent margin when a lower
 // mip level is in use. All nine extracts have a clear two texel rim.
 vec2 rim=min(q,1.-q)*vec2(406.,574.);
 float alpha=a.a*opacity*smoothstep(.15,2.,min(rim.x,rim.y));
 gl_FragColor=vec4(gold*alpha,alpha);
}`;
export function hang({room,uniforms,sky,wake}){
 const geometry=new T.PlaneGeometry(1,1,68,96);
 const v=new T.Vector3(),beam=new T.Vector3(),spin=new T.Euler(0,0,0,'YXZ');
 const glint={value:new T.Vector2()};
 const loader=new T.TextureLoader();
 const works=places.map(([key,az,el,d,h,a,b,light,day],i)=>{
   const vars={paint:{value:null},time:sky.elapsed,phase:sky.phase,wake:sky.awakening,light:glint,
     seed:{value:1.763*i},wash:{value:key==='field'?1:0},angle:{value:0},opacity:{value:0},focus:{value:0}};
   const mat=new T.ShaderMaterial({uniforms:vars,transparent:true,premultipliedAlpha:true,side:T.DoubleSide,
     depthWrite:false,vertexShader:vx,fragmentShader:fs});
   mat.forceSinglePass=true;
   const p=new T.Mesh(geometry,mat);
   p.visible=false;
   p.name=key;
   room.add(p);
   const art={key,p,vars,az,el,d,h,a,b,light,day,ready:false,rise:0};
   return art;
 });
 let requested=false;
 function load(){
   if(requested)return;
   requested=true;
   for(const art of works){
     if(art.ready)continue;
     loader.load('./art/'+art.key+'.webp',m=>{
       art.vars.paint.value=m;art.ready=true;wake();
     },undefined,()=>{requested=false});
   }
 }
 // Sample each web painting once. Keep the raised ink, not the transparent
 // corners of the sheet. No canvas readback or picking work in the render loop.
 const cols=68,rows=96;
 function footprint(image){
   const mask=document.createElement('canvas');
   mask.width=cols;mask.height=rows;
   const ctx=mask.getContext('2d',{willReadFrequently:true});
   if(!ctx)return [];
   ctx.drawImage(image,0,0,cols,rows);
   const data=ctx.getImageData(0,0,cols,rows).data,points=[];
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
     const j=4*(x+y*cols),a=data[j+3]/255;
     if(a>.085)points.push((x+.5)/cols-.5,.5-(y+.5)/rows,a*(.016+.055*data[j+1]/255));
   }
   return new Float32Array(points);
 }
 function pick(camera,x,y,width,height,radius){
   const view=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   const clip=new T.Matrix4(),q=new T.Vector4();
   let hit=null,best=radius*radius;
   for(const work of works){
     const {p,vars}=work;
     if(!p.visible||vars.opacity.value<.04)continue;
     clip.multiplyMatrices(view,p.matrixWorld);
     q.set(0,0,0,1).applyMatrix4(clip);
     if(q.w<=0)continue;
     const dx=(1+q.x/q.w)*width*.5-x,dy=(1-q.y/q.w)*height*.5-y;
     const extent=p.scale.y*camera.projectionMatrix.elements[5]*height*.5/q.w;
     if(Math.hypot(dx,dy)>extent+radius)continue;
     // The open heart of a stroke is a natural place to touch, too.
     if(dx*dx+dy*dy<Math.min(best,Math.pow(.13*extent,2))){
       hit=p.position;best=dx*dx+dy*dy;
     }
     if(!work.ink){
       try{work.ink=footprint(vars.paint.value.image)}
       catch{work.ink=[]} // Some privacy modes disable pixel reads. The centre still works.
     }
     const ink=work.ink;
     for(let i=0;i<ink.length;i+=3){
       q.set(ink[i],ink[i+1],ink[i+2],1).applyMatrix4(clip);
       if(q.w<=0)continue;
       const sx=(1+q.x/q.w)*width*.5-x,sy=(1-q.y/q.w)*height*.5-y;
       const d=sx*sx+sy*sy;
       if(d<best){hit=p.position;best=d}
     }
   }
   return hit;
 }
 let nearest=null;
 function show({camera,t,f,short,dt,calm,scale,origin}){
   const hero=works[0];
   if(!hero.ready||f<=0){for(const {p} of works)p.visible=false;nearest=null;return 0}
   const strength=sky.awakening.value;
   camera.getWorldDirection(beam);
   glint.value.set(uniforms.uL.value.x,uniforms.uL.value.y);
   let best=-1;
   for(const [i,w] of works.entries()){
     const {p,vars,az,el,d,h,a,b,light,day}=w;
     if(!w.ready)continue;
     w.rise=calm?1:Math.min(1,w.rise+dt*2.3);
     const opening=smooth(f*hero.rise,.40,.91);
     const x=short&&(i===1||i===2)?az*.69:az;
     p.quaternion.setFromEuler(spin.set(el*rad,-x*rad,0,'YXZ'));
     p.position.set(0,0,-d).applyQuaternion(p.quaternion);
     p.position.y+=.062*Math.sin(.19*t+2.87*i);
     if(i===0)p.position.copy(origin);
     const facing=v.copy(p.position).sub(camera.position);
     const distance=facing.length();
     const dot=beam.dot(v.normalize());
     if(dot>best){best=dot;nearest=p.position}
     const close=smooth(dot,short?.942:.87,.998);
     const focus=close*close;
     const yrot=a*rad*(1.-.57*focus)+.076*Math.sin(.245*t+4*i);
     p.rotateY(yrot);p.rotateZ(b*rad*(1.-.65*focus));
     const ph=i===0?scale*1.085:h*(1.+.22*focus);
     p.scale.set(ph*406/574,ph,1);
     const glow=smooth(strength*14,day-1.3,day+3.5);
     const air=clamp(Math.pow(d/distance,.76),.61,1.18);
     const level=i===0?.28+.72*focus:mix((.22+.16*glow)*air,.92+.08*glow,focus);
     vars.angle.value=yrot+.34*camera.position.x+.09*camera.position.z;
     vars.focus.value=i===0?1:focus;
     vars.opacity.value=clamp(level*light*opening*w.rise,0,1);
     p.visible=vars.opacity.value>.001;
     if(i>0)uniforms.uW.value[i].lerp(p.position,opening);
   }
   return smooth(f*hero.rise,.07,.49);
 }
 return {load,show,pick,paintings:works.map(w=>w.p),get source(){return nearest}};
}
