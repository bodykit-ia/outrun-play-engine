// Procedural Mars props: all geometry created here, no external art.
export function marsVisuals(T,{mesh,box,cable,cube,sphere,cyl,cone,rockGeo,metal,dark,stone,red,trim,cyan,danger,lime,violet,surface,batchStatic}){
 const rust=surface(0xa34b2c,.08,.92),sand=surface(0xc67643,.04,.94),black=surface(0x171622,.65,.36),alien=surface(0x583866,.72,.28),gold=surface(0xc6a35c,.74,.34);
 const ringGeo=new T.TorusGeometry(1,.055,8,32),rock=rockGeo;
 const ring=(g,m,x,y,z,r)=>mesh(g,ringGeo,m,x,y,z,r,r,r);
 function zone(g,z,L){
  for(const q of [-1,1]){
   if(z===0||z===1){
    for(let i=0;i<5;i++){const a=mesh(g,rock,i%2?rust:sand,q*(7+i*3.1),-2+(i%3)*1.6,(i%3-1)*3,2+i*.9,2.4+i*.9,3.8);a.rotation.set(i*.3,q*i*.8,i*.21)}
    if(z===0){box(g,metal,q*5,.45,-2,.25,.9,.25);box(g,cyan,q*5,.9,-2,.35,.15,.35);mesh(g,rock,rust,q*19,0,-1,8,5,7)}
    else{const rim=ring(g,rust,q*10,-3,0,4);rim.rotation.x=Math.PI/2;for(let i=0;i<3;i++){box(g,metal,q*4.6,-.6,i*2.7-2.7,.45,.8,.42);box(g,cyan,q*4.6,.02,i*2.7-2.7,.24,.1,.24)}}
   }else if(z===2){
    const h=mesh(g,sphere,metal,q*8,1.1,0,3.6,2.6,3.6);h.scale.y=2.1;
    box(g,dark,q*7,1.1,3.2,2.8,1.7,.12);box(g,cyan,q*7,1.85,3.31,2,.06,.05);
    const wreck=box(g,red,q*5.9,1.3,-1,1.4,2.7,2.5);wreck.rotation.z=q*.44;wreck.rotation.y=q*.35;
    for(let j=0;j<3;j++){const panel=box(g,metal,q*(10+j),.4,-2+j*2,1.9,.13,2.6);panel.rotation.z=q*.2;panel.rotation.y=j*.35}
    cable(g,[q*5,.2,3],[q*8,3,-2],.1);
   }else if(z===3){
    const p=mesh(g,cone,alien,q*6.4,2.8,0,1.3,5.6,1.3);p.rotation.z=q*.17;
    box(g,black,q*8,2.1,0,3,4.2,7.8);box(g,violet,q*6.46,2.9,0,.1,.12,7.5);box(g,cyan,q*6.45,.7,0,.08,.09,7.5);
    const arch=box(g,alien,q*4.8,4.1,0,.65,3.1,.8);arch.rotation.z=q*.55;
    for(let j=0;j<3;j++)mesh(g,sphere,lime,q*6.4,1.1+j*.72,-2.5,.17,.17,.17);
   }
  }
  if(z===3){box(g,black,0,5.3,0,9,.5,.75);box(g,violet,0,5.02,0,6,.08,.22)}
  if(z===2){const beam=box(g,metal,0,4.8,-1,10.5,.5,.7);beam.rotation.z=.09}
 }
 function scorpion(){
  const g=new T.Group(),legs=[],claws=[],armor=[],tail=[];
  mesh(g,sphere,black,0,1.55,0,1.48,.9,1.85);
  mesh(g,sphere,alien,0,1.83,-.35,1.35,.8,1.45);
  mesh(g,sphere,lime,0,1.85,1.51,.44,.34,.18);
  for(const q of [-1,1]){
   for(let i=0;i<4;i++){const leg=new T.Group();g.add(leg);leg.position.set(q*1.05,1.45,1.05-i*.77);
    cable(leg,[0,0,0],[q*1.25,.25,.15],.18,metal);mesh(leg,sphere,gold,q*1.25,.25,.15,.23,.23,.23);cable(leg,[q*1.25,.25,.15],[q*2.15,-1.34,.4],.15,alien);legs.push({leg,q,i});}
   const arm=new T.Group();g.add(arm);arm.position.set(q*1.05,1.65,1.05);claws.push({arm,q});
   cable(arm,[0,0,0],[q*1.1,.15,.9],.26,metal);mesh(arm,sphere,alien,q*1.1,.15,.95,.62,.48,.68);
   for(const a of [-1,1]){const jaw=mesh(arm,cone,gold,q*1.1+a*.36,.16,1.58,.27,.85,.25);jaw.rotation.x=Math.PI/2;jaw.rotation.y=a*.38}
   const plate=mesh(g,rock,metal,q*.87,2.07,.15,.72,.39,1.14);armor.push(plate);
   mesh(g,sphere,danger,q*.77,1.8,1.16,.19,.16,.18);
  }
  let parent=g;for(let i=0;i<5;i++){const joint=new T.Group();parent.add(joint);joint.position.set(0,i===0?1.9:.65,i===0?-1.35:-.2);mesh(joint,sphere,i%2?metal:alien,0,.3,0,.34,.46,.34);tail.push(joint);parent=joint}
  const sting=mesh(parent,cone,danger,0,.8,.15,.32,.82,.32);sting.rotation.x=.6;
  g.userData={legs,claws,armor,tail,arms:[],imported:false};return g;
 }
 function animateBoss(g,t,phase,attack,impact,dead){const d=g.userData;
  d.legs.forEach(({leg,q,i})=>leg.rotation.z=q*(.10*Math.sin(t*5+i)+.1*(phase-1)));
  d.claws.forEach(({arm,q})=>{arm.rotation.y=q*(.22*Math.sin(t*2)+ (attack?.48*impact:0));arm.rotation.x=attack?-.35*impact:Math.sin(t*2.5)*.11});
  d.tail.forEach((j,i)=>j.rotation.x=-.19+.13*Math.sin(t*2+i*.55)+(attack?-.16*impact:0));
  d.armor.forEach((a,i)=>{a.visible=phase===1||(phase===2&&i===1);});
  if(dead)g.rotation.x=Math.min(.55,g.rotation.x+.012);
 }
 function hazard(g,e){
  if(e.trap==='meteor'&&e.type==='JUMP'){
   const a=mesh(g,rock,rust,0,.65,0,1.1,.76,1.05);g.userData.meteor=a;
   for(const q of [-1,1])mesh(g,rock,sand,q*2.5,.35,0,1.1,.4,.7);
   return true;
  }
  if(e.trap==='rover'&&e.type.startsWith('DODGE')){
   const q=e.type.endsWith('LEFT')?1:-1;const v=new T.Group();g.add(v);v.position.x=q*2.0;
   box(v,metal,0,.85,0,2.9,1.0,2.4);box(v,dark,0,1.45,-.3,1.9,.7,1.2);box(v,cyan,0,1.5,1.24,1.2,.12,.08);
   const wheels=[];for(const x of [-1.4,1.4])for(const z of [-.8,.8]){const w=mesh(v,cyl,black,x,.48,z,.49,.35,.49);w.rotation.z=Math.PI/2;wheels.push(w)}
   g.userData.wheels=wheels;return true;
  }
  if(e.trap==='door'&&(e.type==='DUCK'||e.type==='SQUAT')){
   for(const q of [-1,1])box(g,metal,q*4.2,1.9,0,.5,3.8,.6);
   const panel=box(g,alien,0,2.6,0,8.1,1.25,.65);box(g,danger,0,1.94,.39,8.1,.09,.08);g.userData.door=panel;return true;
  }
  return false;
 }
 return {zone,scorpion,animateBoss,hazard,rust,sand,alien,black,ring};
}
