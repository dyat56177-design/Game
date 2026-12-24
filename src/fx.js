import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export function pipeline(gl,cam){
  gl.toneMapping=T.ACESFilmicToneMapping;gl.shadowMap.type=T.PCFSoftShadowMap;gl.toneMappingExposure=1.35;
  const comp=new EffectComposer(gl,new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4})),rp=new RenderPass(new T.Scene(),cam);
  comp.addPass(rp);comp.addPass(new UnrealBloomPass(new T.Vector2(256,256),.6,.55,.92));comp.addPass(new OutputPass());
  // grade: gentle contrast, saturation and vignette
  comp.addPass(new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D tDiffuse;varying vec2 u;void main(){vec3 c=texture2D(tDiffuse,u).rgb;c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,.96);c=mix(c,c*c*(3.-2.*c),.08);c*=1.-.28*smoothstep(.35,.8,distance(u,vec2(.5)));gl_FragColor=vec4(c,1.);}'}));
  const pm=new T.PMREMGenerator(gl);
  return {fromSky:s=>pm.fromScene(s,0,.1,500),env:new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(),.04).texture,
    size(w,h,r){comp.setPixelRatio(r);comp.setSize(w,h);},
    render(s,q){if(q==='low')gl.render(s,cam);else{rp.scene=s;comp.render();}}};
}
export function sky(m){
  const o=new T.Mesh(new T.SphereGeometry(400,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    uniforms:{a:{value:new T.Color(m.top)},b:{value:new T.Color(m.sky)},c:{value:new T.Color(m.sun)},d:{value:new T.Vector3(...m.dir).normalize()}},
    vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform vec3 a,b,c,d;varying vec3 v;
    float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){vec3 r=normalize(v);float y=max(r.y,0.),s=max(dot(r,d),0.);
    vec3 col=mix(b,a,pow(y,.55));vec2 p=r.xz/(y+.12)*1.6;float k=n(p)*.6+n(p*2.7)*.3+n(p*7.)*.1;
    col=mix(col,mix(b,c,.6)*1.15,smoothstep(.52,.82,k)*smoothstep(.02,.2,y)*.75);
    col+=c*(pow(s,900.)*8.+pow(s,12.)*.4);gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`}));
  o.frustumCulled=false;o.renderOrder=-1;o.onBeforeRender=(r,s,cam)=>{o.position.copy(cam.position);o.updateMatrixWorld();};return o;
}
