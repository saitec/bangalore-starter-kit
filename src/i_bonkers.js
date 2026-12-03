
/* ================= BONKERS: extra post FX, cheats, badges, radio, photo mode, confetti ================= */
/* --- more passes --- */
const GOD=new T.ShaderPass({uniforms:{tDiffuse:{value:null},sunP:{value:new T.Vector2(.5,.5)},str:{value:0},tint:{value:new T.Color('#ffb48a')}},vertexShader:QV,
  fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 sunP;uniform float str;uniform vec3 tint;varying vec2 vUv;
  void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;if(str<.01){gl_FragColor=vec4(c,1.);return;}
  vec2 st=(vUv-sunP)/48.*.9;vec2 uv=vUv;float il=1.;vec3 acc=vec3(0.);
  for(int i=0;i<48;i++){uv-=st;vec3 s=texture2D(tDiffuse,clamp(uv,0.,1.)).rgb;float l=max(dot(s,vec3(.3,.59,.11))-.72,0.);acc+=s*l*il;il*=.965;}
  gl_FragColor=vec4(c+acc/48.*str*tint*3.,1.);}`});
const STREAK=new T.ShaderPass({uniforms:{tDiffuse:{value:null},px:{value:.001},str:{value:.5},tint:{value:new T.Color('#ff7dc0')}},vertexShader:QV,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float px,str;uniform vec3 tint;varying vec2 vUv;
  void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;vec3 a=vec3(0.);
  for(int i=-14;i<=14;i++){vec3 s=texture2D(tDiffuse,vUv+vec2(float(i)*px*7.,0.)).rgb;float l=max(max(s.r,max(s.g,s.b))-1.05,0.);a+=l*exp(-abs(float(i))*.16);}
  gl_FragColor=vec4(c+a*str*tint*.35,1.);}`});
const ZOOM=new T.ShaderPass({uniforms:{tDiffuse:{value:null},amt:{value:0}},vertexShader:QV,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float amt;varying vec2 vUv;
  void main(){if(amt<.002){gl_FragColor=texture2D(tDiffuse,vUv);return;}vec2 d=vUv-.5;vec3 a=vec3(0.);
  for(int i=0;i<12;i++){a+=texture2D(tDiffuse,vUv-d*amt*float(i)/12.).rgb;}vec3 c=a/12.;
  float ln=step(.985,fract(atan(d.y,d.x)*9.549+0.))*smoothstep(.25,.7,length(d))*amt*6.;gl_FragColor=vec4(c+ln,1.);}`});
const FX=new T.ShaderPass({uniforms:{tDiffuse:{value:null},heat:{value:0},mode:{value:0},time:{value:0},res:{value:new T.Vector2(1,1)}},vertexShader:QV,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float mode,time,heat;uniform vec2 res;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
  float bayer(vec2 p){vec2 q=mod(p,4.);int i=int(q.x)+int(q.y)*4;float m[16];
    m[0]=0.;m[1]=8.;m[2]=2.;m[3]=10.;m[4]=12.;m[5]=4.;m[6]=14.;m[7]=6.;m[8]=3.;m[9]=11.;m[10]=1.;m[11]=9.;m[12]=15.;m[13]=7.;m[14]=13.;m[15]=5.;
    for(int k=0;k<16;k++){if(k==i)return m[k]/16.;}return 0.;}
  void main(){vec2 uv=vUv;vec3 c;
  float hb=smoothstep(.12,.36,uv.y)*(1.-smoothstep(.36,.62,uv.y))*heat;uv+=vec2(sin(uv.y*190.+time*7.)+sin(uv.y*83.-time*4.3)*.6,cos(uv.x*60.+time*5.))*.0011*hb;
  if(mode<.5){gl_FragColor=texture2D(tDiffuse,uv);return;}
  if(mode<1.5){ /* VHS */
    float band=smoothstep(.0,.02,abs(fract(uv.y*.6-time*.12)-.5)-.47);uv.x+=(h(vec2(floor(uv.y*240.),floor(time*24.)))-.5)*.004+(1.-band)*.02*sin(time*40.);
    c=vec3(texture2D(tDiffuse,uv+vec2(.004,0.)).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv-vec2(.004,0.)).b);
    c=mix(vec3(L(c)),c,.75)*vec3(1.05,.97,1.02);c*=.88+.12*sin(uv.y*res.y*1.4);c+=(h(uv*res+time)-.5)*.12;c+=(1.-band)*.12;
    gl_FragColor=vec4(c,1.);return;}
  if(mode<2.5){ /* INK: comic linework over paper */
    vec2 p=1./res;float tl=L(texture2D(tDiffuse,uv+p*vec2(-1,1)).rgb),t=L(texture2D(tDiffuse,uv+p*vec2(0,1)).rgb),tr=L(texture2D(tDiffuse,uv+p*vec2(1,1)).rgb);
    float l=L(texture2D(tDiffuse,uv+p*vec2(-1,0)).rgb),r=L(texture2D(tDiffuse,uv+p*vec2(1,0)).rgb);
    float bl=L(texture2D(tDiffuse,uv+p*vec2(-1,-1)).rgb),b=L(texture2D(tDiffuse,uv+p*vec2(0,-1)).rgb),br=L(texture2D(tDiffuse,uv+p*vec2(1,-1)).rgb);
    float gx=-tl-2.*l-bl+tr+2.*r+br,gy=-tl-2.*t-tr+bl+2.*b+br;float e=smoothstep(.12,.35,length(vec2(gx,gy)));
    vec3 s=texture2D(tDiffuse,uv).rgb;float lum=L(s);vec3 paper=vec3(.99,.94,.9);vec3 tintc=mix(vec3(.96,.62,.58),paper,.55);
    vec3 col=mix(tintc,paper,step(.45,lum));float hat=step(.5,fract((gl_FragCoord.x+gl_FragCoord.y)*.18))*(1.-smoothstep(.15,.4,lum));
    float hat2=step(.5,fract((gl_FragCoord.x-gl_FragCoord.y)*.18))*(1.-smoothstep(.05,.2,lum));
    col=mix(col,vec3(.2,.1,.14),max(e,max(hat*.6,hat2*.7)));col+=max(s-1.,0.)*.4;gl_FragColor=vec4(col,1.);return;}
  if(mode<3.5){ /* THERMAL: startup heat vision */
    float v=clamp(L(texture2D(tDiffuse,uv).rgb)*1.1,0.,1.);
    vec3 a=mix(vec3(.05,.02,.2),vec3(.45,.05,.55),smoothstep(0.,.25,v));a=mix(a,vec3(.95,.15,.3),smoothstep(.25,.5,v));a=mix(a,vec3(1.,.6,.1),smoothstep(.5,.75,v));a=mix(a,vec3(1.,1.,.85),smoothstep(.75,1.,v));
    a*=.92+.08*sin(uv.y*res.y*.8+time*30.);gl_FragColor=vec4(a,1.);return;}
  /* 8-BIT */
  vec2 g=floor(uv*res/5.)*5./res;c=texture2D(tDiffuse,g+2.5/res).rgb;float d=bayer(floor(uv*res/5.))-.5;
  c=floor(clamp(c+d*.18,0.,1.)*5.)/5.;gl_FragColor=vec4(c,1.);}`});
{const ps=composer.passes,bi=ps.indexOf(bloom);ps.splice(bi+1,0,GOD,STREAK);const ti=ps.indexOf(tilt);ps.splice(ti+1,0,ZOOM,FX);}
/* glitch lives in the grade */
grade.uniforms.glitch={value:0};
grade.material.fragmentShader=grade.material.fragmentShader.replace('uniform vec3 lift;','uniform vec3 lift;uniform float glitch;').replace('void main(){vec2 d=vUv-.5;',
 'void main(){vec2 vUv=vUv;if(glitch>.01){float row=floor(vUv.y*36.);float g=step(.6,h(vec2(row,floor(time*20.))))*glitch;vUv.x+=(h(vec2(row,time))-.5)*.12*g;}vec2 d=vUv-.5;')
 .replace('vec3 c=vec3(texture2D(tDiffuse,vUv+d*ca*k).r','vec3 c=vec3(texture2D(tDiffuse,vUv+d*ca*k+vec2(glitch*.012,0.)).r').replace('texture2D(tDiffuse,vUv-d*ca*k).b)','texture2D(tDiffuse,vUv-d*ca*k-vec2(glitch*.012,0.)).b)');
grade.material.needsUpdate=true;
const FXN=['Cinema','VHS','Ink','Thermal','8-bit'];let fxMode=0,glitchT=0;
function setFX(i){fxMode=(i+FXN.length)%FXN.length;FX.uniforms.mode.value=fxMode;$('fxName').textContent=FXN[fxMode];glitchT=.5;blip(300+fxMode*120);if(fxMode)unlock('fx');}
$('bFX').addEventListener('click',()=>setFX(fxMode+1));

/* --- 2D overlay: confetti, floating cash, cursor sparkles, shooting stars --- */
const ov=$('ov'),ox=ov.getContext('2d');let parts=[],floats=[];
function ovSize(){ov.width=innerWidth*Math.min(devicePixelRatio,2);ov.height=innerHeight*Math.min(devicePixelRatio,2);ox.setTransform(Math.min(devicePixelRatio,2),0,0,Math.min(devicePixelRatio,2),0,0);}
addEventListener('resize',ovSize);ovSize();
const CONF=['#ff3f9a','#ffa04f','#fff1c4','#7dff9e','#b49cff','#5fe3ff','#ff7d8f'];
function confetti(x,y,n=90,spd=9){for(let i=0;i<n;i++){const a=Math.random()*PI*2,s=Math.random()*spd+3;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-6,r:Math.random()*PI,vr:(Math.random()-.5)*.4,w:4+Math.random()*6,h:6+Math.random()*8,c:CONF[i%CONF.length],life:1,kind:0});}}
function floatText(txt,x,y,col='#7dff9e'){floats.push({txt,x,y,t:0,col});}
function sparkle(x,y){if(parts.length>500)return;parts.push({x,y,vx:(Math.random()-.5)*1.4,vy:-Math.random()*1.4,r:0,vr:.1,w:3,h:3,c:Math.random()<.5?'#ff8cc4':'#ffd27a',life:1,kind:1});}
canvas.addEventListener('pointermove',e=>{if(!H.on&&e.pointerType!=='touch'&&Math.random()<.55)sparkle(e.clientX,e.clientY);});
function drawOverlay(dt){
  ox.clearRect(0,0,innerWidth,innerHeight);
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;
    if(p.kind===0){p.vy+=.28;p.vx*=.99;p.life-=dt*.45;}else{p.life-=dt*1.6;}
    if(p.life<=0||p.y>innerHeight+40){parts.splice(i,1);continue;}
    ox.save();ox.globalAlpha=Math.min(1,p.life*1.5);ox.translate(p.x,p.y);ox.rotate(p.r);ox.fillStyle=p.c;
    if(p.kind===1){ox.shadowColor=p.c;ox.shadowBlur=8;ox.beginPath();for(let k=0;k<4;k++){const a=k*PI/2;ox.lineTo(Math.cos(a)*5*p.life,Math.sin(a)*5*p.life);ox.lineTo(Math.cos(a+PI/4)*1.4,Math.sin(a+PI/4)*1.4);}ox.fill();}
    else ox.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*2)));ox.restore();}
  for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.t+=dt;if(f.t>1.6){floats.splice(i,1);continue;}
    const k=f.t/1.6,s=1+Math.sin(Math.min(1,f.t*6)*PI)*.35;ox.save();ox.globalAlpha=1-k*k;ox.translate(f.x,f.y-k*70);ox.scale(s,s);
    ox.font='28px Bungee, "Arial Black", sans-serif';ox.textAlign='center';ox.lineWidth=6;ox.strokeStyle='#14051f';ox.strokeText(f.txt,0,0);ox.fillStyle=f.col;ox.fillText(f.txt,0,0);ox.restore();}
}
const shoot=new T.Line(new T.BufferGeometry().setFromPoints([new V(),new V()]),new T.LineBasicMaterial({color:new T.Color(4,3.6,3.2),transparent:true,opacity:0,toneMapped:false,fog:false}));shoot.frustumCulled=false;scene.add(shoot);let shootT=-1,shootNext=5;const sA=new V(),sB=new V();

/* --- fireflies over the parks at night --- */
const ffU={uT:uTime,uOp:{value:0}};
function buildFireflies(){ISL.forEach(I=>{const pos=[],ph=[];const D=DATA.isl.find(d=>d.k===I.k),q=1/DATA.q;
  D.g.forEach(a=>{const p=[];for(let i=0;i<a.length;i+=2)p.push([a[i]*q,a[i+1]*q]);let cx=0,cz=0;p.forEach(([x,z])=>{cx+=x;cz+=z;});cx/=p.length;cz/=p.length;for(let k=0;k<14;k++){pos.push(cx+R(-60,60),R(3,18),cz+R(-60,60));ph.push(R(0,9));}});
  if(!pos.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('ph',new T.Float32BufferAttribute(ph,1));
  const m=new T.ShaderMaterial({uniforms:ffU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'attribute float ph;uniform float uT;varying float vA;void main(){vec3 p=position+vec3(sin(uT*.7+ph)*4.,sin(uT*1.3+ph*2.)*2.,cos(uT*.6+ph)*4.);vA=pow(.5+.5*sin(uT*2.5+ph*3.),3.);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min(40.,2400./-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform float uOp;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d)*vA*uOp;gl_FragColor=vec4(vec3(1.6,2.,.7)*a,1.);}'});
  const pts=new T.Points(g,m);pts.frustumCulled=false;I.g.add(pts);});}

/* --- banners: mission passed, busted, cheat --- */
let bannerT=null;
function banner(big,small,kind=''){const b=$('banner');b.className='show '+kind;$('bBig').textContent=big;$('bSmall').textContent=small;clearTimeout(bannerT);bannerT=setTimeout(()=>b.className='',3200);
  if(kind!=='busted'){confetti(innerWidth/2,innerHeight*.42,140,13);fanfare();}else{flash=.6;}}

/* --- the starter kit: stickers to unlock --- */
const KIT=[
 ['kaapi','Filter Kaapi','Stamp 3 cafés'],['crawler','Pub Crawler','Stamp 3 pubs'],['angel','Angel Investor','Find 5 startups'],['unicorn','Unicorn Hunter','Find 15 startups'],
 ['auto','Auto Anna','Ride an auto'],['honk','Honk OK Please','Honk 5 times'],['silk','Silk Board Survivor','Cheat: SILKBOARD'],['monsoon','Monsoon Mood','See lightning'],
 ['diwali','Diwali Mode','Launch 5 fireworks'],['mafia','Mafia Map','Click a founder arc'],['explorer','Explorer','Visit all three areas'],['snap','Photographer','Take a photo'],
 ['wanted','Most Wanted','Hit 5 stars'],['fx','Filter Fiend','Try an FX filter'],['metro','Namma Metro','Cheat: NAMMAMETRO'],['shopos','Legendary','Find ShopOS on 19th Main'],['crawl','Crawl Complete','Finish a crawl route']];
const got=new Set();const counts={honk:0,fw:0,cafes:0,pubs:0,startups:0};const visited=new Set();
function kitRender(){$('kitN').textContent=got.size+' / '+KIT.length;$('kitGrid').innerHTML='';KIT.forEach(([id,n,hint],i)=>{const d=document.createElement('div');d.className='stk'+(got.has(id)?' on':'');d.style.setProperty('--r',((i*37)%9-4)+'deg');
  d.innerHTML='<i></i><b></b><small></small>';d.querySelector('i').textContent=String(i+1).padStart(2,'0');d.querySelector('b').textContent=n;d.querySelector('small').textContent=got.has(id)?'Unlocked':hint;$('kitGrid').appendChild(d);});$('kitBadge').textContent=got.size;}
function unlock(id){if(got.has(id))return;got.add(id);const k=KIT.find(k=>k[0]===id);kitRender();addCash(10000);
  setTimeout(()=>banner('Unlocked',k[1]+' · +₹10,000'),bannerQ++*1600);setTimeout(()=>bannerQ=Math.max(0,bannerQ-1),1600);if(got.size===KIT.length)setTimeout(()=>banner('Kit complete','You are officially Bangalore-certified'),4000);}
let bannerQ=0;
$('bKit').addEventListener('click',()=>{$('kit').classList.toggle('open');kitRender();});$('kitX').addEventListener('click',()=>$('kit').classList.remove('open'));
on('collect',it=>{if(it.legend){unlock('shopos');setTimeout(()=>{banner('Legendary found','ShopOS · the collective of studios');ISL.forEach(()=>0);for(let i=0;i<6;i++)setTimeout(()=>firework(it.p.clone().setY(220).add(new V(R(-200,200),R(0,120),R(-200,200)))),i*250);},500);}counts[it.kind]++;const c=counts[it.kind];if(it.kind==='cafes'&&c>=3)unlock('kaapi');if(it.kind==='pubs'&&c>=3)unlock('crawler');if(it.kind==='startups'){if(c>=5)unlock('angel');if(c>=15)unlock('unicorn');}
  const sp=it.p.clone().setY(60).project(camera);const x=(sp.x+1)/2*innerWidth,y=(1-sp.y)/2*innerHeight;
  floatText(it.kind==='startups'?'+₹25,000':it.kind==='pubs'?'-₹800 · cheers':'-₹350 · kaapi',x,y,it.kind==='startups'?'#7dff9e':'#ffc56b');confetti(x,y,50,7);try{navigator.vibrate&&navigator.vibrate(18);}catch(e){}
  if(route&&route.stops.every(s=>collected[s.kind].has(s.id))&&!route.done){route.done=true;unlock('crawl');setTimeout(()=>banner('Mission passed',(it.kind==='pubs'?'Pub':'Café')+' crawl complete · Respect +'),800);}
  if(c%10===0)banner('Mission passed',c+' '+(it.kind==='startups'?'startups found':it.kind==='pubs'?'pubs stamped':'cafés stamped')+' · Respect +');});
on('honk',()=>{if(++counts.honk>=5)unlock('honk');});
on('fw',()=>{if(++counts.fw>=5)unlock('diwali');});
on('ride',()=>unlock('auto'));on('bolt',()=>unlock('monsoon'));on('arc',()=>unlock('mafia'));
on('go',k=>{if(k!=='all')visited.add(k);if(visited.size>=3)unlock('explorer');});
on('wanted',w=>{if(w>=5){unlock('wanted');banner('Busted','Too much honking · -₹5,000','busted');addCash(-5000);setTimeout(()=>{wanted=0;drawStars();},2500);}});

/* --- cheats: type them anywhere, or tap them in the kit --- */
let typed='',jamT=0,cutT=0,metroT=0;
const CHEATS={
  SILKBOARD:()=>{jamT=14;unlock('silk');tipShow('Silk Board mode: nobody is moving',innerWidth/2-150,96,3000);for(let i=0;i<6;i++)setTimeout(honk,i*260);},
  FILTERCOFFEE:()=>{applyMode('cafes');confetti(innerWidth/2,innerHeight/3,200,15);},
  MONSOON:()=>{setVibe(3,false);},
  POWERCUT:()=>{cutT=7;tipShow('Power cut. It will come back. Probably.',innerWidth/2-160,96,3000);},
  UNICORN:()=>{applyMode('startups');pins.slice().sort(()=>Math.random()-.5).slice(0,8).forEach((p,i)=>setTimeout(()=>firework(p.p.clone().setY(160)),i*350));},
  NAMMAMETRO:()=>{const I=ISL.find(i=>i.train);if(!I)return;if(H.on)return;metroT=1;ride={train:I.train,I,x:0,z:0,dx:1,dz:0};$('hop').hidden=false;unlock('metro');},
  SHOPOS:()=>{applyMode('startups');setTimeout(()=>visit(pins.find(p=>p.legend)),300);},
  DIWALI:()=>{ISL.forEach(I=>{for(let i=0;i<4;i++)setTimeout(()=>{const b=pick(I.b);firework(new V(b.p[0][0]+I.off.x,b.h,b.p[0][1]+I.off.z));},i*400);});}
};
function cheat(code){if(H.on)return;CHEATS[code]();glitchT=.6;banner('Cheat activated',code,'cheat');}
const KON=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];let kon=0;
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;
  kon=e.key===KON[kon]?kon+1:(e.key===KON[0]?1:0);if(kon===KON.length){kon=0;if(!H.on)CHEATS.DIWALI(),banner('Konami','Respect +');}
  if(e.key.length===1&&/[a-z]/i.test(e.key)){typed=(typed+e.key.toUpperCase()).slice(-14);for(const c in CHEATS)if(typed.endsWith(c)){typed='';cheat(c);}}
  if(e.key==='f'&&!e.metaKey&&!e.ctrlKey&&!typed.match(/[A-Z]{2,}$/))0;
  if(e.key==='p'&&!H.on&&e.altKey===false&&e.shiftKey)snap();
});
const cheatList=$('cheatList');Object.keys(CHEATS).forEach(c=>{const b=document.createElement('button');b.className='tb ring';b.textContent=c;b.addEventListener('click',()=>{$('kit').classList.remove('open');cheat(c);});cheatList.appendChild(b);});

/* --- radio: Namma FM, two stations synthesised live --- */
const STATIONS=[null,{n:'Silk Board Synthwave',bpm:112,root:45,prog:[0,-4,3,-2],kind:'synth'},{n:'Filter Coffee Lo-fi',bpm:78,root:52,prog:[0,5,-3,-5],kind:'lofi'}];
let st=0,radioG=null,nextNote=0,stepN=0;
function radioStart(){if(!ac)audio();if(!soundOn){soundOn=true;ac.resume();$('bSound').setAttribute('aria-pressed','true');}if(!radioG){radioG=ac.createGain();radioG.gain.value=.16;radioG.connect(ac.destination);}nextNote=ac.currentTime+.05;stepN=0;}
$('bRadio').addEventListener('click',()=>{st=(st+1)%STATIONS.length;const s=STATIONS[st];$('radioName').textContent=s?s.n:'Radio off';$('bRadio').setAttribute('aria-pressed',!!s);
  if(s){radioStart();tipShow('Namma FM · '+s.n,innerWidth/2-120,96,2500);}});
const mtof=m=>440*Math.pow(2,(m-69)/12);
function note(f,t,d,type,v,cut){const o=ac.createOscillator(),g=ac.createGain(),fl=ac.createBiquadFilter();o.type=type;o.frequency.value=f;fl.type='lowpass';fl.frequency.value=cut;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(fl).connect(g).connect(radioG);o.start(t);o.stop(t+d+.05);}
function hat(t,v){const s=ac.createBufferSource();s.buffer=noise(false);const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=7000;const g=ac.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);s.connect(f).connect(g).connect(radioG);s.start(t);s.stop(t+.08);}
function kick(t){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g).connect(radioG);o.start(t);o.stop(t+.32);}
function radioTick(){const s=STATIONS[st];if(!s||!ac||!soundOn||!radioG)return;const sp=60/s.bpm/4;
  while(nextNote<ac.currentTime+.15){const t=nextNote,i=stepN%16,bar=Math.floor(stepN/16)%4,r=s.root+s.prog[bar];
    if(s.kind==='synth'){if(i%4===0)kick(t);if(i%2===1)hat(t,.05);note(mtof(r-12+(i%2?12:0)),t,sp*.9,'sawtooth',.18,900);
      if(i%4===2)note(mtof(r+[0,3,7,10,12][Math.floor(Math.random()*5)]+12),t,sp*1.6,'square',.05,2400);if(i===0)[0,3,7].forEach(k=>note(mtof(r+k+12),t,sp*15,'sawtooth',.035,1400));}
    else{const sw=i%2?sp*.18:0;if(i===0||i===10)kick(t);if(i%4===2)hat(t+sw,.04);if(i===0||i===8)[0,4,7,11].forEach(k=>note(mtof(r+k),t,sp*7,'triangle',.07,1200));if(i%4===3&&Math.random()<.6)note(mtof(r+[12,14,16,19][Math.floor(Math.random()*4)]),t+sw,sp*2,'sine',.06,3000);}
    nextNote+=sp;stepN++;}}
function fanfare(){if(!ac||!soundOn)return;const t=ac.currentTime;if(!radioG){radioG=ac.createGain();radioG.gain.value=.16;radioG.connect(ac.destination);}[72,76,79,84].forEach((m,i)=>note(mtof(m),t+i*.09,.5,'square',.09,3000));}

/* --- photo mode --- */
let snapPending=false;
function snap(){if(H.on)return;snapPending=true;document.body.classList.add('photo');flash=1.2;
  if(ac&&soundOn){burst(4000,.005,.08,.3,'highpass');setTimeout(()=>burst(2500,.005,.06,.2,'highpass'),90);}}
$('bSnap').addEventListener('click',snap);
function afterRender(){if(shatterNext!==null){const k=shatterNext;shatterNext=null;startShatter(renderer.domElement.toDataURL('image/jpeg',.85));doSwitch(k);dissolve();return;}if(!snapPending)return;snapPending=false;const url=renderer.domElement.toDataURL('image/jpeg',.9);
  $('polImg').src=url;$('polCap').textContent='Bangalore Starter Kit · '+(PLACE[current]||PLACE.all).en+' · '+fmt(hour);$('pol').classList.add('open');document.body.classList.remove('photo');unlock('snap');}
$('polX').addEventListener('click',()=>$('pol').classList.remove('open'));

/* --- radio ticker --- */
const TICK=['Namma FM: traffic on ORR is moving at walking pace, which is to say, normal','Weather: chance of drizzle exactly when you leave without an umbrella','Tip: type SILKBOARD for the authentic experience','Breaking: auto driver agrees to go by meter, city in shock','Café update: someone is pitching a seed round over a filter coffee near you','Cheat codes: SHOPOS, SILKBOARD, POWERCUT, NAMMAMETRO, FILTERCOFFEE, MONSOON, UNICORN, DIWALI','Spotted: ShopOS on 19th Main, Sector 1 · type SHOPOS','Startup tip: open the kit and collect every sticker'];
$('tickIn').textContent=TICK.concat(TICK).join('   ✦   ');


/* ===== Codevember-inspired: Shatter, Caustic, Mirage, Bolt, Echo, Membrane, Dissolve ===== */
/* Shatter (day 2): the title breaks into radial glass shards that fall away, revealing the city */
let shatterNext=null,shards=[],shardImg=null;
function startShatter(url){
  shardImg=new Image();shardImg.src=url;shards=[];const cx=innerWidth/2,cy=innerHeight*.62,R0=Math.hypot(innerWidth,innerHeight);
  const rays=16,rings=[0,.08,.2,.38,.62,1.2];const ang=[];for(let i=0;i<rays;i++)ang.push((i+Math.random()*.6)/rays*PI*2);
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<rays;i++){const a0=ang[i],a1=ang[(i+1)%rays]+(i===rays-1?PI*2:0),r0=rings[r]*R0*(1+Math.random()*.08),r1=rings[r+1]*R0*(1+Math.random()*.08);
    const pts=[[cx+Math.cos(a0)*r0,cy+Math.sin(a0)*r0],[cx+Math.cos(a1)*r0,cy+Math.sin(a1)*r0],[cx+Math.cos(a1)*r1,cy+Math.sin(a1)*r1],[cx+Math.cos(a0)*r1,cy+Math.sin(a0)*r1]];
    const mx=pts.reduce((s,p)=>s+p[0],0)/4,my=pts.reduce((s,p)=>s+p[1],0)/4,out=Math.atan2(my-cy,mx-cx),sp=2+Math.random()*7+(1-r/rings.length)*6;
    shards.push({pts,mx,my,x:0,y:0,vx:Math.cos(out)*sp,vy:Math.sin(out)*sp-4,r:0,vr:(Math.random()-.5)*.12,d:r*.05+Math.random()*.08,t:0});}
  if(ac&&soundOn){burst(5200,.002,.9,.5,'highpass');burst(900,.002,.5,.4);}
}
function drawShards(dt){if(!shards.length||!shardImg.complete)return;
  for(let i=shards.length-1;i>=0;i--){const s=shards[i];s.t+=dt;if(s.t<s.d){/* hold, with a crack line */}else{s.x+=s.vx;s.y+=s.vy;s.vy+=.55;s.r+=s.vr;}
    if(s.y>innerHeight*1.6||s.t>2.6){shards.splice(i,1);continue;}
    ox.save();ox.globalAlpha=Math.max(0,1-Math.max(0,s.t-s.d)*.55);ox.translate(s.mx+s.x,s.my+s.y);ox.rotate(s.r);ox.translate(-s.mx,-s.my);
    ox.beginPath();s.pts.forEach((p,k)=>k?ox.lineTo(p[0],p[1]):ox.moveTo(p[0],p[1]));ox.closePath();ox.save();ox.clip();ox.drawImage(shardImg,0,0,innerWidth,innerHeight);ox.restore();
    ox.lineWidth=1.5;ox.strokeStyle='rgba(255,240,250,.85)';ox.shadowColor='#ff3f9a';ox.shadowBlur=10;ox.stroke();ox.restore();}}
/* Echo (day 22): ghost trails while riding or touring */
const ECHO=new T.AfterimagePass(0);{const ps=composer.passes;ps.splice(ps.indexOf(ZOOM),0,ECHO);}
/* Caustic (day 10): light nets on the lakes */
const cU={uT:uTime};
waterMat.onBeforeCompile=s=>{s.uniforms.uT=cU.uT;
  s.vertexShader='varying vec3 vWPc;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWPc=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='uniform float uT;varying vec3 vWPc;\nfloat caus(vec2 p,float t){vec2 i=p;float c=1.;float k=.005;for(int n=0;n<4;n++){float tt=t*(1.-(3.5/float(n+1)));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1./length(vec2(p.x/(sin(i.x+tt)/k),p.y/(cos(i.y+tt)/k)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}\n'+
   s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.7,.95,1.2)*caus(vWPc.xz*.045,uT*.45)*1.4;');};
waterMat.needsUpdate=true;
/* Dissolve: the city burns away along a noise front and re-forms with a hot pink edge */
const dU={uDis:{value:1},uT:uTime};
bMat.onBeforeCompile=s=>{s.uniforms.uDis=dU.uDis;
  s.vertexShader='varying vec3 vWPd;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWPd=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='uniform float uDis;varying vec3 vWPd;\nfloat dh(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\nfloat dn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+
   s.fragmentShader.replace('void main() {','void main() {\nfloat dnz=dn(vWPd*.012)*.7+dn(vWPd*.05)*.3;if(uDis<1.&&dnz>uDis*1.08)discard;float dEdge=uDis<1.?smoothstep(uDis*1.08-.07,uDis*1.08,dnz):0.;')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(3.,.5,1.6)*dEdge;');};
bMat.needsUpdate=true;
let disT=1;function dissolve(){disT=0;}
/* Bolt (day 21): branches */
const branches=[0,1].map(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(16*3),3));const l=new T.Line(g,boltM);l.frustumCulled=false;scene.add(l);return l;});
on('bolt',()=>{const b=boltG.attributes.position;branches.forEach((br,k)=>{const s=8+k*9+Math.floor(Math.random()*6);let x=b.getX(s),y=b.getY(s),z=b.getZ(s);const p=br.geometry.attributes.position,dx=R(-30,30),dz=R(-30,30);
  for(let i=0;i<16;i++){p.setXYZ(i,x,y,z);x+=dx+R(-14,14);y-=R(12,22);z+=dz+R(-14,14);}p.needsUpdate=true;});});
/* Membrane (day 9): focus follows the pointer */
let focusY=.55;canvas.addEventListener('pointermove',e=>{if(!H.on&&e.pointerType!=='touch')focusY=1-e.clientY/innerHeight;});
function codevember(dt){
  disT=Math.min(1,disT+dt*.55);dU.uDis.value=disT>=1?1:easeInOut(disT)*1.02;
  ECHO.uniforms.damp.value=damp(ECHO.uniforms.damp.value,ride&&!H.on?.6:0,4,dt);
  tilt.uniforms.focus.value=damp(tilt.uniforms.focus.value,H.on?.55:focusY,3,dt);
  FX.uniforms.heat.value=heroK*.9+W.haze*.7*(1-nightK)*(1-heroK);
}

/* --- per-frame bits --- */
let lastCam=new V(),camSpeed=0;
function bonkers(dt,t){
  FX.uniforms.time.value=t;glitchT=Math.max(0,glitchT-dt);grade.uniforms.glitch.value=glitchT>0?glitchT*1.6:0;
  /* god rays from the sun (or moon) on screen */
  const sd=skyU.sun.value;tv2.copy(camera.position).addScaledVector(sd,20000).project(camera);
  const vis=tv2.z<1&&Math.abs(tv2.x)<1.6&&Math.abs(tv2.y)<1.6;GOD.uniforms.sunP.value.set((tv2.x+1)/2,(tv2.y+1)/2);
  GOD.uniforms.str.value=damp(GOD.uniforms.str.value,vis?(heroK>.5?.18:.55*(1-nightK)*(1-W.wet*.7)+W.haze*.3):0,3,dt);
  STREAK.uniforms.str.value=(.25+nightK*.35-heroK*.15+(MODE==='pubs'?.15:0))*(show?.4:1);STREAK.uniforms.px.value=1/(innerWidth*DPR);
  /* speed lines when the camera rushes */
  const sp=camera.position.distanceTo(lastCam)/Math.max(dt,1e-3)/Math.max(200,camera.position.distanceTo(cam.tg));lastCam.copy(camera.position);
  camSpeed=damp(camSpeed,H.on?0:Math.min(1,sp*.35),6,dt);ZOOM.uniforms.amt.value=reduce?0:camSpeed*.05;
  ffU.uOp.value=nightK*(H.on?0:1);
  /* shooting stars */
  if(nightK>.5&&!H.on){shootNext-=dt;if(shootNext<0&&shootT<0){shootT=0;shootNext=R(4,10);sA.set(cam.tg.x+R(-9000,9000),R(5000,9000),cam.tg.z-R(4000,12000));sB.set(R(-1,1),-.35,R(-.3,.3)).normalize();}}
  if(shootT>=0){shootT+=dt;const a=sA.clone().addScaledVector(sB,shootT*9000),b=a.clone().addScaledVector(sB,-900);shoot.geometry.setFromPoints([a,b]);shoot.material.opacity=Math.sin(Math.min(1,shootT/.9)*PI);if(shootT>.9)shootT=-1;}else shoot.material.opacity=0;
  /* cheats over time */
  if(jamT>0){jamT-=dt;vehicles.forEach(v=>{if(v.v0===undefined)v.v0=v.v;v.v=jamT>0?.3:v.v0;});headMat.color.set(jamT>0?'#ff3048':'#fff1d6').multiplyScalar(3);if(Math.random()<dt*1.5&&jamT>0)honk();}
  if(cutT>0){cutT-=dt;const on=cutT<1.2?(Math.random()<.5?1:0):0;bMat.emissiveIntensity*=on;lampMat.opacity*=on;}
  if(ride&&ride.train){const tr=ride.train,c=tr.cars[0];c.getWorldPosition(tv);ride.x=tv.x-ride.I.off.x;ride.z=tv.z-ride.I.off.z;const dir=new V(0,0,1).applyQuaternion(c.quaternion);ride.dx=dir.x*tr.dir;ride.dz=dir.z*tr.dir;}
  radioTick();drawOverlay(dt);drawShards(dt);codevember(dt);
  $('rTick').style.display=st?'block':'none';
}

