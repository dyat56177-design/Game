import {MAPS} from './maps.js';
export function makeTrack(key='downtown'){
  const m=MAPS[key],pts=[];let x=0,z=0,y=120,a=0;
  for(const [len,turn,slope,f] of m.plan)for(let i=0;i<len;i++){
    a+=turn/len;x+=Math.sin(a);z+=Math.cos(a);y-=slope;
    const k=f==='jump'&&i>=14&&i<20?(i-13)*.22:0;
    const j=i-(len>>1)+9,r=!turn&&!f&&len>=30&&j>0&&j<18?1.15*Math.min(1,j/6,(18-j)/7):0;
    pts.push({x,z,y:y+k+r,base:y,a,w:f==='alley'?m.w*.6:m.w,f:r?'ramp':f??(m.rough?'rough':f)});
  }
  const n=pts.length;
  pts.forEach((p,i)=>{const A=pts[Math.max(0,i-6)],B=pts[Math.min(n-1,i+6)];p.bank=Math.max(-1,Math.min(1,(B.a-A.a)/12/.03));});
  return {pts,checkpoints:[.2,.4,.6,.8].map(t=>Math.floor(n*t)),finish:n-20,
    obstacles:[.13,.27,.36,.55,.72,.87].map((t,k)=>({i:Math.floor(n*t),off:(k%2?.35:-.35)*m.w})).filter(o=>!['jump','alley','ramp'].includes(pts[o.i].f))};
}
export const COLS=[-1,-.72,-.4,0,.4,.72,1];
export const lift=(p,o)=>1.2*Math.abs(p.bank)*Math.max(0,-o*Math.sign(p.bank)/p.w-.1)**2;
export function world(RAPIER,track){
  const w=new RAPIER.World({x:0,y:-9.81,z:0}),v=[],idx=[];
  track.pts.forEach((p,i)=>{const rx=Math.cos(p.a),rz=-Math.sin(p.a);
    for(const c of COLS){const o=c*(p.w+1);v.push(p.x+rx*o,p.y+lift(p,o),p.z+rz*o);}
    if(i)for(let j=0;j<6;j++){const b=(i-1)*7+j;idx.push(b,b+7,b+1,b+1,b+7,b+8);}});
  const verts=new Float32Array(v),ind=new Uint32Array(idx);
  w.createCollider(RAPIER.ColliderDesc.trimesh(verts,ind));w.step();
  return {w,verts,ind};
}
