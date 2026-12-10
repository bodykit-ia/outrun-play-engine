const $=id=>document.getElementById(id);const captureMode=new URLSearchParams(location.search).has('capture');let captureTime=null;
try {
const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
const stage=$('stage'),scene=new T.Scene(),camera=new T.PerspectiveCamera(72,16/9,.1,95);let renderScale=1,renderFrame=0,slowWindows=0,fastWindows=0;
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:captureMode});
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
stage.prepend(renderer.domElement);scene.fog=new T.FogExp2(0x14283d,.019);scene.background=new T.Color(0x14283d);
const skyFill=new T.HemisphereLight(0xbde9ff,0x44332b,.94);scene.add(skyFill);const sun=new T.DirectionalLight(0xc3e8ff,2.5);sun.position.set(-5,12,8);scene.add(sun,sun.target);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.5,far:78});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0002;sun.shadow.normalBias=.035;sun.shadow.radius=2;
const rim=new T.PointLight(0x5bcfff,16,15,2);scene.add(rim);
const key=new T.PointLight(0xff631f,40,22,2);key.position.set(0,4,-7);scene.add(key);
function surface(color,metalness=.5,roughness=.55){return new T.MeshStandardMaterial({color,metalness,roughness})}
let fallbackEnvironment=null;const hdrEnvironments=new Map(),hdrJobs=new Map();function environment(){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');const grad=x.createLinearGradient(0,0,0,256);grad.addColorStop(0,'#1c293c');grad.addColorStop(.38,'#667d99');grad.addColorStop(.5,'#c7d7e8');grad.addColorStop(.63,'#35424c');grad.addColorStop(1,'#141921');x.fillStyle=grad;x.fillRect(0,0,512,256);for(let i=0;i<5;i++){x.fillStyle=i%2?'#b9d8ee':'#f8e0b7';x.fillRect(i*103+12,82,22,32)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;const pm=new T.PMREMGenerator(renderer);const rt=pm.fromEquirectangular(t);fallbackEnvironment=rt.texture;scene.environment=rt.texture;t.dispose();pm.dispose()}
environment();
const hdriIds={reactor:'machine_shop_01',alien:'workshop',pirate:'kloppenheim_07_puresky'};
function chooseEnvironment(id){scene.environment=hdrEnvironments.get(id)?.texture||fallbackEnvironment;$('hdrState').textContent=hdrEnvironments.has(id)?'HDRI · READY':'HDRI · BUILT-IN'}
async function prepareHDR(id){if($('quality').value==='low')return;const asset=hdriIds[id];if(hdrJobs.has(id))return hdrJobs.get(id);const job=(async()=>{try{let url='https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/'+asset+'_1k.hdr';try{const res=await textureDeadline(fetch('https://api.polyhaven.com/files/'+asset),4000);if(res.ok){const meta=await res.json(),f=meta?.hdri?.['1k']?.hdr;if(f?.url?.startsWith('https://dl.polyhaven.org/'))url=f.url;if(f?.size>5*1024*1024)throw Error('HDRI size limit')}}catch(e){if(e.message==='HDRI size limit')throw e}
 const {RGBELoader}=await textureDeadline(import('three/addons/loaders/RGBELoader.js'),6000);const tex=await textureDeadline(new RGBELoader().loadAsync(url),12000);tex.mapping=T.EquirectangularReflectionMapping;const pm=new T.PMREMGenerator(renderer);const rt=pm.fromEquirectangular(tex);tex.dispose();pm.dispose();hdrEnvironments.set(id,rt);if(world===id&&$('quality').value!=='low')chooseEnvironment(id);
 }catch(e){console.warn('HDRI fallback',id,e)}})();hdrJobs.set(id,job);return job}
function texture(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.scale(2,2);x.fillStyle='#777';x.fillRect(0,0,256,256);let seed=491;for(let i=0;i<16000;i++){seed=(seed*1664525+1013904223)>>>0;const a=(seed>>>8)%512/2;seed=(seed*1664525+1013904223)>>>0;const b=(seed>>>8)%512/2;const v=90+(seed>>>16)%80;x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(a,b,.5+((seed>>>24)%6)/2,.5)}x.strokeStyle='#444';x.lineWidth=3;x.strokeRect(2,2,252,252);for(const q of [10,246])for(const w of [10,246]){x.fillStyle='#333';x.beginPath();x.arc(q,w,4,0,Math.PI*2);x.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t}
const metal=surface(0x8795a7,.78,.34),dark=surface(0x18202d,.65,.6),floor=surface(0x8c9aaa,.5,.5),stone=surface(0x65554a,.18,.84),red=surface(0x983722,.6,.35),white=surface(0xf5ecd1,.3,.45);floor.map=texture();floor.bumpMap=floor.map;floor.bumpScale=.035;metal.envMapIntensity=.85;floor.envMapIntensity=.55;dark.envMapIntensity=.5;
function panelTexture(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.scale(2,2);x.fillStyle='#777b80';x.fillRect(0,0,256,256);for(let i=0;i<4;i++){const y=i*64;x.fillStyle='#333840';x.fillRect(0,y,256,3);x.fillStyle='#b9bdbe';x.fillRect(0,y+3,256,1);for(let j=0;j<20;j++){x.fillStyle='rgba(20,25,30,.12)';x.fillRect((j*37+i*19)%256,y+8+(j*13)%48,8+(j%8),1)}}for(let i=0;i<4;i++){const a=i%2?247:9,b=i<2?9:247;x.fillStyle='#333';x.beginPath();x.arc(a,b,4,0,7);x.fill();x.strokeStyle='#bbb';x.stroke()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
metal.map=panelTexture();
// Generate a tangent-space normal map from the actual procedural height texture.
function normalFromHeight(tex,strength){
 const c=tex.image,w=c.width,h=c.height,src=c.getContext('2d').getImageData(0,0,w,h).data;
 const out=document.createElement('canvas');out.width=w;out.height=h;
 const ctx=out.getContext('2d'),im=ctx.createImageData(w,h);
 const v=(x,y)=>src[((y+h)%h*w+(x+w)%w)*4]/255;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const dx=(v(x+1,y)-v(x-1,y))*strength,dy=(v(x,y+1)-v(x,y-1))*strength;
  const n=Math.hypot(dx,dy,1),i=(y*w+x)*4;
  im.data[i]=Math.round(127.5*(1-dx/n));im.data[i+1]=Math.round(127.5*(1+dy/n));im.data[i+2]=Math.round(127.5*(1+1/n));im.data[i+3]=255;
 }
 ctx.putImageData(im,0,0);const map=new T.CanvasTexture(out);map.colorSpace=T.NoColorSpace;
 map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return map;
}
metal.normalMap=normalFromHeight(metal.map,1.8);metal.normalScale.set(.65,.65);
floor.normalMap=normalFromHeight(floor.map,1.3);floor.normalScale.set(.55,.55);floor.bumpMap=null;
metal.map.anisotropy=floor.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const trim=surface(0x9ca5ad,.85,.27),grate=surface(0x2a3139,.6,.6),warning=surface(0xd0a12a,.4,.6);
const rockGeo=new T.IcosahedronGeometry(1,3);const rockPos=rockGeo.attributes.position;for(let i=0;i<rockPos.count;i++){const a=rockPos.getX(i),b=rockPos.getY(i),c=rockPos.getZ(i),k=1+.15*Math.sin(a*4.3+b*5.1+c*3.4)+.065*Math.sin(a*13+b*11+c*8)+.035*Math.sin(a*37+b*29+c*17);rockPos.setXYZ(i,a*k,b*k,c*k)}rockGeo.computeVertexNormals();

const cyan=new T.MeshBasicMaterial({color:0x42eaff}), danger=new T.MeshBasicMaterial({color:0xff6330}),lime=new T.MeshBasicMaterial({color:0xd9ff49}),lava=new T.MeshBasicMaterial({color:0x9f2616}),violet=new T.MeshBasicMaterial({color:0x9a6cff});
function bevelBox(){const s=new T.Shape(),r=.065; s.moveTo(-.5+r,-.5);s.lineTo(.5-r,-.5);s.lineTo(.5,-.5+r);s.lineTo(.5,.5-r);s.lineTo(.5-r,.5);s.lineTo(-.5+r,.5);s.lineTo(-.5,.5-r);s.lineTo(-.5,-.5+r);s.closePath();const geo=new T.ExtrudeGeometry(s,{depth:.88,bevelEnabled:true,bevelThickness:.06,bevelSize:.045,bevelSegments:1,steps:1});geo.center();geo.computeBoundingBox();const size=geo.boundingBox.getSize(new T.Vector3());geo.scale(1/size.x,1/size.y,1/size.z);return geo}
const armorGeo=bevelBox(),cube=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,24,16),cyl=new T.CylinderGeometry(1,1,1,20),cone=new T.ConeGeometry(1,1,12);
function mesh(p,geo,m,x,y,z,sx,sy,sz){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=!!m.isMeshStandardMaterial;o.receiveShadow=!!m.isMeshStandardMaterial;p.add(o);return o}
const box=(p,m,x,y,z,a,b,c)=>mesh(p,cube,m,x,y,z,a,b,c);const armorBox=(p,m,x,y,z,a,b,c)=>mesh(p,armorGeo,m,x,y,z,a,b,c);
const L=8,N=14,segments=[];
let pace='HIGH',world='reactor';
const WORLDS={
 reactor:{title:'REACTOR ESCAPE',boss:'REACTOR GUARDIAN',zones:['REACTOR RUN','INFERNO SKYBRIDGE','GUARDIAN ARENA'],colors:[0x14283d,0x422321,0x201c42],lights:[0x42caff,0xff682a,0xb18aff],pattern:['JUMP','PUNCH','DUCK','DODGE LEFT','PUNCH','REACH UP','JUMP','DODGE RIGHT','PUNCH','SQUAT','STAR POSE','PUNCH','JUMP','PUNCH']},
 alien:{title:'ALIEN INVASION',boss:'HIVE OVERLORD',zones:['ALIEN HANGAR','INFESTED HIVE','HIVE CORE'],colors:[0x172b38,0x193b30,0x231535],lights:[0x69edff,0xa0ff58,0xdf77ff],pattern:['PUNCH','DODGE LEFT','DUCK','JUMP','PUNCH','STAR POSE','DODGE RIGHT','PUNCH','REACH UP','JUMP','SQUAT','PUNCH','DODGE LEFT','PUNCH']},
 pirate:{title:'THE GHOST PIRATE',boss:'CURSED CAPTAIN',zones:['CURSED SHIP','STORM CROSSING','CAPTAIN DECK'],colors:[0x233141,0x152637,0x203b39],lights:[0xffbf70,0x70c7dd,0x8cffc8],pattern:['JUMP','DUCK','PUNCH','DODGE RIGHT','JUMP','REACH UP','PUNCH','DODGE LEFT','SQUAT','JUMP','PUNCH','STAR POSE','DUCK','PUNCH']}
};
const currentWorld=()=>WORLDS[world];
const LEVELS=[{name:'JUNGLE GATE',move:'JUMP',difficulty:'EASY',color:0x314939},{name:'LOST CITY',move:'DODGE',difficulty:'NORMAL',color:0x665c45},{name:'SKY BRIDGE',move:'DUCK',difficulty:'HARD',color:0x354e6a},{name:'CRYSTAL MINE',move:'PUNCH',difficulty:'VERY HARD',color:0x252044},{name:'GUARDIAN’S ARENA',move:'UPPERCUT',difficulty:'EXTREME',color:0x261d39}];
const levelAt=t=>Math.max(0,Math.min(4,Math.floor(t/60)));
const isUnlock=t=>t>=0&&t<240&&t%60>=57;
const isStrike=e=>e.type==='PUNCH'||e.type==='UPPERCUT';
const category=t=>t.startsWith('DODGE')?'DODGE':t==='SQUAT'?'DUCK':t;
function paceParams(){return [11,15.5]}
function speedAt(t){if(t<0)return 11;if(t>=240)return 0;const k=levelAt(t),u=t%60,v=11+k*1.5,initial=k?(v-1.5)*.42:v;if(u<1)return initial+(v-initial)*u;return u<57?v:v*(1-(u-57)/3*(k===3?1:.58))}
function distanceAt(t){if(t<0)return t*11;let s=0;for(let k=0;k<4;k++){const u=Math.max(0,Math.min(60,t-k*60)),v=11+k*1.5,initial=k?(v-1.5)*.42:v,a=Math.min(1,u),b=Math.max(0,Math.min(56,u-1)),c=Math.max(0,u-57);s+=initial*a+(v-initial)*a*a/2+v*b+v*(c-(k===3?1:.58)*c*c/6)}return s+Math.max(0,t-240)*11}
function timeAtDistance(s){if(s<0)return s/11;let lo=0,hi=300;for(let i=0;i<28;i++){const m=(lo+hi)/2;if(distanceAt(m)<s)lo=m;else hi=m}return(lo+hi)/2}
function planEpisode(){
const patterns=[['JUMP'],['DODGE LEFT','JUMP','DODGE RIGHT','JUMP','DODGE LEFT','DODGE RIGHT'],['DUCK','JUMP','DODGE LEFT','SQUAT','DODGE RIGHT','JUMP'],['PUNCH','DODGE LEFT','PUNCH','PUNCH','DUCK','PUNCH','JUMP','DODGE RIGHT','PUNCH','SQUAT']];
const events=[],gaps=new Set();let hand=0,comboId=0;
for(let l=0;l<4;l++){let i=0;const interval=[4.3,3.8,3.5,3.2][l];for(let t=l*60+2.7;t<l*60+54.2;t+=interval,i++){const type=patterns[l][i%patterns[l].length];let when=t;const gap=type==='JUMP'&&l>=2&&i%2===0;if(gap){const center=Math.round(distanceAt(t)/L)*L;when=timeAtDistance(center);if(when>=l*60+54.5)break;gaps.add(center/L)}const e={t:when,type,level:l,gap,obj:null,silhouette:l===1&&type.startsWith('DODGE')&&i%2===0,surprise:l>0&&i%3===0&&(type.startsWith('DODGE')||type==='DUCK'),target:type==='PUNCH'?(i%3===0?'drone':'crystal'):null,drone:type==='PUNCH'&&i%3===0};if(isStrike(e)){e.hand=hand++%2?'RIGHT':'LEFT';e.style='STRAIGHT'}events.push(e);t=when;}}
const bossMoves=['UPPERCUT','DODGE LEFT','PUNCH','PUNCH','DUCK','JUMP','DODGE RIGHT','UPPERCUT','PUNCH','DUCK','PUNCH','DODGE LEFT','UPPERCUT','PUNCH','PUNCH','UPPERCUT','DODGE RIGHT','UPPERCUT'];
const bossTimes=[242.7,246,249.4,251.2,254.5,258,261.4,264.8,268.2,271.5,274.8,278.1,281.4,284.7,286.5,289.8,293,296.1];
bossMoves.forEach((type,i)=>{const e={t:bossTimes[i],type,boss:true,level:4,obj:null};if(isStrike(e)){e.hand=hand++%2?'RIGHT':'LEFT';e.style=type==='UPPERCUT'?'UPPERCUT':'STRAIGHT'}events.push(e)});
const allowed=[['JUMP','DODGE'],['DUCK','JUMP'],['DODGE','DODGE'],['PUNCH','PUNCH'],['DUCK','PUNCH'],['DODGE','UPPERCUT']];
for(let i=0;i<events.length-1;i++){const e=events[i],n=events[i+1];if(e.level!==n.level||e.comboId||n.comboId)continue;if(allowed.some(p=>p[0]===category(e.type)&&p[1]===category(n.type))){e.comboId=n.comboId=++comboId;e.comboLabel=e.type+' + '+n.type;n.comboLabel=e.comboLabel}}
return {events,gaps}
}
const worldUp=new T.Vector3(0,1,0),smooth=v=>{v=T.MathUtils.clamp(v,0,1);return v*v*(3-2*v)};
function courseXY(s,length){const u=Math.max(0,s)/length,enter=smooth(s/24),finish=1-smooth((s-(length-44))/40),open=smooth((u-.22)/.17),late=smooth((u-.64)/.16);
 const x=enter*finish*((4+9*open)*Math.sin(s/34)+3.0*open*Math.sin(s/19));
 const y=enter*finish*(1.1*(1-open)*(.5+.5*Math.sin(s/25))+open*(4.6+2.7*Math.sin(s/32)+1.2*Math.sin(s/19))+late*1.1);
 return world==='pirate'?[x*.65,y*.48]:world==='alien'?[x*.75,y*.78]:[x,y]}
function routePoint(s){const a=courseXY(s,Math.max(1,distanceAt(240)));return new T.Vector3(a[0],a[1],-s)}
function routeFrame(s){const p=routePoint(s),f=routePoint(s+.2).sub(routePoint(s-.2)).normalize(),right=new T.Vector3().crossVectors(f,worldUp).normalize(),up=new T.Vector3().crossVectors(right,f).normalize();return {p,f,right,up,q:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,f.clone().negate()))}}
function positionOn(s,x=0,y=0){const f=routeFrame(s);return f.p.addScaledVector(f.right,x).addScaledVector(f.up,y)}
function attachFrame(obj,s){const f=routeFrame(s);obj.position.copy(f.p);obj.quaternion.copy(f.q);return f}
function deckGeo(){const geo=new T.BufferGeometry(),verts=new Float32Array(9*4*3),uv=new Float32Array(9*4*2),idx=[];for(let i=0;i<9;i++){for(let j=0;j<4;j++){uv[(i*4+j)*2]=j<2?0:1;uv[(i*4+j)*2+1]=i/8}if(i<8)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4,c=(i+1)*4+j,d=(i+1)*4+(j+1)%4;idx.push(a,b,c,b,d,c)}}geo.setAttribute('position',new T.BufferAttribute(verts,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(idx);return geo}
function updateDeck(meshObj,center,from,to,frame,width){const a=meshObj.geometry.attributes.position,inv=frame.q.clone().invert();for(let i=0;i<9;i++){const f=routeFrame(center+from+(to-from)*i/8);for(let j=0;j<4;j++){const x=j<2?-width/2:width/2,y=j===0||j===3?0:-.62;const p=f.p.clone().addScaledVector(f.right,x).addScaledVector(f.up,y).sub(frame.p).applyQuaternion(inv);a.setXYZ(i*4+j,p.x,p.y,p.z)}}a.needsUpdate=true;meshObj.geometry.computeVertexNormals();meshObj.geometry.computeBoundingSphere()}

const detailMat=surface(0x263344,.7,.42);
floor.side=T.DoubleSide;const liquidVertex='varying vec3 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
const noiseGLSL='float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}float fbm(vec2 p){return .57*noise(p)+.28*noise(p*2.03+9.)+.15*noise(p*4.07-6.);}';
const lavaMat=new T.ShaderMaterial({uniforms:{time:{value:0},fogTint:{value:new T.Color(0x422321)}},vertexShader:liquidVertex,fragmentShader:'varying vec3 wp;uniform float time;uniform vec3 fogTint;'+noiseGLSL+'void main(){vec2 p=wp.xz*.48;vec2 q=p+vec2(fbm(p*.7+time*.09),fbm(p*.7-time*.08))*1.9;float n=fbm(q);float crack=abs(n-.5);float heat=1.-smoothstep(.025,.10,crack);float crust=fbm(p*3.5);vec3 c=mix(vec3(.045,.018,.012)*(1.+crust),vec3(1.0,.22,.025),heat);c=mix(c,vec3(1.,.73,.19),pow(heat,5.));float fog=1.-exp(-.00027*pow(distance(cameraPosition,wp),2.));gl_FragColor=vec4(mix(c,fogTint,fog),1.);}'});
const atmosphereMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{time:{value:0},storm:{value:0},horizon:{value:new T.Color(0x422321)}},vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 dir;uniform float time;uniform float storm;uniform vec3 horizon;'+noiseGLSL+'void main(){vec3 d=normalize(dir);float up=max(0.,d.y);vec2 p=d.xz/(.25+up)*2.8+vec2(time*.013,0.);float c=smoothstep(.35,.76,fbm(p));vec3 zenith=mix(vec3(.09,.045,.04),vec3(.035,.065,.11),storm);vec3 col=mix(horizon,zenith,smoothstep(0.,.75,up));vec3 cloud=mix(vec3(.22,.095,.07),vec3(.24,.29,.35),storm);col=mix(col,cloud,c*smoothstep(.03,.25,up)*.60);gl_FragColor=vec4(col,1.);}'});const atmosphere=mesh(scene,new T.SphereGeometry(88,24,16),atmosphereMat,0,0,0,1,1,1);atmosphere.renderOrder=-100;atmosphere.visible=false;
const mistGeo=new T.BufferGeometry(),mistCount=96,mistPos=new Float32Array(mistCount*3);mistGeo.setAttribute('position',new T.BufferAttribute(mistPos,3).setUsage(T.DynamicDrawUsage));
const mistMat=new T.PointsMaterial({color:0xc2dcf0,size:.055,transparent:true,opacity:.38,depthWrite:false,sizeAttenuation:true});const mist=new T.Points(mistGeo,mistMat);mist.frustumCulled=false;scene.add(mist);
function updateAtmosphere(t,s,zone){const outside=world==='pirate'||(world==='reactor'&&zone===1);atmosphere.visible=outside;atmosphere.position.copy(camera.position);atmosphereMat.uniforms.time.value=t;atmosphereMat.uniforms.storm.value=world==='pirate'?1:0;atmosphereMat.uniforms.horizon.value.copy(scene.fog.color);mist.visible=playing&&$('quality').value!=='low';if(!mist.visible)return;mistMat.color.setHex(world==='pirate'?0xa9d2ec:world==='alien'?0xb0f998:0xff9a53);mistMat.size=world==='pirate'?.045:.062;const p=mistGeo.attributes.position;const frame=routeFrame(s);for(let i=0;i<mistCount;i++){const dx=Math.sin(i*12.9898)*13,dy=(((i*.618-t*(world==='pirate'?.42:.10))%1+1)%1)*7,dz=((i*3.13)%36)+3;const v=frame.p.clone().addScaledVector(frame.right,dx).addScaledVector(frame.up,dy).addScaledVector(frame.f,dz);p.setXYZ(i,v.x,v.y,v.z)}p.needsUpdate=true}
const lavaSea=mesh(scene,new T.PlaneGeometry(200,200),lavaMat,0,-3.6,0,1,1,1);lavaSea.rotation.x=-Math.PI/2;lavaSea.visible=false;
const cableMat=surface(0x889197,.8,.42);
function cable(g,a,b,r=.075,m=cableMat){const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p);const o=mesh(g,cyl,m,0,0,0,r,d.length(),r);o.position.copy(p.add(q).multiplyScalar(.5));o.quaternion.setFromUnitVectors(worldUp,d.normalize());return o}
function buildSection(){const g=new T.Group();scene.add(g);const full=new T.Mesh(deckGeo(),floor),front=new T.Mesh(deckGeo(),floor),back=new T.Mesh(deckGeo(),floor);g.add(full,front,back);for(const d of [full,front,back])d.receiveShadow=true;const base=new T.Group();g.add(base);const variants=[];
for(let zone=0;zone<3;zone++){const v=new T.Group();g.add(v);variants.push(v);
for(const q of [-1,1]){box(v,metal,q*4.4,.12,0,.24,.35,L);box(v,zone===0?cyan:zone===1?danger:lime,q*4.4,.31,0,.08,.08,L);
if(zone===0){armorBox(v,metal,q*5.2,2.25,0,.7,4.5,.9);armorBox(v,detailMat,q*5.52,2.4,1.8,.56,3.8,2.4);
for(let k=0;k<4;k++){box(v,trim,q*5.18,1.2+k*.42,1.8,.14,.08,1.95)}
const pipe2=mesh(v,cyl,red,q*5.65,3.6,.1,.15,7.8,.15);pipe2.rotation.x=Math.PI/2;
for(const zz of [-2.7,1.7]){const clamp=mesh(v,cyl,trim,q*5.65,3.6,zz,.22,.13,.22);clamp.rotation.x=Math.PI/2}
armorBox(v,grate,q*5.1,.38,-2.8,.45,.72,1.15);box(v,warning,q*4.86,.45,-2.8,.04,.14,.8);box(v,dark,q*5.45,2.2,-2,.45,4.3,3.8);box(v,cyan,q*5.13,3.5,-2,.09,.16,3.5);const brace=box(v,trim,q*4.85,3.8,0,.55,2.2,.65);brace.rotation.z=q*.54;box(v,detailMat,q*5.5,.75,1.8,.65,1.45,2.4);box(v,warning,q*5.13,.75,1.8,.08,.2,2.2);for(let k=0;k<3;k++)box(v,grate,q*5.07,1.4+k*.45,-2,.12,.17,3.4);const pipe=mesh(v,cyl,trim,q*5.4,4.1,-.8,.19,7.6,.19);pipe.rotation.x=Math.PI/2;box(v,metal,q*3.1,-.02,0,.5,.08,L-.2);}
if(zone===1){for(let k=0;k<3;k++){const a=mesh(v,rockGeo,stone,q*(12+k*4),-4+k*2,-2+k*1.6,3.9+k*.9,6.1+k*.8,4.1);a.rotation.set(k*.4,q*k*.65,.2)}for(let k=0;k<2;k++){const zz=-2+k*4;cable(v,[q*4.12,-.2,zz],[q*5.7,3.8,zz]);box(v,trim,q*4.1,-.65,zz,.38,.55,.38)}cable(v,[q*5.7,3.8,-4],[q*5.7,3.8,4],.12);cable(v,[q*4,-.7,-4],[q*4,-.7,4],.14);mesh(v,cyl,red,q*5.5,2,-2,.44,5,.44);mesh(v,cyl,trim,q*5.5,.55,-2,.59,.22,.59);mesh(v,cyl,trim,q*5.5,3.4,-2,.59,.22,.59);box(v,grate,q*4.8,-.25,0,.55,.35,L);box(v,metal,q*5.5,4.25,0,.9,.45,2);for(let k=0;k<3;k++){const b=box(v,metal,q*4.4,-.8,-2.5+k*2.5,.22,1.2,.22);b.rotation.z=q*.35}}
if(zone===2){box(v,dark,q*6.8,1.4,0,2.5,3.2,3.8);box(v,metal,q*6,3.8,0,.7,7,.65);box(v,violet,q*5.6,3.5,0,.09,5,.16);mesh(v,cyl,metal,q*7.5,1.8,-2,1.25,3.6,1.25);mesh(v,cyl,lime,q*7.5,3.7,-2,1.28,.13,1.28);for(let k=0;k<3;k++)box(v,violet,q*6.7,1.2+k*.53,1.94,.85,.055,.06);const a=box(v,trim,q*5.5,4.5,-1,.42,3.8,.55);a.rotation.z=q*.55;mesh(v,rockGeo,dark,q*10,3,-1,2.3,6,3.6);}}
if(zone===0){box(v,detailMat,0,5.25,0,10.8,.28,L);armorBox(v,metal,0,4.7,0,10.8,.55,.72);for(const q of [-1,1]){box(v,trim,q*3.1,4.97,0,.35,.3,L);box(v,cyan,q*3.1,4.79,0,.12,.05,L-.1)}box(v,cyan,0,4.38,0,5,.1,.18)}
if(zone===1){for(const q of [-1,1]){const a=box(v,metal,q*5.5,1.9,0,.38,4.2,.38);a.rotation.z=q*.12;} }
if(zone===2){const ring=mesh(v,new T.TorusGeometry(4.9,.18,8,24),violet,0,2.8,0,1,1,1);ring.scale.y=.8;}}
const seams=new T.Group();g.add(seams);for(const q of [-1,1]){box(seams,grate,q*2.65,.015,0,.14,.035,L-.12);for(let k=0;k<3;k++)box(seams,trim,q*3.75,.015,k*2.5-2.5,.32,.035,.28)}return {g,full,front,back,base,variants,seams,idx:null}}
function batchStatic(group){const bins=new Map();for(const m of [...group.children]){if(!m.isMesh||Array.isArray(m.material))continue;const key=m.geometry.uuid+':'+m.material.uuid;if(!bins.has(key))bins.set(key,[]);bins.get(key).push(m)}for(const ms of bins.values()){if(ms.length<2)continue;const batch=new T.InstancedMesh(ms[0].geometry,ms[0].material,ms.length);ms.forEach((m,i)=>{m.updateMatrix();batch.setMatrixAt(i,m.matrix);group.remove(m)});batch.instanceMatrix.needsUpdate=true;batch.castShadow=ms[0].castShadow;batch.receiveShadow=ms[0].receiveShadow;batch.computeBoundingSphere();group.add(batch)}}
for(let i=0;i<N;i++){const s=buildSection();s.variants.forEach(batchStatic);batchStatic(s.seams);segments.push(s)}
// The last encounter takes place on a separate circular platform.
const arena=new T.Group();scene.add(arena);arena.visible=false;
mesh(arena,cyl,floor,0,-.48,-5.7,11,.9,11);
mesh(arena,cyl,metal,0,-1.05,-5.7,11.4,.4,11.4);
const arenaRingGeo=new T.TorusGeometry(9.9,.12,8,64);
const ar=mesh(arena,arenaRingGeo,violet,0,.02,-5.7,1,1,1);ar.rotation.x=-Math.PI/2;
const inner=mesh(arena,new T.TorusGeometry(4,.07,6,40),cyan,0,.025,-5.7,1,1,1);inner.rotation.x=-Math.PI/2;
for(let i=0;i<10;i++){const a=i*Math.PI*2/10,x=Math.cos(a)*10,z=-5.7+Math.sin(a)*10;if(z>1&&Math.abs(x)<4.5)continue;box(arena,metal,x,2.2,z,.7,4.4,.7);box(arena,violet,x,3.6,z,.82,.16,.82);mesh(arena,cyl,grate,x,.2,z,.62,.4,.62)}
const reactor=new T.Group();arena.add(reactor);reactor.position.set(0,0,-13);
mesh(reactor,cyl,metal,0,1.8,0,2.1,3.6,2.1);mesh(reactor,cyl,cyan,0,3.8,0,1.3,.24,1.3);mesh(reactor,sphere,violet,0,4.8,0,.85,.85,.85);
const portal=mesh(arena,new T.TorusGeometry(3,.19,8,40),cyan,0,3,-15,1,1,1);portal.rotation.y=0;
batchStatic(arena);
const wood=surface(0x795238,.05,.92),woodDark=surface(0x34251f,.05,.85),brass=surface(0xb78a47,.68,.38),rope=surface(0x9b8666,.04,.94),sail=new T.MeshStandardMaterial({color:0xbab5a0,roughness:.95,side:T.DoubleSide}),ghostMat=surface(0x497e78,.3,.45),hiveMat=surface(0x294637,.4,.37),hiveShell=surface(0x526653,.45,.36),hiveGlow=new T.MeshBasicMaterial({color:0xa7ff63}),ghostGlow=new T.MeshBasicMaterial({color:0x75ffd5});
const archGeo=new T.TorusGeometry(5,.25,12,36),podGeo=new T.SphereGeometry(1,24,16),ribGeo=new T.TorusGeometry(1,.13,9,24),sailGeo=new T.PlaneGeometry(1,1);
const alienFloor=surface(0x536e66,.65,.42),pirateFloor=surface(0x8c6441,.04,.88);alienFloor.map=metal.map;pirateFloor.map=floor.map;alienFloor.normalMap=metal.normalMap;pirateFloor.normalMap=floor.normalMap;alienFloor.normalScale.setScalar(.45);pirateFloor.normalScale.setScalar(.45);alienFloor.side=pirateFloor.side=T.DoubleSide;
// Photographic PBR maps. Fetch only the selected world's small 1K maps; keep procedural maps if unavailable.
const textureSets={
 metal_plate:{materials:[floor,metal,alienFloor],normal:.7,tile:[3,3]},
 wood_planks:{materials:[wood,pirateFloor],normal:.85,tile:[2,2]},
 rock_boulder_cracked:{materials:[stone],normal:.95,tile:[2,2]}
};
const textureJobs=new Map();let loadedSets=new Set(),failedSets=new Set();
const txLoader=new T.TextureLoader();txLoader.setCrossOrigin('anonymous');
function textureDeadline(p,ms){return Promise.race([p,new Promise((_,reject)=>setTimeout(()=>reject(Error('texture timeout')),ms))])}
function getPbrURL(meta,id,map){const obj=meta?.[map]?.['1k'];const u=obj?.jpg?.url||obj?.png?.url;if(u&&u.startsWith('https://dl.polyhaven.org/'))return u;
 const suffix=map==='Diffuse'?'diff':map==='nor_gl'?'nor_gl':map==='Rough'?'rough':map==='Metal'?'metal':'';
 return 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/'+id+'/'+id+'_'+suffix+'_1k.jpg'}
async function loadPbr(id){if(textureJobs.has(id))return textureJobs.get(id);const job=(async()=>{try{let meta=null;try{const res=await textureDeadline(fetch('https://api.polyhaven.com/files/'+id),4500);if(res.ok)meta=await res.json()}catch{}
 const maps=await Promise.allSettled(['Diffuse','nor_gl','Rough'].map(async map=>{const tex=await textureDeadline(txLoader.loadAsync(getPbrURL(meta,id,map)),9000);tex.colorSpace=map==='Diffuse'?T.SRGBColorSpace:T.NoColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());tex.repeat.set(...textureSets[id].tile);return tex}));
 if(maps[0].status!=='fulfilled'){for(const m of maps)if(m.status==='fulfilled')m.value.dispose();throw Error('albedo unavailable')}
 const [albedo,normal,rough]=maps.map(x=>x.status==='fulfilled'?x.value:null);
 for(const mat of textureSets[id].materials){mat.map=albedo;mat.color.setHex(0xffffff);if(normal){mat.normalMap=normal;mat.normalScale.setScalar(textureSets[id].normal);mat.bumpMap=null}if(rough){mat.roughnessMap=rough;mat.roughness=1}mat.needsUpdate=true}
 loadedSets.add(id);
 }catch(e){failedSets.add(id);console.warn('PBR fallback',id,e)}
 if($('pbrState'))$('pbrState').textContent=loadedSets.size?'PHOTO TEXTURES · '+loadedSets.size+' SET'+(loadedSets.size===1?'':'S')+' LOADED':'BUILT-IN MATERIALS · PHOTO MAPS OPTIONAL';
 })();textureJobs.set(id,job);return job}
function prepareWorldTextures(id){if($('quality').value==='low'){if(!loadedSets.size)$('pbrState').textContent='BUILT-IN MATERIALS · LOW MODE';return;}if(!loadedSets.size&&!failedSets.size)$('pbrState').textContent='LOADING PHOTO TEXTURES…';loadPbr('metal_plate');loadPbr('rock_boulder_cracked');if(id==='pirate')loadPbr('wood_planks')}
const waterMat=new T.ShaderMaterial({uniforms:{time:{value:0},acid:{value:0},fogTint:{value:new T.Color(0x152637)}},vertexShader:liquidVertex,fragmentShader:'varying vec3 wp;uniform float time;uniform float acid;uniform vec3 fogTint;'+noiseGLSL+'float wave(vec2 p){return .5*sin(dot(p,vec2(.65,.39))+time*1.4)+.21*sin(dot(p,vec2(-1.2,.83))-time*1.7)+.09*sin(dot(p,vec2(2.4,1.7))+time*2.1)+.14*fbm(p*.9+time*.13);}void main(){vec2 p=wp.xz;float h=wave(p);vec3 n=normalize(vec3(h-wave(p+vec2(.2,0)),.2,h-wave(p+vec2(0,.2))));vec3 v=normalize(cameraPosition-wp);float fres=pow(1.-clamp(dot(n,v),0.,1.),4.);float spec=pow(max(0.,dot(reflect(-normalize(vec3(-.4,.85,.25)),n),v)),55.);float foam=smoothstep(.58,.8,h+.11*fbm(p*3.));vec3 deep=mix(vec3(.017,.065,.09),vec3(.018,.11,.025),acid);vec3 sky=mix(vec3(.25,.36,.43),vec3(.15,.43,.09),acid);vec3 c=mix(deep,sky,fres)+spec*.42+foam*mix(vec3(.34,.45,.46),vec3(.25,.55,.13),acid);float fog=1.-exp(-.00030*pow(distance(cameraPosition,wp),2.));gl_FragColor=vec4(mix(c,fogTint,fog),1.);}'});const ocean=mesh(scene,new T.PlaneGeometry(200,200),waterMat,0,-3.6,0,1,1,1);ocean.rotation.x=-Math.PI/2;ocean.visible=false;
// Imported CC0 props are normalized once; repeated instances share their geometry and materials.
const propSpecs={barrel_03:{height:1.55,maxTriangles:14000},wine_barrel_01:{height:1.55,maxTriangles:24000},boulder_01:{height:7.8,maxTriangles:65000}};
const propAssets=new Map(),propJobs=new Map();let modelEpoch=0,propLoader=null;
function modelFile(meta,id){const one=meta?.gltf?.['1k'];const list=[];function scan(o){if(!o||typeof o!=='object')return;if(typeof o.url==='string'&&/\.gltf(?:\?|$)/i.test(o.url)&&o.url.startsWith('https://dl.polyhaven.org/'))list.push({url:o.url,size:o.size||0});for(const v of Object.values(o))if(typeof v==='object')scan(v)}scan(one);const found=list[0];return found?.url||'https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/'+id+'/'+id+'_1k.gltf'}
async function loadProp(id){if(propJobs.has(id))return propJobs.get(id);const job=(async()=>{try{let meta=null;try{const r=await textureDeadline(fetch('https://api.polyhaven.com/files/'+id),4500);if(r.ok)meta=await r.json()}catch{}
 const url=modelFile(meta,id);const entry=meta?.gltf?.['1k'];let declaredBytes=0;const seenURLs=new Set();function sumFiles(o){if(!o||typeof o!=='object')return;if(typeof o.url==='string'&&!seenURLs.has(o.url)){seenURLs.add(o.url);declaredBytes+=Number(o.size)||0}for(const v of Object.values(o))if(typeof v==='object')sumFiles(v)}sumFiles(entry);if(declaredBytes>18*1024*1024)throw Error('asset exceeds declared mobile download budget');if(!propLoader){const m=await textureDeadline(import('three/addons/loaders/GLTFLoader.js'),6000);propLoader=new m.GLTFLoader()}
 const gltf=await textureDeadline(propLoader.loadAsync(url),18000);const src=gltf.scene;src.updateMatrixWorld(true);let tris=0;src.traverse(o=>{if(o.isMesh){const a=o.geometry.index||o.geometry.attributes.position;tris+=a.count/3;o.castShadow=true;o.receiveShadow=true}});if(tris>propSpecs[id].maxTriangles){src.traverse(o=>{if(o.isMesh){o.geometry?.dispose();for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose()}}});throw Error('model exceeds mobile triangle budget')}
 const b=new T.Box3().setFromObject(src),size=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());if(!Number.isFinite(size.y)||size.y<.001)throw Error('invalid model bounds');const k=propSpecs[id].height/size.y;const root=new T.Group();src.scale.multiplyScalar(k);src.position.set(-c.x*k,-b.min.y*k,-c.z*k);root.add(src);propAssets.set(id,root);modelEpoch++;$('modelState').textContent='SCANNED PROPS · '+propAssets.size+' LOADED';
 }catch(e){console.warn('Optional prop fallback',id,e);if(!propAssets.size)$('modelState').textContent='BUILT-IN MODELS · FALLBACK'} })();propJobs.set(id,job);return job}
function prepareProps(id){if($('quality').value==='low')return;if(!propAssets.size)$('modelState').textContent='LOADING OPTIONAL GLTF PROPS…';loadProp(id==='pirate'?'wine_barrel_01':id==='reactor'?'barrel_03':'boulder_01');if(id!=='alien')loadProp('boulder_01')}
function propClone(id){if($('quality').value==='low')return null;const m=propAssets.get(id);return m?m.clone(true):null}
function detailProp(parent,id,x,y,z,scale=1,rot=0){const p=propClone(id);if(!p)return false;p.position.set(x,y,z);p.scale.setScalar(scale);p.rotation.y=rot;parent.add(p);return true}
function worldSection(id,zone,idx,gap,kind){const g=new T.Group(),odd=Math.abs(idx)%3;
 if(id==='alien'){
  if(zone===0&&kind===0){const arch=mesh(g,archGeo,hiveShell,0,2.1,0,1.14,.86,1);box(g,metal,0,5.6,0,10.6,.38,.55);box(g,cyan,0,5.37,0,5,.06,.12);}
  for(const q of [-1,1]){
   if(zone===0&&kind===0){box(g,detailMat,q*5.7,2.5,0,.7,5,L-.15);for(let k=0;k<3;k++)box(g,cyan,q*5.3,1+k*1.1,-1.7,.08,.08,3.8);mesh(g,podGeo,hiveShell,q*6.4,1.4,2,1.6,2.4,1.4)}
   else if(kind===3){const pod=mesh(g,podGeo,hiveMat,q*(6.7+odd*.5),1.2,-1.4,2.4,3.1,2.7);pod.rotation.z=q*.2;mesh(g,podGeo,hiveGlow,q*5.35,1.5,-1.1,.38,.85,.39);for(let k=0;k<3;k++){const rib=mesh(g,ribGeo,hiveShell,q*(6.3+k*.8),2.6+k*.55,1.5-k,1.5,2.2,1);rib.rotation.y=q*.5}if(!detailProp(g,'boulder_01',q*14,-5,0,1.15,idx*.9))mesh(g,rockGeo,hiveMat,q*12,-2,0,4.4,6.6,5.5)}
   box(g,hiveGlow,q*4.25,.13,0,.12,.08,L);
  }
  if(zone===1&&kind===3&&odd===0){const arch=mesh(g,archGeo,hiveShell,0,2.4,-1,1.3,1.4,1);mesh(g,podGeo,hiveGlow,0,7.2,-1,.55,.3,.5)}
 }else{
  for(const q of [-1,1]){box(g,woodDark,q*4.5,.32,0,.35,.64,L);box(g,wood,q*4.6,1.12,0,.16,.17,L);for(let k=0;k<3;k++)box(g,wood,q*4.55,.65,-2.7+2.7*k,.17,1.25,.17);
   if(!gap)for(let k=0;k<4;k++)box(g,woodDark,q*(.55+k*1.03),.009,0,.035,.025,L);
   if(kind===0){box(g,wood,q*5.2,-.4,0,1.35,1.5,L);if(!detailProp(g,'wine_barrel_01',q*5.45,0,-2,.8,idx*.7)){mesh(g,cyl,wood,q*5.45,.55,-2,.6,1.1,.6);for(const y of [.23,.82])mesh(g,cyl,brass,q*5.45,y,-2,.63,.1,.63)}const cannon=mesh(g,cyl,dark,q*5.2,.7,1,.28,1.6,.28);cannon.rotation.z=q*Math.PI/2}
   else if(kind===2){if(!detailProp(g,'boulder_01',q*(13+odd*2),-5,0,1.1,idx*.7))mesh(g,rockGeo,stone,q*(12+odd*2),-2,0,4,5,4.6);if(odd===1)cable(g,[q*4.5,.9,-4],[q*4.5,.9,4],.075,rope)}
   if(odd===0){box(g,woodDark,q*5.1,2.7,1,.34,5.4,.34);mesh(g,podGeo,ghostGlow,q*5.1,4.8,1,.18,.23,.18)}
  }
  if(kind===3&&odd===0){mesh(g,cyl,woodDark,0,7.8,-1,.24,3.6,.24);const mast=mesh(g,cyl,woodDark,0,7.1,-1,.15,9.6,.15);mast.rotation.z=Math.PI/2;const cloth=mesh(g,sailGeo,sail,0,5.1,-1.1,8.5,3.6,1);for(const q of [-1,1])cable(g,[0,8,-1],[q*4.5,1.2,2],.055,rope)}
 }batchStatic(g);return g}
// Distinct blocks of architecture rather than repeating the same corridor every 8m.
const hallMat=surface(0x46525c,.48,.66),hullMat=surface(0x293d48,.7,.52),ribMat=surface(0x304438,.25,.5),glassMat=new T.MeshStandardMaterial({color:0x5ba9b9,metalness:.18,roughness:.27,transparent:true,opacity:.32,depthWrite:false}),hazardMat=surface(0xc69a37,.2,.6);
const fanGeo=new T.TorusGeometry(.92,.10,8,24);
const layouts={reactor:['TURBINE HALL','SERVICE TUNNEL','PUMP STATION','COLLAPSED GANTRY'],alien:['CARGO BAY','OBSERVATION DECK','BIO LAB','HIVE NEST'],pirate:['GUN DECK','BROKEN BRIDGE','WRECK FIELD','STORM RIGGING']};
function setpieceIndex(idx,zone){return ((Math.floor(Math.max(0,idx)/8)+zone*2)%4+4)%4}
function setpiece(id,zone,idx,kind,gap){const g=new T.Group(),odd=Math.abs(idx)%4;
 for(const q of [-1,1]){
  if(id==='reactor'){
   if(kind===0){armorBox(g,hallMat,q*8.4,2.4,0,3.8,4.8,6.8);const fan=mesh(g,fanGeo,trim,q*6.45,2.65,-.7,1.35,1.35,1);fan.rotation.y=q*Math.PI/2;for(let k=0;k<4;k++){const a=k*Math.PI/4,b=box(g,dark,q*6.4,2.65+Math.cos(a)*.1,-.7+Math.sin(a)*.1,.12,2.1,.24);b.rotation.x=a}box(g,cyan,q*6.25,4.3,0,.1,.09,6)}
   if(kind===1){armorBox(g,metal,q*5.25,2.5,0,.65,5,L-.1);for(let k=0;k<3;k++)box(g,grate,q*4.86,1.2+k*.9,-.6,.12,.26,4.6);box(g,cyan,q*4.86,4.4,0,.08,.08,L)}
   if(kind===2){mesh(g,cyl,hallMat,q*7.7,3,0,1.65,6,1.65);for(const y of [.5,2.4,4.9])mesh(g,cyl,trim,q*7.7,y,0,1.78,.18,1.78);cable(g,[q*7.7,4.5,-1],[q*5.2,4.5,-3],.22,red);box(g,hazardMat,q*5.4,.7,-2.5,.4,1.4,.5)}
   if(kind===3){mesh(g,rockGeo,stone,q*12,-1,0,4.2,6,4);const b=armorBox(g,metal,q*6.4,2.8,-1,.6,6,.55);b.rotation.z=q*.34;box(g,dark,q*7.6,-.65,0,2,.8,L);box(g,danger,q*4.35,.2,0,.08,.08,L)}
  }else if(id==='alien'){
   if(kind===0){armorBox(g,hullMat,q*6.8,2.7,0,2.4,5.4,L-.1);for(let k=0;k<3;k++)box(g,cyan,q*5.55,1.2+k*1.1,0,.08,.07,5.9)}
   if(kind===1){armorBox(g,hullMat,q*6.6,.7,0,1.4,1.4,L);box(g,glassMat,q*6.2,3.2,0,.10,4.0,L-.3);box(g,cyan,q*6.05,5.2,0,.12,.13,L);for(let k=0;k<2;k++)mesh(g,podGeo,hiveGlow,q*10,3+k*2,-2.2,1.1,.20,1.1)}
   if(kind===2){mesh(g,cyl,hiveShell,q*6.4,1.8,0,1.25,3.6,1.25);mesh(g,cyl,glassMat,q*6.4,2.4,0,1.3,2.6,1.3);mesh(g,podGeo,hiveGlow,q*6.4,2.6,0,.57,.91,.57);for(const y of [.65,3.65])mesh(g,cyl,hullMat,q*6.4,y,0,1.38,.22,1.38)}
   if(kind===3){for(let k=0;k<4;k++){const a=mesh(g,cone,ribMat,q*(5.6+k*.9),1.8+k*.65,-2+k, .35,3.5,.4);a.rotation.z=q*.55}mesh(g,podGeo,hiveMat,q*7.8,1.1,0,2.2,2.3,3.3);mesh(g,podGeo,hiveGlow,q*6.5,1.5,0,.34,.61,.4)}
  }else{
   if(kind===0){armorBox(g,woodDark,q*5.25,.7,0,1.3,1.4,L);const cannon=mesh(g,cyl,grate,q*5.65,1.55,0,.32,2.2,.32);cannon.rotation.z=q*Math.PI/2;mesh(g,cyl,brass,q*6.6,1.55,0,.36,.15,.36)}
   if(kind===1){for(let k=0;k<3;k++){const plank=box(g,woodDark,q*(5.2+k*.62),.1+k*.45,-2+k*1.6,.24,2.1,.24);plank.rotation.z=q*.55}cable(g,[q*4.5,.8,-4],[q*6.3,2.1,3],.085,rope)}
   if(kind===2){const wreck=armorBox(g,woodDark,q*9.5,-1.2,0,2.8,2.6,6.2);wreck.rotation.z=q*.34;const mast=mesh(g,cyl,wood,q*10,2,-1,.17,6.2,.17);mast.rotation.z=q*.6;mesh(g,rockGeo,stone,q*14,-2,0,3.8,5,4.4)}
   if(kind===3){box(g,woodDark,q*5.3,3.1,-1,.34,6.2,.34);for(let k=0;k<3;k++)cable(g,[q*4.65,.9,-3+k*2.7],[q*5.3,6.2,-1],.047,rope);mesh(g,podGeo,ghostGlow,q*5.3,5.1,-1,.22,.35,.22)}
  }
 }
 if(id==='reactor'&&kind===1){box(g,detailMat,0,5.25,0,10.6,.3,L);box(g,cyan,0,4.99,0,5.7,.08,.18)}
 if(id==='alien'&&kind===2&&odd===0){const arch=mesh(g,archGeo,hiveShell,0,3.0,0,1.16,.65,1);arch.position.y=6.9}
 if(id==='pirate'&&kind===3&&odd===0){mesh(g,sailGeo,sail,0,6.8,-1,9,3,1);box(g,woodDark,0,8.5,-1,9.5,.22,.22)}
 batchStatic(g);return g
}
const leafMat=surface(0x3c7540,.04,.86),barkMat=surface(0x58452d,.06,.92),mossMat=surface(0x536d35,.02,.94),ruinMat=surface(0xa19779,.10,.9),crystalMat=new T.MeshPhysicalMaterial({color:0x8c74df,metalness:.25,roughness:.22,clearcoat:.6,emissive:0x24134e,emissiveIntensity:.75});
const crystalGeo=new T.CylinderGeometry(0,.65,2.4,6),foliageGeo=new T.IcosahedronGeometry(1,1);
function evolutionScenery(l,idx,gap){const g=new T.Group(),v=Math.abs(idx)%4;
for(const q of [-1,1]){
if(l===0){const xx=q*(6.4+v*.45);mesh(g,cyl,barkMat,xx,3.4,0,.49,6.8,.49);for(let k=0;k<4;k++){const a=mesh(g,foliageGeo,leafMat,xx+Math.sin(k*2)*1.6,5.6+k*.65,-1.7+k*.8,2.4,1.4,2.1);a.rotation.y=idx*.5+k}for(let k=0;k<3;k++){const a=mesh(g,cone,mossMat,q*(4.8+k*.65),.5,2-k*1.8,.6,1.15,.6);a.rotation.z=q*.2}mesh(g,rockGeo,stone,q*5.7,.15,-2,1.3,.75,1.7)}
if(l===1){mesh(g,cyl,ruinMat,q*6.2,2.2,0,.75,4.4,.75);for(const y of [.22,4.4])armorBox(g,ruinMat,q*6.2,y,0,1.85,.44,1.85);armorBox(g,mossMat,q*6.2,4.65,0,1.65,.12,1.65);const fallen=mesh(g,cyl,ruinMat,q*8,1.3,-1,.6,4,.6);fallen.rotation.z=q*.76;box(g,ruinMat,q*9,2.4,0,3.2,4.8,5.8)}
if(l===2){armorBox(g,metal,q*4.55,-.4,0,.4,.7,L);for(let k=0;k<2;k++)cable(g,[q*4.5,-.4,-2+k*4],[q*6.2,5,-2+k*4],.08,trim);mesh(g,rockGeo,stone,q*15,-8,0,5,12,5)}
if(l===3){for(let k=0;k<4;k++){const c=mesh(g,crystalGeo,crystalMat,q*(5.6+k*.7),.8+k*.25,-2+k*1.25,.65+k*.13,1.15+k*.3,.65+k*.13);c.rotation.z=q*(.12+k*.17)}mesh(g,rockGeo,stone,q*10,2,0,3,5,4);box(g,violet,q*4.35,.2,0,.08,.08,L)}
}
if(l===1&&v===0){armorBox(g,ruinMat,0,5.1,0,13,.8,1.1);for(const q of [-1,1])box(g,ruinMat,q*4.7,4.3,0,.4,1.5,1.2)}
if(l===2&&v===0)for(const q of [-1,1])mesh(g,cyl,metal,q*6.1,3,0,.32,6,.32);
batchStatic(g);return g}
function syncWorldSegment(s,idx,zone){const l=levelAt(timeAtDistance(idx*L));s.variants.forEach(g=>g.visible=false);s.seams.visible=s.full.visible&&(l===2||l===3);
const mat=l===0||l===1?ruinMat:l===3?dark:floor;for(const m of [s.full,s.front,s.back])m.material=mat;mat.side=T.DoubleSide;
const key=l+':'+Math.abs(idx)%4+':'+!s.full.visible;if(key!==s.extraKey){if(s.extra){s.g.remove(s.extra);s.extra.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}s.extra=evolutionScenery(l,idx,!s.full.visible);s.g.add(s.extra);s.extraKey=key}
}
function legacySyncWorldSegment(s,idx,zone){const alt=world!=='reactor',kind=setpieceIndex(idx,zone);s.variants.forEach((g,j)=>g.visible=!alt&&j===zone&&(zone!==0||kind===1));s.seams.visible=!alt&&s.full.visible;
 const mat=world==='alien'?alienFloor:world==='pirate'?pirateFloor:floor;for(const m of [s.full,s.front,s.back])m.material=mat;
 const cacheKey=world+':'+zone+':'+kind+':'+Math.abs(idx)%12+':'+!s.full.visible+':'+modelEpoch+':'+$('quality').value;if(cacheKey!==s.extraKey){if(s.extra){s.g.remove(s.extra);s.extra.traverse(child=>{if(child.isInstancedMesh)child.dispose()});s.extra=null}if(alt){s.extra=worldSection(world,zone,idx,!s.full.visible,kind);s.g.add(s.extra)}else{const g=new T.Group();if(zone===0&&Math.abs(idx)%3===0){for(const q of [-1,1])detailProp(g,'barrel_03',q*5.8,0,2,.75,idx*.3)}if(zone===1&&Math.abs(idx)%3===0)for(const q of [-1,1])detailProp(g,'boulder_01',q*15,-4,0,1.15,idx*.8);s.extra=g;s.g.add(g)}const decor=setpiece(world,zone,idx,kind,!s.full.visible);s.extra.add(decor);s.extraKey=cacheKey}
}
const altArenas={};
for(const id of ['alien','pirate']){const g=new T.Group();scene.add(g);g.visible=false;altArenas[id]=g;
 mesh(g,cyl,id==='alien'?alienFloor:pirateFloor,0,-.48,-5.7,11,.9,11);
 const ring=mesh(g,new T.TorusGeometry(9.7,.12,7,48),id==='alien'?hiveGlow:ghostGlow,0,.04,-5.7,1,1,1);ring.rotation.x=-Math.PI/2;
 for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.cos(a)*9,z=-5.7+Math.sin(a)*9;if(id==='alien'){mesh(g,podGeo,hiveMat,x,1.7,z,1.2,3.6,1.3);mesh(g,podGeo,hiveGlow,x,4.1,z,.35,.6,.35)}else{box(g,woodDark,x,1.5,z,.38,3,.38);mesh(g,podGeo,ghostGlow,x,3.05,z,.23,.35,.23)}}
 if(id==='alien'){mesh(g,podGeo,hiveShell,0,3,-13,3,4,2);mesh(g,podGeo,hiveGlow,0,3.2,-11.2,1.2,1.5,.5)}else{mesh(g,cyl,woodDark,0,5,-12,.35,10,.35);mesh(g,sailGeo,sail,0,6,-12,12,5,1);for(const q of [-1,1])box(g,wood,q*7,1,-11,2,2,4)}
 batchStatic(g)
}
function robot(big=false){const g=new T.Group();armorBox(g,dark,0,1.42,0,.9,1.15,.62);armorBox(g,red,0,1.61,.12,1.08,.75,.66);for(const q of [-1,1]){armorBox(g,trim,q*.27,1.74,.47,.28,.43,.09);mesh(g,cyl,dark,q*.32,.94,0,.23,.22,.23)}mesh(g,sphere,lime,0,1.62,.49,.18,.18,.08);armorBox(g,metal,0,2.25,0,.73,.6,.58);box(g,danger,0,2.31,.31,.52,.11,.08);const arms=[];for(const q of [-1,1]){const a=new T.Group();a.position.set(q*.71,1.77,0);g.add(a);arms.push(a);armorBox(a,metal,0,-.15,0,.52,.55,.62);mesh(a,cyl,dark,0,-.43,0,.19,.18,.19);armorBox(a,red,q*.11,-.65,.18,.37,.75,.44);armorBox(a,trim,q*.11,-.86,.36,.25,.23,.14);box(g,dark,q*.32,.48,0,.37,.88,.45);box(g,metal,q*.32,.1,.14,.47,.21,.69)}g.userData.arms=arms;if(big){g.scale.setScalar(2.2);for(const q of [-1,1])mesh(g,cone,metal,q*.39,2.7,0,.18,.6,.18)}return g}
// One skinned GLB, cached and cloned; procedural fallback remains available.
let robotAsset=null,cloneSkeleton=null,assetStatus='FALLBACK',activeActors=new Set();
const ASSET_URL='https://raw.githubusercontent.com/mrdoob/three.js/r160/examples/models/gltf/RobotExpressive/RobotExpressive.glb';
function importActor(big=false){
 if(!robotAsset||!cloneSkeleton)return robot(big);
 const root=new T.Group(),model=cloneSkeleton(robotAsset.scene),bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3()),scale=(big?4.7:2.35)/Math.max(size.y,.01);
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});model.scale.multiplyScalar(scale);model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);root.add(model);
 const mixer=new T.AnimationMixer(model),actions=new Map();for(const clip of robotAsset.animations)actions.set(clip.name.toLowerCase(),mixer.clipAction(clip));
 root.userData={arms:[],mixer,actions,action:null,pose:'',lastPoseTime:-100,imported:true,model};
 setActorPose(root,big?'idle':'running');return root;
}
function setActorPose(actor,name,once=false){const d=actor.userData;if(!d.mixer||d.pose===name)return;const next=d.actions.get(name)||d.actions.get('idle')||d.actions.values().next().value;if(!next)return;if(d.action&&d.action!==next)d.action.fadeOut(.16);next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);next.clampWhenFinished=once;next.fadeIn(.16).play();d.action=next;d.pose=name;}
const bossHolder=new T.Group();scene.add(bossHolder);bossHolder.scale.setScalar(1.13);let boss=robot(true);bossHolder.add(boss);bossHolder.visible=false;
async function loadRobot(){try{const modules=await Promise.race([Promise.all([import('three/addons/loaders/GLTFLoader.js'),import('three/addons/utils/SkeletonUtils.js')]),new Promise((_,reject)=>setTimeout(()=>reject(new Error('loader timeout')),6000))]);const loader=new modules[0].GLTFLoader();const gltf=await Promise.race([loader.loadAsync(ASSET_URL),new Promise((_,reject)=>setTimeout(()=>reject(new Error('model timeout')),9000))]);if(!gltf.scene||!gltf.animations.length)throw Error('Missing actor data');robotAsset=gltf;cloneSkeleton=modules[1].clone;bossHolder.remove(boss);boss=importActor(true);bossHolder.add(boss);assetStatus='GLB READY';}catch(err){console.warn('GLB unavailable; using built-in robots',err)}$('assetState').textContent=assetStatus==='GLB READY'?'ANIMATED 3D MODEL READY':'BUILT-IN ROBOT MODE';}

const hands=new T.Group();camera.add(hands);scene.add(camera);const glove=surface(0x22272b,.32,.55),handL=new T.Group(),handR=new T.Group();hands.add(handL,handR);for(const h of [handL,handR]){mesh(h,sphere,glove,0,0,0,.24,.25,.35);box(h,metal,0,-.15,.18,.33,.32,.38);box(h,cyan,0,.15,.13,.26,.045,.18);for(let k=0;k<4;k++)mesh(h,sphere,glove,(k-1.5)*.095,.055,-.24,.058,.12,.12);box(h,trim,0,.02,.22,.28,.05,.22)}
// HUD demonstrator: articulated SVG athlete with torso, limb segments, boots and gloves.
const poseLibrary={
 'RUN':[[0,0],[0,0],[-13,3],[-21,16],[-13,20],[13,3],[21,16],[13,20],[-7,26],[-11,43],[-15,62],[7,26],[11,43],[15,62]],
 'JUMP':[[0,-10],[0,-10],[-13,-7],[-23,-20],[-19,-32],[13,-7],[23,-20],[19,-32],[-7,16],[-23,29],[-12,41],[7,16],[23,29],[12,41]],
 'DUCK':[[0,14],[0,14],[-13,17],[-23,7],[-10,1],[13,17],[23,7],[10,1],[-7,40],[-24,45],[-20,62],[7,40],[24,45],[20,62]],
 'SQUAT':[[0,13],[0,13],[-13,16],[-20,27],[-8,28],[13,16],[20,27],[8,28],[-7,39],[-26,44],[-22,62],[7,39],[26,44],[22,62]],
 'DODGE LEFT':[[-14,3],[-12,4],[-25,7],[-35,18],[-28,23],[1,7],[9,17],[2,24],[-17,30],[-29,45],[-32,62],[-3,30],[11,46],[25,62]],
 'DODGE RIGHT':[[14,3],[12,4],[-1,7],[-9,17],[-2,24],[25,7],[35,18],[28,23],[3,30],[-11,46],[-25,62],[17,30],[29,45],[32,62]],
 'REACH UP':[[0,0],[0,0],[-13,3],[-23,-12],[-20,-30],[13,3],[23,-12],[20,-30],[-7,26],[-9,44],[-10,62],[7,26],[9,44],[10,62]],
 'STAR POSE':[[0,0],[0,0],[-13,3],[-28,-4],[-43,-10],[13,3],[28,-4],[43,-10],[-7,26],[-20,43],[-34,62],[7,26],[20,43],[34,62]],
 'LEFT PUNCH':[[0,0],[0,0],[-13,3],[-28,0],[-43,-2],[13,3],[22,19],[8,7],[-7,26],[-12,43],[-16,62],[7,26],[13,44],[20,62]],
 'RIGHT PUNCH':[[0,0],[0,0],[-13,3],[-22,19],[-8,7],[13,3],[28,0],[43,-2],[-7,26],[-13,44],[-20,62],[7,26],[12,43],[16,62]],
 'LEFT HOOK':[[-3,0],[-3,0],[-16,3],[-30,-1],[-8,-10],[10,3],[20,18],[6,7],[-10,26],[-16,43],[-20,62],[4,26],[11,43],[18,62]],
 'RIGHT HOOK':[[3,0],[3,0],[-10,3],[-20,18],[-6,7],[16,3],[30,-1],[8,-10],[-4,26],[-11,43],[-18,62],[10,26],[16,43],[20,62]]
};
let avatarPose=null,avatarLast=-1,avatarKey='';
const avatarParts={};for(const id of ['head','visor','torso','belt','la1','la2','ra1','ra2','ll1','ll2','rl1','rl2','gl','gr','bl','br','chest'])avatarParts[id]=$('av-'+id);
function renderAvatar(move,near,t){
 const key=move==='PUNCH'&&near?near.hand+' '+(near.style==='HOOK'?'HOOK':'PUNCH'):move;
 const target=(poseLibrary[key]||poseLibrary.RUN).map(p=>p.slice());
 if(key==='RUN'){const w=Math.sin(t*12);target[3][0]-=w*5;target[3][1]+=w*9;target[4][1]+=w*13;target[6][0]+=w*5;target[6][1]-=w*9;target[7][1]-=w*13;target[9][1]+=Math.max(0,w)*8;target[12][1]+=Math.max(0,-w)*8}
 const k=avatarLast<0||t<avatarLast?1:1-Math.exp(-Math.max(0,t-avatarLast)*18);avatarLast=t;avatarKey=key;
 if(!avatarPose)avatarPose=target.map(p=>p.slice());else for(let i=0;i<target.length;i++)for(let j=0;j<2;j++)avatarPose[i][j]+=(target[i][j]-avatarPose[i][j])*k;
 const p=avatarPose.map(v=>[50+v[0],43+v[1]]);
 const seg=(id,i,j)=>{const o=avatarParts[id];o.setAttribute('x1',p[i][0]);o.setAttribute('y1',p[i][1]);o.setAttribute('x2',p[j][0]);o.setAttribute('y2',p[j][1])};
 for(const [id,i,j] of [['la1',2,3],['la2',3,4],['ra1',5,6],['ra2',6,7],['ll1',8,9],['ll2',9,10],['rl1',11,12],['rl2',12,13]])seg(id,i,j);
 const poly=(id,pts)=>avatarParts[id].setAttribute('points',pts.map(v=>v.join(',')).join(' '));
 poly('torso',[[p[2][0]-2,p[2][1]-3],[p[5][0]+2,p[5][1]-3],[p[11][0]+4,p[11][1]+3],[p[8][0]-4,p[8][1]+3]]);
 poly('belt',[[p[8][0]-4,p[8][1]-2],[p[11][0]+4,p[11][1]-2],[p[11][0]+4,p[11][1]+4],[p[8][0]-4,p[8][1]+4]]);
 const at=(id,x,y)=>{avatarParts[id].setAttribute('transform','translate('+x+' '+y+')')};
 at('head',p[0][0],p[0][1]-13);at('visor',p[0][0],p[0][1]-13);at('chest',p[1][0],p[1][1]+10);at('gl',...p[4]);at('gr',...p[7]);at('bl',...p[10]);at('br',...p[13]);
}
function silhouetteWall(type){const shape=new T.Shape();shape.moveTo(-4.2,0);shape.lineTo(4.2,0);shape.lineTo(4.2,3.8);shape.lineTo(-4.2,3.8);shape.closePath();
const points=type==='STAR POSE'?[[0,2.85],[.26,2.65],[.28,2.35],[1.55,2.5],[1.68,2.23],[.5,1.9],[.46,1.45],[1.22,.16],[.73,.12],[0,1.05],[-.73,.12],[-1.22,.16],[-.46,1.45],[-.5,1.9],[-1.68,2.23],[-1.55,2.5],[-.28,2.35],[-.26,2.65]]:[[0,2.8],[.27,2.6],[.26,2.28],[.53,2.5],[.65,3.15],[.96,3.15],[.97,2.35],[.48,1.93],[.43,1.25],[.5,.12],[.1,.12],[0,1.0],[-.1,.12],[-.5,.12],[-.43,1.25],[-.48,1.93],[-.97,2.35],[-.96,3.15],[-.65,3.15],[-.53,2.5],[-.26,2.28],[-.27,2.6]];
const hole=new T.Path();points.forEach((p,i)=>i?hole.lineTo(p[0],p[1]):hole.moveTo(p[0],p[1]));hole.closePath();shape.holes.push(hole);
const g=new T.Group();const wall=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.28,bevelEnabled:false}),[metal,dark]);g.add(wall);const outline=new T.LineLoop(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(p[0],p[1],.3))),new T.LineBasicMaterial({color:0xd9ff49}));g.add(outline);for(const q of [-1,1]){box(g,danger,q*4.0,1.9,.32,.11,3.8,.07);box(g,cyan,q*2.8,3.3,.32,1.6,.08,.07)}return g}
const droneCore=surface(0x33465a,.8,.28),dronePlate=surface(0x6a7585,.72,.35);
const rotorGeo=new T.TorusGeometry(.36,.055,6,16),shellGeo=new T.IcosahedronGeometry(1,1);
function drone(big=false){
 const g=new T.Group(),rotors=[];mesh(g,shellGeo,droneCore,0,0,0,.62,.31,.48);mesh(g,sphere,dronePlate,0,.04,.05,.43,.22,.35);mesh(g,sphere,danger,0,.02,.43,.16,.12,.08);
 for(const q of [-1,1]){const wing=box(g,dronePlate,q*.55,0,0,.83,.14,.27);wing.rotation.z=q*.10;const h=new T.Group();g.add(h);h.position.set(q*.94,.08,0);const ring=mesh(h,rotorGeo,metal,0,0,0,1,1,1);ring.rotation.x=Math.PI/2;const blade=new T.Group();h.add(blade);box(blade,grate,0,0,0,.64,.035,.075);box(blade,grate,0,0,0,.075,.035,.64);rotors.push(blade);box(g,cyan,q*.62,.09,.13,.32,.045,.045)}
 g.userData.rotors=rotors;if(big)g.scale.setScalar(1.65);return g
}
const chitin=surface(0x263e34,.42,.38),bone=surface(0xb4bd9b,.05,.74),coatMat=surface(0x203b39,.12,.87),leather=surface(0x302a25,.08,.8);function themedBoss(id){const g=new T.Group(),limbs=[],body=id==='alien'?hiveShell:ghostMat,glow=id==='alien'?hiveGlow:ghostGlow;
 if(id==='alien'){mesh(g,podGeo,body,0,2.35,0,1.15,1.45,.85);mesh(g,podGeo,hiveMat,0,3.65,.18,.95,.72,.72);for(const q of [-1,1]){mesh(g,podGeo,glow,q*.38,3.72,.79,.24,.14,.12);const arm=new T.Group();g.add(arm);arm.position.set(q*.94,2.9,0);mesh(arm,podGeo,body,q*.46,-.55,0,.35,1,.36);mesh(arm,cone,body,q*.8,-1.35,.2,.39,.85,.4);limbs.push(arm);mesh(g,podGeo,body,q*.65,.75,0,.46,.95,.5);for(let j=0;j<3;j++){const h=mesh(g,cone,hiveMat,q*(.6+j*.25),3.7-j*.42,-.45,.25,.9,.3);h.rotation.z=-q*.7}}mesh(g,podGeo,glow,0,2.35,.74,.34,.45,.15);for(const q of [-1,1]){for(let k=0;k<4;k++){const shell=mesh(g,podGeo,chitin,q*(.72-k*.06),2.85-k*.34,.57,.53,.19,.28);shell.rotation.z=-q*.32;const spine=mesh(g,cone,chitin,q*.96,3.55-k*.42,-.45,.16,.63,.18);spine.rotation.z=-q*.75}mesh(g,podGeo,chitin,q*.56,3.9,.45,.52,.33,.41);const mandible=mesh(g,cone,bone,q*.34,3.27,.68,.18,.55,.18);mandible.rotation.z=q*.45;for(let k=0;k<3;k++){const claw=mesh(limbs[q===-1?0:1],cone,bone,q*.8+(k-1)*.18,-1.68,.37,.11,.46,.12);claw.rotation.z=q*.12+Math.PI}}mesh(g,podGeo,chitin,0,3.53,.81,.39,.2,.11)}
 else{mesh(g,podGeo,body,0,2.05,0,.92,1.3,.58);mesh(g,podGeo,white,0,3.4,.12,.58,.67,.5);for(const q of [-1,1]){mesh(g,podGeo,ghostGlow,q*.23,3.49,.53,.13,.15,.07);const a=new T.Group();g.add(a);a.position.set(q*.78,2.9,0);mesh(a,podGeo,body,q*.22,-.64,0,.27,.87,.28);mesh(a,podGeo,white,q*.44,-1.24,.15,.23,.27,.24);limbs.push(a);mesh(g,podGeo,body,q*.39,.63,0,.33,.79,.36);const coat=mesh(g,cone,body,q*.52,1.2,-.13,.62,1.8,.5);coat.rotation.z=q*.26}mesh(g,cyl,woodDark,0,4.08,.04,.98,.14,.73);mesh(g,podGeo,woodDark,0,4.22,.04,.72,.35,.53);box(g,brass,0,4.13,.7,.5,.16,.08);box(g,brass,0,2.1,.57,.45,.23,.09);for(const q of [-1,1]){const lapel=armorBox(g,coatMat,q*.37,2.55,.47,.3,.92,.19);lapel.rotation.z=-q*.27;for(let k=0;k<3;k++)mesh(g,podGeo,brass,q*.36,2.48-k*.22,.59,.055,.055,.035);armorBox(g,leather,q*.39,.25,.13,.43,.48,.56);armorBox(limbs[q===-1?0:1],brass,q*.27,-.88,.09,.46,.21,.53);mesh(g,podGeo,woodDark,q*.4,3.22,.16,.25,.42,.37);const cheek=mesh(g,podGeo,bone,q*.33,3.18,.49,.21,.24,.14);mesh(g,podGeo,dark,q*.21,3.48,.57,.17,.13,.07);mesh(g,podGeo,ghostGlow,q*.21,3.48,.62,.09,.07,.035)}mesh(g,podGeo,dark,0,3.26,.59,.23,.10,.08);mesh(g,podGeo,woodDark,0,2.95,.42,.41,.42,.22);for(let k=0;k<5;k++)mesh(g,podGeo,bone,(k-2)*.079,3.25,.65,.032,.055,.024)}
 g.userData.limbs=limbs;g.visible=false;return g}
const specialBosses={alien:themedBoss('alien'),pirate:themedBoss('pirate')};for(const o of Object.values(specialBosses))bossHolder.add(o);
const guardianArmor=new T.Group();bossHolder.add(guardianArmor);
const armorPlates=[];
for(const q of [-1,1]){const shield=new T.Group();guardianArmor.add(shield);shield.position.set(q*1.95,2.5,-.05);const shell=mesh(shield,shellGeo,dronePlate,0,0,0,.62,1.05,.34);shell.rotation.z=q*.2;const core=mesh(shield,sphere,danger,0,.15,.32,.2,.3,.08);const trimBar=box(shield,metal,0,-.55,.18,.44,.15,.3);const fin=mesh(shield,cone,metal,q*.22,.95,0,.28,.7,.25);fin.rotation.z=-q*.32;armorPlates.push(shield)}
const shieldRing=mesh(guardianArmor,new T.TorusGeometry(2.5,.075,6,40),violet,0,2.6,-.6,1,1,1);
const threatRing=mesh(guardianArmor,new T.TorusGeometry(2.8,.07,6,40),danger,0,.08,0,1,1,1);threatRing.rotation.x=-Math.PI/2;threatRing.visible=false;
const chaseDrone=drone(true);scene.add(chaseDrone);chaseDrone.visible=false;
const chaseEscort=drone();scene.add(chaseEscort);chaseEscort.visible=false;
function animateDrone(d,t){d.userData.rotors.forEach((o,i)=>o.rotation.y=t*(i? -24:24))}
const cargoMat=surface(0x67778c,.65,.52),cargoEdge=surface(0x25313c,.7,.42);
function cargo(){const g=new T.Group();if(world==='pirate'&&detailProp(g,'wine_barrel_01',0,0,0,1,0))return g;if(world==='reactor'&&detailProp(g,'barrel_03',0,0,0,1,0))return g;if(world==='pirate'){mesh(g,cyl,wood,0,.78,0,.74,1.55,.74);for(const y of [.22,.62,1.32])mesh(g,cyl,brass,0,y,0,.78,.12,.78);return g}if(world==='alien'){mesh(g,podGeo,hiveShell,0,.8,0,.88,.85,.72);mesh(g,podGeo,hiveGlow,0,.8,.67,.32,.5,.14);return g}box(g,cargoMat,0,.8,0,1.65,1.6,1.15);for(const q of [-1,1]){box(g,cargoEdge,q*.76,.8,0,.16,1.66,1.21);box(g,cargoEdge,0,.8+q*.7,0,1.66,.15,1.21);box(g,warning,q*.47,.8,.59,.19,.88,.07);const plate=box(g,metal,q*.34,.8,.61,.11,1.1,.07);plate.rotation.z=q*.65}box(g,cyan,0,.8,.66,.32,.32,.06);return g}
function dodgeSilhouette(e){const q=e.type.endsWith('LEFT')?-1:1,shape=new T.Shape();shape.moveTo(-4.2,0);shape.lineTo(4.2,0);shape.lineTo(4.2,3.8);shape.lineTo(-4.2,3.8);shape.closePath();const pts=[[0,3.0],[.32,2.77],[.31,2.5],[.64,2.12],[.78,1.56],[.43,1.51],[.21,1.88],[.17,1.22],[.72,.16],[.27,.13],[-.26,.94],[-.59,.13],[-1.02,.16],[-.69,1.35],[-.49,2.0],[-.86,1.62],[-1.13,1.76],[-.76,2.34],[-.31,2.51],[-.3,2.77]].map(p=>[q*2.15+p[0]*q,p[1]]);const path=new T.Path();pts.forEach((p,i)=>i?path.lineTo(...p):path.moveTo(...p));path.closePath();shape.holes.push(path);const g=new T.Group();g.add(new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.26,bevelEnabled:false}),[ruinMat,dark]));g.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(p[0],p[1],.28))),new T.LineBasicMaterial({color:0xd9ff49})));return g}
function obstacle(e){const g=new T.Group();const type=e.type,trap=e.level===0?barkMat:e.level===1?ruinMat:red,beam=e.level===1?ruinMat:metal,edge=e.level===0?mossMat:danger;if(type==='JUMP'){if(e.gap){for(const q of [-1,1])box(g,edge,0,.04,q*1.7,8.3,.09,.15)}else{if(e.level===0){const log=mesh(g,cyl,barkMat,0,.38,0,.37,8.3,.37);log.rotation.z=Math.PI/2;for(let i=0;i<5;i++)mesh(g,cone,mossMat,-3.3+i*1.65,.62,0,.22,.35,.22)}else{box(g,trap,0,.34,0,8.3,.68,.8);box(g,edge,0,.72,0,8.3,.09,.88)}}}else if(type==='DUCK'||type==='SQUAT'){box(g,beam,0,2.25,0,8.5,.5,.7);box(g,edge,0,1.98,.39,8.4,.08,.1);for(const q of [-1,1])box(g,beam,q*4.4,1.13,0,.27,2.25,.7)}else if(e.silhouette){g.add(dodgeSilhouette(e))}else if(type.startsWith('DODGE')){const q=type.endsWith('LEFT')?1:-1;box(g,trap,q*2.2,1.7,0,4.3,3.4,.75);box(g,edge,q*.12,1.7,.42,.13,3.4,.09)}else if(type==='REACH UP'||type==='STAR POSE')g.add(silhouetteWall(type));else if(e.target==='crystal'){mesh(g,crystalGeo,crystalMat,0,1.25,0,.95,1.1,.95);mesh(g,crystalGeo,crystalMat,.55,.72,0,.4,.58,.4)}else if(e.target==='crate'){g.add(cargo())}else if(e.drone){const actor=drone();actor.position.y=1.65;g.add(actor);g.userData.drone=actor}else {const actor=world==='reactor'?importActor():themedBoss(world);if(world!=='reactor'){actor.visible=true;actor.scale.setScalar(.52)}g.add(actor);if(world==='reactor'){g.userData.actor=actor;activeActors.add(actor)}else g.userData.creature=actor}attachFrame(g,distanceAt(e.t)+(type==='PUNCH'?1.7:0));g.userData.restX=g.position.x;g.userData.restY=g.position.y;g.userData.restZ=g.position.z;scene.add(g);return g}
// Fixed-size GPU-instanced debris pool: no per-hit geometry allocation.
const MAX_FRAG=96,fragMesh=new T.InstancedMesh(cube,metal,MAX_FRAG),fragDummy=new T.Object3D();
fragMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);fragMesh.frustumCulled=false;fragMesh.count=0;scene.add(fragMesh);
const debris=[],shockPool=[];let destroyed=0,strikes=0,score=0,chain=0,lastStrike=-99,notice='',noticeUntil=-1;
const shockGeo=new T.TorusGeometry(1,.035,6,36);
for(let i=0;i<4;i++){const m=new T.MeshBasicMaterial({color:0x9eeaff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});const o=new T.Mesh(shockGeo,m);o.visible=false;scene.add(o);shockPool.push({o,born:-100})}
function shatter(origin,t,kind,rotation){const count=kind==='boss'?32:kind==='crate'?24:16;const tint=kind==='crate'?0xcfa45c:kind==='drone'?0x71ddff:0x9da8c7;
 for(let i=0;i<count;i++){const a=i*2.399963,spread=.55+(i%7)*.15,theta=(i%5)*.24,local=new T.Vector3(Math.cos(a)*spread,Math.sin(a)*spread,Math.sin(i*1.7)*.35).applyQuaternion(rotation);const v=new T.Vector3(Math.cos(a)*(2.2+i%4),1.8+Math.sin(a)*2.1,Math.sin(a*1.4)*3.2).applyQuaternion(rotation);const p=origin.clone().add(local);if(debris.length>=MAX_FRAG)debris.shift();debris.push({p,v,born:t,size:(kind==='boss'?.31:.21)*(1+(i%5)*.23),rot:a,spin:2.5+i%6,color:new T.Color(i%5===0?0xff963a:tint)})}
 const ring=shockPool.reduce((a,b)=>a.born<b.born?a:b);ring.born=t;ring.o.position.copy(origin);ring.o.quaternion.copy(rotation);ring.o.material.color.setHex(kind==='boss'?0xff8c5a:0x75edff);
}
function updateDebris(t){if(!playing){fragMesh.count=0;return}let n=0;for(let i=debris.length-1;i>=0;i--){const d=debris[i],age=t-d.born;if(age>1.3){debris.splice(i,1);continue}if(age<0)continue;const fade=1-smooth((age-.75)/.55);fragDummy.position.copy(d.p).addScaledVector(d.v,age);fragDummy.position.y-=4.2*age*age;fragDummy.rotation.set(d.rot+age*d.spin,d.rot*.7+age*4,d.rot*.3-age*5);fragDummy.scale.set(d.size*fade,d.size*.55*fade,d.size*1.35*fade);fragDummy.updateMatrix();fragMesh.setMatrixAt(n,fragDummy.matrix);fragMesh.setColorAt(n,d.color);n++}
 fragMesh.count=n;fragMesh.instanceMatrix.needsUpdate=true;if(fragMesh.instanceColor)fragMesh.instanceColor.needsUpdate=true;
 for(const {o,born} of shockPool){const a=t-born;o.visible=playing&&a>=0&&a<.55;if(o.visible){o.scale.setScalar(.3+a*5.2);o.material.opacity=.65*(1-a/.55)}}
}
function hitNotice(label,t){notice=label;noticeUntil=t+1.05}

function releaseObstacle(obj){scene.remove(obj);const actor=obj.userData.actor;if(actor){activeActors.delete(actor);if(actor.userData.mixer){actor.userData.mixer.stopAllAction();actor.userData.mixer.uncacheRoot(actor.userData.model)}}obj.traverse(o=>{if(o.geometry&&o.geometry.type==='ExtrudeGeometry'&&o.geometry!==armorGeo)o.geometry.dispose();if(o.isLineLoop){o.geometry.dispose();o.material.dispose()}})}
let playing=false,startAt=0,total=300,events=[],gapTimes=new Set(),last=0,frames=0,fpsTime=0,lastHit=-1,burst=-100,counts={},lastZone=-1,lastTime=0,combo=0,bossHits=0,bossTotal=0,burstZ=0,burstY=1.7,burstX=0;
const types=['JUMP','DUCK','DODGE LEFT','PUNCH','REACH UP','JUMP','DODGE RIGHT','PUNCH','SQUAT','STAR POSE','JUMP','PUNCH'];

const zoneAt=t=>levelAt(t)<2?0:levelAt(t)<4?1:2;
// Small screen-space glow pass, no change to the original HUD or gameplay timing.
const postTarget=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,type:renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true,stencilBuffer:false});
const postScene=new T.Scene(),postCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
const postMat=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{image:{value:postTarget.texture},pixel:{value:new T.Vector2(1,1)},strength:{value:.16},vignette:{value:.16}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 vUv;uniform sampler2D image;uniform vec2 pixel;uniform float strength;uniform float vignette;
vec3 bright(vec2 p){vec3 c=texture2D(image,p).rgb;float l=max(c.r,max(c.g,c.b));return c*smoothstep(.55,1.15,l);}
void main(){vec3 c=texture2D(image,vUv).rgb;vec2 p=pixel*4.;vec3 b=bright(vUv+vec2(p.x,0.))+bright(vUv-vec2(p.x,0.))+bright(vUv+vec2(0.,p.y))+bright(vUv-vec2(0.,p.y));b+=.6*(bright(vUv+p)+bright(vUv-p)+bright(vUv+vec2(p.x,-p.y))+bright(vUv+vec2(-p.x,p.y)));float v=clamp(dot(vUv-.5,vUv-.5)*2.,0.,1.);gl_FragColor=vec4((c+b*strength/6.4)*(1.-v*vignette),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),postMat));
const beamGeo=new T.ConeGeometry(1,1,20,1,true),beams=[];
for(let i=0;i<4;i++){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{tint:{value:new T.Color(0x79cfff)},opacity:{value:.1}},vertexShader:'varying vec3 local;void main(){local=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 local;uniform vec3 tint;uniform float opacity;void main(){float y=clamp(.5-local.y,0.,1.);gl_FragColor=vec4(tint,opacity*sin(y*3.14159)*(.65+.35*y));}'});const o=new T.Mesh(beamGeo,m);o.visible=false;scene.add(o);beams.push(o)}
function updateBeams(t,s,zone){const enabled=$('quality').value!=='low'&&renderScale>.73&&playing;for(let i=0;i<beams.length;i++){const o=beams[i],q=i%2?1:-1,ss=Math.floor(s/16)*16+14+Math.floor(i/2)*18;const f=routeFrame(ss);o.visible=enabled&&ss>s+2;if(!o.visible)continue;const a=positionOn(ss,q*5.2,6.4),b=positionOn(ss+1,q*2.4,.12),dir=a.clone().sub(b);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(worldUp,dir.clone().normalize());o.scale.set(2.1,dir.length(),2.1);o.material.uniforms.tint.value.setHex(currentWorld().lights[zone]);o.material.uniforms.opacity.value=world==='pirate'?.048:.065}}
// Cinematic path: actual scene normals/depth SSAO, linear HDR bloom, ACES output.
// The legacy single-pass glow stays available when GPU features/addons fail.
let cinematic=null,cinematicFailed=false;
const canHDR=renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float');
function cinematicActive(){return !!cinematic&&$('quality').value==='high'&&renderScale>.73}
function shadowResolution(q){return q==='high'?Math.min(2048,renderer.capabilities.maxTextureSize):512}
async function initCinematic(){
 if(!canHDR)return;
 try{
  const [{EffectComposer},{RenderPass},{SSAOPass},{UnrealBloomPass},{OutputPass}]=await Promise.all([
   import('three/addons/postprocessing/EffectComposer.js'),
   import('three/addons/postprocessing/RenderPass.js'),
   import('three/addons/postprocessing/SSAOPass.js'),
   import('three/addons/postprocessing/UnrealBloomPass.js'),
   import('three/addons/postprocessing/OutputPass.js')]);
  const gl=renderer.getContext();
  // Query support for half-float MSAA instead of assuming RGBA8 limits apply.
  let supported=[];try{supported=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)||[])}catch(e){}
  const samples=supported.includes(4)?4:supported.includes(2)?2:0;
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:true,stencilBuffer:false,samples});
  const composer=new EffectComposer(renderer,target);composer.setPixelRatio(1);
  const base=new RenderPass(scene,camera);
  const ao=new SSAOPass(scene,camera,1,1,16);ao.kernelRadius=1.5;ao.minDistance=.004;ao.maxDistance=.16;
  const bloom=new UnrealBloomPass(new T.Vector2(1,1),.34,.40,.82);
  const output=new OutputPass();
  composer.addPass(base);composer.addPass(ao);composer.addPass(bloom);composer.addPass(output);
  cinematic={composer,ao,bloom,samples};resize();
 }catch(e){cinematicFailed=true;console.warn('Cinematic addons unavailable; using legacy render',e);resize()}
}
function renderWorld(){const q=$('quality').value;const post=q==='high'&&renderScale>.73;
 if(!post){renderer.render(scene,camera);return}
 if(cinematicActive()){
  try{cinematic.composer.render();return}
  catch(e){console.warn('Cinematic render failed; reverting',e);cinematic=null;cinematicFailed=true;scene.overrideMaterial=null;renderer.setRenderTarget(null);resize()}
 }
 renderer.setRenderTarget(postTarget);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(postScene,postCamera)
}
function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;const q=$('quality').value;$('shadowState').textContent=q==='low'?'SHADOWS OFF':'SHADOWS · '+shadowResolution(q);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio((q==='high'?Math.min(devicePixelRatio,1.65):q==='low'?.75:Math.min(devicePixelRatio,1.15))*renderScale);$('adaptiveState').textContent='RENDER SCALE · '+Math.round(renderScale*100)+'%';renderer.shadowMap.enabled=q!=='low';const size=shadowResolution(q);if(sun.shadow.mapSize.x!==size){sun.shadow.mapSize.set(size,size);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}renderer.shadowMap.needsUpdate=true;renderer.setSize(w,h,false);const px=renderer.getDrawingBufferSize(new T.Vector2());const usePost=q==='high'&&renderScale>.73;const legacyPost=usePost&&!cinematicActive();postTarget.setSize(legacyPost?Math.max(1,px.x):1,legacyPost?Math.max(1,px.y):1);postMat.uniforms.pixel.value.set(1/Math.max(1,px.x),1/Math.max(1,px.y));if(cinematic){cinematic.composer.setSize(usePost?Math.max(1,px.x):1,usePost?Math.max(1,px.y):1)}$('fxState').textContent=cinematicActive()?'SSAO · HDR BLOOM · '+(cinematic.samples?cinematic.samples+'× MSAA':'AA OFFSCREEN OFF'):usePost?'LEGACY GLOW · '+(cinematicFailed?'FALLBACK':'ON'):'CINEMATIC FX · OFF'}
window.addEventListener('resize',resize);$('quality').addEventListener('change',()=>{renderScale=1;slowWindows=fastWindows=0;modelEpoch++;resize();prepareWorldTextures($('mission').value);prepareProps($('mission').value);if($('quality').value==='low'){scene.environment=fallbackEnvironment;$('hdrState').textContent='HDRI · BUILT-IN'}else{chooseEnvironment(world);prepareHDR($('mission').value)}});resize();const cinematicReady=initCinematic();
function start(){$('unlockPanel').hidden=true;$('victoryOverlay').hidden=true;world='reactor';prepareWorldTextures(world);prepareProps(world);if($('quality').value==='low'){scene.environment=fallbackEnvironment;$('hdrState').textContent='HDRI · BUILT-IN'}else{chooseEnvironment(world);prepareHDR(world)}total=300;pace='HIGH';$('bossName').textContent='CRYSTAL GUARDIAN';$('victoryText').textContent='ALL MOVES UNLOCKED · ELITE RUNNER';$('headline').textContent='EVOLUTION PROTOCOL';for(const e of events)if(e.obj)releaseObstacle(e.obj);activeActors.clear();const plan=planEpisode(total,pace);events=plan.events;gapTimes=plan.gaps;counts={};avatarPose=null;avatarLast=-1;avatarKey='';$('results').hidden=true;$('originalInputs').hidden=false;$('settings').hidden=false;$('assetState').hidden=false;$('edition').hidden=false;$('stats').hidden=false;$('hud').classList.remove('finished');$('chapter').classList.remove('show');destroyed=0;strikes=0;score=0;chain=0;lastStrike=-99;notice='';noticeUntil=-1;debris.length=0;fragMesh.count=0;shockPool.forEach(r=>{r.born=-100;r.o.visible=false});bossTotal=events.filter(e=>e.boss&&isStrike(e)).length;bossHits=0;combo=0;lastHit=-1;burst=-100;lastZone=-1;chapterUntil=-1;segments.forEach(s=>s.idx=null);startAt=performance.now();lastTime=0;playing=true;bossHolder.visible=false;boss.rotation.set(0,0,0);setActorPose(boss,'idle');guardianArmor.visible=world==='reactor';boss.visible=world==='reactor';Object.entries(specialBosses).forEach(([id,o])=>{o.visible=id===world;o.rotation.set(0,0,0)});$('menu').style.display='none';$('stop').hidden=false;resize()}
let chapterUntil=-1;
function clockText(t){return String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')}
function showResults(complete){
 $('hud').classList.add('finished');$('results').hidden=!complete;$('originalInputs').hidden=complete;$('settings').hidden=complete;$('assetState').hidden=complete;$('edition').hidden=complete;$('stats').hidden=complete;
 $('r-time').textContent=clockText(total);$('r-score').textContent=score.toLocaleString('en-US');$('r-jumps').textContent=counts.JUMP||0;$('r-hits').textContent=strikes;$('r-dodges').textContent=(counts['DODGE LEFT']||0)+(counts['DODGE RIGHT']||0);$('r-squats').textContent=(counts.SQUAT||0)+(counts.DUCK||0);$('r-poses').textContent=(counts['STAR POSE']||0)+(counts['REACH UP']||0);$('r-targets').textContent=destroyed;$('r-distance').textContent=(distanceAt(240)/1000).toFixed(2)+' km';
 $('r-level').textContent='ELITE RUNNER';
}
function end(complete){$('unlockPanel').hidden=true;$('victoryOverlay').hidden=true;showResults(complete);playing=false;fragMesh.count=0;shockPool.forEach(r=>r.o.visible=false);bossHolder.visible=false;$('boss').style.display='none';$('menu').style.display='grid';$('stop').hidden=true;$('headline').textContent=complete?'MISSION COMPLETE':'MISSION STOPPED';$('stats').textContent=complete?'GUARDIAN DEFEATED • PLANNED MOVES\n'+Object.entries(counts).map(([k,v])=>k+': '+v).join('  ·  ')+'\nTARGETS DESTROYED: '+destroyed+'  ·  SCORE: '+score+'\nCounts and score are scripted, not measured performance.':'Select a duration to start again.';$('start').textContent='PLAY AGAIN'}
$('mission').onchange=()=>{prepareWorldTextures($('mission').value);prepareProps($('mission').value);prepareHDR($('mission').value);$('headline').textContent=WORLDS[$('mission').value].title;$('missionBrief').textContent=WORLDS[$('mission').value].zones.join(' / ')};$('start').onclick=start;$('configure').onclick=()=>{$('results').hidden=true;$('originalInputs').hidden=false;$('settings').hidden=false;$('assetState').hidden=false;$('edition').hidden=false;$('stats').hidden=false;$('headline').textContent='EVOLUTION PROTOCOL';$('stats').textContent='Run in place. Keep your space clear. Step instead of jumping if needed.';$('start').textContent='START MISSION'};$('stop').onclick=()=>end(false);$('start').textContent='LOADING 3D MODEL…';prepareWorldTextures('reactor');prepareProps('reactor');prepareHDR('reactor');Promise.all([loadRobot(),Promise.resolve().then(()=>originalReady)]).then(([,ok])=>{$('start').disabled=!ok;$('start').textContent=ok?'START MISSION':'ORIGINAL AVATARS UNAVAILABLE'});document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)end(false)});
function completedCombos(t){const seen=new Map();for(const e of events)if(e.comboId&&e.t<=t)seen.set(e.comboId,(seen.get(e.comboId)||0)+1);return [...seen.values()].filter(n=>n===2).length}
let unlockOldKey='';function showLearned(l){const key=l+':'+originalAvatars.size;if(key===unlockOldKey)return;unlockOldKey=key;const el=$('unlockOld');el.replaceChildren();for(const x of LEVELS.slice(0,l+1)){const chip=document.createElement('span');chip.className='learnedChip';const url=originalAvatars.get(x.move);if(url){const img=document.createElement('img');img.src=url;img.alt='';chip.append(img)}const name=document.createElement('b');name.textContent=x.move;chip.append(name);el.append(chip)}}
function updateEvolutionHUD(t,move,near){const l=levelAt(t),unlock=isUnlock(t)&&playing;const panel=$('unlockPanel');panel.hidden=!unlock;const next=LEVELS[Math.min(4,l+1)];if(unlock){panel.style.opacity=String(Math.min(1,(t%60-57)/.25,(60-t%60)/.22));$('unlockMove').textContent=next.move;$('unlockLevel').textContent='LEVEL 0'+(l+2)+' · '+next.difficulty;showLearned(l);setOriginalAvatar($('unlockAvatar'),next.move)}$('unlocked').textContent=LEVELS.slice(0,l+1).map(x=>x.move).join(' · ');$('comboPlan').textContent=near?.comboLabel||'';setOriginalAvatar($('originalAvatar'),near&&isStrike(near)&&near.hand&&originalAvatars.has(near.hand+' '+move)?near.hand+' '+move:move);$('originalAvatar').alt=move==='DUCK'?'Crouch using the original squat illustration':move;$('cue').style.visibility=unlock?'hidden':'visible';$('victoryOverlay').hidden=!(playing&&t>=297);$('victoryStats').textContent='5 LEVELS · '+(counts.JUMP||0)+' JUMPS · '+((counts['DODGE LEFT']||0)+(counts['DODGE RIGHT']||0))+' DODGES · '+((counts.DUCK||0)+(counts.SQUAT||0))+' DUCKS / SQUATS · '+strikes+' STRIKES · '+completedCombos(t)+' COMBOS'}
const originalAvatars=new Map(),originalImages=new Map();
async function registerOriginal(key,url){const img=new Image();img.src=url;await img.decode();originalAvatars.set(key,url);originalImages.set(key,img)}
async function loadOriginals(){try{const response=await fetch('./evolution-originals/manifest.json',{cache:'no-cache'});if(!response.ok)throw Error('Missing originals manifest');const manifest=await response.json();const required=['RUN','JUMP','DODGE','DODGE LEFT','DODGE RIGHT','DUCK','SQUAT','PUNCH','UPPERCUT'];await Promise.all(required.map(async key=>{const url=manifest[key];if(typeof url!=='string'||!url.startsWith('evolution-originals/'))throw Error('Missing image: '+key);await registerOriginal(key,url)}));$('avatarStatus').textContent='ORIGINAL OPF AVATARS · '+required.length+' / '+required.length+' MOVES READY';return true}catch(err){$('avatarStatus').textContent='ORIGINAL AVATAR LOAD ERROR · '+err.message;console.error(err);return false}}
function setOriginalAvatar(img,move){const url=originalAvatars.get(move);if(url){if(img.getAttribute('src')!==url)img.setAttribute('src',url);img.hidden=false;img.classList.toggle('mirror',move==='DODGE RIGHT')}else{img.hidden=true;img.removeAttribute('src')}}
for(const input of document.querySelectorAll('[data-original-move]'))input.addEventListener('change',async()=>{const f=input.files[0],key=input.dataset.originalMove;if(!f)return;const old=originalAvatars.get(key);if(old?.startsWith('blob:'))URL.revokeObjectURL(old);try{await registerOriginal(key,URL.createObjectURL(f));unlockOldKey='';$('avatarStatus').textContent=originalAvatars.size+' ORIGINAL IMAGE SLOTS READY'}catch(err){$('avatarStatus').textContent='INVALID IMAGE · '+key}});
const originalReady=loadOriginals();
function update(now){renderFrame++;const dt=captureMode?Math.max(0,(now-last)/1000):Math.min(.05,Math.max(0,(now-last)/1000));last=now;frames++;if(now-fpsTime>1000){const fps=frames*1000/(now-fpsTime);$('fps').textContent=Math.round(fps)+' FPS';if(!captureMode&&playing&&$('quality').value!=='low'){slowWindows=fps<38?slowWindows+1:0;fastWindows=fps>56?fastWindows+1:0;if(slowWindows>=2&&renderScale>.66){renderScale=Math.max(.65,renderScale-.1);slowWindows=fastWindows=0;resize()}else if(fastWindows>=5&&renderScale<1){renderScale=Math.min(1,renderScale+.05);slowWindows=fastWindows=0;resize()}}fpsTime=now;frames=0}
const t=playing?(captureMode&&captureTime!==null?captureTime:Math.min(total,(now-startAt)/1000)):lastTime;lastTime=t;const arenaStart=240,arenaS=distanceAt(arenaStart),speedS=distanceAt(Math.min(t,arenaStart)),z=-speedS,zone=zoneAt(t);
if(levelAt(t)!==lastZone){if(playing&&lastZone!==-1){chapterUntil=t+1.6;$('chapterNum').textContent='LEVEL 0'+(levelAt(t)+1);$('chapterName').textContent=LEVELS[levelAt(t)].name}const colors=currentWorld().colors;scene.background.setHex(LEVELS[levelAt(t)].color);scene.fog.color.setHex(LEVELS[levelAt(t)].color);lavaMat.uniforms.fogTint.value.setHex(colors[zone]);waterMat.uniforms.fogTint.value.setHex(colors[zone]);key.color.setHex(currentWorld().lights[zone]);skyFill.color.setHex(world==='pirate'?0xa2bad1:world==='alien'?0x92c9ae:0xbde9ff);sun.color.setHex(world==='pirate'?0xbac7de:world==='alien'?0xadd7bd:0xc3e8ff);rim.color.setHex(currentWorld().lights[zone]);lastZone=levelAt(t)}
const base=Math.floor(speedS/L);for(let i=0;i<N;i++){const idx=base+i-1,s=segments[((idx%N)+N)%N],center=idx*L;
 if(s.idx!==idx||s.epoch!==modelEpoch){s.idx=idx;s.epoch=modelEpoch;s.g.visible=center<arenaS;const f=attachFrame(s.g,center),v=zoneAt(timeAtDistance(center)),gap=gapTimes.has(idx);
 s.full.visible=!gap;s.seams.visible=!gap;s.front.visible=s.back.visible=gap;s.base.visible=false;syncWorldSegment(s,idx,v);
 if(s.g.visible){updateDeck(s.full,center,-L/2,L/2,f,8.4);if(gap){updateDeck(s.front,center,-4,-1.7,f,8.4);updateDeck(s.back,center,1.7,4,f,8.4)}}
 }}
arena.visible=world==='reactor'&&speedS>arenaS-75;if(arena.visible)attachFrame(arena,arenaS);for(const [id,g] of Object.entries(altArenas)){g.visible=id===world&&speedS>arenaS-75;if(g.visible)attachFrame(g,arenaS)}
lavaSea.visible=world==='reactor'&&(zone!==0||zoneAt(timeAtDistance(speedS+45))!==0);lavaSea.position.x=routePoint(speedS).x;lavaSea.position.z=z-35;ocean.visible=world!=='reactor';ocean.position.x=lavaSea.position.x;ocean.position.z=lavaSea.position.z;waterMat.uniforms.time.value=t;waterMat.uniforms.acid.value=world==='alien'?1:0;

$('chapter').classList.toggle('show',playing&&t<chapterUntil);let move='RUN',near=null,impact=0;const bossPhase=t>=240&&playing;
if(playing){for(let i=0;i<events.length;i++){const e=events[i],d=e.t-t;if(!e.boss&&d<7&&d>-.55&&!e.obj)e.obj=obstacle(e);if(e.obj&&e.surprise&&!e.silhouette){const f=routeFrame(distanceAt(e.t));const slide=smooth((d-.9)/1.4)*3.7;const q=e.type==='DODGE LEFT'?1:e.type==='DODGE RIGHT'?-1:0;e.obj.position.copy(f.p).addScaledVector(f.right,q*slide).addScaledVector(f.up,q?0:slide*.75)}if(e.obj?.userData.creature){const c=e.obj.userData.creature;c.userData.limbs.forEach((a,i)=>a.rotation.x=.45*Math.sin(t*7+i*Math.PI))}if(e.obj?.userData.drone){animateDrone(e.obj.userData.drone,t);e.obj.userData.drone.position.y=1.65+.13*Math.sin(t*5+i)}if(e.obj&&d<-.55){releaseObstacle(e.obj);e.obj=null}if(d<=0&&i>lastHit){lastHit=i;counts[e.type]=(counts[e.type]||0)+1;combo++;score+=50;if(e.gap&&e.level===2){shatter(positionOn(distanceAt(e.t)-2,0,-.2),t,'crate',routeFrame(distanceAt(e.t)).q)}if(isStrike(e)){strikes++;chain=t-lastStrike<2.1?chain+1:1;lastStrike=t;score+=100+chain*25;burst=t;const hit=positionOn(e.boss?arenaS+5:distanceAt(e.t)+1.7,0,e.boss?(e.type==='UPPERCUT'?3.25:2.8):e.target==='crate'?.9:1.6);burstZ=hit.z;burstY=hit.y;burstX=hit.x;const kind=e.boss?'boss':e.target||'robot';const hitS=e.boss?arenaS+5:distanceAt(e.t)+1.7;
 shatter(hit,t,kind,routeFrame(hitS).q);
 if(e.obj){e.obj.visible=false;destroyed++;hitNotice(kind==='crystal'?'CRYSTAL SHATTERED':kind==='crate'?(world==='pirate'?'BARREL SMASHED':world==='alien'?'HIVE POD SMASHED':'CRATE SMASHED'):kind==='drone'?'DRONE DOWN':'TARGET DESTROYED',t)}
 if(e.boss){bossHits++;const final=bossHits===bossTotal;hitNotice(final?'BOSS DEFEATED':chain>1?'DOUBLE HIT!':'ARMOR HIT',t);if(final){score+=1000;destroyed++;shatter(positionOn(arenaS+5.8,0,1.2),t,'boss',routeFrame(arenaS).q)}setActorPose(boss,final?'death':'idle',final)}else if(chain>1)hitNotice('COMBO ×'+chain,t)}}if(d<=2.1&&d>-.86&&(!near||(near.t<t-(isStrike(near)?.29:.56)&&d>=0)))near=e}
if(near){move=near.type;const width=near.type==='JUMP'?.70:isStrike(near)?.29:.56;impact=Math.max(0,1-Math.abs(near.t-t)/width);impact=impact*impact*(3-2*impact)}}
lavaMat.uniforms.time.value=t;let x=.028*Math.sin(t*9),y=1.72+.036*Math.sin(t*13);if(move==='JUMP')y+=1.05*impact;if(move==='DUCK'||move==='SQUAT')y-=.78*impact;if(move==='DODGE LEFT')x-=2.2*impact;if(move==='DODGE RIGHT')x+=2.2*impact;
const f=routeFrame(speedS);
const shadowTarget=positionOn(speedS+12,0,0);sun.target.position.copy(shadowTarget);sun.position.copy(shadowTarget).add(new T.Vector3(-12,21,9));rim.position.copy(positionOn(speedS-2,3,3));
camera.position.copy(f.p).addScaledVector(f.right,x).addScaledVector(worldUp,y);
const look=positionOn(speedS+(bossPhase?8:11),x*.45,bossPhase?2.3:1.65);look.y=T.MathUtils.lerp(camera.position.y+(bossPhase?.35:0),look.y,.72);camera.lookAt(look);key.position.copy(positionOn(speedS+5,0,3));updateAtmosphere(t,speedS,zone);updateBeams(t,speedS,zone);
handL.rotation.z=handR.rotation.z=0;handL.position.set(-.72,-.68,-1.05+.05*Math.sin(t*9));handR.position.set(.72,-.68,-1.05-.05*Math.sin(t*9));if(move==='REACH UP'||move==='STAR POSE'){for(const h of [handL,handR]){h.position.y+=impact*.65;h.position.x*=move==='STAR POSE'?1+impact*.9:1-impact*.3}}if(move==='PUNCH'||move==='UPPERCUT'){const h=near.hand==='LEFT'?handL:handR;if(move==='UPPERCUT'){h.position.y+=impact*1.3;h.position.z-=impact*.5;h.rotation.z=(near.hand==='LEFT'?1:-1)*impact*.75}else{h.position.z-=impact*(near.style==='HOOK'?.82:1.3);h.position.x*=1-impact*(near.style==='HOOK'?.96:.5);h.position.y+=impact*.3;h.rotation.z=(near.hand==='LEFT'?1:-1)*impact*(near.style==='HOOK'?.6:.12)}}
bossHolder.visible=bossPhase;if(bossPhase){
 const dead=bossHits>=bossTotal,attack=!dead&&near&&near.boss&&(near.type==='DUCK'||near.type.startsWith('DODGE')),hitAge=t-burst;
 guardianArmor.visible=!dead&&world==='reactor';armorPlates.forEach((p,i)=>p.visible=bossHits<Math.ceil(bossTotal*(i+1)/3));$('bossName').textContent=dead?'GUARDIAN DEFEATED':bossHits<bossTotal/3?'CRYSTAL GUARDIAN · PHASE I':bossHits<bossTotal*2/3?'CRYSTAL GUARDIAN · PHASE II':'CRYSTAL GUARDIAN · FINAL PHASE';boss.visible=world==='reactor';const themed=specialBosses[world];if(themed){themed.visible=true;themed.rotation.z=dead?Math.min(1.45,Math.max(0,hitAge)*2):.035*Math.sin(t*4);themed.userData.limbs.forEach((a,i)=>a.rotation.x=attack?-.9*impact:.3*Math.sin(t*3+i));}shieldRing.rotation.z=t*.65;armorPlates.forEach((s,i)=>{const q=i?1:-1;s.position.x=q*(1.95+(attack?.35*impact:0));s.rotation.z=q*(.1+.12*Math.sin(t*3+i));s.position.y=2.5+.13*Math.sin(t*3+i)});threatRing.visible=!!attack;threatRing.scale.setScalar(attack?1+.15*impact:1);
 bossHolder.position.copy(positionOn(arenaS+5.8-(attack?impact*1.05:0)+(hitAge>=0&&hitAge<.42&&!dead?Math.sin(hitAge/.42*Math.PI)*.65:0),dead?0:Math.sin(t*1.35)*.38,.05));
 bossHolder.rotation.z=dead&&!boss.userData.imported?Math.min(1.45,Math.max(0,hitAge)*2):0;
 if(!dead&&world==='reactor'){setActorPose(boss,attack?'punch':'idle');if(boss.userData.action)boss.userData.action.setEffectiveTimeScale(attack?1.35:1);boss.rotation.z=hitAge>=0&&hitAge<.42?.09*Math.sin(hitAge*8):0;boss.userData.arms.forEach((a,i)=>a.rotation.x=attack?-.9*impact:.24*Math.sin(t*3+i*2));}
 if(world==='reactor'&&boss.userData.mixer)boss.userData.mixer.update(dt);
 if(dead&&hitAge>2.2)bossHolder.visible=false;
 }else bossHolder.rotation.z=0;
 for(const actor of activeActors){if(actor.userData.mixer)actor.userData.mixer.update(dt*1.25);else actor.userData.arms.forEach((a,i)=>a.rotation.x=.4*Math.sin(t*7+i*Math.PI))}

$('bossHp').style.width=(bossTotal?100*Math.max(0,1-bossHits/bossTotal):100)+'%';
updateDebris(t);
$('flash').style.opacity=0;
const chaseDistance=Math.max(5,34-29*Math.min(1,t/arenaStart)+2*Math.sin(t*.8));
const pass=(t%17)/17,flyby=pass>.30&&pass<.78,side=Math.floor(t/17)%2?1:-1;
chaseDrone.visible=playing&&!bossPhase&&t>2&&flyby;chaseEscort.visible=playing&&!bossPhase&&t>9&&pass>.48&&pass<.85;
if(chaseDrone.visible){chaseDrone.position.copy(positionOn(speedS+T.MathUtils.lerp(-4,19,(pass-.30)/.48),side*(4.9+.3*Math.sin(t)),2.8+.35*Math.sin(t*2)));chaseDrone.quaternion.copy(routeFrame(speedS+8).q);chaseDrone.rotateY(Math.PI);animateDrone(chaseDrone,t)}
if(chaseEscort.visible){chaseEscort.position.copy(positionOn(speedS+12,-side*5.2,3.8+.45*Math.sin(t)));chaseEscort.quaternion.copy(routeFrame(speedS+12).q);chaseEscort.rotateY(Math.PI);animateDrone(chaseEscort,t)}
$('chaseText').textContent=bossPhase?'BOSS LOCKED':'PURSUIT · '+Math.round(chaseDistance)+' M';
$('speedReadout').textContent=bossPhase?'COMBAT':Math.round(speedAt(t)*3.6)+' KM/H';
$('pursuer').style.left=(86-2.15*chaseDistance)+'%';
$('zone').textContent=LEVELS[levelAt(t)].name;$('pct').textContent=Math.floor(t/total*100)+'%';$('bar').style.width=t/total*100+'%';$('clock').textContent=clockText(t);$('remaining').textContent=clockText(Math.max(0,total-Math.floor(t)));$('level').textContent='LEVEL 0'+(levelAt(t)+1);$('combo').textContent='COMBOS ×'+completedCombos(t);$('score').textContent='SCORE '+score.toLocaleString('en-US');$('notice').textContent=playing&&t<noticeUntil?notice:near?.surprise&&near.t>t?'MOVING OBSTACLE!':'';$('move').textContent=(move==='PUNCH'||move==='UPPERCUT')&&near?near.hand+' '+move+'!':move+'!';updateEvolutionHUD(t,move,near);$('cue').classList.toggle('action',!!near&&near.t-t<=.22);$('cueBar').style.width=(near?100*(1-T.MathUtils.clamp((near.t-t)/2.1,0,1)):0)+'%';$('next').textContent=near?(near.t-t>.22?'NEXT · '+Math.max(0,near.t-t).toFixed(1)+' S':'NOW'):'KEEP MOVING';$('boss').style.display=bossPhase?'block':'none';$('phaseFill').style.width=(t/300*100)+'%';
if(renderer.shadowMap.enabled){const step=$('quality').value==='high'?2:3;if(renderFrame%step===0)renderer.shadowMap.needsUpdate=true}renderWorld();if(playing&&t>=total)end(true);if(!captureMode)requestAnimationFrame(update)}
function primeCapture(t){
 if(t<0||t>=300)throw Error('Invalid capture start');
 counts={};lastHit=-1;combo=0;strikes=0;score=0;chain=0;lastStrike=-99;destroyed=0;bossHits=0;burst=-100;noticeUntil=-1;
 for(let i=0;i<events.length&&events[i].t<t;i++){const e=events[i];lastHit=i;counts[e.type]=(counts[e.type]||0)+1;combo++;score+=50;if(isStrike(e)){strikes++;chain=e.t-lastStrike<2.1?chain+1:1;lastStrike=e.t;score+=100+chain*25;if(e.boss){bossHits++;if(bossHits===bossTotal){score+=1000;destroyed++}}else destroyed++}}
 captureTime=t;lastTime=t;last=t*1000;lastZone=-1;update(last);
}
if(captureMode){window.evolutionCapture={prime:primeCapture,imageFor:move=>originalImages.get(move),schedule:()=>events.map(({t,type,level,comboId})=>({t,type,level,comboId})),ready:()=>!$('start').disabled&&$('headline').textContent!=='ENGINE UNAVAILABLE',assets:async()=>{await Promise.allSettled([...textureJobs.values(),...propJobs.values(),...hdrJobs.values(),cinematicReady])},start:()=>{start();$('stop').hidden=true;$('fps').hidden=true;last=0;captureTime=0;update(0)},frame:t=>{if(t<lastTime)throw Error('capture frames must be monotonic');captureTime=t;update(t*1000)},meta:()=>({counts:{...counts},combos:completedCombos(lastTime),bossHits,bossTotal,level:levelAt(lastTime)+1,events:events.length,t:lastTime,originals:originalAvatars.size,unlock:isUnlock(lastTime),move:$('move').textContent,avatarVisible:!$('originalAvatar').hidden,unlockAvatarVisible:!$('unlockAvatar').hidden})}}else requestAnimationFrame(update);
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();end(false);$('stats').textContent='Graphics context lost. Reload Safari and choose LOW graphics.'});
}catch(e){$('headline').textContent='ENGINE UNAVAILABLE';$('stats').textContent='WebGL or network error: '+e.message;$('start').textContent='RELOAD PAGE';$('start').disabled=false;$('start').onclick=()=>location.reload()}
