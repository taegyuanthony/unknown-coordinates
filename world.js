// 도시 생성: 스폰 지점의 기후·위도·현지 태양시에 맞춰 만든다.
const PITCH=72,N=9,HALF=N*PITCH/2,ROAD=8;
let solids=[],cells=[],lamps=[],worldG=null,W=null,matsNow=[];
const nodeX=i=>(i-4.5)*PITCH,roadDist=v=>Math.abs((((v+HALF+PITCH/2)%PITCH)+PITCH)%PITCH-PITCH/2);
const groundH=(x,z)=>Math.abs(x)<HALF&&Math.abs(z)<HALF&&roadDist(x)>ROAD&&roadDist(z)>ROAD?.15:0;
const cellOf=(x,z)=>{const i=Math.round(x/PITCH)+4,j=Math.round(z/PITCH)+4;return i<0||j<0||i>=N||j>=N?null:cells[i*N+j]};
function addSolid(x,z,w,d,h){const s={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h};solids.push(s);const c=cellOf(x,z);c&&c.push(s);return s}
function pushOut(p,r){const c=cellOf(p.x,p.z);let hit=false;if(c)for(const s of c){if(p.y>s.h)continue;const a=p.x-(s.x0-r),b=(s.x1+r)-p.x,e=p.z-(s.z0-r),f=(s.z1+r)-p.z;if(a>0&&b>0&&e>0&&f>0){const m=Math.min(a,b,e,f);if(m==a)p.x-=a;else if(m==b)p.x+=b;else if(m==e)p.z-=e;else p.z+=f;hit=true}}
  const L=HALF+20;if(Math.abs(p.x)>L){p.x=clamp(p.x,-L,L);hit=true}if(Math.abs(p.z)>L){p.z=clamp(p.z,-L,L);hit=true}return hit}
function rayBox(o,d,x0,y0,z0,x1,y1,z1){let a=0,b=1e9;for(const [p,v,l,h] of [[o.x,d.x,x0,x1],[o.y,d.y,y0,y1],[o.z,d.z,z0,z1]]){if(Math.abs(v)<1e-8){if(p<l||p>h)return 1e9;continue}let s=(l-p)/v,t=(h-p)/v;if(s>t)[s,t]=[t,s];a=Math.max(a,s);b=Math.min(b,t);if(a>b)return 1e9}return a}
function rayWorld(o,d,max){let t=max;for(const s of solids)t=Math.min(t,rayBox(o,d,s.x0,0,s.z0,s.x1,s.h,s.z1));if(d.y<0)t=Math.min(t,(groundH(o.x,o.z)-o.y)/d.y);return t}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function canvasTex(w,h,draw,color=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(color)t.colorSpace=T.SRGBColorSpace;return t}
function grain(g,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${Math.random()*a})`;const s=1+Math.random()*3;g.fillRect(Math.random()*w,Math.random()*h,s,s)}}
function shade(hex,k){const c=new T.Color(hex);c.multiplyScalar(k);return '#'+c.getHexString()}
function facade(wall,type,night,R){ // 8칸 x 8층
  const lit=[];for(let i=0;i<64;i++)lit.push(R()<.42?(R()<.8?'#ffd9a0':'#cfe4ff'):null);
  const win=(f)=>{for(let i=0;i<64;i++){const x=(i%8)*128,y=(i/8|0)*128;if(type==2)f(i,x+3,y+26,122,99);else if(type==1)f(i,x+14,y+26,100,70);else f(i,x+34,y+22,60,84)}};
  const map=canvasTex(1024,1024,(g,w,h)=>{g.fillStyle=wall;g.fillRect(0,0,w,h);
    if(type==0){for(let y=0;y<h;y+=8){g.fillStyle=`rgba(0,0,0,${.05+R()*.05})`;g.fillRect(0,y,w,1.5);for(let x=(y/8%2)*10;x<w;x+=20){g.fillRect(x,y,1.5,8)}}}
    grain(g,w,h,14000,.07);
    for(let i=0;i<30;i++){const x=R()*w,y=R()*h,k=g.createLinearGradient(0,y,0,y+180);k.addColorStop(0,'rgba(30,20,10,.13)');k.addColorStop(1,'rgba(30,20,10,0)');g.fillStyle=k;g.fillRect(x,y,8+R()*18,180)}
    for(let y=0;y<h;y+=128){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(0,y+4,w,3);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(0,y,w,4)}
    win((i,x,y,a,b)=>{g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x-5,y-5,a+10,b+10);const k=g.createLinearGradient(x,y,x+a*.6,y+b);k.addColorStop(0,'#8fa9ba');k.addColorStop(.45,'#3d4f5c');k.addColorStop(1,'#1c262d');g.fillStyle=k;g.fillRect(x,y,a,b);
      if(R()<.5){g.fillStyle=R()<.5?'rgba(235,225,205,.65)':'rgba(120,90,75,.6)';g.fillRect(x,y,a*(.2+R()*.25),b);}
      g.fillStyle=type==2?'#4a4f54':'#e4dfd5';g.fillRect(x+a/2-2,y,4,b);if(type!=2)g.fillRect(x,y+b*.4,a,3);
      g.fillStyle=shade(wall,1.35);if(type!=2)g.fillRect(x-9,y+b+4,a+18,8);
      if(type==1&&R()<.3){g.fillStyle='#c9cbc8';g.fillRect(x+6,y+b+8,42,22);g.fillStyle='#666';g.fillRect(x+11,y+b+12,22,14)}})});
  const em=canvasTex(1024,1024,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);win((i,x,y,a,b)=>{if(!lit[i])return;const k=g.createLinearGradient(0,y,0,y+b);k.addColorStop(0,lit[i]);k.addColorStop(1,'#6b4a26');g.fillStyle=k;g.fillRect(x,y,a,b);g.fillStyle='#000';g.fillRect(x+a/2-2,y,4,b)})});
  return new T.MeshStandardMaterial({map,emissiveMap:em,emissive:'#fff',emissiveIntensity:night*1.3,roughness:type==2?.35:.9,metalness:type==2?.35:0})}
function shopfront(night,R){const cols=['#8c2f22','#1f5a57','#b98a2e','#33405e','#5b2a45','#2e2b28'],tx=['CAFE','24H','BAR','MARKET','HOTEL','BAKERY','PHARMA','BOOKS'];const bay=[...Array(8)].map(()=>[cols[R()*6|0],tx[R()*8|0],R()<.7]);
  const draw=(em)=>(g,w,h)=>{g.fillStyle=em?'#000':'#3b3632';g.fillRect(0,0,w,h);bay.forEach(([c,t,l],i)=>{const x=i*256;if(!em){g.fillStyle=c;g.fillRect(x+6,10,244,58)}g.fillStyle=em&&!l?'#000':'#fff1d8';g.font='bold 38px Arial';g.textAlign='center';g.fillText(t,x+128,53);
    const k=g.createLinearGradient(x,80,x+180,250);k.addColorStop(0,em?(l?'#ffdca8':'#000'):'#9ab0b8');k.addColorStop(1,em?(l?'#8a5c2c':'#000'):'#232d33');g.fillStyle=k;g.fillRect(x+12,82,150,140);g.fillRect(x+176,82,66,168);if(!em){g.fillStyle='#d8d2c6';g.fillRect(x+84,82,4,140);g.fillRect(x+228,160,5,30);g.fillStyle='rgba(0,0,0,.35)';for(let q=0;q<5;q++)g.fillRect(x+18+q*28,180+R()*20,18,42)}})};
  return new T.MeshStandardMaterial({map:canvasTex(2048,256,draw(0)),emissiveMap:canvasTex(2048,256,draw(1)),emissive:'#fff',emissiveIntensity:night*1.1,roughness:.55})}
class Builder{constructor(){this.b={}}
  box(k,x,y,z,w,h,d,uu=1,vv=1,noTop){const b=this.b[k]||(this.b[k]={p:[],n:[],u:[]});const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y1=y+h;
    const q=(a,b1,c,e,n,W1,H1)=>{for(const [v,s,t] of [[a,0,0],[b1,1,0],[c,1,1],[a,0,0],[c,1,1],[e,0,1]]){b.p.push(...v);b.n.push(...n);b.u.push(s*W1/uu,t*H1/vv)}};
    q([x0,y,z1],[x1,y,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],w,h);q([x1,y,z0],[x0,y,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],w,h);q([x1,y,z1],[x1,y,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],d,h);q([x0,y,z0],[x0,y,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],d,h);
    if(!noTop)q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],w,d)}
  done(mats,g=new T.Group()){for(const k in this.b){const b=this.b[k],o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(b.p,3));o.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));o.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));const m=new T.Mesh(o,mats[k]);m.castShadow=k!='slab';m.receiveShadow=true;g.add(m)}return g}}
const FLOOR=3.3,BAY=3.2;
function building(b,x,z,w,d,fl,type,R){const g=.15,h=fl*FLOOR;b.box('shop',x,g,z,w,4,d,25.6,4,true);b.box('trim',x,g+4,z,w+.7,.28,d+.7);b.box('f'+type,x,g+4.28,z,w,h,d,25.6,26.4,true);const y=g+4.28+h;b.box('trim',x,y,z,w+.6,.35,d+.6);
  b.box('trim',x,y+.35,z-d/2+.15,w,.7,.3);b.box('trim',x,y+.35,z+d/2-.15,w,.7,.3);b.box('trim',x-w/2+.15,y+.35,z,.3,.7,d);b.box('trim',x+w/2-.15,y+.35,z,.3,.7,d);
  b.box('metal',x+(R()-.5)*w*.5,y+.35,z+(R()-.5)*d*.5,2.4,1.5,1.8);if(fl>6)b.box('trim',x-w*.2,y+.35,z+d*.15,3.5,2.8,3.5);
  if(type<2&&fl<9&&R()<.6)for(let i=1;i<fl;i++)b.box('trim',x,g+4.28+i*FLOOR-.1,z+d/2+.55,Math.min(w*.5,6),.14,1.1),b.box('metal',x,g+4.28+i*FLOOR+.04,z+d/2+1.07,Math.min(w*.5,6),.85,.05);
  return y}
function buildWorld(scene,spot){
  if(worldG){scene.remove(worldG);worldG.traverse(o=>{o.geometry&&o.geometry.dispose();(o.material?[].concat(o.material):[]).forEach(m=>{m.map&&m.map.dispose();m.emissiveMap&&m.emissiveMap.dispose();m.dispose()})})}
  solids=[];cells=Array.from({length:N*N},()=>[]);lamps=[];const [name,land,lat,lon,bi,tall]=spot,B0=BIOMES[bi],R=mulberry(Math.round(lat*1000+lon*7919));
  const now=new Date(),hour=((now.getUTCHours()+now.getUTCMinutes()/60+lon/15)%24+24)%24;
  const doy=(now-new Date(now.getUTCFullYear(),0,0))/864e5,dec=-.409*Math.cos(6.283*(doy+10)/365),la=lat*Math.PI/180,ha=(hour-12)*Math.PI/12,elev=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(ha));
  const day=clamp((elev+.08)/.3,0,1),night=1-day;W={spot,B:B0,hour,elev,day,night,bi};
  const g=worldG=new T.Group();scene.add(g);
  const az=ha,sun=V(-Math.sin(az)*Math.cos(elev),Math.max(.28,Math.sin(elev)),.55*Math.cos(elev)).normalize();if(night>.85)sun.set(.4,.75,.35).normalize();W.sun=sun;
  // 하늘
  const top=new T.Color(B0.sky).lerp(new T.Color('#070b18'),night),hor=new T.Color(B0.haze).lerp(new T.Color('#1d2233'),night);if(day>.05&&day<.8)hor.lerp(new T.Color('#e8915c'),.55*(1-Math.abs(day-.4)/.4));W.hor=hor;
  const sky=new T.Mesh(new T.SphereGeometry(900,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:top},b:{value:hor},s:{value:sun},k:{value:day}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform vec3 a,b,s;uniform float k;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){vec3 r=normalize(d);float y=max(r.y,0.);vec3 c=mix(b,a,pow(y,.5));float q=max(dot(r,s),0.);c+=vec3(1.,.8,.55)*(pow(q,900.)*4.*k+pow(q,12.)*.22*k)+vec3(.8,.85,1.)*smoothstep(.9994,.9997,q)*(1.-k);
    if(r.y>.03){vec2 p=r.xz/(r.y+.12)*1.6;float f=n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.14+n(p*9.)*.09;float m=smoothstep(.5,.8,f)*smoothstep(.03,.25,r.y);c=mix(c,mix(b*1.05,vec3(1.),k*.6)*mix(.5,1.,k),m*.75);c+=step(.9975,h(floor(r.xz/(r.y+.3)*170.)))*(1.-k)*(1.-m)*.7;}
    gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));sky.name='sky';g.add(sky);W.sky=sky;
  scene.fog=new T.Fog(hor,90,bi=='snow'?420:620);
  // 재질
  const mats={};B0.walls.forEach((w,i)=>mats['f'+i]=facade(w,i==2?2:i==3?1:i,night,R));mats.f3=mats.f3;mats.shop=shopfront(night,R);
  mats.trim=new T.MeshStandardMaterial({color:shade(B0.pave,.95),roughness:.9});mats.metal=new T.MeshStandardMaterial({color:'#7d8285',roughness:.5,metalness:.5});
  mats.slab=new T.MeshStandardMaterial({roughness:.95,map:canvasTex(512,512,(c,w,h)=>{c.fillStyle=B0.pave;c.fillRect(0,0,w,h);grain(c,w,h,9000,.1);c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=2;for(let i=0;i<8;i++){c.strokeRect(-2,i*64,w+4,64);for(let j=0;j<4;j++)c.strokeRect(j*128+(i%2)*64,i*64,128,64)}})});
  mats.soil=new T.MeshStandardMaterial({roughness:1,map:canvasTex(512,512,(c,w,h)=>{c.fillStyle=B0.soil;c.fillRect(0,0,w,h);grain(c,w,h,26000,.13)})});mats.wood=new T.MeshStandardMaterial({color:'#7d5636',roughness:.85});mats.red=new T.MeshStandardMaterial({color:'#b5341f',roughness:.6});mats.glow=new T.MeshBasicMaterial({color:'#ffe0b0'});W.mats=mats;
  // 도로
  const roadTex=canvasTex(1024,1024,(c,w)=>{const m=w/72;c.fillStyle=bi=='snow'?'#6b6f73':'#3e3f41';c.fillRect(0,0,w,w);grain(c,w,w,50000,.12);for(let i=0;i<14;i++){c.strokeStyle='rgba(0,0,0,.25)';c.beginPath();let x=Math.random()*w,y=Math.random()*w;c.moveTo(x,y);for(let k=0;k<6;k++)c.lineTo(x+=rand(-40,40),y+=rand(-40,40));c.stroke()}
    const o=w/2;for(let r=0;r<4;r++){c.save();c.translate(o,o);c.rotate(r*Math.PI/2);c.fillStyle='#d9a93c';c.fillRect(-.22*m,13*m,.13*m,23*m);c.fillRect(.09*m,13*m,.13*m,23*m);c.fillStyle='#dedcd4';for(let i=-7.4;i<7.4;i+=1.15)c.fillRect(i*m,8.8*m,.6*m,2.8*m);c.fillRect(.3*m,12.4*m,7*m,.4*m);c.fillRect(-7.6*m,12.4*m,.12*m,24*m);c.fillRect(7.5*m,12.4*m,.12*m,24*m);c.restore()}});roadTex.repeat.set(10,10);
  const road=new T.Mesh(new T.PlaneGeometry(720,720).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:roadTex,roughness:.88}));road.receiveShadow=true;g.add(road);
  const og=new T.PlaneGeometry(2400,2400).rotateX(-Math.PI/2);og.attributes.uv.array.forEach((v,i,a)=>a[i]=v*300);const out=new T.Mesh(og,mats.soil);out.position.y=-.08;out.receiveShadow=true;g.add(out);
  // 외곽 산
  const hp=[],hs=96;for(let r=0;r<4;r++)for(let i=0;i<=hs;i++){const a=i%hs/hs*6.283,ra=430+r*90,hh=[0,.55,1,.75][r]*(35+55*Math.abs(Math.sin(a*3+lat)+.5*Math.sin(a*7+lon))+R()*14)*(tall>.6?.6:1);hp.push(Math.cos(a)*ra,r?hh:-1,Math.sin(a)*ra)}for(let r=0;r<4;r++){const q=(r*(hs+1)+hs)*3,p=r*(hs+1)*3;hp[q+1]=hp[p+1]}
  const hi=[];for(let r=0;r<3;r++)for(let i=0;i<hs;i++){const a=r*(hs+1)+i,b=a+hs+1;hi.push(a,a+1,b,b,a+1,b+1)}const hg=new T.BufferGeometry();hg.setAttribute('position',new T.Float32BufferAttribute(hp,3));hg.setIndex(hi);hg.computeVertexNormals();g.add(new T.Mesh(hg,new T.MeshStandardMaterial({color:B0.hill,roughness:1,side:T.DoubleSide,flatShading:true})));
  // 블록
  const b=new Builder(),trees=[];
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const cx=(i-4)*PITCH,cz=(j-4)*PITCH;b.box('slab',cx,0,cz,56,.15,56,4,4);
    for(const [sx,sz] of [[1,.35],[-1,-.35],[.35,-1],[-.35,1]]){lamps.push([cx+sx*27,cz+sz*27,Math.abs(sx)==1?sx:0,Math.abs(sz)==1?sz:0])}
    for(let k=-20;k<=20;k+=10)for(const [x,z] of [[26,k],[-26,k],[k,26],[k,-26]])if(R()<(bi=='desert'?.25:.5))trees.push([cx+x,cz+z,.8+R()*.45]);
    if(i==4&&j==4)continue;
    const dist=Math.hypot(i-4,j-4);
    if(R()<.12){b.box('soil',cx,.1,cz,46,.12,46,8,8);for(let k=0;k<26;k++)trees.push([cx+(R()-.5)*42,cz+(R()-.5)*42,.9+R()*.8]);continue}
    const cols=R()<.5?2:3,rows=2,cw=47/cols,rd=47/rows;
    for(let c=0;c<cols;c++)for(let r=0;r<rows;r++){const w=Math.floor((cw-1.5-R()*2.5)/BAY)*BAY,d=Math.floor((rd-1.5-R()*3)/BAY)*BAY,x=cx-23.5+cw*(c+.5),z=cz-23.5+rd*(r+.5);
      const fl=Math.max(1,Math.round(1+R()*3+tall*(4+R()*22)*Math.max(.25,1-dist/7)));const type=fl>10?(R()<.65?2:3):[0,1,3][R()*3|0];const y=building(b,x,z,w,d,fl,type,R);addSolid(x,z,w,d,y)}}
  b.done(mats,g);
  // 가로등
  const inst=(geo,mat,list,f,sh=true)=>{const m=new T.InstancedMesh(geo,mat,Math.max(1,list.length)),o=new T.Object3D();m.count=list.length;list.forEach((l,i)=>{o.rotation.set(0,0,0);o.scale.set(1,1,1);f(o,l);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=sh;m.receiveShadow=true;m.frustumCulled=false;g.add(m);return m};
  const lampG=merge([[tube(.06,.1,6.5,0,3.25,0),'#3a3d40'],[block(.07,.07,2,0,6.45,.9),'#3a3d40'],[block(.24,.1,.6,0,6.4,1.8),'#55585a']]),vc=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.4});
  const setL=(o,l)=>{o.position.set(l[0],.15,l[1]);o.rotation.y=Math.atan2(l[2],l[3])};inst(lampG,vc,lamps,setL);inst(block(.2,.03,.5,0,6.34,1.8),new T.MeshBasicMaterial({color:night>.3?'#fff0cf':'#cfcfc8'}),lamps,setL,false);
  if(night>.3){const gt=canvasTex(128,128,(c)=>{const k=c.createRadialGradient(64,64,0,64,64,64);k.addColorStop(0,'rgba(255,205,130,.55)');k.addColorStop(1,'rgba(255,190,110,0)');c.fillStyle=k;c.fillRect(0,0,128,128)});inst(new T.PlaneGeometry(15,15).rotateX(-Math.PI/2).translate(0,.05,1.8),new T.MeshBasicMaterial({map:gt,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),lamps,setL,false)}
  // 나무
  const leaf=(r,x,y,z,sy=1)=>{const q=new T.IcosahedronGeometry(r,2),p=q.attributes.position;for(let i=0;i<p.count;i++){const s=1+.16*Math.sin(p.getX(i)*9+x)*Math.cos(p.getY(i)*8+z)+.1*Math.sin(p.getZ(i)*13);p.setXYZ(i,p.getX(i)*s,p.getY(i)*s*sy,p.getZ(i)*s)}const nn=q.attributes.normal;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i)/sy,p.getZ(i)).normalize();nn.setXYZ(i,v.x,v.y,v.z)}q.translate(x,y,z);return q},tl=[];const tt=B0.tree;
  if(tt=='broad')tl.push([tube(.09,.16,2.6,0,1.3,0),'#5b4330'],[leaf(1.25,0,3.5,0),'#48662f'],[leaf(.95,.8,3.1,.3),'#56763a'],[leaf(.9,-.7,3.2,-.4),'#3e5a2a'],[leaf(.8,.1,4.4,.2),'#648344']);
  if(tt=='pine'){tl.push([tube(.08,.16,1.6,0,.8,0),'#4b382a']);for(let i=0;i<5;i++)tl.push([new T.ConeGeometry(1.5-i*.27,1.5,11).translate(0,1.6+i*.8,0),i%2?'#2d4a3a':'#dfe7ea'])}
  if(tt=='cypress')tl.push([tube(.09,.13,1,0,.5,0),'#5b4330'],[leaf(.75,0,3.2,0,3.3),'#38522f']);
  if(tt=='palm'){for(let i=0;i<8;i++)tl.push([tube(.11,.14,.85,Math.sin(i*.22)*.35,.4+i*.8,0),'#80694c']);for(let i=0;i<9;i++)for(let k=0;k<4;k++){const a=i*.698,q=block(.38-.07*k,.03,.75,0,0,0).rotateX(-.35+k*.42).translate(0,[.12,.18,-.02,-.4][k],.35+k*.62).rotateY(a).translate(.34,6.4,0);tl.push([q,i%2?'#4f7a35':'#3e6a2d'])}}
  if(tt=='cactus')tl.push([tube(.2,.23,2.8,0,1.4,0),'#55753f'],[ball(.2,0,2.8,0),'#55753f'],[tube(.12,.12,.9,.62,1.9,0),'#55753f'],[ball(.12,.62,2.35,0),'#55753f'],[tube(.11,.11,.6,0,0,0).rotateZ(1.57).translate(.36,1.45,0),'#55753f'],[tube(.12,.12,.7,-.55,1.4,0),'#4a6837'],[ball(.12,-.55,1.75,0),'#4a6837'],[tube(.1,.1,.5,0,0,0).rotateZ(1.57).translate(-.3,1.05,0),'#4a6837']);
  inst(merge(tl),new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),trees,(o,l)=>{o.position.set(l[0],.15,l[1]);o.rotation.y=l[0]*3+l[1];o.scale.setScalar(l[2])});
  // 눈
  if(bi=='snow'){const p=[];for(let i=0;i<1800;i++)p.push(rand(-40,40),rand(0,30),rand(-40,40));const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));W.snow=new T.Points(q,new T.PointsMaterial({color:'#fff',size:.09,transparent:true,opacity:.85}));W.snow.frustumCulled=false;g.add(W.snow)}
  g.traverse(o=>{if(o.material&&o.material.isMeshStandardMaterial)o.material.envMapIntensity=o.material==mats.f2?1:.35});return W}
// 타이쿤 본거지 건물
function buildBiz(z){const b=new Builder(),R=mulberry(z.price),X0=0,g=.15,m={...W.mats};let h=3;
  if(z.fl){h=building(b,0,0,z.w,z.d,z.fl,z.id=='office'?2:1,R)}
  else if(z.id=='stall'){b.box('wood',0,g,0,z.w,1,z.d);for(const x of [-2.3,2.3])for(const y of [-1.3,1.3])b.box('metal',x,g,y,.08,2.6,.08);b.box('red',0,g+2.6,0,z.w+.6,.16,z.d+.7);for(let i=0;i<8;i++)b.box(i%2?'red':'glow',-2+i*.55,g+1,.4,.35,.25,.5);h=2.8}
  else if(z.id=='vend'){for(let i=0;i<4;i++){const x=-1.9+i*1.27;b.box(i%2?'red':'metal',x,g,0,1.1,2,1);b.box('glow',x-.12,g+.7,.51,.7,1.1,.03)}h=2.1}
  else if(z.id=='sign'){for(const x of [-3,3])b.box('metal',x,g,0,.3,6,.3);b.box('metal',0,g+5.2,0,9,4.4,.3);const t=canvasTex(1024,512,(c,w,h)=>{c.fillStyle='#ff4a2e';c.fillRect(0,0,w,h);c.fillStyle='#1b0703';c.font='140px "Black Han Sans",sans-serif';c.textAlign='center';c.fillText('어디서든',w/2,215);c.fillText('돈은 돈이다',w/2,385)});m.ad=new T.MeshBasicMaterial({map:t});b.box('ad',0,g+5.35,.18,8.6,4.1,.05,8.6,4.1);h=6}
  else{h=4.6;b.box('trim',0,g,-z.d/2+.2,z.w,h,.4);b.box('trim',-z.w/2+.2,g,0,.4,h,z.d);b.box('trim',z.w/2-.2,g,0,.4,h,z.d);b.box('trim',0,g+h,0,z.w+.5,.3,z.d+.5);b.box('red',0,g+h-1,z.d/2,z.w,1,.2);b.box('glow',0,g+h-.65,z.d/2+.1,z.w*.5,.3,.05);
    if(z.id=='wash')for(let i=0;i<9;i++)b.box(i%2?'red':'metal',-3.8+i*.95,g+1.2,z.d/2-.4,.5,2.4,.1);
    else if(z.id=='garage'){for(let i=0;i<9;i++)b.box('metal',0,g+i*.4,z.d/2-.2,z.w-.9,.36,.12)}
    else b.box('shop',0,g,z.d/2-.2,z.w-.8,h-1,.2,25.6,4)}
  const G=b.done(m);G.position.set(z.x,0,z.z);worldG.add(G);addSolid(z.x,z.z,z.w,z.d,h);return G}
