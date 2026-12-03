
/* ================= HERO: the title screen in a sunset bay ================= */
const NOISE=`float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}`;
const SPOT=`uniform vec3 uSpotPos;uniform vec3 uSpotDir;uniform float uSpotCos;uniform float uSpotReach;uniform float uSpotPower;
float spot(vec3 p){vec3 to=p-uSpotPos;float cone=smoothstep(uSpotCos,mix(uSpotCos,1.,.45),dot(normalize(to),uSpotDir));return cone*smoothstep(uSpotReach+4.,uSpotReach-2.,length(to))*uSpotPower;}`;
const LETTER_V='varying vec3 vLocal;void main(){vLocal=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const LETTER_F=`uniform mat4 modelMatrix;uniform mat4 projectionMatrix;uniform sampler2D tField;uniform vec3 uBox;uniform float uSpread,uHalfDepth,uBevel,uTexel;uniform mat4 uInverseModel;
uniform vec3 uFaceTop,uFaceMid,uFaceBottom,uSide,uEdge;uniform float uShine,uGlow,uOpacity;varying vec3 vLocal;${SPOT}
float field(vec2 p){vec2 uv=p/(uBox.xy*2.)+.5;return(texture2D(tField,uv).r-.5)*2.*uSpread;}
float solid(vec3 p){vec2 w=vec2(field(p.xy)+uBevel,abs(p.z)-(uHalfDepth-uBevel));return min(max(w.x,w.y),0.)+length(max(w,0.))-uBevel;}
vec3 normalAt(vec3 p){vec2 e=vec2(1.,-1.)*uTexel*1.6;vec3 g=e.xyy*solid(p+e.xyy)+e.yyx*solid(p+e.yyx)+e.yxy*solid(p+e.yxy)+e.xxx*solid(p+e.xxx);return g/max(length(g),1e-6);}
vec3 sky(vec3 dir){float up=clamp(dir.y*.5+.5,0.,1.);vec3 col=mix(vec3(1.,.42,.32),vec3(.32,.12,.55),smoothstep(.45,.95,up));return mix(vec3(.9,.25,.5),col,smoothstep(.2,.5,up));}
void main(){vec3 origin=(uInverseModel*vec4(cameraPosition,1.)).xyz;vec3 ray=normalize(vLocal-origin);vec3 p=vLocal;bool hit=false;
for(int i=0;i<80;i++){float d=solid(p);if(d<.003){hit=true;break;}p+=ray*max(d*.9,.006);if(any(greaterThan(abs(p),uBox+.02)))break;}
if(!hit)discard;
vec3 n=normalAt(p);vec3 world=(modelMatrix*vec4(p,1.)).xyz;vec3 nw=normalize(mat3(modelMatrix)*n);vec3 view=normalize(cameraPosition-world);
float facing=smoothstep(.55,.92,n.z);float height=clamp(p.y/uBox.y*.5+.5,0.,1.);
vec3 face=mix(uFaceBottom,uFaceMid,smoothstep(0.,.55,height));face=mix(face,uFaceTop,smoothstep(.5,.95,height));
vec3 side=uSide*(.45+.55*height);vec3 base=mix(side,face,facing);
vec3 key=normalize(vec3(-.45,.55,.7));float diffuse=max(dot(nw,key),0.);vec3 reflected=reflect(-view,nw);
float fresnel=pow(clamp(1.-dot(nw,view),0.,1.),3.);float glint=pow(clamp(dot(reflected,normalize(vec3(.15,.25,-1.))),0.,1.),28.);
float bevel=smoothstep(.15,.55,abs(n.z))*(1.-smoothstep(.7,.96,abs(n.z)));
vec3 col=base*(.5+.48*diffuse);col+=sky(reflected)*(.06+fresnel*.42)*mix(.5,1.,facing);col+=vec3(1.,.86,.66)*glint*1.2;col+=uEdge*bevel*(.75+uGlow);
float sweep=(world.x*.07+world.y*.09-uShine)*7.;col+=vec3(1.,.95,.9)*exp(-sweep*sweep)*facing*.75;col+=uEdge*uGlow*.3*(fresnel+facing*.3);
col+=vec3(1.,.96,.88)*spot(world)*(.3+.55*max(dot(nw,-uSpotDir),0.));
gl_FragColor=vec4(clamp(col,0.,2.5),uOpacity);
vec4 clip=projectionMatrix*viewMatrix*vec4(world,1.);gl_FragDepth=clip.z/clip.w*.5+.5;}`;
const WATER_V='uniform mat4 textureMatrix;varying vec4 vMirror;varying vec3 vWorld;void main(){vMirror=textureMatrix*vec4(position,1.);vWorld=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const WATER_F=`uniform vec3 color;uniform sampler2D tDiffuse;uniform float uTime;varying vec4 vMirror;varying vec3 vWorld;${NOISE}${SPOT}
void main(){vec2 flow=vWorld.xz*vec2(.35,1.1);float ripple=noise(flow+vec2(0.,uTime*.7))*.6+noise(flow*2.3-vec2(uTime*.4,uTime*1.1))*.4;
float near=smoothstep(-160.,8.,vWorld.z);vec4 uv=vMirror;uv.x+=(ripple-.5)*uv.w*(.012+near*.05);uv.y+=(noise(flow*1.7+uTime)-.5)*uv.w*(.006+near*.025);
vec3 mirror=texture2DProj(tDiffuse,uv).rgb;vec3 view=normalize(cameraPosition-vWorld);float fresnel=mix(.35,1.,pow(clamp(1.-view.y,0.,1.),4.));
vec3 deep=mix(vec3(.16,.05,.22),vec3(.55,.16,.42),1.-near);vec3 col=mix(deep,mirror*color,fresnel);
float across=vWorld.x*.06;float path=exp(-across*across)*(1.-near*.6);col+=vec3(1.,.7,.4)*step(.86,ripple)*path*.5;col+=vec3(1.,.95,.85)*spot(vWorld)*(.35+ripple*.3);
gl_FragColor=vec4(col,1.);}`;
const HSKY_V='varying vec3 vWorld;void main(){vWorld=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const HSKY_F=`uniform vec3 uSun;varying vec3 vWorld;void main(){vec3 dir=normalize(vWorld-cameraPosition);float up=dir.y;
vec3 col=mix(vec3(1.,.55,.28),vec3(.98,.3,.45),smoothstep(0.,.12,up));col=mix(col,vec3(.55,.16,.6),smoothstep(.1,.32,up));col=mix(col,vec3(.16,.06,.32),smoothstep(.3,.75,up));
float sun=clamp(dot(dir,normalize(uSun)),0.,1.);col=min(col+vec3(.22,.1,.04)*pow(sun,8.),vec3(.98));gl_FragColor=vec4(col,1.);}`;
const CUT_V='uniform float uSway;uniform float uTime;varying vec2 vUv;varying vec3 vWorld;void main(){vUv=uv;vec3 p=position;vWorld=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}';
const CUT_F=`uniform sampler2D tMap;uniform float uGlow;uniform float uOpacity;varying vec2 vUv;varying vec3 vWorld;
void main(){vec4 c=texture2D(tMap,vUv);if(c.a<.02)discard;c.rgb*=(1.+uGlow);gl_FragColor=vec4(c.rgb,c.a*uOpacity);}`;
const RING_F='uniform float uLife;uniform vec3 uColor;varying vec2 vUv;void main(){float d=length(vUv-.5)*2.;float ring=smoothstep(.08,0.,abs(d-.8))+smoothstep(.05,0.,abs(d-.55))*.5;float a=ring*(1.-uLife)*step(d,1.);gl_FragColor=vec4(uColor,a);}';
const DROP_V=`attribute vec3 aVelocity;attribute float aStart;uniform float uTime;uniform float uPixel;varying float vLife;
void main(){float age=uTime-aStart;vec3 p=position+aVelocity*age+vec3(0.,-11.,0.)*age*age*.5;vLife=(age<0.||age>1.4||p.y<-.1)?1.:age/1.4;
vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=uPixel*(.35-vLife*.25)*.22/-mv.z;gl_Position=projectionMatrix*mv;}`;
const DROP_F='varying float vLife;void main(){if(vLife>=1.)discard;float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.15,d)*(1.-vLife);gl_FragColor=vec4(vec3(1.,.9,.95)*a,a);}';
const DECK_V=`varying vec3 vWorld;varying vec3 vNormal;varying float vTone;
void main(){vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);vWorld=world.xyz;vNormal=normalize(mat3(modelMatrix*instanceMatrix)*normal);
vTone=fract(sin(float(gl_InstanceID)*12.9898)*43758.5453);gl_Position=projectionMatrix*viewMatrix*world;}`;
const DECK_F=`uniform vec3 uWood;uniform vec3 uNeon;uniform float uEdgeZ;varying vec3 vWorld;varying vec3 vNormal;varying float vTone;${NOISE}${SPOT}
void main(){float grain=noise(vec2(vWorld.x*7.,vWorld.z*.6))*.6+noise(vec2(vWorld.x*23.,vWorld.z*2.4))*.4;vec3 wood=uWood*(.72+.42*vTone)*(.78+.4*grain);
float top=smoothstep(.4,.9,vNormal.y);float far=smoothstep(9.,0.,vWorld.z-uEdgeZ);vec3 col=wood*mix(.66,1.,top)*(.5+.55*far);
col+=vec3(1.,.5,.35)*.16*top*far;col+=uNeon*exp(-max(vWorld.z-uEdgeZ,0.)*2.2)*.3*top;col+=vec3(1.,.95,.85)*spot(vWorld)*.75;gl_FragColor=vec4(col,1.);}`;
const BEAM_V='varying vec2 vUv;varying float vFacing;void main(){vUv=uv;vec3 n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vFacing=abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}';
const BEAM_F='uniform float uPower;varying vec2 vUv;varying float vFacing;void main(){float along=smoothstep(0.,.85,vUv.y);float a=along*pow(vFacing,1.4)*.5*uPower;gl_FragColor=vec4(vec3(1.,.95,.85)*a,1.);}';
const GLOW_F='uniform vec3 uColor;uniform float uPower;varying vec2 vUv;void main(){float d=length(vUv-.5)*2.;float a=(smoothstep(1.,0.,d)*.35+smoothstep(.22,0.,d))*uPower;gl_FragColor=vec4(uColor*a,1.);}';
const BAND_F='uniform vec3 uColor;uniform float uPower;varying vec2 vUv;void main(){float y=(vUv.y-.5)*2.;float a=(exp(-y*y*9.)*.55+exp(-y*y*900.))*uPower;gl_FragColor=vec4(mix(uColor,vec3(1.),exp(-y*y*900.)*.6)*a,1.);}';
const BULB_V='attribute float aPhase;uniform float uTime;uniform float uPixel;varying float vLight;void main(){vLight=.7+.3*sin(uTime*2.2+aPhase*6.2831);vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=uPixel*.3/-mv.z;gl_Position=projectionMatrix*mv;}';
const BULB_F='varying float vLight;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(smoothstep(1.,0.,d)*.4+smoothstep(.3,0.,d))*vLight;gl_FragColor=vec4(vec3(1.,.82,.5)*a,1.);}';
const ROTOR_F=`uniform float uTime;uniform float uSpin;uniform float uOpacity;varying vec2 vUv;
void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float sector=3.14159265;float behind=mod(atan(p.y,p.x)-uTime*uSpin,sector);
float blade=exp(-behind*4.5)+exp(-(sector-behind)*50.)*.7;float a=(blade*.85+.12)*smoothstep(1.,.97,r)*smoothstep(.05,.12,r)*uOpacity;gl_FragColor=vec4(vec3(.07,.05,.09),a);}`;

/* signed distance field of one glyph (Felzenszwalb) */
const FONT_PX=220,SPREAD_PX=22,INF=1e20;
function t1d(f,n,d,v,z){let k=0;v[0]=0;z[0]=-INF;z[1]=INF;
  for(let q=1;q<n;q++){let s=(f[q]+q*q-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);while(s<=z[k]){k--;s=(f[q]+q*q-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);}k++;v[k]=q;z[k]=s;z[k+1]=INF;}
  k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;d[q]=(q-v[k])*(q-v[k])+f[v[k]];}}
function distTo(mask,w,h,on){const g=new Float64Array(w*h),s=Math.max(w,h),f=new Float64Array(s),d=new Float64Array(s),v=new Int32Array(s),z=new Float64Array(s+1);
  for(let i=0;i<g.length;i++)g[i]=(mask[i]===on)?0:INF;
  for(let x=0;x<w;x++){for(let y=0;y<h;y++)f[y]=g[y*w+x];t1d(f,h,d,v,z);for(let y=0;y<h;y++)g[y*w+x]=d[y];}
  for(let y=0;y<h;y++){for(let x=0;x<w;x++)f[x]=g[y*w+x];t1d(f,w,d,v,z);for(let x=0;x<w;x++)g[y*w+x]=d[x];}return g;}
function glyphField(ch,font,H){
  const c=document.createElement('canvas'),x=c.getContext('2d');x.font=`400 ${FONT_PX}px ${font}`;
  const m=x.measureText(ch),iw=Math.ceil(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),ih=Math.ceil(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent);
  const w=iw+SPREAD_PX*2,h=ih+SPREAD_PX*2;c.width=w;c.height=h;x.font=`400 ${FONT_PX}px ${font}`;x.fillStyle='#fff';
  x.fillText(ch,SPREAD_PX+m.actualBoundingBoxLeft,SPREAD_PX+m.actualBoundingBoxAscent);
  const px=x.getImageData(0,0,w,h).data,mask=new Uint8Array(w*h);for(let i=0;i<mask.length;i++)mask[i]=px[i*4+3]>127?1:0;
  const ti=distTo(mask,w,h,1),to=distTo(mask,w,h,0),data=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){const i=y*w+xx,s=Math.sqrt(ti[i])-Math.sqrt(to[i]);data[(h-1-y)*w+xx]=Math.round(clamp01(.5+s/(SPREAD_PX*2))*255);}
  const tex=new T.DataTexture(data,w,h,T.RedFormat,T.UnsignedByteType);tex.unpackAlignment=1;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  const sc=H/ih;return{tex,width:w*sc,height:h*sc,spread:SPREAD_PX*sc,texel:sc};
}
function neonScript(text,font){
  const c=document.createElement('canvas'),x=c.getContext('2d');c.width=1024;c.height=300;
  x.font=`400 150px ${font}`;x.textAlign='center';x.textBaseline='middle';
  for(const [b,col] of[[42,'#ff2f8f'],[20,'#ff5fae'],[8,'#ffc2e4']]){x.shadowBlur=b;x.shadowColor=col;x.fillStyle=col;x.fillText(text,512,150);}
  x.shadowBlur=0;x.fillStyle='#fff4fb';x.fillText(text,512,150);return new T.CanvasTexture(c);
}
const easeOutBack=p=>1+2.4*Math.pow(p-1,3)+1.4*Math.pow(p-1,2),easeInOut=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
const TITLE_Z=-12,NUMERAL_Z=-19,DECK_TOP=.55,DECK_EDGE=.3,BEAM_ANGLE=6,FLICKER=[1,0,1,.2,1,0,1];
const TITLE='BANGALORE',NUMERAL='KIT',SCRIPT='Starter';
const PAL_T={top:'#ffeab0',mid:'#ffa53d',bottom:'#ff3a6e',side:'#4a1260',edge:'#ffe08a'},PAL_N={top:'#ffb8e6',mid:'#f0389a',bottom:'#6a24d8',side:'#250845',edge:'#ff8fdc'};
const TS={height:3.6,depth:1.3,bevel:.12},NS={height:15,depth:3,bevel:.36};

const H={on:true,t:0,ready:false,wanted:0,lastCrime:0,leaving:-1};
const hTime={value:0},shine={value:-9};
const spotU={uSpotPos:{value:new V()},uSpotDir:{value:new V(0,-1,0)},uSpotCos:{value:Math.cos(BEAM_ANGLE*PI/180)},uSpotReach:{value:30},uSpotPower:{value:0}};
const L1=o=>{o.traverse(c=>c.layers.enable(1));return o;};
const hAdd=o=>{heroScene.add(L1(o));return o;};
const letters=[],hRings=[],hAutos=[];let titleLetters=[],numeralLetters=[],script,water,boards,posts,bulbs,heli,mainRotor,tailRotor,beam,lamp,bRed,bBlue,drops,dropG,dropPos,dropVel,dropStart;
const hRest={eye:new V(),target:new V()},hoverP=new V();let titleScale=1,riseDepth=16,heliW=4.2;
const glowMat=(c,p)=>new T.ShaderMaterial({uniforms:{uColor:{value:new T.Color(c)},uPower:{value:p}},vertexShader:QV,fragmentShader:GLOW_F,transparent:true,depthWrite:false,blending:T.AdditiveBlending});

async function buildHero(){
  await Promise.race([Promise.all([document.fonts.load('400 220px Bungee'),document.fonts.load('400 150px Yellowtail')]),new Promise(r=>setTimeout(r,3000))]).catch(()=>0);
  /* sky for the reflection only (the hero camera sees the city's sky instead) */
  const hs=new T.Mesh(new T.SphereGeometry(600,32,16),new T.ShaderMaterial({uniforms:{uSun:{value:new V(.18,.1,-1)}},vertexShader:HSKY_V,fragmentShader:HSKY_F,side:T.BackSide,depthWrite:false}));
  hs.renderOrder=-10;heroScene.add(hs);
  /* lights for the 3D bits */
  hAdd(new T.HemisphereLight(0xff9fc0,0x3a1240,1.0));const kl=new T.DirectionalLight(0xffb070,1.3);kl.position.set(6,8,-20);hAdd(kl);const fl=new T.DirectionalLight(0xff6fae,.6);fl.position.set(-8,4,12);hAdd(fl);
  /* letters */
  const inv=new T.Matrix4();
  const carve=(ch,s,pal)=>{const f=glyphField(ch,'Bungee',s.height);
    const mat=new T.ShaderMaterial({uniforms:{tField:{value:f.tex},uBox:{value:new V(f.width/2,f.height/2,s.depth/2)},uSpread:{value:f.spread},uHalfDepth:{value:s.depth/2},uBevel:{value:s.bevel},uTexel:{value:f.texel},uInverseModel:{value:new T.Matrix4()},
      uFaceTop:{value:new T.Color(pal.top)},uFaceMid:{value:new T.Color(pal.mid)},uFaceBottom:{value:new T.Color(pal.bottom)},uSide:{value:new T.Color(pal.side)},uEdge:{value:new T.Color(pal.edge)},uShine:shine,uGlow:{value:0},uOpacity:{value:1},...spotU},
      vertexShader:LETTER_V,fragmentShader:LETTER_F});mat.extensions.fragDepth=true;
    const m=new T.Mesh(new T.BoxGeometry(f.width,f.height,s.depth),mat);m.onBeforeRender=()=>{inv.copy(m.matrixWorld).invert();mat.uniforms.uInverseModel.value.copy(inv);};
    return{mesh:m,ink:f.width-f.spread*2};};
  const tG=new T.Group(),nG=new T.Group();H.tG=tG;H.nG=nG;
  for(const ch of TITLE){titleLetters.push(carve(ch,TS,PAL_T));await new Promise(r=>setTimeout(r,0));}
  for(const ch of NUMERAL){numeralLetters.push(carve(ch,NS,PAL_N));await new Promise(r=>setTimeout(r,0));}
  titleLetters.forEach(({mesh},i)=>{tG.add(mesh);letters.push({mesh,rest:new V(),tilt:((i*37)%7)/7-.5,delay:.5+i*.11,glow:0,hover:0,jump:-9,splashed:false,prevY:-1});});
  numeralLetters.forEach(({mesh})=>{nG.add(mesh);letters.push({mesh,rest:new V(),tilt:0,delay:1.75,glow:0,hover:0,jump:-9,splashed:false,prevY:-1});});
  hAdd(nG);hAdd(tG);
  const st=neonScript(SCRIPT,'Yellowtail');
  script=new T.Mesh(new T.PlaneGeometry(13,13*300/1024),new T.ShaderMaterial({uniforms:{tMap:{value:st},uGlow:{value:.05},uOpacity:{value:0},uSway:{value:0},uTime:hTime},vertexShader:CUT_V,fragmentShader:CUT_F,transparent:true,depthWrite:false}));
  tG.add(L1(script));
  /* pier: boards, posts, string lights, neon */
  const BN=70,BL=14,dm=new T.Object3D();
  boards=new T.InstancedMesh(new T.BoxGeometry(.44,.14,BL),new T.ShaderMaterial({uniforms:{uWood:{value:new T.Color('#8a5a48')},uNeon:{value:new T.Color('#ff4fa0')},uEdgeZ:{value:DECK_EDGE},...spotU},vertexShader:DECK_V,fragmentShader:DECK_F}),BN);
  for(let i=0;i<BN;i++){dm.position.set((i-BN/2)*.48,DECK_TOP-.07-((i*7)%3)*.008,DECK_EDGE+BL/2);dm.updateMatrix();boards.setMatrixAt(i,dm.matrix);}hAdd(boards);
  const PN=10,PH=2.4,px=i=>(i-(PN-1)/2)*3.6,pTop=DECK_TOP+.75;
  posts=new T.InstancedMesh(new T.CylinderGeometry(.12,.14,PH,12),new T.ShaderMaterial({uniforms:{uWood:{value:new T.Color('#b07c62')},uNeon:{value:new T.Color('#ff4fa0')},uEdgeZ:{value:DECK_EDGE+3},...spotU},vertexShader:DECK_V,fragmentShader:DECK_F}),PN);
  for(let i=0;i<PN;i++){dm.position.set(px(i),pTop-PH/2,DECK_EDGE+.15);dm.updateMatrix();posts.setMatrixAt(i,dm.matrix);}hAdd(posts);
  const BPS=9,bc=(PN-1)*BPS,bp=new Float32Array(bc*3),bph=new Float32Array(bc);
  for(let s=0;s<PN-1;s++)for(let k=0;k<BPS;k++){const u=(k+.5)/BPS,i=s*BPS+k;bp.set([px(s)+u*3.6,pTop-.05-Math.sin(u*PI)*.32,DECK_EDGE+.15],i*3);bph[i]=(i*.618)%1;}
  const bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(bp,3));bg.setAttribute('aPhase',new T.BufferAttribute(bph,1));
  bulbs=new T.Points(bg,new T.ShaderMaterial({uniforms:{uTime:hTime,uPixel:{value:0}},vertexShader:BULB_V,fragmentShader:BULB_F,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));hAdd(bulbs);
  const ne=new T.Mesh(new T.PlaneGeometry(PN*3.6+4,.7),new T.ShaderMaterial({uniforms:{uColor:{value:new T.Color('#ff3f9a')},uPower:{value:.55}},vertexShader:QV,fragmentShader:BAND_F,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  ne.position.set(0,DECK_TOP+.02,DECK_EDGE-.02);hAdd(ne);
  /* autos parked on the pier, standing in for the cast */
  [[-7.4,4.2,.9],[7.4,4.2,-.9]].forEach(([x,z,r],i)=>{const g=new T.Group();const m=new T.Mesh(autoGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.15,emissive:'#ff3f9a',emissiveIntensity:0}));
    g.add(m);g.scale.setScalar(1.15);g.rotation.y=r;g.position.set(x,DECK_TOP,z);g.userData={x,z,delay:2.25+i*.12,hop:-9};hAdd(g);hAutos.push(g);});
  /* police helicopter: low-poly body, rotor discs, searchlight */
  heli=new T.Group();const hb={pos:[],col:[]};
  boxInto(hb,2.2,1.1,1.1,0,0,0,'#1d1630');boxInto(hb,1.1,.9,1.0,1.25,-.05,0,'#2c2440');boxInto(hb,.5,.7,.9,1.95,-.1,0,'#8ec9ff');
  boxInto(hb,2.2,.28,.28,-1.9,.15,0,'#1d1630');boxInto(hb,.5,.9,.12,-3,.5,0,'#ff3f9a');boxInto(hb,2.6,.08,.1,.2,-.85,.45,'#0e0a16');boxInto(hb,2.6,.08,.1,.2,-.85,-.45,'#0e0a16');
  boxInto(hb,.08,.35,.08,-.3,-.68,.45,'#0e0a16');boxInto(hb,.08,.35,.08,.8,-.68,.45,'#0e0a16');boxInto(hb,.08,.35,.08,-.3,-.68,-.45,'#0e0a16');boxInto(hb,.08,.35,.08,.8,-.68,-.45,'#0e0a16');
  boxInto(hb,.3,.25,.6,.2,.68,0,'#0e0a16');boxInto(hb,2.21,.12,1.11,0,.1,0,'#f3eef7');
  heli.add(new T.Mesh(geoFrom(hb),new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.3})));
  const rm=s=>new T.ShaderMaterial({uniforms:{uTime:hTime,uSpin:{value:s},uOpacity:{value:1}},vertexShader:QV,fragmentShader:ROTOR_F,transparent:true,depthWrite:false,side:T.DoubleSide});
  mainRotor=new T.Mesh(new T.CircleGeometry(2.8,64),rm(17));mainRotor.rotation.set(-PI/2,.07,0);mainRotor.position.set(.2,.85,0);
  tailRotor=new T.Mesh(new T.CircleGeometry(.45,32),rm(-34));tailRotor.position.set(-3,.45,.12);heli.add(mainRotor,tailRotor);
  beam=new T.Mesh(new T.ConeGeometry(1,1,40,1,true),new T.ShaderMaterial({uniforms:{uPower:{value:0}},vertexShader:BEAM_V,fragmentShader:BEAM_F,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));beam.geometry.translate(0,-.5,0);
  lamp=new T.Mesh(new T.PlaneGeometry(2.2,2.2),glowMat('#fff4dc',0));bRed=new T.Mesh(new T.PlaneGeometry(1.1,1.1),glowMat('#ff3048',0));bBlue=new T.Mesh(new T.PlaneGeometry(1.1,1.1),glowMat('#3c7bff',0));
  [heli,beam,lamp,bRed,bBlue].forEach(hAdd);
  /* the bay */
  water=new T.Reflector(new T.PlaneGeometry(900,900),{textureWidth:Math.round(Math.min(innerWidth,1600)*DPR*.5),textureHeight:Math.round(Math.min(innerHeight,1000)*DPR*.5),clipBias:.003,color:0xffffff,
    shader:{uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},uTime:{value:0}},vertexShader:WATER_V,fragmentShader:WATER_F}});
  const wm=water.material;wm.uniforms.uTime=hTime;Object.assign(wm.uniforms,spotU);wm.uniforms.color.value=new T.Color('#ffd9ec');water.rotation.x=-PI/2;hAdd(water);
  for(let i=0;i<10;i++){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:{uLife:{value:1},uColor:{value:new T.Color('#ffebf3')}},vertexShader:QV,fragmentShader:RING_F,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.rotation.x=-PI/2;m.visible=false;hAdd(m);hRings.push({mesh:m,start:-9,size:1});}
  const DN=720;dropG=new T.BufferGeometry();dropPos=new Float32Array(DN*3);dropVel=new Float32Array(DN*3);dropStart=new Float32Array(DN).fill(-99);
  dropG.setAttribute('position',new T.BufferAttribute(dropPos,3));dropG.setAttribute('aVelocity',new T.BufferAttribute(dropVel,3));dropG.setAttribute('aStart',new T.BufferAttribute(dropStart,1));
  drops=new T.Points(dropG,new T.ShaderMaterial({uniforms:{uTime:hTime,uPixel:{value:0}},vertexShader:DROP_V,fragmentShader:DROP_F,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));drops.frustumCulled=false;hAdd(drops);
  heroLayout();
}
let ringC=0,dropC=0;
function splash(at,w,p){
  const r=hRings[ringC++%hRings.length];r.start=hTime.value;r.size=w*2.4;r.mesh.position.set(at.x,.03,at.z);r.mesh.visible=true;
  const n=Math.round(40+70*p);
  for(let i=0;i<n;i++){const k=dropC++%720,s=(Math.random()-.5)*w;dropPos[k*3]=at.x+s;dropPos[k*3+1]=.05;dropPos[k*3+2]=at.z+(Math.random()-.5)*.8;dropVel[k*3]=s*1.6+(Math.random()-.5)*2;dropVel[k*3+1]=(3+Math.random()*6)*p;dropVel[k*3+2]=(Math.random()-.3)*2.4;dropStart[k]=hTime.value-Math.random()*.06;}
  dropG.attributes.position.needsUpdate=dropG.attributes.aVelocity.needsUpdate=dropG.attributes.aStart.needsUpdate=true;
}
function heroLayout(){
  if(!H.tG)return;
  const w=innerWidth,h=innerHeight,asp=w/h,tall=asp<.9;
  heroCam.aspect=asp;heroCam.fov=tall?52:36;heroCam.updateProjectionMatrix();
  drops.material.uniforms.uPixel.value=bulbs.material.uniforms.uPixel.value=h*DPR;
  hRest.eye.set(0,tall?2.2:2.1,16);hRest.target.set(0,tall?8.4:6,-14);
  const half=z=>Math.tan(heroCam.fov*PI/360)*(hRest.eye.z-z)*asp;
  hoverP.set(half(-17)*(tall?-.4:.72),tall?21.6:13.2,-17);
  const gap=TS.height*.06,rows=tall?[titleLetters.slice(0,5),titleLetters.slice(5)]:[titleLetters];
  const rw=rows.map(r=>r.reduce((s,i)=>s+i.ink,0)+gap*(r.length-1)),widest=Math.max(...rw);
  titleScale=Math.min(1.25,((tall?.9:.66)*2*half(TITLE_Z))/widest);H.tG.scale.setScalar(titleScale);H.tG.position.set(0,tall?15.4:10.4,TITLE_Z);
  riseDepth=(H.tG.position.y+TS.height*2.6)/titleScale;
  let li=0;rows.forEach((row,ri)=>{let x=-rw[ri]/2;const y=-ri*TS.height*1.08;for(const it of row){letters[li++].rest.set(x+it.ink/2,y,-Math.pow((x+it.ink/2)/10,2)*2);x+=it.ink+gap;}});
  const low=-(rows.length-1)*TS.height*1.08;script.position.set(tall?0:rw[0]*.18,low-TS.height*1.05,1.6);script.rotation.z=.08;
  const ng=NS.height*.05,nw=numeralLetters.reduce((s,i)=>s+i.ink,0)+ng*(numeralLetters.length-1),nsc=Math.min(1,((tall?.95:.55)*2*half(NUMERAL_Z))/nw);let nx=-nw/2;
  H.nG.scale.setScalar(nsc);H.nG.position.set(0,(NS.height/2)*nsc-.9,NUMERAL_Z);H.nG.rotation.set(0,-.16,.04);
  numeralLetters.forEach((it,i)=>{letters[titleLetters.length+i].rest.set(nx+it.ink/2,0,0);nx+=it.ink+ng;});
  hAutos.forEach((a,i)=>{const sx=tall?[-2.6,2.6][i]:a.userData.x;a.position.x=sx;a.scale.setScalar(1.15);a.userData.hide=tall;});
}
/* hero input */
const hPtr=new T.Vector2(),hLook=new T.Vector2(),hRay=new T.Raycaster();let hHover=null,lockUntil=-9,shake=0;const lockAt=new V();
function heroPick(e){hPtr.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);hRay.setFromCamera(hPtr,heroCam);hRay.layers.set(1);
  const hs=hRay.intersectObjects([...letters.map(l=>l.mesh),...hAutos],true);return hs[0]?hs[0].object:null;}
function heroHover(e){if(!H.ready)return;const o=heroPick(e);hHover=hTime.value>1.2?o:null;canvas.style.cursor=hHover?'pointer':'default';}
function heroClick(e){
  const o=heroPick(e);if(!o)return;
  const L=letters.find(l=>l.mesh===o);
  if(L){L.jump=hTime.value;L.mesh.getWorldPosition(lockAt);lockUntil=hTime.value+2.6;bump(1);blip(660);return;}
  const a=hAutos.find(g=>g===o.parent||g===o);if(a){a.userData.hop=hTime.value;honk();a.getWorldPosition(lockAt);lockUntil=hTime.value+2;bump(1);}
}
const tmpW=new V(),hEye=new V(),hTgt=new V(),hOff=new V(),sph=new T.Spherical(),spotP=new V(),beamAim=new V(),beamT=new V(0,6,-6),beamD=new V(),DOWN=new V(0,-1,0);
function heroUpdate(dt){
  const t=hTime.value;
  const intro=reduce?1:easeInOut(clamp01(t/2.6));
  hLook.x=damp(hLook.x,hPtr.x,1/.9,dt);hLook.y=damp(hLook.y,hPtr.y,1/.9,dt);
  hEye.set(0,34,46).lerp(hRest.eye,intro);hTgt.set(0,4,-40).lerp(hRest.target,intro);
  if(H.leaving>=0){const p=easeInOut(clamp01((t-H.leaving)/1.3));hEye.y+=p*30;hEye.z-=p*40;hTgt.y+=p*12;}
  hOff.copy(hEye).sub(hTgt);sph.setFromVector3(hOff);sph.theta+=7*PI/180*hLook.x;sph.phi+=3.5*PI/180*hLook.y;hOff.setFromSpherical(sph);
  heroCam.position.copy(hTgt).add(hOff);shake=Math.max(0,shake-dt*2.4);heroCam.position.x+=Math.sin(t*71)*shake*.35;heroCam.position.y+=Math.cos(t*59)*shake*.3;heroCam.lookAt(hTgt);
  /* helicopter + searchlight */
  const arrive=reduce?1:easeInOut(clamp01((t-2.6)/1.6)),away=(1-arrive)*34;
  const hx=hoverP.x+away+(reduce?0:Math.sin(t*.45)*.7),hy=hoverP.y+(reduce?0:Math.sin(t*1.3)*.16)+(1-arrive)*4;
  heli.position.set(hx,hy,hoverP.z);heli.rotation.z=(reduce?0:Math.sin(t*.6)*.05)-(1-arrive)*.2;heli.rotation.y=-.35;
  spotP.set(hx+1.5,hy-.5,hoverP.z+.6);
  const sw=.5+.5*Math.sin(t*.21);
  if(t<lockUntil)beamAim.copy(lockAt);else beamAim.set(Math.sin(t*.33)*7,lerp(H.tG.position.y,DECK_TOP+1.4,sw),lerp(TITLE_Z,2.6,sw));
  beamT.lerp(beamAim,1-Math.exp(-3*dt));beamD.copy(beamT).sub(spotP);const reach=beamD.length();beamD.divideScalar(reach);
  spotU.uSpotPos.value.copy(spotP);spotU.uSpotDir.value.copy(beamD);spotU.uSpotReach.value=reach;spotU.uSpotPower.value=arrive;
  beam.position.copy(spotP);beam.quaternion.setFromUnitVectors(DOWN,beamD);const bw=Math.tan(BEAM_ANGLE*PI/180)*(reach+3);beam.scale.set(bw,reach+3,bw);beam.material.uniforms.uPower.value=arrive;
  const blink=t%1.1;lamp.position.copy(spotP);bRed.position.set(hx-2.9,hy+.95,hoverP.z+.2);bBlue.position.set(hx+.2,hy+.75,hoverP.z+.2);
  [lamp,bRed,bBlue].forEach(m=>m.quaternion.copy(heroCam.quaternion));
  lamp.material.uniforms.uPower.value=arrive;bRed.material.uniforms.uPower.value=blink<.14?arrive:.1*arrive;bBlue.material.uniforms.uPower.value=blink>.55&&blink<.69?arrive:.1*arrive;
  /* letters */
  letters.forEach((L,i)=>{
    const isN=i>=titleLetters.length,p=clamp01((t-L.delay)/(isN?.5:.95)),m=L.mesh,hv=hHover===m?1:0,ja=t-L.jump,j=ja<1.1?Math.sin(ja/1.1*PI):0;
    L.hover=damp(L.hover,hv,8,dt);L.glow=damp(L.glow,hv+j,6,dt);
    const fall=isN?1-p*p:0,rise=isN?0:1-easeOutBack(p),bob=reduce||isN?0:Math.sin(t*1.15+i*.7)*.14;
    let sink=0;if(H.leaving>=0)sink=easeInOut(clamp01((t-H.leaving-i*.04)/1))*riseDepth;
    m.position.set(L.rest.x,L.rest.y-rise*riseDepth+fall*30+bob+L.hover*.35+j*2.2-sink,L.rest.z);
    m.rotation.set(0,ja<1.1?ja/1.1*PI*2:-L.rest.x*.012,L.tilt*.06+(isN?0:Math.sin(t*.8+i)*.015));m.material.uniforms.uGlow.value=L.glow;
    m.getWorldPosition(tmpW);const thru=isN?p>=1:L.prevY<0&&tmpW.y>=0;L.prevY=tmpW.y;
    if(!L.splashed&&thru&&p>0){L.splashed=true;if(!reduce){splash(tmpW.setY(0),isN?7:2.4,isN?2.2:1.1);if(isN){shake=1;burst(120,.01,1.2,.35);}}}
  });
  shine.value=reduce?-9:((t%6.5)/1.6)*6-4;
  const nn=t-2.5,fl=nn<0?0:nn>.9?1:FLICKER[Math.min(6,Math.floor(nn*7.7))];script.material.uniforms.uOpacity.value=fl*(reduce?1:.94+Math.sin(t*13)*.06);
  hAutos.forEach(a=>{const u=a.userData,p=clamp01((t-u.delay)/.8),ha=t-u.hop,hp=ha<.8?Math.sin(ha/.8*PI):0;a.position.y=DECK_TOP+(1-easeOutBack(p))*2+hp*1.2;a.visible=p>0&&!u.hide;a.children[0].material.emissiveIntensity=hp*.6;});
  heli.children[0].visible=true;
  hRings.forEach(r=>{const life=(t-r.start)/1.4;r.mesh.visible=life>=0&&life<1;r.mesh.material.uniforms.uLife.value=life;r.mesh.scale.setScalar(r.size*(.25+.75*Math.sqrt(clamp01(life))));});
}
