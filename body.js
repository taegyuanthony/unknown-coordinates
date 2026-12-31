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
torso:merge([[lathe([[0,-.015],[.108,-.01],[.118,.03],[.131,.09],[.142,.2],[.158,.32],[.163,.4],[.142,.455],[.09,.495],[.056,.54],[0,.54]],1.18,.8)]]),
pelvis:merge([[lathe([[0,-.13],[.09,-.12],[.142,-.05],[.138,.03],[.12,.05],[0,.05]],1.16,.88)],[lathe([[.136,.0],[.141,.012],[.136,.035]],1.16,.88),'#3a2a20']]),
head:merge([[ball(.1,0,.19,.0,.8,1.12,.95)],[ball(.07,0,.115,.026,.82,.75,.95)],[tube(.05,.056,.13,0,.03,-.005)],[ball(.02,0,.172,.096,.72,1.35,1)],[ball(.022,.08,.175,-.005,.4,1.2,.8)],[ball(.022,-.08,.175,-.005,.4,1.2,.8)]]),
face:merge([[ball(.0145,.031,.2,.082,1.15,.75,.6),'#f2eee8'],[ball(.0145,-.031,.2,.082,1.15,.75,.6),'#f2eee8'],[ball(.0072,.031,.2,.0895,1,1,.5),'#20130c'],[ball(.0072,-.031,.2,.0895,1,1,.5),'#20130c'],[block(.034,.006,.008,.031,.222,.087),'#2a1b12'],[block(.034,.006,.008,-.031,.222,.087),'#2a1b12'],[ball(.02,0,.121,.0845,1.1,.24,.45),'#8d4a41']]),
hair:merge([[new T.SphereGeometry(.105,16,10,0,Math.PI*2,0,1.45).scale(.84,1.12,.98).rotateX(-.35).translate(0,.2,-.008)],[ball(.085,0,.175,-.04,.88,1,.72)]]),
long:merge([[new T.SphereGeometry(.107,16,10,0,Math.PI*2,0,1.45).scale(.86,1.12,1).rotateX(-.35).translate(0,.2,-.008)],[ball(.09,0,.12,-.052,.95,1.55,.6)]]),
arm:merge([[ball(.057,0,.004,0,1,1.05,1.05)],[lathe([[.056,-.01],[.056,.06],[.053,.14],[.044,.25],[.042,.29]])],[ball(.043,0,.29,0)]]),
fore:merge([[ball(.0425)],[lathe([[.042,0],[.044,.05],[.039,.14],[.029,.24],[.028,.26]])]]),
hand:merge([[ball(.03,0,.045,0,.6,1.55,1.15)],[ball(.026,0,.085,.004,.55,1.45,1.1)],[ball(.0135,0,.052,.034,.9,2.1,.9)]]),
thigh:merge([[ball(.084)],[lathe([[.084,0],[.086,.08],[.078,.2],[.062,.38],[.057,.44]])],[ball(.058,0,.44,0)]]),
shin:merge([[ball(.057)],[lathe([[.057,0],[.06,.08],[.061,.15],[.048,.3],[.045,.42]])]]),
shoe:merge([[ball(.05,0,-.025,-.015,.92,1,1.1)],[ball(.052,0,-.045,.075,.9,.68,1.75)],[block(.088,.022,.25,0,-.073,.05),'#d9d4cc']]),
vest:merge([[lathe([[.15,.1],[.163,.2],[.176,.32],[.176,.4],[.14,.45]],1.16,.86)],[block(.2,.055,.01,0,.35,-.152),'#eef2f5'],[block(.06,.05,.03,.08,.24,.137),'#111'],[block(.06,.05,.03,-.08,.24,.137),'#111'],[block(.045,.05,.01,.075,.36,.15),'#d7b04a']]),
cap:merge([[tube(.108,.09,.055,0,.29,-.005)],[tube(.086,.086,.03,0,.262,0),'#0a0b0e'],[block(.13,.008,.07,0,.255,.1),'#0a0b0e'],[block(.024,.026,.01,0,.284,.099),'#d7b04a']]),
bat:merge([[lathe([[0,-.12],[.016,-.12],[.013,-.05],[.014,.15],[.032,.5],[.034,.68],[0,.7]]).rotateX(Math.PI/2),'#a8743f']]),
pistol:merge([[block(.026,.034,.19,0,.045,.06),'#25272b'],[block(.026,.1,.04,0,-.01,-.005),'#17181a'],[block(.006,.012,.04,0,.012,.045),'#17181a'],[tubeZ(.008,.02,0,.045,.163),'#000']]),
smg:merge([[block(.04,.065,.3,0,.05,.06),'#25272b'],[block(.028,.1,.04,0,-.01,-.005),'#17181a'],[block(.026,.17,.034,0,-.05,.11),'#1b1c1f'],[tubeZ(.012,.12,0,.055,.26),'#111'],[block(.02,.03,.18,0,.06,-.16),'#17181a']]),
shotgun:merge([[block(.04,.06,.26,0,.03,.05),'#2b2d31'],[tubeZ(.014,.56,0,.05,.42),'#1d1e21'],[tubeZ(.014,.42,0,.022,.36),'#1d1e21'],[block(.044,.045,.17,0,.02,.36),'#70462a'],[block(.036,.085,.28,0,-.01,-.19),'#70462a']]),
rifle:merge([[block(.042,.075,.36,0,.04,.08),'#2a2c2c'],[tubeZ(.011,.34,0,.05,.5),'#111'],[block(.046,.05,.22,0,.045,.33),'#3a3d34'],[block(.028,.17,.05,0,-.07,.13),'#1a1b1c'],[block(.028,.09,.04,0,-.02,-.02),'#1a1b1c'],[block(.036,.08,.22,0,.015,-.2),'#3a3d34'],[tubeZ(.016,.13,0,.105,.1),'#0c0c0d']])};
class Crowd{
  constructor(scene,cap=110){this.m={};for(const k in PARTS){const metal=['pistol','smg','shotgun','rifle'].includes(k),n=/arm$|fore|hand|thigh|shin|shoe/.test(k)?cap*2:cap,im=new T.InstancedMesh(PARTS[k],new T.MeshStandardMaterial({vertexColors:true,roughness:metal?.35:k=='head'||k=='hand'?.62:.85,metalness:metal?.7:0}),n);im.setColorAt(0,new T.Color('#fff'));im.castShadow=true;im.frustumCulled=false;im.count=0;scene.add(im);this.m[k]=im}}
  begin(){for(const k in this.m)this.m[k].count=0}
  put(k,mat,col){const m=this.m[k];if(m.count>=m.instanceMatrix.count)return;m.setMatrixAt(m.count,mat);m.setColorAt(m.count,col||WHITE);m.count++}
  end(){for(const k in this.m){const m=this.m[k];m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
}
const WHITE=new T.Color('#fff'),M=new T.Matrix4(),X=V(),Y=V(),Z=V(),H=V(),A=V(),B=V(),SKINS=['#f0c8a8','#e0ac86','#c68d62','#9c6844','#6f452c','#4c2f20'],HAIR=['#17110e','#2b1b12','#4c2f1c','#8a5f34','#8d8a86','#6e2f1b'],TOPS=['#7d2f2a','#2f4a63','#e2ddd2','#3c4a38','#23252a','#b88a3b','#5e3a55','#8ea3ad'],LEGS=['#26303f','#1c1d20','#4d463b','#6b6a66','#35424f'];
function frame(o,y,z){Y.copy(y).normalize();X.crossVectors(Y,z);if(X.lengthSq()<1e-6)X.crossVectors(Y,H.set(.3,.1,1));X.normalize();Z.crossVectors(X,Y);M.makeBasis(X,Y,Z);M.setPosition(o);return M}
function makePerson(kind,x,z){
  const c={kind,pos:V(x,0,z),vy:0,yaw:rand(6.28),spd:0,mx:0,mz:1,ph:rand(6),hp:100,aim:0,pitch:0,act:0,side:0,recoil:0,weapon:0,air:false,dead:false,pts:Array.from({length:15},()=>V()),tall:rand(.94,1.06)};
  const C=a=>new T.Color(choose(a));c.skin=C(SKINS);c.hair=C(HAIR);c.top=C(TOPS);c.leg=C(LEGS);c.shoe=C(['#1b1918','#e6e2da','#5a3a26']);c.long=Math.random()<.45;c.sleeve=Math.random()<.5;
  if(kind=='cop'){c.top=new T.Color('#1d2c4a');c.leg=new T.Color('#141a28');c.shoe=new T.Color('#0c0c0d');c.hp=110;c.weapon=2;c.sleeve=true}
  if(kind=='player'){c.skin=new T.Color('#d9a67e');c.hair=new T.Color('#17110e');c.top=new T.Color('#c23a22');c.leg=new T.Color('#23262d');c.shoe=new T.Color('#e6e2da');c.sleeve=true;c.long=false;c.tall=1.03}
  pose(c,0);return c}
function limb(a,mid,end,target,l1,l2,pole){ // 두 마디 관절 역운동학
  A.subVectors(target,a);let d=clamp(A.length(),.08,l1+l2-.004);A.normalize();const k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k));
  B.copy(pole).addScaledVector(A,-pole.dot(A)).normalize();mid.copy(a).addScaledVector(A,k).addScaledVector(B,h);end.copy(a).addScaledVector(A,d)}
const L1=V(),L2=V(),POLE=V(),gunDir=V();
function pose(c,dt){
  const P=c.pts,s=c.tall,mv=clamp(c.spd/1.2,0,1);c.ph+=dt*(3.2+1.2*c.spd)*(c.spd>.1?1:0);
  const w=WEAPONS[c.weapon],amp=clamp(.18+c.spd*.15,0,.95)*mv,run=clamp((c.spd-2)/3,0,1),kn=(.35+run*.95)*mv,lean=run*.2,q=[[],[]];
  let low=0;
  for(let i=0;i<2;i++){const ph=c.ph+i*Math.PI;let a=Math.sin(ph)*amp+(run*.12),k=.06+Math.max(0,Math.cos(ph))*kn;if(c.air){a=i?-.15:.65;k=i?.7:.95}
    const tx=c.mx*Math.sin(a),tz=c.mz*Math.sin(a),ty=-Math.cos(a);let sx=tx,sz=tz-Math.sin(k),sy=ty*Math.cos(k);const n=Math.hypot(sx,sy,sz);
    q[i]=[tx*.44,ty*.44,tz*.44,sx/n*.42,sy/n*.42,sz/n*.42];low=Math.min(low,q[i][1]+q[i][4])}
  const hy=-low+.085,cs=Math.cos(c.yaw),sn=Math.sin(c.yaw),y0=c.pos.y;
  const W=(o,x,y,z)=>o.set(c.pos.x+(cs*x+sn*z)*s,y0+y*s,c.pos.z+(-sn*x+cs*z)*s),D=(o,x,y,z)=>o.set(cs*x+sn*z,y,-sn*x+cs*z);
  const tw=Math.sin(c.ph)*.12*mv,br=Math.sin(performance.now()/900+c.ph)*.004,sy=hy+.44*Math.cos(lean)+br,sz=.44*Math.sin(lean);
  W(P[PEL],0,hy+.04,0);W(P[NECK],0,hy+.5*Math.cos(lean)+.03+br,.5*Math.sin(lean));W(P[HEAD],0,hy+.5*Math.cos(lean)+.21+br,.5*Math.sin(lean)+.03);
  const twist=c.aim*(w.kind=='long'?.28:0)-tw;
  W(P[SL],.172*Math.cos(twist),sy,sz-.172*Math.sin(twist)*-1);W(P[SR],-.172*Math.cos(twist),sy,sz-.172*Math.sin(twist));
  for(let i=0;i<2;i++){const o=i?PR:PL,x=i?-.092:.092,l=q[i];W(P[o],x,hy,0);W(P[o+1],x+l[0],hy+l[1],l[2]);W(P[o+2],x+l[0]+l[3],hy+l[1]+l[4],l[2]+l[5])}
  // 팔
  const sw=Math.sin(c.ph)*amp*.75,bend=.3+run*1.2,arm=(sh,sg,a)=>{const x=sg*.172;W(P[sh+1],x+sg*.05,sy-.285*Math.cos(a),sz+.29*Math.sin(a));const f=a+bend;W(P[sh+2],x+sg*.03,sy-.285*Math.cos(a)-.255*Math.cos(f),sz+.29*Math.sin(a)+.26*Math.sin(f))};
  arm(SL,1,-sw);arm(SR,-1,sw);
  const cp=Math.cos(c.pitch),sp=Math.sin(c.pitch),rec=c.recoil*.07;D(gunDir,0,-.35,.94);
  const reach=(sh,x,y,z,px)=>{W(L1,x,sy+y,sz+z);D(POLE,px,-1,-.15);limb(P[sh],P[sh+1],P[sh+2],L1,.29*s,.26*s,POLE)};
  if(w.kind=='short'&&c.aim>.02){const a=c.aim,f=.47-rec;reach(SR,lerp(-.24,-.05,a),lerp(-.5,-.05+sp*f,a),lerp(.12,cp*f,a),-.5);reach(SL,lerp(.24,.0,a),lerp(-.5,-.08+sp*f,a),lerp(.1,cp*(f-.02),a),.6);D(gunDir,0,lerp(-1,sp+rec*2,a),lerp(.3,cp,a))}
  else if(w.kind=='long'){const a=c.aim,f=.24-rec,g=.56-rec;reach(SR,lerp(-.17,-.13,a),lerp(-.4,-.12+sp*f,a),lerp(.16,cp*f,a),-.45);reach(SL,lerp(.13,-.08,a),lerp(-.25,-.1+sp*g,a),lerp(.34,cp*g*.9,a),.5);D(gunDir,lerp(.75,0,a),lerp(.32,sp+rec,a),lerp(.55,cp,a))}
  else if(w.kind=='bat'){const t=c.act>0?1-c.act:0;if(c.act>0){const an=lerp(-2.1,1.3,t*t*(3-2*t));reach(SR,Math.sin(an)*.42-.06,-.08,Math.cos(an)*.4+.05,-.5);reach(SL,Math.sin(an)*.36+.02,-.14,Math.cos(an)*.36+.05,.5);D(gunDir,Math.sin(an+.35),.12,Math.cos(an+.35))}else D(gunDir,-.05,.75,.5)}
  else if(w.kind=='fist'&&(c.act>0||c.aim>.05)){const t=c.act>0?Math.sin((1-c.act)*Math.PI):0,a=c.side?SR:SL,b=c.side?SL:SR,sa=c.side?-1:1;reach(a,sa*lerp(.12,.02,t),lerp(-.08,.05,t),lerp(.24,.54,t),sa*.6);reach(b,-sa*.11,-.04,.22,-sa*.6)}
  c.recoil=Math.max(0,c.recoil-dt*8);
  if(c.kind=='player'||c.kind=='cop')c.gun=(c.gun||V()).copy(gunDir).normalize();
}
const FW=V(),LF=V(),UP=V(),Q=V();
function drawPerson(c,crowd){
  const P=c.pts;UP.subVectors(P[NECK],P[PEL]);LF.subVectors(P[SL],P[SR]);FW.crossVectors(LF,UP).normalize();
  const f=V().copy(FW),sc=c.tall,S=(k,a,b,col)=>{frame(P[a],Q.subVectors(P[b],P[a]),f);M.scale(H.set(sc,sc,sc));crowd.put(k,M,col)};
  S('torso',PEL,NECK,c.top);
  if(c.kind=='cop')crowd.put('vest',M,VEST);
  A.subVectors(P[PL],P[PR]);B.crossVectors(A,UP);S0:{frame(P[PEL],UP,B);M.scale(H.set(sc,sc,sc));crowd.put('pelvis',M,c.leg)}
  S('head',NECK,HEAD,c.skin);crowd.put('face',M);crowd.put(c.long?'long':'hair',M,c.hair);if(c.kind=='cop')crowd.put('cap',M,CAPC);
  for(const o of [SL,SR]){S('arm',o,o+1,c.top);S('fore',o+1,o+2,c.sleeve?c.top:c.skin);frame(P[o+2],Q.subVectors(P[o+2],P[o+1]),f);M.scale(H.set(sc,sc,sc));crowd.put('hand',M,c.skin)}
  for(const o of [PL,PR]){S('thigh',o,o+1,c.leg);S('shin',o+1,o+2,c.leg);frame(P[o+2],Q.subVectors(P[o+1],P[o+2]),f);M.scale(H.set(sc,sc,sc));crowd.put('shoe',M,c.shoe)}
  const w=WEAPONS[c.weapon];
  if(!c.dead&&w.kind!='fist'&&c.gun&&(c.kind!='cop'||c.aim>.05)){const z=c.gun;A.subVectors(P[HR],P[ER]).normalize();Q.copy(P[HR]).addScaledVector(A,.05);
    UP.set(0,1,0);X.crossVectors(UP,z);if(X.lengthSq()<1e-4)X.set(1,0,0);X.normalize();Y.crossVectors(z,X);M.makeBasis(X,Y,z);M.setPosition(Q);crowd.put(w.id,M);c.muzzle=(c.muzzle||V()).copy(Q).addScaledVector(z,w.kind=='long'?.6:.2).addScaledVector(Y,.05)}
}
const VEST=new T.Color('#11151f'),CAPC=new T.Color('#17223a');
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
