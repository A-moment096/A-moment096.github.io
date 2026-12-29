// Compare a static build with an actual GitHub Pages checkout (no Hugo needed).
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {load} from 'cheerio';
import sharp from 'sharp';
import assert from 'node:assert/strict';

const git=(...args)=>execFileSync('git',['-C',process.argv[2]||'.audit/pages-original',...args],{maxBuffer:64*1024*1024});
const ref=process.argv[3]||'HEAD';
const read=f=>fs.readFileSync(f,'utf8');
const list=git('ls-tree','-r','-z',ref).toString().split('\0').filter(Boolean);
const old=new Map(list.map(line=>{const [info,file]=line.split('\t');return [file,info.split(' ')[2]]}));
const pages=JSON.parse(read('dist/manifest.json'));
const actual=new Set(fs.readdirSync('dist',{recursive:true}).map(f=>f.replaceAll('\\','/')));
const paths=process.argv[4]?new Set(read(process.argv[4]).replace(/^\uFEFF/,'').trim().split(/\r?\n/)):actual;
const aliases=JSON.parse(read('legacy-case.json'));
const stats={routes:0,redirects:0,articles:0,comments:0,anchors:0,images:0,originals:0,attachments:0};
const issues=[],missing=(...items)=>issues.push(items);
const ids=new Map(),references=[];
const origin='https://blog.a-moment.top';
function checkFile(file){
 if(!paths.has(file)||(!actual.has(file)&&!actual.has(aliases[file])))missing('case/path',file);
}
for(const [file,sha] of old){
 if(file.startsWith('fonts/'))continue;
 if(file.endsWith('.html')){
  checkFile(file);
  stats.routes++;
  if(!fs.existsSync('dist/'+file))continue;
  const html=read('dist/'+file);
  const refresh=html.match(/http-equiv="refresh" content="0;url=([^"]+)"/i);
  if(refresh){stats.redirects++;checkFile(refresh[1].slice(1)+'index.html')}
  const post=/^(zh|en)\/posts\/(?!page\/)\S+\/index\.html$/.test(file);
  if(!post&&!/^..\/page\/(about|links|friends|attachments|archives|thoughts|search)\/index.html$/.test(file))continue;
  const url='/'+file.slice(0,-10);
  if(post){
   stats.articles++;
   if(refresh||!pages.includes(url))missing('article',url);
  }
  const a=load(git('cat-file','blob',sha).toString()),b=load(html);
  const prev=a('script[src="https://giscus.app/client.js"]').attr();
  const cfg=JSON.parse(b('.discussion').attr('data-config')||'null');
  if(!!prev!==!!cfg)missing('comments enabled',url);
  if(prev&&cfg){
   stats.comments++;
   if(a('title').text()!==b('title').text())missing('title',url);
   for(const field of ['repo','repo-id','category','category-id','mapping','strict','lang']){
    if(prev['data-'+field]!==cfg['data-'+field])missing('comment mapping',url,field);
   }
  }
  const targets=new Set(b('[id]').toArray().map(el=>b(el).attr('id')));
  ids.set(url,targets);
  for(const el of a('.article-content [id]').toArray()){
   const id=a(el).attr('id');
   if(!targets.has(id))missing('old fragment',url,id);
   stats.anchors++;
  }
  const content=url.endsWith('/friends/')?'.friends':'.body';
  if(a('.article-content img').length!==b(content+' img').length)missing('image count',url);
  if(a('.article-content pre').length!==b('.body pre').length)missing('code blocks',url);
  for(const el of b('.body [href], .body [src], .body [data-original], .body [srcset],.cover,.friends img').toArray()){
   const urls=['src','href','data-reader','data-original'].map(k=>b(el).attr(k));
   if(b(el).attr('srcset'))urls.push(...b(el).attr('srcset').split(',').map(s=>s.trim().split(' ')[0]));
   for(const value of urls.filter(Boolean)){
    const dest=new URL(value,origin+url);
    if(dest.origin!==origin)continue;
    const path=decodeURI(dest.pathname);
    checkFile(path.slice(1)+(path.endsWith('/')?'index.html':''));
    if(dest.hash)references.push([url,path,decodeURIComponent(dest.hash.slice(1))]);
   }
  }
 }else if(file.startsWith('attachments/')||/\.(png|gif|svg|webp|jpe?g)$/i.test(file)){
  checkFile(file);
  const body=fs.readFileSync('dist/'+(aliases[file]||file));
  const attachment=file.startsWith('attachments/');
  if(attachment)stats.attachments++;else stats.images++;
  if(/_hu_[0-9a-f]+\./.test(file)){
   const a=await sharp(git('cat-file','blob',sha)).metadata(),b=await sharp(body).metadata();
   if(a.format!==b.format||a.width!==b.width||Math.abs(a.height-b.height)>1)missing('thumbnail',file,a.width,a.height,b.width,b.height);
  }else{
   if(!attachment)stats.originals++;
   if(createHash('sha1').update('blob '+body.length+'\0').update(body).digest('hex')!==sha)missing('changed bytes',file);
  }
 }
}
for(const [url,path,id] of references)if(ids.has(path)&&!ids.get(path).has(id))missing('broken fragment',url,path,id);
console.log(git('rev-parse',ref).toString().trim(),stats);
console.log(issues.length,'differences',issues.slice(0,12));
assert.equal(issues.length,0);
