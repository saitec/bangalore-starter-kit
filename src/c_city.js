/* ---------------- materials ---------------- */
const uTime={value:0};
const bMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0,side:T.DoubleSide,emissive:new T.Color('#ffc994'),emissiveMap:winTex(),emissiveIntensity:0});
const groundMat=new T.MeshStandardMaterial({color:'#ead3c2',roughness:.95,flatShading:true});
const parkMat=new T.MeshStandardMaterial({color:'#d8d3bc',roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
const waterMat=new T.MeshStandardMaterial({color:'#9cc3d3',roughness:.12,metalness:.25,side:T.DoubleSide,emissive:new T.Color('#9cc3d3'),emissiveIntensity:.05,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const roadMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
const canopyMat=new T.MeshStandardMaterial({roughness:.9,flatShading:true});
canopyMat.onBeforeCompile=s=>{s.uniforms.uTime=uTime;s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\nfloat sw=sin(uTime*1.3+instanceMatrix[3].x*.04+instanceMatrix[3].z*.03);transformed.x+=sw*.09*(position.y+1.);transformed.z+=cos(uTime*1.1+instanceMatrix[3].x*.05)*.06*(position.y+1.);');};
const trunkMat=new T.MeshStandardMaterial({color:'#7d5a55',roughness:1});
const lampMat=new T.PointsMaterial({color:new T.Color('#ffcf8a').multiplyScalar(3.2),size:9,map:DOT,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
const headMat=new T.PointsMaterial({color:new T.Color('#fff1d6').multiplyScalar(3),size:4,map:DOT,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});

const PAL=[['#f7c6bb','#f2b0a3','#fbe3da','#f4d9c6','#eab3a8'],['#e8dcd6','#efe6e3','#d9cfd0','#f6d3c8'],['#c8c3c9','#bfb8c0','#d6cdd3','#eab3a8'],['#f0d4c8','#e3cfc9','#f2c4b6','#ddd3d4']];
const BLOOMS=['#ef7f73','#f39b8f','#f7b9b0','#e8676a','#f5a5b4','#f2a08f','#e9c4bd'];
const RCOL=['#7f7677','#8d8485','#9a9192','#aaa1a0'].map(c=>new T.Color(c));
const TYPE=['House','Apartment','Shop or office','Building'];

/* ---------------- geometry helpers ---------------- */
function boxInto(a,w,h,d,x,y,z,col){
  const g=new T.BoxGeometry(w,h,d).toNonIndexed();g.translate(x,y,z);
  const p=g.attributes.position.array,c=new T.Color(col);
  for(let i=0;i<p.length;i++)a.pos.push(p[i]);
  for(let i=0;i<p.length/3;i++)a.col.push(c.r,c.g,c.b);
}
function geoFrom(a){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(a.col,3));if(a.uv)g.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2));g.computeVertexNormals();return g;}
function triPoly(pts){return T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(p[0],p[1])),[]);}
function flatPoly(acc,pts,y){for(const [a,b,c] of triPoly(pts))for(const i of[a,c,b])acc.push(pts[i][0],y,pts[i][1]);}
const tc=new T.Color(),tc2=new T.Color();
function addBuilding(a,pts,h,col,bid){
  const n=pts.length,ou=Math.floor(rnd()*8)/8,ov=Math.floor(rnd()*8)/8;let per=0;
  tc2.copy(col).multiplyScalar(.66);
  for(let i=0;i<n;i++){
    const A=pts[i],B=pts[(i+1)%n],len=Math.hypot(B[0]-A[0],B[1]-A[1]);
    const u0=per/28+ou,u1=(per+len)/28+ou,v1=h/26.4+ov;per+=len;
    const v=[[A,0,u0,ov,tc2],[B,h,u1,v1,col],[B,0,u1,ov,tc2],[A,0,u0,ov,tc2],[A,h,u0,v1,col],[B,h,u1,v1,col]];
    for(const [p,y,u,w,c] of v){a.pos.push(p[0],y,p[1]);a.uv.push(u,w);a.col.push(c.r,c.g,c.b);}
    a.tri.push(bid,bid);
  }
  tc.copy(col).lerp(new T.Color('#fff6f1'),.55);
  for(const [x,y,z] of (()=>{const o=[];for(const [p,q,r] of triPoly(pts))for(const i of[p,r,q])o.push([pts[i][0],h,pts[i][1]]);return o;})()){a.pos.push(x,y,z);a.uv.push(0,0);a.col.push(tc.r,tc.g,tc.b);}
  const rt=Math.max(0,n-2);for(let i=0;i<rt;i++)a.tri.push(bid);
}
function ribbon(acc,pts,w,y,col){
  const n=pts.length;if(n<2)return;const L=[],Rr=[];
  for(let i=0;i<n;i++){
    const p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];
    let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
    let m=1;if(i>0&&i<n-1){const dx=p[0]-a[0],dz=p[1]-a[1],dl=Math.hypot(dx,dz)||1;m=Math.min(2,1/Math.max(.3,(dx/dl)*tx+(dz/dl)*tz));}
    const nx=-tz*w/2*m,nz=tx*w/2*m;L.push([p[0]+nx,p[1]+nz]);Rr.push([p[0]-nx,p[1]-nz]);
  }
  for(let i=0;i<n-1;i++){const q=[L[i],Rr[i],Rr[i+1],L[i],Rr[i+1],L[i+1]];for(const v of q){acc.pos.push(v[0],y,v[1]);acc.col.push(col.r,col.g,col.b);}}
}
function polyLen(p){let s=0;const c=[0];for(let i=1;i<p.length;i++){s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);c.push(s);}return c;}
function along(p,c,s,out){
  s=Math.max(0,Math.min(c[c.length-1]-.001,s));let i=1;while(i<c.length-1&&c[i]<s)i++;
  const t=(s-c[i-1])/((c[i]-c[i-1])||1),a=p[i-1],b=p[i];out.x=a[0]+(b[0]-a[0])*t;out.z=a[1]+(b[1]-a[1])*t;
  const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;out.dx=(b[0]-a[0])/l;out.dz=(b[1]-a[1])/l;return out;
}
function inPoly(x,z,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}

/* ---------------- world build ---------------- */
const ISL=[],chunks=[],picks=[],vehicles=[];
let DATA=null;
const autoGeo=(()=>{const a={pos:[],col:[]};boxInto(a,1.3,.7,2.5,0,.55,0,'#2b2627');boxInto(a,1.32,.95,1.9,0,1.35,-.2,'#f2cf5b');boxInto(a,1.38,.12,2,0,1.88,-.2,'#2b2627');boxInto(a,.2,.5,.2,0,.2,1.05,'#2b2627');return geoFrom(a);})();
const carGeo=(()=>{const a={pos:[],col:[]};boxInto(a,1.8,.8,4.2,0,.65,0,'#ffffff');boxInto(a,1.6,.62,2.2,0,1.35,-.2,'#4a4150');return geoFrom(a);})();
const vMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.1});
const poiMat=new T.MeshBasicMaterial({color:new T.Color(2.6,2.6,2.6),toneMapped:false});

function build(D,ix){
  const q=1/DATA.q,Rr=D.R,I={k:D.k,R:Rr,off:new V(D.off[0],0,D.off[1]),veh:[]};ISL.push(I);
  const g=new T.Group();g.position.copy(I.off);scene.add(g);I.g=g;
  const P=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i]*q,a[i+1]*q]);return o;};
  /* island body */
  const top=new T.Mesh(new T.CylinderGeometry(Rr+45,Rr+30,40,72),groundMat);top.position.y=-20;top.receiveShadow=true;g.add(top);
  const h=Rr*.75,cone=new T.ConeGeometry(Rr+30,h,40,8),cp=cone.attributes.position,cols=[];
  const ca=new T.Color('#c86f58'),cb=new T.Color('#5e3240');
  for(let i=0;i<cp.count;i++){const y=cp.getY(i);if(y>-h/2+.1){const k=(y+h/2)/h;cp.setX(i,cp.getX(i)*(1+R(-.14,.14)*(1-k*.4)));cp.setZ(i,cp.getZ(i)*(1+R(-.14,.14)*(1-k*.4)));cp.setY(i,y+R(-1,1)*h*.04);}tc.copy(ca).lerp(cb,(y+h/2)/h);cols.push(tc.r,tc.g,tc.b);}
  cone.setAttribute('color',new T.Float32BufferAttribute(cols,3));cone.computeVertexNormals();
  const und=new T.Mesh(cone,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1}));und.rotation.x=PI;und.position.y=-40-h/2+1;g.add(und);
  I.rocks=[];for(let i=0;i<9;i++){const r=new T.Mesh(new T.DodecahedronGeometry(R(18,55),0),new T.MeshStandardMaterial({color:'#b8655a',flatShading:true}));r.userData={a:R(0,PI*2),d:R(Rr+90,Rr+260),y:R(-260,-60),s:R(.02,.05)};g.add(r);I.rocks.push(r);}
  /* parks + water */
  const pk=[],wt=[];D.g.forEach(a=>flatPoly(pk,P(a),.12));D.w.forEach(a=>flatPoly(wt,P(a),.2));
  if(pk.length){const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(pk,3));ge.computeVertexNormals();const m=new T.Mesh(ge,parkMat);m.receiveShadow=true;g.add(m);}
  if(wt.length){const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(wt,3));ge.computeVertexNormals();const m=new T.Mesh(ge,waterMat);m.receiveShadow=true;m.userData.label='Lake';picks.push(m);g.add(m);}
  /* roads */
  const ra={pos:[],col:[]},roads=[],lamps=[];
  D.r.forEach(([cls,w,name,arr])=>{
    const p=P(arr);ribbon(ra,p,w,.3+(3-cls)*.05,RCOL[cls]);
    const c=polyLen(p),L=c[c.length-1];
    if(cls<=1){for(let s=4;s<L-4;s+=14){const o=along(p,c,s,{}),e=along(p,c,s+6,{});ribbon(ra,[[o.x,o.z],[e.x,e.z]],.35,.5,new T.Color('#f6efe9'));}}
    if(cls<=2)for(let s=10;s<L;s+=34){const o=along(p,c,s,{});for(const sd of[-1,1])lamps.push(o.x-o.dz*(w/2+1)*sd,7,o.z+o.dx*(w/2+1)*sd);}
    if(L>70)roads.push({p,c,L,w,cls,name});
  });
  const rm=new T.Mesh(geoFrom(ra),roadMat);rm.receiveShadow=true;g.add(rm);
  const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(lamps,3));g.add(new T.Points(lg,lampMat));
  I.roads=roads;
  /* occupancy grid for trees */
  const GS=4,GN=Math.ceil((Rr*2+20)/GS),occ=new Uint8Array(GN*GN),gi=(x,z)=>{const a=Math.floor((x+Rr+10)/GS),b=Math.floor((z+Rr+10)/GS);return a<0||b<0||a>=GN||b>=GN?-1:a*GN+b;};
  /* buildings in chunks */
  const CH=260,groups=new Map();I.b=[];
  D.b.forEach(([h2,typ,name,arr],bi)=>{
    const p=P(arr);let cx=0,cz=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(const [x,z] of p){cx+=x;cz+=z;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}
    cx/=p.length;cz/=p.length;
    for(let x=x0;x<=x1;x+=GS)for(let z=z0;z<=z1;z+=GS){const k=gi(x,z);if(k>=0)occ[k]=1;}
    const key=Math.floor(cx/CH)+','+Math.floor(cz/CH);
    if(!groups.has(key))groups.set(key,{pos:[],col:[],uv:[],tri:[]});
    seed=bi*7919+ix*31;const col=new T.Color(pick(PAL[typ]));
    I.b.push({p,h:h2/2,typ,name,col});
    addBuilding(groups.get(key),p,h2/2,col,bi);
  });
  groups.forEach(a=>{const m=new T.Mesh(geoFrom(a),bMat);m.castShadow=m.receiveShadow=true;m.userData.tri=a.tri;m.userData.isl=I;g.add(m);chunks.push(m);});
  /* trees */
  seed=99+ix;const tp=[];
  for(let i=0;i<D.t.length;i+=2)tp.push([D.t[i]*q,D.t[i+1]*q]);
  roads.forEach(r=>{if(r.cls<2)return;for(let s=6;s<r.L;s+=R(11,19)){if(rnd()<.45)continue;const o=along(r.p,r.c,s,{}),sd=rnd()<.5?-1:1,off=r.w/2+R(2,3.5);tp.push([o.x-o.dz*off*sd,o.z+o.dx*off*sd]);}});
  D.g.forEach(a=>{const p=P(a);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const [x,z] of p){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}const n=Math.min(260,(x1-x0)*(z1-z0)/260);for(let i=0;i<n;i++){const x=R(x0,x1),z=R(z0,z1);if(inPoly(x,z,p))tp.push([x,z]);}});
  for(let i=0;i<220;i++){const a=R(0,PI*2),d=R(Rr+4,Rr+38);tp.push([Math.cos(a)*d,Math.sin(a)*d]);}
  const okT=tp.filter(([x,z])=>{const k=gi(x,z);return x*x+z*z<(Rr+40)**2&&(k<0||!occ[k]);}).slice(0,touch?2600:5200);
  const can=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),canopyMat,okT.length),tr=new T.InstancedMesh(new T.CylinderGeometry(.25,.38,1,5),trunkMat,okT.length);
  can.castShadow=tr.castShadow=true;can.receiveShadow=true;
  const M=new T.Matrix4(),Q=new T.Quaternion(),S=new V(),Pp=new V();
  okT.forEach(([x,z],i)=>{const s=R(3.2,6.2),th=R(2.6,4.4);
    Q.setFromEuler(new T.Euler(0,R(0,PI),0));
    M.compose(Pp.set(x,th+s*.55,z),Q,S.set(s,s*.82,s));can.setMatrixAt(i,M);can.setColorAt(i,tc.set(pick(BLOOMS)));
    M.compose(Pp.set(x,th/2,z),Q,S.set(1,th,1));tr.setMatrixAt(i,M);});
  can.userData.label='Rain tree';g.add(can,tr);picks.push(can);
  /* cafés + pubs as glowing lanterns */
  const PC=[new T.Color('#ff6f86'),new T.Color('#ffb35c'),new T.Color('#ffd7b0')];
  const poi=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),poiMat,D.poi.length);
  I.poi=D.poi.map(([k,x,z,n],i)=>{poi.setColorAt(i,PC[k]);return{k,x,z,n,y:R(14,22),ph:R(0,9)};});
  poi.userData.poi=I.poi;g.add(poi);picks.push(poi);I.poiMesh=poi;
  /* metro */
  if(D.m.length){
    const ml=D.m.map(P),va={pos:[],col:[]},pil=[];
    ml.forEach(p=>{const c=polyLen(p);for(let s=0;s<c[c.length-1];s+=1){}
      const vc=new T.Color(ix===0?'#ece6e4':'#e2dbd9');ribbon(va,p,10,13,vc);ribbon(va,p,10.2,11.6,vc);
      const L=c[c.length-1];for(let s=6;s<L;s+=34){const o=along(p,c,s,{});pil.push([o.x,o.z]);}
      const side=n=>{for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*5*n,nz=dx/l*5*n;
        for(const [x,y,z] of[[a[0]+nx,11.6,a[1]+nz],[b[0]+nx,13,b[1]+nz],[b[0]+nx,11.6,b[1]+nz],[a[0]+nx,11.6,a[1]+nz],[a[0]+nx,13,a[1]+nz],[b[0]+nx,13,b[1]+nz]]){va.pos.push(x,y,z);va.col.push(vc.r*.9,vc.g*.9,vc.b*.9);}}};side(1);side(-1);
    });
    const vm=new T.Mesh(geoFrom(va),new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide}));vm.castShadow=vm.receiveShadow=true;
    vm.userData.label=ix===0?'Namma Metro · Purple line':'Namma Metro · Blue line (coming soon)';g.add(vm);picks.push(vm);
    const pm=new T.InstancedMesh(new T.CylinderGeometry(1.4,1.8,1,8),new T.MeshStandardMaterial({color:'#d8cfcd',roughness:.9}),pil.length);
    pil.forEach(([x,z],i)=>{M.compose(Pp.set(x,5.8,z),Q.identity(),S.set(1,11.6,1));pm.setMatrixAt(i,M);});pm.castShadow=true;g.add(pm);
    const longest=ml.map(p=>({p,c:polyLen(p)})).sort((a,b)=>b.c[b.c.length-1]-a.c[a.c.length-1])[0];
    if(ix===0){
      const cars=[];for(let i=0;i<6;i++){const a={pos:[],col:[]};boxInto(a,3,3.4,20,0,0,0,'#eceaf0');boxInto(a,3.04,.5,20.02,0,-.6,0,'#9d86c9');boxInto(a,3.06,.9,17,0,.5,0,'#463c52');const m=new T.Mesh(geoFrom(a),vMat);m.castShadow=true;m.userData.label='Purple line. Doors close fast.';picks.push(m);g.add(m);cars.push(m);}
      I.train={cars,path:longest,s:0,dir:1};
      D.st.forEach(([n,x,z])=>{let best=null,bd=1e9;ml.forEach(p=>{const c=polyLen(p);for(let s=0;s<c[c.length-1];s+=5){const o=along(p,c,s,{}),d=Math.hypot(o.x-x,o.z-z);if(d<bd){bd=d;best={...o};}}});
        if(!best)return;const st=new T.Group();st.position.set(best.x,0,best.z);st.rotation.y=Math.atan2(best.dx,best.dz);g.add(st);
        const a={pos:[],col:[]};boxInto(a,26,1,130,0,11,0,'#f1ebe8');boxInto(a,28,.8,134,0,21,0,'#fbf6f3');boxInto(a,28.2,1.2,134.2,0,20,0,'#9d86c9');for(const sx of[-12,12])for(const sz of[-55,-18,18,55])boxInto(a,1.2,10,1.2,sx,16,sz,'#ddd4d1');
        const sm=new T.Mesh(geoFrom(a),vMat);sm.castShadow=true;sm.userData.label=n+' metro station';st.add(sm);picks.push(sm);});
    }else{
      const crane=new T.Group();const o=along(longest.p,longest.c,longest.c[longest.c.length-1]*.5,{});crane.position.set(o.x+o.dz*22,0,o.z-o.dx*22);
      const a={pos:[],col:[]};boxInto(a,2,46,2,0,23,0,'#f2cf5b');boxInto(a,34,1.6,1.6,8,46,0,'#f2cf5b');boxInto(a,4,3,3,-8,44,0,'#3a2f32');crane.add(new T.Mesh(geoFrom(a),vMat));
      crane.userData.spin=true;crane.traverse(m=>{if(m.isMesh){m.castShadow=true;m.userData.label='Metro crane. Blue line coming soon.';picks.push(m);}});g.add(crane);I.crane=crane;
    }
  }
  /* traffic */
  const drive=roads.filter(r=>r.cls<=3);const wsum=drive.reduce((s,r)=>s+r.L*(r.cls<2?3:1),0);
  const pickRoad=()=>{let t=rnd()*wsum;for(const r of drive){t-=r.L*(r.cls<2?3:1);if(t<=0)return r;}return drive[0];};
  const NA=touch?70:130,NC=touch?40:80;
  const am=new T.InstancedMesh(autoGeo,vMat,NA),cm=new T.InstancedMesh(carGeo,vMat,NC);am.castShadow=cm.castShadow=true;
  const CC=['#f7f3f2','#d9d4d6','#f2a99c','#c8c3c9','#9d86c9','#3a3236','#eab3a8'];
  for(let i=0;i<NA+NC;i++){const r=pickRoad(),car=i>=NA;const v={I,r,s:R(0,r.L),dir:rnd()<.5?1:-1,v:car?R(9,15):R(6,11),mesh:car?cm:am,id:car?i-NA:i,car,o:{}};if(car)cm.setColorAt(v.id,tc.set(pick(CC)));vehicles.push(v);I.veh.push(v);}
  am.userData.veh=I.veh.filter(v=>!v.car);cm.userData.veh=I.veh.filter(v=>v.car);g.add(am,cm);picks.push(am,cm);I.am=am;I.cm=cm;
  const hg=new T.BufferGeometry();hg.setAttribute('position',new T.BufferAttribute(new Float32Array(I.veh.length*3),3));I.heads=new T.Points(hg,headMat);I.heads.frustumCulled=false;g.add(I.heads);
  return I;
}

/* ---------------- atmosphere ---------------- */
const clouds=[],kites=[],winds=[];
function atmosphere(){
  const c=new V();ISL.forEach(I=>c.add(I.off));c.multiplyScalar(1/ISL.length);CENTER.copy(c);
  for(let i=0;i<30;i++){
    const g=new T.Group();g.position.set(c.x+R(-6500,6500),R(650,1150),c.z+R(-6000,6000));
    const m=new T.MeshStandardMaterial({color:'#fff8f5',flatShading:true,roughness:1,transparent:true,opacity:.97,emissive:'#fff1ea',emissiveIntensity:.12});
    for(let j=0;j<6;j++){const s=new T.Mesh(new T.IcosahedronGeometry(R(70,150),1),m);s.position.set(R(-170,170),R(-30,50),R(-90,90));s.scale.y=.75;s.castShadow=true;g.add(s);}
    g.userData={m,v:R(4,9),i};scene.add(g);clouds.push(g);
  }
  const km=new T.MeshStandardMaterial({color:'#433638',side:T.DoubleSide,flatShading:true});
  for(let i=0;i<9;i++){
    const g=new T.Group(),wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute([0,0,-.35,0,0,.35,1.5,.05,0],3));wg.computeVertexNormals();
    const l=new T.Mesh(wg,km),r=new T.Mesh(wg,km);r.rotation.y=PI;g.add(l,r);const b=new T.Mesh(new T.ConeGeometry(.17,1,4),km);b.rotation.x=PI/2;g.add(b);
    g.scale.setScalar(7);g.traverse(m=>{if(m.isMesh){m.userData.label='Black kite';picks.push(m);}});scene.add(g);
    kites.push({g,l,r,a:R(0,PI*2),rad:R(180,520),y:R(130,260),s:R(.08,.16)});
  }
  for(let i=0;i<34;i++){const n=26,geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));
    const mat=new T.LineBasicMaterial({color:new T.Color(1.4,1.4,1.4),transparent:true,opacity:0,toneMapped:false});const line=new T.Line(geo,mat);line.frustumCulled=false;scene.add(line);
    winds.push({line,mat,n,t:R(0,1),y:R(40,220),z:R(-900,900),L:R(160,300),v:R(.05,.09),ph:R(0,9)});}
}
const CENTER=new V();
/* rain */
const RN=touch?2500:5000,rainPos=new Float32Array(RN*6);
for(let i=0;i<RN;i++){const x=R(-700,700),y=R(0,700),z=R(-700,700);rainPos.set([x,y,z,x-.6,y-9,z],i*6);}
const rainG=new T.BufferGeometry();rainG.setAttribute('position',new T.BufferAttribute(rainPos,3));
const rainM=new T.LineBasicMaterial({color:new T.Color(1.1,1.15,1.25),transparent:true,opacity:0,depthWrite:false,toneMapped:false});
const rain=new T.LineSegments(rainG,rainM);rain.frustumCulled=false;scene.add(rain);
/* lightning bolt */
const boltG=new T.BufferGeometry();boltG.setAttribute('position',new T.BufferAttribute(new Float32Array(40*3),3));
const boltM=new T.LineBasicMaterial({color:new T.Color(4,4,5),transparent:true,opacity:0,toneMapped:false});
const bolt=new T.Line(boltG,boltM);bolt.frustumCulled=false;scene.add(bolt);

/* fireworks */
const fws=[];const FW=[['#ff7d8f','#ffd1d8'],['#ffc56b','#fff1c9'],['#f7a6c3','#ffffff'],['#ff9a6b','#ffe0c8'],['#c5a8ff','#fff']];
function firework(p){
  if(fws.length>9)return;emit('fw');
  const N=220,pos=new Float32Array(N*3),col=new Float32Array(N*3),vel=[];const [c1,c2]=pick(FW).map(c=>new T.Color(c).multiplyScalar(3.4));
  for(let i=0;i<N;i++){pos.set([p.x,p.y,p.z],i*3);const u=R(-1,1),a=R(0,PI*2),s=Math.sqrt(1-u*u),sp=R(28,50);vel.push(new V(s*Math.cos(a)*sp,u*sp,s*Math.sin(a)*sp));(rnd()<.5?c1:c2).toArray(col,i*3);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));
  const m=new T.PointsMaterial({size:9,map:DOT,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  const pts=new T.Points(g,m);pts.frustumCulled=false;scene.add(pts);
  fws.push({pts,g,m,vel,base:p.clone(),top:R(110,170),t:0,boom:false});
}

/* ---------------- vibes + time ---------------- */
const VIBES=[
  {n:'Clear',wet:0,mist:0,haze:.1,cover:.45,storm:0},
  {n:'Haze',wet:0,mist:.15,haze:1,cover:.3,storm:0},
  {n:'Drizzle',wet:.55,mist:.2,haze:0,cover:.85,storm:0},
  {n:'Monsoon',wet:1,mist:.35,haze:0,cover:1,storm:1},
  {n:'Mist',wet:0,mist:1,haze:.2,cover:.6,storm:0}
];
let vi=0,vAuto=true,vClock=0;const W={...VIBES[0]};
const timeIST=()=>{const s=new Date().toLocaleString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false}).split(':');return +s[0]+(+s[1])/60;};
let live=true,hour=timeIST();
function setVibe(i,auto){vi=(i+VIBES.length)%VIBES.length;$('vName').textContent=VIBES[vi].n;vAuto=auto;$('vAuto').classList.toggle('off',!auto);vClock=0;}
$('bVibe').addEventListener('click',()=>setVibe(vi+1,false));
$('bVibe').addEventListener('dblclick',()=>setVibe(vi,true));
const tIn=$('tIn');
tIn.addEventListener('input',()=>{live=false;hour=+tIn.value;$('live').setAttribute('aria-pressed','false');});
$('live').addEventListener('click',()=>{live=true;$('live').setAttribute('aria-pressed','true');setVibe(vi,true);});
const fmt=h=>{h=(h+24)%24;return String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor((h%1)*60)).padStart(2,'0');};

