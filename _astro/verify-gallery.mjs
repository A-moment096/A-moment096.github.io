import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const base=process.env.TEST_URL||'http://127.0.0.1:4390';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 for(const width of [1366,390]){
  const page=await browser.newPage({viewport:{width,height:820}});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  let behavior='hold';
  const held=[];
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!==base)return route.abort();
   if(url.pathname.startsWith('/art/large/')){
    if(behavior==='hold'){held.push(route);return}
    if(behavior==='fail')return route.abort();
   }
   return route.continue();
  });
  await page.goto(base+'/zh/gallery/');
  const cards=page.locator('.picture');
  const status=page.locator('.image-status');
  const image=page.locator('.viewer img');
  async function check(n,large=false){
   const card=cards.nth(n);
   const src=large?await card.getAttribute('data-large'):await card.locator('img').getAttribute('src');
   await page.waitForFunction(src=>{
    const img=document.querySelector('.viewer img');
    return img.naturalWidth>0&&img.currentSrc===new URL(src,location.href).href;
   },src);
   assert.equal(await page.locator('.captions span').innerText(),(n+1)+' / '+await cards.count());
   assert.equal(await page.locator('.captions a').last().getAttribute('href'),await card.getAttribute('data-full'));
  }
  await cards.nth(0).click();await check(0);await status.waitFor();
  assert.match(await status.innerText(),/正在加载高清图/);
  await page.click('#right');await check(1);await status.waitFor();
  await page.screenshot({path:'.audit/loading-'+width+'.jpg'});
  await page.keyboard.press('Escape');
  behavior='fail';
  await cards.nth(3).click();await check(3);
  await page.waitForSelector('[data-retry-image]');
  behavior='load';
  await page.click('[data-retry-image]');await check(3,true);
  await status.waitFor({state:'hidden'});
  for(const r of held)await r.continue().catch(()=>{});
  await page.waitForTimeout(250);await check(3,true);
  await page.keyboard.press('ArrowLeft');await check(2,true);
  await page.click('#lightbox [data-close]');await cards.nth(0).click();await check(0,true);
  assert.deepEqual(errors,[]);console.log(width,'preview, switch, retry, reopen OK');
  await page.close();
 }
}finally{await browser.close()}
