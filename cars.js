// 자동차: 단면을 이어 만든 곡면 차체
const carGeo={},trimM=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.45}),glassM=new T.MeshStandardMaterial({side:T.DoubleSide,color:'#0b1013',roughness:.03,metalness:.9,envMapIntensity:1.3}),lightM=new T.MeshBasicMaterial({vertexColors:true}),paints={};
let seamT=null;const seam=()=>seamT||(seamT=canvasTex(1024,256,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.strokeStyle='#1a1a1a';c.lineWidth=2.4;const X=z=>(z+.5)*w,Y=y=>h-y*h;for(const [a,b] of [[-.17,.03],[.03,.22]]){c.beginPath();c.moveTo(X(a),Y(.86));c.lineTo(X(a)+4,Y(.3));c.quadraticCurveTo(X(a)+6,Y(.17),X(a)+18,Y(.17));c.lineTo(X(b)-6,Y(.17));c.lineTo(X(b),Y(.86));c.stroke();c.fillStyle='#2a2b2d';c.fillRect(X(a)+14,Y(.76),40,7);c.fillStyle='#e8e8e8';c.fillRect(X(a)+15,Y(.76),38,3)}c.fillStyle='rgba(0,0,0,.25)';c.fillRect(X(-.3),Y(.5),X(.3)-X(-.3),2);c.fillStyle='#202123';c.fillRect(0,Y(.09),w,h)}));
const paint=c=>paints[c]||(paints[c]=new T.MeshPhysicalMaterial({color:c,map:seam(),side:T.DoubleSide,roughness:.42,metalness:.25,clearcoat:1,clearcoatRoughness:.05}));
const WR=.34;
function beam(a,b,t){const A1=V(...a),B1=V(...b),l=A1.distanceTo(B1),g=new T.BoxGeometry(t,l,t*1.3);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),B1.clone().sub(A1).normalize()));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return g}
function gridGeo(nu,nv,f,keep){const p=[],u=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=f(i/nu,j/nv);p.push(q[0],q[1],q[2]);u.push(q[3]??0,q[4]??0)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));const all=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1,q=[a,b,a+1,a+1,b,b+1];all.push(...q);if(!keep||keep(i/nu+.5/nu,j/nv+.5/nv,p,q))ix.push(...q)}g.setIndex(all);g.computeVertexNormals();g.setIndex(ix);return g}
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function carGeometry(type){
  if(carGeo[type])return carGeo[type];const c=CARS[type],{L,W:w,H:h}=c,f=L/2,tk=type=='truck',sp=type=='sport',sill=tk?.4:.2,belt=tk?1.1:sp?.82:.9,wr=tk?.42:sp?.35:WR,ax=f-(sp?.86:.8),ar=wr+(sp?.035:.065),hw=w/2;
  const cf=f-c.hood+.05,cb=-f+c.trunk;
  const topY=z=>{const nose=smooth(f,f-.55,z),hood=lerp(belt*.8,belt,smooth(f-.1,cf,z)),tail=smooth(-f,-f+.3,z);return z>0?lerp(belt*.58,hood,nose):lerp(belt*.72,belt+(sp?.05:.02),tail)};
  const half=z=>hw*(1-.13*Math.pow(smooth(f-.75,f,z),1.5)-.08*Math.pow(smooth(-f+.5,-f,z),1.5)-(sp?.035*(1-smooth(0,.9,Math.abs(Math.abs(z)-ax))):0)*0)*(1+(sp?.02:.008)*Math.cos((Math.abs(z)-ax)*2.2));
  const nz=96,nr=26,body=gridGeo(nz,nr,(a,b)=>{const e=a*2-1,z=f*Math.sign(e)*(1-Math.pow(1-Math.abs(e),1.35)),H2=half(z),T0=topY(z),bot=sill+.1*Math.max(smooth(f-.35,f,z),smooth(-f+.35,-f,z)),t=b*Math.PI,cs=Math.cos(t),sn=Math.sin(t);let x,y;const cap=e==1||e==-1;x=H2*Math.sign(cs)*Math.pow(Math.abs(cs),.2);y=bot+(T0-bot)*Math.pow(sn,.62);const yy=(y-bot)/(T0-bot);x*=1-.05*Math.pow(1-yy,2)-(yy>.55?.05*(yy-.55)*(yy-.55)*4:0);if(yy<.7&&yy>.5)x*=1.006;if(cap){x*=.93;y=lerp(y,(T0+bot)/2,.06)}
    if(Math.abs(cs)>.72){for(const s of [1,-1]){const dz=z-s*ax,dy=y-wr,d=Math.hypot(dz,dy);if(d<ar+.055&&d>ar-.07&&d>.01){const k=ar/d;return[x,wr+dy*k,s*ax+dz*k,.5+(s*ax+dz*k)/L,(wr+dy*k-sill)/(belt-sill)*.9+.05]}}}
    return[x,y,z,.5+z/L,yy>.9||Math.abs(cs)<.3?.97:(y-sill)/(belt-sill)*.9+.05]},(a,b,p,q)=>{let z=0,y=0,x=0;for(const i of [q[0],q[1],q[2],q[5]]){x+=p[i*3]/4;y+=p[i*3+1]/4;z+=p[i*3+2]/4}for(const s of [1,-1])if(Math.abs(x)>hw*.8&&Math.hypot(z-s*ax,y-wr)<ar-.004)return false;return true});
  // 앞뒤 마감
  const P=[body];const cap=s=>{const z=s*f,T0=topY(z),bot=sill+.1,H2=half(z)*.93,g=gridGeo(6,14,(a,b)=>{const t=b*Math.PI,cs=Math.cos(t),y=lerp(bot+(T0-bot)*Math.pow(Math.sin(t),.62),(T0+bot)/2,.06),x=H2*Math.sign(cs)*Math.pow(Math.abs(cs),.2)*.955;return[lerp(x,0,a),lerp(y,(T0+bot)/2,a),z+s*.035*Math.sin(a*1.57),.5,.97]});if(s<0){}return g};P.push(cap(1),cap(-1));
  // 유리와 지붕: 앞유리에서 지붕, 뒷유리까지 한 곡면
  const rf=cf-(h-belt)*(sp?1.75:tk?.8:1.3),rb=cb+(h-belt)*(sp?1.7:type=='sedan'||type=='police'?1.05:.32),path=u=>{let z,y;if(u<.3){const t=u/.3;z=lerp(cf,rf,t);y=lerp(topY(cf)-.03,h-.05,Math.sin(t*1.5708)*.35+t*.65)}else if(u<.7){const t=(u-.3)/.4;z=lerp(rf,rb,t);y=h-.05+.05*Math.sin(t*Math.PI)}else{const t=(u-.7)/.3;z=lerp(rb,cb,t);y=lerp(topY(cb)-.03,h-.05,Math.sin((1-t)*1.5708)*.35+(1-t)*.65)}return[z,y]};
  const cw=y=>lerp(hw-.09,hw*(sp?.68:.75),clamp((y-belt)/(h-belt),0,1)),sweep=(u0,u1,x0,x1,n)=>gridGeo(n,12,(a,b)=>{const [z,y]=path(lerp(u0,u1,a)),e=lerp(x0,x1,b)*2-1,X=e*cw(y);return[X,y-.045*Math.pow(Math.abs(e),3),z-(u0<.3?.1*e*e*(1-a*.5):0)+(u1>.7?.07*e*e:0),.5,.97]});
  const roof=sweep(.27,.73,0,1,16),ws=sweep(.0,.27,.045,.955,10),rw=sweep(.73,1,.045,.955,10);P.push(roof);
  for(const [a,b] of [[0,.045],[.955,1]])P.push(sweep(0,.28,a,b,10),sweep(.72,1,a,b,10));
  const side=s=>{const n=40,g=gridGeo(n,4,(a,b)=>{const u=a,[z,y]=path(u),X=s*cw(y),yb=topY(z)-.05,yy=lerp(yb,Math.max(yb,y-.045),b);return[s*cw(yy)*(1-.002),yy,z+(a<.3?-.1*(1-a*1.6):a>.7?.07:0),.5,.97]});return g};
  const gl=[ws,rw,side(1),side(-1)],tr=[],li=[],mid=(rf+rb)/2;
  for(const s of [1,-1]){const x=y=>s*(cw(y)+.006);P.push(beam([x(belt),belt-.02,mid-.05],[x(h-.1),h-.09,mid-.05],.06));P.push(beam([x(belt),belt-.02,cb+(rb-cb)*.25+.28],[x(h-.1),h-.1,rb+.1],.1));P.push(ball(.1,s*(hw+.06),belt+.1,cf-.42,1.25,.72,.6));tr.push([block(.12,.03,.05,s*(hw-.02),belt+.05,cf-.42),'#111']);
    tr.push([block(.03,.09,L*.44,s*(hw-.045),sill+.03,0),'#121314'],[block(.012,.018,(cf-cb)*.86,s*(hw-.085),belt+.012,(cf+cb)/2),sp?'#111':'#c4c8ca']);
    for(const q of [1,-1]){tr.push([new T.TorusGeometry(ar-.012,.02,8,26,Math.PI*1.12).rotateZ(-.19).rotateY(Math.PI/2).translate(s*(hw-.03),wr,q*ax),'#101112']);tr.push([new T.CylinderGeometry(ar,ar,.32,22,1,true,0,6.283).rotateZ(Math.PI/2).scale(1,1,1).translate(s*(hw-.2),wr,q*ax),'#08090a'],[new T.CircleGeometry(ar,20).rotateY(s*Math.PI/2).translate(s*(hw-.35),wr,q*ax),'#050506'])}
    const hx=s*(hw*.66),hz=f-.075,hy=belt*.67;tr.push([ball(.2,hx,hy,hz-.02,1.25,tk?.62:.4,.5),'#15171a']);li.push([ball(.075,hx-s*.09,hy,hz+.055,1.1,.75,.5),'#fff6dc'],[ball(.075,hx+s*.08,hy,hz+.045,1.1,.75,.5),'#fff6dc']);
    li.push([block(hw*.5,tk?.2:.075,.05,s*hw*.63,belt*.8,-f-.018),'#c4160f']);tr.push([block(hw*.54,tk?.25:.13,.04,s*hw*.63,belt*.8,-f-.008),'#18090a']);tr.push([tube(.045,.045,.14).rotateX(1.571).translate(s*hw*.55,sill+.06,-f),'#8d9194'])}
  tr.push([block(hw*(tk?1.15:.9),tk?.3:.13,.05,0,belt*(tk?.66:.63),f+.022),'#0d0e10']);for(let i=0;i<4;i++)tr.push([block(hw*(tk?1.1:.86),.012,.06,0,belt*(tk?.55:.57)+i*(tk?.075:.035),f+.026),'#9ea3a6']);tr.push([block(hw*1.45,.12,.07,0,sill+.13,f+.012),'#121315'],[block(hw*1.5,.12,.07,0,sill+.13,-f-.005),'#121315'],[block(.5,.115,.02,0,belt*.55,-f-.045),'#e9e7df'],[block(.44,.05,.022,0,belt*.55,-f-.047),'#2b3550'],[block(w-.5,.08,L-.9,0,sill,0),'#0b0b0c']);
  for(const s of [1,-1])tr.push([beam([s*.55,belt+.035,cf-.02],[s*.02,belt+.09,cf-.2],.018),'#0c0c0c']);
  if(tk){const z0=-f+.1,z1=cb-.08;tr.push([block(w-.34,.03,z1-z0,0,belt+.035,(z0+z1)/2),'#161718']);for(const s of [1,-1])P.push(block(.09,.1,z1-z0,s*(hw-.12),belt+.05,(z0+z1)/2));P.push(block(w-.24,.1,.09,0,belt+.05,z0))}
  if(sp){P.push(block(w-.3,.035,.28,0,belt+.24,-f+.2));for(const s of [1,-1])tr.push([block(.04,.2,.14,s*.6,belt+.13,-f+.22),'#121314'])}
  if(type=='police')tr.push([block(1.1,.05,.28,0,h+.02,mid),'#111']);
  const withUV=l=>{const o=new T.BufferGeometry();for(const [k,n] of [['position',3],['normal',3],['uv',2]]){const a=[];for(const g0 of l){const g=g0.index?g0.toNonIndexed():g0;if(k=='uv'&&!g0.userData.car&&l.indexOf(g0)>0)for(let i=0;i<g.attributes.uv.count;i++)a.push(.5,.97);else for(const v of g.attributes[k].array)a.push(v)}o.setAttribute(k,new T.Float32BufferAttribute(a,n))}return o};
  return carGeo[type]={body:withUV(P),glass:withUV(gl),trim:merge(tr),lights:merge(li),ax,wr,mid,h}}
const wheelG=r=>{const l=[[new T.TorusGeometry(r-.075,.078,12,30).rotateY(Math.PI/2).scale(1.35,1,1),'#101011'],[new T.CylinderGeometry(r*.74,r*.74,.16,26,1,true).rotateZ(Math.PI/2),'#8b9094'],[new T.CylinderGeometry(r*.5,r*.5,.05,24).rotateZ(Math.PI/2),'#55585b'],[tube(.05,.05,.2).rotateZ(Math.PI/2),'#a9aeb2']];for(let i=0;i<10;i++)for(const s of [1,-1])l.push([block(.03,r*.7,.035,s*.075,r*.36,0).rotateX(i*.6283+(i%2?.1:-.1)),'#b4b9bd']);return merge(l)},wheels={};
const barR=new T.MeshBasicMaterial({color:'#ff2010'}),barB=new T.MeshBasicMaterial({color:'#2050ff'}),barG=new T.BoxGeometry(.5,.13,.24);
function makeCar(scene,type,x,z,yaw,color,role){const c=CARS[type],q=carGeometry(type),g=new T.Group(),add=(geo,m,s)=>{const o=new T.Mesh(geo,m);o.castShadow=!!s;o.receiveShadow=!!s;g.add(o);return o};
  add(q.body,paint(color),1);add(q.glass,glassM,1);add(q.trim,trimM,1);add(q.lights,lightM);wheels[q.wr]=wheels[q.wr]||wheelG(q.wr);const w=[];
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
