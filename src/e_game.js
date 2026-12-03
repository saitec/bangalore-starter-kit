
/* ================= game state: HUD, wanted level, cash ================= */
const STAR='<svg viewBox="0 0 24 24" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
let wanted=0,lastCrime=0,cashV=0,cashShown=0,cashFrom=0,cashT=1;
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
function drawStars(){$('stars').innerHTML=[0,1,2,3,4].map(i=>STAR.replace('<svg','<svg class="'+(i<wanted?'on':'')+'"')).join('');$('wantedTxt').textContent='Wanted level '+wanted+' of 5';}
function bump(n){wanted=Math.min(5,wanted+n);lastCrime=simT;drawStars();if(n)emit('wanted',wanted);}
function addCash(v){cashFrom=cashShown;cashV=Math.max(0,cashV+v);cashT=0;}
drawStars();

function setMission(k){
  const m=$('mission');m.classList.remove('rise');void m.offsetWidth;m.classList.add('rise');
  if(H.on){$('mK').textContent='New mission';$('mT').textContent='Welcome to Bangalore';$('mKn').textContent='ನಮ್ಮ ಬೆಂಗಳೂರು';return;}
  const s=PLACE[k];$('mK').textContent=MODE?{startups:'Startup hunt',cafes:'Café crawl',pubs:'Pub crawl'}[MODE]:s.k;$('mT').textContent=s.en;$('mKn').textContent=s.kn;
}
/* nav */
const links=$('links'),menu=$('menu');
Object.entries(PLACE).forEach(([k,s])=>{for(const host of[links,menu]){const li=host===links?document.createElement('li'):null;const b=document.createElement('button');b.className='ring';b.dataset.k=k;b.innerHTML='<b></b><span></span>';b.querySelector('b').textContent=s.n;b.querySelector('span').textContent=s.en;
  b.addEventListener('click',()=>{menu.classList.remove('open');$('mBtn').setAttribute('aria-expanded','false');if(H.on)play(k);else go(k);});if(li){li.appendChild(b);host.appendChild(li);}else host.appendChild(b);}});
$('mBtn').addEventListener('click',()=>{const o=menu.classList.toggle('open');$('mBtn').setAttribute('aria-expanded',o);$('mBtn').setAttribute('aria-label',o?'Close menu':'Open menu');});
document.querySelectorAll('[data-play]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(H.on)play('all');else $('bRide').click();}));
$('home').addEventListener('click',home);
addEventListener('keydown',e=>{
  if(e.key==='Enter'&&H.on&&e.target===document.body)play('all');
  const k={'0':'all','1':'indiranagar','2':'koramangala','3':'hsr'}[e.key];if(k&&!H.on)go(k);
  if(e.key==='Escape'){if(ride)hop();menu.classList.remove('open');}
});

/* ================= camera ================= */
const cam={tg:new V(),r:16000,th:.2,ph:.7},goal={tg:new V(),r:11500,th:.35,ph:.88};
let current='all',idle=0,fly={d0:1},ride=null;
const HO=new V(),HS=40;
function go(k){
  if(ride)hop();show=null;const changed=current!==k;current=k;
  document.querySelectorAll('#links button,#menu button').forEach(b=>b.setAttribute('aria-current',b.dataset.k===k));
  setMission(k);
  const tall=innerWidth/innerHeight<.9;
  if(k==='all'){goal.tg.copy(CENTER);if(MODE==='startups'){goal.tg.x+=4000;goal.tg.z-=3500;}goal.r=(MODE==='startups'?21000:9500)*(tall?1.45:1);goal.ph=MODE==='startups'?.78:.88;goal.th+=.35;}
  else{const I=ISL.find(i=>i.k===k);goal.tg.copy(I.off);goal.r=tall?3300:2100;goal.ph=.92;goal.th+=.5;if(changed&&AREA_FACT[k])setTimeout(()=>tipShow(AREA_FACT[k],innerWidth/2-170,96,4200),900);}
  if(typeof buildRoute==='function')buildRoute();emit('go',k);
  fly.d0=Math.max(1,cam.tg.distanceTo(goal.tg));idle=0;
  try{history.replaceState(null,'',k==='all'?location.pathname+location.search:'#'+k);}catch(e){}
}
function play(k){
  if(!H.on||H.leaving>=0)return;
  H.leaving=hTime.value;bump(0);burst(300,.02,.9,.25);
  letters.forEach(L=>L.jump=hTime.value+Math.random()*.3);
  setTimeout(()=>{shatterNext=k;},420);
}
function doSwitch(k){
  {
    H.on=false;heroPass.enabled=false;document.body.className='ready game';
    /* start the city camera exactly where the title shot left it, then swoop */
    tv.copy(camera.position).sub(CENTER);cam.tg.copy(CENTER);cam.r=tv.length();cam.th=Math.atan2(tv.x,tv.z);cam.ph=Math.acos(Math.min(1,Math.max(-1,tv.y/cam.r)));
    goal.th=cam.th;goal.ph=.88;fly.d0=1;go(k);addCash(500);applyMode(MODE);
    if(!MODE)setTimeout(()=>$('pick').classList.add('open'),1700);
  }
}
function home(){
  if(H.on)return;if(ride)hop();
  H.on=true;H.leaving=-1;hTime.value=0;letters.forEach(L=>{L.splashed=false;L.prevY=-1;L.jump=-9;});hAutos.forEach(a=>a.userData.hop=-9);
  heroPass.enabled=true;flash=1;closeCard();$('pick').classList.remove('open');pinGroup.visible=arcGroup.visible=false;if(route){route.visible=false;}document.body.className='ready hero';setMission('all');
  document.querySelectorAll('#links button,#menu button').forEach(b=>b.setAttribute('aria-current','false'));
  try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
}
function hop(){ride=null;$('hop').hidden=true;$('bRide').setAttribute('aria-pressed','false');outline.selectedObjects=[];}
$('hop').addEventListener('click',hop);
$('bRide').addEventListener('click',()=>{
  if(H.on)return;if(ride){hop();return;}
  if(current==='all')go(pick(['indiranagar','koramangala','hsr']));
  const I=ISL.find(i=>i.k===current);const cand=I.veh.filter(v=>!v.car&&v.r.cls<=2);ride=pick(cand.length?cand:I.veh);
  emit('ride');$('hop').hidden=false;$('bRide').setAttribute('aria-pressed','true');tipShow('Hold tight',innerWidth/2-40,150,1600);
});

/* input */
const ptrs=new Map();let down=null,pinch=0,lastTap=0;
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});down={x:e.clientX,y:e.clientY,m:0,b:e.button,sh:e.shiftKey};if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);}});
canvas.addEventListener('pointermove',e=>{
  if(H.on){hPtr.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);hoverQ=e;return;}
  hoverQ=e;const p=ptrs.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(down)down.m+=Math.abs(dx)+Math.abs(dy);
  if(ride&&down&&down.m>8)hop();if(down&&down.m>8){show=null;if(tour)stopTour();}
  if(ptrs.size===2){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)goal.r=Math.min(18000,Math.max(40,goal.r*pinch/d));pinch=d;pan(dx/2,dy/2);}
  else if(down&&(down.b===2||down.sh))pan(dx,dy);
  else{goal.th-=dx*.005;goal.ph=Math.min(1.45,Math.max(.12,goal.ph-dy*.004));}
  idle=0;
});
canvas.addEventListener('pointerleave',()=>{if(H.on)hPtr.set(0,0);});
function pan(dx,dy){const k=goal.r*.0016,s=Math.sin(goal.th),c=Math.cos(goal.th);goal.tg.x-=(c*dx+s*dy)*k;goal.tg.z-=(-s*dx+c*dy)*k;}
canvas.addEventListener('pointerup',e=>{ptrs.delete(e.pointerId);pinch=0;
  if(down&&down.m<7&&ptrs.size===0){if(H.on){heroClick(e);}else{const now=performance.now();if(now-lastTap<320){boomAt(e);lastTap=0;}else{lastTap=now;tap(e);}}}down=null;});
canvas.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);down=null;});
canvas.addEventListener('wheel',e=>{e.preventDefault();if(H.on)return;goal.r=Math.min(18000,Math.max(40,goal.r*(1+Math.sign(e.deltaY)*Math.min(.25,Math.abs(e.deltaY)*.0012))));idle=0;},{passive:false});

/* picking in the city */
const ray=new T.Raycaster(),ndc=new T.Vector2(),tip=$('tip');let hoverQ=null,hoverT=0;
function setRay(e){ndc.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(ndc,camera);}
function describe(h){
  const o=h.object;
  if(o.userData.pin)return o.userData.pin.name+' · '+o.userData.pin.sec;
  if(o.userData.poi){const p=o.userData.poi[h.instanceId];return(p.n||['A bar','A café','A restaurant'][p.k]);}
  if(o.userData.veh){const v=o.userData.veh[h.instanceId];return v.car?'Car · stuck, probably':'Auto · meter? what meter';}
  return o.userData.label;
}
function tipShow(t,x,y,ms){tip.textContent=t;tip.style.opacity=1;tip.style.left=Math.min(x+14,innerWidth-tip.offsetWidth-8)+'px';tip.style.top=(y+16)+'px';clearTimeout(tipShow.t);if(ms)tipShow.t=setTimeout(()=>tip.style.opacity=0,ms);}
function hover(e){
  if(e.pointerType==='touch'||ptrs.size)return;
  if(H.on){heroHover(e);return;}
  setRay(e);const h=ray.intersectObjects(picks,false)[0];
  if(h&&h.distance<30000){tipShow(describe(h),e.clientX,e.clientY);canvas.style.cursor='pointer';}else{tip.style.opacity=0;canvas.style.cursor='grab';}
}
let popB=null;
function tap(e){
  setRay(e);const hs=ray.intersectObjects(picks,false).filter(x=>x.object.visible&&(!x.object.parent||x.object.parent.visible!==false)&&!(x.object.userData.poi&&x.object.userData.poi[x.instanceId].show===0)),hb=ray.intersectObjects(chunks,false)[0];let h=hs[0];
  if(h&&h.object.userData.pin&&(!hb||h.distance<hb.distance+200)){visit(h.object.userData.pin);return;}
  if(hb&&(!h||hb.distance<h.distance)){
    const m=hb.object,I=m.userData.isl,bi=m.userData.tri[Math.floor(hb.faceIndex)];const b=I.b[bi];if(!b)return;
    if(popB){popB.parent.remove(popB);popB.geometry.dispose();}
    const a={pos:[],col:[],uv:[],tri:[]};addBuilding(a,b.p,b.h,new T.Color('#ffb4ae'),0);
    popB=new T.Mesh(geoFrom(a),new T.MeshStandardMaterial({vertexColors:true,emissive:'#ff3f9a',emissiveIntensity:.35,roughness:.6,side:T.DoubleSide}));
    popB.userData.t=0;popB.castShadow=true;I.g.add(popB);outline.selectedObjects=[popB];
    tipShow((b.name||TYPE[b.typ])+' · '+Math.round(b.h)+' m · +₹250',e.clientX,e.clientY,2600);blip(520);addCash(250);
    showcase(hb.point.clone(),{r:Math.max(160,b.h*7),spin:.55,ph:.7,dur:4});return;
  }
  if(!h){tip.style.opacity=0;const p=new V();if(ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),p)&&p.distanceTo(cam.tg)<6000){showcase(p,{r:Math.max(220,goal.r*.5),spin:.3,ph:.75,dur:3.5});}return;}
  tipShow(describe(h),e.clientX,e.clientY,2400);
  if(h.object.userData.veh){honk();bump(1);const v=h.object.userData.veh[h.instanceId];v.v*=1.8;setTimeout(()=>v.v/=1.8,1500);showcase(h.point.clone(),{r:90,spin:.5,ph:.8,dur:3});}
  else if(h.object.userData.poi){const it=ALL.find(a=>a.q===h.object.userData.poi[h.instanceId]);if(it){visit(it);return;}const p=h.object.userData.poi[h.instanceId];p.pop=1;blip(880);}
  else{outline.selectedObjects=[h.object];if((h.object.userData.label||'').includes('→'))emit('arc');}
}
function boomAt(e){setRay(e);const p=new V();const hb=ray.intersectObjects(chunks,false)[0];if(hb)p.copy(hb.point);else if(!ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),p))return;firework(p);addCash(-1500);}
