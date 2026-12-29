import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
mkdirSync('.audit',{recursive:true});
const base=process.env.TEST_URL||'http://127.0.0.1:4390';
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const wav=Buffer.alloc(44+16000*20);
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40);
try{
 for(const width of [1366,390]){
 const p=await b.newPage({viewport:{width,height:850},serviceWorkers:'block'});
 p.setDefaultTimeout(4800);
 const errors=[],calls=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
 let behavior='ok',lyricRequests=0;
 await p.route('**/*',async r=>{
  const u=new URL(r.request().url());
  if(u.origin===base){
   if(u.pathname==='/mock.lrc'){
    lyricRequests++;
    return r.fulfill({body:'[00:00.00]Test A\n[00:07.50]Test B',contentType:'text/plain'});
   }
   if(u.pathname.startsWith('/silence')){
    const offset=Number(r.request().headers().range?.match(/bytes=(\d+)/)?.[1]||0);
    return r.fulfill({status:206,headers:{'Content-Range':'bytes '+offset+'-'+(wav.length-1)+'/'+wav.length},contentType:'audio/wav',body:wav.subarray(offset)});
   }
   return r.continue();
  }
  if(u.hostname!=='api.a-moment.top'){errors.push(u.hostname);return r.abort()}
  const q=Object.fromEntries(u.searchParams);
  calls.push([q.server,q.type,q.id]);
  const response=behavior;
  if(response==='slow')await new Promise(resolve=>setTimeout(resolve,800));
  if(response==='fail')return r.abort();
  return r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:response==='empty'?[]:
    Array.from({length:q.type==='album'?2:1},(_,i)=>({lrc:calls.length===1?base+'/mock.lrc':'',name:'Test '+q.id+'-'+i,artist:'Silent',cover:base+'/avatar.jpg',url:base+'/silence-'+q.id+'-'+i+'.wav'}))});
 });
 await p.goto(base+'/zh/music/',{waitUntil:'networkidle'});
 const tracks=await p.locator('#player').evaluate(el=>JSON.parse(el.dataset.list));
 const choose=s=>p.click('.songs [data-track="'+s.key+'"]');
 const playing=(s,n=0)=>p.waitForFunction(t=>document.querySelector('#online article-music')?.aplayer?.audio.currentTime>.05 && document.querySelector('#track').innerText===t,'Test '+s.key+'-'+n);
 assert.equal(calls.length,0);
 assert.equal(await p.isVisible('#mini'),width>950);
 assert.equal(await p.isVisible('#controls'),width<=950);
 if(width>950){
  await p.click('#mini');
  await p.click('#fold');
  await p.click('#mini');
  await p.click('.now');
  assert.equal(await p.getAttribute('#origin','href'),tracks[0].refs[0].path);
  await p.keyboard.press('Escape');
  await p.keyboard.press('Escape');
  assert.ok(await p.isVisible('#mini'));
 }
 if(await p.isVisible('#mini'))await p.click('#mini');
 await p.click('#toggle');await playing(tracks[0]);
 await p.evaluate(()=>{window.saved=document.querySelector('#online article-music').aplayer.audio;window.before=saved.currentTime});
 assert.equal(await p.locator('#lyrics-toggle').count(),0);
 await p.waitForFunction(()=>document.querySelector('#lyric-line').textContent==='Test A');
 await p.evaluate(()=>{saved.currentTime=8});
 await p.waitForFunction(()=>document.querySelector('#lyric-line').textContent==='Test B');
 const language=async code=>{
  await p.click('.tools a[href="/'+code+'/music/"]');
  await p.waitForFunction(code=>document.documentElement.lang===code&&document.querySelector('#prev').title===(code==='en'?'Previous track':'上一首'),code);
  if(await p.isVisible('#mini'))await p.click('#mini');
 };
 await language('en');
 assert.equal(await p.innerText('#lyric-line'),'Test B');
 assert.equal(await p.getAttribute('#lyric-line','aria-label'),'Lyrics');
 assert.equal(await p.getAttribute('#toggle','aria-label'),'Pause');
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.waitForTimeout(350);
 await p.screenshot({path:'.audit/lyrics'+width+'.png',clip:{x:0,y:540,width:Math.min(width,430),height:310}});
 await p.click('.now');
 assert.equal(await p.innerText('#queue strong'),'Playlist');
 await p.keyboard.press('Escape');
 await language('zh');
 assert.equal(lyricRequests,1);
 await p.click('.songs>div:first-child>a:first-of-type');
 await p.waitForSelector('.body');
 assert.ok(await p.evaluate(()=>window.saved===document.querySelector('#online article-music').aplayer.audio&&!window.saved.paused&&window.saved.currentTime>=window.before));
 assert.equal(calls.length,1);
 if(await p.isVisible('#mini'))await p.click('#mini');
 await p.click('#toggle');await p.waitForFunction(()=>window.saved.paused);
 if(await p.isVisible('#mini'))await p.click('#mini');
 await p.click('#toggle');await p.waitForFunction(()=>!window.saved.paused);
 if(await p.isVisible('#mini'))await p.click('#mini');
 await p.click('#next');await playing(tracks[1]);
 assert.equal(await p.innerText('#lyric-line'),'暂无同步歌词');
 await p.evaluate(()=>document.querySelector('#online article-music').aplayer.audio.dispatchEvent(new Event('ended')));
 await playing(tracks[2]);
 await p.click('.brand');await p.waitForSelector('.actions');
 await p.click('.actions a:last-child');await p.waitForSelector('.songs');
 const qq=tracks.find(t=>t.url.includes('y.qq.com')),album=tracks.find(t=>t.url.includes('album'));
 await choose(qq);await playing(qq);assert.equal(calls.at(-1)[0],'tencent');
 await choose(album);await playing(album);assert.equal(calls.at(-1)[1],'album');
 if(await p.isVisible('#mini'))await p.click('#mini');
 await p.click('#next');await playing(album,1);
 behavior='slow';await choose(tracks[0]);await p.waitForTimeout(90);
 behavior='ok';if(await p.isVisible('#mini'))await p.click('#mini');await p.click('#next');await playing(tracks[1]);await p.waitForTimeout(900);
 assert.equal(await p.innerText('#track'),'Test '+tracks[1].key+'-0');
 for(behavior of ['empty','fail']){
  await choose(tracks[2]);await p.waitForSelector('#queue[open]');assert.match(await p.innerText('#notice'),/暂时/);await p.keyboard.press('Escape');
 }
 behavior='ok';
 await p.click('.brand');
 const list=p.locator('.track-scroll');
 await list.locator('button').last().click();
 await playing(tracks.at(-1));
 await p.waitForFunction(()=>document.querySelector('.record img').src.endsWith('/avatar.jpg'));
 assert.equal(await list.locator('.current').getAttribute('data-track'),tracks.at(-1).key);
 if(await p.isVisible('#mini'))await p.click('#mini');
 await p.click('#next');
 await p.waitForFunction(()=>document.querySelector('.track-scroll').scrollTop===0);
 assert.equal(await list.locator('.current').getAttribute('data-track'),tracks[0].key);
 assert.deepEqual(errors,[]);
 console.log(width,'passed',calls.length,'mocked requests');await p.close();
 }
}finally{await b.close()}

