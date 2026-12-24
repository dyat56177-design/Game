export class Bike{
  constructor(R,w,track){this.R=R;this.w=w;this.t=track;this.reset();}
  reset(i=3){const p=this.t.pts[i];Object.assign(this,{i,x:p.x,y:p.y,z:p.z,a:p.a,v:0,vy:0,air:false,lean:0,st:0,br:0,va:p.a,jb:0,ct:0,susp:0,event:null});
    if(i===3){this.cp=0;this.done=false;}}
  ground(){const h=this.w.castRay(new this.R.Ray({x:this.x,y:this.y+2,z:this.z},{x:0,y:-1,z:0}),40,true);
    return h?this.y+2-h.timeOfImpact:null;}
  step(dt,c){
    const t=this.t,P=t.pts;this.event=null;
    const grip=this.air?.35:1;
    // eased inputs: the bars and the brake lever take a moment to travel
    this.st+=(c.steer-this.st)*Math.min(1,10*dt);this.br+=((c.brake?1:0)-this.br)*Math.min(1,7*dt);
    this.a-=this.st*dt*grip*(2.1-Math.min(this.v,22)*.045)*Math.min(1,.3+this.v/5);
    const p=P[this.i],n=P[Math.min(this.i+1,P.length-1)];
    const slope=(p.y-n.y)*Math.cos(this.a-p.a);
    if(!this.air){
      this.v+=(9.81*Math.max(-.3,Math.min(.35,slope))+(c.gas?7.5*(1-this.v/30):0)-14*this.br-.25-.006*this.v*this.v)*dt;
      this.v=Math.max(0,Math.min(27,this.v));
    }
    // travel direction lags the frame: slides under braking, keeps momentum in the air
    const hold=this.air?.6:c.brake&&Math.abs(this.st)>.5&&this.v>8?4:16;
    this.va+=Math.atan2(Math.sin(this.a-this.va),Math.cos(this.a-this.va))*Math.min(1,hold*dt);
    this.x+=Math.sin(this.va)*this.v*dt;this.z+=Math.cos(this.va)*this.v*dt;
    // nearest sample, searched locally so progress cannot skip
    let best=this.i,bd=1e9;
    for(let k=Math.max(0,this.i-4);k<Math.min(P.length,this.i+8);k++){const d=(P[k].x-this.x)**2+(P[k].z-this.z)**2;if(d<bd){bd=d;best=k;}}
    this.i=best;const q=P[best],rx=Math.cos(q.a),rz=-Math.sin(q.a);
    const off=(this.x-q.x)*rx+(this.z-q.z)*rz,lim=q.w-.4;
    if(Math.abs(off)>lim){const e=off-Math.sign(off)*lim;this.x-=rx*e;this.z-=rz*e;this.v*=1-1.2*dt;
      this.a+=Math.atan2(Math.sin(q.a-this.a),Math.cos(q.a-this.a))*Math.min(1,6*dt);}
    const g=this.ground()??q.y;
    // a slightly early or late tap on jump still counts
    this.jb=c.jump?.15:this.jb-dt;this.ct=this.air?this.ct-dt:.12;
    if(this.jb>0&&this.ct>0){this.vy=Math.max(this.vy,0)+4.6;this.air=true;this.jb=this.ct=0;this.event='jump';}
    const prev=this.y,fall=this.y+this.vy*dt-4.9*dt*dt;
    if(fall>g+(this.air?0:.04)){this.y=fall;this.vy-=9.81*dt;this.air=true;}
    else{if(this.air){this.event='land';this.susp=Math.min(.25,Math.abs(this.vy)*.025);if(this.vy<-7)this.v*=.9;}
      this.y=g;this.air=false;this.vy=Math.max(-12,Math.min(8,(g-prev)/dt));}
    for(const o of t.obstacles){const s=P[o.i],ox=s.x+Math.cos(s.a)*o.off,oz=s.z-Math.sin(s.a)*o.off;
      if(Math.hypot(this.x-ox,this.z-oz)<.9&&this.y<s.y+1){const d=Math.hypot(this.x-ox,this.z-oz)||1;
        this.x=ox+(this.x-ox)/d*.95;this.z=oz+(this.z-oz)/d*.95;if(this.v>6){this.v=5;this.event='hit';}}}
    if(!this.air&&q.f==='stairs')this.susp=Math.max(this.susp,.02+.04*Math.abs(Math.sin(this.i*2.2)));
    if(!this.air&&q.f==='rough')this.susp=Math.max(this.susp,.025*Math.abs(Math.sin(this.i*1.7)));
    this.susp*=Math.exp(-8*dt);
    this.lean+=(this.st*Math.min(this.v/14,1)*.36-this.lean)*Math.min(1,7*dt);
    if(this.cp<t.checkpoints.length&&this.i>=t.checkpoints[this.cp]){this.cp++;this.event='cp';}
    if(!this.done&&this.cp===t.checkpoints.length&&this.i>=t.finish){this.done=true;this.event='finish';}
  }
}
