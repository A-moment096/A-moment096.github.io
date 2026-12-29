import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import {load} from 'cheerio';
import {renderCovers} from '../lib/covers.mjs';
import {revisions,updatedDay} from '../lib/revisions.mjs';
import {bundles} from '../lib/source.mjs';
import {render} from '../lib/markdown.mjs';
import comments from '../comments.json' with {type:'json'};
import legacy from '../legacy-images.json' with {type:'json'};
import {copyLegacyAssets} from '../lib/legacy-assets.mjs';
import {publish} from '../lib/publish.mjs';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const preview=process.argv.includes('--preview');
const root=path.resolve(preview?'.preview':'.generated'),pub=root+'/public';
const incremental=preview&&process.argv.includes('--update')&&fs.existsSync(root+'/cache.json');
const previous=incremental?JSON.parse(fs.readFileSync(root+'/cache.json','utf8')):{};
const cache={};
if(!incremental){
fs.rmSync(root,{recursive:true,force:true});
fs.mkdirSync(pub,{recursive:true});

for(const name of ['attachments','images','coffee.png','avatar.jpg','chisato.webp','infcode_oldestcopy_536px.jpg','googleae2bca468ba606f9.html']){
 fs.cpSync('static/'+name,pub+'/'+name,{recursive:true});
}
const storage=fs.readFileSync('widget-storage.html','utf8');
fs.writeFileSync(pub+'/thoughts.html','<!doctype html><meta charset="utf-8"><style>body{--card-text-color-main:#253e34;--color-codebg:#edf4ef;font-family:system-ui}</style>'+storage+fs.readFileSync('thoughts.html','utf8'));
}
const entries=[],sources=new Map(),history=revisions();
for(const {file,id,data,body} of bundles(true,preview)){
 const lang=id.split('/')[0],url='/'+id+'/';
 const folder=path.dirname(file);
 if(!incremental)for(const item of fs.readdirSync(folder,{recursive:true,withFileTypes:true})){
  if(!item.isFile()||/\.(md|html|xml)$/i.test(item.name))continue;
  const sub=path.relative(folder,item.parentPath).toLowerCase();
  fs.mkdirSync(path.join(pub,id,sub),{recursive:true});
  fs.copyFileSync(path.join(item.parentPath,item.name),path.join(pub,id,sub,item.name));
 }
 const terms=['categories','tags'].flatMap(k=>(data[k]||[]).map(title=>({title,path:'/'+lang+'/'+k+'/'+title.toLowerCase().replace(/\s+/g,'-')+'/'})));
 const updated=updatedDay(file,data,history);
 sources.set(url,body);
 entries.push({url,draft:!!data.draft,title:data.title,updated,terms,links:data.links,date:data.date,image:data.image,description:data.description,
  comments:data.comments===false?undefined:{...comments,'data-lang':lang==='zh'?'zh-CN':'en'}});
}
// Section-level illustrations are shared across bundles and translations.
if(!incremental)for(const folder of fs.globSync('{zh,en}/posts/*/img',{cwd:'content'})){
 const src='content/'+folder;
 if(!fs.existsSync(path.join(src,'..','index.md')))fs.cpSync(src,path.join(pub,folder.toLowerCase()),{recursive:true});
}
const resources=fs.readdirSync(pub,{recursive:true,withFileTypes:true}).filter(x=>x.isFile())
 .map(x=>'/'+path.relative(pub,path.join(x.parentPath,x.name)).replaceAll('\\','/'));
const byPath=new Map(resources.map(x=>[x.toLowerCase(),x]));
const pages=new Set(entries.map(p=>p.url));
const sizes=new Map();
for(const [alias,width] of Object.entries(legacy)){
 const src=alias.replace(/_hu_[a-f0-9]+(?=\.)/,'');
 if(!fs.existsSync(pub+'/'+src))continue;
 const variants=sizes.get('/'+src)||new Map();
 variants.set(width,'/'+alias);sizes.set('/'+src,variants);
}
async function image($,img,article){
 const node=$(img),src=node.attr('src');
 if(!src||/^(?:[a-z]+:|\/\/)/i.test(src))return;
 const key=decodeURI(src),file=pub+key;
 if(!fs.existsSync(file)||!/\.(png|jpe?g|webp|gif)$/i.test(file))return;
 const {width,height}=await sharp(file).metadata();
 if(!width||!height)return;
 const variants=sizes.get(key)||new Map();
 for(const w of [800,1600])if(w<width&&!variants.has(w))variants.set(w,key.replace(/(\.\w+)$/,'.'+w+'$1'));
 for(const [w,name] of variants)if(!fs.existsSync(pub+name))await sharp(file).resize(w).toFile(pub+name);
 const specified=node.attr('width');
 if(specified)node.attr('style','width:'+specified+(/^\d+$/.test(specified)?'px':''));
 node.attr({width:String(width),height:String(height),loading:'lazy'});
 if(article&&!node.closest('a').length&&/\.(png|jpe?g|webp)$/i.test(file)&&(width>600||fs.statSync(file).size>100000)){
  const preview=key+'.preview.webp',reader=key+'.reading.webp';
  if(!fs.existsSync(pub+preview))await sharp(file).resize(420,420,{fit:'inside',withoutEnlargement:true}).webp({quality:77}).toFile(pub+preview);
  if(!fs.existsSync(pub+reader))await sharp(file).resize(1600,2000,{fit:'inside',withoutEnlargement:true}).webp({quality:94}).toFile(pub+reader);
  const better=fs.statSync(pub+reader).size<fs.statSync(file).size?encodeURI(reader):src;
  node.attr({src:encodeURI(preview),'data-reader':better,'data-original':src});
 }else if(variants.size)node.attr({sizes:'(max-width: 950px) 92vw, 840px',srcset:[...variants,[width,key]].map(([w,name])=>encodeURI(name)+' '+w+'w').join(', ')});
}
for(const p of entries){
 const body=sources.get(p.url);
 if(preview&&previous[p.url]?.body===body){
  cache[p.url]=previous[p.url];
  Object.assign(p,cache[p.url].result);
  continue;
 }
 const lang=p.url.split('/')[1];
 const result=await render(sources.get(p.url),p.url);
 const $=load(result.html,null,false);
 for(const el of $('[href],img[src],video[src],source[src]').toArray()){
  const attr=$(el).attr('href')!==undefined?'href':'src';
  const value=$(el).attr(attr);
  if(/^(?:[a-z]+:|\/\/|#)/i.test(value))continue;
  const u=new URL(value.replace(/^%22(\/[^"]+)%22$/,'$1'),'https://local'+p.url);
  const k=decodeURI(u.pathname).replace(/^\/attachment\//,'/attachments/');
  if(pages.has(k))continue;
  const name=k.replace(/\/index\.md$|\/$/i,'').split('/').pop().toLowerCase();
  let dest=byPath.get(k.toLowerCase())||byPath.get('/zh'+k.toLowerCase())||byPath.get(k.replace(/^\/en\//,'/zh/').toLowerCase());
  if(!dest&&k.includes('/posts/')){
   const candidates=entries.filter(q=>q.url.endsWith('/'+name+'/'));
   dest=(candidates.find(q=>q.url.startsWith('/'+lang+'/'))||candidates[0])?.url;
   if(!dest){
    const files=resources.filter(f=>f.toLowerCase().endsWith('/'+name));
    if(files.length===1)dest=files[0];
   }
  }
  if(k.endsWith('/page/attachments'))dest='/'+lang+'/page/attachments/';
  if(k.endsWith('/喜欢您来.jpg'))dest='/images/喜欢您来.jpg';
  if(k.includes('/PF_Paper/'))dest=k.replace('/PF_Paper/','/PF_Papers/');
  if(k==='/posts/baby_rudin/')dest='/zh/posts/book_review/baby_ruding/';
  if(k.endsWith('/page/friends/'))dest='/'+lang+'/page/friends/';
  if(k.endsWith('/tags/arch/'))dest='/'+lang+'/tags/arch/';
  if(dest)$(el).attr(attr,encodeURI(dest)+u.search+u.hash);
 }
 for(const img of $('img').toArray())await image($,img,p.url.includes('/posts/'));
 p.toc=result.expand(result.toc);
 p.plain=result.plain;
 const cjk=result.plain.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu)?.length||0;
 p.minutes=Math.max(1,Math.ceil(cjk/500+(result.plain.match(/\b\w+\b/g)?.length||0)/220));
 if(preview)cache[p.url]={body,result:{toc:p.toc,plain:p.plain,minutes:p.minutes}};
 fs.mkdirSync(root+'/html'+p.url,{recursive:true});
 fs.writeFileSync(root+'/html'+p.url+'index.html',result.expand($.html()));
}
if(!incremental)copyLegacyAssets(pub);
await renderCovers(pub,entries,incremental);
publish(entries,pub);
if(preview)fs.writeFileSync(root+'/cache.json',JSON.stringify(cache));
fs.writeFileSync(root+'/articles.json',JSON.stringify(Object.fromEntries(entries.map(({plain,...p})=>[p.url,p]))));
console.log(entries.length,'pages rendered');
if(!incremental){
fs.mkdirSync(pub+'/api');
fs.writeFileSync(pub+'/api/library.json','[]');

}
