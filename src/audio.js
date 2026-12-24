let ac,master,sfx,music,wind,roll,brake,cfg,tick=0,race=false,amb,ambF,ambS=[300,0];
const g=(to,v=0)=>{const n=ac.createGain();n.gain.value=v;n.connect(to);return n;};
function noise(type,f){const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),o=g(sfx);
  s.buffer=b;s.loop=true;fl.type=type;fl.frequency.value=f;s.connect(fl).connect(o);s.start();ambF=fl;return o.gain;}
export function tone(f,d,v=.3,type='sine',out=sfx){if(!ac)return;const o=ac.createOscillator(),n=g(out,v),t=ac.currentTime;
  o.type=type;o.frequency.value=f;n.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(n);o.start();o.stop(t+d);}
export function ambience(a,on){ambS=a;race=on;if(amb){ambF.frequency.value=a[0];amb.value=a[1];}}
export function volumes(s){cfg=s;if(!ac)return;master.gain.value=s.master;sfx.gain.value=s.sfx;music.gain.value=s.music;}
export function unlock(){if(ac){ac.resume();return;}ac=new AudioContext();master=g(ac.destination,1);sfx=g(master,1);music=g(master,1);
  wind=noise('lowpass',700);roll=noise('bandpass',180);brake=noise('bandpass',2600);amb=noise('lowpass',300);ambience(ambS,race);volumes(cfg);
  let k=0;setInterval(()=>{if(ac.state!=='running')return;const n=[55,55,65,49][(k>>3)&3];if(race)tone(n*(k%2?2:1),.25,.12,'triangle',music);else if(k%4===0)tone(n*[2,3,4,3][(k>>2)&3],1.4,.1,'sine',music);k++;},240);}
export function ride(dt,v,braking,air,pedal){if(!ac)return;wind.value=(v/27)**2*.5;roll.value=air?0:Math.min(v/12,1)*.35;
  brake.value=braking&&v>1&&!air?.2:0;tick-=dt;if(v>1&&tick<0){tick=pedal?.13:.4/Math.max(1,v/5);tone(pedal?900:2100,.025,.05,'square');}}
export const hush=()=>ride(0,0,false,true,false);
export const sleep=on=>ac&&(on?ac.suspend():ac.resume());
