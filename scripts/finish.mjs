import fs from 'node:fs';
import path from 'node:path';
const site='https://blog.a-moment.top';
const html=root=>fs.readdirSync(root,{recursive:true}).map(f=>f.replaceAll('\\','/'))
 .filter(f=>/^(zh|en)\/.*index\.html$/.test(f)).map(f=>'/'+f.slice(0,-10));
const built=new Set(html('dist'));
// Previous Hugo pages paginated taxonomy lists. Each new list fits on one page.
let aliases=0;
const redirects=JSON.parse(fs.readFileSync('legacy-routes.json','utf8'));
for(const [route,to] of Object.entries(redirects)){
 if(built.has(route))continue;
 if(!built.has(to))throw Error('Missing redirect target '+to);
 const dest=path.join('dist',route,'index.html');
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 fs.writeFileSync(dest,'<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url='+to+'"><link rel="canonical" href="'+site+to+'"><a href="'+to+'">Continue</a>');
 aliases++;
}
const urls=['/',...[...built].filter(r=>!/^\/zh\/$|\/page\/\d+\/$|\/page\/(?:archives|about|search)\/$|\/posts\/$/.test(r))];
const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
for(const lang of ['zh','en','']){
 const paths=urls.filter(p=>!lang||(p==='/'?'zh':p.split('/')[1])===lang);
 fs.writeFileSync(path.join('dist',lang,'sitemap.xml'),xml+paths.map(u=>'<url><loc>'+site+encodeURI(u).replaceAll('&','&amp;')+'</loc></url>').join('\n')+'\n</urlset>');
}
console.log(aliases,'legacy redirects,',urls.length,'sitemap entries');

for(const lang of ['zh','en','']){
 const en=lang==='en',base=en?'/en/':'/zh/';
 const html=`<!doctype html><html lang="${lang||'zh'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 · A Moment’s Rest</title>
 <style>body{background:#fafaf7;color:#1c302c;margin:18vh auto;width:min(86%,40rem);font:18px/1.7 system-ui}a{color:#18735d;margin-right:1em}h1{font:3rem Georgia,serif}input,button{font:inherit;max-width:100%;box-sizing:border-box}</style>
 <main><a href="${en?base:'/'}">A Moment’s Rest</a><h1>404</h1><p>${en?'Page not found. Try the archives or search the blog.':'页面不存在。可以在归档中查找，或搜索文章。'}</p>
 <form action="${base}page/search/"><input name="keyword" aria-label="${en?'Search':'搜索'}"> <button>${en?'Search':'搜索'}</button></form>
 <p><a href="${base}archives/">${en?'Archives':'文章归档'}</a><a href="${en?'/':'/en/'}">${en?'中文':'English'}</a></p></main></html>`;
 fs.writeFileSync(path.join('dist',lang,'404.html'),html);
}
fs.writeFileSync('dist/.nojekyll','');
