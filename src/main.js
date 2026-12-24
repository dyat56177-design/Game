import * as T from 'three';
import R from '@dimforge/rapier3d-compat';
import {App} from '@capacitor/app';
import {makeTrack,world} from './track.js';import {Bike} from './bike.js';
import {MAPS} from './maps.js';
import {normalFrom} from './detail.js';
import {dust} from './extra.js';
import {pipeline,sky} from './fx.js';
import {rider,loadBike,AXIS} from './models.js';
import {COLS,lift} from './track.js';
import {makeBike,city,roadTexture,M} from './models.js';import * as A from './audio.js';
const $=s=>document.querySelector(s),KEY='ud-save';
// name: [default,min,max,step,label]
const DEF={master:[.8,0,1,.05,'Volume utama'],music:[.5,0,1,.05,'Musik'],sfx:[.8,0,1,.05,'Efek'],sens:[1,.5,1.5,.1,'Sensitivitas kamera'],smooth:[.5,0,.9,.1,'Kehalusan kamera'],
  fov:[75,60,90,1,'FOV'],shake:[.5,0,1,.1,'Guncangan'],steer:[1,.6,1.5,.1,'Sensitivitas setir'],size:[76,56,100,2,'Ukuran tombol']};
let saved={};try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const S={};for(const k in DEF){const [d,a,b]=DEF[k],v=saved[k];S[k]=Number.isFinite(v)?Math.min(b,Math.max(a,v)):d;}
S.quality=['low','medium','high'].includes(saved.quality)?saved.quality:'medium';S.swap=saved.swap===true;
S.best={};for(const k in MAPS){const v=saved.best?.[k];if(Number.isFinite(v)&&v>0)S.best[k]=v;}
const IDS=['l','r','gas','brake','jump'];S.pos={};for(const k of IDS){const p=saved.pos?.[k];if(Array.isArray(p)&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=95))S.pos[k]=p;}
function place(){for(const k of IDS){const e=$('#'+k),p=S.pos[k];for(const n of['left','top','right','bottom'])e.style.removeProperty(n);
  if(p){const set=(n,v)=>e.style.setProperty(n,v,'important');set('left',p[0]+'%');set('top',p[1]+'%');set('right','auto');set('bottom','auto');}}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const gl=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});document.body.prepend(gl.domElement);
const cam=new T.PerspectiveCamera(S.fov,1,.05,450);
const fx=pipeline(gl,cam);
function scene(bg,fog){const s=new T.Scene();s.background=new T.Color(bg);s.fog=new T.Fog(bg,fog*.3,fog);
  s.add(new T.HemisphereLight(0xcfe0ff,0x5a4a3c,1.3));const sun=new T.DirectionalLight(0xffc48a,2.2);sun.position.set(20,30,-10);s.add(sun,sun.target);return [s,sun];}
// menu and garage share one light scene
const [menu]=scene(0x0e0f12,60),_=document.body.inert=true;menu.environment=fx.env;menu.environmentIntensity=.7;const key=new T.DirectionalLight(0xfff0e0,3.4);key.position.set(2,3,3);menu.add(key);
const rim=new T.PointLight(0xff6a10,14,8);rim.position.set(-1.6,1.4,-1);menu.add(rim);
const fill=new T.DirectionalLight(0x8fb4ff,1.6);fill.position.set(-3,1.5,1);menu.add(fill);key.castShadow=true;key.shadow.normalBias=.03;
const std=c=>new T.MeshStandardMaterial({color:c});
const floor=new T.Mesh(new T.CylinderGeometry(1.5,1.6,.1,48),std(0x25272e));floor.position.y=-.07;floor.receiveShadow=true;menu.add(floor);
for(let i=0;i<26;i++){const h=4+(i*5)%11,b=new T.Mesh(new T.BoxGeometry(3,h,3),std(0x1b1e27)),a=i/26*Math.PI*2;b.position.set(Math.sin(a)*22,h/2-2,Math.cos(a)*22);menu.add(b);
  for(let y=0;y<h/2-1;y+=1.4){const w=new T.Mesh(new T.BoxGeometry(2,.15,3.05),M.frame);w.position.set(0,y-(i%3),0);w.lookAt(0,y,0);if((i+y*5|0)%3===0)b.add(w);}}
function apply(){gl.setPixelRatio(Math.min(devicePixelRatio,{low:.8,medium:1.35,high:2}[S.quality]));gl.setSize(innerWidth,innerHeight);
  gl.shadowMap.enabled=S.quality!=='low';fx.size(innerWidth,innerHeight,gl.getPixelRatio());cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  $('#hud').style.setProperty('--b',S.size+'px');$('#hud').classList.toggle('swap',S.swap);A.volumes(S);place();}
$('#opts').innerHTML=Object.entries(DEF).map(([k,[,a,b,s,n]])=>`<label>${n}<input type="range" id="o_${k}" min="${a}" max="${b}" step="${s}" value="${S[k]}"></label>`).join('')
  +`<label>Grafis<select id="o_quality"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label>Tukar posisi tombol<input type="checkbox" id="o_swap"></label>`;
$('#o_quality').value=S.quality;$('#o_swap').checked=S.swap;
$('#opts').oninput=e=>{const k=e.target.id.slice(2);S[k]=k==='swap'?e.target.checked:k==='quality'?e.target.value:+e.target.value;save();apply();};
let screen='menu',game=null,drag=null,spin=.8;
const fmt=t=>`${Math.floor(t/60)}:${(t%60).toFixed(2).padStart(5,'0')}`;
const input={};
function release(){for(const k in input)input[k]=false;document.querySelectorAll('#hud .d').forEach(e=>e.classList.remove('d'));}
let pick='downtown';
function go(n){screen=n;release();document.querySelectorAll('.s').forEach(e=>e.classList.toggle('on',e.id===n));
  $('#hud').style.display=n==='play'||n==='layout'?'block':'none';$('#hud').classList.toggle('edit',n==='layout');
  if(n!=='play')A.hush();if(n==='menu'||n==='garage'){dispose();A.ambience([300,0],false);}
  if(n==='maps')load(pick);if(n==='play')A.ambience(MAPS[game.key].amb,true);}
function dispose(){if(!game)return;game.s.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.normalMap?.dispose();o.material.emissiveMap?.dispose();o.material.dispose();}if(o.isInstancedMesh)o.dispose();});game.s.userData.env.dispose();game.w.free();game=null;}
function load(key){dispose();pick=key;const m=MAPS[key],track=makeTrack(key),{w,verts,ind}=world(R,track),[s,sun]=scene(m.sky,m.fog);
  sun.color.set(m.sun);sun.intensity=key==='coastal'?1.7:3.2;const sk=new T.Scene();sk.add(sky(m));s.userData.env=fx.fromSky(sk);s.environment=s.userData.env.texture;s.environmentIntensity=.8;if(key==='industrial'){s.environmentIntensity=1;s.children.find(o=>o.isHemisphereLight).intensity=2.4;}if(key==='coastal')s.environmentIntensity=.5;s.add(sky(m));
  sun.shadow.mapSize.setScalar(S.quality==='high'?2048:1024);sun.shadow.normalBias=.06;sun.shadow.bias=-.0004;const geo=new T.BufferGeometry(),uv=[];track.pts.forEach((p,i)=>COLS.forEach((c,j)=>uv.push(j/6,i/8)));const tx=roadTexture(m,key);
  geo.setAttribute('position',new T.BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(track.pts.flatMap((p,i)=>COLS.flatMap(c=>{const v=(Math.abs(c)===1?.55:Math.abs(c)>.7?.82:1)*(.93+.07*Math.sin(i*.07)+.05*Math.sin(i*.23+c*3));return [v,v,v];})),3));geo.setIndex(new T.BufferAttribute(ind,1));geo.computeVertexNormals();
  const road=new T.Mesh(geo,new T.MeshStandardMaterial({map:tx,vertexColors:true,normalMap:normalFrom(tx.image,key==='oldtown'?4:2),roughness:key==='industrial'?.85:.95,side:2}));road.receiveShadow=true;
  const rig=makeBike();rig.g.traverse(o=>o.frustumCulled=false);s.add(road,city(track,m,key),rig.g);
  sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,far:90});
  game={s,w,sun,rig,key,b:new Bike(R,w,track),track,time:0,count:3,yaw:null,hit:0,arms:null,pitch:0,dive:0,sy:0,sv:0,st:0,v:0,fov:S.fov};
  const p=track.pts[3];rig.g.position.set(p.x,p.y,p.z);rig.g.rotation.y=p.a;game.dust=dust(s);game.arms=rider(rig);game.arms();
  document.querySelectorAll('[data-map]').forEach(e=>e.classList.toggle('d',e.dataset.map===key));
  $('#desc').textContent=m.desc;$('#best').textContent=S.best[key]?'Waktu terbaik '+fmt(S.best[key]):'Belum ada waktu terbaik';}
function start(){load(pick);go('play');}
function light(p){const [x,y,z]=MAPS[game.key].dir;game.sun.position.set(p.x+x*45,p.y+y*45+8,p.z+z*45);game.sun.target.position.set(p.x,p.y,p.z);}
const eye=new T.Vector3(),tilt=new T.Euler();
function update(dt){const {b,rig,track}=game;
  if(game.count>0){const n=Math.ceil(game.count);game.count-=dt;if(Math.ceil(game.count)!==n)A.tone(game.count>0?440:880,.25);$('#big').textContent=Math.ceil(game.count)||'';}
  else{game.time+=dt;const c={steer:((input.r?1:0)-(input.l?1:0))*S.steer,gas:input.gas,brake:input.brake,jump:input.jump};
    b.step(dt,c);game.dust(b,c.brake,dt);input.jump=false;A.ride(dt,b.v,c.brake,b.air,c.gas);if(b.susp>.035&&Math.random()<.2)A.tone(90,.06,.25);
    if(game.time>1)$('#big').textContent='';
    if(b.event==='jump')A.tone(260,.15);if(b.event==='land')A.tone(70,.3,.8);
    if(b.event==='hit'){A.tone(110,.2,.6,'sawtooth');game.hit=.3;}
    if(b.event==='cp'){A.tone(1100,.3);}
    if(b.event==='finish'){const k=game.key,rec=!S.best[k]||game.time<S.best[k];if(rec){S.best[k]=game.time;save();}
      $('#time').textContent=fmt(game.time)+(rec?' · rekor baru!':' · terbaik '+fmt(S.best[k]));go('result');}}
  $('#t').textContent=fmt(game.time);$('#cp').textContent=`CP ${b.cp}/${track.checkpoints.length}`;$('#spd b').textContent=Math.round(b.v*3.6);
  $('#bar i').style.width=Math.min(100,b.i/track.finish*100)+'%';
  const P=track.pts,q=P[b.i],nx=P[Math.min(b.i+3,P.length-1)],k=r=>Math.min(1,dt*r);
  game.st+=(((input.r?1:0)-(input.l?1:0))-game.st)*k(8);
  game.pitch+=((b.air?Math.max(-.22,Math.min(.28,-b.vy*.035)):Math.atan2(q.y-nx.y,3)*Math.cos(b.a-q.a))-game.pitch)*k(7);
  game.dive+=(Math.max(-.04,Math.min(.08,(game.v-b.v)/dt*.006))-game.dive)*k(5);game.v=b.v;
  if(b.event==='land')game.sv-=b.susp*9*(.4+S.shake);if(b.event==='hit')game.sv-=1;
  game.sv+=(-130*game.sy-13*game.sv)*dt;game.sy+=game.sv*dt;
  const pedal=input.gas&&!b.air&&b.v<15&&game.count<=0?1:0,o=(b.x-q.x)*Math.cos(q.a)-(b.z-q.z)*Math.sin(q.a);
  const roll=b.lean+(b.air?0:Math.atan((lift(q,o+.3)-lift(q,o-.3))/.6))+pedal*Math.sin(game.time*5)*.022;
  rig.g.position.set(b.x,b.y,b.z);rig.g.rotation.set(game.pitch,b.a,roll,'YXZ');
  rig.steer.quaternion.setFromAxisAngle(AXIS,-game.st*.26);rig.wheels.forEach(w=>w.rotation.x+=b.v*dt/.37);game.arms(input.brake);
  game.yaw??=b.a;const ahead=P[Math.min(b.i+12,P.length-1)].a,want=b.a-game.st*.07+Math.max(-.3,Math.min(.3,Math.atan2(Math.sin(ahead-b.a),Math.cos(ahead-b.a))*.3));
  game.yaw+=Math.atan2(Math.sin(want-game.yaw),Math.cos(want-game.yaw))*k((4+16*(1-S.smooth))*S.sens);
  game.hit=Math.max(0,game.hit-dt);const j=S.shake*(game.hit*.15+(b.air?0:b.v*.0003))*(Math.sin(game.time*47)+.6*Math.sin(game.time*83+1));
  eye.set(0,1.58+game.sy+pedal*Math.sin(game.time*10)*.016-b.susp*S.shake,-.34).applyEuler(tilt.set(game.pitch*.7,b.a,roll*.5,'YXZ'));
  cam.position.set(b.x+eye.x,b.y+eye.y+j,b.z+eye.z);cam.rotation.set(-.36-game.pitch*.55-game.dive+game.sy*.3,game.yaw+Math.PI,-roll*.6,'YXZ');
  game.fov+=(S.fov+Math.min(17,b.v*.75)+(b.air?3:0)-game.fov)*k(3);cam.fov=game.fov;cam.updateProjectionMatrix();
  $('#speed').style.opacity=Math.max(0,Math.min(.8,(b.v-12)/13));
  light(b);}
let last=performance.now();
function frame(now){gl.toneMapping=screen==='menu'||screen==='garage'?T.NeutralToneMapping:T.ACESFilmicToneMapping;const dt=Math.min(.1,(now-last)/1000);last=now;
  if(screen==='play'){for(let i=Math.ceil(dt*60),n=i;i>0&&screen==='play';i--)update(dt/n);fx.render(game.s,S.quality);}
  else if(screen==='paused'||screen==='result')fx.render(game.s,S.quality);
  else if(screen==='maps'){const P=game.track.pts,i=Math.floor(now/70)%(P.length-30),p=P[i],q=P[i+25];
    light(p);
    cam.fov=65;cam.updateProjectionMatrix();cam.position.set(p.x,p.y+7,p.z);cam.lookAt(q.x,q.y+1,q.z);cam.rotateY(.3);fx.render(game.s,S.quality);}
  else{if(!drag&&screen==='garage')spin+=dt*.3;const a=screen==='garage'?spin:.9+Math.sin(now/5000)*.35,d=screen==='garage'?2.3:3;
    cam.fov=50;cam.updateProjectionMatrix();cam.position.set(Math.sin(a)*d,1.2,Math.cos(a)*d);cam.lookAt(0,.6,0);
    cam.rotateY(screen==='garage'?.22:.3);fx.render(menu,S.quality);}}
for(const id of['l','r','gas','brake','jump']){const e=$('#'+id);
  e.onpointermove=ev=>{if(screen==='layout'&&e.hasPointerCapture(ev.pointerId)){const c=(v,max)=>Math.round(Math.min(max,Math.max(0,v))*10)/10;
    S.pos[id]=[c((ev.clientX-S.size/2)/innerWidth*100,95),c((ev.clientY-S.size/2)/innerHeight*100,95)];place();}};
  e.onpointerdown=ev=>{e.setPointerCapture(ev.pointerId);if(screen==='layout')return;input[id]=true;e.classList.add('d');};
  e.onpointerup=e.onpointercancel=e.onlostpointercapture=()=>{if(id!=='jump')input[id]=false;e.classList.remove('d');};}
const pause=()=>screen==='play'&&go('paused');
$('#pause').onclick=pause;$('#resume').onclick=()=>go('play');$('#start').onclick=()=>go('play');
$('#list').innerHTML=Object.entries(MAPS).map(([k,m])=>`<button data-map="${k}">${m.name}</button>`).join('');
document.querySelectorAll('[data-map]').forEach(e=>e.onclick=()=>load(e.dataset.map));
$('#edit').onclick=()=>go('layout');$('#done').onclick=()=>{save();go('settings');};$('#rpos').onclick=()=>{S.pos={};save();place();};
document.querySelectorAll('.restart').forEach(e=>e.onclick=start);
document.querySelectorAll('.quit').forEach(e=>e.onclick=()=>{go('menu');});
document.querySelectorAll('[data-go]').forEach(e=>e.onclick=()=>go(e.dataset.go));
addEventListener('pointerdown',e=>{A.unlock();if(screen==='garage')drag=e.clientX;});
addEventListener('pointermove',e=>{if(drag!==null){spin-=(e.clientX-drag)*.01;drag=e.clientX;}});
addEventListener('pointerup',()=>drag=null);addEventListener('contextmenu',e=>e.preventDefault());addEventListener('resize',apply);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();A.sleep(true);gl.setAnimationLoop(null);}else{A.sleep(false);last=performance.now();gl.setAnimationLoop(frame);}});
App.addListener('backButton',()=>{if(screen==='play')pause();else if(screen==='paused')go('play');else if(screen==='menu')App.exitApp();else if(screen==='layout'){save();go('settings');}else go('menu');});
R.init().then(loadBike).then(()=>{menu.add(makeBike().g);document.body.inert=false;apply();gl.setAnimationLoop(frame);});
