import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {B,vmat} from './detail.js';
import {lift} from './track.js';
// continuous kerb and pavement ribbons (separate boxes overlapped and flickered)
export function kerbs(g,track,side,curb){
  for(const [mt,prof] of[[curb,[[1,-.1],[1,.08],[1.25,.08],[1.25,-.04]]],[side,[[1.25,-.02],[3,-.02],[3,-.3]]]]){const v=[],uv=[],ix=[];
    for(const s of[-1,1]){let prev=null;track.pts.forEach((p,i)=>{if(lift(p,s*(p.w+1))>.25){prev=null;return;}const base=v.length/3;
      for(const [o,h] of prof){const off=s*(p.w+o);v.push(p.x+Math.cos(p.a)*off,p.base+h,p.z-Math.sin(p.a)*off);uv.push((o+h)/2,i/2);}
      if(prev!==null)for(let j=0;j<prof.length-1;j++){const a=prev+j,b=base+j;ix.push(a,b,a+1,a+1,b,b+1);}prev=base;});}
    let q=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(v,3)).setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.setIndex(ix);q=q.toNonIndexed();q.computeVertexNormals();
    mt.side=T.DoubleSide;const o=new T.Mesh(q,mt);o.receiveShadow=true;g.add(o);}
}
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;}
export function shops(g,track,key){
  if(key==='industrial')return;
  const old=key==='oldtown',coast=key==='coastal',d=new T.Object3D(),all=[],by=[[],[],[],[]];
  const names={downtown:['KOPI SUDUT','RANTAI & RODA','TOKO SINAR','MIE PAGI'],coastal:['ES KELAPA','PAPAN SELANCAR','WARUNG OMBAK','IKAN BAKAR'],oldtown:['ROTI LAMA','BUKU TUA','JAMU SARI','KAIN BATIK']}[key];
  const cols=[0x9e2f2a,0x1f5c57,0x274a78,0xa86a1c];
  track.pts.forEach((p,i)=>{for(const s of coast?[1]:[-1,1])if(i%(old?8:11)===(s>0?0:5)){const off=s*(p.w+(old?2.14:2.43));
    d.position.set(p.x+Math.cos(p.a)*off,p.base,p.z-Math.sin(p.a)*off);d.rotation.set(0,p.a+(s<0?Math.PI:0),0);d.updateMatrix();const m=d.matrix.clone();all.push(m);by[(i+(s>0?1:0))%4].push(m);}});
  const inst=(geo,mt,list)=>{const o=new T.InstancedMesh(geo,mt,list.length);list.forEach((m,i)=>o.setMatrixAt(i,m));o.receiveShadow=true;o.castShadow=true;g.add(o);};
  const inside=tex(512,160,x=>{const gr=x.createLinearGradient(0,0,0,160);gr.addColorStop(0,'#ffd79a');gr.addColorStop(1,'#5a3a26');x.fillStyle=gr;x.fillRect(0,0,512,160);
    for(const y of[62,105]){x.fillStyle='#3b261a';x.fillRect(0,y,512,5);for(let k=0;k<34;k++){x.fillStyle=['#b4483a','#3f7a6a','#d8b45a','#e8dcc0','#4a5f8a'][(k*7+y)%5];const h=12+(k*13+y)%20;x.fillRect(k*15+3,y-h,9,h);}}
    x.fillStyle='#ffffff22';for(const X of[60,300]){x.beginPath();x.moveTo(X,0);x.lineTo(X+70,0);x.lineTo(X-10,160);x.lineTo(X-80,160);x.fill();}});
  inst(new T.PlaneGeometry(4.3,1.45).rotateY(-Math.PI/2).translate(-.02,1.07,0),new T.MeshStandardMaterial({map:inside,emissiveMap:inside,emissive:0xffffff,emissiveIntensity:.35,roughness:.12,metalness:.2}),all);
  by.forEach((list,k)=>{if(!list.length)return;const dark=old?0x3a281c:0x23262b;
    inst(mergeGeometries([B(.22,.34,4.45,0,.17,0,dark),B(.18,.14,4.45,0,1.83,0,dark),B(.1,.62,4.45,0,2.19,0,cols[k]),...[-2.18,-.73,.73,2.18].map(z=>B(.14,1.5,.08,-.03,1.08,z,dark)),
      ...Array.from({length:12},(_,j)=>B(.7,.04,.37,0,0,0,j%2?0xf1ece0:cols[k]).rotateZ(.42).translate(-.33,1.66,-2.035+j*.37))]),vmat(.7,.1),list);
    const sign=tex(512,70,x=>{x.fillStyle='#'+cols[k].toString(16).padStart(6,'0');x.fillRect(0,0,512,70);x.strokeStyle='#f1ece0';x.lineWidth=3;x.strokeRect(6,6,500,58);x.fillStyle='#fff8e8';x.font='italic 900 38px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(names[k],256,37,470);});
    inst(new T.PlaneGeometry(3.7,.5).rotateY(-Math.PI/2).translate(-.07,2.19,0),new T.MeshStandardMaterial({map:sign,emissiveMap:sign,emissive:0xffffff,emissiveIntensity:.2,roughness:.6}),list);});
}
