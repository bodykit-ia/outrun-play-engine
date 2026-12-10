// Video compositor uses the real WebGL frame and original exercise images.
// Deliberately separate from DOM to avoid screenshot/compositor stalls in headless Chromium.
window.evolutionComposite=(()=>{
 const c=document.createElement('canvas'),source=document.querySelector('#stage canvas');c.width=1920;c.height=1080;
 const g=c.getContext('2d',{alpha:false}),lime='#d8ff3b',cyan='#51e8ff',magenta='#ff438f',white='#f6fbff',muted='#a3bdd3';
 const $=id=>document.getElementById(id),s=id=>$(id)?.textContent||'';
 function poly(points,fill,stroke,width=2){g.beginPath();points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}}
 function panel(x,y,w,h,accent=cyan,alpha=.86){poly([[x+14,y],[x+w-26,y],[x+w,y+26],[x+w,y+h-14],[x+w-14,y+h],[x,y+h],[x,y+14]],'rgba(8,16,30,'+alpha+')','#35546c',2);g.fillStyle=accent;g.fillRect(x+14,y,w-52,3);g.fillRect(x,y+14,4,h-14)}
 function txt(t,x,y,size,color=white,weight=800,align='left',italic=false){g.font=(italic?'italic ':'')+weight+' '+size+'px Arial, Helvetica, sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(t,x,y)}
 function bar(x,y,w,h,p,color=lime){g.fillStyle='#28394e';g.fillRect(x,y,w,h);g.fillStyle=color;g.fillRect(x,y,w*Math.max(0,Math.min(1,p)),h)}
 const names=['JUMP','DODGE','DUCK','PUNCH','UPPERCUT'];
 function avatar(key,x,y,w,h,mirror=false){const im=window.evolutionCapture.imageFor(key);if(!im||!im.naturalWidth)return;const ratio=Math.min(w/im.naturalWidth,h/im.naturalHeight),dw=im.naturalWidth*ratio,dh=im.naturalHeight*ratio;g.save();g.translate(x+(w-dw)/2+(mirror?dw:0),y+(h-dh)/2);if(mirror)g.scale(-1,1);g.beginPath();[[0,.12*dh],[.35*dw,.12*dh],[.35*dw,0],[dw,0],[dw,dh],[0,dh]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();g.drawImage(im,0,0,dw,dh);g.restore()}
 function cueKey(move){return move.replace(/!$/,'').replace(/^(LEFT|RIGHT) (PUNCH|UPPERCUT)$/,'$2')}
 function draw(){
  const m=window.evolutionCapture.meta(),t=m.t,l=m.level-1;
  g.drawImage(source,0,0,1920,1080);
  panel(32,28,365,102,lime);txt('OUTRUN',53,59,38,white,950,'left',true);txt('PLAY',232,59,38,lime,950,'left',true);txt('F I T N E S S  /  ENGINE 3.2',54,105,19,muted,800);
  panel(418,28,1048,102,cyan);txt(s('level')+'  /  '+s('zone'),440,57,32,white,900,'left',true);txt(s('pct'),1437,57,29,lime,900,'right');bar(440,79,998,10,t/300);for(let i=1;i<5;i++){g.fillStyle='#b9ccdf';g.fillRect(440+i*998/5-1,76,3,16)}txt(s('unlocked'),440,110,18,lime,800);
  panel(1488,28,400,102,magenta);txt('TIME LEFT  '+s('remaining'),1863,54,30,white,900,'right');txt(s('combo'),1507,86,22,lime);txt(s('speedReadout'),1863,86,24,cyan,850,'right');txt(s('score'),1863,112,18,muted,750,'right');
  if(t>=240&&t<297){panel(598,148,724,76,magenta,.82);txt(s('bossName'),960,172,26,white,950,'center',true);bar(627,195,666,12,1-m.bossHits/Math.max(1,m.bossTotal),magenta)}
  if(t<297&&!m.unlock){
   const move=s('move'),key=cueKey(move);const action=s('next')==='NOW';
   panel(35,292,356,228,action?magenta:lime,.79);
   avatar(key,46,325,154,184,key==='DODGE RIGHT');
   txt(action?'NOW':s('next'),210,330,20,action?magenta:cyan,900);
   const words=move.split(' ');if(words.length>1){txt(words.slice(0,-1).join(' '),207,379,26,white,950,'left',true);txt(words.at(-1),207,419,36,lime,950,'left',true)}else txt(move,207,398,33,lime,950,'left',true);
   bar(208,462,161,7,parseFloat($('cueBar').style.width)/100||0,action?magenta:cyan);
   const combo=s('comboPlan');if(combo){panel(34,537,475,58,cyan,.72);txt(combo,48,566,20,white,850,'left',true)}
  }
  const note=s('notice');if(note&&t<297&&!m.unlock){txt(note,960,760,36,lime,950,'center',true)}
  if(m.unlock){const next=names[l+1],u=t%60;g.save();g.globalAlpha=Math.max(0,Math.min(1,(u-57)/.25,(60-u)/.22));panel(365,270,1190,493,lime,.89);txt('LEVEL COMPLETE',419,314,35,white,950,'left',true);txt('NEW MOVE UNLOCKED',770,375,31,cyan,950);avatar(next,405,360,330,354);txt(next,765,470,104,lime,950,'left',true);txt(s('unlockLevel'),770,547,32,magenta,950);txt('PREVIOUSLY UNLOCKED',770,600,18,muted,850);for(let i=0;i<=l;i++){const x=770+i*178;panel(x,623,166,108,cyan,.75);avatar(names[i],x+6,630,65,91);txt(names[i],x+76,683,16,lime,900)}bar(402,748,1114,5,(u-57)/3,cyan);for(let i=0;i<38;i++){const a=i*2.399963+t*.5,r=320+(i%7)*54;g.fillStyle=i%3===0?magenta:cyan;g.fillRect(960+Math.cos(a)*r,520+Math.sin(a)*r*.48,2+i%3,2+i%3)}g.restore()}
  if(t>=297){panel(320,278,1280,508,lime,.89);txt('MISSION COMPLETE',960,374,83,white,950,'center',true);txt('ALL MOVES UNLOCKED',960,445,39,cyan,950,'center');txt('ELITE RUNNER',960,530,70,lime,950,'center',true);for(let i=0;i<5;i++){avatar(names[i],515+i*180,562,170,123);txt(names[i],600+i*180,710,20,lime,900,'center')}txt(s('victoryStats'),960,753,20,white,850,'center')}
  return c.toDataURL('image/jpeg',.94).split(',')[1]
 }
 return {draw,canvas:c}
})();