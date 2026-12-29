import fs from 'node:fs';
import path from 'node:path';
import {escape} from './markdown.mjs';

const origin='https://blog.a-moment.top';
function save(pub,url,content){
 const file=path.join(pub,url);
 fs.mkdirSync(path.dirname(file),{recursive:true});
 fs.writeFileSync(file,content);
}
function feeds(pub,lang,posts){
 const base='/'+lang+'/',en=lang==='en',url=base+'feed.xml';
 const link=origin+(en?base:'/'),feed=origin+url;
 const description=en?'New writing on mechanics, mathematics, programming and life.':'关于力学、数学、编程与生活的新文章。';
 const channel=(self,summary,items)=>[
  '<?xml version="1.0" encoding="utf-8"?>',
  '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>',
  '<title>A Moment’s Rest · '+(en?'English':'中文')+'</title>',
  '<link>'+link+'</link><language>'+(en?'en':'zh-CN')+'</language>',
  '<atom:link href="'+escape(self)+'" rel="self" type="application/rss+xml"/>',
  '<description>'+escape(summary)+'</description>',...items,'</channel></rss>'
 ].join('\n');
 const items=posts.filter(p=>!p.draft).slice(0,20).map(p=>{
  const href=escape(origin+encodeURI(p.url));
  const summary=p.description?.trim()||p.plain.replace(/\s+/g,' ').slice(0,180);
  return [
   '<item><title>'+escape(p.title)+'</title>',
   '<link>'+href+'</link><guid isPermaLink="true">'+href+'</guid>',
   '<pubDate>'+new Date(p.date).toUTCString()+'</pubDate>',
   '<description>'+escape(summary)+'</description>',
   ...[...new Set(p.terms.map(t=>t.title))].map(name=>'<category>'+escape(name)+'</category>'),
   '</item>'
  ].join('\n');
 });
 save(pub,url,channel(feed,description,items));
 // Never redirect existing subscribers into a backlog of newly rendered posts.
 const retired=(en?'This feed is retired. Subscribe at ':'旧订阅源已停更，请改订 ')+feed;
 const paths=new Set([base,base+'posts/',base+'page/',base+'page/air_conditioner/',base+'tags/',base+'categories/']);
 if(!en){paths.add('/');paths.add(base+'categories/tests/')}
 for(const post of posts)for(const term of post.terms)paths.add(term.path);
 for(const dir of paths)save(pub,dir+'index.xml',channel(origin+encodeURI(dir)+'index.xml',retired,[]));
}
export function publish(entries,pub){
 for(const lang of ['zh','en']){
  const base='/'+lang+'/',all=entries.filter(p=>p.url.startsWith(base));
  const posts=all.filter(p=>p.url.startsWith(base+'posts/')).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
  for(const p of all){
   const terms=new Set(p.terms.map(t=>t.path));
   p.related=posts.filter(q=>q!==p).map(q=>({url:q.url,score:q.terms.reduce((n,t)=>n+(terms.has(t.path)?(t.path.includes('/categories/')?2:1):0),0)}))
    .filter(q=>q.score).sort((a,b)=>b.score-a.score).slice(0,5).map(q=>q.url);
  }
  save(pub,base+'page/search/index.json',JSON.stringify(posts.map(p=>({title:p.title,date:p.date,content:p.plain,image:p.image,permalink:p.url}))));
  feeds(pub,lang,posts);
 }
}
