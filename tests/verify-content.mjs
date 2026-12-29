import fs from 'node:fs';
import assert from 'node:assert/strict';
import {load} from 'cheerio';
import {bundles} from '../lib/source.mjs';
import {render} from '../lib/markdown.mjs';
const read=f=>fs.readFileSync(f,'utf8');
const json=f=>JSON.parse(read(f));
const posts=json('dist/manifest.json');
assert.deepEqual(posts,[...bundles()].map(p=>'/'+p.id+'/').sort());
const meta=json('.generated/articles.json');
const totals={articles:0,outlines:0,entries:0,math:0,callouts:0,code:0,diagrams:0,components:0};
for(const url of posts){
 const html=read('.generated/html'+url+'index.html');
 assert.doesNotMatch(html,/class="katex-error"|\uE000\d+\uE001/);
 const headings=new Set([...html.matchAll(/<h\d id="([^"]+)"/g)].map(m=>m[1]));
 for(const m of meta[url].toc.matchAll(/href="#([^"]+)"/g))assert.ok(headings.has(m[1]),url+' #'+m[1]);
 const toc=load(meta[url].toc);
 if(toc('a').length)totals.outlines++;
 function checkNumbers(list,prefix=''){
  list.children('li').each((i,node)=>{
   const li=toc(node),number=prefix+(i+1);
   const labels=li.children('a').children('.toc-number');
   assert.equal(labels.length,1,url+' '+number);
   assert.equal(labels.text(),number,url);
   totals.entries++;
   checkNumbers(li.children('ol'),number+'.');
  });
 }
 checkNumbers(toc('#TableOfContents > ol'));
 assert.equal(toc('.toc-number').length,toc('a').length,url);
 totals.articles++;
 for(const [key,re] of Object.entries({math:/class="katex"/g,callouts:/data-kind="/g,code:/<pre /g,diagrams:/class="mermaid"/g,components:/class="react-island"/g})){
  totals[key]+=(html.match(re)||[]).length;
 }
}
for(const lang of ['zh','en']){
 const index=json('dist/'+lang+'/page/search/index.json');
 assert.deepEqual(index.map(p=>p.permalink).sort(),posts.filter(p=>p.startsWith('/'+lang+'/')));
}
for(const [route,to] of Object.entries(json('legacy-routes.json'))){
 assert.ok(fs.existsSync('dist'+route+'index.html')&&fs.existsSync('dist'+to+'index.html'),route);
}
const sample=await render(['## \\$x\\$','', '> [!THM] Cauchy $x$','>','> $a_b$','',
 '> [!DEF]{A}','> Body','', '~~~python','print("$x$")','~~~','','{{< filelink path="abc.pdf" >}}'].join('\n'),'/zh/test/');
const $=load(sample.expand(sample.html));
assert.equal($('.env-name .katex').length,1);
assert.equal($('.env-name').last().text(),'A');
assert.equal($('blockquote p').last().text(),'Body');
assert.equal($('.katex').length,3);
assert.equal($('.cl').text().trim(),'print("$x$")');
assert.equal($('a[href="/attachments/abc.pdf"]').length,1);
console.log(totals);
