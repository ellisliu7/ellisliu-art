const SKY=(()=>{const D=self.SKYDATA,A=self.Astronomy,R=Math.PI/180;
function star(hip,time){const s=D.stars[hip],y=time.tt/365.25,dec=(s.dec+s.pmdec*y/3.6e6)*R,ra=(s.ra*15+s.pmra*y/3.6e6/Math.cos(s.dec*R))*R;
 const e=A.EquatorFromVector(A.RotateVector(A.Rotation_EQJ_EQD(time),new A.Vector(Math.cos(dec)*Math.cos(ra),Math.cos(dec)*Math.sin(ra),Math.sin(dec),time)));return{ra:e.ra*15,dec:e.dec};}
const cache=new Map();
function lodgeStars(time){const k=Math.round(time.tt*4);let v=cache.get(k);if(!v){const q=A.MakeTime(new Date(946728000000+k/4*864e5));v=D.mansions.map(m=>star(m.hip,q));cache.set(k,v);if(cache.size>40)cache.delete(cache.keys().next().value);}return v;}
// A lodge runs from its own determinative star east to the next lodge's star. Widths are unequal and change slowly with precession.
function lodgeOf(ra,st){let b=0,best=361;for(let i=0;i<28;i++){const d=((ra-st[i].ra)%360+360)%360;if(d<best){best=d;b=i;}}const w=((st[(b+1)%28].ra-st[b].ra)%360+360)%360;return{i:b,into:best,width:w};}
function ofDate(body,time){const v=A.GeoVector(body,time,true),e=A.EquatorFromVector(A.RotateVector(A.Rotation_EQJ_EQD(time),v));return{ra:e.ra*15,dec:e.dec,km:e.dist*A.KM_PER_AU};}

return {sky(date){
 const time=A.MakeTime(date),stars=lodgeStars(time),moon=ofDate(A.Body.Moon,time);
 moon.lodge=lodgeOf(moon.ra,stars);
 return {date,stars,moon};
}};})();