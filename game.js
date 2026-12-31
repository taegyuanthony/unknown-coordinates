// 게임 본편: 지구본, 플레이어, 시민, 경찰, 타이쿤, 상점
const $=i=>document.getElementById(i),fmt=n=>'$'+Math.floor(n).toLocaleString('ko-KR');
const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;
let quality=Math.min(devicePixelRatio||1,1.5);renderer.setPixelRatio(quality);
const isTouch=matchMedia('(pointer:coarse)').matches,scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.12,1600);let composer=null,ao=null,bloom=null;
function setupPost(){const rt=new T.WebGLRenderTarget(innerWidth,innerHeight,{type:T.HalfFloatType,samples:isTouch?0:4});composer=new T.EffectComposer(renderer,rt);composer.addPass(new T.RenderPass(scene,cam));if(!isTouch){ao=new T.GTAOPass(scene,cam,innerWidth,innerHeight);ao.updateGtaoMaterial({radius:.55,distanceExponent:1.4,thickness:1,scale:1.25,samples:12});ao.blendIntensity=.95;const ov=ao.overrideVisibility.bind(ao);ao.overrideVisibility=()=>{ov();scene.traverse(o=>{if(o.visible&&(o.userData.noAO||o.isSprite)){ao._visibilityCache.set(o,o.visible);o.visible=false}})};composer.addPass(ao)}bloom=new T.UnrealBloomPass(new T.Vector2(innerWidth/2,innerHeight/2),.22,.55,1.05);composer.addPass(bloom);composer.addPass(new T.OutputPass())}
function resize(){renderer.setSize(innerWidth,innerHeight,false);if(composer){composer.setPixelRatio(quality);composer.setSize(innerWidth,innerHeight)}cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();layoutGlobe()}
addEventListener('resize',resize);

/* ---------- 저장 ---------- */
const SAVE='unknown-coordinates-1',fresh=()=>({money:300,med:1,armor:0,weapons:['fist'],cars:[],biz:[],kills:0,bank:0});
let S=fresh();try{S={...S,...JSON.parse(localStorage.getItem(SAVE)||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}};

/* ---------- 소리 ---------- */
let AC,master,engine,siren;
function audio(){if(AC)return;try{AC=new (window.AudioContext||webkitAudioContext)();master=AC.createGain();master.gain.value=.35;master.connect(AC.destination);
  const nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.nb=nb;
  const osc=(type)=>{const o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter();f.frequency.value=700;o.type=type;g.gain.value=0;o.connect(f).connect(g).connect(master);o.start();return{o,g,f}};engine=osc('sawtooth');engine.f.frequency.value=320;siren=osc('triangle');siren.f.frequency.value=2000}catch(e){AC=null}}
function noise(vol,len,freq,type='lowpass'){if(!AC)return;const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter(),t=AC.currentTime;s.buffer=AC.nb;f.type=type;f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(freq*.2,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f).connect(g).connect(master);s.start(t,Math.random()*.4,len+.05)}
function tone(f,len,vol=.2,to){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(master);o.start();o.stop(t+len)}
const shotSound=(id,far=1)=>{const v=far;if(id=='shotgun'){noise(1.5*v,.45,1500);tone(90,.2,.6*v,35)}else if(id=='rifle'){noise(1*v,.25,3200);tone(130,.1,.4*v,45)}else if(id=='smg'){noise(.7*v,.13,3500)}else{noise(1*v,.22,2600);tone(150,.09,.4*v,50)}};

/* ---------- 지구본 ---------- */
const space=new T.Scene(),gcam=new T.PerspectiveCamera(35,1,.01,100),tilt=new T.Group(),globe=new T.Group();space.add(tilt);tilt.add(globe);space.background=new T.Color('#120d0c');
let mode='title',fly=null,dots=[];
function latLon(lat,lon,r=1){const u=(lon+180)/360*Math.PI*2,f=(90-lat)*Math.PI/180;return V(-Math.cos(u)*Math.sin(f)*r,Math.cos(f)*r,Math.sin(u)*Math.sin(f)*r)}
{ const tex=canvasTex(2048,1024,(c,w,h)=>{const k=c.createLinearGradient(0,0,0,h);k.addColorStop(0,'#2b6f7a');k.addColorStop(.5,'#14606b');k.addColorStop(1,'#1f5560');c.fillStyle=k;c.fillRect(0,0,w,h);
    const path=l=>{c.beginPath();for(let i=0;i<l.length;i+=2){const x=(l[i]+180)/360*w,y=(90-l[i+1])/180*h;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath()};c.lineJoin='round';
    for(const l of LAND){path(l);c.strokeStyle='#4f9a98';c.lineWidth=16;c.stroke()}
    const L=document.createElement('canvas');L.width=w;L.height=h;const g=L.getContext('2d'),q=c;for(const l of LAND){g.beginPath();for(let i=0;i<l.length;i+=2){const x=(l[i]+180)/360*w,y=(90-l[i+1])/180*h;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();g.fillStyle='#fff';g.fill();g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#fff';g.stroke()}
    g.globalCompositeOperation='source-atop';const b=g.createLinearGradient(0,0,0,h);[[0,'#f3f5f5'],[.13,'#e4e8e4'],[.2,'#76876a'],[.3,'#76854f'],[.37,'#b99c63'],[.43,'#c4a367'],[.48,'#55763c'],[.56,'#4a7038'],[.63,'#a68e55'],[.7,'#8d8a55'],[.8,'#8b9a86'],[.86,'#f3f5f5']].forEach(s=>b.addColorStop(...s));g.fillStyle=b;g.fillRect(0,0,w,h);
    for(let i=0;i<5000;i++){g.fillStyle=`rgba(${Math.random()<.5?'30,40,10':'255,240,200'},${Math.random()*.1})`;g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,rand(3,26),rand(2,9),rand(3),0,7);g.fill()}c.drawImage(L,0,0)});
  globe.add(new T.Mesh(new T.SphereGeometry(1,96,64),new T.MeshStandardMaterial({map:tex,roughness:.7})));
  const cl=canvasTex(1024,512,(c,w,h)=>{for(let i=0;i<260;i++){const x=Math.random()*w,y=h*(.12+Math.random()*.76);for(let k=0;k<12;k++){c.fillStyle='rgba(255,255,255,.07)';const X=x+rand(-45,45),Y=y+rand(-9,9),a=rand(8,34),b=rand(3,9);for(const o of [0,-w,w]){c.beginPath();c.ellipse(X+o,Y,a,b,.1,0,7);c.fill()}}}});
  globe.clouds=new T.Mesh(new T.SphereGeometry(1.018,64,48),new T.MeshStandardMaterial({map:cl,transparent:true,depthWrite:false}));globe.add(globe.clouds);
  tilt.add(new T.Mesh(new T.SphereGeometry(1.13,64,48),new T.ShaderMaterial({side:T.BackSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexShader:'varying vec3 n,p;void main(){n=normalize(normalMatrix*normal);p=normalize((modelViewMatrix*vec4(position,1.)).xyz);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 n,p;void main(){float f=pow(clamp(dot(n,p)*1.9,0.,1.),3.);gl_FragColor=vec4(.45,.85,.85,1.)*f*.75;}'})));
  const sl=new T.DirectionalLight('#fff3df',4);sl.position.set(3,2,4);space.add(sl,new T.AmbientLight('#8fb3c0',.7));
  SPOTS.forEach((s,i)=>{const m=new T.Mesh(new T.SphereGeometry(.012,10,8),new T.MeshBasicMaterial({color:'#ff4a2e'}));m.position.copy(latLon(s[2],s[3],1.005));m.i=i;globe.add(m);dots.push(m)});
  const st=[];for(let i=0;i<900;i++){const v=V(rand(-1,1),rand(-1,1),rand(-1,1)).normalize().multiplyScalar(40);st.push(v.x,v.y,v.z)}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(st,3));space.add(new T.Points(sg,new T.PointsMaterial({color:'#f4ede2',size:.09,transparent:true,opacity:.7})));
  tilt.rotation.x=.45;globe.rotation.y=.8}
function layoutGlobe(){gcam.aspect=innerWidth/innerHeight;const wide=gcam.aspect>1.05;gcam.position.set(0,0,wide?4.3:6.2);gcam.setViewOffset(innerWidth,innerHeight,wide?-innerWidth*.2:0,wide?0:innerHeight*.2,innerWidth,innerHeight);gcam.updateProjectionMatrix()}
function flyTo(i){if(mode!='title'||!ready)return;audio();const s=SPOTS[i],A0=(s[3]+180)/360*Math.PI*2;let ry=Math.PI/2-A0;const cur=globe.rotation.y;ry+=Math.ceil((cur-ry)/(2*Math.PI)+.6)*2*Math.PI;fly={t:0,i,ry,y0:cur,x0:tilt.rotation.x,rx:s[2]*Math.PI/180,z0:gcam.position.z};mode='fly';$('pick').textContent=`${s[0]}, ${s[1]}로 떨어지는 중`;$('title').classList.add('fly')}
const rc=new T.Raycaster();
$('view').addEventListener('click',e=>{if(mode!='title')return;rc.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),gcam);const h=rc.intersectObject(globe.children[0])[0];if(!h)return;let b=0,bd=9;dots.forEach((d,i)=>{const q=d.getWorldPosition(V()).distanceTo(h.point);if(q<bd){bd=q;b=i}});lockTry();flyTo(b)});
$('goRandom').onclick=()=>{lockTry();flyTo(Math.random()*SPOTS.length|0)};
$('wipe').onclick=()=>{S=fresh();save();$('pick').textContent='저장 기록을 지웠습니다. 300달러로 새로 시작합니다.'};

/* ---------- 월드 상태 ---------- */
const crowd=new Crowd(scene),hemi=new T.HemisphereLight('#fff','#777',1),sun=new T.DirectionalLight('#fff',3),spot=new T.SpotLight('#fff1d6',0,60,.55,.6,1.2),flash=new T.PointLight('#ffc36b',0,14,1.6);
sun.castShadow=true;sun.shadow.mapSize.set(isTouch?2048:4096,isTouch?2048:4096);Object.assign(sun.shadow.camera,{left:-62,right:62,top:62,bottom:-62,near:1,far:330});sun.shadow.bias=-.0003;sun.shadow.normalBias=.04;
scene.add(hemi,sun,sun.target,spot,spot.target,flash);const inLight=new T.PointLight('#ffe3bd',0,16,1.3);scene.add(inLight);const plamps=[0,1,2,3].map(()=>{const l=new T.PointLight('#ffcf8f',0,22,1.5);scene.add(l);return l});
let P,people=[],cars=[],cash=[],marks=[],pads=[],wanted=null,time=0,yaw=0,pitch=-.12,car=null,ammo={},reload=0,cool=0,hurtT=0,income=0,shake=0,paused=false,dead=false,env=null,policeT=0,collectPad=null;
const keys={},mouse={l:false,r:false};

function startWorld(i){
  for(const c of cars)scene.remove(c.g);for(const c of people)releaseMesh(c);cars=[];people=[];cash=[];marks=[];wanted=null;car=null;pads.forEach(p=>scene.remove(p.g));pads=[];
  buildWorld(scene,SPOTS[i]);const d=W.day,n=W.night;
  sun.color.set('#fff0da').lerp(new T.Color('#ff9a5a'),d>0&&d<.8?.5*(1-d):0);const sk=W.skyName;if(sk=='night')sun.color.set('#9db4e6');sun.intensity={night:1.2,sunset:2.9,overcast:1.5}[sk]||4.3;if(sk=='sunset')sun.color.set('#ffb27a');hemi.color.copy(W.hor).lerp(WHITE,.5);hemi.groundColor.set(W.B.soil).multiplyScalar(.7);hemi.intensity={night:1.15,sunset:.9,overcast:1.25}[sk]||.85;renderer.toneMappingExposure={night:1.25,sunset:1.1}[sk]||1;if(bloom)bloom.strength=sk=='night'?.4:.2;
  const pm=new T.PMREMGenerator(renderer),es=new T.Scene(),sc2=W.sky.clone();sc2.material=W.sky.material.clone();sc2.material.color.multiplyScalar(1.25);es.add(sc2);if(env)env.dispose();env=pm.fromScene(es,0,.1,1400).texture;scene.environment=env;pm.dispose();
  P=makePerson('player',0,21);P.yaw=yaw=Math.PI;pitch=-.12;P.hp=100;people.push(P);dead=false;
  for(let k=0;k<30;k++)spawnPed(true);for(let k=0;k<16;k++)spawnTraffic(true);
  S.biz.forEach(id=>buildBiz(BIZ.find(b=>b.id==id)));if(S.biz.includes('garage'))parkGarage();makePads();calcIncome();stock();
  $('placeName').textContent=`${SPOTS[i][0]}, ${SPOTS[i][1]}`;const f=(v,a,b)=>Math.abs(v).toFixed(2)+'° '+(v>=0?a:b);
  $('placeCoord').textContent=`${f(W.spot[2],'N','S')}  ${f(W.spot[3],'E','W')}`;
  $('hud').hidden=false;$('title').hidden=true;if(isTouch)$('touch').hidden=false;mode='play';toast(S.biz.length?`${SPOTS[i][0]}에 도착했다`:'앞의 아이템을 줍고, 뒤쪽 총포상과 자동차 매장에서 총과 차를 사라')}
function pedCorner(p){const [i,j]=p.blk;return[(i-4)*PITCH+p.cx*26+p.off,(j-4)*PITCH+p.cz*26+p.off]}
function spawnPed(init){for(let t=0;t<30;t++){const i=Math.random()*N|0,j=Math.random()*N|0,cx=choose([-1,1]),cz=choose([-1,1]),k=rand(-24,24),along=Math.random()<.5,x=(i-4)*PITCH+(along?k:cx*26),z=(j-4)*PITCH+(along?cz*26:k),d=Math.hypot(x-P.pos.x,z-P.pos.z);if(d<(init?12:45)||d>120)continue;
  const p=makePerson('ped',x,z);p.blk=[i,j];p.cx=cx;p.cz=cz;p.off=rand(-1,1);p.walk=rand(1.1,1.7);p.brave=Math.random()<.12;people.push(p);return}}
const GAR=BIZ.find(b=>b.id=='garage');function parkGarage(roll){const t=S.cars.includes('sport')?'sport':S.cars.includes('truck')&&!roll?'truck':'sedan';const old=cars.find(c=>c.owned===t);if(old&&old!=car)removeCar(old);const v=makeCar(scene,t,GAR.x+.6,GAR.z-.6,0,{sedan:'#20344f',truck:'#7c2b1f',sport:'#e0401f'}[t],'owned');v.owned=t;cars.push(v);if(roll)v.roll=1.5;return v}
const PCOL=['#8f1f1c','#c9ccce','#1d2a3f','#e9e6df','#2b2d30','#5d6d63','#a8692a','#6c7f8f'];
function spawnTraffic(init){const s=roadSpawn(P.pos.x,P.pos.z,init?25:80,190);if(!s||cars.some(c=>Math.hypot(c.pos.x-s.x,c.pos.z-s.z)<12))return;const v=makeCar(scene,choose(['mini','sedan','sedan','truck','sport']),s.x,s.z,s.yaw,Math.random()<.4?W.CT[10]:choose(PCOL),'traffic');v.way=s.way;v.cruise=rand(8,12);cars.push(v)}
function removeCar(v){scene.remove(v.g);cars.splice(cars.indexOf(v),1)}

/* ---------- 타이쿤 ---------- */
function label(text,sub,col){const t=canvasTex(512,192,(c,w)=>{c.textAlign='center';c.lineWidth=10;c.strokeStyle='#120d0c';c.lineJoin='round';c.font='64px "Black Han Sans","Malgun Gothic",sans-serif';c.strokeText(text,w/2,76);c.fillStyle='#fff';c.fillText(text,w/2,76);c.font='700 46px "IBM Plex Sans KR","Malgun Gothic",sans-serif';c.strokeText(sub,w/2,145);c.fillStyle=col;c.fillText(sub,w/2,145)});const s=new T.Sprite(new T.SpriteMaterial({map:t,fog:false,toneMapped:false}));s.scale.set(4,1.5,1);s.position.y=2.6;return s}
function pad(x,z,col,text,sub){const g=new T.Group();g.position.set(x,.17,z);const a=new T.Mesh(new T.CylinderGeometry(1.25,1.35,.08,36),new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.55}));const b=new T.Mesh(new T.CylinderGeometry(1.2,1.2,1.2,36,1,true),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false}));b.position.y=.6;g.add(a,b,label(text,sub,col));scene.add(g);return{x,z,g}}
function makePads(){pads.forEach(p=>scene.remove(p.g));pads=[];collectPad=pad(4,16,'#a5e27a','금고',S.biz.length?'올라가면 수익 수령':'첫 사업부터 시작');pads.push(collectPad);
  BIZ.filter(b=>!S.biz.includes(b.id)).slice(0,3).forEach(b=>pads.push(Object.assign(pad(b.pad[0],b.pad[1],'#ffb199',b.name,`${fmt(b.price)}  ${b.inc?'초당 +'+fmt(b.inc):b.note}`),{b})))}
const calcIncome=()=>{income=BIZ.reduce((s,b)=>s+(S.biz.includes(b.id)?b.inc:0),0)*(S.biz.includes('sign')?2:1)};
function buy(b){if(S.money<b.price){if(time-(b.nag||0)>3){b.nag=time;toast(`${b.name}까지 ${fmt(b.price-S.money)} 부족`)}return}
  S.money-=b.price;S.biz.push(b.id);calcIncome();const g=buildBiz(b);g.scale.y=.01;g.grow=time;marks.push({t:1e9,tick(){const k=Math.min(1,(time-g.grow)/.7);g.scale.y=1-(1-k)**3+.01;if(k>=1){g.scale.y=1;this.t=0}}});
  for(const c of [...people,...cars.map(v=>v)])if(!c.dead)pushOut(c.pos,1);makePads();save();if(b.id=='armory'||b.id=='garage')relabel();tone(520,.12,.3);setTimeout(()=>tone(780,.25,.3),110);noise(.5,.5,500);toast(`${b.name} 완공${b.note?', '+b.note:''}`);if(b.id=='garage'){if(!S.cars.includes('sedan'))S.cars.push('sedan');save();setTimeout(()=>{parkGarage(true);shotSoundCar();toast('차고에서 새 차가 나왔다. E로 타라')},900)}}
const shotSoundCar=()=>{noise(.5,.8,260);tone(70,.9,.3,120)};

/* ---------- 전투 ---------- */
let toastT=0;function toast(t){$('toast').textContent=t;$('toast').classList.add('on');toastT=3}
const PMAX=500,pg=new T.InstancedMesh(new T.SphereGeometry(.017,5,4),new T.MeshStandardMaterial({roughness:.6}),PMAX);pg.setColorAt(0,WHITE);pg.frustumCulled=false;scene.add(pg);let parts=[];
function burst(p,n,col,spd,dir){for(let i=0;i<n&&parts.length<PMAX;i++)parts.push({p:p.clone(),v:V(rand(-1,1),rand(-.2,1.2),rand(-1,1)).multiplyScalar(spd*rand(.3,1)).addScaledVector(dir||V(),spd*.8),t:rand(.3,.8),col})}
const BLOOD=new T.Color('#6d0c0a'),DUST=new T.Color('#a39a8c'),SPARK=new T.Color('#ffd27a');
const tracers=[...Array(16)].map(()=>{const m=new T.Mesh(new T.CylinderGeometry(.012,.012,1,5).rotateX(Math.PI/2).translate(0,0,.5),new T.MeshBasicMaterial({color:'#ffe2a6',transparent:true}));m.visible=false;m.t=0;scene.add(m);return m});let trI=0;
function tracer(a,b){const m=tracers[trI++%16];m.position.copy(a);m.lookAt(b);m.scale.z=a.distanceTo(b);m.visible=true;m.t=.06}
const cashM=new T.InstancedMesh(merge([[block(.32,.07,.15),'#5f8f4a'],[block(.07,.075,.155),'#efe6c8']]),new T.MeshStandardMaterial({vertexColors:true,roughness:.8,emissive:'#2c5a1c',emissiveIntensity:.5}),120);cashM.frustumCulled=false;cashM.castShadow=true;scene.add(cashM);
const cut=k=>S.biz.includes(k)?.8:1,wPrice=w=>Math.round(w.price*cut('armory')),cPrice=c=>Math.round(c.price*cut('garage'));
const stainM=new T.InstancedMesh(new T.CircleGeometry(.55,20).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:'#3d0806',roughness:.35,transparent:true,opacity:.75,depthWrite:false}),60);stainM.frustumCulled=false;scene.add(stainM);
function crime(h){if(!wanted){wanted={heat:0,t:30};policeT=1.2;toast('신고가 들어갔다. 30초만 버티면 경찰이 철수한다')}wanted.heat+=h;wanted.t=30;for(const p of people)if(p.kind=='ped'&&!p.dead&&p.pos.distanceTo(P.pos)<35&&!p.fight)p.fear=12}
const starsOf=()=>wanted?clamp(1+Math.floor(wanted.heat/3),1,5):0;
function hurt(c,dmg,vel,byP,hit=NECK){if(c.dead)return;if(c==P&&S.armor>0){const a=Math.min(S.armor,dmg*.7);S.armor-=a;dmg-=a}c.hp-=dmg;if(c==P){hurtT=1;P.lastHit=time;noise(.4,.12,500);shake=.4;if(c.hp<=0)die(vel);return}
  if(byP){crime(c.kind=='cop'?1.3:.6);if(c.brave&&!c.fear)c.fight=true;else c.fear=14;$('cross').classList.add('hit');setTimeout(()=>$('cross').classList.remove('hit'),120)}
  if(c.hp<=0){startRagdoll(c,vel,hit);c.gone=30;c.stain=2;if(byP){S.kills++;crime(c.kind=='cop'?1.6:.9)}const m=c.kind=='cop'?rand(60,140):rand(15,70);cash.push({p:c.pos.clone().add(V(rand(-.7,.7),0,rand(-.7,.7))),v:Math.round(m),t:60})}}
function die(vel){if(dead)return;dead=true;if(car)exitCar();startRagdoll(P,vel||V(),NECK);const loss=Math.floor(S.money*.1);S.money-=loss;save();if(wanted)wanted.t=Math.min(wanted.t,6);setTimeout(()=>{$('deadText').textContent=`병원비로 ${fmt(loss)}를 냈다. 사업과 무기는 그대로 남는다.`;$('dead').hidden=false;unlock()},2300)}
function rayPeople(o,d,max,skip){let best=null;const w=V();for(const c of people){if(c==skip||c.dead)continue;if(c==P&&car)continue;w.subVectors(c.pos,o);const al=w.dot(d);if(al<-2||al>max+2)continue;
    for(const [a,r,part] of [[HEAD,.16,HEAD],[NECK,.2,NECK],[PEL,.22,PEL],[KL,.12,KL],[KR,.12,KR],[FL,.1,FL],[FR,.1,FR],[-1,.23,NECK]]){const p=a<0?Q.addVectors(c.pts[NECK],c.pts[PEL]).multiplyScalar(.5):c.pts[a];w.subVectors(p,o);const t=w.dot(d);if(t<0||t>max)continue;const q=w.lengthSq()-t*t;if(q<r*r){const tt=t-Math.sqrt(r*r-q);if(!best||tt<best.t)best={t:tt,c,part}}}}return best}
function rayCars(o,d,max,skip){let t=max,hit=null;const lo=V(),ld=V();for(const v of cars){if(v==skip)continue;const s=Math.sin(-v.yaw),c=Math.cos(-v.yaw),x=o.x-v.pos.x,z=o.z-v.pos.z;lo.set(c*x+s*z,o.y-v.pos.y,-s*x+c*z);ld.set(c*d.x+s*d.z,d.y,-s*d.x+c*d.z);const k=rayBox(lo,ld,-v.c.W/2,.2,-v.c.L/2,v.c.W/2,v.c.H,v.c.L/2);if(k<t){t=k;hit=v}}return{t,v:hit}}
function trace(o,d,max,shooter){let w=rayWorld(o,d,max);const v=rayCars(o,d,w,null);w=Math.min(w,v.t);const h=rayPeople(o,d,w,shooter);return h?{...h,person:true}:{t:w,car:v.v&&v.t<=w?v.v:null,hit:w<max}}
const camDir=()=>V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
function impact(o,d,h,dmg,byP,shooter){const e=o.clone().addScaledVector(d,h.t);if(h.person){burst(e,7,BLOOD,1.6,d);hurt(h.c,dmg*(h.part==HEAD?2.6:h.part>=PL?.6:1),d.clone().multiplyScalar(2.6),byP,h.part)}else if(h.hit)burst(e.addScaledVector(d,-.03),h.car?6:4,h.car?SPARK:DUST,2);return e}
function attack(){const w=WEAPONS[P.weapon];if(cool>0||reload>0||dead||car)return;P.yaw=yaw;P.aimT=1.4;
  if(!w.mag){cool=w.rate;P.act=1;P.side^=1;noise(.25,.12,900,'bandpass');setTimeout(()=>{if(dead)return;const f=V(Math.sin(yaw),0,Math.cos(yaw));let b=null,bd=w.range;for(const c of people){if(c==P||c.dead)continue;Q.subVectors(c.pos,P.pos);Q.y=0;const d=Q.length();if(d<bd&&(d<.6||Q.dot(f)/d>.55)){bd=d;b=c}}if(b){noise(.7,.12,420);tone(110,.1,.4,50);shake=.15;burst(b.pts[HEAD],w.id=='bat'?6:2,BLOOD,1.2,f);b.stag=.35;b.push=f.clone().multiplyScalar(w.id=='bat'?3.5:2);hurt(b,w.dmg,f.multiplyScalar(w.id=='bat'?3.2:2).setY(.7),true,HEAD)}},w.id=='bat'?260:200);return}
  if((ammo[w.id]??w.mag)<=0){startReload();return}
  ammo[w.id]=(ammo[w.id]??w.mag)-1;cool=w.rate;P.recoil=1;P.aim=1;shotSound(w.id);shake=Math.max(shake,w.id=='shotgun'?.35:.12);pitch=clamp(pitch+(w.id=='shotgun'?.03:.006),-1.2,1.1);
  const o=cam.position.clone(),base=camDir(),skip=Math.max(0,Q.subVectors(P.pts[NECK],o).dot(base));const mz=(P.muzzle||P.pts[HR]).clone();flash.position.copy(mz);flash.intensity=25;
  o.addScaledVector(base,skip);for(let i=0;i<(w.pellets||1);i++){const s=w.spread*(mouse.r?.45:1),d=base.clone().add(V(rand(-s,s),rand(-s,s),rand(-s,s))).normalize();const h=trace(o,d,w.range,P),aim=o.clone().addScaledVector(d,h.t);
    const d2=aim.clone().sub(mz),l=d2.length();d2.normalize();let h2=l>.5?trace(mz,d2,l-.05,P):h;if(l>.5&&!h2.person&&!h2.hit)h2={...h,t:l};if(h2.person&&h.person&&h2.c==h.c)h2.part=h.part;tracer(mz,impact(l>.5?mz:o,l>.5?d2:d,h2,w.dmg,true))}
  for(const p of people)if(p.kind=='ped'&&!p.dead&&!p.fight&&p.pos.distanceTo(P.pos)<40)p.fear=9;if(ammo[w.id]<=0)startReload()}
function startReload(){const w=WEAPONS[P.weapon];if(!w.mag||reload>0||(ammo[w.id]??w.mag)>=w.mag)return;reload=w.id=='shotgun'?1.8:1.4;noise(.3,.06,3000,'highpass');setTimeout(()=>noise(.3,.06,2500,'highpass'),900)}
function setWeapon(i){if(i<0||i>=WEAPONS.length||!S.weapons.includes(WEAPONS[i].id)||reload>0)return;P.weapon=i;P.act=0;cool=.2;hudWeapon()}
function cycle(d){let i=P.weapon;do i=(i+d+WEAPONS.length)%WEAPONS.length;while(!S.weapons.includes(WEAPONS[i].id));setWeapon(i)}
function hudWeapon(){const w=WEAPONS[P.weapon];$('weapon').textContent=car?`${car.c.name}  ${Math.abs(car.spd*3.6)|0} km/h`:w.mag?(reload>0?`${w.name}  재장전 중`:`${w.name}  ${ammo[w.id]??w.mag} / ${w.mag}`):w.name}

/* ---------- 차 타기 ---------- */
/* 건물 안: 계산대, 엘리베이터 */
const near=(l,r,y)=>l.find(q=>Math.hypot(q.x-P.pos.x,q.z-P.pos.z)<r&&(y==null||Math.abs(y(q)-P.pos.y)<1.2)),fade=f=>{$('fade').style.opacity=1;setTimeout(()=>{f();$('fade').style.opacity=0},240)};
function buyW(w){if(S.weapons.includes(w.id)){if(!car){reload=0;setWeapon(WEAPONS.indexOf(w))}return true}if(S.money<wPrice(w)){toast(`${w.name}: ${fmt(wPrice(w)-S.money)} 부족`);return false}S.money-=wPrice(w);S.weapons.push(w.id);tone(620,.15,.3);if(!car){reload=0;setWeapon(WEAPONS.indexOf(w))}save();toast(`${w.name}을(를) 샀다`);return true}
function buyC(id){const c=CARS[id];if(!S.cars.includes(id)){if(S.money<cPrice(c)){toast(`${c.name}: ${fmt(cPrice(c)-S.money)} 부족`);return false}S.money-=cPrice(c);S.cars.push(id);tone(620,.15,.3);save()}deliver(id);return true}
function buyI(id){const o=ITEMS[id];if(id=='armor'&&S.armor>=100){toast('이미 새 방탄조끼를 입고 있다');return false}if(S.money<o.price){toast(`${o.name}: ${fmt(o.price-S.money)} 부족`);return false}S.money-=o.price;if(id=='med')S.med++;else S.armor=100;tone(620,.15,.3);save();toast(`${o.name}을(를) 샀다`);return true}
function useMed(){if(dead||S.med<1||P.hp>=100){toast(S.med<1?'구급상자가 없다':'체력이 가득하다');return}S.med--;P.hp=Math.min(100,P.hp+60);tone(520,.2,.25,900);save();toast('체력을 회복했다')}
const PGEO={med:merge([[block(.5,.34,.2),'#f1efe9'],[block(.3,.08,.21),'#cf2a1c'],[block(.08,.26,.21),'#cf2a1c'],[block(.18,.05,.05,0,.2,0),'#333']]),armor:merge([[block(.44,.5,.2),'#26303a'],[block(.1,.16,.18,.14,.32,0),'#26303a'],[block(.1,.16,.18,-.14,.32,0),'#26303a'],[block(.3,.1,.21,0,-.08,0),'#46525e']]),cash:merge([[block(.46,.3,.16),'#5b4027'],[block(.5,.04,.18,0,.05,0),'#c9a13c'],[block(.16,.05,.05,0,.19,0),'#2a1c10']])},PMAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,emissive:'#ffffff',emissiveIntensity:.06});
let picks=[],props=[];
function stock(){props.forEach(o=>scene.remove(o));props=[];picks=[];const add=o=>{scene.add(o);props.push(o);return o};
  for(const d of displays){if(d.kind=='c'){const v=makeCar(scene,d.id,d.x,d.z,.6,{mini:'#d9b13b',sedan:'#20344f',truck:'#7c2b1f',sport:'#e0401f'}[d.id],'show');v.pos.y=d.y;syncCar(v,0);props.push(v.g)}
    else if(d.kind=='i'){const m=add(new T.Mesh(PGEO[d.id],PMAT));m.position.set(d.x,d.y,d.z);m.rotation.y=Math.PI}
    else{const m=add(new T.Mesh(PARTS[d.id],PMAT));m.position.set(d.x-.2,d.y,d.z);m.rotation.y=Math.PI/2;m.scale.setScalar(1.25)}
    const o=d.kind=='c'?CARS[d.id]:d.kind=='w'?WEAPONS.find(w=>w.id==d.id):ITEMS[d.id],own=d.kind=='w'?S.weapons.includes(d.id):d.kind=='c'&&S.cars.includes(d.id),pr=d.kind=='w'?wPrice(o):d.kind=='c'?cPrice(o):o.price,l=add(label(o.name,own?'보유 중':fmt(pr),'#a5e27a')),k=d.kind=='c'?1:.38;l.scale.multiplyScalar(k);l.position.set(d.x,d.kind=='c'?2.9:d.y+.62,d.z)}
  for(const [t,s,x,y] of [['총포상','총과 아이템',-14,7],['자동차 매장','차 사는 곳',12.5,7]]){const l=add(label(t,s,'#ffb199'));l.scale.multiplyScalar(2);l.material.depthTest=false;l.position.set(x,y,49)}
  const T0=['med','cash','bat','cash','med','armor','cash','pistol'],put=(t,x,z)=>{const m=add(new T.Mesh(PGEO[t]||PARTS[t],PMAT)),r=new T.Mesh(new T.RingGeometry(.42,.52,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:t=='cash'?'#a5e27a':t=='med'?'#ff6a50':'#7fc4ff',transparent:true,opacity:.8}));r.userData.noAO=true;add(r);r.position.set(x,.2,z);picks.push({t,x,z,m,r,off:0})};
  put('bat',-2,16);put('med',0,14.5);put('cash',-4,14.5);for(let i=0;i<44;i++){const a=(Math.random()*N|0)-4,b=(Math.random()*N|0)-4,k=rand(-23,23),h=Math.random()<.5,s=choose([-24.6,24.6]);put(T0[i%8],a*PITCH+(h?k:s),b*PITCH+(h?s:k))}}
function pickups(dt){for(const p of picks){if(p.off>time){p.m.visible=p.r.visible=false;continue}const d=Math.hypot(p.x-P.pos.x,p.z-P.pos.z);p.m.visible=p.r.visible=d<90;if(d>90)continue;p.m.position.set(p.x,.75+Math.sin(time*2.4+p.x)*.08,p.z);p.m.rotation.y=time*1.5;
  if(d<1.2&&!car&&!dead&&P.pos.y<1.5){p.off=time+75;tone(880,.08,.2);setTimeout(()=>tone(1320,.12,.2),60);if(p.t=='med'){S.med++;toast('구급상자 획득. H로 사용')}else if(p.t=='armor'){S.armor=100;toast('방탄조끼를 입었다')}else if(p.t=='cash'){const v=Math.round(rand(30,120));S.money+=v;toast(`돈가방 +${fmt(v)}`)}else if(S.weapons.includes(p.t)){S.money+=25;toast('이미 있는 무기라 $25에 팔았다')}else{S.weapons.push(p.t);reload=0;setWeapon(WEAPONS.findIndex(w=>w.id==p.t));toast(`${WEAPONS[P.weapon].name} 획득`)}save()}}}
function place(){if(car||dead)return null;const ds=displays.filter(d=>P.pos.y<1.5&&Math.hypot(d.x-P.pos.x,d.z-P.pos.z)<(d.kind=='c'?4:1.75)).sort((a,b)=>Math.hypot(a.x-P.pos.x,a.z-P.pos.z)-Math.hypot(b.x-P.pos.x,b.z-P.pos.z))[0];
  if(ds){const o=ds.kind=='c'?CARS[ds.id]:ds.kind=='w'?WEAPONS.find(w=>w.id==ds.id):ITEMS[ds.id],own=ds.kind=='w'?S.weapons.includes(ds.id):ds.kind=='c'&&S.cars.includes(ds.id),pr=ds.kind=='w'?wPrice(o):ds.kind=='c'?cPrice(o):o.price;return{t:own?`${o.name} ${ds.kind=='c'?'부르기':'들기'}`:`${o.name} 사기 ${fmt(pr)}`,f(){const ok=ds.kind=='w'?buyW(o):ds.kind=='c'?buyC(ds.id):buyI(ds.id);if(ok&&!own&&ds.kind!='i')relabel()}}}
  const mine=near(registers.filter(r=>r.own),1.7,()=>.15);if(mine)return{t:`내 가게: 수익 받기 ${fmt(S.bank)}`,f(){const m=Math.floor(S.bank);S.money+=m;S.bank-=m;tone(990,.1,.2);toast(`내 가게에서 +${fmt(m)}`);save()}};
  let q=near(registers.filter(r=>!r.own),1.7,()=>.15);if(q&&!(q.used>time))return{t:'계산대 털기',f(){q.used=time+90;S.money+=q.cash;crime(2);toast(`계산대에서 +${fmt(q.cash)}`);tone(1100,.15,.25);save()}};
  q=near(lifts,1.3,()=>.15);if(q)return{t:'엘리베이터로 옥상 가기',f(){fade(()=>{P.pos.set(q.rx,q.y,q.rz);P.spd=0;tone(660,.3,.2)})}};q=lifts.find(l=>Math.hypot(l.rx-P.pos.x,l.rz-P.pos.z)<1.6&&Math.abs(l.y-P.pos.y)<1.5);if(q)return{t:'엘리베이터로 내려가기',f(){fade(()=>{P.pos.set(q.x,.15,q.z);P.spd=0;tone(520,.3,.2)})}};return null}
function relabel(){const keep=picks.map(p=>[p.x,p.z,p.off]);stock();picks.forEach((p,i)=>{if(i<3)p.off=keep[i][2]})}
function useKey(){if(car){exitCar();return}const p=place();p?p.f():enterCar()}
function clerks(){for(const r of registers){const d=Math.hypot(r.x-P.pos.x,r.z-P.pos.z);if(d<26&&!r.staff){r.staff=true;const p=makePerson('ped',r.cx,r.cz);p.pos.y=.15;p.yaw=p.py=r.yaw;p.still=true;p.walk=1.3;p.blk=[4,4];p.cx=p.cz=1;p.off=0;people.push(p)}else if(d>140)r.staff=false}}
function nearCar(){let b=null,bd=3.6;for(const v of cars){const d=Math.hypot(v.pos.x-P.pos.x,v.pos.z-P.pos.z);if(d<bd){bd=d;b=v}}return b}
function enterCar(){const v=nearCar();if(!v||dead)return;noise(.4,.12,350);if(v.role=='traffic'||(v.role=='police'&&!v.empty)){if(v.role=='traffic'){const p=makePerson('ped',v.pos.x+Math.cos(v.yaw)*1.9,v.pos.z-Math.sin(v.yaw)*1.9);pushOut(p.pos,.3,1.7);p.blk=[4,4];p.cx=p.cz=1;p.off=0;p.walk=1.4;p.fear=14;people.push(p)}else officers(v);crime(v.role=='police'?2:1);toast('차를 훔쳤다')}v.role='player';v.way=null;car=v;P.weaponHeld=P.weapon}
function exitCar(){const v=car;car=null;for(const s of [1,-1]){P.pos.set(v.pos.x+Math.cos(v.yaw)*s*(v.c.W/2+.5),0,v.pos.z-Math.sin(v.yaw)*s*(v.c.W/2+.5));if(!pushOut(P.pos,.3,1.7))break}P.pos.y=groundH(P.pos.x,P.pos.z);P.vy=0;P.yaw=v.yaw;v.role=v.owned?'owned':'parked';noise(.4,.12,350);hudWeapon()}
function deliver(type,color){const old=cars.find(c=>c.owned===type&&c!=car);if(old)removeCar(old);let b=null,bd=1e9;for(let i=0;i<=N;i++)for(let k=-HALF+14;k<HALF;k+=9)for(const [x,z,y] of [[nodeX(i)+3.7,k,Math.PI],[k,nodeX(i)+3.7,Math.PI/2]]){if(roadDist(y==Math.PI?z:x)<13)continue;const d=Math.hypot(x-P.pos.x,z-P.pos.z);if(d>4&&d<bd&&!cars.some(c=>Math.hypot(c.pos.x-x,c.pos.z-z)<6)){bd=d;b=[x,z,y]}}
  const v=makeCar(scene,type,b[0],b[1],b[2],color||{mini:'#d9b13b',sedan:'#20344f',truck:'#7c2b1f',sport:'#e0401f'}[type],'owned');v.owned=type;cars.push(v);toast(`${CARS[type].name}가 가까운 길에 도착했다`)}

/* ---------- 경찰 ---------- */
function officers(v){if(v.empty)return;v.empty=true;for(const s of [1,-1]){const p=makePerson('cop',v.pos.x+Math.cos(v.yaw)*s*1.5,v.pos.z-Math.sin(v.yaw)*s*1.5);pushOut(p.pos,.3,1.7);p.yaw=v.yaw;p.shoot=rand(.8,1.6);p.keep=rand(7,14);people.push(p)}}
function clearPolice(){people=people.filter(p=>{const k=p.kind!='cop'||p.dead;if(!k)releaseMesh(p);return k});for(const v of cars.filter(c=>c.role=='police'))removeCar(v);wanted=null;toast('경찰이 철수했다')}
function police(dt){if(!wanted)return;wanted.t-=dt;if(wanted.t<=0){clearPolice();return}
  const st=starsOf(),pc=cars.filter(c=>c.role=='police'),alive=people.filter(p=>p.kind=='cop'&&!p.dead).length;policeT-=dt;
  if(policeT<=0&&!dead&&pc.filter(c=>!c.empty).length+alive/2<st&&pc.length<8){policeT=3.2;const s=roadSpawn(P.pos.x,P.pos.z,60,120);if(s){const v=makeCar(scene,'police',s.x,s.z,s.yaw,'#16181d','police');v.way=s.way;v.life=0;cars.push(v)}}
  for(const v of pc){const d=v.pos.distanceTo(P.pos);if(v.empty){v.vx*=.9;v.vz*=.9;v.spd*=.9;syncCar(v,dt);if(d>110)removeCar(v);continue}v.life+=dt;
    if(d<(car?7:20)&&(!car||Math.abs(car.spd)<4)||(v.life>16&&d<45&&!car)){v.spd*=Math.exp(-dt*5);v.vx=Math.sin(v.yaw)*v.spd;v.vz=Math.cos(v.yaw)*v.spd;moveCar(v,dt);if(Math.abs(v.spd)<1.5)officers(v)}
    else followRoad(v,car?27:20,dt,P.pos,car&&d<26);if(d>260)removeCar(v)}}
const eye=V(),aimP=V();
function los(c){eye.copy(c.pos).setY(c.pos.y+1.55);aimP.copy(P.pos).setY(P.pos.y+1.2);const d=aimP.clone().sub(eye),l=d.length();return rayWorld(eye,d.normalize(),l)>=l-.3}
function walk(c,yawT,spd,dt){c.yaw+=clamp(angDiff(yawT,c.yaw),-7*dt,7*dt);c.spd=lerp(c.spd,spd,Math.min(1,dt*7));c.mx=0;c.mz=1;const x=c.pos.x,z=c.pos.z;c.pos.x+=Math.sin(c.yaw)*c.spd*dt;c.pos.z+=Math.cos(c.yaw)*c.spd*dt;const h=pushOut(c.pos,.32,1.7);return h||Math.hypot(c.pos.x-x,c.pos.z-z)<c.spd*dt*.4}
function copAI(c,dt){const dx=P.pos.x-c.pos.x,dz=P.pos.z-c.pos.z,d=Math.hypot(dx,dz),to=Math.atan2(dx,dz);c.look=(c.look||0)-dt;if(c.look<=0){c.look=.3;c.sees=!dead&&d<60&&los(c)}
  if(d>110){c.gone=0;c.drop=true;return}
  if(c.sees&&d<c.keep+9){c.aim=Math.min(1,c.aim+dt*4);c.yaw+=clamp(angDiff(to,c.yaw),-8*dt,8*dt);c.pitch=Math.atan2(P.pos.y+(car?.9:1.25)-(c.pos.y+1.45),d);const mv=d>c.keep?1.6:0;c.spd=lerp(c.spd,mv,dt*6);c.pos.x+=Math.sin(c.yaw)*c.spd*dt;c.pos.z+=Math.cos(c.yaw)*c.spd*dt;pushOut(c.pos,.32,1.7);
    c.shoot-=dt;if(c.shoot<=0&&c.aim>.95){c.shoot=rand(.7,1.5);c.recoil=1;shotSound('pistol',clamp(1-d/60,.15,.7));const m=(c.muzzle||c.pts[HR]).clone(),mv2=car?Math.abs(car.spd):P.spd,sp=.02+mv2*.006,dir=V(P.pos.x,P.pos.y+(car?.9:1.15),P.pos.z).sub(m).normalize().add(V(rand(-sp,sp),rand(-sp,sp),rand(-sp,sp))).normalize();
      const h=trace(m,dir,70,c);if(car&&h.car==car){burst(m.clone().addScaledVector(dir,h.t),5,SPARK,2);if(Math.random()<.4)hurt(P,4,dir,false)}else if(!h.person||h.c==P)impact(m,dir,h,6,false);tracer(m,m.clone().addScaledVector(dir,h.t))}}
  else{c.aim=Math.max(0,c.aim-dt*4);c.det=(c.det||0)-dt;if(walk(c,c.det>0?to+c.side2:to,4.8,dt)&&c.det<=0){c.det=1.3;c.side2=choose([-1.4,1.4])}}}
function pedAI(c,dt){if(c.stag>0){c.stag-=dt;c.spd=0;if(c.push){c.pos.addScaledVector(c.push,dt);pushOut(c.pos,.3,1.7)}return}
  const dx=c.pos.x-P.pos.x,dz=c.pos.z-P.pos.z,d=Math.hypot(dx,dz);
  if(c.fight&&!dead&&!car&&d<25){c.aim=1;if(d>1.2)walk(c,Math.atan2(-dx,-dz),4.4,dt);else{c.spd=0;c.yaw=Math.atan2(-dx,-dz);c.hitT=(c.hitT||.5)-dt;if(c.hitT<=0){c.hitT=.9;c.act=1;c.side^=1;hurt(P,7,V(-dx,.3,-dz).normalize())}}return}c.aim=0;
  if(c.still&&!(c.fear>0)){c.spd=0;return}if(c.fear>0){c.fear-=dt;c.det=(c.det||0)-dt;const a=Math.atan2(dx,dz);if(walk(c,c.det>0?a+c.side2:a,5.4,dt)&&c.det<=0){c.det=1.1;c.side2=choose([-1.5,1.5])}if(c.fear<=0){const i=clamp(Math.round(c.pos.x/PITCH)+4,0,N-1),j=clamp(Math.round(c.pos.z/PITCH)+4,0,N-1);c.blk=[i,j];c.cx=c.pos.x>(i-4)*PITCH?1:-1;c.cz=c.pos.z>(j-4)*PITCH?1:-1}return}
  const [tx,tz]=pedCorner(c),l=Math.hypot(tx-c.pos.x,tz-c.pos.z);if(l<.8){const r=Math.random();if(r<.36)c.cx*=-1;else if(r<.72)c.cz*=-1;else if(r<.86){const i=c.blk[0]+c.cx;if(i>=0&&i<N){c.blk=[i,c.blk[1]];c.cx*=-1}else c.cx*=-1}else{const j=c.blk[1]+c.cz;if(j>=0&&j<N){c.blk=[c.blk[0],j];c.cz*=-1}else c.cz*=-1}}
  if(walk(c,Math.atan2(tx-c.pos.x,tz-c.pos.z),c.walk,dt)){c.stuck=(c.stuck||0)+dt;if(c.stuck>2){c.stuck=0;c.fear=1.5}}}
function traffic(v,dt){if(v.stun>0){v.stun-=dt;v.vx*=.95;v.vz*=.95;v.spd=v.vx*Math.sin(v.yaw)+v.vz*Math.cos(v.yaw);moveCar(v,dt);return}
  let block=false;const s=Math.sin(v.yaw),c=Math.cos(v.yaw),chk=(o,r)=>{const x=o.x-v.pos.x,z=o.z-v.pos.z,f=x*s+z*c,l=Math.abs(x*c-z*s);return f>0&&f<v.c.L/2+r+Math.abs(v.spd)*.55&&l<1.6};
  for(const o of cars)if(o!=v&&chk(o.pos,4.2)){block=true;break}if(!block)for(const p of people)if(!p.dead&&!(p==P&&car)&&chk(p.pos,2.4)){block=true;break}
  v.wait=block?v.wait+dt:0;const scared=wanted&&v.pos.distanceTo(P.pos)<30;followRoad(v,block&&v.wait<5?0:scared?15:v.cruise,dt)}
function runOver(v,dt){const sp=Math.hypot(v.vx,v.vz);if(sp<3)return;const s=Math.sin(v.yaw),c=Math.cos(v.yaw);for(const p of people){if(p.dead||(p==P&&car))continue;const x=p.pos.x-v.pos.x,z=p.pos.z-v.pos.z;if(Math.abs(x)>4||Math.abs(z)>4)continue;const f=x*s+z*c,l=x*c-z*s;if(Math.abs(f)<v.c.L/2+.25&&Math.abs(l)<v.c.W/2+.2&&p.pos.y<1.2){noise(.9,.2,300);const vel=V(v.vx*.8,1+sp*.16,v.vz*.8);p.pos.x+=(l>0?c:-c)*.3;p.pos.z+=(l>0?-s:s)*.3;if(p==P&&time-(P.carHit||0)<.8)continue;if(p==P)P.carHit=time;hurt(p,p==P?sp*2.2:sp*12,vel,v==car,PEL)}}}

/* ---------- 입력 ---------- */
let noLock=isTouch,everLocked=false;const lockFail=()=>{if(!everLocked)noLock=true};if(isTouch)document.body.classList.add('touch');
function lockTry(){if(noLock)return;try{const r=$('view').requestPointerLock();r&&r.catch&&r.catch(lockFail)}catch(e){lockFail()}}
const unlock=()=>{document.pointerLockElement&&document.exitPointerLock();mouse.l=mouse.r=false};
document.addEventListener('pointerlockerror',lockFail);
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement)everLocked=true;if(!document.pointerLockElement&&mode=='play'&&!noLock&&$('shop').hidden&&!dead&&!paused)setPause(true)});
function setPause(v){paused=v;$('pause').hidden=!v;for(const k in keys)keys[k]=false;v?unlock():lockTry()}
$('resume').onclick=()=>setPause(false);
const look=(dx,dy)=>{const k=mouse.r?.0013:.0023;yaw-=dx*k;pitch=clamp(pitch-dy*k,-1.2,1.1);P&&(P.lookT=time)};
const active=()=>mode=='play'&&!paused&&$('shop').hidden&&!dead;
addEventListener('mousemove',e=>{if(active()&&!isTouch&&(document.pointerLockElement||noLock))look(e.movementX,e.movementY)});
$('view').addEventListener('mousedown',e=>{if(!active()||isTouch)return;if(!document.pointerLockElement&&!noLock){lockTry();return}if(e.button==0){mouse.l=true;attack()}if(e.button==2)mouse.r=true});
addEventListener('mouseup',e=>{if(e.button==0)mouse.l=false;if(e.button==2)mouse.r=false});addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(active()&&!car)cycle(e.deltaY>0?1:-1)},{passive:true});
addEventListener('keydown',e=>{if(mode!='play'||e.repeat)return;if(e.code=='Escape'){if(!$('shop').hidden)shop(false);else if(noLock&&!dead)setPause(!paused);return}if(e.code=='KeyB'&&!dead&&!paused){shop($('shop').hidden);return}if(!active())return;keys[e.code]=true;if(['Space','Tab','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
  if(e.code=='KeyE'||e.code=='KeyF')useKey();if(e.code=='KeyR')startReload();if(e.code=='KeyH')useMed();if(/^Digit[1-6]$/.test(e.code)&&!car)setWeapon(e.code.slice(5)-1)});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouse.l=mouse.r=false});
const stick={x:0,y:0};
if(isTouch){const sk=$('stick'),kn=sk.firstElementChild,mv=e=>{const r=sk.getBoundingClientRect();let x=(e.clientX-r.left-65)/50,y=(e.clientY-r.top-65)/50;const l=Math.max(1,Math.hypot(x,y));stick.x=x/l;stick.y=y/l;kn.style.transform=`translate(${stick.x*40}px,${stick.y*40}px)`};
  sk.onpointerdown=e=>{sk.setPointerCapture(e.pointerId);mv(e)};sk.onpointermove=e=>e.buttons&&mv(e);sk.onpointerup=sk.onpointercancel=()=>{stick.x=stick.y=0;kn.style.transform=''};
  let id=null,lx,ly;const vw=$('view');vw.addEventListener('pointerdown',e=>{id=e.pointerId;lx=e.clientX;ly=e.clientY});vw.addEventListener('pointermove',e=>{if(e.pointerId!=id||!active())return;look((e.clientX-lx)*2.4,(e.clientY-ly)*2.4);lx=e.clientX;ly=e.clientY});
  $('tFire').onpointerdown=()=>{if(active()){mouse.l=true;attack()}};$('tFire').onpointerup=$('tFire').onpointercancel=()=>mouse.l=false;$('tJump').onpointerdown=()=>keys.Space=true;$('tJump').onpointerup=$('tJump').onpointercancel=()=>keys.Space=false;$('tCar').onclick=()=>active()&&useKey();$('tWep').onclick=()=>active()&&!car&&cycle(1);$('tShop').onclick=()=>!dead&&shop(true)}

/* ---------- 상점 ---------- */
let tab='w';
function shop(v){$('shop').hidden=!v;for(const k in keys)keys[k]=false;if(v){unlock();drawShop()}else lockTry()}
function drawShop(){$('shopMoney').textContent=fmt(S.money);document.querySelectorAll('#shop nav button').forEach(b=>b.classList.toggle('on',b.dataset.t==tab));const el=$('items');el.textContent='';
  const card=(n,d,btn,dis,fn)=>{const c=document.createElement('div');c.className='it';const b=document.createElement('b'),s=document.createElement('span'),k=document.createElement('button');b.textContent=n;s.textContent=d;k.textContent=btn;k.disabled=dis;k.onclick=fn;c.append(b,s,k);el.append(c)};
  if(tab=='i')Object.entries(ITEMS).forEach(([id,o])=>card(o.name,o.desc+(id=='med'?` 지금 ${S.med}개.`:` 지금 ${Math.ceil(S.armor)}%.`),fmt(o.price),S.money<o.price||(id=='armor'&&S.armor>=100),()=>{buyI(id);drawShop()}));
  if(tab=='w')WEAPONS.forEach((w,i)=>{const own=S.weapons.includes(w.id);card(w.name,w.desc,own?(P.weapon==i?'들고 있음':'들기'):fmt(wPrice(w)),own?P.weapon==i||!!car:S.money<wPrice(w),()=>{buyW(w);relabel();drawShop()})});
  if(tab=='c')Object.entries(CARS).filter(([,c])=>c.price).forEach(([id,c])=>{const own=S.cars.includes(id);card(c.name,c.desc,own?'가까운 길로 부르기':fmt(cPrice(c)),(!own&&S.money<cPrice(c))||(car&&car.owned==id),()=>{shop(false);buyC(id);relabel()})});
  if(tab=='m'){card('지구 아무 데나','사업, 무기, 차를 모두 가지고 새로운 도시로 떠난다.',wanted?'수배 중에는 불가':'떠나기',!!wanted,()=>{shop(false);travel()});card('기록',`지금까지 쓰러뜨린 사람 ${S.kills}명, 사업 ${S.biz.length}/${BIZ.length}개, 초당 수익 ${fmt(income)}`,'게임은 자동 저장됨',true)}}
$('shopClose').onclick=()=>shop(false);document.querySelectorAll('#shop nav button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;drawShop()});
function travel(){let i;do i=Math.random()*SPOTS.length|0;while(SPOTS[i]==W.spot);const w=P.weapon;startWorld(i);P.weapon=w;hudWeapon()}
$('again').onclick=()=>{$('dead').hidden=true;releaseMesh(P);people.splice(people.indexOf(P),1);const w=P.weapon;P=makePerson('player',0,21);P.weapon=w;P.yaw=yaw=Math.PI;people.push(P);dead=false;if(wanted)clearPolice();lockTry()};
$('elsewhere').onclick=()=>{$('dead').hidden=true;travel();lockTry()};

/* ---------- 매 프레임 ---------- */
function playerMove(dt){
  let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-stick.y,r=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stick.x;const run=keys.ShiftLeft||keys.ShiftRight||Math.hypot(stick.x,stick.y)>.92;
  if(car){driveCar(car,clamp(f,-1,1),clamp(-r,-1,1),keys.Space,dt);P.pos.copy(car.pos);P.spd=0;if(car.crash){if(car.crash>11)hurt(P,(car.crash-9)*1.8,V());noise(Math.min(1,car.crash/14),.35,800);shake=Math.min(.6,car.crash/20);car.crash=0}return}
  const w=WEAPONS[P.weapon],l=Math.hypot(f,r);P.aimT=(P.aimT||0)-dt;const aiming=(mouse.r||P.aimT>0);P.aim=clamp(P.aim+(aiming?dt*9:-dt*5),0,1);P.pitch=pitch+(w.kind!='fist'?.02:0);
  const max=l>.1?(run&&!mouse.r?5.9:mouse.r?1.6:2.3)*Math.min(1,l):0;P.spd=lerp(P.spd,max,Math.min(1,dt*(max>P.spd?5:8)));
  if(l>.1){const s=Math.sin(yaw),c=Math.cos(yaw);P.dx=(s*f-c*r)/l;P.dz=(c*f+s*r)/l}
  if(aiming){P.yaw+=clamp(angDiff(yaw,P.yaw),-16*dt,16*dt);const s=Math.sin(P.yaw),c=Math.cos(P.yaw);P.mx=(P.dx||0)*c-(P.dz||0)*s;P.mz=(P.dx||0)*s+(P.dz||0)*c}else if(l>.1){P.yaw+=angDiff(Math.atan2(P.dx,P.dz),P.yaw)*Math.min(1,dt*8);P.mx=0;P.mz=1}
  P.pos.x+=(P.dx||0)*P.spd*dt;P.pos.z+=(P.dz||0)*P.spd*dt;
  const g=floorAt(P.pos.x,P.pos.z,P.pos.y);if(keys.Space&&!P.air){P.vy=4.4;P.air=true}else if(!P.air&&P.pos.y>g+.6){P.air=true;P.vy=0}if(P.air){P.vy-=12*dt;P.pos.y+=P.vy*dt;if(P.pos.y<=g){P.pos.y=g;P.air=false;P.dip=clamp(-P.vy/7,.3,1);noise(.2,.09,300);if(P.vy<-11)hurt(P,(-P.vy-10)*9,V(0,0,0))}}else P.pos.y=lerp(P.pos.y,g,Math.min(1,dt*16));if(dead)return;
  pushOut(P.pos,.3,1.7);for(const v of cars){const s=Math.sin(v.yaw),c=Math.cos(v.yaw),x=P.pos.x-v.pos.x,z=P.pos.z-v.pos.z,a=x*s+z*c,b=x*c-z*s,ha=v.c.L/2+.3,hb=v.c.W/2+.3;if(Math.abs(a)<ha&&Math.abs(b)<hb&&P.pos.y<1){if(ha-Math.abs(a)<hb-Math.abs(b)){const k=(ha-Math.abs(a))*Math.sign(a);P.pos.x+=s*k;P.pos.z+=c*k}else{const k=(hb-Math.abs(b))*Math.sign(b);P.pos.x+=c*k;P.pos.z-=s*k}}}
  if(P.spd>1&&!P.air){const st=Math.floor(P.ph*2);if(st!=P.st){P.st=st;noise(.05+P.spd*.015,.06,500)}}
  if(mouse.l&&(w.auto||!w.mag))attack()}
let camD=3.6;const camT=V();
function camera(dt){if(!P)return;const d=camDir();
  if(car){if(time-(P.lookT||0)>1.3){yaw+=angDiff(car.yaw+(car.spd<-2?Math.PI:0),yaw)*Math.min(1,dt*3);pitch=lerp(pitch,-.2,dt*2)}camT.set(car.pos.x,car.pos.y+1.5,car.pos.z)}
  else{const h=dead?P.pts[PEL]:P.pos;camT.set(h.x,h.y+(dead?.8:1.58),h.z);const sh=dead?0:.55;Q.set(-Math.cos(yaw)*sh,0,Math.sin(yaw)*sh);const l=Math.max(0,Math.min(sh,rayWorld(camT,Q.clone().normalize(),sh+.2)-.2));camT.addScaledVector(Q.normalize(),sh?l:0)}
  const want=car?7.2:mouse.r?1.75:3.5,back=d.clone().multiplyScalar(-1);let k=rayWorld(camT,back,want+.3)-.3;k=Math.max(.35,Math.min(want,k));camD=k<camD?k:lerp(camD,k,Math.min(1,dt*7));
  cam.position.copy(camT).addScaledVector(back,camD);cam.position.y=Math.max(cam.position.y,.3);shake=Math.max(0,shake-dt*1.6);if(shake>0)cam.position.add(V(rand(-1,1),rand(-1,1),rand(-1,1)).multiplyScalar(shake*.1));
  cam.lookAt(Q.copy(cam.position).add(d));const fov=mouse.r&&!car?48:car?62+Math.abs(car.spd)*.35:62;if(Math.abs(cam.fov-fov)>.1){cam.fov=lerp(cam.fov,fov,Math.min(1,dt*9));cam.updateProjectionMatrix()}}
const mc=$('map').getContext('2d');
function minimap(){const c=mc,k=1.5,w=360;c.save();c.clearRect(0,0,w,w);c.beginPath();c.arc(180,180,180,0,7);c.clip();c.fillStyle='#4a4744';c.fillRect(0,0,w,w);c.translate(180,180);c.rotate(yaw+Math.PI);const X=x=>(x-P.pos.x)*k,Y=z=>(z-P.pos.z)*k;
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=(i-4)*PITCH,z=(j-4)*PITCH;if(Math.hypot(x-P.pos.x,z-P.pos.z)>180)continue;c.fillStyle=i==4&&j==4?'#a5e27a':'#8d867c';c.fillRect(X(x-28),Y(z-28),56*k,56*k);c.fillStyle='#5f5953';if(i!=4||j!=4)for(const s of cells[i*N+j])c.fillRect(X(s.x0),Y(s.z0),(s.x1-s.x0)*k,(s.z1-s.z0)*k)}
  const dot=(p,col,r)=>{c.fillStyle=col;c.beginPath();c.arc(X(p.x),Y(p.z),r,0,7);c.fill()};for(const v of cars)if(v!=car)dot(v.pos,v.role=='police'?(time*4%2<1?'#ff3b30':'#4a7dff'):v.owned?'#ffb199':'#e8e2d8',v.role=='police'||v.owned?9:5);for(const p of people)if(p.kind=='cop'&&!p.dead)dot(p.pos,'#4a7dff',6);for(const m of cash)dot(m.p,'#a5e27a',5);for(const p of picks)if(!(p.off>time))dot({x:p.x,z:p.z},p.t=='cash'?'#a5e27a':'#ff9a80',4);
  c.font='700 22px sans-serif';c.textAlign='center';for(const [x,t] of [[-14,'총'],[12.5,'차']]){const dx=x-P.pos.x,dz=52-P.pos.z,l=Math.hypot(dx,dz)*k,q=Math.min(1,150/l);c.save();c.translate(dx*k*q,dz*k*q);c.rotate(-yaw-Math.PI);c.fillStyle='#ff4a2e';c.beginPath();c.arc(0,0,17,0,7);c.fill();c.fillStyle='#fff';c.fillText(t,0,8);c.restore()}
  c.restore();c.fillStyle='#ff4a2e';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(180,166);c.lineTo(191,192);c.lineTo(180,186);c.lineTo(169,192);c.closePath();c.fill();c.stroke()}
const O=new T.Object3D();let hudT=0,slow=0;
function update(dt){time+=dt;cool-=dt;if(reload>0){reload-=dt;if(reload<=0){const w=WEAPONS[P.weapon];ammo[w.id]=w.mag;noise(.3,.05,3500,'highpass')}}
  if(!dead)playerMove(dt);police(dt);
  for(const v of [...cars]){if(v.role=='traffic'){traffic(v,dt);if(v.pos.distanceTo(P.pos)>230)removeCar(v)}else if(v!=car&&v.role!='police'){if(v.roll>0){v.roll-=dt;v.vx=0;v.vz=v.roll>.35?6:3}v.vx*=Math.exp(-dt*2.5);v.vz*=Math.exp(-dt*2.5);v.spd=v.roll>0?v.vz:0;if(Math.hypot(v.vx,v.vz)>.05)moveCar(v,dt);if(!v.owned&&v.pos.distanceTo(P.pos)>150)removeCar(v)}runOver(v,dt)}
  carsCollide(cars);for(const v of cars)if(v!=car)v.crash=0;
  let peds=0;for(const c of people){if(c.dead){stepRagdoll(c,dt);if(c!=P)c.gone-=dt;continue}if(c.act>0)c.act=Math.max(0,c.act-dt/(WEAPONS[c.weapon].kind=='bat'?.55:.5));if(c==P)continue;c.kind=='cop'?copAI(c,dt):(pedAI(c,dt),peds++);if(c.kind=='ped'&&c.pos.distanceTo(P.pos)>135)c.drop=true;if(!c.still)c.pos.y=lerp(c.pos.y,groundH(c.pos.x,c.pos.z),Math.min(1,dt*14))}
  people=people.filter(c=>{const k=c==P||(!c.drop&&!(c.dead&&c.gone<=0));if(!k)releaseMesh(c);return k});if(peds<30&&Math.random()<dt*4)spawnPed();if(cars.filter(c=>c.role=='traffic').length<16&&Math.random()<dt*2)spawnTraffic();
  cam.updateMatrixWorld();FRU.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));crowd.begin();for(const c of people){if(c==P&&car&&!dead){releaseMesh(c);continue}if(!c.dead)pose(c,dt);drawPerson(c,crowd,cam)}crowd.end();if(W.water){W.water.offset.x+=dt*.004;W.water.offset.y+=dt*.006}
  // 돈
  cash=cash.filter(m=>{m.t-=dt;if(!dead&&Math.hypot(m.p.x-P.pos.x,m.p.z-P.pos.z)<(car?2.6:1.3)){S.money+=m.v;tone(880,.08,.2);setTimeout(()=>tone(1320,.12,.2),60);toast(`+${fmt(m.v)}`);save();return false}return m.t>0});cashM.count=Math.min(120,cash.length);cash.slice(0,120).forEach((m,i)=>{O.position.set(m.p.x,groundH(m.p.x,m.p.z)+.35+Math.sin(time*3+i)*.06,m.p.z);O.rotation.set(.3,time*1.6+i,0);O.scale.setScalar(1);O.updateMatrix();cashM.setMatrixAt(i,O.matrix)});cashM.instanceMatrix.needsUpdate=true;
  let n=0;for(const c of people)if(c.dead&&c.stain&&n<60&&c.rag.t>.7){O.position.copy(c.pos);O.position.y+=.025;O.rotation.set(0,c.yaw,0);const k=Math.min(1,(c.rag.t-.7)/5);O.scale.set(k,1,k*.8);O.updateMatrix();stainM.setMatrixAt(n++,O.matrix)}stainM.count=n;stainM.instanceMatrix.needsUpdate=true;
  parts=parts.filter(p=>{p.t-=dt;p.v.y-=9*dt;p.p.addScaledVector(p.v,dt);return p.t>0&&p.p.y>0});pg.count=parts.length;parts.forEach((p,i)=>{O.position.copy(p.p);O.scale.setScalar(Math.min(1,p.t*3));O.rotation.set(0,0,0);O.updateMatrix();pg.setMatrixAt(i,O.matrix);pg.setColorAt(i,p.col)});pg.instanceMatrix.needsUpdate=true;if(pg.instanceColor)pg.instanceColor.needsUpdate=true;
  for(const t of tracers)if(t.visible&&(t.t-=dt)<=0)t.visible=false;flash.intensity*=Math.exp(-dt*28);
  marks=marks.filter(m=>{m.tick();return m.t>0});
  pickups(dt);
  // 타이쿤
  S.bank+=income*dt;const onPad=q=>!car&&!dead&&Math.hypot(q.x-P.pos.x,q.z-P.pos.z)<1.3;for(const q of [...pads]){q.g.children[2].position.y=2.6+Math.sin(time*2+q.x)*.08;if(onPad(q)){if(q.b){buy(q.b);break}else if(S.bank>=1){const m=Math.floor(S.bank);S.money+=m;S.bank-=m;if(m>=5||time-(q.t||0)>2){q.t=time;tone(990,.1,.2);toast(`금고에서 +${fmt(m)}`)}save()}}}
  if(!dead&&time-(P.lastHit||-9)>6)P.hp=Math.min(100,P.hp+dt*7);
  camera(dt);
  // 빛
  {const c=cellOf(P.pos.x,P.pos.z);let o=null;if(c&&P.pos.y<2)for(const s of c)if(s.y0>3.5&&s.y0<5&&P.pos.x>s.x0&&P.pos.x<s.x1&&P.pos.z>s.z0&&P.pos.z<s.z1){o=s;break}inLight.intensity=lerp(inLight.intensity,o?26:0,Math.min(1,dt*5));if(o)inLight.position.set((o.x0+o.x1)/2,3.3,(o.z0+o.z1)/2)}
  const f=P.pos;sun.target.position.set(Math.round(f.x),0,Math.round(f.z));sun.position.copy(sun.target.position).addScaledVector(W.sun,120);W.sky.position.set(cam.position.x,0,cam.position.z);
  const dark=W.night>.3;if(dark&&(slow-=dt)<=0){slow=.4;const l=lamps.map(q=>[Math.hypot(q[0]-f.x,q[1]-f.z),q]).sort((a,b)=>a[0]-b[0]);plamps.forEach((p,i)=>{const q=l[i][1];p.position.set(q[0]+q[2]*1.8,5.8,q[1]+q[3]*1.8);p.intensity=45*W.night})}else if(!dark)plamps.forEach(p=>p.intensity=0);
  if(car&&dark){spot.intensity=160;const s=Math.sin(car.yaw),c=Math.cos(car.yaw);spot.position.set(car.pos.x+s*2.2,.9,car.pos.z+c*2.2);spot.target.position.set(car.pos.x+s*20,0,car.pos.z+c*20)}else spot.intensity=0;
  if(W.snow){const a=W.snow.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(1.3+i%5*.2);if(y<0)y+=30;a.setY(i,y)}a.needsUpdate=true;W.snow.position.set(Math.round(cam.position.x/10)*10,0,Math.round(cam.position.z/10)*10)}
  if(AC){engine.g.gain.value=car&&!dead?.12:0;if(car)engine.o.frequency.value=45+Math.abs(car.spd)%16*5+Math.abs(car.spd)*1.5;const nearP=cars.reduce((m,v)=>v.role=='police'?Math.min(m,v.pos.distanceTo(P.pos)):m,999);siren.g.gain.value=nearP<150?.14*(1-nearP/150):0;siren.o.frequency.value=850+350*Math.sin(time*4)}
  if((hudT-=dt)<=0){hudT=.08;hud()}toastT-=dt;if(toastT<=0)$('toast').classList.remove('on');hurtT=Math.max(0,hurtT-dt*1.6);$('hurt').style.opacity=Math.max(hurtT,P.hp<30?.5:0)}
let barS='';function bar(){if(isTouch)return;const s=JSON.stringify([S.weapons,P.weapon,S.med,Math.ceil(S.armor),S.biz.length]);if(s==barS)return;barS=s;const b=$('bar');b.textContent='';const add=(t,u,c)=>{const e=document.createElement('span'),m=document.createElement('small');e.textContent=t;m.textContent=u;e.append(m);e.className=c;b.append(e)};WEAPONS.forEach((w,i)=>{const o=S.weapons.includes(w.id);add(`${i+1} ${w.name}`,o?'보유':fmt(wPrice(w)),P.weapon==i?'on':o?'':'no')});add('H 구급상자',`${S.med}개`,'');add('방탄조끼',S.armor>0?Math.ceil(S.armor)+'%':'없음','');add('B 상점','총, 차, 아이템','buy')}
let hudS=0;function hud(){$('money').textContent=fmt(S.money);$('income').textContent=income?`초당 +${fmt(income)}, 금고 ${fmt(S.bank)}`:'수익 없음';$('hpbar').firstElementChild.style.width=Math.max(0,P.hp)+'%';hudWeapon();bar();
  $('wanted').hidden=!wanted;if(wanted){const s=starsOf();$('stars').textContent='★'.repeat(s)+'☆'.repeat(5-s);$('wbar').firstElementChild.style.width=wanted.t/30*100+'%';$('wtext').textContent=`경찰 철수까지 ${Math.ceil(wanted.t)}초`}
  $('cross').hidden=!!car||dead;let h='';if(!dead){if(car)h='';else{const pl=place(),v=nearCar();if(pl)h=(isTouch?'탑승: ':'E: ')+pl.t;else if(v)h=(isTouch?'탑승: ':'E: ')+(v.owned||v.role=='parked'?'타기':'차 훔치기')+` (${v.c.name})`}}$('hint').textContent=h;minimap();clerks();if(++hudS%60==0)save()}
let last=0,avg=16,ft=0;
function loop(t){requestAnimationFrame(loop);const raw=t-last;last=t;const dt=Math.min(.05,Math.max(.001,raw/1000));
  if(mode=='title'||mode=='fly'){globe.clouds.rotation.y+=dt*.01;if(mode=='title'){if(!matchMedia('(prefers-reduced-motion:reduce)').matches)globe.rotation.y+=dt*.08}else{fly.t+=dt/2.8;const k=clamp(fly.t,0,1),e=k*k*(3-2*k);globe.rotation.y=lerp(fly.y0,fly.ry,Math.min(1,e*1.25));tilt.rotation.x=lerp(fly.x0,fly.rx,Math.min(1,e*1.25));gcam.position.z=lerp(fly.z0,1.03,k*k*k);const wide=gcam.aspect>1.05;gcam.setViewOffset(innerWidth,innerHeight,wide?-innerWidth*.2*(1-e):0,wide?0:innerHeight*.2*(1-e),innerWidth,innerHeight);if(fly.t>=1){const i=fly.i;fly=null;startWorld(i)}}
    if(mode!='play')renderer.render(space,gcam);return}
  if(!paused&&$('shop').hidden)update(dt);composer.render(dt);
  if(raw<200){avg=avg*.97+raw*.03;ft+=raw;if(ft>4000){ft=0;if(avg>24){if(ao&&ao.enabled&&quality<=1)ao.enabled=false;else if(quality>.65)quality=Math.max(.65,quality-.2);renderer.setPixelRatio(quality);resize()}}}}
resize();requestAnimationFrame(loop);let ready=false;{let n=0;const tot=41,step=()=>{n++;$('goRandom').textContent=`불러오는 중 ${Math.min(99,n/tot*100|0)}%`};Promise.all([loadPeople(scene,step),loadWorldAssets(step)]).then(()=>{setupPost();resize();ready=true;$('goRandom').disabled=false;$('goRandom').textContent='지구 아무 데나 떨어지기'}).catch(e=>{console.error(e);$('goRandom').textContent='불러오기 실패';$('pick').textContent=location.protocol=='file:'?'파일을 직접 열면 실행되지 않습니다. 인터넷 주소로 열어 주세요.':'인터넷 연결을 확인하고 새로고침해 주세요.'})}addEventListener('beforeunload',save);
