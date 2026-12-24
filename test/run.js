import R from '@dimforge/rapier3d-compat';
import {makeTrack,world} from '../src/track.js';import {Bike} from '../src/bike.js';
await R.init();let fail=false;for(const key of ['downtown','coastal','industrial','oldtown']){const t=makeTrack(key),b=new Bike(R,world(R,t).w,t);let s=0,jumps=0,was=false;
while(!b.done&&s<300){const q=t.pts[Math.min(b.i+7,t.pts.length-1)];
  const e=Math.atan2(Math.sin(Math.atan2(q.x-b.x,q.z-b.z)-b.a),Math.cos(Math.atan2(q.x-b.x,q.z-b.z)-b.a));
  b.step(1/60,{steer:Math.max(-1,Math.min(1,-e*3)),gas:b.v<14,brake:b.v>18});
  if(b.air&&!was)jumps++;was=b.air;s+=1/60;
  if(!Number.isFinite(b.y))throw Error('NaN');}
console.log(key,{done:b.done,seconds:s.toFixed(1),checkpoints:b.cp,airborne:jumps,i:b.i});
if(!b.done)fail=true;}
if(fail)process.exit(1);
