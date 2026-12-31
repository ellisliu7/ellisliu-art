// The projected art is untouched. Sparse columns are pinned to stars from the
// existing catalogue. The bright, touchable column points to a specific painting.
import {Vector3} from './shared/lib/three.module.min.js';
const ids={field:1,coil:2,arc:3,fold:4,loop:5,bend:6,branch:7,ring:8,knot:9};
const alphabet='0123456789.-:/+%<>_[]*|~01';
const random=i=>{const n=Math.sin(i*391.739+19.735)*43821.773;return n-Math.floor(n)};
const clamp=n=>Math.min(1,Math.max(0,n));
const pad=n=>String(n).padStart(2,'0');
const colour=['#937052','#c79d65','#e4c08b','#fff1c2','#fff6d5'];
const DEG=180/Math.PI;
export function signal(screen,button,wake){
  const g=screen.getContext('2d'),pool=document.createElement('canvas'),pt=new Vector3();
  const atlas=pool.getContext('2d');
  let W,H,ratio,active,ghost,resetAt=0,dirty=true,last=0,fadeAt=0,fade=1;
  let skyPoints=[],angle=0,elevation=0;
  function type(){
    pool.width=alphabet.length*32;pool.height=colour.length*38;
    atlas.font='500 24px Geist,monospace';atlas.textBaseline='middle';atlas.textAlign='center';
    colour.forEach((c,row)=>{
      atlas.fillStyle=c;atlas.shadowColor=c;atlas.shadowBlur=row===3?5:0;
      for(let i=0;i<alphabet.length;i++)atlas.fillText(alphabet[i],i*32+16,38*row+20);
    });
    dirty=true;wake();
  }
  type();
  document.fonts.load('500 20px Geist').then(type,()=>{});
  function place(x,y,u,v,key){
    if(!active||active.key!==key){
      if(active) dissolve();
      active={x,y,u,v,key,id:ids[key],birth:performance.now()};
      button.setAttribute('aria-label','Turn to painting '+ids[key]);
      dirty=true;
    }else Object.assign(active,{x,y,u,v});
  }
  function dissolve(){
    if(!active)return;
    ghost=active;active=null;
    resetAt=performance.now();dirty=true;
  }
  function clear(){
    screen.style.opacity=1;
    delete screen.dataset.done;
    active=ghost=null;fadeAt=0;fade=1;last=0;dirty=true;
    g.clearRect(0,0,W||0,H||0);
  }
  function char(c,x,y,s,row,a){
    if(a<.018)return;
    const i=alphabet.indexOf(c);
    g.globalAlpha=clamp(a);
    g.drawImage(pool,32*Math.max(i,0),row*38,32,38,x-s*.6667,y-s*.7917,s*1.3333,s*1.5833);
  }
  // A sidereal point is the head of each distant trace. Reproject with the
  // same celestial rotation and the same eye as the original star field.
  function rain(camera,vault,t,still){
    if(!skyPoints.length){
      const xyz=vault.geometry.attributes.position;
      for(let i=0;i<xyz.count;i++){
        if(random(i*17)<Math.min(1,216/xyz.count))skyPoints.push({v:new Vector3().fromBufferAttribute(xyz,i),seed:i});
      }
    }
    const weight=1.35;
    for(const star of skyPoints){
      const i=star.seed;
      pt.copy(star.v).applyAxisAngle(camera.up,vault.rotation.y).project(camera);
      if(pt.z>1||pt.z<0||Math.abs(pt.x)>1.08||Math.abs(pt.y)>1.5)continue;
      const x=(pt.x+1)*W/2, y=(1-pt.y)*H/2;
      const away=clamp(Math.abs(pt.x)*1.6+Math.abs(pt.y)*.65-.23);
      const s=7.5+random(i)*4.8,span=7+Math.floor(random(i*7)*11);
      const phase=(t*(.078+.079*random(i*3))+random(i+8))%1;
      const opacity=weight*(.15+.34*random(i*6))*away*(still?.86:Math.sin(Math.PI*phase)**.86);
      const cursor=phase*(span+6);
      const frame=Math.floor(t*3.8);
      for(let j=0;j<span;j++){
        const tail=cursor-j;
        if(tail<0||tail>10)continue;
        const n=i*13+j*17,k=Math.floor(random(n+Math.floor(frame/(1+Math.floor(random(n)*6))))*alphabet.length);
        const a=opacity*(1-tail/10)*(j===Math.floor(cursor)?1:random(n)*.81);
        const cy=y+j*s*1.09, margin=Math.min(83,H*.155);
        const space=clamp((Math.min(cy,H-cy)-margin*.6)/(margin*.6));
        char(alphabet[k],x,cy,s,tail<1?3:2,a*space);
      }
    }
  }
  function column(x,y,length,size,seed,t,power,txt,calm,collapse){
    const p=(t*(.27+random(seed+4)*.21)+random(seed))%1,lead=(length+5)*p;
    const phase=Math.floor(t*7.3);
    for(let j=0;j<length;j++){
      const cell=seed*11+j,ratio=(j+.5)/length;
      const tail=lead-j;
      const streak=tail>=0&&tail<8?Math.pow(1-tail/8,1.36):0;
      const base=.26+.37*random(cell);
      const bright=(base+streak*.7)*Math.sin(ratio*Math.PI)**.58;
      const dis=!calm&&random(Math.floor(phase*.58)+cell*2)>.951;
      const tear=(dis?random(cell+phase)*6-3:0)+collapse*(random(cell*3)-.5)*33;
      const n=Math.floor(random(cell*8+Math.floor(phase/(1+Math.floor(random(cell*3)*5))))*txt.length);
      const dy=(j-length*.5)*size*1.1;
      const opacity=power*bright;
      char(txt[n],x+tear,y+dy+collapse*random(seed)*39,size,streak>.61?4:streak>.23?3:random(cell)>.73?2:1,opacity);
      if(dis)char(txt[n],x+tear-4,y+dy,size,3,opacity*.25);
    }
  }
  function pour(a,t,ms,calm,decay){
    const {x,y,u,v,id,birth}=a;
    const age=calm?5:Math.max(0,(ms-birth)*.001);
    const open=clamp(age*3.2),end=1-decay;
    const small=Math.min(W,H)<560;
    const reach=Math.min(small?124:206,Math.hypot(x-W/2,y-H/2)*.81);
    // The central number is the studio index. The falling digits also hold
    // the direction of the eye, in degrees from the entrance, and its pitch.
    const tape=pad(id)+'/'+String(angle).padStart(3,'0')+':'+(elevation<0?'-':'+')+pad(Math.abs(elevation))+'..'+alphabet;
    const f=calm?1:Math.floor(t*11);
    const crack=calm?0:random(f+id)>.92?1:0;
    const flick=1-.19*crack;
    const light=clamp(open+.36)*end*flick;
    // Short currents, in upright type, follow the old bearing back toward the work.
    // Gaps and different stroke weights keep it porous.
    const side=id%2===0?1:-1;
    for(let k=1;k<=13;k++){
      const r=k/13,j=id*367+k;
      const flow=calm?0:Math.sin(t*2.4+4.1*r+id);
      const curve=side*(Math.sin(r*4.7)*11+flow*3)*r;
      const along=reach*r;
      const xx=x-u*along+v*curve;
      const yy=y-v*along-u*curve;
      const density=clamp(1-r*.95)*clamp((age-r*.37+.12)*4)*end;
      if(k>1&&k%3===0){
        column(xx,yy,5+Math.floor(random(j)*7),small?7.4:8.9,j,t,density*.96,tape,calm,decay);
      }else{
        char(tape[Math.floor(random(j*5+Math.floor(t*3))*tape.length)],xx,yy,7+random(j*6)*4,3,density*(.69+flow*.21));
      }
      if(k%2===0){
        const dy=side*(4+random(j)*12);
        char('.',xx+v*dy,yy-u*dy,9,2,density);
      }
    }
    // Eroded code columns split at the tap point. They leave a soft aperture
    // for the number as the rest of the inscription runs through it.
    const s=small?1:1.16;
    const lift=calm?0:Math.sin(t*1.5+id)*2.2;
    g.save();
    g.translate(x,y+lift);
    const glow=g.createRadialGradient(0,0,0,0,0,44*s);
    glow.addColorStop(0,colour[2]+'77');glow.addColorStop(.24,colour[1]+'36');glow.addColorStop(1,colour[0]+'00');
    g.globalAlpha=light*.72;g.fillStyle=glow;g.fillRect(-46*s,-46*s,92*s,92*s);
    for(let i=-3;i<=3;i++){
      const seed=109*id+i*7, offset=(random(seed+3)-.5)*49;
      const strength=1-Math.abs(i)*.175;
      const n=Math.floor((8+random(seed+9)*9+strength*4)*Math.min(1,H/580));
      const size=(i===0?10.8:7.3+random(seed+1)*2.8)*s;
      g.save();
      if(Math.abs(i)<=1){
        g.beginPath();g.rect(-40,-190,80,380);g.rect(-16*s,-13*s,32*s,26*s);g.clip('evenodd');
      }
      const xx=i*9*s+(crack&&i%2===0?2.5:0);
      column(xx,offset,n,size,seed,t,light*strength*1.2,tape,calm,decay);
      g.restore();
    }
    if(decay===0){
      const n=pad(id);
      g.globalAlpha=.94;g.textAlign='center';g.textBaseline='middle';
      g.font='530 '+Math.round(18*s)+'px Geist,monospace';
      g.fillStyle=colour[4];g.shadowBlur=7;g.shadowColor=colour[2];
      g.fillText(n,0,0);g.shadowBlur=0;
      const tear=crack||age<.19;
      if(tear){
        const dy=random(f+11)*12-6;
        g.save();g.beginPath();g.rect(-24,dy,48,2.5);g.clip();
        g.clearRect(-24,-20,48,40);g.fillStyle=colour[3];g.fillText(n,(random(f)-.5)*7,0);g.restore();
      }
      for(const dir of [-1,1])char(dir<0?'[':']',dir*(17+crack*3)*s,0,12*s,2,.62);
      g.fillStyle=colour[3];g.globalAlpha=.26;
      for(let i=-2;i<=2;i++)g.fillRect(-12*s,i*4*s,24*s,.5);
    }
    g.restore();
  }
  function draw(camera,vault,w,h,ms,calm,finished){
    if(!screen.width||W!==w||H!==h){
      W=w;H=h;ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(2350000/(w*h)));
      screen.width=Math.round(w*ratio);screen.height=Math.round(h*ratio);g.setTransform(ratio,0,0,ratio,0,0);
      dirty=true;
    }
    if(finished&&!fadeAt)fadeAt=ms;
    if(fadeAt)fade=calm?0:clamp(1-(ms-fadeAt)/1250);
    if(!dirty&&((!calm&&ms-last<32)||(!fade&&screen.dataset.done)))return;
    dirty=false;last=ms;
    g.clearRect(0,0,W,H);
    if(!fade){screen.dataset.done='yes';return}
    if(screen.dataset.done)delete screen.dataset.done;
    const t=calm?7:ms/1000;
    camera.getWorldDirection(pt);
    angle=(Math.round(Math.atan2(pt.x,-pt.z)*DEG)+360)%360;
    elevation=Math.round(Math.asin(clamp((pt.y+1)/2)*2-1)*DEG);
    g.save();
    if(fade<1)screen.style.opacity=fade;
    rain(camera,vault,t,calm);
    if(ghost){
      const decay=calm?1:clamp((ms-resetAt)/490);
      if(decay<1)pour(ghost,t,ms,calm,decay);else ghost=null;
    }
    if(active)pour(active,t,ms,calm,0);
    g.restore();
  }
  return {place,dissolve,draw,clear};
}
