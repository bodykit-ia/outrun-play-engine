import { chromium } from 'playwright';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve, extname, sep } from 'node:path';
import assert from 'node:assert/strict';
const smoke=process.argv.includes('--smoke'), fps=60, root=process.cwd();
const expected={JUMP:25,'DODGE LEFT':12,'DODGE RIGHT':9,DUCK:7,SQUAT:3,PUNCH:15,UPPERCUT:5};
const required=['RUN','JUMP','DODGE','DODGE LEFT','DODGE RIGHT','DUCK','SQUAT','PUNCH','UPPERCUT'];
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const server=createServer(async(req,res)=>{try{const file=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+sep))throw Error();res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.statusCode=404;res.end()}});
let browser,encoder;
try{
 await mkdir('artifacts',{recursive:true});
 // Never publish a full render without the user's verified original movement assets.
 let manifest={};if(!smoke){manifest=JSON.parse(await readFile('evolution-originals/manifest.json','utf8'));for(const key of required){assert(typeof manifest[key]==='string','Missing original: '+key);const f=resolve(root,manifest[key]);assert(f.startsWith(resolve(root,'evolution-originals')+sep),'Invalid original path');assert((await stat(f)).isFile());}}
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|Shader Error/.test(m.text()))errors.push(m.text())});
 await page.goto('http://127.0.0.1:'+server.address().port+'/evolution.html?capture=1');
 await page.waitForFunction(()=>window.evolutionCapture?.ready(),{},{timeout:90000});
 await page.locator('#quality').selectOption('high');
 await page.evaluate(()=>window.evolutionCapture.assets());
 if(!smoke){await page.locator('#originalInputs').evaluate(e=>e.open=true);for(const [move,path] of Object.entries(manifest)){const field=page.locator('[data-original-move="'+move+'"]');if(await field.count())await field.setInputFiles(resolve(root,path));}await page.locator('#originalInputs').evaluate(e=>e.open=false)}
 await page.evaluate(()=>window.evolutionCapture.start());
 const canvas=await page.locator('canvas').evaluate(c=>({w:c.width,h:c.height}));assert.deepEqual(canvas,{w:1920,h:1080});
 const frame=async t=>{await page.evaluate(t=>window.evolutionCapture.frame(t),t);assert.equal(errors.length,0,errors.join('\n'))};
 if(smoke){const marks=new Set([0,2.7,30,57.5,59.9,60,62.7,117.5,119.9,120,177.5,180,237.5,240,242.7,270,296.5,297.5,299.9].map(t=>Math.round(t*10)));for(let i=0;i<3000;i++){await frame(i/10);if(marks.has(i))await page.screenshot({path:'artifacts/smoke-'+i+'.png'});} }else{
 encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart','artifacts/OUTRUN_ENGINE_3_2_EVOLUTION_HQ.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(encoder,'close');let failed=null;encoder.stdin.on('error',e=>failed=e);
 for(let i=0;i<300*fps;i++){await frame(i/fps);if(failed)throw failed;const jpg=await page.screenshot({type:'jpeg',quality:94});if(!encoder.stdin.write(jpg))await once(encoder.stdin,'drain');if(i%(fps*10)===0)console.log('Rendered seconds:',i/fps)}
 encoder.stdin.end();const [code]=await done;assert.equal(code,0);
 execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i','artifacts/OUTRUN_ENGINE_3_2_EVOLUTION_HQ.mp4','-an','-c:v','libx264','-preset','fast','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart','artifacts/OUTRUN_ENGINE_3_2_EVOLUTION_IPHONE.mp4'],{stdio:'inherit'});
 }
 const state=await page.evaluate(()=>window.evolutionCapture.meta());assert.deepEqual(state.counts,expected);assert.equal(state.combos,22);assert.equal(state.bossHits,state.bossTotal);assert.equal(state.events,76);console.log('Capture validation PASS',state);
}finally{if(encoder&&encoder.exitCode===null)encoder.kill();await browser?.close();server.close()}
