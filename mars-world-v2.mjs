// Mars V2: large-scale environment shapes, asymmetric landmark layouts and organic terrain.
export function createMarsWorld(T,{mesh,box,cable,cube,sphere,cyl,cone,rockGeo,metal,dark,stone,red,trim,cyan,danger,lime,violet,surface,batchStatic}){
 const rust=surface(0xa34b2c,.04,.94),sand=surface(0xc67643,.02,.98),basalt=surface(0x56352e,.04,.96),sandstone=surface(0xca8056,.04,.92),black=surface(0x171622,.65,.36),alien=surface(0x583866,.72,.28),ivory=surface(0xc8b5a0,.26,.65),solar=surface(0x142a43,.76,.25),gold=surface(0xc6a35c,.74,.34);
 const matTerrain=surface(0xffffff,.01,.96);matTerrain.vertexColors=true;matTerrain.side=T.DoubleSide;
 const wire=surface(0x40434b,.7,.5),glass=new T.MeshStandardMaterial({color:0x41667a,metalness:.65,roughness:.2,transparent:true,opacity:.83});
 const rock=rockGeo, ringGeo=new T.TorusGeometry(1,.055,8,32),archGeo=new T.TorusGeometry(1,.085,8,30,Math.PI), domeGeo=new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),pillarGeo=new T.CylinderGeometry(.6,1,1,9),ribGeo=new T.TorusGeometry(1,.035,6,36);
 const rnd=(i)=>{const a=Math.sin(i*127.1+311.7)*43758.5453;return a-Math.floor(a)};
 function terrain(){const g=new T.BufferGeometry(),nx=25,nz=7,positions=new Float32Array(nx*nz*3),colors=new Float32Array(nx*nz*3),indices=[];for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;indices.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)}g.setAttribute('position',new T.BufferAttribute(positions,3));g.setAttribute('color',new T.BufferAttribute(colors,3));g.setIndex(indices);const o=new T.Mesh(g,matTerrain);o.receiveShadow=true;return o}
 function ground(o,center,frame,routeFrame,zone,L){const nx=25,nz=7,p=o.geometry.attributes.position,c=o.geometry.attributes.color,inv=frame.q.clone().invert();for(let j=0;j<nz;j++){const s=center-L/2+j*L/(nz-1),f=routeFrame(s);for(let i=0;i<nx;i++){const x=(i-(nx-1)/2)*3.1,ax=Math.abs(x),edge=Math.max(0,ax-4.1);const noise=.63*Math.sin(s*.097+x*.16)+.37*Math.sin(s*.23-x*.44)+.23*Math.cos(s*.41+x*.81);let y=-.18;if(zone===0)y+=Math.min(1,edge/7)*(1.3*noise+.047*edge);else if(zone===1)y=-3-Math.min(1,edge/9)*4+noise*.9+Math.max(0,ax-19)*.36;else y=-.85+Math.min(1,edge/6)*noise*.55;const pt=f.p.clone().addScaledVector(f.right,x).addScaledVector(f.up,y).sub(frame.p).applyQuaternion(inv),k=j*nx+i;p.setXYZ(k,pt.x,pt.y,pt.z);const tint=.86+.13*noise+.07*Math.sin(s*.7+x*1.1);c.setXYZ(k,(zone===1?.37:.64)*tint,(zone===1?.15:.27)*tint,(zone===1?.09:.13)*tint)}}p.needsUpdate=c.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere()}
 function boulder(g,seed,x,y,z,sx,sy,sz){const a=mesh(g,rock,seed%3===0?basalt:seed%3===1?rust:sandstone,x,y,z,sx,sy,sz);a.rotation.set(rnd(seed)*.6,rnd(seed+5)*6.28,rnd(seed+11)*.4-.2);return a}
 function solarArray(g,x,z,angle){const p=new T.Group();g.add(p);p.position.set(x,0,z);p.rotation.y=angle;mesh(p,cyl,metal,0,1.3,0,.24,2.6,.24);const a=new T.Group();p.add(a);a.position.y=2.8;a.rotation.x=-.48;for(let i=-1;i<=1;i++){box(a,solar,i*1.65,0,0,1.55,.09,2.7);for(let j=-1;j<=1;j++)box(a,trim,i*1.65,.06,j*.85,1.48,.018,.025);for(let j=-1;j<=1;j++)box(a,trim,i*1.65+j*.49,.06,0,.025,.02,2.6)}}
 function habitat(g,x,z,seed){const a=new T.Group();g.add(a);a.position.set(x,0,z);a.rotation.y=(rnd(seed)-.5)*.8;mesh(a,cyl,ivory,0,1.05,0,3.8,2.1,3.8);mesh(a,domeGeo,ivory,0,2.1,0,3.8,2.4,3.8);for(let i=0;i<8;i++){const r=i*Math.PI/4;const w=box(a,glass,Math.sin(r)*3.73,1.55,Math.cos(r)*3.73,1.28,.65,.14);w.rotation.y=r}for(let i=0;i<3;i++){const rib=mesh(a,ribGeo,trim,0,2.1+i*.7,0,3.77-i*.37,3.77-i*.37,3.77-i*.37);rib.rotation.x=Math.PI/2}box(a,dark,0,.9,3.78,1.55,1.8,.15);box(a,danger,0,2.15,3.86,1.3,.09,.08);}
 function zone(g,z,L,seed){const q=seed%2===0?1:-1;const n=seed*31+z*193;
  if(z===0){
   // Broad unmarked desert, with large asymmetrical mesas and occasional expedition remnants.
   for(let j=0;j<7;j++){const side=j<4?q:-q,dist=6+rnd(n+j)*25;const scale=1+rnd(n+j+17)*4;boulder(g,n+j,side*dist,-.2,(-.5+rnd(n+j+29))*L,scale*(1.1+rnd(n+j+43)),scale*.65,scale*1.2)}
   if(seed%3===0){boulder(g,n+80,q*24,2,-1,9,9,7);boulder(g,n+81,q*31,0,2,11,6,9)}
   if(seed%6===1)solarArray(g,q*11,0,.4*q);
   if(seed%7===2){const a=mesh(g,cyl,ivory,q*14,3,-2,1.5,6,1.5);a.rotation.z=.32*q;mesh(g,cone,metal,q*13,6,-2,1.5,2.2,1.5);for(let j=0;j<3;j++)boulder(g,n+90+j,q*(8+j*2),0,j-1,.7,.5,.5)}
  }else if(z===1){
   // Deep ravine; rock towers alternate sides instead of two symmetric walls.
   for(let j=0;j<4;j++){const side=j===3?-q:q;const x=side*(15+j*3);boulder(g,n+j,x,-2,-3+j*2,5+j*.7,9+rnd(n+j)*6,4.4)}
   for(const side of [-1,1]){box(g,metal,side*3.8,-.25,0,.18,.24,L);for(let j=0;j<2;j++){const zz=-2+j*4;box(g,trim,side*4.0,.38,zz,.12,1.02,.12);cable(g,[side*4,.85,zz-2],[side*4,.85,zz+2],.04,wire)}}
   if(seed%3===0){for(const side of [-1,1]){cable(g,[side*3.9,-.35,-3],[side*1.1,-6,3],.16,metal);cable(g,[side*3.9,-.35,3],[side*1.1,-6,-3],.16,metal)}}
  }else if(z===2){
   // Wrecked settlement: open courtyards, domed habitats, collapsed transport and solar fields.
   if(seed%4===0)habitat(g,q*10,-1,n);
   if(seed%4===1){solarArray(g,-q*10,1,.65);const wreck=box(g,ivory,q*7,1.2,-1,2.6,2.2,4.4);wreck.rotation.set(.16,.42,.45*q);box(g,glass,q*7,1.6,1.1,1.9,.65,.12)}
   if(seed%4===2){for(let j=0;j<3;j++){const pillar=box(g,metal,q*(6+j*2),1.3,-2+j,1,3,1.1);pillar.rotation.z=q*(.15+j*.2)}const beam=box(g,ivory,0,4.5,-1,12,.48,.65);beam.rotation.z=.13*q;}
   if(seed%4===3){for(let j=0;j<2;j++)habitat(g,(j?1:-1)*12,j*2,n+j);cable(g,[-8,2.1,0],[8,2.8,0],.13,wire)}
   for(let j=0;j<4;j++){const scrap=box(g,j%2?metal:ivory,q*(5.2+rnd(n+j)*5),.3,-3+j*1.9,1.4,.15,1.4);scrap.rotation.set(.3,rnd(n+j+8)*2,.1)}
  }else if(z===3){
   // Alien hive: irregular ribs, hanging crystalline formations and open vaulted chambers.
   for(const side of [-1,1]){
    const p=mesh(g,pillarGeo,alien,side*(7+rnd(n+side)*2),2.6,-1,1.5,7.4,1.5);p.rotation.z=side*.19;
    const c=mesh(g,cone,alien,side*6.4,5.3,2,1.4,3.3,1.4);c.rotation.z=Math.PI+side*.24;mesh(g,cone,violet,side*6.4,3.9,2,.29,.8,.29);
    const a=mesh(g,rock,black,side*12,2,-1,4.7,6.1,5.2);a.rotation.y=seed*.4;
    for(let i=0;i<3;i++){const m=mesh(g,cone,i===1?cyan:violet,side*(7.1+i*.6),.5+i*.2,1+i*.5,.23,.8+i*.35,.23);m.rotation.z=side*.3}
   }
   if(seed%3!==1){const rib=mesh(g,archGeo,alien,0,.35,-1,7.7,6.0,7.7);const rim=mesh(g,archGeo,violet,0,.35,-.73,7.15,5.65,7.15);}
   if(seed%4===1){const core=mesh(g,sphere,cyan,q*8,3.1,0,.7,1.25,.7);mesh(g,ringGeo,alien,q*8,3.1,0,1.3,1.3,1.3)}
  }
 }
 function sky(scene){const uniforms={top:{value:new T.Color(0x1e151b)},horizon:{value:new T.Color(0xe4a274)},bottom:{value:new T.Color(0x643a2b)},sunDir:{value:new T.Vector3(-.6,.2,-.75).normalize()}};
 const material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;uniform vec3 top;uniform vec3 horizon;uniform vec3 bottom;uniform vec3 sunDir;void main(){vec3 v=normalize(d);float h=v.y;vec3 c=mix(horizon,top,smoothstep(0.,.85,h));c=mix(c,bottom,smoothstep(0.,.65,-h));float a=max(dot(v,sunDir),0.);c+=vec3(.85,.51,.24)*pow(a,60.);c+=vec3(1.,.88,.62)*smoothstep(.9982,.9988,a);gl_FragColor=vec4(c,1.);}'});
 const o=new T.Mesh(new T.SphereGeometry(125,40,20),material);o.frustumCulled=false;scene.add(o);return o}
 return {terrain,ground,zone,sky};
}
