// 자동차 모델과 주행
const carGeo={},trimM=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.3}),glassM=new T.MeshStandardMaterial({color:'#0c1216',roughness:.06,metalness:.85}),lightM=new T.MeshBasicMaterial({vertexColors:true}),paints={};
const paint=c=>paints[c]||(paints[c]=new T.MeshPhysicalMaterial({color:c,roughness:.45,metalness:.1,clearcoat:.7,clearcoatRoughness:.1,envMapIntensity:.7}));
const WR=.34;
function extr(shape,w,bev){const g=new T.ExtrudeGeometry(shape,{depth:w-bev*2,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:10});g.translate(0,0,-(w/2-bev));g.rotateY(-Math.PI/2);return g}
function beam(a,b,t){const A1=V(...a),B1=V(...b),l=A1.distanceTo(B1),g=new T.BoxGeometry(t,l,t*1.3);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),B1.clone().sub(A1).normalize()));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return g}
function carGeometry(type){
  if(carGeo[type])return carGeo[type];const c=CARS[type],{L,W:w,H:h}=c,f=L/2,sill=type=='truck'?.42:.24,belt=type=='truck'?1.12:type=='sport'?.78:.92,wr=type=='truck'?.42:WR,ax=f-.82,ar=wr+.07,bv=.07;
  const s=new T.Shape(),wy=wr,dx=Math.sqrt(Math.max(0,ar*ar-(sill-wy)**2)),a0=Math.asin(clamp((sill-wy)/ar,-1,1));
  s.moveTo(-f+.12,sill);s.lineTo(-ax-dx,sill);s.absarc(-ax,wy,ar,Math.PI-a0,a0,true);s.lineTo(ax-dx,sill);s.absarc(ax,wy,ar,Math.PI-a0,a0,true);s.lineTo(f-.14,sill);
  s.quadraticCurveTo(f-.02,sill+.1,f-.04,belt*.62);s.quadraticCurveTo(f-.05,belt-.16,f-.3,belt-.13);s.lineTo(f-c.hood,belt);s.lineTo(-f+c.trunk,belt+.02);s.lineTo(-f+.12,belt-.0);s.quadraticCurveTo(-f+.02,belt-.05,-f+.05,belt*.6);s.quadraticCurveTo(-f+.02,sill+.1,-f+.12,sill);
  const cf=f-c.hood+.05,cb=-f+c.trunk,rf=cf-(h-belt)*(type=='sport'?1.75:type=='truck'?.75:1.15),rb=cb+(h-belt)*(type=='sport'?1.5:type=='sedan'||type=='police'?.95:.3);
  const cab=new T.Shape();cab.moveTo(cf-.05,belt-.05);cab.lineTo(rf,h-.07);cab.lineTo(rb,h-.07);cab.lineTo(cb+.05,belt-.05);cab.closePath();
  const cw=w-.26,roof=new T.Shape();roof.moveTo(rf+.03,h-.08);roof.quadraticCurveTo((rf+rb)/2,h+.05,rb-.03,h-.08);roof.closePath();
  const P=[[extr(s,w,bv)],[extr(roof,cw-.02,.04)]],hx=cw/2-.02,mid=(rf+rb)/2;
  for(const x of [hx,-hx]){P.push([beam([x,belt-.04,cf],[x,h-.05,rf],.07)],[beam([x,belt-.04,cb],[x,h-.05,rb],.09)],[beam([x,belt-.04,mid-.1],[x,h-.05,mid-.1],.07)]);P.push([ball(.1,Math.sign(x)*(w/2+.07),belt+.1,cf-.35,1.2,.75,.65)])}
  const tr=[[block(w*.5,.17,.05,0,belt*.55,f+.03),'#111214'],[block(w-.12,.13,.08,0,sill+.08,f+.0),'#1b1c1e'],[block(w-.12,.13,.08,0,sill+.08,-f+.03),'#1b1c1e'],[block(.5,.12,.02,0,belt*.55,-f-.055),'#e9e7df'],[block(w-.35,.1,L-.5,0,sill-.02,0),'#0d0d0e']];
  for(const x of [w/2+.004,-w/2-.004]){tr.push([block(.012,belt-sill-.12,.012,x,(belt+sill)/2,mid-.1),'#111'],[block(.012,belt-sill-.12,.012,x,(belt+sill)/2,cf-.12),'#111'],[block(.025,.03,.16,x,belt-.14,mid-.3),'#c9cbcc'],[block(.02,.05,L*.45,x,sill+.02,0),'#17181a'])}
  if(type=='truck')tr.push([block(w-.35,.04,c.trunk-.3,0,belt+.02,-f+c.trunk/2),'#1a1a1b']);
  if(type=='sport')tr.push([block(w-.2,.04,.3,0,belt+.24,-f+.2),'#141416'],[block(.05,.2,.15,.6,belt+.12,-f+.2),'#141416'],[block(.05,.2,.15,-.6,belt+.12,-f+.2),'#141416']);
  const li=[];for(const x of [1,-1])li.push([ball(.14,x*(w/2-.3),belt*.7,f+.0,1.35,.55,.5),'#fffbe8'],[block(.36,.12,.06,x*(w/2-.28),belt*.8,-f-.03),'#d3160e']);
  if(type=='police'){P.push();tr.push([block(1.05,.06,.26,0,h+.02,mid),'#111'],[block(w+.012,belt-sill-.3,1.9,0,(belt+sill)/2+.06,mid),'#eef0f2'])}
  return carGeo[type]={body:merge(P),glass:extr(cab,cw,.03),trim:merge(tr),lights:merge(li),ax,wr,mid,h}}
const wheelG=r=>merge([[new T.CylinderGeometry(r,r,.23,24).rotateZ(Math.PI/2),'#141414'],[new T.CylinderGeometry(r*.66,r*.66,.24,18).rotateZ(Math.PI/2),'#a9adb0'],[new T.CylinderGeometry(r*.55,r*.55,.245,18).rotateZ(Math.PI/2),'#2a2b2d'],...[0,1,2,3,4].map(i=>[block(.25,r*1.18,.06).rotateX(i*Math.PI/2.5),'#b9bdc0'])]),wheels={};
const barR=new T.MeshBasicMaterial({color:'#ff2010'}),barB=new T.MeshBasicMaterial({color:'#2050ff'}),barG=new T.BoxGeometry(.5,.13,.24);
function makeCar(scene,type,x,z,yaw,color,role){const c=CARS[type],q=carGeometry(type),g=new T.Group(),add=(geo,m,s)=>{const o=new T.Mesh(geo,m);o.castShadow=!!s;o.receiveShadow=!!s;g.add(o);return o};
  add(q.body,paint(color),1);add(q.glass,glassM,1);add(q.trim,trimM);add(q.lights,lightM);wheels[q.wr]=wheels[q.wr]||wheelG(q.wr);const w=[];
  for(const [sx,sz] of [[1,1],[-1,1],[1,-1],[-1,-1]]){const o=add(wheels[q.wr],trimM,1);o.position.set(sx*(c.W/2-.13),q.wr,sz*q.ax);o.rotation.order='YXZ';w.push(o)}
  const v={type,c,g,w,role,pos:V(x,groundH(x,z),z),yaw,vx:0,vz:0,spd:0,steer:0,spin:0,way:null,wait:0,owned:false};
  if(type=='police')v.bar=[-.27,.27].map((bx,i)=>{const o=add(barG,i?barB:barR);o.position.set(bx,q.h+.11,q.mid);return o});
  scene.add(g);syncCar(v,0);return v}
function syncCar(v,dt){v.g.position.copy(v.pos);v.g.rotation.y=v.yaw;v.spin+=v.spd*dt/WR;v.w.forEach((o,i)=>{o.rotation.y=i<2?v.steer*.5:0;o.rotation.x=v.spin});if(v.bar){const t=performance.now()/140|0;v.bar[0].visible=t%2==0;v.bar[1].visible=t%2==1}}
function driveCar(v,gas,turn,hand,dt){
  const s=Math.sin(v.yaw),c=Math.cos(v.yaw);let f=v.vx*s+v.vz*c,l=v.vx*c-v.vz*s;const m=v.c;
  v.steer=lerp(v.steer,turn,Math.min(1,dt*7));
  if(gas>0)f+=(f<0?26:m.acc*(1-Math.max(0,f)/m.max))*gas*dt;else if(gas<0)f+=f>0?-26*dt:-m.acc*.6*dt*(f>-10?1:0);
  f-=f*(hand?1.3:.12)*dt;if(!gas&&Math.abs(f)<.3)f=0;l*=Math.exp(-dt*(hand?1.6:7.5));
  const r=v.steer*clamp(Math.abs(f)/5,0,1)*Math.sign(f)*(hand?2.5:1.9)/(1+Math.abs(f)*.022);v.yaw+=r*dt;
  v.vx=s*f+c*l;v.vz=c*f-s*l;v.spd=f;moveCar(v,dt)}
function moveCar(v,dt){v.pos.x+=v.vx*dt;v.pos.z+=v.vz*dt;v.pos.y=lerp(v.pos.y,groundH(v.pos.x,v.pos.z),Math.min(1,dt*14));
  const s=Math.sin(v.yaw),c=Math.cos(v.yaw),o=v.c.L/2-v.c.W/2,p=V();for(const k of [o,0,-o]){p.set(v.pos.x+s*k,.5,v.pos.z+c*k);const x=p.x,z=p.z;if(pushOut(p,v.c.W/2)){const dx=p.x-x,dz=p.z-z,l=Math.hypot(dx,dz)||1,n=(v.vx*dx+v.vz*dz)/l;v.pos.x+=dx;v.pos.z+=dz;if(n<0){v.vx-=dx/l*n*1.25;v.vz-=dz/l*n*1.25;if(n<-6)v.crash=-n}}}
  syncCar(v,dt)}
function carsCollide(list){for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=list[i],b=list[j];if(Math.abs(a.pos.x-b.pos.x)>6||Math.abs(a.pos.z-b.pos.z)>6)continue;
  for(const p of [1.15,-1.15])for(const q of [1.15,-1.15]){const ax=a.pos.x+Math.sin(a.yaw)*p,az=a.pos.z+Math.cos(a.yaw)*p,bx=b.pos.x+Math.sin(b.yaw)*q,bz=b.pos.z+Math.cos(b.yaw)*q,dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz)||.01,r=2;if(d<r){const nx=dx/d,nz=dz/d,o=(r-d)/2;a.pos.x-=nx*o;a.pos.z-=nz*o;b.pos.x+=nx*o;b.pos.z+=nz*o;const rv=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;if(rv<0){const k=rv*.6;a.vx+=nx*k;a.vz+=nz*k;b.vx-=nx*k;b.vz-=nz*k;if(rv<-5){a.crash=b.crash=-rv}if(a.role=='traffic')a.stun=1.2;if(b.role=='traffic')b.stun=1.2}}}}}
// 도로망 주행: 교차점 사이를 우측통행으로 이동
const DIRS=[[0,1],[1,0],[0,-1],[-1,0]];
function nextWay(v,target){const w=v.way,opts=DIRS.map((d,i)=>i).filter(i=>{const a=w.i+DIRS[i][0],b=w.j+DIRS[i][1];return a>=0&&b>=0&&a<=N&&b<=N&&(i!=(w.d+2)%4)});
  let k;if(target){let best=1e9;for(const i of opts){const d=Math.hypot(nodeX(w.i+DIRS[i][0])-target.x,nodeX(w.j+DIRS[i][1])-target.z);if(d<best){best=d;k=i}}}else k=choose(opts.includes(w.d)&&Math.random()<.5?[w.d]:opts);
  const [dx,dz]=DIRS[k],x=nodeX(w.i),z=nodeX(w.j);w.q=[[x+dx*9-dz*3.7,z+dz*9+dx*3.7]];w.i+=dx;w.j+=dz;w.d=k;w.q.push([nodeX(w.i)-dx*10-dz*3.7,nodeX(w.j)-dz*10+dx*3.7])}
function followRoad(v,speed,dt,target,direct){let tx,tz;if(direct){tx=target.x;tz=target.z}else{if(!v.way.q.length)nextWay(v,target);[tx,tz]=v.way.q[0];if(Math.hypot(tx-v.pos.x,tz-v.pos.z)<3.2){v.way.q.shift();if(!v.way.q.length)nextWay(v,target);[tx,tz]=v.way.q[0]}}
  const da=angDiff(Math.atan2(tx-v.pos.x,tz-v.pos.z),v.yaw),near=Math.abs(da)>.35?Math.min(speed,6.5):speed;v.steer=lerp(v.steer,clamp(da*1.6,-1,1),Math.min(1,dt*8));v.spd+=clamp(near-v.spd,-16*dt,9*dt);v.yaw+=clamp(da*3.4,-2,2)*dt*clamp(Math.abs(v.spd)/4,0,1);v.vx=Math.sin(v.yaw)*v.spd;v.vz=Math.cos(v.yaw)*v.spd;moveCar(v,dt)}
function roadSpawn(px,pz,min,max){for(let n=0;n<60;n++){const i=Math.random()*(N+1)|0,j=Math.random()*(N+1)|0,k=Math.random()*4|0,[dx,dz]=DIRS[k];if(i+dx<0||j+dz<0||i+dx>N||j+dz>N)continue;const t=rand(14,PITCH-14),x=nodeX(i)+dx*t-dz*3.7,z=nodeX(j)+dz*t+dx*3.7,d=Math.hypot(x-px,z-pz);if(d<min||d>max)continue;return{x,z,yaw:Math.atan2(dx,dz),way:{i:i+dx,j:j+dz,d:k,q:[[nodeX(i+dx)-dx*10-dz*3.7,nodeX(j+dz)-dz*10+dx*3.7]]}}}return null}
