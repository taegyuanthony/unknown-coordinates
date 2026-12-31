// 관절 인체: 15개 관절점을 계산하고 그 사이에 신체 부위를 그린다. 죽으면 같은 점들이 물리(래그돌)로 넘어간다.
const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,choose=a=>a[Math.random()*a.length|0];
const angDiff=(a,b)=>{let d=(a-b)%(Math.PI*2);return d>Math.PI?d-2*Math.PI:d<-Math.PI?d+2*Math.PI:d};
const PEL=0,NECK=1,HEAD=2,SL=3,EL=4,HL=5,SR=6,ER=7,HR=8,PL=9,KL=10,FL=11,PR=12,KR=13,FR=14;
function merge(list){ // [[geometry,color]]
  const p=[],n=[],c=[],col=new T.Color();
  for(const [g0,k] of list){const g=g0.index?g0.toNonIndexed():g0;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);col.set(k||'#fff');for(let i=0;i<g.attributes.position.count;i++)c.push(col.r,col.g,col.b)}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('color',new T.Float32BufferAttribute(c,3));return o}
const lathe=(pts,sx=1,sz=1)=>{const g=new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),14);g.scale(sx,1,sz);g.computeVertexNormals();return g};
const ball=(r,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>new T.SphereGeometry(r,14,10).scale(sx,sy,sz).translate(x,y,z);
const block=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
const tube=(r1,r2,h,x=0,y=0,z=0)=>new T.CylinderGeometry(r1,r2,h,12).translate(x,y,z);
const tubeZ=(r,h,x,y,z)=>new T.CylinderGeometry(r,r,h,10).rotateX(Math.PI/2).translate(x,y,z);
const PARTS={
cap:merge([[new T.CylinderGeometry(.125,.1,.045,20).scale(1,1,1.12).translate(0,.1,-.035),'#141d33'],[new T.CylinderGeometry(.1,.099,.04,20).scale(1,1,1.12).translate(0,.066,-.03),'#0b0d12'],[new T.CylinderGeometry(.092,.1,.008,20,1,false,-1.1,2.2).scale(1,1,1.3).translate(0,.052,.012),'#08090b'],[block(.026,.03,.008,0,.092,.09),'#d7b04a']]),
vest:merge([[block(.055,.075,.03,.09,-.27,.115),'#101216'],[block(.055,.075,.03,-.09,-.27,.115),'#101216'],[block(.045,.055,.012,.08,-.12,.105),'#d7b04a'],[block(.04,.09,.03,-.1,-.1,.095),'#0b0c0e']]),
bat:merge([[lathe([[0,-.12],[.016,-.12],[.013,-.05],[.014,.15],[.032,.5],[.034,.68],[0,.7]]).rotateX(Math.PI/2),'#a8743f']]),
pistol:merge([[block(.026,.034,.19,0,.045,.06),'#25272b'],[block(.026,.1,.04,0,-.01,-.005),'#17181a'],[block(.006,.012,.04,0,.012,.045),'#17181a'],[tubeZ(.008,.02,0,.045,.163),'#000']]),
smg:merge([[block(.04,.065,.3,0,.05,.06),'#25272b'],[block(.028,.1,.04,0,-.01,-.005),'#17181a'],[block(.026,.17,.034,0,-.05,.11),'#1b1c1f'],[tubeZ(.012,.12,0,.055,.26),'#111'],[block(.02,.03,.18,0,.06,-.16),'#17181a']]),
shotgun:merge([[block(.04,.06,.26,0,.03,.05),'#2b2d31'],[tubeZ(.014,.56,0,.05,.42),'#1d1e21'],[tubeZ(.014,.42,0,.022,.36),'#1d1e21'],[block(.044,.045,.17,0,.02,.36),'#70462a'],[block(.036,.085,.28,0,-.01,-.19),'#70462a']]),
rifle:merge([[block(.042,.075,.36,0,.04,.08),'#2a2c2c'],[tubeZ(.011,.34,0,.05,.5),'#111'],[block(.046,.05,.22,0,.045,.33),'#3a3d34'],[block(.028,.17,.05,0,-.07,.13),'#1a1b1c'],[block(.028,.09,.04,0,-.02,-.02),'#1a1b1c'],[block(.036,.08,.22,0,.015,-.2),'#3a3d34'],[tubeZ(.016,.13,0,.105,.1),'#0c0c0d']])};
class Crowd{ // 무기·모자 같은 소품은 인스턴싱으로 그린다
  constructor(scene,cap=80){this.m={};for(const k in PARTS){const metal=!['bat','cap','vest'].includes(k),im=new T.InstancedMesh(PARTS[k],new T.MeshStandardMaterial({vertexColors:true,roughness:metal?.38:.8,metalness:metal?.65:0}),cap);im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;im.count=0;scene.add(im);this.m[k]=im}}
  begin(){for(const k in this.m)this.m[k].count=0}
  put(k,mat){const m=this.m[k];if(m.count<m.instanceMatrix.count)m.setMatrixAt(m.count++,mat)}
  end(){for(const k in this.m)this.m[k].instanceMatrix.needsUpdate=true}
}
const WHITE=new T.Color('#fff'),M=new T.Matrix4(),X=V(),Y=V(),Z=V(),H=V(),A=V(),B=V(),Q=V();
/* 사람 모델: 피부가 뼈를 따라 휘는 스킨드 메시 */
const RIG={},ANIM={},pool={};let peopleScene=null;
const PEDS=['m1','m2','m3','m4','f1','f2','f3'];
const basis=(l,u)=>{const y=u.clone().normalize(),x=l.clone().addScaledVector(y,-l.dot(y)).normalize(),z=V().crossVectors(x,y);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))};
function buildRig(name,meta,buf,map,nmap){
  const n=meta.v,ni=meta.i,g=new T.BufferGeometry();let o=0;const take=(C,k)=>{const a=new C(buf,o,k);o+=a.byteLength;return a};
  g.setAttribute('position',new T.BufferAttribute(take(Float32Array,n*3),3));g.setAttribute('normal',new T.BufferAttribute(take(Int8Array,n*4),4,true));g.setAttribute('uv',new T.BufferAttribute(take(Uint16Array,n*2),2,true));g.setAttribute('skinIndex',new T.BufferAttribute(take(Uint8Array,n*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(take(Uint8Array,n*4),4,true));g.setIndex(new T.BufferAttribute(take(Uint32Array,ni),1));g.setAttribute('cloth',new T.BufferAttribute(take(Uint8Array,n),1));
  const J=meta.joints.map(a=>V(...a)),F=meta.fingers.map(a=>V(...a)),len=(a,b)=>J[a].distanceTo(J[b]),d=(a,b)=>J[b].clone().sub(J[a]).normalize();
  const up=d(PEL,NECK),qp=basis(J[PL].clone().sub(J[PR]),up),qc=basis(J[SL].clone().sub(J[SR]),up),ip=qp.clone().invert(),ic=qc.clone().invert();
  const hand=i=>{const f=F[i].clone().sub(J[i?HR:HL]).normalize(),inw=V(i?.6:-.6,-.8,0);return basis(inw,f).invert()};
  RIG[name]={g,map,nmap,J,ip,ic,hipL:J[PL].clone().sub(J[PEL]).applyQuaternion(ip),hipR:J[PR].clone().sub(J[PEL]).applyQuaternion(ip),shL:J[SL].clone().sub(J[NECK]).applyQuaternion(ic),shR:J[SR].clone().sub(J[NECK]).applyQuaternion(ic),
    torso:len(PEL,NECK),head:len(NECK,HEAD),ua:len(SL,EL),fa:len(EL,HL),th:len(PL,KL),sh:len(KL,FL),ank:(J[FL].y+J[FR].y)/2,pelUp:J[PEL].y-(J[PL].y+J[PR].y)/2,hand:[hand(0),hand(1)],
    dirs:{head:d(NECK,HEAD),5:d(SL,EL),6:d(EL,HL),8:d(SR,ER),9:d(ER,HR),11:d(PL,KL),12:d(KL,FL),14:d(PR,KR),15:d(KR,FR)}}}
function getMesh(c){
  const free=(pool[c.type]||(pool[c.type]=[])).pop();let m=free;
  if(!m){const r=RIG[c.type],tint={value:new T.Color('#fff')},mat=new T.MeshStandardMaterial({map:r.map,normalMap:r.nmap,normalScale:new T.Vector2(.9,.9),roughness:.78,alphaTest:.42,side:T.DoubleSide,envMapIntensity:.7});
    mat.onBeforeCompile=s=>{s.uniforms.tint=tint;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float cloth;varying float vCloth;').replace('#include <uv_vertex>','#include <uv_vertex>\nvCloth=cloth;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 tint;varying float vCloth;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),tint,clamp(vCloth,0.,1.));')};mat.customProgramCacheKey=()=>'person';
    const bones=[...Array(17)].map(()=>{const b=new T.Bone();b.matrixAutoUpdate=false;return b});m=new T.SkinnedMesh(r.g,mat);m.bindMode='detached';m.bind(new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),new T.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;m.tint=tint;peopleScene.add(m)}
  m.visible=true;m.tint.value.copy(c.tint);return m}
function releaseMesh(c){if(c.mesh){c.mesh.visible=false;pool[c.type].push(c.mesh);c.mesh=null}}
const TINTS=['#ffffff','#ffffff','#e8c9b8','#b9c6dc','#c9d6bd','#8f8f98','#e6d6a8','#c9a0a0'];
function makePerson(kind,x,z){
  const c={kind,type:kind=='player'?'hero':kind=='cop'?'cop':choose(PEDS),pos:V(x,0,z),vy:0,yaw:rand(6.28),spd:0,mx:0,mz:1,ph:rand(1),idle:rand(1),hp:100,aim:0,pitch:0,act:0,side:0,recoil:0,weapon:0,air:false,dead:false,pts:Array.from({length:15},()=>V()),toe:[V(0,0,1),V(0,0,1)],tall:kind=='player'?1:rand(.95,1.05),tint:new T.Color(kind=='ped'?choose(TINTS):'#fff'),legYaw:0,lean:0,py:0,dip:0};
  c.clip=Math.random()<.5?'idle':'idle2';c.wclip=Math.random()<.5?'walk':'walk2';
  if(kind=='cop'){c.hp=110;c.weapon=2}pose(c,0);return c}
function limb(a,mid,end,target,l1,l2,pole){ // 두 마디 관절 역운동학
  A.subVectors(target,a);let d=clamp(A.length(),.08,l1+l2-.004);A.normalize();const k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k));
  B.copy(pole).addScaledVector(A,-pole.dot(A)).normalize();mid.copy(a).addScaledVector(A,k).addScaledVector(B,h);end.copy(a).addScaledVector(A,d)}
const L1=V(),POLE=V(),gunDir=V(),UPV=V(0,1,0),F0=new Float32Array(55);
function addClip(name,t,w){if(w<.002)return;const f=ANIM[name].f,n=f.length;t=((t%1)+1)%1*n;const i=t|0,k=t-i,a=f[i%n],b=f[(i+1)%n];for(let j=0;j<55;j++)F0[j]+=(a[j]+(b[j]-a[j])*k)*w}
const qA=new T.Quaternion(),qB=new T.Quaternion();
/* 실제 사람의 녹화 동작을 속도에 맞춰 섞는다 */
function pose(c,dt){
  const P=c.pts,s=c.tall,r=RIG[c.type],w=WEAPONS[c.weapon],leg=r.th+r.sh,v=c.spd;
  const wk=clamp(v/1.1,0,1)*(1-clamp((v-1.7)/1.1,0,1)),jg=clamp((v-1.7)/1.1,0,1)*(1-clamp((v-3.1)/1.4,0,1)),rn=clamp((v-3.1)/1.4,0,1),id=Math.max(0,1-wk-jg-rn);
  const back=c.mz<-.35,stride=((wk*ANIM[c.wclip].stride+jg*ANIM.jog.stride+rn*ANIM.run.stride*(1+clamp((v-4)*.13,0,.3)))/Math.max(.001,wk+jg+rn)||1.8)*leg*s;
  if(!c.air)c.ph+=dt*Math.min(2,v/stride)*(back?-1:1);c.idle+=dt/ANIM[c.clip].t;
  F0.fill(0);addClip(c.clip,c.idle,id);if(c.air)addClip('run',.2,1-id);else{addClip(c.wclip,c.ph,wk);addClip('jog',c.ph,jg);addClip('run',c.ph,rn)}
  const fists=w.kind=='fist'&&(c.act>0||c.aim>.05);
  if(fists){const nm=c.side?'punchR':'punchL',t=1-c.act,e=c.act>0?clamp(Math.min(t*7,c.act*5),0,1):0,g=(1-e)*Math.max(c.aim,.0);for(let j=0;j<24;j++)F0[j]*=1-Math.max(e,g*.9);for(let j=51;j<54;j++)F0[j]*=1-Math.max(e,g*.9);
    const add=(q,tt,k)=>{const f=ANIM[q].f,i=clamp(tt*(f.length-1),0,f.length-1.001),a=f[i|0],b=f[(i|0)+1],m=i%1;for(let j=0;j<55;j++)if(j<24||(j>50&&j<54))F0[j]+=(a[j]+(b[j]-a[j])*m)*k};if(e>0)add(nm,t,e);if(g>0)add('guard',(c.idle*2)%1,Math.max(0,Math.max(e,g*.9)-e))}
  // 몸 방향, 다리 방향(옆걸음), 회전할 때 기울기
  let ly=v>.3?Math.atan2(c.mx,c.mz):0;if(back)ly=angDiff(ly+Math.PI,0);c.legYaw+=angDiff(ly,c.legYaw)*Math.min(1,dt*10);
  if(dt>0){const yr=angDiff(c.yaw,c.py)/dt;c.lean=lerp(c.lean,clamp(-yr*v*.012,-.22,.22),Math.min(1,dt*6))}c.py=c.yaw;c.dip=Math.max(0,c.dip-dt*3.2);
  const cy=Math.cos(c.yaw),sy0=Math.sin(c.yaw),cl=Math.cos(c.yaw+c.legYaw),sl=Math.sin(c.yaw+c.legYaw),fwdLean=rn*.05;
  const DU=(o,i)=>{const x=F0[i],y=F0[i+1],z=F0[i+2]+fwdLean*y;return o.set(cy*x+sy0*z+cy*c.lean*y,y,-sy0*x+cy*z-sy0*c.lean*y).normalize()},DL=(o,i)=>{const x=F0[i],y=F0[i+1],z=F0[i+2];return o.set(cl*x+sl*z-cy*c.lean*y*-1,y,-sl*x+cl*z-sy0*c.lean*y).normalize()};
  const up=DU(V(),0),hl=DL(V(),48),sl0=DU(V(),51),aimT=w.kind=='long'?c.aim*.45:w.kind=='bat'&&c.act>0?Math.sin((1-c.act)*Math.PI*2-1)*-.7:0;
  if(aimT){sl0.lerp(H.set(cy,0,-sy0),c.aim).normalize();sl0.applyAxisAngle(UPV,-aimT)}else if(w.kind=='short'&&c.aim>0)sl0.lerp(H.set(cy,0,-sy0),c.aim).normalize();
  if(c.aim>0&&w.mag){up.lerp(H.set(sy0*.06,1,cy*.06).normalize(),c.aim*.7).normalize()}
  let hy=(F0[54]*leg+r.ank)*s;if(c.air)hy=(leg*.96+r.ank)*s;
  P[PEL].set(c.pos.x,c.pos.y+hy+r.pelUp*s-c.dip*.16,c.pos.z);
  qA.copy(basis(hl,up));P[PL].copy(r.hipL).applyQuaternion(qA).multiplyScalar(s).add(P[PEL]);P[PR].copy(r.hipR).applyQuaternion(qA).multiplyScalar(s).add(P[PEL]);
  P[NECK].copy(P[PEL]).addScaledVector(up,r.torso*s);qB.copy(basis(sl0,up));P[SL].copy(r.shL).applyQuaternion(qB).multiplyScalar(s).add(P[NECK]);P[SR].copy(r.shR).applyQuaternion(qB).multiplyScalar(s).add(P[NECK]);
  DU(H,3);if(c.aim>0&&w.mag)H.lerp(Q.set(sy0*.12,1,cy*.12),c.aim*.8).normalize();P[HEAD].copy(P[NECK]).addScaledVector(H,r.head*s);
  const seg=(a,b,i,l,f)=>P[b].copy(P[a]).addScaledVector(f(H,i),l*s);
  seg(SL,EL,12,r.ua,DU);seg(EL,HL,15,r.fa,DU);seg(SR,ER,18,r.ua,DU);seg(ER,HR,21,r.fa,DU);seg(PL,KL,30,r.th,DL);seg(KL,FL,33,r.sh,DL);seg(PR,KR,36,r.th,DL);seg(KR,FR,39,r.sh,DL);DL(c.toe[0],42);DL(c.toe[1],45);
  if(c.dip>0)for(const [a,b,e] of [[PL,KL,FL],[PR,KR,FR]]){L1.copy(P[e]);L1.y=Math.max(L1.y+c.dip*.16,c.pos.y+r.ank*s);POLE.set(sy0,.1,cy);limb(P[a],P[b],P[e],L1,r.th*s,r.sh*s,POLE)}
  // 무기 자세
  const cp=Math.cos(c.pitch),sp=Math.sin(c.pitch),rec=c.recoil*.07,D=(o,x,y,z)=>o.set(cy*x+sy0*z,y,-sy0*x+cy*z),mx=(P[SL].x+P[SR].x)/2,my=(P[SL].y+P[SR].y)/2,mz=(P[SL].z+P[SR].z)/2;c.grip=0;
  const reach=(sh,x,y,z,px)=>{D(L1,x,y,z).multiplyScalar(s);L1.x+=mx;L1.y+=my;L1.z+=mz;D(POLE,px,-1,-.15);limb(P[sh],P[sh+1],P[sh+2],L1,r.ua*s,r.fa*s,POLE)};
  if(w.kind=='short'&&c.aim>.02){const a=c.aim,f=.44-rec;c.grip=2;reach(SR,lerp(-.24,-.03,a),lerp(-.5,-.04+sp*f,a),lerp(.12,cp*f,a),-.5);reach(SL,lerp(.24,.035,a),lerp(-.5,-.075+sp*f,a),lerp(.1,cp*(f-.03),a),.6);D(gunDir,0,lerp(-1,sp+rec*2,a),lerp(.3,cp,a))}
  else if(w.kind=='long'){const a=c.aim,f=.2-rec,g=.47-rec;c.grip=3;reach(SR,lerp(-.16,-.12,a),lerp(-.4,-.13+sp*f,a),lerp(.17,cp*f,a),-.6);reach(SL,lerp(.12,-.05,a),lerp(-.26,-.1+sp*g,a),lerp(.33,cp*g,a),.4);D(gunDir,lerp(.75,0,a),lerp(.32,sp+rec,a),lerp(.55,cp,a))}
  else if(w.kind=='bat'){c.grip=1;if(c.act>0){const t=1-c.act,an=lerp(-2,1.3,t*t*(3-2*t));reach(SR,Math.sin(an)*.38-.04,-.1,Math.cos(an)*.36+.06,-.5);reach(SL,Math.sin(an)*.34+.03,-.16,Math.cos(an)*.32+.06,.5);D(gunDir,Math.sin(an+.35),.12,Math.cos(an+.35))}else D(gunDir,-.05,.75,.5)}
  else if(w.kind=='short'){c.grip=1;gunDir.subVectors(P[HR],P[ER])}
  c.recoil=Math.max(0,c.recoil-dt*8);(c.gun||(c.gun=V())).copy(gunDir).normalize();
}
const BQ=[...Array(17)].map(()=>new T.Quaternion()),ARC=new T.Quaternion(),FRU=new T.Frustum(),SPH=new T.Sphere(V(),1.3),TOE=V(0,-.42,.9).normalize(),PV=V(),ONE=V(1,1,1);
function drawPerson(c,crowd,cam){
  const P=c.pts,r=RIG[c.type],s=c.tall,dist=c.pos.distanceTo(cam.position);SPH.center.copy(P[PEL]);const vis=dist<150&&(dist<9||FRU.intersectsSphere(SPH));
  if(!vis&&c.kind!='player'){if(c.mesh)releaseMesh(c);return}
  if(!c.mesh)c.mesh=getMesh(c);c.mesh.castShadow=dist<48;const b=c.mesh.skeleton.bones;
  const up=V().subVectors(P[NECK],P[PEL]);BQ[0].copy(basis(V().subVectors(P[PL],P[PR]),up)).multiply(r.ip);BQ[2].copy(basis(V().subVectors(P[SL],P[SR]),up)).multiply(r.ic);BQ[1].copy(BQ[0]).slerp(BQ[2],.5);
  const arc=(i,par,dir,a,z)=>{A.copy(dir).applyQuaternion(BQ[par]);B.subVectors(P[z],P[a]).normalize();BQ[i].copy(ARC.setFromUnitVectors(A,B)).multiply(BQ[par])};
  arc(4,2,r.dirs.head,NECK,HEAD);BQ[3].copy(BQ[2]).slerp(BQ[4],.5);arc(5,2,r.dirs[5],SL,EL);arc(6,5,r.dirs[6],EL,HL);arc(8,2,r.dirs[8],SR,ER);arc(9,8,r.dirs[9],ER,HR);arc(11,0,r.dirs[11],PL,KL);arc(12,11,r.dirs[12],KL,FL);arc(14,0,r.dirs[14],PR,KR);arc(15,14,r.dirs[15],KR,FR);BQ[7].copy(BQ[6]);BQ[10].copy(BQ[9]);
  for(const [i,p,k] of [[13,12,0],[16,15,1]]){if(c.dead)BQ[i].copy(BQ[p]);else{A.copy(TOE).applyQuaternion(BQ[p]);BQ[i].copy(ARC.setFromUnitVectors(A,c.toe[k])).multiply(BQ[p])}}
  if(!c.dead&&c.grip>1){const g=c.gun,lf=V().crossVectors(UPV,g).normalize(),f=g.clone().multiplyScalar(.9).add(V(0,-.35,0));BQ[10].copy(basis(lf,f)).multiply(r.hand[1]);if(c.grip==2)BQ[7].copy(basis(lf.clone().negate(),f)).multiply(r.hand[0]);else BQ[7].copy(basis(V(0,1,0).addScaledVector(lf,-.3),g.clone().multiplyScalar(.75).addScaledVector(lf,-.6))).multiply(r.hand[0])}
  const set=(i,cur,bind)=>{PV.copy(bind).applyQuaternion(BQ[i]).multiplyScalar(-s).add(cur);b[i].matrixWorld.compose(PV,BQ[i],ONE);if(s!=1)b[i].matrixWorld.scale(H.set(s,s,s))};
  const J=r.J,mid=(k)=>[P[PEL].clone().lerp(P[NECK],k),J[PEL].clone().lerp(J[NECK],k)];
  set(0,P[PEL],J[PEL]);set(1,...mid(.3));set(2,P[NECK],J[NECK]);set(3,P[NECK],J[NECK]);set(4,P[NECK].clone().lerp(P[HEAD],.4),J[NECK].clone().lerp(J[HEAD],.4));set(5,P[SL],J[SL]);set(6,P[EL],J[EL]);set(7,P[HL],J[HL]);set(8,P[SR],J[SR]);set(9,P[ER],J[ER]);set(10,P[HR],J[HR]);set(11,P[PL],J[PL]);set(12,P[KL],J[KL]);set(13,P[FL],J[FL]);set(14,P[PR],J[PR]);set(15,P[KR],J[KR]);set(16,P[FR],J[FR]);
  c.mesh.skeleton.update();
  if(c.kind=='cop'){M.copy(b[4].matrixWorld).multiply(new T.Matrix4().makeTranslation(J[HEAD].x,J[HEAD].y,J[HEAD].z));crowd.put('cap',M);M.copy(b[2].matrixWorld).multiply(new T.Matrix4().makeTranslation(0,J[NECK].y,J[NECK].z));crowd.put('vest',M)}
  const w=WEAPONS[c.weapon];
  if(!c.dead&&w.kind!='fist'&&(c.kind!='cop'||c.aim>.05)){const z=c.gun;if(c.grip>1)Q.copy(P[HR]).addScaledVector(z,.085*s).add(H.set(0,-.035,0));else{A.subVectors(P[HR],P[ER]).normalize();Q.copy(P[HR]).addScaledVector(A,.08)}
    X.crossVectors(UPV,z);if(X.lengthSq()<1e-4)X.set(1,0,0);X.normalize();Y.crossVectors(z,X);M.makeBasis(X,Y,z);M.setPosition(Q);crowd.put(w.id,M);c.muzzle=(c.muzzle||V()).copy(Q).addScaledVector(z,w.kind=='long'?.6:.2).addScaledVector(Y,.05)}
}
async function loadPeople(scene,step){peopleScene=scene;const [meta,anim]=await Promise.all(['people','anim'].map(n=>fetch(`assets/${n}.json`).then(r=>r.json())));Object.assign(ANIM,anim);const tl=new T.TextureLoader();
  await Promise.all(Object.keys(meta).map(async n=>{const [b,m,nm]=await Promise.all([fetch(`assets/${n}.bin`).then(r=>r.arrayBuffer()),tl.loadAsync(`assets/${n}.webp`),tl.loadAsync(`assets/${n}_n.webp`)]);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;buildRig(n,meta[n],b,m,nm);step()}))}
// 래그돌: 관절 사이 거리를 지키는 베를레 물리
const BONES=[[PEL,NECK],[NECK,HEAD],[SL,EL],[EL,HL],[SR,ER],[ER,HR],[PL,KL],[KL,FL],[PR,KR],[KR,FR],[SL,SR],[NECK,SL],[NECK,SR],[PEL,SL],[PEL,SR],[PEL,PL],[PEL,PR],[PL,PR],[SL,PL],[SR,PR],[SL,PR],[SR,PL],[NECK,PL],[NECK,PR]];
const LIMITS=[[HEAD,SL,.2],[HEAD,SR,.2],[HEAD,PEL,.6],[SL,HL,.24],[SR,HR,.24],[PL,FL,.42],[PR,FR,.42],[KL,KR,.15],[FL,FR,.13],[KL,NECK,.42],[KR,NECK,.42],[HL,PEL,.2],[HR,PEL,.2]];
const RAD=[.12,.08,.1,.07,.05,.04,.07,.05,.04,.1,.07,.07,.1,.07,.07];
function startRagdoll(c,vel,hit){
  c.dead=true;c.rag={t:0,len:BONES.map(([a,b])=>c.pts[a].distanceTo(c.pts[b])),old:c.pts.map((p,i)=>{const k=i==hit?1.7:(p.y-c.pos.y)*.6+.3;return p.clone().sub(V(vel.x*k+rand(-.3,.3),vel.y*k,vel.z*k+rand(-.3,.3)).multiplyScalar(1/60))})}}
const CHAIN=[[SL,EL],[EL,HL],[SR,ER],[ER,HR],[PL,KL],[KL,FL],[PR,KR],[KR,FR]];const d3=V();
function stepRagdoll(c,dt){
  const r=c.rag,P=c.pts;r.t+=dt;if(r.t>6)return;
  let n=Math.min(3,Math.max(1,Math.round(dt*60)));
  while(n--){
    for(let i=0;i<15;i++){const p=P[i],o=r.old[i];d3.subVectors(p,o).multiplyScalar(.988);if(d3.length()>.5)d3.setLength(.5);o.copy(p);p.add(d3);p.y-=9.8/3600}
    for(let i=0;i<15;i++)pushOut(P[i],RAD[i]);
    for(let k=0;k<12;k++){
      BONES.forEach(([a,b],i)=>{d3.subVectors(P[b],P[a]);const l=d3.length()||.001;d3.multiplyScalar((l-r.len[i])/l*.5);P[a].add(d3);P[b].sub(d3)});
      for(const [a,b,m] of LIMITS){d3.subVectors(P[b],P[a]);const l=d3.length()||.001;if(l<m){d3.multiplyScalar((l-m)/l*.5);P[a].add(d3);P[b].sub(d3)}}
      for(let i=0;i<15;i++){const p=P[i],g=groundH(p.x,p.z)+RAD[i];if(p.y<g){p.y=g;const o=r.old[i];o.x=lerp(o.x,p.x,.16);o.z=lerp(o.z,p.z,.16)}}
    }
  }
  for(const [a,b] of CHAIN){const l=r.len[BONES.findIndex(q=>q[0]==a&&q[1]==b)];d3.subVectors(P[b],P[a]).setLength(l);P[b].copy(P[a]).add(d3)}
  c.pos.set(P[PEL].x,groundH(P[PEL].x,P[PEL].z),P[PEL].z);
}
