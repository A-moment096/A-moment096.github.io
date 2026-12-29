import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {bundles} from './lib/source.mjs';
import {updatedDay} from './lib/revisions.mjs';

const entries=JSON.parse(readFileSync('.generated/articles.json','utf8'));
const paths=new Set();
for(const {file,data,id} of bundles()){
 const path=file.slice(3),post=entries['/'+id+'/'];
 const time=execFileSync('git',['-C','..','log','-1','--format=%ct','--invert-grep','--grep=^Blog-Lastmod: skip$','--',path],{encoding:'utf8'}).trim();
 const date=time?new Date(Number(time)*1000+28800000).toISOString().slice(0,10):'';
 const published=new Date(Date.parse(data.date)+28800000).toISOString().slice(0,10);
 assert.equal(post.updated,data.lastmod?String(data.lastmod).slice(0,10):date>published?date:published,path);
 if(post.cover)paths.add(post.image);
}
const history=new Map([['content/test','2024-02-01']]);
assert.equal(updatedDay('../content/test',{date:'2024-01-01',lastmod:'2024-04-03'},history),'2024-04-03');
assert.equal(updatedDay('../content/untracked',{date:'2024-01-01'},history),'2024-01-01');
assert.equal(updatedDay('../content/test',{date:'2024-03-01'},history),'2024-03-01');
console.log('Dates OK. Unique covers:',paths.size);
const base=process.env.TEST_URL||'http://127.0.0.1:4390';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 for(const width of [1366,390]){
  const p=await browser.newPage({viewport:{width,height:850},reducedMotion:width===390?'reduce':'no-preference'});
  p.setDefaultTimeout(5500);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',async r=>{
   const url=new URL(r.request().url());
   if(url.origin!==base)return r.abort();
   if(['/zh/archives/','/zh/music/'].includes(url.pathname))await new Promise(resolve=>setTimeout(resolve,650));
   await r.continue().catch(()=>{});
  });
  await p.goto(base+'/');
  const idle=()=>p.waitForFunction(()=>!document.querySelector('#navigation-progress').dataset.phase);
  const busy=()=>p.waitForSelector('#navigation-progress[data-phase=loading]',{state:'attached'});
  await idle();
  await p.evaluate(()=>{window.bar=document.querySelector('#navigation-progress')});
  await p.click('.actions a:last-child');
  await busy();
  await p.waitForSelector('.songs');
  await idle();
  assert.ok(await p.evaluate(()=>window.bar===document.querySelector('#navigation-progress')));
  await p.goBack();
  await p.waitForSelector('#feed');
  await idle();
  await p.click('.actions a:last-child');
  await busy();
  await p.click('.post h3 a');
  await p.waitForSelector('.reading');
  await idle();
  await p.waitForTimeout(800);
  assert.ok(await p.locator('.reading').count());
  await p.goto(base+'/zh/posts/others/blog_2nd_anniversary/');
  for(const sel of ['.brand img','.reading .cover']){
   const info=await p.locator(sel).evaluate(async img=>{
    await img.decode();
    return {path:decodeURI(new URL(img.currentSrc).pathname),width:img.naturalWidth,height:img.naturalHeight,ratio:img.width/img.height};
   });
   assert.ok(Math.abs(info.width/info.height-info.ratio)<.015);
   const size=statSync('dist'+info.path).size;
   console.log(width,info.path,size);
   assert.ok(size<statSync('dist'+(sel.startsWith('.brand')?'/avatar.jpg':entries['/zh/posts/others/blog_2nd_anniversary/'].image)).size);
  }
  assert.deepEqual(errors,[]);
  await p.close();
 }
}finally{await browser.close()}
