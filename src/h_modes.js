
/* ================= startups, cafés, pubs: modes, pins, crawls, camera choreography ================= */
/* Office locations come from OpenStreetMap office tags (may be out of date). [lat, lon, name, sector, founded, fact, address] */
const STARTUPS=[
 [12.915,77.64496,'ShopOS','AI · Creative',2024,'A creative company: a collective of studios running on one AI OS. Backed by Binny Bansal’s 3STATE Ventures. Its founders built Scapic, which Flipkart acquired in 2020.','4th Floor, Urban Vault, 1781, 19th Main Rd, Sector 1, HSR Layout'],
 [12.97827,77.6452,'Pixxel','Space-tech',2019,'Builds hyperspectral imaging satellites. Its first commercial Firefly satellites went up in January 2025.','722, CMH Road, Indiranagar'],
 [12.97383,77.6444,'Postman','Dev tools',2014,'Began as a side-project Chrome extension for testing APIs. Now one of the world’s biggest API platforms.','Indiranagar'],
 [12.96996,77.64104,'CRED','Fintech',2018,'Kunal Shah’s second big company. On the map, its Indiranagar offices are named aero, terra and aqua.','769, 12th Main, Indiranagar'],
 [12.983,77.6387,'Freecharge','Fintech',2010,'Kunal Shah’s first big company, a short walk from his second.','Indiranagar'],
 [12.98229,77.64024,'YourStory','Media',2008,'Shradha Sharma’s newsroom, telling Indian startup stories since 2008.','Indiranagar'],
 [12.98182,77.64051,'Beaconstac','SaaS',null,'QR codes and beacons for brands, built by Mobstac.','Indiranagar'],
 [12.97062,77.6471,'HealthifyMe','Healthtech',2012,'Calorie tracking with an AI nutrition coach.','Indiranagar'],
 [12.93519,77.61448,'Zomato','Food delivery',2008,'Its parent company renamed itself Eternal in 2025.','5th Block, Koramangala'],
 [12.9338,77.61473,'HackerEarth','HR tech',2012,'Runs coding challenges and hackathons for developers.','Salarpuria Business Center, 5th A Block, Koramangala'],
 [12.94006,77.62291,'Juspay','Fintech',2012,'Payments plumbing. Open-sourced its payment switch, Hyperswitch.','444, 18th Main, Koramangala'],
 [12.93372,77.62379,'Ola','Mobility',2010,'Ride-hailing giant. Its AI spin-off Krutrim became India’s first AI unicorn in 2024.','Koramangala'],
 [12.93708,77.62478,'Synup','SaaS',null,'Keeps local business listings in sync across the web.','596, 6th Cross, Koramangala'],
 [12.91189,77.64039,'Udaan','B2B commerce',2016,'Started by three ex-Flipkart leaders on 17th Cross, Sector 3, nicknamed Unicorn Street.','17th Cross, Sector 3, HSR Layout'],
 [12.91186,77.64025,'Whatfix','SaaS',2014,'Makes the in-app walkthrough pop-ups that teach you new software.','Sector 3, HSR Layout'],
 [12.91243,77.64006,'Zetwerk','Manufacturing',2018,'A marketplace for contract manufacturing, from steel structures to electronics.','Sector 3, HSR Layout'],
 [12.91174,77.64427,'Khatabook','Fintech',2018,'A digital ledger that replaced the shopkeeper’s paper khata.','HSR Layout'],
 [12.91219,77.63624,'MyGate','Proptech',2016,'Gated-community security app, co-founded by ex-Army officer Vijay Arisetty.','HSR Layout'],
 [12.93905,77.60951,'Razorpay','Fintech',2014,'Founded by two IIT Roorkee grads. Went through Y Combinator (W15).','Adugodi, next to Koramangala'],
 [12.93271,77.6036,'Ather Energy','EV',2013,'IIT Madras-born e-scooter maker. Listed on the stock exchanges in 2025.','Tower D, IBC Knowledge Park, Bannerghatta Road'],
 [12.93266,77.60349,'Byju’s','Edtech',2011,'Valued at $22B in 2022, India’s most valuable startup at the time.','IBC Knowledge Park, Bannerghatta Road'],
 [12.93325,77.63057,'slice','Fintech',2016,'A card startup that merged with a small finance bank.','Koramangala'],
 [12.93162,77.63232,'Ola Electric','EV',2017,'Listed in August 2024. Builds scooters at its Futurefactory in Tamil Nadu.','Koramangala'],
 [12.91364,77.6243,'Acko','Insurtech',2016,'A digital-first insurer with no agents.','Near HSR Layout'],
 [12.91319,77.62571,'Capillary','SaaS',2008,'Runs loyalty programmes for retail brands worldwide.','Near HSR Layout'],
 [12.95185,77.64076,'Unacademy','Edtech',2015,'Began as Gaurav Munjal’s YouTube channel in 2010.','Domlur'],
 [12.96007,77.64337,'Zeta','Banking tech',2015,'Bhavin Turakhia’s banking-software company.','Domlur'],
 [12.90452,77.60148,'Zerodha','Fintech',2010,'A stockbroker built without raising outside capital.','Bannerghatta Road, JP Nagar'],
 [12.90011,77.63118,'Clear','Fintech',2011,'Formerly ClearTax. Made filing tax returns online less painful.','HSR Layout fringe'],
 [12.91536,77.59944,'Practo','Healthtech',2008,'A pioneer of booking doctors online.','26, Bannerghatta Road'],
 [12.9159,77.59889,'Bounce','Mobility',2014,'Scooter rentals turned EV maker with battery swapping.','Bannerghatta Road'],
 [12.92694,77.69264,'Flipkart','E-commerce',2007,'Sachin and Binny Bansal started it by selling books from a Koramangala apartment.','Embassy Tech Village, Outer Ring Road'],
 [12.98561,77.74897,'Swiggy','Food delivery',2014,'Born in Koramangala in 2014. Listed on the stock exchanges in November 2024.','Whitefield (office on the map)'],
 [12.91666,77.67135,'Zepto','Quick commerce',2021,'Started by two Stanford dropouts promising groceries in 10 minutes.','Bharat IT Park, Sarjapur Road, Harlur'],
 [12.93851,77.69031,'Meesho','Social commerce',2015,'Started by helping small sellers sell over WhatsApp.','Outer Ring Road, Bellandur'],
 [12.92986,77.68679,'PhonePe','Payments',2015,'UPI app. Acquired by Flipkart in 2016, later spun out.','Outer Ring Road, Bellandur'],
 [12.94375,77.69876,'Myntra','Fashion',2007,'Started out with personalised gifts. Acquired by Flipkart in 2014.','Outer Ring Road, Kadubeesanahalli'],
 [12.93518,77.69451,'InMobi','Ad-tech',2007,'Widely called India’s first unicorn, back in 2011.','Embassy Tech Square, Kadubeesanahalli'],
 [12.92122,77.68411,'Freshworks','SaaS',2010,'Born in Chennai. Became the first Indian SaaS company on Nasdaq in 2021.','Outer Ring Road, Bellandur'],
 [12.91445,77.67736,'NoBroker','Proptech',2014,'Rentals without the broker’s cut.','Sarjapur Road'],
 [12.93213,77.68368,'Rapido','Mobility',2015,'Bike taxis that slip through Bengaluru traffic.','Outer Ring Road, Bellandur'],
 [12.93145,77.6852,'Shadowfax','Logistics',2015,'Delivery logistics. Listed on the stock market in January 2026.','Outer Ring Road, Bellandur'],
 [12.92677,77.66603,'Navi','Fintech',2018,'Sachin Bansal’s fintech after Flipkart.','Outer Ring Road, Bellandur'],
 [12.94215,77.6947,'Jupiter','Neobank',2019,'A mobile-first neobank.','Outer Ring Road'],
 [12.96607,77.60347,'smallcase','Fintech',2015,'Ready-made baskets of stocks.','Central Bengaluru'],
 [12.97569,77.59746,'Livspace','Home interiors',2014,'Home interiors, designed online.','Central Bengaluru'],
 [13.0471,77.58105,'Digantara','Space-tech',2018,'Tracks space debris and satellites from orbit.','Hebbal'],
 [12.99672,77.58501,'Bellatrix Aerospace','Space-tech',2015,'Builds electric propulsion for satellites.','Sadashivanagar']
];
const LINEAGE=[['Flipkart','ShopOS','Scapic → Flipkart → ShopOS'],['Flipkart','Myntra','Flipkart bought it, 2014'],['Flipkart','PhonePe','Flipkart bought it, 2016'],['Flipkart','Navi','Sachin Bansal’s next act'],['Flipkart','Udaan','Ex-Flipkart founders'],['Freecharge','CRED','Kunal Shah, twice'],['Ola','Ola Electric','Bhavish Aggarwal, twice']];
const AREA_FACT={indiranagar:'Freecharge and CRED, both Kunal Shah companies, sit a short walk apart.',koramangala:'Flipkart and Swiggy were both born in Koramangala.',hsr:'17th Cross, Sector 3 is nicknamed Unicorn Street.'};
const SECT_COL={'AI · Creative':'#ff3f9a',Fintech:'#7dff9e',EV:'#5fe3ff','Space-tech':'#b49cff',SaaS:'#ffc56b','Dev tools':'#ffc56b',Mobility:'#ff9a6b',Edtech:'#ffd16b'};
const AREAS0=[[12.9755,77.6400],[12.9355,77.6195],[12.9150,77.6410]];
const LAT0=AREAS0.reduce((s,a)=>s+a[0],0)/3,LON0=AREAS0.reduce((s,a)=>s+a[1],0)/3,KX=Math.cos(LAT0*PI/180)*111320,KZ=110540;
const wpos=(lat,lon)=>new V((lon-LON0)*KX,0,-(lat-LAT0)*KZ);

let MODE=null;const collected={startups:new Set(),cafes:new Set(),pubs:new Set()};
const pins=[],pinGroup=new T.Group(),arcGroup=new T.Group();scene.add(pinGroup,arcGroup);
let ALL=[],arcMats=[];
function labelTex(name,sub,col,legend){
  const c=document.createElement('canvas');c.width=512;c.height=150;const x=c.getContext('2d');
  x.beginPath();x.moveTo(18,0);x.lineTo(512,0);x.lineTo(512,112);x.lineTo(494,130);x.lineTo(0,130);x.lineTo(0,18);x.closePath();
  const g=x.createLinearGradient(0,0,0,130);g.addColorStop(0,'#2c0d40');g.addColorStop(1,'#150620');x.fillStyle=g;x.fill();
  if(legend){const lg=x.createLinearGradient(0,0,512,130);lg.addColorStop(0,'#ff3f9a');lg.addColorStop(.5,'#fff1c4');lg.addColorStop(1,'#ffa04f');x.lineWidth=8;x.strokeStyle=lg;x.stroke();}else{x.lineWidth=4;x.strokeStyle=col;x.stroke();}
  if(legend){const tg=x.createLinearGradient(0,20,0,80);tg.addColorStop(0,'#fff1c4');tg.addColorStop(.55,'#ffa24d');tg.addColorStop(1,'#ff3f7e');x.fillStyle=tg;}else x.fillStyle='#fff';x.font='52px Bungee, "Arial Black", sans-serif';x.textBaseline='middle';
  let fs=52;while(x.measureText(name).width>470&&fs>26){fs-=2;x.font=fs+'px Bungee, "Arial Black", sans-serif';}x.fillText(name,20,52);
  x.fillStyle=col;x.font='600 26px "Chakra Petch", sans-serif';x.fillText(sub.toUpperCase(),22,100);
  const t=new T.CanvasTexture(c);t.anisotropy=4;return t;
}
const beamMat=c=>new T.ShaderMaterial({uniforms:{uColor:{value:new T.Color(c).multiplyScalar(2.2)},uOp:{value:1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 uColor;uniform float uOp;varying vec2 vUv;void main(){float a=(1.-vUv.y)*.55*uOp;gl_FragColor=vec4(uColor*a,1.);}',transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false});
function islandOf(p){for(const I of ISL){const d=Math.hypot(p.x-I.off.x,p.z-I.off.z);if(d<I.R+140)return{I,d};}return null;}
function buildModes(){
  /* startup pins */
  STARTUPS.forEach(([la,lo,n,sec,yr,fact,addr],i)=>{
    const p=wpos(la,lo),hit=islandOf(p),col=SECT_COL[sec]||'#ff8cc4';let sat=null;
    if(hit&&hit.d>hit.I.R-15){const k=(hit.I.R-15)/hit.d;p.x=hit.I.off.x+(p.x-hit.I.off.x)*k;p.z=hit.I.off.z+(p.z-hit.I.off.z)*k;}
    const g=new T.Group();g.position.copy(p);pinGroup.add(g);
    if(!hit){/* a small rock of its own, at its real spot */
      sat=new T.Group();const top=new T.Mesh(new T.CylinderGeometry(95,80,16,9),groundMat);top.position.y=-8;top.receiveShadow=true;
      const und=new T.Mesh(new T.ConeGeometry(80,150,9,2),new T.MeshStandardMaterial({color:'#9a5048',flatShading:true}));und.rotation.x=PI;und.position.y=-16-75;
      const tw={pos:[],col:[]};const h=R(40,90);boxInto(tw,34,h,34,0,h/2,0,'#efe6e3');boxInto(tw,36,4,36,0,h+2,0,col);boxInto(tw,20,R(14,30),20,-30,10,24,'#f2b0a3');
      const tm=new T.Mesh(geoFrom(tw),new T.MeshStandardMaterial({vertexColors:true,roughness:.8,emissive:'#ffc994',emissiveMap:bMat.emissiveMap,emissiveIntensity:0}));tm.castShadow=true;glowTowers.push(tm.material);
      sat.add(top,und,tm);g.add(sat);
    }
    const beam=new T.Mesh(new T.CylinderGeometry(2.2,6,260,10,1,true),beamMat(col));beam.geometry.translate(0,130,0);g.add(beam);
    const head=new T.Mesh(new T.OctahedronGeometry(9,0),new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(2.4),toneMapped:false}));head.position.y=150;g.add(head);
    const legend=n==='ShopOS';
    const sp=new T.Sprite(new T.SpriteMaterial({map:labelTex(n,legend?'Legendary · since 2024':sec+(yr?' · '+yr:''),col,legend),depthWrite:false,transparent:true}));sp.position.y=190;sp.center.set(.5,0);g.add(sp);
    const item={kind:'startups',id:'s'+i,name:n,sec,yr,fact,addr,col,p,g,head,sp,beam,sat,isl:hit?hit.I.k:null,legend};
    if(legend){/* the legendary pin: a holo crown, a collective of studios in orbit, a fat beam */
      beam.scale.set(3,1,3);head.geometry=new T.IcosahedronGeometry(14,0);head.material.color.set('#ffd1e8').multiplyScalar(3);
      const rings=new T.Group();rings.position.y=150;g.add(rings);item.rings=rings;
      [['#ff3f9a',34],['#ffa04f',46],['#b49cff',58]].forEach(([c,r],k)=>{const t=new T.Mesh(new T.TorusGeometry(r,1.6,8,64),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(2.6),toneMapped:false}));t.rotation.x=PI/2+k*.5;rings.add(t);});
      item.studios=[];for(let k=0;k<6;k++){const s=new T.Mesh(new T.BoxGeometry(7,7,7),new T.MeshBasicMaterial({color:new T.Color(['#ff3f9a','#ffa04f','#fff1c4','#b49cff','#7dff9e','#5fe3ff'][k]).multiplyScalar(2.4),toneMapped:false}));g.add(s);item.studios.push(s);s.userData.pin=item;picks.push(s);}
      const halo=new T.Mesh(new T.RingGeometry(40,140,64),new T.MeshBasicMaterial({map:DOT,color:new T.Color('#ff3f9a').multiplyScalar(1.6),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide}));halo.rotation.x=-PI/2;halo.position.y=2;g.add(halo);item.halo=halo;}
    head.userData.pin=item;sp.userData.pin=item;picks.push(head,sp);pins.push(item);
  });
  /* founder lineage arcs, drawn high over the city */
  LINEAGE.forEach(([a,b,why])=>{const A=pins.find(p=>p.name===a),B=pins.find(p=>p.name===b);if(!A||!B)return;
    const d=A.p.distanceTo(B.p),mid=A.p.clone().lerp(B.p,.5);mid.y=260+d*.35;
    const cv=new T.QuadraticBezierCurve3(A.p.clone().setY(150),mid,B.p.clone().setY(150));
    const m=new T.ShaderMaterial({uniforms:{uT:uTime,uC:{value:new T.Color('#ff3f9a').multiplyScalar(2.6)},uOp:{value:1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform float uT,uOp;uniform vec3 uC;varying vec2 vUv;void main(){float d=fract(vUv.x*14.-uT*.8);float a=(.25+smoothstep(.7,1.,d))*uOp;gl_FragColor=vec4(uC*a,1.);}',transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
    arcMats.push(m);const tube=new T.Mesh(new T.TubeGeometry(cv,80,5,6,false),m);tube.userData.label=a+' → '+b+' · '+why;picks.push(tube);arcGroup.add(tube);});
  /* every café and pub, in world space */
  ISL.forEach(I=>I.poi.forEach((q,i)=>{if(q.k===2)return;ALL.push({kind:q.k===1?'cafes':'pubs',id:I.k+i,name:q.n||(q.k===1?'A café':'A pub'),q,I,p:new V(q.x+I.off.x,0,q.z+I.off.z),idx:i});}));
  /* glow pools under cafés and pubs: the density map emerges by itself */
  ISL.forEach(I=>{for(const [kind,col] of[['cafes','#ffb35c'],['pubs','#ff3f9a']]){
    const list=I.poi.filter(q=>q.k===(kind==='cafes'?1:0));if(!list.length)continue;
    const m=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:DOT,color:new T.Color(col).multiplyScalar(.45),transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),list.length);
    list.forEach((q,i)=>{M4.compose(tv2.set(q.x,1.2,q.z),Qt.identity(),Sc.set(150,1,150));m.setMatrixAt(i,M4);});m.visible=false;m.renderOrder=2;I.g.add(m);(I.heat=I.heat||{})[kind]=m;}
    /* sky searchlights from the busiest pubs */
    const pubs=I.poi.filter(q=>q.k===0&&q.n).slice(0,6);I.lights=pubs.map((q,i)=>{const bm=beamMat(i%2?'#ff3f9a':'#b49cff');bm.uniforms.uColor.value.multiplyScalar(.45);const b=new T.Mesh(new T.ConeGeometry(20,600,16,1,true),bm);b.geometry.translate(0,-300,0);b.geometry.rotateX(PI);b.position.set(q.x,8,q.z);b.visible=false;I.g.add(b);return{b,ph:R(0,9)};});
  });
  $('nS').textContent=pins.length+' startups';$('nC').textContent=ALL.filter(a=>a.kind==='cafes').length+' cafés';$('nP').textContent=ALL.filter(a=>a.kind==='pubs').length+' pubs';
  applyMode(null);
}
const glowTowers=[];
const near=(list,p,skip)=>{let b=null,bd=1e9;for(const o of list){if(o===skip)continue;const d=Math.hypot(o.p.x-p.x,o.p.z-p.z);if(d<bd){bd=d;b=o;}}return b?{o:b,d:bd}:null;};
const within=(list,p,r)=>list.filter(o=>Math.hypot(o.p.x-p.x,o.p.z-p.z)<r).length;
const fmtD=d=>d<1000?Math.round(d/10)*10+' m':(d/1000).toFixed(1)+' km';
const walk=d=>Math.max(1,Math.round(d*1.3/80))+' min walk';
const itemsOf=m=>m==='startups'?pins:ALL.filter(a=>a.kind===m);

/* mode switching: the whole map re-themes */
let route=null;
function applyMode(m){
  if(MODE!==m&&cardItem)closeCard();if(MODE!==m&&!H.on&&typeof dissolve==='function')dissolve();MODE=m;document.querySelectorAll('.modes .tb').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
  pinGroup.visible=arcGroup.visible=(m==='startups')&&!H.on;
  ISL.forEach(I=>{if(I.heat){for(const k in I.heat)I.heat[k].visible=m===k;}I.lights.forEach(l=>l.b.visible=m==='pubs');
    const pm=I.poiMesh;I.poi.forEach((q,i)=>{q.show=m===null?1:m==='startups'?.35:(m==='cafes'?q.k===1:q.k===0)?2.2:0;});});
  if(m==='pubs'){live=false;hour=21.6;setVibe(0,false);}else if(m==='cafes'){live=false;hour=9.2;setVibe(1,false);}else if(m==='startups'){live=true;setVibe(0,true);}
  $('live').setAttribute('aria-pressed',live);
  grade.uniforms.lift.value.set(m==='pubs'?'#8a2a6a':m==='cafes'?'#6a3a24':'#3a3a70');
  buildRoute();updateProg();setMission(current);
}
function buildRoute(){
  if(route){route.parent.remove(route);route.geometry.dispose();route=null;}
  if(!(MODE==='cafes'||MODE==='pubs')||current==='all'||H.on)return;
  const I=ISL.find(i=>i.k===current);let pool=ALL.filter(a=>a.kind===MODE&&a.I===I&&a.q.n);if(pool.length<3)return;
  let cur=near(pool,I.off).o;const stops=[cur];pool=pool.filter(a=>a!==cur);
  while(stops.length<8&&pool.length){const n=near(pool,cur.p).o;stops.push(n);pool=pool.filter(a=>a!==n);cur=n;}
  route={stops};const cv=new T.CatmullRomCurve3(stops.map(s=>s.p.clone().setY(34)));
  const m=new T.ShaderMaterial({uniforms:{uT:uTime,uC:{value:new T.Color(MODE==='pubs'?'#ff3f9a':'#ffb35c').multiplyScalar(2.8)}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float uT;uniform vec3 uC;varying vec2 vUv;void main(){float d=fract(vUv.x*30.-uT*1.2);gl_FragColor=vec4(uC*(.3+smoothstep(.6,1.,d)),1.);}',transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  const tube=new T.Mesh(new T.TubeGeometry(cv,200,3.2,6,false),m);tube.userData.label=(MODE==='pubs'?'Pub':'Café')+' crawl · '+stops.length+' stops';scene.add(tube);route=tube;route.stops=stops;
}
function updateProg(){const p=$('prog');if(!MODE){p.textContent='';return;}const tot=itemsOf(MODE).length,n=collected[MODE].size;
  p.textContent=n+' / '+tot+(MODE==='startups'?' startups found':MODE==='cafes'?' cafés stamped':' pubs stamped');}
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{$('pick').classList.remove('open');applyMode(b.dataset.mode);if(b.dataset.mode==='startups')go('all',true);else go(current==='all'?(b.dataset.mode==='pubs'?'indiranagar':'koramangala'):current);}));
document.querySelectorAll('.modes .tb').forEach(b=>b.addEventListener('click',()=>applyMode(MODE===b.dataset.m?null:b.dataset.m)));

/* the card */
let cardItem=null,tour=null;
function openCard(it){
  cardItem=it;const c=$('card');c.classList.remove('open');void c.offsetWidth;
  const st=pins,cf=ALL.filter(a=>a.kind==='cafes'),pb=ALL.filter(a=>a.kind==='pubs'),li=[];
  if(it.kind==='startups'){
    $('cK').textContent=it.sec+(it.yr?' · since '+it.yr:'');$('cT').textContent=it.name;$('cA').textContent=it.addr;$('cF').textContent=it.fact;
    const np=near(pb,it.p),nc=near(cf,it.p),ns=near(st,it.p,it);
    if(np&&np.d<6000)li.push(['Pub',np.o.name+' · '+fmtD(np.d)]);if(nc&&nc.d<6000)li.push(['Café',nc.o.name+' · '+fmtD(nc.d)]);
    if(ns)li.push(['Neighbour',ns.o.name+' · '+fmtD(ns.d)]);
    const lin=LINEAGE.filter(l=>l[0]===it.name||l[1]===it.name);if(lin.length)li.push(['Lineage',lin.map(l=>l[0]===it.name?'→ '+l[1]:'← '+l[0]).join(', ')]);
  }else{
    const pub=it.kind==='pubs';$('cK').textContent=(pub?'Pub':'Café')+' · '+PLACE[it.I.k].en;$('cT').textContent=it.name;$('cA').textContent='On the map in '+PLACE[it.I.k].en;
    const ns=near(st,it.p),same=within(pub?pb:cf,it.p,300)-1;
    $('cF').textContent=ns?`Nearest startup: ${ns.o.name}, ${walk(ns.d)}.`:'';
    li.push([pub?'Pubs':'Cafés',same>0?same+' more within 300 m':'The only one this close']);
    li.push(['Founders',within(st,it.p,1500)+' startups within 1.5 km']);
    if(route&&route.stops.includes(it))li.push(['Crawl','Stop '+(route.stops.indexOf(it)+1)+' of '+route.stops.length]);
  }
  $('cM').innerHTML='';li.forEach(([k,v])=>{const e=document.createElement('li');e.innerHTML='<b></b><span></span>';e.querySelector('b').textContent=k;e.querySelector('span').textContent=v;$('cM').appendChild(e);});
  const fresh=!collected[it.kind].has(it.id);collected[it.kind].add(it.id);$('cStamp').hidden=false;$('cStamp').textContent=fresh?'+ Collected':'Collected';
  if(fresh){emit('collect',it);addCash(it.kind==='startups'?25000:it.kind==='pubs'?-800:-350);blip(990);const n=collected[it.kind].size;if(n%5===0){firework(it.p.clone().setY(120));flash=.5;}}
  if(it.kind==='startups'){it.head.material.color.set('#7dff9e').multiplyScalar(2.6);}
  updateProg();c.classList.add('open');
}
function closeCard(){$('card').classList.remove('open');cardItem=null;stopTour();}
$('cX').addEventListener('click',closeCard);
function nextItem(){
  const m=cardItem?cardItem.kind:MODE;if(!m)return;
  let pool=itemsOf(m);if(m!=='startups'){if(route)pool=route.stops;else{const I=ISL.find(i=>i.k===current);if(I)pool=pool.filter(a=>a.I===I&&a.q.n);}}
  let nx;if(route&&m!=='startups'&&cardItem&&route.stops.includes(cardItem))nx=route.stops[(route.stops.indexOf(cardItem)+1)%route.stops.length];
  else{const un=pool.filter(o=>!collected[m].has(o.id)&&o!==cardItem);nx=(near(un.length?un:pool.filter(o=>o!==cardItem),cardItem?cardItem.p:cam.tg)||{}).o;}
  if(nx)visit(nx);
}
$('cN').addEventListener('click',e=>{e.preventDefault();nextItem();});
function visit(it){
  if(it.kind!=='startups'&&it.I.k!==current&&!H.on){current=it.I.k;document.querySelectorAll('#links button,#menu button').forEach(b=>b.setAttribute('aria-current',b.dataset.k===current));setMission(current);buildRoute();}
  showcase(it.p.clone().setY(it.kind==='startups'?40:10),{r:it.kind==='startups'?(it.sat?520:420):300,spin:.9});
  if(it.kind!=='startups'){it.q.pop=1;}openCard(it);
}
function startTour(){if(!MODE){$('pick').classList.add('open');return;}tour={t:0};$('bTour').setAttribute('aria-pressed','true');nextItem();}
function stopTour(){tour=null;$('bTour').setAttribute('aria-pressed','false');}
$('bTour').addEventListener('click',()=>tour?stopTour():startTour());

/* camera choreography: swoop in, circle round, breathe */
let show=null,fovKick=0;
function showcase(p,{r=320,spin=1,ph=.6,dur=5.5}={}){
  if(ride)hop();goal.tg.copy(p);fly.d0=Math.max(1,cam.tg.distanceTo(p));goal.r=r;show={t:0,th0:goal.th,spin,ph,dur,r};idle=0;fovKick=1;
}
function choreo(dt){
  fovKick=Math.max(0,fovKick-dt*1.4);
  if(show){show.t+=dt;const k=ss(0,show.dur,show.t),e=Math.sin(Math.min(1,show.t/show.dur)*PI);
    goal.th=show.th0+show.spin*PI*2*k;goal.ph=lerp(.95,show.ph,e);goal.r=show.r*(1-.25*e);
    if(show.t>show.dur){show=null;idle=4;}}
  if(tour){tour.t+=dt;if(tour.t>7){tour.t=0;nextItem();}}
}

window.__bq={shopos:()=>visit(pins.find(p=>p.legend)),visit:x=>visit(x),get pins(){return pins},get ALL(){return ALL},applyMode:m=>applyMode(m)};
