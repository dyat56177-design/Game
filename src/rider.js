import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),mat=(c,r)=>new T.MeshStandardMaterial({color:c,roughness:r});
export function makeRider(rig,grip){
  const glove=mat(0x1b1d22,.85),pad=mat(0xe8641b,.45),jersey=mat(0x222a40,.8),Y=V(0,1,0),A=V(0,0,0),E=V(0,0,0),S=V(0,0,0),D=V(0,0,0);
  const add=(to,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.frustumCulled=false;o.castShadow=true;to.add(o);return o;};
  const tube=(to,pts,r,m=glove)=>{add(to,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),16,r,10),m);for(const p of[pts[0],pts.at(-1)])add(to,new T.SphereGeometry(r,10,8),m,...p);};
  const sleeve=r=>new T.LatheGeometry(r.map((v,i)=>new T.Vector2(v,i/(r.length-1)-.5)),18);
  const limb=(r,band)=>{const o=add(rig.g,sleeve(r),jersey);add(o,new T.CylinderGeometry(band,band,.07,18,1,true),pad,0,.22,0);return o;};
  const bone=(o,a,b)=>{o.position.copy(a).add(b).multiplyScalar(.5);D.copy(b).sub(a);o.scale.y=D.length();o.quaternion.setFromUnitVectors(Y,D.normalize());};
  const arms=[-1,1].map(s=>{const h=new T.Group();h.position.set(grip.x*s,grip.y,grip.z);rig.inner.add(h);
    add(h,new RoundedBoxGeometry(.1,.036,.076,4,.017),glove,0,.031,-.018).rotation.x=.22;
    let trigger;
    for(let k=0;k<4;k++){const x=(k-1.5)*.0235,f=new T.Group(),index=k===(s>0?0:3),small=k===(s>0?3:0)?.85:1;h.add(f);
      tube(f,index?[[x,.036,.012],[x,.024,.048],[x,-.004,.062]]:[[x,.036,.012],[x,.021,.033*small],[x,-.008,.032*small],[x,-.023,.012]],.0106*small);
      add(f,new RoundedBoxGeometry(.017,.011,.022,2,.005),pad,x,.047,.01);if(index)trigger=f;}
    tube(h,[[-s*.042,.022,-.03],[-s*.056,-.008,-.016],[-s*.04,-.024,.012]],.0125);
    tube(h,[[0,.033,-.047],[0,.049,-.098]],.031);add(h,new T.TorusGeometry(.033,.006,8,20),pad,0,.042,-.076).rotation.x=.3;
    return {s,h,trigger,lower:limb([.031,.036,.048,.055,.05,.044],.055),upper:limb([.044,.052,.063,.066,.06,.055],.067),elbow:add(rig.g,new T.SphereGeometry(.045,14,10),jersey),shoulder:add(rig.g,new T.SphereGeometry(.058,14,10),jersey)};});
  return brake=>{rig.g.updateMatrixWorld(true);for(const a of arms){a.trigger.rotation.x+=((brake?.05:-.32)-a.trigger.rotation.x)*.35;
    rig.g.worldToLocal(a.h.localToWorld(A.set(0,.049,-.098)));S.set(a.s*.25,1.37,-.46);
    E.copy(A).lerp(S,.5);E.x+=a.s*.13;E.y-=.06;bone(a.lower,A,E);bone(a.upper,E,S);a.elbow.position.copy(E);a.shoulder.position.copy(S);}};
}
