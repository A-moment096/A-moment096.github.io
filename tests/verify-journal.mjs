import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.TEST_URL||'http://127.0.0.1:4390';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const errors=[];
try{
 for(const width of [1366,390]){
  const p=await browser.newPage({viewport:{width,height:width===390?844:900}});
  p.setDefaultTimeout(4500);
  p.on('pageerror',err=>{errors.push(err.message);console.log(err.message)});
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  await p.route('**/*',route=>{
   const u=new URL(route.request().url());
   if(u.origin===base)return route.continue();
   if(u.hostname==='giscus.app'||u.hostname==='unpkg.com')return route.fulfill({contentType:'application/javascript',body:'window.Artitalk=class {}'});
   return route.abort();
  });
  async function snap(name){
   await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
   await p.screenshot({path:'.audit/'+name+width+'.png'});
  }
  await p.goto(base+'/');await snap('journal');
  if(width<700)await p.click('#menu');
  await p.click('#links a[href="/zh/gallery/"]');
  await p.waitForSelector('#total');await snap('gallery');
  assert.equal(await p.locator('.picture').count(),32);
  await p.click('[data-filter="Phase Field"]');
  const count=await p.locator('.picture:visible').count();assert.ok(count>0&&count<32);
  await p.locator('.picture:visible').first().click();
  await p.waitForSelector('#lightbox[open]');
  assert.ok(await p.locator('#lightbox .captions a').count());
  const prev=await p.locator('.viewer img').getAttribute('src');
  await p.keyboard.press('ArrowRight');assert.notEqual(prev,await p.locator('.viewer img').getAttribute('src'));
  await p.keyboard.press('Escape');
  await p.click('#theme');await snap('dark');
  await p.click('[data-open="search"]');await p.fill('#keyword','柯西');
  await p.waitForSelector('#search mark');
  assert.ok(await p.locator('#search [data-text]:visible').count());
  await p.press('#keyword','Enter');await p.waitForSelector('#results mark');
  assert.equal(await p.inputValue('#fullquery'),'柯西');
  for(const path of ['/zh/page/friends/','/zh/page/links/','/en/page/thoughts/','/en/gallery/','/zh/page/archives/','/zh/categories/','/zh/tags/','/zh/tags/c++/','/zh/page/about/','/zh/posts/mechanics_note/stress_strain_tensor/']){
   await p.goto(base+path);
   if(path.includes('friends'))assert.ok(await p.locator('.friends a').count()>=10);
   if(path.includes('thoughts'))assert.ok(await p.locator('.thoughts iframe').count());
   if(path.includes('mechanics')){
    assert.equal(await p.locator('.giscus script').count(),0);
    const strong=p.locator('.body strong').first();
    assert.equal(await strong.evaluate(el=>getComputedStyle(el).display),'inline');
    await p.locator('.discussion').scrollIntoViewIfNeeded();
    await p.waitForSelector('.giscus script',{state:'attached'});
    assert.equal(await p.getAttribute('.giscus script','data-mapping'),'title');
    assert.equal(await p.title(),'连续介质力学笔记 I');
    await p.click('#backtop');await p.waitForFunction(()=>scrollY===0);
   }
   const extra=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   if(extra>1)errors.push([path,width,extra]);
  }
  console.log('Tested',width,'phase-field covers',count);
  await p.close();
 }
 console.log(errors.slice(0,10));
 assert.equal(errors.length,0);
}finally{await browser.close()}
