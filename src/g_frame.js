
/* ---------------- resize ---------------- */
function resize(){
  const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);composer.setSize(w,h);
  camera.aspect=w/h;camera.updateProjectionMatrix();
  tilt.uniforms.res.value.set(w*DPR,h*DPR);FX.uniforms.res.value.set(w*DPR,h*DPR);fxaa.material.uniforms.resolution.value.set(1/(w*DPR),1/(h*DPR));
  heroLayout();
}
addEventListener('resize',resize);

/* ---------------- frame ---------------- */
const clock=new T.Clock(),tv=new V(),tv2=new V(),M4=new T.Matrix4(),Qt=new T.Quaternion(),Sc=new V(1,1,1),UP=new V(0,1,0);
const C=k=>new T.Color(k);
const SK={dT:C('#f4b3a4'),dB:C('#fbe0d6'),gT:C('#d9707a'),gB:C('#f7b79a'),nT:C('#0f0c22'),nB:C('#2a1d3f'),wT:C('#a9a0a6'),wB:C('#ddd3d2'),wnT:C('#221d27'),wnB:C('#3a3140'),mB:C('#efe8ea'),hT:C('#2b0f4f'),hB:C('#ff8a5c')};
const segP=new V(),segD=new V(),GND=new T.Color('#ead3c2'),GNDN=new T.Color('#5a4a5e');
const HERO_SUN=new V(.18,.1,-1).normalize();
let simT=0,flash=0,nextBolt=3,fwAuto=4,nightK=0,heroK=1;
function frame(){
  const rdt=Math.min(clock.getDelta(),.05),dt=window.__fdt||rdt;simT+=dt;const t=simT;uTime.value=t;grade.uniforms.time.value=t;
  if(H.on&&!reduce)hTime.value+=dt;
  heroK=damp(heroK,H.on?1:0,3,dt);

  /* vibe + time */
  if(live)hour=timeIST();tIn.value=hour;$('tLbl').textContent=fmt(hour);
  vClock+=dt;if(vAuto&&vClock>38&&!H.on)setVibe(vi+1,true);
  const tg=VIBES[vi];for(const k of['wet','mist','haze','cover','storm'])W[k]=lerp(W[k],H.on?(k==='haze'?1:k==='cover'?.35:0):tg[k],Math.min(1,dt*.35));
  const a=PI*(hour-6.2)/12.3,el0=Math.sin(a);
  const sd=tv.set(Math.cos(a),Math.max(el0,-1)*.95,.42).normalize().lerp(HERO_SUN,heroK).normalize();
  const el=lerp(el0,.1,heroK);
  const dayK=ss(-.06,.22,el),gold=dayK*(1-ss(.08,.5,el));nightK=1-ss(-.14,.04,el);
  tc.copy(SK.gT).lerp(SK.dT,ss(.12,.5,el));tc.lerp(SK.nT,1-dayK);
  tc2.copy(SK.gB).lerp(SK.dB,ss(.12,.5,el));tc2.lerp(SK.nB,1-dayK);
  tc.lerp(dayK>.5?SK.wT:SK.wnT,W.wet*.75);tc2.lerp(dayK>.5?SK.wB:SK.wnB,W.wet*.75);
  tc2.lerp(SK.mB,W.mist*.6*dayK);tc2.lerp(SK.gB,W.haze*.35*dayK);
  tc.lerp(SK.hT,heroK);tc2.lerp(SK.hB,heroK);
  skyU.top.value.copy(tc);skyU.bot.value.copy(tc2);skyU.sun.value.copy(sd);skyU.sunK.value=dayK*(1-W.cover*.75);skyU.moonK.value=nightK*(1-W.cover*.6);skyU.hero.value=heroK;
  scene.fog.color.copy(tc2);scene.fog.density=lerp(.00004+W.mist*.0002+W.wet*.00007+W.haze*.00004-nightK*.000015,.00006,heroK);
  if(!H.on)scene.fog.density*=Math.min(1,9000/Math.max(1,camera.position.distanceTo(cam.tg)));
  starM.opacity=nightK*(1-W.cover*.85)*(1-heroK);
  hemi.intensity=lerp(.4+.12*dayK-.12*W.wet,.6,heroK);hemi.color.set(heroK>.5?'#ff9fc0':dayK>.3?'#fff2ec':'#9a9ad0');hemi.groundColor.set(heroK>.5?'#3a1240':'#c98a80');
  sun.intensity=lerp((.78*dayK*(1-.65*W.wet)*(1-.4*W.mist))+nightK*.35,1.1,heroK);sun.color.set(heroK>.5?'#ffa070':nightK>.5?'#8fa0d8':gold>.3?'#ffc9a0':'#fff0e4');
  const lit=Math.max(nightK,W.wet*.35*(1-dayK*.6),heroK*.7);
  bMat.emissiveIntensity=lit*2.6;groundMat.color.copy(GND).lerp(GNDN,nightK*(1-heroK)*.8);parkMat.color.set(nightK>.5&&!H.on?'#4b4652':'#d8d3bc');lampMat.size=9+nightK*8;lampMat.opacity=lit;headMat.opacity=lit;
  bloom.strength=lerp(.5+nightK*.75+W.haze*.15+W.storm*.2,.6,heroK);bloom.threshold=lerp(lerp(1.3,.98,nightK),1,heroK);bloom.radius=.7+W.haze*.15;
  const gu=grade.uniforms;
  gu.warm.value=lerp(.2+gold*.45+W.haze*.45-W.wet*.4,.35,heroK);gu.desat.value=W.wet*.28+W.mist*.15;
  gu.contrast.value=1.07+gold*.08+W.storm*.08-W.mist*.08+heroK*.01;gu.exposure.value=1-W.storm*.12;
  gu.ca.value=ride?.025:lerp(.007,.02,heroK);gu.grain.value=.03+W.wet*.02+nightK*.02+heroK*.01;gu.vig.value=heroK;
  if(wanted>0&&wanted<5&&t-lastCrime>5){wanted--;lastCrime=t;drawStars();}
  gu.siren.value=damp(gu.siren.value,wanted>=3?wanted/5:0,3,dt);
  rainM.opacity=W.wet*.5;
  document.body.classList.toggle('night',nightK>.5&&!H.on);
  if(ac&&soundOn){rainGn.gain.value=W.wet*.12;windG.gain.value=.22+W.storm*.2+W.wet*.05;humG.gain.value=.08+nightK*.05;}
  /* cash counter */
  cashT=Math.min(1,cashT+dt/1.6);cashShown=lerp(cashFrom,cashV,1-Math.pow(1-cashT,4));$('cash').textContent=inr(cashShown);

  /* lightning */
  flash*=Math.pow(.02,dt);boltM.opacity=Math.max(0,flash-.2)*(H.on?0:1);
  if(W.storm>.6&&!H.on){nextBolt-=dt;if(nextBolt<0){nextBolt=R(3,9);flash=1.2;const b=boltG.attributes.position;let x=cam.tg.x+R(-900,900),z=cam.tg.z+R(-900,900);for(let i=0;i<40;i++){b.setXYZ(i,x,900-i*23,z);x+=R(-26,26);z+=R(-26,26);}b.needsUpdate=true;setTimeout(()=>burst(160,.05,2.6,.5),R(300,1200));emit('bolt');}}
  gu.flash.value=flash*.35;

  /* islands */
  ISL.forEach(I=>{
    I.g.rotation.x=heroK*.42;I.g.position.y=heroK*(I.k==='hsr'?-260:I.k==='koramangala'?120:380);
    I.rocks.forEach(r=>{const u=r.userData;u.a+=dt*u.s;r.position.set(Math.cos(u.a)*u.d,u.y+Math.sin(t*.5+u.a*3)*6,Math.sin(u.a)*u.d);r.rotation.x+=dt*.1;});
    const pm=I.poiMesh;I.poi.forEach((p,i)=>{p.pop=(p.pop||0)*Math.pow(.05,dt);const s=(2.2+nightK*2.2+p.pop*5+Math.sin(t*2+p.ph)*.25)*(p.show===undefined?1:p.show);M4.compose(tv2.set(p.x,p.y+Math.sin(t*.9+p.ph)*1.4,p.z),Qt.identity(),Sc.set(s,s,s));pm.setMatrixAt(i,M4);});pm.instanceMatrix.needsUpdate=true;
    if(I.train){const tr=I.train,L=tr.path.c[tr.path.c.length-1];tr.s+=tr.dir*dt*16;if(tr.s>L-10||tr.s<130){tr.dir*=-1;tr.s=Math.max(130,Math.min(L-10,tr.s));}
      tr.cars.forEach((c,i)=>{const o=along(tr.path.p,tr.path.c,tr.s-i*21,{});c.position.set(o.x,15,o.z);c.rotation.y=Math.atan2(o.dx,o.dz);});}
    if(I.crane)I.crane.rotation.y=Math.sin(t*.15)*.8;
    const hp=I.heads.geometry.attributes.position;
    I.veh.forEach((v,j)=>{
      v.s+=v.dir*v.v*dt;if(v.s>v.r.L||v.s<0){v.dir*=-1;v.s=Math.max(0,Math.min(v.r.L,v.s));}
      const o=along(v.r.p,v.r.c,v.s,v.o),dx=o.dx*v.dir,dz=o.dz*v.dir,lane=v.r.w*.25;
      const x=o.x+dz*lane,z=o.z-dx*lane;v.x=x;v.z=z;v.dx=dx;v.dz=dz;
      Qt.setFromAxisAngle(UP,Math.atan2(dx,dz));M4.compose(tv2.set(x,.35,z),Qt,Sc.set(1,1,1));v.mesh.setMatrixAt(v.id,M4);
      hp.setXYZ(j,x+dx*2.4,1,z+dz*2.4);
    });
    I.am.instanceMatrix.needsUpdate=I.cm.instanceMatrix.needsUpdate=true;hp.needsUpdate=true;
  });
  if(popB){popB.userData.t+=dt;const k=popB.userData.t;popB.scale.y=1+Math.sin(Math.min(k*6,PI))*.35*Math.exp(-k*.8)+.04;popB.position.y=Math.max(0,Math.sin(Math.min(k*7,PI))*3);if(k>6){outline.selectedObjects=[];popB.parent.remove(popB);popB.geometry.dispose();popB=null;}}

  /* modes */
  choreo(dt);
  const showPins=MODE==='startups'&&!H.on;pinGroup.visible=arcGroup.visible=showPins;if(route)route.visible=!H.on;
  glowTowers.forEach(m=>m.emissiveIntensity=lit*2.4);
  if(showPins){const cd=camera.position;pins.forEach((p,i)=>{const d=cd.distanceTo(p.g.position),w=Math.min(1400,Math.max(90,d*.07));p.sp.scale.set(w,w*150/512,1);p.sp.position.y=190+w*.05;
    p.head.rotation.y=t*1.5+i;if(p.legend){p.rings.children.forEach((r,k)=>{r.rotation.z=t*(.8+k*.4)*(k%2?-1:1);r.rotation.y=Math.sin(t*.7+k)*.4;});p.rings.scale.setScalar(Math.max(1,d/1800));p.studios.forEach((s,k)=>{const a=t*.9+k*PI/3,rr=90*Math.max(1,d/2500);s.position.set(Math.cos(a)*rr,110+Math.sin(t*2+k)*20,Math.sin(a)*rr);s.rotation.set(t+k,t*1.3,0);s.scale.setScalar(Math.max(1,d/2500));});p.halo.material.opacity=.5+.3*Math.sin(t*3);p.halo.scale.setScalar(1+.15*Math.sin(t*3));}p.head.position.y=150+Math.sin(t*2+i)*6;const sc=Math.max(1,d/1800);p.head.scale.setScalar(sc);p.beam.scale.set(sc*(p.legend?3:1),1+Math.min(3,d/6000),sc*(p.legend?3:1));p.beam.material.uniforms.uOp.value=ss(250,1100,d);if(p.legend)p.halo.visible=d>500;});}
  ISL.forEach(I=>{if(I.lights&&MODE==='pubs')I.lights.forEach((l,i)=>{l.b.rotation.set(Math.sin(t*.5+l.ph)*.45,0,Math.cos(t*.4+l.ph)*.45);l.b.getWorldPosition(tv2);l.b.material.uniforms.uOp.value=ss(250,1400,tv2.distanceTo(camera.position));});
    if(I.heat){const hd=ss(500,2600,camera.position.distanceTo(I.g.position));for(const k in I.heat)I.heat[k].material.opacity=(.22+Math.sin(t*2)*.05+nightK*.12)*hd;}});
  /* camera */
  if(H.on){
    heroUpdate(dt);
    camera.position.copy(heroCam.position).multiplyScalar(HS).add(HO);camera.quaternion.copy(heroCam.quaternion);
    if(camera.fov!==heroCam.fov){camera.fov=heroCam.fov;}
    cam.tg.copy(CENTER);
  }else{
    camera.fov=38+Math.sin(fovKick*PI)*9;
    idle+=dt;if(idle>6&&!reduce&&!ride)goal.th+=dt*.035;
    const k=reduce?1:Math.min(1,dt*1.8);
    cam.tg.lerp(goal.tg,k);cam.r=Math.exp(lerp(Math.log(cam.r),Math.log(goal.r),k));cam.th+=(goal.th-cam.th)*k;cam.ph+=(goal.ph-cam.ph)*k;
    const prog=1-Math.min(1,cam.tg.distanceTo(goal.tg)/fly.d0),boost=fly.d0>500?Math.sin(prog*PI)*fly.d0*.6:0,r=cam.r+boost;
    if(ride){
      const I=ride.I,x=ride.x+I.off.x,z=ride.z+I.off.z;
      const ry=ride.train?24:5.2,ly=ride.train?16:2,back=ride.train?34:11;tv.set(x-ride.dx*back,ry,z-ride.dz*back);camera.position.lerp(tv,Math.min(1,dt*4));
      camera.lookAt(tv2.set(x+ride.dx*18,ly,z+ride.dz*18));goal.tg.set(x,0,z);cam.tg.set(x,0,z);goal.r=cam.r=120;outline.selectedObjects=[];
    }else{
      camera.position.set(cam.tg.x+r*Math.sin(cam.ph)*Math.sin(cam.th),cam.tg.y+r*Math.cos(cam.ph),cam.tg.z+r*Math.sin(cam.ph)*Math.cos(cam.th));
      camera.lookAt(cam.tg);
    }
  }
  const dist=H.on?8000:camera.position.distanceTo(cam.tg);
  camera.near=H.on?20:Math.max(.5,dist*.004);camera.far=dist*8+30000;camera.updateProjectionMatrix();
  tilt.uniforms.amount.value=(ride?0:lerp(.55,1.15,1-ss(1500,9000,dist)))*(1-heroK)*(show?.45:1);tilt.uniforms.band.value=ride?1:.1+ss(1500,9000,dist)*.1;

  /* atmosphere */
  clouds.forEach(c=>{const u=c.userData;c.position.x+=u.v*dt*(1+W.storm*2);if(c.position.x>CENTER.x+7000)c.position.x=CENTER.x-7000;
    const show=u.i<W.cover*clouds.length;const d=c.position.distanceTo(camera.position);segP.copy(c.position).sub(camera.position);segD.copy(cam.tg).sub(camera.position);const sl=segD.length();segD.divideScalar(sl||1);const along=Math.min(sl,Math.max(0,segP.dot(segD)));const off=segP.addScaledVector(segD,-along).length();
    u.m.opacity=Math.min(.97,ss(300,1100,d))*(show?1:0)*(H.on?1:ss(350,700,off));c.visible=u.m.opacity>.02;
    u.m.color.set(heroK>.5?'#ffb4c0':nightK>.5?'#4a3f5c':W.wet>.5?'#d6cfd1':'#fff8f5');u.m.emissive.set(heroK>.5?'#ff6f9a':'#fff1ea');u.m.emissiveIntensity=flash*.8+.1+heroK*.25+nightK*.02;});
  kites.forEach(k=>{k.a+=k.s*dt;k.g.position.set(cam.tg.x+Math.cos(k.a)*k.rad,k.y+Math.sin(t*.6+k.a)*12,cam.tg.z+Math.sin(k.a)*k.rad);k.g.rotation.y=-k.a;const f=Math.sin(t*4+k.a*9)*.3;k.l.rotation.z=f;k.r.rotation.z=-f;k.g.visible=!H.on;});
  winds.forEach(w=>{w.t+=w.v*dt*(1+W.storm*1.5);if(w.t>1){w.t=0;w.y=R(40,240);w.z=R(-900,900);}
    const ap=w.line.geometry.attributes.position,hx=cam.tg.x-1100+w.t*2200;
    for(let i=0;i<w.n;i++){const x=hx-i*w.L/w.n;ap.setXYZ(i,x,w.y+Math.sin(x*.012+w.ph)*16,cam.tg.z+w.z+Math.sin(x*.006+w.ph)*30);}
    ap.needsUpdate=true;w.mat.opacity=Math.sin(w.t*PI)*.45*(1-nightK*.6)*(goal.r<5000?1:.4)*(1-heroK);});
  rain.position.set(cam.tg.x,0,cam.tg.z);
  if(W.wet>.02){for(let i=0;i<RN;i++){let y=rainPos[i*6+1]-dt*(160+W.storm*80);if(y<0)y+=700;rainPos[i*6+1]=y;rainPos[i*6+4]=y-9-W.storm*5;}rainG.attributes.position.needsUpdate=true;}
  if(nightK>.6&&W.wet<.4&&current!=='all'&&!reduce&&!H.on){fwAuto-=dt;if(fwAuto<0){fwAuto=R(2.5,6);const I=ISL.find(i=>i.k===current);const b=pick(I.b);firework(tv2.set(b.p[0][0]+I.off.x,b.h,b.p[0][1]+I.off.z).clone());}}
  for(let i=fws.length-1;i>=0;i--){const f=fws[i];f.t+=dt;const p=f.g.attributes.position;
    if(!f.boom){const y=f.base.y+Math.min(1,f.t/1.1)*f.top;for(let j=0;j<f.vel.length;j++)p.setXYZ(j,f.base.x+(j%7)*.2,y-(j%11)*.6,f.base.z);f.m.size=6;if(f.t>1.1){f.boom=true;f.t=0;burst(240,.01,1.4,.45);setTimeout(()=>burst(3500,.01,.6,.15,'highpass'),200);}}
    else{for(let j=0;j<f.vel.length;j++){const v=f.vel[j];v.multiplyScalar(Math.pow(.35,dt));v.y-=9.8*dt;p.setXYZ(j,p.getX(j)+v.x*dt,p.getY(j)+v.y*dt,p.getZ(j)+v.z*dt);}f.m.opacity=1-ss(1.2,2.6,f.t);f.m.size=9+Math.sin(f.t*30)*1.5;
      if(f.t>2.7){scene.remove(f.pts);f.g.dispose();f.m.dispose();fws.splice(i,1);continue;}}
    p.needsUpdate=true;}

  /* shadow frustum follows the view */
  const sz=H.on?4500:Math.min(1600,Math.max(140,dist*.55)),sc=sun.shadow.camera;
  if(Math.abs(sc.right-sz)>sz*.1){sc.left=sc.bottom=-sz;sc.right=sc.top=sz;sc.updateProjectionMatrix();}
  sc.near=10;sc.far=6000;
  sun.target.position.copy(cam.tg);sun.position.copy(cam.tg).addScaledVector(el>0||heroK>.5?sd:tv2.set(-sd.x,Math.max(.4,-sd.y),-sd.z).normalize(),2500);
  /* tags */
  ISL.forEach(I=>{tv.set(I.off.x,320,I.off.z).project(camera);const vis=tv.z<1&&current==='all'&&!ride&&!H.on;I.tag.classList.toggle('hide',!vis);I.tag.style.left=((tv.x+1)/2*innerWidth)+'px';I.tag.style.top=((1-tv.y)/2*innerHeight)+'px';});
  hoverT-=dt;if(hoverQ&&hoverT<0){hover(hoverQ);hoverQ=null;hoverT=.09;}
  bonkers(dt,t);
  composer.render(dt);afterRender();
  if(!window.__manual)requestAnimationFrame(frame);
}

/* ---------------- load ---------------- */
(async()=>{
  try{
    const res=await fetch('city.json');const tot=+res.headers.get('content-length')||0;const rd=res.body.getReader();const parts=[];let got=0;
    for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;$('lp').textContent=tot?`loading the map · ${Math.round(got/tot*100)}%`:`loading the map · ${Math.round(got/1024)} KB`;}
    const buf=new Uint8Array(got);let o=0;for(const p of parts){buf.set(p,o);o+=p.length;}
    DATA=JSON.parse(new TextDecoder().decode(buf));
  }catch(e){$('lp').textContent='Could not load the map. Refresh to try again.';return;}
  for(const [i,D] of DATA.isl.entries()){$('lp').textContent='raising '+PLACE[D.k].en;await new Promise(r=>setTimeout(r,20));build(D,i);}
  try{const r=await fetch('data/startups.json');if(r.ok){const j=await r.json();if(Array.isArray(j)&&j.length){STARTUPS.length=0;j.forEach(s=>STARTUPS.push([s.lat,s.lon,s.name,s.sector,s.founded||null,s.fact,s.address]));}}}catch(e){console.warn('startup pins: data/startups.json did not load',e);}
  atmosphere();buildModes();buildFireflies();kitRender();
  HO.set(CENTER.x+600,-700,CENTER.z+9800);
  ISL.forEach(I=>{const s=PLACE[I.k],el=document.createElement('div');el.className='tag';el.innerHTML='<div><small></small><span></span></div>';el.querySelector('small').textContent=s.kn;el.querySelector('span').textContent=s.en;el.addEventListener('click',()=>go(I.k));document.body.appendChild(el);I.tag=el;});
  $('lp').textContent='carving the title';await new Promise(r=>setTimeout(r,20));
  await buildHero();
  cam.tg.copy(CENTER);goal.tg.copy(CENTER);
  resize();setVibe(0,true);H.ready=true;
  const h=(location.hash||'').slice(1);
  document.body.className='ready hero';setMission('all');
  window.__step=n=>{for(let i=0;i<(n||1);i++)frame();};
  window.__heroReset=()=>{home();hTime.value=0;letters.forEach(L=>{L.splashed=false;L.prevY=-1;L.jump=-9;});flash=0;};window.__play=k=>play(k);window.__go=k=>go(k);window.__cheat=c=>cheat(c);window.__fx=i=>setFX(i);window.__tour=()=>startTour();
  requestAnimationFrame(frame);
  setTimeout(()=>$('load').classList.add('gone'),250);
  addCash(1000000);
  if(PLACE[h]&&h!=='all')setTimeout(()=>play(h),3800);
  const qp=new URLSearchParams(location.search).get('pin');
  if(qp){const slug=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');const it=pins.find(p=>slug(p.name)===slug(qp));
    if(it){MODE='startups';setTimeout(()=>play('all'),2600);setTimeout(()=>{applyMode('startups');visit(it);},4600);}}
})();
}
</script>
</body>
</html>
