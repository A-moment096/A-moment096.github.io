import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const base=process.env.TEST_URL||'http://127.0.0.1:4387';
const errors=[];
fs.mkdirSync('.audit',{recursive:true});
try{
 for(const width of [1366,390]){
  const p=await browser.newPage({viewport:{width,height:width===390?844:900}});
  p.setDefaultTimeout(7000);
  p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  // Simulate a self-hosted library using silent PCM.
  const wav=Buffer.alloc(44+8000*2*40);
  wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
  wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40);
  await p.route(base+'/api/library.json',async route=>{
   const catalog=JSON.parse(fs.readFileSync('dist/catalog.json','utf8'));
   await route.fulfill({json:catalog.slice(0,2).map(s=>s.key)});
  });
  await p.route(base+'/audio/*',route=>{
   const range=route.request().headers().range;
   if(!range)return route.fulfill({contentType:'audio/wav',body:wav});
   const offset=Number(range.match(/bytes=(\d+)/)[1]);
   return route.fulfill({status:206,contentType:'audio/wav',headers:{
    'Accept-Ranges':'bytes','Content-Range':'bytes '+offset+'-'+(wav.length-1)+'/'+wav.length
   },body:wav.subarray(offset)});
  });
  await p.goto(base+'/');
  await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:'.audit/home'+width+'.png'});
  const tracks=await p.locator('#player').evaluate(el=>JSON.parse(el.dataset.list));
  console.log(width,tracks.length,tracks.flatMap(s=>s.refs).length,tracks[0].title);
  assert.equal(new Set(tracks.map(s=>s.key)).size,tracks.length);
  assert.ok(tracks.every((s,i)=>!i||s.date<=tracks[i-1].date));
  await p.click('[data-category="Programming"]');assert.ok(await p.locator('.post:visible').count());
  await p.click('[data-category=""]');
  if(await p.isVisible('#mini'))await p.click('#mini');
  await p.click('.now');
  await p.waitForSelector('#queue[open]');
  assert.equal(await p.locator('#queue input[type=file],#choose,#bind').count(),0);
  await p.keyboard.press('Escape');
  await p.click('#toggle');
  await p.waitForFunction(()=>document.querySelector('audio').currentTime>.15);
  await p.evaluate(()=>{window.testAudio=document.querySelector('audio');window.testAudio.currentTime=6});
  await p.click('.post h3 a');
  await p.waitForSelector('.body .katex');
  console.log('math',await p.locator('.body .katex').count(),'errors',await p.locator('.katex-error').count());
  await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:'.audit/read'+width+'.png'});
  await p.click('.brand');
  await p.waitForSelector('#feed');
  assert.ok(await p.evaluate(()=>window.testAudio===document.querySelector('audio')&&!testAudio.paused&&testAudio.currentTime>6));
  if(await p.isVisible('#mini'))await p.click('#mini');
  await p.click('#next');assert.equal(await p.innerText('#track'),tracks[1].title);
  if(await p.isVisible('#mini'))await p.click('#mini');
  await p.click('#toggle');
  await p.click('.actions a:last-child');await p.waitForSelector('.songs');
  await p.waitForTimeout(450);
  await p.screenshot({path:'.audit/music'+width+'.png'});
  assert.equal(await p.locator('.songs>div').count(),tracks.length);
  for(const path of ['/en/','/zh/series/','/zh/archives/','/zh/about/','/zh/page/attachments/','/zh/posts/shell_note/git_how/git_1/','/zh/posts/pf_note/impl_spinodal/impl_spinodal_3/','/en/posts/pf_note/impl_spinodal/impl_spinodal_fourier/']){
   await p.goto(base+path);
   if(path.includes('git_1'))await p.waitForSelector('.mermaid svg');
   if(path.includes('_3/'))await p.waitForSelector('.body canvas');
   if(path.includes('fourier'))await p.waitForSelector('.MafsView');
   const extra=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   if(extra>0)errors.push(path+' overflow '+extra);
  }
  await p.close();
 }
 console.log('errors',errors.slice(0,8));assert.equal(errors.length,0);
}finally{await browser.close()}

