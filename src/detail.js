import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const paint=(g,c)=>{const k=new T.Color(c),a=[];for(let i=0;i<g.attributes.position.count;i++)a.push(k.r,k.g,k.b);g.setAttribute('color',new T.Float32BufferAttribute(a,3));return g;};
export const B=(w,h,d,x,y,z,c)=>paint(new T.BoxGeometry(w,h,d).translate(x,y,z),c);
export const C=(a,b,h,x,y,z,c,n=14)=>paint(new T.CylinderGeometry(a,b,h,n).translate(x,y,z),c);
export const vmat=(r=.6,m=.25)=>new T.MeshStandardMaterial({vertexColors:true,roughness:r,metalness:m});
function canvas(n){const c=document.createElement('canvas');c.width=c.height=n;return [c,c.getContext('2d')];}
// normal map derived from the painted surface, so cracks, joints and grain catch the sun
export function normalFrom(src,k=2.5){const n=src.width,d=src.getContext('2d').getImageData(0,0,n,n).data,[c,x]=canvas(n),o=x.createImageData(n,n);
  const h=(i,j)=>d[(((j+n)%n)*n+(i+n)%n)*4+1]/255;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const nx=(h(i-1,j)-h(i+1,j))*k,ny=(h(i,j+1)-h(i,j-1))*k,l=Math.hypot(nx,ny,1),p=(j*n+i)*4;
    o.data.set([(nx/l+1)*127.5,(ny/l+1)*127.5,(1/l+1)*127.5,255],p);}
  x.putImageData(o,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;}
export function paving(color){const [c,x]=canvas(256);x.fillStyle='#8f8b84';x.fillRect(0,0,256,256);
  for(let r=0;r<4;r++)for(let k=-1;k<4;k++){const v=215+((r*7+k*13+29)%5)*9;x.fillStyle=`rgb(${v},${v},${v-6})`;x.fillRect(k*86+(r%2)*43+2,r*64+2,82,60);}
  for(let i=0;i<2500;i++){x.fillStyle='#0000001a';x.fillRect((i*97)%256,(i*57+i*i)%256,2,2);}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;
  return new T.MeshStandardMaterial({color,map,normalMap:normalFrom(c),roughness:.92});}
export const PROPS={
  manhole:()=>[C(.42,.42,.012,0,0,0,0x2a2c2f,24),C(.34,.34,.016,0,0,0,0x46484a,24),...[-.2,-.1,0,.1,.2].map(z=>B(.46,.02,.03,0,0,z,0x222325))],
  drain:()=>[B(.32,.015,.75,0,0,0,0x1a1b1d),...[-.3,-.18,-.06,.06,.18,.3].map(z=>B(.34,.028,.035,0,0,z,0x63666a))],
  bench:()=>[...[0,.13,.26].map(x=>B(.11,.04,1.5,x-.13,.45,0,0x8a5a34)),...[.62,.78].map(y=>B(.04,.11,1.5,.22,y,0,0x8a5a34)),...[-.62,.62].flatMap(z=>[B(.4,.45,.06,0,.22,z,0x24272b),B(.05,.45,.06,.2,.65,z,0x24272b)])],
  bin:()=>[C(.24,.2,.75,0,.4,0,0x2f4a3c),C(.27,.27,.07,0,.8,0,0x1c201f),C(.26,.26,.04,0,.6,0,0x9aa0a4),C(.14,.2,.08,0,.87,0,0x1c201f)],
  hydrant:()=>[C(.14,.17,.5,0,.27,0,0xb52a1f),C(.19,.19,.06,0,.52,0,0x8f1f17),C(.04,.14,.14,0,.62,0,0xb52a1f),C(.07,.07,.42,0,.35,0,0xc9c9c2,8).rotateX(Math.PI/2).translate(0,.35,-.35),C(.2,.2,.05,0,.03,0,0x55585b)],
  bollard:()=>[C(.07,.08,.8,0,.4,0,0x2b2e33),C(.09,.09,.04,0,.82,0,0x2b2e33),C(.074,.074,.09,0,.66,0,0xe8e4d8)],
  signal:()=>[C(.07,.1,4,0,2,0,0x3a3e44),C(.17,.2,.2,0,.1,0,0x2a2d31),B(.3,.9,.34,0,3.9,0,0x17191c),...[[4.17,0xff3b30],[3.9,0x5a4708],[3.63,0x0c4a22]].flatMap(([y,c])=>[C(.09,.09,.04,0,0,0,c).rotateX(Math.PI/2).translate(0,y,-.19),B(.22,.03,.14,0,y+.11,-.23,0x17191c)])],
  window:()=>[...[-.62,0,.62].map(z=>B(.14,1.8,.08,0,0,z,0xeee9df)),...[-.9,.3,.9].map(y=>B(.14,.08,1.32,0,y,0,0xeee9df)),B(.28,.1,1.5,-.04,-.98,0,0xb9b2a4),B(.22,.14,1.46,-.02,1.01,0,0xb9b2a4)],
  railing:()=>[B(.06,.07,3,0,1,0,0x22252a),B(.04,.04,3,0,.2,0,0x22252a),...Array.from({length:16},(_,i)=>B(.03,.9,.03,0,.53,-1.47+i*.196,0x22252a))],
};
export function dress(g,track,m,key){
  const P=track.pts,L={},town=key==='downtown',d=new T.Object3D();
  const put=(k,p,off,h,along=0,onRoad)=>{d.position.set(p.x+Math.cos(p.a)*off+Math.sin(p.a)*along,(onRoad?p.y:p.base)+h,p.z-Math.sin(p.a)*off+Math.cos(p.a)*along);
    d.rotation.set(0,p.a+(off<0&&k!=='signal'?Math.PI:0),0);d.updateMatrix();(L[k]??=[]).push(d.matrix.clone());};
  P.forEach((p,i)=>{const flat=!p.f||p.f==='rough';
    if(flat&&i%23===11)put('manhole',p,((i%3)-1)*p.w*.4,.008,0,true);
    if(flat&&i%14===3)for(const s of[-1,1])put('drain',p,s*(p.w-.3),.006,0,true);
    if(!town)return;
    for(const s of[-1,1]){
      if(p.f!=='stairs'&&p.f!=='ramp'){
        if(i%41===(s>0?5:25))put('bench',p,s*(p.w+1.9),-.02);
        if(i%37===(s>0?18:2))put('bin',p,s*(p.w+1.5),-.02);
        if(i%53===30&&s>0)put('hydrant',p,p.w+1.35,-.02);
        if(i%90<14&&i%2===0)put('bollard',p,s*(p.w+1.15),-.02);
        if(i%97===50&&s>0)put('signal',p,p.w+1.3,-.02);}
      if(i%11===(s>0?0:5)){const h=m.h[0]+(i*7)%m.h[1];
        for(let f=2.6;f<h-4;f+=3){for(const z of[-3.2,-1.1,1.1,3.2])put('window',p,s*(p.w+2.47),f+1.05,z);put('railing',p,s*(p.w+1.88),f+.05);}}}});
  for(const k in L){const o=new T.InstancedMesh(mergeGeometries(PROPS[k]()),vmat(),L[k].length);L[k].forEach((mx,i)=>o.setMatrixAt(i,mx));o.castShadow=k!=='manhole'&&k!=='drain';o.receiveShadow=true;o.frustumCulled=false;g.add(o);}
  if(town){const glass=new T.InstancedMesh(new T.BoxGeometry(.04,1.75,1.28),new T.MeshStandardMaterial({color:0x2b4258,roughness:.06,metalness:.9}),L.window.length);L.window.forEach((mx,i)=>glass.setMatrixAt(i,mx));glass.frustumCulled=false;g.add(glass);}
}
export function knobs(wheel){const a=[];for(let i=0;i<46;i++)for(const x of[-.024,0,.024])a.push(B(.015,.013,.022,x,.362,0,0x141414).rotateX((i+(x?0:.5))/46*Math.PI*2));
  const o=new T.Mesh(mergeGeometries(a),vmat(.95,0));o.frustumCulled=false;wheel.add(o);}
export function cockpit(to,grip){const metal=new T.MeshStandardMaterial({color:0x8d949c,roughness:.3,metalness:.9}),black=new T.MeshStandardMaterial({color:0x101114,roughness:.55});
  const tube=(pts,r,mt)=>{const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),24,r,8),mt);o.frustumCulled=false;to.add(o);};
  const {x,y,z}=grip;for(const s of[-1,1]){
    for(let k=0;k<9;k++){const o=new T.Mesh(new T.TorusGeometry(.019,.0028,6,16).rotateY(Math.PI/2),black);o.position.set(s*(x-.055+k*.014),y,z);to.add(o);}
    tube([[s*(x-.095),y,z],[s*(x-.09),y-.008,z+.045],[s*(x-.02),y-.012,z+.062],[s*(x+.04),y-.014,z+.055]],.006,metal);
    const body=new T.Mesh(new T.CylinderGeometry(.016,.016,.05,12).rotateZ(Math.PI/2),black);body.position.set(s*(x-.1),y,z+.012);to.add(body);
    tube([[s*(x-.11),y,z+.025],[s*x*.5,y+.035,z+.12],[s*.07,y-.05,z+.13],[s*.05,y-.28,z+.07]],.0055,black);}
}
// calipers stay on the frame and fork; rotor bolts and valves spin with the wheel
export function mech(inner,frame,front,rear){const mt=vmat(.35,.7),add=(to,parts,x=0,y=0,z=0)=>{const o=new T.Mesh(mergeGeometries(parts),mt);o.position.set(x,y,z);o.castShadow=true;o.frustumCulled=false;to.add(o);};
  const caliper=a=>[B(.05,.055,.095,0,0,0,0x23262b),B(.056,.026,.03,0,.004,-.022,0xb8321f),B(.056,.026,.03,0,.004,.022,0xb8321f),...[-.035,.035].map(z=>C(.008,.008,.064,0,0,0,0xc9ced4,6).rotateZ(Math.PI/2).translate(0,-.012,z))].map(g=>g.rotateX(a));
  add(inner,caliper(-.75),.065,.425,.569);add(frame,caliper(.75),.065,.425,-.567);
  for(const w of[front,rear]){add(w,Array.from({length:6},(_,i)=>C(.007,.007,.014,0,0,0,0xd5dae0,6).rotateZ(Math.PI/2).translate(.076,Math.cos(i*1.047)*.032,Math.sin(i*1.047)*.032)));
    add(w,[C(.005,.005,.045,0,.29,0,0xc9ced4,8),C(.007,.007,.012,0,.262,0,0x141414,8)]);}
}
