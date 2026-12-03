const T=THREE,V=T.Vector3,PI=Math.PI,$=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch=matchMedia('(pointer: coarse)').matches;
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t,clamp01=p=>Math.min(1,Math.max(0,p)),damp=(a,b,l,dt)=>lerp(a,b,1-Math.exp(-l*dt));
let seed=7;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const R=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)];
const BUS={};const on=(n,f)=>(BUS[n]=BUS[n]||[]).push(f),emit=(n,...a)=>(BUS[n]||[]).forEach(f=>{try{f(...a);}catch(e){}});

const PLACE={
  all:{n:'01',kn:'ನಮ್ಮ ಬೆಂಗಳೂರು',en:'The City',k:'Free roam'},
  indiranagar:{n:'02',kn:'ಇಂದಿರಾನಗರ',en:'Indiranagar',k:'Pub crawl'},
  koramangala:{n:'03',kn:'ಕೋರಮಂಗಲ',en:'Koramangala',k:'Startup hustle'},
  hsr:{n:'04',kn:'ಎಚ್‌ಎಸ್‌ಆರ್ ಲೇಔಟ್',en:'HSR Layout',k:'Lake loop'}
};

/* ---------------- renderer + post ---------------- */
const canvas=$('c');
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
const DPR=Math.min(devicePixelRatio,touch?1.25:1.5);
renderer.setPixelRatio(DPR);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(38,1,2,60000);
scene.fog=new T.FogExp2(0xfde9df,0.00008);
const heroScene=new T.Scene();
const heroCam=new T.PerspectiveCamera(36,1,.1,900);heroCam.layers.set(1);

const rt=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType});
const composer=new T.EffectComposer(renderer,rt);
composer.addPass(new T.RenderPass(scene,camera));
const heroPass=new T.RenderPass(heroScene,heroCam);heroPass.clear=false;heroPass.clearDepth=true;composer.addPass(heroPass);
const outline=new T.OutlinePass(new T.Vector2(2,2),scene,camera);
Object.assign(outline,{edgeStrength:5,edgeGlow:.8,edgeThickness:1.6,pulsePeriod:1.6});
outline.visibleEdgeColor.set('#ff3f9a');outline.hiddenEdgeColor.set('#ff3f9a');
composer.addPass(outline);
const bloom=new T.UnrealBloomPass(new T.Vector2(256,256),.7,.75,1.0);composer.addPass(bloom);
const QV='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const tilt=new T.ShaderPass({
  uniforms:{tDiffuse:{value:null},res:{value:new T.Vector2(1,1)},focus:{value:.55},band:{value:.12},amount:{value:1}},
  vertexShader:QV,
  fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 res;uniform float focus,band,amount;varying vec2 vUv;
  void main(){float b=smoothstep(band,band+.38,abs(vUv.y-focus))*amount;vec4 c=texture2D(tDiffuse,vUv);
  if(b<.01){gl_FragColor=c;return;}vec4 a=c;
  for(int i=0;i<16;i++){float t=float(i)*2.39996;float r=sqrt(float(i)+.5)*.25;a+=texture2D(tDiffuse,vUv+vec2(cos(t),sin(t))*r*b*11./res);}
  a/=17.;gl_FragColor=vec4(a.rgb*(1.+b*.06),1.);}`
});composer.addPass(tilt);
const grade=new T.ShaderPass({
  uniforms:{tDiffuse:{value:null},time:{value:0},warm:{value:.3},desat:{value:0},flash:{value:0},ca:{value:.012},grain:{value:.035},contrast:{value:1.04},exposure:{value:1},lift:{value:new T.Color('#5a3550')},vig:{value:0},siren:{value:0}},
  vertexShader:QV,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float time,warm,desat,flash,ca,grain,contrast,exposure,vig,siren;uniform vec3 lift;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 d=vUv-.5;float k=dot(d,d)*4.;
  vec3 c=vec3(texture2D(tDiffuse,vUv+d*ca*k).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-d*ca*k).b);
  c=c*exposure+flash*vec3(.98,.94,1.);
  vec3 e=max(c-.8,0.);c=min(c,.8)+.2*(1.-exp(-e/.2));
  float l=dot(c,vec3(.299,.587,.114));c=mix(c,vec3(l),desat);
  c=(c-.5)*contrast+.5;
  c+=vec3(.045,.012,-.04)*warm;
  c=mix(c,c+lift*.18,1.-smoothstep(0.,.45,l));
  float v=smoothstep(1.3,.35,length(d*vec2(1.2,1.))*1.25);c*=mix(1.,mix(.7,1.,v),vig);
  vec3 sr=mix(vec3(1.,.12,.25),vec3(.15,.35,1.),step(.5,fract(time*1.8)));c+=sr*siren*(1.-v)*.55;
  c+=(h(vUv*vec2(1733.,977.)+fract(time))-.5)*grain;
  gl_FragColor=vec4(clamp(c,0.,1.),1.);}`
});composer.addPass(grade);
const fxaa=new T.ShaderPass(T.FXAAShader);composer.addPass(fxaa);

/* ---------------- sky, stars, light ---------------- */
const skyU={top:{value:new T.Color()},bot:{value:new T.Color()},sun:{value:new V(0,1,0)},sunK:{value:1},moonK:{value:0},hero:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(45000,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:skyU,toneMapped:false,
  vertexShader:'varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 top,bot,sun;uniform float sunK,moonK,hero;varying vec3 vp;void main(){
  vec3 c=mix(bot,top,smoothstep(-.05,.55,vp.y));float s=max(dot(vp,sun),0.);
  c+=vec3(1.,.82,.66)*(pow(s,900.)*14.+pow(s,24.)*.35)*sunK;
  float m=max(dot(vp,-sun),0.);c+=vec3(.85,.9,1.)*pow(m,1800.)*8.*moonK;
  float up=vp.y;vec3 hw=mix(vec3(1.,.55,.28),vec3(.98,.3,.45),smoothstep(0.,.12,up));hw=mix(hw,vec3(.55,.16,.6),smoothstep(.1,.32,up));hw=mix(hw,vec3(.16,.06,.32),smoothstep(.3,.75,up));
  hw+=vec3(.22,.1,.04)*pow(s,8.)+vec3(1.,.75,.45)*pow(s,400.)*3.;
  gl_FragColor=vec4(mix(c,hw,hero),1.);}`}));
sky.renderOrder=-1;sky.frustumCulled=false;scene.add(sky);
const starG=new T.BufferGeometry(),sp=[];
for(let i=0;i<700;i++){const a=rnd()*PI*2,p=Math.acos(R(.08,1));sp.push(40000*Math.sin(p)*Math.cos(a),40000*Math.cos(p),40000*Math.sin(p)*Math.sin(a));}
starG.setAttribute('position',new T.Float32BufferAttribute(sp,3));
const starM=new T.PointsMaterial({color:new T.Color(2,1.9,1.85),size:1.8,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false,toneMapped:false});
const stars=new T.Points(starG,starM);stars.frustumCulled=false;scene.add(stars);
const hemi=new T.HemisphereLight(0xfff2ec,0xc98a80,.7);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff0e4,1);sun.castShadow=true;sun.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);
sun.shadow.bias=-.0004;sun.shadow.normalBias=.6;scene.add(sun,sun.target);

function dotTex(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new T.CanvasTexture(c);}
const DOT=dotTex();
function winTex(){
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,128,128);
  for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(rnd()<.5){const w=R(.75,1);g.fillStyle=`rgb(255,${200+rnd()*55|0},${150+rnd()*60|0})`;g.globalAlpha=w;g.fillRect(x*16+4,y*16+4,8,7);}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
