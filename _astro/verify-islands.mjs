import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.TEST_URL||'http://127.0.0.1:4390';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const page=await browser.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 let diagrams=0,components=0;
 for(const url of JSON.parse(fs.readFileSync('dist/manifest.json'))){
  const html=fs.readFileSync('.generated/html'+url+'index.html','utf8');
  if(!/class="(mermaid|react-island)"/.test(html))continue;
  await page.goto(base+url);
  assert.equal(await page.locator('.mermaid,.react-island').count(),html.match(/class="(mermaid|react-island)"/g).length);
  await page.waitForFunction(()=>[...document.querySelectorAll('.mermaid,.react-island')].every(el=>
    el.matches('.mermaid')?el.querySelector(':scope > svg')&&!el.querySelector('.error-icon'):el.childElementCount>0
  ),null,{timeout:8000}).catch(()=>errors.push(url));
  diagrams+=await page.locator('.mermaid > svg').count();
  components+=await page.locator('.react-island:has(> *)').count();
 }
 console.log({diagrams,components,errors});assert.deepEqual(errors,[]);
}finally{await browser.close()}
