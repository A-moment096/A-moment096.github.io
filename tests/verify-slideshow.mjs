import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.TEST_URL||'http://127.0.0.1:4390';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
fs.mkdirSync('.audit',{recursive:true});
try{
 await Promise.all([1366,390,320].map(async width=>{
  const mobile=width<500;
  const p=await browser.newPage({viewport:{width,height:840},reducedMotion:mobile?'reduce':'no-preference'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const lang=width===320?'en':'zh';
  await p.goto(base+(lang==='en'?'/en/':'/'));
  const wait=n=>p.waitForFunction(n=>document.querySelector('#slide').textContent===String(n).padStart(2,'0')&&document.querySelector('#scene').naturalWidth>0,n,{timeout:9000});
  assert.equal(await p.locator('.hero p').count(),0);
  const announcement=p.locator('[data-announcement]');
  await announcement.locator('button').click();
  await p.reload();
  await announcement.waitFor({state:'hidden'});
  await p.click('.notice-history');
  assert.ok(await p.isVisible('#notices article'));
  await p.keyboard.press('Escape');
  assert.ok(await announcement.isHidden());
  assert.equal(await p.locator('.track-scroll button').count(),await p.locator('#player').evaluate(el=>JSON.parse(el.dataset.list).length));
  assert.ok(await p.locator('.track-scroll').evaluate(el=>el.scrollHeight>el.clientHeight));
  assert.ok(await p.locator('.record img').evaluate(img=>img.offsetWidth===img.offsetHeight));
  assert.equal(await p.locator('.contact a[href$="feed.xml"]').count(),1);
  assert.equal(await p.locator('.contact a').last().getAttribute('href'),'/'+lang+'/feed.xml');
  assert.ok(await p.evaluate(()=>new Set([...document.querySelectorAll('.contact a')].map(x=>Math.round(x.getBoundingClientRect().y))).size===1));
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  await p.screenshot({path:'.audit/hero'+width+'.jpg',clip:{width,height:width>500?475:395,x:0,y:0}});
  assert.equal(await p.locator('#rotation').evaluate(b=>b.classList.contains('paused')),mobile);
  if(!mobile){
   await wait(2);await p.click('#rotation');await p.waitForTimeout(680);
   await p.locator('.hero').screenshot({path:'.audit/second.jpg'});
  }
  const start=mobile?1:2;
  const pairs=await p.locator('.hero').evaluate(el=>JSON.parse(el.dataset.scenes));
  const seen=new Set();
  async function verifyScene(){
   const src=await p.locator('#scene').getAttribute('src');
   assert.ok(!seen.has(src));
   seen.add(src);
   const item=pairs.find(x=>x.src===src);
   assert.equal(await p.locator('.scene-link').getAttribute('href'),item.href);
   assert.equal(await p.locator('.scene-label span').innerText(),item.title);
  }
  const total=await p.locator('.hero').evaluate(el=>JSON.parse(el.dataset.scenes).length);
  await wait(start);
  for(let i=0;i<total;i++){await verifyScene();await p.click('#forward');await wait((start+i)%total+1)}
  await p.click('#back');await wait(start===1?total:start-1);
  const link=await p.locator('.scene-link').getAttribute('href');
  await p.locator('.hero').click({position:{x:width<500?244:820,y:55}});
  await p.waitForURL(base+link);
  await p.waitForSelector('.reading');
  await p.goto(base+(lang==='en'?'/en/':'/'));
  if(!mobile){
   const rail=p.locator('.home-rail');
   await p.evaluate(()=>scrollTo(0,document.querySelector('.grid').offsetTop+70));
   const top=(await rail.boundingBox()).y;
   await p.evaluate(()=>scrollBy(0,185));
   assert.ok(Math.abs((await rail.boundingBox()).y-top)<1);
   await p.screenshot({path:'.audit/rail.jpg'});
  }
  const tag=p.locator('.rail-tags .chips a').filter({hasText:'C++'}).first();
  const expected=Number(await tag.locator('span').textContent());
  await tag.click();
  await p.waitForSelector('#chosen-tags button');
  assert.equal(await p.locator('.archive a:visible').count(),expected);
  await p.goto(base+'/'+lang+'/about/');
  assert.equal(await p.locator('.contact a').count(),4);
  assert.equal(await p.locator('.contact a[href$="feed.xml"]').count(),1);
  assert.deepEqual(errors,[]);
  console.log(width,total,'slides and RSS OK');await p.close();
 }));
}finally{await browser.close()}