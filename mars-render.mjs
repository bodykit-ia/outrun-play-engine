import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
const root=process.cwd(), types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript'};
const server=createServer(async(req,res)=>{try{const file=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+sep))throw Error();res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser, encoder;
try{
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/mars.html?capture=1');
 await page.waitForFunction(()=>window.marsCapture?.ready(),{},{timeout:60000});
 await page.evaluate(()=>window.marsCapture.start());
 const canvas=await page.locator('canvas').evaluate(c=>({w:c.width,h:c.height}));assert.deepEqual(canvas,{w:1920,h:1080});
 await mkdir('artifacts',{recursive:true});
 if(process.argv.includes('--smoke')){
  const marks=[0,3,42,66,88,111,138,173,198,205,216,231,237,239.9];
  for(const t of marks){await page.evaluate(t=>window.marsCapture.frame(t),t);await page.screenshot({path:'artifacts/smoke-'+String(t).replace('.','_')+'.png'});}
  const state=await page.evaluate(()=>window.marsCapture.meta());assert.equal(state.strikes,35);assert.equal(Object.values(state.counts).reduce((a,b)=>a+b,0),75);assert.equal(errors.length,0,errors.join('\n'));console.log('Browser smoke PASS',state);
 }else{
  const fps=Number(process.env.MARS_FPS||30);assert([30,60].includes(fps));
  encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart','artifacts/MISSION_TO_MARS.mp4'],{stdio:['pipe','inherit','inherit']});
  const encoderDone=once(encoder,'close');let failed=null;encoder.stdin.on('error',e=>{failed=e});
  for(let i=0;i<240*fps;i++){
   await page.evaluate(t=>window.marsCapture.frame(t),i/fps);
   if(errors.length)throw Error(errors.join('\n'));if(failed)throw failed;
   const png=await page.screenshot({animations:'allow'});if(!encoder.stdin.write(png))await once(encoder.stdin,'drain');
   if(i%(fps*10)===0)console.log('Rendered seconds:',i/fps);
  }
  encoder.stdin.end();const [code]=await encoderDone;assert.equal(code,0);
  const state=await page.evaluate(()=>window.marsCapture.meta());assert.equal(state.strikes,35);assert.equal(Object.values(state.counts).reduce((a,b)=>a+b,0),75);
 }
}finally{if(encoder&&!encoder.killed&&encoder.exitCode===null)encoder.kill();await browser?.close();server.close();}
