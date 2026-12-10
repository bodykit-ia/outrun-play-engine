const $=id=>document.getElementById(id);
try {
const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
const stage=$('stage'),scene=new T.Scene(),camera=new T.PerspectiveCamera(72,16/9,.1,95);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
stage.prepend(renderer.domElement);scene.fog=new T.FogExp2(0x14283d,.022);scene.background=new T.Color(0x14283d);
scene.add(new T.HemisphereLight(0xbde9ff,0x44332b,2.1));const sun=new T.DirectionalLight(0xc3e8ff,3.0);sun.position.set(-5,12,8);scene.add(sun);
const key=new T.PointLight(0xff631f,40,22,2);key.position.set(0,4,-7);scene.add(key);
function surface(color,metalness=.5,roughness=.55){return new T.MeshStandardMaterial({color,metalness,roughness})}
function texture(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#777';x.fillRect(0,0,256,256);let seed=491;for(let i=0;i<6000;i++){seed=(seed*1664525+1013904223)>>>0;const a=seed%256;seed=(seed*1664525+1013904223)>>>0;const b=seed%256;const v=90+seed%80;x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(a,b,1+seed%4,1)}x.strokeStyle='#444';x.lineWidth=3;x.strokeRect(2,2,252,252);for(const q of [10,246])for(const w of [10,246]){x.fillStyle='#333';x.beginPath();x.arc(q,w,4,0,Math.PI*2);x.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t}
const metal=surface(0x8795a7,.78,.34),dark=surface(0x18202d,.65,.6),floor=surface(0x8c9aaa,.5,.5),stone=surface(0x65554a,.18,.84),red=surface(0x983722,.6,.35),white=surface(0xf5ecd1,.3,.45);floor.map=texture();
const cyan=new T.MeshBasicMaterial({color:0x42eaff}), danger=new T.MeshBasicMaterial({color:0xff6330}),lime=new T.MeshBasicMaterial({color:0xd9ff49}),lava=new T.MeshBasicMaterial({color:0x9f2616}),violet=new T.MeshBasicMaterial({color:0x9a6cff});
const cube=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,16,12),cyl=new T.CylinderGeometry(1,1,1,12),cone=new T.ConeGeometry(1,1,5);
function mesh(p,geo,m,x,y,z,sx,sy,sz){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o}
const box=(p,m,x,y,z,a,b,c)=>mesh(p,cube,m,x,y,z,a,b,c);
const L=8,N=10,speed=8,segments=[];
function buildSection(){const g=new T.Group();scene.add(g);const full=box(g,floor,0,-.35,0,8.4,.7,L-.06),front=box(g,floor,0,-.35,3.3,8.4,.7,1.4),back=box(g,floor,0,-.35,-3.3,8.4,.7,1.4);const base=box(g,lava,0,-1.7,0,32,.2,L+.01);const variants=[];
for(let zone=0;zone<3;zone++){const v=new T.Group();g.add(v);variants.push(v);
for(const q of [-1,1]){box(v,metal,q*4.4,.12,0,.24,.35,L);box(v,zone===0?cyan:zone===1?danger:lime,q*4.4,.31,0,.08,.08,L);
if(zone===0){box(v,metal,q*5.2,2.25,0,.7,4.5,.9);box(v,dark,q*5.45,2.2,-2,.45,4.3,3.8);box(v,cyan,q*5.13,3.5,-2,.09,.16,3.5)}
if(zone===1){mesh(v,cone,stone,q*7,-.3,0,2.5,4,2.5);mesh(v,cyl,red,q*5.5,2,-2,.44,5,.44);box(v,danger,q*6.6,-.9,0,2,.08,L);box(v,metal,q*5.5,4.25,0,.9,.45,2)}
if(zone===2){box(v,dark,q*6.8,1.4,0,2.5,3.2,3.8);box(v,metal,q*6,3.8,0,.7,7,.65);box(v,violet,q*5.6,3.5,0,.09,5,.16);mesh(v,cyl,metal,q*7.5,1.8,-2,1.25,3.6,1.25);mesh(v,cyl,lime,q*7.5,3.7,-2,1.28,.13,1.28)}}
if(zone===0){box(v,metal,0,4.7,0,10.8,.55,.72);box(v,cyan,0,4.38,0,5,.1,.18)}
if(zone===1){box(v,red,0,5.1,0,12,.5,.7);box(v,danger,0,4.8,0,5,.09,.12)}
if(zone===2){const ring=mesh(v,new T.TorusGeometry(4.9,.13,5,16),violet,0,2.8,0,1,1,1);ring.scale.y=.8;}}
return {g,full,front,back,base,variants,idx:null}}
for(let i=0;i<N;i++)segments.push(buildSection());
function robot(big=false){const g=new T.Group();box(g,dark,0,1.42,0,.9,1.15,.62);box(g,red,0,1.61,.12,1.08,.75,.66);mesh(g,sphere,lime,0,1.62,.49,.18,.18,.08);box(g,metal,0,2.25,0,.73,.6,.58);box(g,danger,0,2.31,.31,.52,.11,.08);const arms=[];for(const q of [-1,1]){const a=new T.Group();a.position.set(q*.71,1.77,0);g.add(a);arms.push(a);box(a,metal,0,-.15,0,.52,.55,.62);box(a,red,q*.11,-.65,.18,.37,.75,.44);box(g,dark,q*.32,.48,0,.37,.88,.45);box(g,metal,q*.32,.1,.14,.47,.21,.69)}g.userData.arms=arms;if(big){g.scale.setScalar(2.2);for(const q of [-1,1])mesh(g,cone,metal,q*.39,2.7,0,.18,.6,.18)}return g}
const boss=robot(true);scene.add(boss);boss.visible=false;
const hands=new T.Group();camera.add(hands);scene.add(camera);const glove=surface(0x303943,.35,.7),handL=new T.Group(),handR=new T.Group();hands.add(handL,handR);for(const h of [handL,handR]){mesh(h,sphere,glove,0,0,0,.24,.25,.35);box(h,metal,0,-.15,.18,.33,.32,.38);box(h,cyan,0,.15,.13,.26,.045,.18)}
const poses={RUN:'M40 23L40 46 M40 29L25 40 M40 29L55 40 M40 46L28 66 M40 46L52 66',JUMP:'M40 23L40 43 M40 28L19 11 M40 28L61 11 M40 43L24 56L13 48 M40 43L56 56L67 48',DUCK:'M40 24L40 44 M40 28L18 37 M40 28L62 37 M40 44L20 54L24 69 M40 44L60 54L56 69',SQUAT:'M40 23L40 44 M40 29L20 38 M40 29L60 38 M40 44L21 50L26 69 M40 44L59 50L54 69',PUNCH:'M40 23L40 46 M40 29L64 25 M40 29L24 38L32 25 M40 46L28 67 M40 46L52 67','DODGE LEFT':'M40 23L32 46 M37 29L17 39 M37 29L56 34 M32 46L15 66 M32 46L51 66','DODGE RIGHT':'M40 23L48 46 M43 29L23 34 M43 29L63 39 M48 46L29 66 M48 46L65 66'};
function obstacle(e){const g=new T.Group();const type=e.type;if(type==='JUMP'){if(e.gap){for(const q of [-1,1])box(g,danger,0,.04,q*2.7,8.3,.09,.15)}else{box(g,red,0,.34,0,8.3,.68,.8);box(g,danger,0,.72,0,8.3,.09,.88)}}else if(type==='DUCK'||type==='SQUAT'){box(g,metal,0,2.25,0,8.5,.5,.7);box(g,danger,0,1.98,.39,8.4,.08,.1);for(const q of [-1,1])box(g,metal,q*4.4,1.13,0,.27,2.25,.7)}else if(type.startsWith('DODGE')){const q=type.endsWith('LEFT')?1:-1;box(g,red,q*2.2,1.7,0,4.3,3.4,.75);box(g,danger,q*.12,1.7,.42,.13,3.4,.09)}else g.add(robot());g.position.z=-speed*e.t;scene.add(g);return g}
const sparks=[];for(let i=0;i<28;i++){const p=box(scene,i%2?danger:lime,0,0,0,.13,.13,.13);p.visible=false;sparks.push(p)}
let playing=false,startAt=0,total=60,events=[],gapTimes=new Set(),last=0,frames=0,fpsTime=0,lastHit=-1,burst=-100,counts={},lastZone=-1,lastTime=0,combo=0,bossHits=0,bossTotal=0,burstZ=0,burstY=1.7;
const types=['JUMP','DUCK','DODGE LEFT','PUNCH','JUMP','DODGE RIGHT','PUNCH','SQUAT','JUMP','PUNCH'];
const zones=['REACTOR RUN','LAVA FOUNDRY','ESCAPE CHAMBER'];
const zoneAt=t=>t<total*.33?0:t<total*.66?1:2;
function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio($('quality').value==='high'?Math.min(devicePixelRatio,1.65):$('quality').value==='low'?.75:Math.min(devicePixelRatio,1.15));renderer.setSize(w,h,false)}
window.addEventListener('resize',resize);$('quality').addEventListener('change',resize);resize();
function start(){total=Number($('duration').value);for(const e of events)if(e.obj)scene.remove(e.obj);events=[];gapTimes=new Set();counts={};for(let t=4,i=0;t<total-22;t+=t<total*.45?4:3,i++){const type=types[i%types.length],gap=type==='JUMP'&&i%3!==0;events.push({t,type,gap,obj:null});if(gap)gapTimes.add(t)}for(let t=total-18,i=0;t<=total-4;t+=2.5,i++)events.push({t,type:i%3===2?'DUCK':'PUNCH',obj:null,boss:true});bossTotal=events.filter(e=>e.boss&&e.type==='PUNCH').length;bossHits=0;combo=0;lastHit=-1;burst=-100;lastZone=-1;segments.forEach(s=>s.idx=null);startAt=performance.now();lastTime=0;playing=true;boss.visible=false;$('menu').style.display='none';$('stop').hidden=false;resize()}
function end(complete){playing=false;boss.visible=false;$('boss').style.display='none';$('menu').style.display='grid';$('stop').hidden=true;$('headline').textContent=complete?'MISSION COMPLETE':'MISSION STOPPED';$('stats').textContent=complete?'GUARDIAN DEFEATED • PLANNED MOVES\n'+Object.entries(counts).map(([k,v])=>k+': '+v).join('  ·  ')+'\nCounts represent scripted moves, not measured performance.':'Select a duration to start again.';$('start').textContent='PLAY AGAIN'}
$('start').onclick=start;$('stop').onclick=()=>end(false);$('start').disabled=false;$('start').textContent='START MISSION';document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)end(false)});
function update(now){last=now;frames++;if(now-fpsTime>1000){$('fps').textContent=Math.round(frames*1000/(now-fpsTime))+' FPS';fpsTime=now;frames=0}
const t=playing?Math.min(total,(now-startAt)/1000):lastTime;lastTime=t;const z=-speed*t,zone=zoneAt(t);
if(zone!==lastZone){const colors=[0x14283d,0x50201b,0x201c42];scene.background.setHex(colors[zone]);scene.fog.color.setHex(colors[zone]);key.color.setHex([0x42caff,0xff682a,0xb18aff][zone]);lastZone=zone}
const base=Math.floor(-z/L);for(let i=0;i<N;i++){const idx=base+i-1,s=segments[((idx%N)+N)%N];if(s.idx!==idx){s.idx=idx;s.g.position.z=-idx*L;const v=zoneAt(idx*L/speed),gap=gapTimes.has(idx*L/speed);s.full.visible=!gap;s.front.visible=s.back.visible=gap;s.variants.forEach((g,j)=>g.visible=j===v);}}
let move='RUN',near=null,impact=0;const bossPhase=t>=total-20&&playing;
if(playing){for(let i=0;i<events.length;i++){const e=events[i],d=e.t-t;if(!e.boss&&d<7&&d>-.55&&!e.obj)e.obj=obstacle(e);if(e.obj&&d<-.55){scene.remove(e.obj);e.obj=null}if(d<=0&&i>lastHit){lastHit=i;counts[e.type]=(counts[e.type]||0)+1;combo++;if(e.type==='PUNCH'){burst=t;burstZ=e.boss?z-7:z-1;burstY=e.boss?3.5:1.6;if(e.obj)e.obj.visible=false;if(e.boss)bossHits++}}if(d<=1.85&&d>-.65&&(!near||Math.abs(d)<Math.abs(near.t-t)))near=e}
if(near){move=near.type;impact=Math.max(0,1-Math.abs(near.t-t)/.65)}}
let x=.05*Math.sin(t*7),y=1.72+.05*Math.sin(t*10);if(move==='JUMP')y+=.9*impact;if(move==='DUCK'||move==='SQUAT')y-=.78*impact;if(move==='DODGE LEFT')x-=2.2*impact;if(move==='DODGE RIGHT')x+=2.2*impact;
camera.position.set(x,y,z);camera.lookAt(x*.75,1.68,z-16);key.position.set(x,3,z-5);
handL.position.set(-.58,-.52,-.9+.08*Math.sin(t*9));handR.position.set(.58,-.52,-.9-.08*Math.sin(t*9));if(move==='PUNCH'){const h=(lastHit+1)%2?handL:handR;h.position.z-=impact*1.1;h.position.x*=1-impact*.5;h.position.y+=impact*.3}
boss.visible=bossPhase&&bossHits<bossTotal;if(boss.visible){boss.position.set(Math.sin(t*2)*.7,.05,z-8);boss.rotation.z=.045*Math.sin(t*5);boss.userData.arms.forEach((a,i)=>a.rotation.x=.65*Math.sin(t*3+i*2));boss.scale.setScalar(2.2+.07*Math.sin(t*4))}
$('bossHp').style.width=(bossTotal?100*Math.max(0,1-bossHits/bossTotal):100)+'%';
for(let i=0;i<sparks.length;i++){const p=sparks[i],age=t-burst;p.visible=playing&&age>=0&&age<.6;if(p.visible){const a=i*2.4;p.position.set(Math.cos(a)*age*5,burstY+Math.sin(a)*age*4,burstZ-age*3);p.rotation.x=age*9+i}}
$('flash').style.opacity=playing?Math.max(0,.15-(t-burst)*.5):0;
$('zone').textContent=zones[zone];$('pct').textContent=Math.floor(t/total*100)+'%';$('bar').style.width=t/total*100+'%';$('pursuer').style.left=(8+Math.min(76,t/total*76))+'%';$('clock').textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');$('level').textContent='LEVEL 0'+(zone+1);$('combo').textContent='COMBO ×'+combo;$('move').textContent=move+'!';$('pose').setAttribute('d',poses[move]);$('next').textContent=near?(near.t-t>.22?'NEXT MOVE':'NOW'):'KEEP MOVING';$('boss').style.display=bossPhase?'block':'none';
renderer.render(scene,camera);if(playing&&t>=total)end(true);requestAnimationFrame(update)}
requestAnimationFrame(update);
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();end(false);$('stats').textContent='Graphics context lost. Reload Safari and choose LOW graphics.'});
}catch(e){$('headline').textContent='ENGINE UNAVAILABLE';$('stats').textContent='WebGL or network error: '+e.message;$('start').textContent='RELOAD PAGE';$('start').disabled=false;$('start').onclick=()=>location.reload()}
