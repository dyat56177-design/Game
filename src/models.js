import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {lift} from './track.js';
import {dress,paving,knobs,cockpit,mech} from './detail.js';
import {kerbs,shops} from './street.js';
import {makeRider} from './rider.js';
import {makeTrees,identity,chunk} from './extra.js';
const mat=(color,roughness=.6,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
export const M={frame:mat(0xe8641b,.35,.5),black:mat(0x121316,.8),steel:mat(0xaab0b8,.3,.9),glove:mat(0x23252b,.9)};
const V=a=>new T.Vector3(...a);
function tube(g,a,b,r,m){const A=V(a),d=V(b).sub(A),c=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),10),m);
  c.position.copy(A).addScaledVector(d,.5);c.quaternion.setFromUnitVectors(V([0,1,0]),d.normalize());g.add(c);return c;}
const parts={frame:[],steer:[],front:[],rear:[]},grip=new T.Vector3(),PIVOT=new T.Vector3(0,.6,.53);
export const AXIS=new T.Vector3(0,.59,-.28).normalize();
const FRONT={Fork:()=>true,Setang:()=>true,Stanchion:(y,z)=>z>.2,Merah:(y,z)=>z>.42,Karet:(y,z)=>y>.85&&z>.1,Kabel:(y,z)=>z>.42||(y>.85&&z>.15)};
function split(geo,test){
  const g=geo.index?geo.toNonIndexed():geo,P=g.attributes.position,N=g.attributes.normal,out=[[[],[]],[[],[]]];
  for(let i=0;i<P.count;i+=3){let y=0,z=0;for(let k=i;k<i+3;k++){y+=P.getY(k)/3;z+=P.getZ(k)/3;}
    const o=out[test(y,z)?1:0];for(let k=i;k<i+3;k++){o[0].push(P.getX(k),P.getY(k),P.getZ(k));o[1].push(N.getX(k),N.getY(k),N.getZ(k));}}
  return out.map(([p,n])=>p.length?new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p,3)).setAttribute('normal',new T.Float32BufferAttribute(n,3)):null);
}
const trees={};
export async function loadBike(){
  Object.assign(trees,makeTrees());
  const {scene}=await new GLTFLoader().loadAsync('models/bike.glb');scene.updateMatrixWorld(true);
  scene.traverse(o=>{if(!o.isMesh)return;if(o.material.name==='Merah_Aksen')o.material.color.setRGB(.75,.03,.02);const geo=o.geometry.clone().applyMatrix4(o.matrixWorld),m=o.material;
    if(!geo.attributes.normal)geo.computeVertexNormals();
    if(o.name.endsWith('_Depan'))parts.front.push([geo.translate(0,-.36,-.643),m]);
    else if(o.name.endsWith('_Belakang'))parts.rear.push([geo.translate(0,-.36,.641),m]);
    else{const [back,front]=split(geo,FRONT[o.name]??(()=>false));if(back)parts.frame.push([back,m]);
      if(front){parts.steer.push([front,m]);if(o.name==='Karet'){const b=new T.Box3(),v=new T.Vector3(),P=front.attributes.position;
        for(let i=0;i<P.count;i++)if(P.getX(i)>.3)b.expandByPoint(v.fromBufferAttribute(P,i));b.getCenter(grip);}}}});
}
export function makeBike(){
  const g=new T.Group(),steer=new T.Group(),inner=new T.Group(),front=new T.Group(),rear=new T.Group();
  steer.position.copy(PIVOT);inner.position.copy(PIVOT).negate();steer.add(inner);inner.add(front);
  front.position.set(0,.36,.643);rear.position.set(0,.36,-.641);g.add(steer,rear);
  const to={frame:g,steer:inner,front,rear};
  for(const k in parts)for(const [geo,m] of parts[k]){const o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;to[k].add(o);}
  knobs(front);knobs(rear);mech(inner,g,front,rear);
  return {g,steer,inner,wheels:[front,rear]};
}
export const rider=rig=>{cockpit(rig.inner,grip);return makeRider(rig,grip);};
export function city(track,m,key){
  const g=new T.Group(),P=track.pts,d=new T.Object3D(),L={},TL={};
  const kinds={downtown:['Rindang','Sakura'],coastal:['Palem'],industrial:['Pinus'],oldtown:['Sakura','Bonsai']}[key];
  const tree=(p,off,i)=>{const k=.66+(i%5)*.035,t=at(p,off,0,k,k,k);t[3]=i*1.7;(TL[kinds[(i>>3)%kinds.length]]??=[]).push(t);};
  const put=(k,v)=>(L[k]??=[]).push(v);
  const at=(p,off,h=0,sx=1,sy=1,sz=1,col)=>[p.x+Math.cos(p.a)*off,p.base+h,p.z-Math.sin(p.a)*off,p.a,sx,sy,sz,col];
  const on=(p,off,h,...r)=>at(p,off,h+p.y-p.base,...r),near=k=>P[Math.max(0,Math.min(P.length-1,k))];
  const coast=key==='coastal',ind=key==='industrial',old=key==='oldtown';
  P.forEach((p,i)=>{
    for(const s of[-1,1]){
      const bk=lift(p,s*(p.w+1)),r=p.y-p.base;
      if(bk>.25)put('berm',on(p,s*(p.w+1.2),bk/2-.25,.35,bk+.6,1.2,(i>>2)%2?0xe8641b:0xf2efe6));
      if(p.f==='ramp')put('deck',at(p,s*(p.w+1),r/2,.14,r,1.15,0x6e4728));
      if(i%29===(s>0?12:26)&&!(coast&&s<0)&&p.f!=='stairs'){const o=s*(p.w+2),col=[0xc0392b,0x2e6da4,0xe9e5dc,0x26282d,0xe0a030][i%5];
        put('car',at(p,o,.62,1.35,.6,3,col));put('cab',at(p,o,1.12,1.2,.5,1.6));
        for(const k of[-1,1])for(const e of[-1,1])put('tire',at(near(i+k),o+e*.62,.33,.25,.66,.66));}
      if(i%(ind?47:19)===7&&!(coast&&s<0)&&p.f!=='stairs')tree(p,s*(p.w+2.1),i+(s>0?8:0));
      if(coast&&s<0){if(i%3===0)put('post',at(p,-p.w-.6,.5,.12,1,.12));put('rail',at(p,-p.w-.6,1,.1,.08,1.15));
        if(i%15===0)tree(p,-p.w-2.3,i);continue;}
      if(i%(ind?16:old?8:11)===(s>0?0:5)){const h=m.h[0]+(i*7)%m.h[1],o=s*(p.w+(old?5.2:6.5)),col=m.walls[(i+s+4)%4],dz=ind?14:old?7.6:9;
        put('wall',at(p,o,h/2-6,old?6:8,h+6,dz,col));
        put('cornice',at(p,o,h-3.1,(old?6:8)+.5,.3,dz+.5));
        put('door',at(near(i+3),s*(p.w+2.3),1.05,.3,2.1,1.1,[0x5a3420,0x1f4a44,0x6e2b2b][i%3]));
        put('pipe',at(near(i-4),s*(p.w+2.4),h/2-3,.16,h,.16));
        for(let y=3.4;y<h-4;y+=6)put('ac',at(near(i-2),s*(p.w+2.35),y,.45,.45,.8));
        if(m.pitch)put('chim',at(near(i+2),o,h-.6,.7,2,.7));
        put('unit',at(p,o,h-(m.pitch?-.2:2.1),1.6,1.4,2));
        put('lamp',at(p,s*(p.w+2.3),ind?2.05:2.52,.1,.07,dz*.5));
        if(ind)put('shop',at(p,s*(p.w+(old?2.25:2.4)),1,.12,1.7,dz*.5,[0x1f4e5f,0x7a2e2e,0x2e2e38,0x8a6a2a][(i>>2)%4]));
        if(!old&&!coast&&i%2===0||ind)put('neon',at(p,s*(p.w+2.2),4.6,.12,ind?.25:2.4,ind?3:.6,[0xff3d81,0x21d4ff,0xff7a1a,0x9dff4a][i%4]));
        put(m.pitch?'gable':'roof',m.pitch?at(p,o,h-1.8,old?6.4:8.4,2.4,dz):at(p,o,h-2.8,8.4,.45,dz+.4));
        if(ind){for(let k=-6;k<=6;k+=3)put('rib',at(P[Math.max(0,Math.min(P.length-1,i+k))],s*(p.w+2.4),h/2-3,.15,h,.3));
          if(i%48<16){put('tank',at(p,s*(p.w+14),7,3,20,3));}
          put('crate',at(p,s*(p.w+1.7),1,1.4,2,4,i%32?0x2f6f8f:0xc4632b));}
        else for(let f=2.6;f<h-4;f+=3)put('bal',at(p,s*(p.w+(old?2.3:2.2)),f,.7,.16,old?1.4:3));
        if(old)put('awn',at(p,s*(p.w+1.9),2.3,1,.12,2.6,i%16?0x8c2f2a:0x2f5d4a));}}
    if(p.f==='ramp')put('deck',on(p,0,.03,p.w*1.8,.05,1.04,i%2?0x9a6a3c:0x80532c));
    if(i%18===0){const o=p.w+.8;put('post',at(p,o,2.2,.14,4.4,.14));put('lamp',at(p,o-.4,4.4,old?.4:1.1,old?.5:.15,.35));}
    if(p.f==='stairs'&&i%2===0)put('step',on(p,0,.02,p.w*2,.035,.18));
    if(p.f==='metal'&&i%3===0){put('plate',on(p,0,.02,p.w*2,.03,.12));}
    if(p.f==='jump'&&p.y<P[i+1].y)put('jump',on(p,0,.04,p.w*2,.04,.3));
    if(Math.abs(P[Math.min(i+1,P.length-1)].a-p.a)>.02&&i%3===0)put('bar',at(p,(P[i+1].a>p.a?-1:1)*p.w,.6,.2,.5,2.4));
    const gate=ind?60:old?75:0;
    if(gate&&i%gate===40&&p.f!=='jump'){for(const s of[-1,1])put('arch',at(p,s*(p.w+.7),2.5,.8,5,1));put('arch',at(p,0,5.4,p.w*2+2.2,ind?.5:1.1,1));}
  });
  P.forEach((p,i)=>{
    if(i%2===0)put('base',at(p,coast?7:0,-25,p.w*2+(coast?18:36),40,2.3));
    if(i%9===0)for(const s of coast?[1]:[-1,1]){const o=s*(75+(i*13)%70),h=22+(i*11)%38;
      if(coast||old)put('hill',at(p,o,h*.3-20,100,h*.7,100));else put('far',at(p,o,h/2-14,16,h,16,0x8a90a8));}});
  for(const i of[3,...track.checkpoints,track.finish]){const p=P[i];
    for(const s of[-1,1])put('post',at(p,s*p.w,2,.3,4,.3));put('sign',at(p,0,4,p.w*2,.6,.2));}
  for(const o of track.obstacles)put('ob',at(P[o.i],o.off,.55,...(ind?[1.2,1.1,1.2]:[1,1.1,1])));
  const canvas=()=>{const c=document.createElement('canvas');c.width=128;c.height=256;return [c,c.getContext('2d')];};
  const [c,x]=canvas(),[e,y]=canvas();x.fillStyle='#d6d2cc';x.fillRect(0,0,128,256);y.fillStyle='#000';y.fillRect(0,0,128,256);
  for(let r=0;r<256;r+=old?8:ind?256:32){x.fillStyle='#00000022';x.fillRect(0,r,128,old?1:4);}
  if(ind)for(let r=0;r<128;r+=8){x.fillStyle='#00000040';x.fillRect(r,0,3,256);}
  for(let i=0;i<4;i++)for(let j=0;j<8;j++){if(ind&&j>2)continue;const X=7+i*31,Y=8+j*31,lit=(i*5+j*7+i*j)%6===0,W=ind?26:old?13:19,H=old?21:18;
    x.fillStyle='#f4efe6';x.fillRect(X-2,Y-2,W+4,H+4);const g2=x.createLinearGradient(X,Y,X+W,Y+H);g2.addColorStop(0,'#5d7590');g2.addColorStop(.5,'#1a2433');
    x.fillStyle=lit?'#ffcf8a':g2;x.fillRect(X,Y,W,H);x.fillStyle='#2b2f36';x.fillRect(X+W/2-1,Y,2,H);x.fillStyle='#8d877f';x.fillRect(X-3,Y+H+2,W+6,3);
    if(lit){y.fillStyle='#ffb35c';y.fillRect(X,Y,W,H);}}
  const tex=new T.CanvasTexture(c),em=new T.CanvasTexture(e);tex.colorSpace=em.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const facade=new T.MeshStandardMaterial({map:tex,emissiveMap:em,emissive:0xffffff,emissiveIntensity:coast?.3:1.5,roughness:.8});
  const brick=()=>{const t=paving(0xffffff);t.map.repeat.set(3,5);t.normalMap.repeat.set(3,5);return t;};
  const box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,12),cone=new T.ConeGeometry(.74,1,4);cone.rotateY(Math.PI/4);
  const glow=new T.MeshBasicMaterial({color:0xffd9a0}),neon=new T.MeshBasicMaterial({color:0xffffff});glow.color.multiplyScalar(3);neon.color.multiplyScalar(2);
  const rb=new RoundedBoxGeometry(1,1,1,3,.2),wc=new T.CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI/2);
  const K={berm:[box,mat(0xffffff,.6)],deck:[box,mat(0xffffff,.85)],car:[rb,mat(0xffffff,.22,.55)],cab:[rb,mat(0x1a2433,.08,.85)],tire:[wc,M.black],
    bush:[new T.IcosahedronGeometry(.6,1),mat(0x3f7d3a,.9)],cornice:[box,mat(0xe6dfd2)],door:[box,mat(0xffffff,.55)],pipe:[cyl,M.black],ac:[box,M.steel],chim:[box,mat(0x7a4232)],base:[box,mat(coast?0xa89470:0x35332f,1)],far:[box,facade],hill:[new T.ConeGeometry(.5,1,7),mat(coast?0x5d8a5a:0x6b5a55,1)],neon:[box,neon],unit:[box,mat(0x777b80,.5,.6)],shop:[box,mat(0xffffff,.5)],
    side:[box,paving(m.side)],curb:[box,mat(old?0x6b5d4f:0xd4d0c6)],wall:[box,key==='downtown'||coast?mat(0xffffff,.88):old?brick():facade],
    roof:[box,mat(0x3b3e45)],gable:[cone,mat(m.pitch??0)],bal:[box,mat(old?0x4a3426:0x50545d)],awn:[box,mat(0xffffff)],rib:[box,mat(0x3d454a,.5,.6)],
    tank:[cyl,mat(0x8d8a82,.5,.6)],crate:[box,mat(0xffffff)],post:[box,M.black],rail:[box,M.steel],trunk:[cyl,mat(0x8a6a45)],leaf:[cone,mat(0x2f7d4a)],
    dash:[box,mat(0xf2efe6)],lamp:[box,glow],step:[box,mat(0xd0ccc2)],plate:[box,M.steel],jump:[box,M.frame],bar:[box,mat(0xd9481c)],
    arch:[box,mat(ind?0xb08a2e:0x9c7c5c,.8)],sign:[box,M.frame],ob:[ind||old?cyl:box,mat(ind?0xd9a21c:old?0x6d4427:coast?0xe8e2d0:0xd9a21c)]};
  for(const k in L){const [geo,mt]=K[k],o=new T.InstancedMesh(geo,mt,L[k].length);
    L[k].forEach(([px,py,pz,ry,sx,sy,sz,col],i)=>{d.position.set(px,py,pz);d.rotation.set(0,ry,0);d.scale.set(sx,sy,sz);d.updateMatrix();o.setMatrixAt(i,d.matrix);
      if(col!==undefined)o.setColorAt(i,new T.Color(col));});
    o.castShadow=o.receiveShadow=true;o.frustumCulled=false;g.add(o);}
  for(const name in TL)for(const [geo,mt] of trees[name]){const o=new T.InstancedMesh(geo,mt,TL[name].length);
    TL[name].forEach(([px,py,pz,ry,k],i)=>{d.position.set(px,py,pz);d.rotation.set(0,ry,0);d.scale.setScalar(k);d.updateMatrix();o.setMatrixAt(i,d.matrix);});
    o.castShadow=o.receiveShadow=true;o.frustumCulled=false;g.add(o);}
  if(coast){const sea=new T.Mesh(new T.PlaneGeometry(2000,2000),mat(0x1c7f9e,.25,.4));sea.rotation.x=-Math.PI/2;sea.position.y=P.at(-1).y-5;g.add(sea);}
  dress(g,track,m,key);identity(g,track,m,key);shops(g,track,key);kerbs(g,track,K.side[1],K.curb[1]);chunk(g);
  return g;
}
export function roadTexture(m,key){
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');let n=7;const R=()=>(n=(n*16807)%2147483647)/2147483647;
  const rect=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
  rect(m.road,0,0,512,512);
  if(key==='oldtown')for(let r=0;r<16;r++)for(let k=0;k<17;k++){const X=k*32-(r%2)*16,Y=r*32;rect('#2f261f',X,Y,32,32);
    x.fillStyle=`hsl(28,18%,${34+R()*18}%)`;x.beginPath();x.roundRect(X+2,Y+2,28,27,8);x.fill();}
  for(let i=0;i<14000;i++)rect(R()<.5?'#ffffff16':'#00000030',R()*512,R()*512,1+R()*2,1+R()*2);
  if(key!=='oldtown'){
    for(let i=0;i<5;i++)rect('#0000001c',R()*400,R()*440,40+R()*90,30+R()*70);
    x.strokeStyle='#00000066';x.lineWidth=1.5;for(let i=0;i<9;i++){let X=R()*512,Y=R()*512;x.beginPath();x.moveTo(X,Y);for(let k=0;k<9;k++){X+=R()*30-15;Y+=R()*26;x.lineTo(X,Y);}x.stroke();}
    x.strokeStyle='#00000030';x.lineWidth=9;for(const X of[190,215,330]){x.beginPath();x.moveTo(X,0);x.bezierCurveTo(X+30,170,X-30,340,X,512);x.stroke();}
    for(const X of[48,456])rect('#e9e6dccc',X,0,9,512);
    for(let Y=0;Y<512;Y+=256)rect(key==='downtown'?'#f2b838dd':'#ece9dfcc',251,Y,10,130);
  }
  if(key==='industrial'){x.strokeStyle='#00000080';x.lineWidth=4;x.strokeRect(0,0,512,256);for(let X=20;X<512;X+=60)for(const Y of[12,244,268,500])rect('#c9ccd0',X,Y,5,5);}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;
}
