import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const folder=mkdtempSync(join(tmpdir(),'amoment-test-'));
const proc=spawn(process.execPath,['scripts/server.mjs'],{env:{...process.env,PORT:'0',AUDIO_DIR:folder}});
let browser;
try{
 const base=String((await once(proc.stdout,'data'))[0]).trim().split(' ')[1];
 const get=path=>fetch(base+path);
 const catalog=await (await get('/catalog.json')).json();
 const key=catalog[0].key;
 assert.deepEqual(await (await get('/api/library.json')).json(),[]);
 // A silent PCM fixture, with no music.
 const wav=Buffer.alloc(44+16000*20);
 wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
 wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
 wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40);
 writeFileSync(join(folder,key+'.wav'),wav);
 writeFileSync(join(folder,'unlisted.wav'),wav);
 assert.deepEqual(await (await get('/api/library.json')).json(),[key]);
 assert.equal((await get('/audio/unlisted')).status,404);
 const r=await fetch(base+'/audio/'+key,{headers:{Range:'bytes=0-43'}});
 assert.equal(r.status,206);assert.equal((await r.arrayBuffer()).byteLength,44);
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const p=await browser.newPage();
 p.setDefaultTimeout(6000);
 await p.goto(base,{waitUntil:'networkidle'});
 if(await p.isVisible('#mini'))await p.click('#mini');
 await p.click('#toggle');
 await p.waitForFunction(()=>document.querySelector('audio').currentTime>.1);
 await p.click('.post h3 a');await p.waitForSelector('.body .katex');
 assert.ok(await p.evaluate(()=>!document.querySelector('audio').paused));
 console.log('Server OK: dynamic catalog, allowlist, HTTP 206, playback across navigation');
}finally{
 await browser?.close();proc.kill();rmSync(folder,{recursive:true,force:true});
}
