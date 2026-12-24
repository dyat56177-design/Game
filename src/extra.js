import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {paint,B,C,vmat,PROPS} from './detail.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function makeTrees(){
  let s=11;const R=()=>(s=s*16807%2147483647)/2147483647,out={};
  const bark=vmat(.95,0),leafMat=vmat(.9,0);
  const make=(name,cols,build)=>{const wood=[],pos=[],nor=[],col=[];
    const limb=(a,b,r1,r2)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r2,r1,d.length(),7),m=a.clone().add(b).multiplyScalar(.5);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1),d.normalize()));wood.push(paint(g.translate(m.x,m.y,m.z),name==='Palem'?0x8a7355:0x5c4330));};
    const leaf=(p,u,v,n)=>{const k=new T.Color(cols[R()*cols.length|0]),q=[p.clone().add(u),p.clone().add(v),p.clone().sub(u),p.clone().sub(v)];
      for(const i of[0,1,2,0,2,3,2,1,0,3,2,0]){pos.push(...q[i].toArray());nor.push(...n.toArray());col.push(k.r,k.g,k.b);}};
    const clump=(c,r,n,flat=.75)=>{for(let i=0;i<n;i++){const d=V(R()-.5,R()-.5,R()-.5).normalize(),p=d.clone().multiplyScalar(r*(.55+R()*.5));p.y*=flat;
      const u=V(R()-.5,R()-.5,R()-.5).setLength(.17),v=u.clone().cross(d).setLength(.1);leaf(p.add(c),u,v,d.setY(d.y+.5).normalize());}};
    build(limb,leaf,clump);
    const g=new T.BufferGeometry();for(const [k,a] of[['position',pos],['normal',nor],['color',col]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
    out[name]=[[mergeGeometries(wood),bark],[g,leafMat]];};
  const broad=(h,spread,n)=>(limb,leaf,clump)=>{const top=V(.15,h);limb(V(),top,.24,.14);
    for(let k=0;k<6;k++){const a=k*1.1+R(),e=V(Math.cos(a)*spread*(.5+R()*.6),h+.5+R()*1.7,Math.sin(a)*spread*(.5+R()*.6));limb(top,e,.11,.04);clump(e,.6+R()*.45,n);}
    clump(V(0,h+2),.9,n);};
  make('Rindang',[0x3f6b2c,0x548236,0x6f9a3f,0x2f5526],broad(2.6,1.5,85));
  make('Sakura',[0xe9a7bd,0xf4c6d2,0xd9819f,0xf7dbe2],broad(2.2,1.6,75));
  make('Bonsai',[0x6d8c3a,0x8aa64a,0x4f6e2e],broad(1.3,1.3,65));
  make('Pinus',[0x1f4a36,0x2d5e41,0x3b7050],(limb,leaf,clump)=>{limb(V(),V(0,5.2),.2,.04);
    for(let t=0;t<7;t++){const y=1.4+t*.6,r=1.6-t*.19;for(let k=0;k<6;k++){const a=k*1.05+t*.5,e=V(Math.cos(a)*r*.7,y-.15,Math.sin(a)*r*.7);limb(V(0,y+.15),e,.05,.02);clump(e,r*.45,24,.4);}}clump(V(0,5.3),.35,30,1.4);});
  make('Palem',[0x3d7a34,0x589a3c,0x2e6330],(limb,leaf)=>{let p=V();for(let i=1;i<=7;i++){const q=V(i*i*.018,i*.72);limb(p,q,.27-i*.013,.24-i*.013);p=q;}
    for(let f=0;f<14;f++){const a=f*.45+R()*.3,dir=V(Math.cos(a),0,Math.sin(a)),side=V(-dir.z,0,dir.x);
      for(let j=1;j<16;j++){const t=j/15,c=p.clone().addScaledVector(dir,t*2.4);c.y+=Math.sin(t*2.6)*.8-t*t*.9;
        for(const e of[-1,1])leaf(c.clone().addScaledVector(side,e*.34*(1.15-t)),side.clone().multiplyScalar(e*.42*(1.2-t)).add(V(0,-.08)),dir.clone().multiplyScalar(.14),V(0,1));}}});
  return out;
}
export function identity(g,track,m,key){
  const P=track.pts,L={},d=new T.Object3D(),sea=P.at(-1).y-5,coast=key==='coastal',old=key==='oldtown',ind=key==='industrial';
  const put=(k,p,off,h=0,along=0,y=p.base)=>{d.position.set(p.x+Math.cos(p.a)*off+Math.sin(p.a)*along,y+h,p.z-Math.sin(p.a)*off+Math.cos(p.a)*along);d.rotation.set(0,p.a+(off<0?Math.PI:0),0);d.updateMatrix();(L[k]??=[]).push(d.matrix.clone());};
  const tri=(r,y,z,c)=>C(r,r,.04,0,0,0,c,3).rotateX(-Math.PI/2).translate(0,y,z);
  const lay=(r,len,x,y,c)=>C(r,r,len,0,0,0,c,10).rotateX(Math.PI/2).translate(x,y,0);
  const K={window:PROPS.window,
    shutter:()=>[-.93,.93].flatMap(z=>{const c=old?0x3f5a3c:0x2f7f8f;return [B(.07,1.8,.42,-.03,0,z,c),...[-.6,-.3,0,.3,.6].map(y=>B(.1,.05,.36,-.03,y,z,c))];}),
    buoy:()=>[C(.05,.05,1,0,.5,0,0x6b5a48),paint(new T.TorusGeometry(.27,.075,8,20).rotateY(Math.PI/2).translate(-.08,.8,0),0xe2552b),B(.17,.16,.1,-.08,1.07,0,0xf4efe3),B(.17,.16,.1,-.08,.53,0,0xf4efe3)],
    parasol:()=>[C(.03,.03,2.3,0,1.15,0,0xd8d8d2),C(.02,1.15,.45,0,2.4,0,0xd9483b,8),C(.02,.6,.25,0,2.54,0,0xf4efe3,8),C(.42,.42,.05,0,.75,0,0xf4efe3),...[-.65,.65].map(z=>B(.4,.45,.4,0,.23,z,0x2f7f8f))],
    boat:()=>[B(1.7,.7,3.6,0,.3,0,0xf4efe3),C(0,1.2,1.6,0,0,0,0xf4efe3,4).rotateY(Math.PI/4).rotateX(Math.PI/2).scale(1,.42,1).translate(0,.3,2.6),B(1.74,.14,3.62,0,.55,0,0x1f4e8f),C(.06,.06,4.2,0,2.6,0,0x8a6a45),C(0,1.2,3.4,0,0,0,0xffffff,3).scale(.04,1,1).translate(0,2.7,-.7)],
    pipes:()=>[lay(.17,1.2,0,3.15,0x9a5b32),lay(.11,1.2,-.05,2.75,0x8f989e),lay(.2,.08,0,3.15,0x55585b)],
    pipepost:()=>[C(.07,.07,3,0,1.5,0,0x3d454a),B(.55,.09,.14,0,2.96,0,0x3d454a),B(.3,.06,.3,0,.03,0,0x55585b)],
    barrels:()=>[[0,0,0x2f6f8f],[.05,.62,0xc4632b],[.45,.3,0xb59a2a]].flatMap(([x,z,c])=>[C(.27,.27,.85,x,.43,z,c),...[.15,.6,.84].map(y=>C(.29,.29,.04,x,y,z,0x3a3e44))]),
    warn:()=>[C(.05,.05,2,0,1,0,0x8f989e),tri(.55,2.1,0,0x141414),tri(.45,2.1,-.02,0xf2c21a),B(.07,.24,.03,0,2.12,-.05,0x141414),B(.07,.07,.03,0,1.92,-.05,0x141414)],
    stack:()=>[C(1,1.5,30,0,15,0,0x77736b),...[24,27,29.8].map(y=>C(1.1,1.12,1.2,0,y,0,0xa8432f))],
    lantern:()=>[C(.06,.09,3,0,1.5,0,0x1d1f1c),C(.17,.2,.25,0,.12,0,0x1d1f1c,8),B(.5,.05,.05,-.22,2.95,0,0x1d1f1c),C(.02,.2,.16,-.45,2.92,0,0x1d1f1c,6),C(.13,.09,.05,-.45,2.52,0,0x1d1f1c,6)],
    flame:()=>[C(.14,.1,.3,-.45,2.69,0,0xffc070,6)],
    planter:()=>[C(.28,.19,.45,0,.22,0,0xa9583a),C(.31,.31,.07,0,.45,0,0x8f4630),...Array.from({length:14},(_,i)=>paint(new T.SphereGeometry(i%3?.13:.08,7,5).translate(Math.sin(i*2.4)*.2,.56+(i%3?0:.12)+i%4*.03,Math.cos(i*2.4)*.2),i%3?0x4c7a35:0xd8434f))]};
  P.forEach((p,i)=>{const flat=p.f!=='stairs'&&p.f!=='ramp',s=(i>>5)%2?1:-1;
    if(coast){if(i%21===10)put('buoy',p,-(p.w+.6));if(flat&&i%29===14)put('parasol',p,p.w+1.6);if(i%45===20)put('boat',p,-(p.w+18+i%3*9),0,0,sea);}
    if(ind){put('pipes',p,p.w+2.2);if(i%6===0)put('pipepost',p,p.w+2.2);if(flat&&i%23===6)put('barrels',p,s*(p.w+1.6));if(flat&&i%67===33)put('warn',p,-(p.w+1.2));if(i%70===35)put('stack',p,s*(p.w+17),-8);}
    if(old){if(i%19===9)for(const k of['lantern','flame'])put(k,p,s*(p.w+1.2));if(flat&&i%11===4)put('planter',p,-s*(p.w+1.7));}
    if(coast||old)for(const e of coast?[1]:[-1,1])if(i%(old?8:11)===(e>0?0:5)){const h=m.h[0]+(i*7)%m.h[1];
      for(let f=2.6;f<h-4;f+=3)for(const z of old?[-2.2,0,2.2]:[-2.8,0,2.8])for(const k of['window','shutter'])put(k,p,e*(p.w+(old?2.17:2.47)),f+1.05,z);}});
  for(const k in L){const o=new T.InstancedMesh(mergeGeometries(K[k]()),k==='flame'?new T.MeshBasicMaterial({color:0xffc070}):vmat(),L[k].length);L[k].forEach((x,i)=>o.setMatrixAt(i,x));o.castShadow=o.receiveShadow=k!=='flame';g.add(o);}
  if(L.window){const o=new T.InstancedMesh(new T.BoxGeometry(.04,1.75,1.28),new T.MeshStandardMaterial({color:0x2b4258,roughness:.08,metalness:.85}),L.window.length);L.window.forEach((x,i)=>o.setMatrixAt(i,x));g.add(o);}
}
// split instances (stored in track order) into sections so off-screen ones are culled
export function chunk(g){const x=new T.Matrix4(),c=new T.Color();
  for(const o of[...g.children]){if(!o.isInstancedMesh)continue;const size=Math.max(12,Math.ceil(o.count/6));
    for(let a=0;a<o.count;a+=size){const n=Math.min(size,o.count-a),q=new T.InstancedMesh(o.geometry,o.material,n);
      for(let i=0;i<n;i++){o.getMatrixAt(a+i,x);q.setMatrixAt(i,x);if(o.instanceColor){o.getColorAt(a+i,c);q.setColorAt(i,c);}}
      q.castShadow=o.castShadow;q.receiveShadow=o.receiveShadow;q.computeBoundingSphere();g.add(q);}
    g.remove(o);o.dispose();}}
export function dust(scene){const N=90,pos=new Float32Array(N*3).fill(-1e4),vel=Array.from({length:N},()=>V()),life=new Float32Array(N),geo=new T.BufferGeometry();let n=0;
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),gr=q.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#fff0');q.fillStyle=gr;q.fillRect(0,0,64,64);
  const pts=new T.Points(geo,new T.PointsMaterial({size:.3,map:new T.CanvasTexture(c),color:0xcbb89d,transparent:true,opacity:.4,depthWrite:false}));pts.frustumCulled=false;scene.add(pts);
  return (b,brake,dt)=>{let k=b.event==='land'?35:b.air?0:brake&&b.v>3?3:b.v>9&&Math.random()<.5?1:0;
    while(k--){const i=n++%N;pos.set([b.x+Math.sin(b.a)*.7+Math.random()*.3-.15,b.y+.08,b.z+Math.cos(b.a)*.7+Math.random()*.3-.15],i*3);vel[i].set(Math.random()*2-1,.4+Math.random(),Math.random()*2-1);life[i]=.6;}
    for(let i=0;i<N;i++){if(life[i]<=0)continue;life[i]-=dt;const v=vel[i];pos[i*3]+=v.x*dt;pos[i*3+1]+=v.y*dt;pos[i*3+2]+=v.z*dt;v.multiplyScalar(1-2*dt);if(life[i]<=0)pos[i*3+1]=-1e4;}
    geo.attributes.position.needsUpdate=true;};
}
