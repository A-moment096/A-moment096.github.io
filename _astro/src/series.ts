import {getCollection} from 'astro:content';
import names from '../tracks.json';
import {parse} from 'yaml';
import {readFileSync} from 'node:fs';
export const renderedDir=import.meta.env.DEV?'.preview':'.generated';
function readArticles(){return JSON.parse(readFileSync(renderedDir+'/articles.json','utf8'))}
const built=import.meta.env.DEV?null:readArticles();
export function articles(){return built??readArticles()}

const pages=import.meta.glob('../../content/{zh,en}/page/{friends,links}/index.md',{query:'?raw',import:'default',eager:true});
export const specialSongs=Object.entries(pages).flatMap(([file,raw])=>{
 const path=file.split('/content/')[1].replace('index.md','');
 const [_,yaml,body]=String(raw).replaceAll('\r','').split(/^---$/m);
 const {title,image}=parse(yaml);
 const songs=parseSongs(body,title);
 return songs.length?[{path:'/'+path,title,image,songs,thumbPosition:'center',date:'',art:'/art/'+image.slice(8)+'.webp'}]:[];
});

export const categories:Record<string,string>={'Phase Field':'相场','Programming':'编程','Mathematics':'数学','Others':'随笔'};
const legacyGroups=[
 ['pf_note/impl_spinodal/','相场模拟，但是用很多语言','Phase Field Simulation'],
 ['pf_tutorial/','相场模拟学习笔记','Phase Field Tutorial'],
 ['math_note/linear_algebra/','线性代数笔记','Linear Algebra'],
 ['math_note/tensor_algebra_calculus/','张量代数与微积分','Tensor Algebra'],
 ['shell_note/git_how/','一个 Git 教程','Git Tutorial'],
];
export function dateOf(d:Date){return new Date(+d+28800000).toISOString().slice(0,10)}
function parseSongs(body:string,heading:string){
  const songs=Array.from((body||'').replace(/<!--[\s\S]*?-->/g,'').matchAll(/\{\{<\s*music\s+[^>]*?auto\s*=\s*["'](https:\/\/(?:music\.163\.com|y\.qq\.com)\/[^"']+)["'][^>]*>\}\}/g),m=>{
   const url=m[1], key=url.match(/(?:id=|song\/)([\w-]+)/)?.[1];
   if(!key)throw Error('Missing track ID: '+url);
   const [label,by]=names[key]||[heading,''];
   const title=m[0].match(/\btitle\s*=\s*"([^"]+)"/)?.[1]||label;
   const artist=m[0].match(/\bartist\s*=\s*"([^"]+)"/)?.[1]||by;
   return {key,title,artist,url,src:''};
  });
 return songs;
}
// Default focus for shared artwork. A post can override any crop separately.
const focus:Record<string,string>={
 'Tatara-Kogasa.jpg':'24% 22%', 'Skadi.png':'54% 26%', 'Science.png':'65% 35%',
 '安洁莉娜.jpg':'58% 15%', 'BagPipe.jpg':'22% 40%', 'Bamboo_Reimu.jpg':'57% 26%',
 'Reimu.png':'50% 26%', 'Reimu_Water.jpg':'55% 32%', 'Postscript.png':'52% 35%',
 'Alice-2.png':'76% 20%', 'Eyjafjalla.jpg':'75% 22%', '縁.jpg':'86% 26%',
 '妹红.jpeg':'50% 35%', '贝加尔湖畔.jpg':'50% 63%', 'ShoujouRei_MikitoP.png':'50% 69%',
 '清水吟.jpg':'36% 38%', '猛独が襲う.png':'45% 25%', '迷迭香.png':'65% 25%',
 'アリス？.png':'40% 18%', '晨光.png':'40% 20%'
};
export async function posts(){
 const bodies=articles();
 return (await getCollection('posts')).map(({id,data,body})=>{
  const path='/'+id+'/';
  const article=bodies[path];
  if(!article) throw Error('Missing rendered article '+path);
  const songs=parseSongs(body||'',data.title);
  const position=data.imageObjectPosition||focus[data.image?.slice(8)??'']||'center';
  const height=data.imageHeight;
  return {...data,position,heroPosition:data.imageHeroPosition||position,thumbPosition:data.imageThumbPosition||position,
    coverHeight:height==null?'auto':Number.isFinite(Number(height))?height+'px':height,
    path,id,lang:id.slice(0,2),date:dateOf(data.date),time:+data.date,
    categories:data.categories||[],tags:data.tags||[],songs,article,
    art:data.image?.startsWith('/images/')?'/art/'+data.image.slice(8)+'.webp':'/avatar.jpg'};
 }).sort((a,b)=>b.time-a.time||b.lang.localeCompare(a.lang)||a.id.localeCompare(b.id));
}
export type Post=Awaited<ReturnType<typeof posts>>[number];
// posts() is newest first, so each group's first post is its primary link.
export function coversFor(list:Post[]){
 const groups=new Map<string,Post[]>();
 for(const post of list){
  if(!post.image)continue;
  if(!groups.has(post.image))groups.set(post.image,[]);
  groups.get(post.image)!.push(post);
 }
 return [...groups.values()];
}
export function coverSource(post:Post){
 return post.image?.startsWith('/images/')?post.art.replace('/art/','/art/large/'):post.image;
}
export function playlist(all:Post[]){
 const tracks=new Map();
 for(const p of [...all,...specialSongs])for(const s of p.songs){
   if(!tracks.has(s.key))tracks.set(s.key,{...s,art:p.art,position:p.thumbPosition,date:p.date,refs:[]});
   tracks.get(s.key).refs.push({title:p.title,path:p.path});
 }
 return [...tracks.values()];
}
export function terms(list:Post[]){
 const map=new Map<string,{title:string,path:string,entries:Post[]}>();
 for(const post of list)for(const term of post.article.terms){
  if(!map.has(term.path))map.set(term.path,{...term,entries:[]});
  map.get(term.path)!.entries.push(post);
 }
 return [...map.values()].sort((a,b)=>b.entries.length-a.entries.length||a.title.localeCompare(b.title));
}
// Explicit membership overrides folders. Empty series opts out of a legacy group.
export function seriesFor(list:Post[],en:boolean){
 const groups=new Map<string,Post[]>();
 for(const group of legacyGroups)groups.set(group[en?2:1],[]);
 for(const post of list){
  const fallback=legacyGroups.find(g=>post.path.startsWith('/'+post.lang+'/posts/'+g[0]));
  const names=post.series==null?[fallback?.[en?2:1]]:[post.series].flat();
  for(const name of new Set(names)){
   if(!name)continue;
   if(!groups.has(name))groups.set(name,[]);
   groups.get(name)!.push(post);
  }
 }
 const order=(a:Post,b:Post)=>{
  const left=a.weight??Infinity,right=b.weight??Infinity;
  if(left!==right)return left-right;
  return a.id.localeCompare(b.id,'en',{numeric:true})||a.id.localeCompare(b.id);
 };
 return [...groups].filter(([,items])=>items.length).map(([title,items])=>({title,items:items.sort(order)}));
}
