import { chromium } from 'playwright';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve, extname, sep } from 'node:path';
import assert from 'node:assert/strict';
const smoke=process.argv.includes('--smoke'), fps=60, root=process.cwd();
const segment=Number(process.env.EVOLUTION_START||0),segmentEnd=Math.min(300,segment+30);
const expected={JUMP:25,'DODGE LEFT':12,'DODGE RIGHT':9,DUCK:7,SQUAT:3,PUNCH:15,UPPERCUT:5};
const required=['RUN','JUMP','DODGE','DODGE LEFT','DODGE RIGHT','DUCK','SQUAT','PUNCH','UPPERCUT'];
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const server=createServer(async(req,res)=>{try{const file=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+sep))throw Error();res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.statusCode=404;res.end()}});
let browser,encoder;
try{
 await mkdir('artifacts',{recursive:true});
 const manifest=JSON.parse(await readFile('evolution-originals/manifest.json','utf8'));for(const key of required){assert(typeof manifest[key]==='string','Missing original: '+key);const f=resolve(root,manifest[key]);assert(f.startsWith(resolve(root,'evolution-originals')+sep),'Invalid original path');assert((await stat(f)).isFile());}
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
 page.setDefaultTimeout(120000);const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|Shader Error/.test(m.text()))errors.push(m.text())});
 await page.goto('http://127.0.0.1:'+server.address().port+'/evolution.html?capture=1',{timeout:120000});
 await page.waitForFunction(()=>window.evolutionCapture?.ready(),{},{timeout:120000});
 await page.locator('#quality').selectOption('high');
 await page.evaluate(()=>window.evolutionCapture.assets());
 await page.evaluate(()=>window.evolutionCapture.start());
 const canvas=await page.locator('#stage canvas').first().evaluate(c=>({w:c.width,h:c.height}));assert.deepEqual(canvas,{w:1920,h:1080});
 assert.equal((await page.evaluate(()=>window.evolutionCapture.meta())).originals,9);
 await page.addScriptTag({path:'evolution-capture-ui.js'});
 const frame=async(t,capture=false)=>{const encoded=await page.evaluate(({t,capture})=>{window.evolutionCapture.frame(t);return capture?window.evolutionComposite.draw():null},{t,capture});assert.equal(errors.length,0,errors.join('\n'));return encoded?Buffer.from(encoded,'base64'):null};
 if(smoke){
  const marks=[0,2.7,30,57.5,59.9,60,62.7,117.5,119.9,120,177.5,180,237.5,240,242.7,270,296.5,297.5,299.9];
  const schedule=await page.evaluate(()=>window.evolutionCapture.schedule());
  const samples=[...new Set([...marks,...schedule.flatMap(e=>[Math.max(0,e.t-1.6),e.t+.001])])].sort((a,b)=>a-b);
  for(const t of samples){const jpg=await frame(t,marks.includes(t));if(jpg){assert(jpg.length>20000);await writeFile('artifacts/smoke-'+String(t).replace('.','_')+'.jpg',jpg);const state=await page.evaluate(()=>window.evolutionCapture.meta());if(state.unlock)assert(state.unlockAvatarVisible,'Missing unlock avatar at '+t);else if(t<297)assert(state.avatarVisible,'Missing avatar at '+t);console.log('Sample',t,state.move,state.unlock?'UNLOCK':'ACTION');}}
  const state=await page.evaluate(()=>window.evolutionCapture.meta());assert.deepEqual(state.counts,expected);assert.equal(state.combos,22);assert.equal(state.bossHits,state.bossTotal);assert.equal(state.events,76);console.log('Capture validation PASS',state);
 }else{
  assert(Number.isInteger(segment)&&segment>=0&&segment<300&&segment%30===0);
  const warm=Math.max(0,segment-3);
  if(warm>0)await page.evaluate(t=>window.evolutionCapture.prime(t),warm);
  for(let i=warm*fps;i<segment*fps;i++)await frame(i/fps);
  const file='artifacts/segment-'+String(segment).padStart(3,'0')+'.mp4';
  encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-profile:v','high','-level','4.2','-g','120','-movflags','+faststart',file],{stdio:['pipe','inherit','inherit']});
  const done=once(encoder,'close');let failed=null;encoder.stdin.on('error',e=>failed=e);
  for(let i=segment*fps;i<segmentEnd*fps;i++){const jpg=await frame(i/fps,true);if(failed)throw failed;assert(jpg&&jpg.length>20000);if(!encoder.stdin.write(jpg))await once(encoder.stdin,'drain');if(i%(fps*5)===0)console.log('Rendered timeline seconds:',i/fps)}
  encoder.stdin.end();const [code]=await done;assert.equal(code,0);
  const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file],{encoding:'utf8'})),v=probe.streams[0];assert.equal(v.codec_name,'h264');assert.deepEqual([v.width,v.height],[1920,1080]);assert.equal(v.avg_frame_rate,'60/1');assert.equal(Number(v.nb_frames),(segmentEnd-segment)*fps);assert.equal(Number(probe.format.duration),segmentEnd-segment);
  if(segmentEnd===300){const state=await page.evaluate(()=>window.evolutionCapture.meta());assert.deepEqual(state.counts,expected);assert.equal(state.combos,22);assert.equal(state.bossHits,state.bossTotal);}
 }
}finally{if(encoder&&encoder.exitCode===null)encoder.kill();await browser?.close();server.close()}
