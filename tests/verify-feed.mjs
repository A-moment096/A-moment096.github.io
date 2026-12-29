import fs from 'node:fs';
import assert from 'node:assert/strict';
import {load} from 'cheerio';
import {bundles} from '../lib/source.mjs';

const read=path=>fs.readFileSync('dist'+path,'utf8');
const all=[...bundles()];
let separated=0;
for(const {id,body} of all){
 if(!/\{\{<\s*music\b/.test(body.replace(/<!--[\s\S]*?-->/g,'')))continue;
 const $=load(read('/'+id+'/index.html'));
 assert.ok($('.body hr').length,id);
 assert.equal($('.body hr').first().prev().is('hr'),false,id);
 separated++;
}
for(const lang of ['zh','en']){
 const feed='/'+lang+'/feed.xml';
 const $=load(read(feed),{xml:true});
 const items=$('channel item');
 const expected=all.filter(p=>p.id.startsWith(lang+'/')).sort((a,b)=>Date.parse(b.data.date)-Date.parse(a.data.date)).slice(0,20);
 assert.equal(items.length,expected.length);
 const links=new Set();
 items.each((i,item)=>{
  const node=$(item),post=expected[i];
  assert.equal(node.find('title').text(),post.data.title);
  const guid=node.find('guid').text();
  assert.equal(guid,'https://blog.a-moment.top/'+encodeURI(post.id)+'/');
  assert.equal(node.find('link').text(),guid);
  assert.equal(node.find('pubDate').text(),new Date(post.data.date).toUTCString());
  assert.ok(node.find('description').text().trim());
  links.add(guid);
 });
 assert.equal(links.size,items.length);
 for(const path of ['/'+lang+'/index.xml','/'+lang+'/posts/index.xml']){
  const old=load(read(path),{xml:true});
  assert.equal(old('item').length,0);
  assert.ok(old('description').text().includes(feed));
 }
 const home=load(read(lang==='zh'?'/index.html':'/en/index.html'));
 for(const selector of ['link[type="application/rss+xml"]','.contact a[href$="feed.xml"]','[data-announcement] a','#notices article:first-child a'])assert.equal(home(selector).attr('href'),feed);
 console.log(feed,items.length,'items, old links retired');
}
console.log(separated,'articles with music and dividers');