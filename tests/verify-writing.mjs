// Run against pnpm dev. Only temporary draft bundles are created.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {basename} from 'node:path';
import {parse} from 'yaml';
import {bundles} from '../lib/source.mjs';

const base=process.env.WRITING_URL||'http://127.0.0.1:4321';
const root=mkdtempSync('content/zh/posts/writing-test-');
const folder=basename(root);
const url='/zh/posts/'+folder.toLowerCase()+'/part_1/';
const create=(part,weight)=>execFileSync(process.execPath,['scripts/new.mjs',folder+'/'+part,'--title',part,'--series',folder,'--weight',String(weight)],{stdio:'pipe'});
let browser;
try{
 create('part_1',20);
 create('other/part_2',10);
 const file=root+'/part_1/index.md';
 const original=readFileSync(file,'utf8');
 const data=parse(original.split('---')[1]);
 assert.ok(data.draft&&data.weight===20&&data.series===folder&&existsSync(root+'/part_1/img'));
 assert.throws(()=>create('PART_1',1));
 assert.equal(readFileSync(file,'utf8'),original);
 assert.ok(![...bundles()].some(p=>'/'+p.id+'/'===url));
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const p=await browser.newPage();
 p.setDefaultTimeout(15000);
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 for(let n=0;n<45;n++){
  if((await (await fetch(base+'/manifest.json')).json()).includes(url))break;
  await p.waitForTimeout(300);
 }
 await p.goto(base+url);
 await p.waitForSelector('.neighbors a');
 assert.match(await p.locator('.neighbors a').innerText(),/← other\/part_2/);
 writeFileSync(file,original.replace('weight: 20','weight: 5').replace('series: '+folder,'series: ['+folder+', Second]')+'\n## Live test\n\n$x^2$\n');
 await p.waitForSelector('.body .katex');
 assert.match(await p.locator('.neighbors a').innerText(),/other\/part_2 →/);
 assert.equal(await p.locator('#outline details').count(),3);
 await p.goto(base+'/zh/series/');
 const section=p.locator('.series section').filter({hasText:folder});
 assert.deepEqual(await section.locator('a').allTextContents(),['part_1','other/part_2']);
 writeFileSync(file,original);
 await p.waitForFunction(name=>[...document.querySelectorAll('.series section')].find(s=>s.querySelector('h2').textContent===name)?.querySelector('a').textContent==='other/part_2',folder);
 console.log('Draft creation, overwrite protection, production exclusion, automatic refresh, series and chapter order OK');
}finally{
 rmSync(root,{recursive:true,force:true});
 await browser?.close();
}
