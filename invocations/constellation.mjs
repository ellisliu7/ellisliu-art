// The trail belongs to a single visit. Only the direction of the next painting
// is projected. Nothing is stored, and the guide never moves the camera itself.
import {signal} from './signal.mjs?v=goldcode1';
import {Vector3} from './shared/lib/three.module.min.js';

export function constellation({paintings,visit,pad,star,turn,model,wake}){
  const ink=signal(document.getElementById('starThread'),star,wake);
  const seen=new Set(),ray=new Vector3(),bearing=new Vector3();
  let target,held,since=0,first=0,shown=false,lastX,lastY;
  function hide(){
    if(!shown)return;
    if(document.activeElement===star)pad.focus({preventScroll:true});
    star.hidden=true;
    ink.dissolve();
    shown=false;
  }
  function reset(){
    hide();ink.clear();seen.clear();target=held=null;first=since=0;
    visit.classList.remove('hintStars');
  }
  function follow(){
    if(!shown||!target||seen.has(target))return;
    hide();visit.classList.remove('hintStars');
    turn(target.position);
  }
  star.onclick=follow;
  function draw(camera,w,h){
    // Use the eye frame, including phone roll, the current field of view and
    // any pinch travel. Offscreen works stay reachable along the same bearing.
    const x=bearing.x,y=-bearing.y,z=-bearing.z;
    const length=Math.hypot(x,y);
    const u=length>.001?x/length:1,v=length>.001?y/length:0;
    const short=Math.min(w,h);
    const insetX=Math.max(52,Math.min(96,w*.09));
    const insetY=Math.min(h*.32,Math.max(h>510&&w<800?154:94,Math.min(150,h*.19)));
    const rx=Math.max(1,w/2-insetX),ry=Math.max(1,h/2-insetY);
    const edge=Math.min(rx/Math.max(.0001,Math.abs(u)),ry/Math.max(.0001,Math.abs(v)));
    const distance=z<=0?edge:length/z*h*.5*camera.projectionMatrix.elements[5];
    const r=Math.min(edge,Math.max(Math.min(edge,short*.32),distance));
    const sx=Math.round(w*.5+r*u),sy=Math.round(h*.5+r*v);
    if(!shown||lastX!==sx||lastY!==sy){
      lastX=sx;lastY=sy;
      star.style.transform='translate3d('+(sx-27)+'px,'+(sy-27)+'px,0)';
    }
    shown=true;star.hidden=false;
    ink.place(sx,sy,u,v,target.name);
  }
  function update(camera,w,h,ms,calm,busy){
    aim(camera,w,h,ms,calm,busy);
    ink.draw(camera,model(),w,h,ms,calm,seen.size===paintings.length);
  }
  function aim(camera,w,h,ms,calm,busy){
    if(busy){hide();held=null;return}
    const reach=Math.min(.18,.31*Math.min(1,w/h)/camera.projectionMatrix.elements[5]);
    const limit=Math.cos(reach);
    let leader=null,center=null,best=-2;
    for(const p of paintings){
      if(seen.has(p)||!p.visible||p.material.uniforms.opacity.value<.05)continue;
      ray.copy(p.position).applyMatrix4(camera.matrixWorldInverse).normalize();
      const dot=-ray.z;
      if(dot>limit){center=p;break}
      // A small preference for the previous direction prevents flickering
      // between equally near works when the phone moves by a few degrees.
      const score=dot+(p===target ? .115 : 0);
      if(score>best){leader=p;best=score;bearing.copy(ray)}
    }
    if(!first)first=ms;
    if(center){
      if(held!==center){held=center;since=ms}
      hide();
      if(calm||ms-since>=560){
        seen.add(center);target=held=null;
        if(seen.size>1)visit.classList.remove('hintStars');
        if(calm)aim(camera,w,h,ms,calm,false);
      }
      return;
    }
    held=null;
    if(!leader||(!seen.size&&!calm&&ms-first<650)){hide();return}
    if(leader!==target){
      target=leader;
      if(seen.size<=1)visit.classList.add('hintStars');
    }
    draw(camera,w,h);
  }
  return {reset,update,follow};
}
