import fs from 'node:fs';
const articles=JSON.parse(fs.readFileSync('.generated/articles.json'));
const missing=new Set();
for(const p of Object.values(articles))for(const m of fs.readFileSync('.generated/html'+p.url+'index.html','utf8').matchAll(/<[^>]*?\s(?:src|href|data-reader|data-original)="([^"]+)"/g)){
 const u=new URL(m[1],"http://test"+p.url);
 if(u.host!=="test")continue;
 const q=decodeURI(u.pathname);
 if(!fs.existsSync("./dist"+q))missing.add(q);
}
for(const file of fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('index.html')&&!f.startsWith('fonts'))){
 const html=fs.readFileSync('dist/'+file,'utf8');
 for(const m of html.matchAll(/<[^>]*?\s(?:href|src)="(\/[^"]*)"/g)){
  const path=decodeURI(m[1].split(/[?#]/)[0]);
  if(!fs.existsSync('dist'+path+(path.endsWith('/')?'index.html':'')))missing.add(path);
 }
}
for(const path of JSON.parse(fs.readFileSync('dist/manifest.json','utf8'))){
 if(!fs.existsSync('dist'+path+'index.html'))missing.add(path);
}
console.log('Broken links',missing.size,[...missing].slice(0,20));
if(missing.size)process.exitCode=1;

