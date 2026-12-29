import {parseArgs} from 'node:util';
import {fileURLToPath} from 'node:url';
import {lstatSync,mkdirSync,readdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {stringify} from 'yaml';

function create(){
 const {positionals,values}=parseArgs({allowPositionals:true,options:{
  lang:{type:'string',default:'zh'},title:{type:'string'},series:{type:'string'},
  weight:{type:'string'},help:{type:'boolean',short:'h'}
 }});
 if(values.help||!positionals.length){
  console.log('pnpm new <目录/文章名> [--lang zh|en] [--title "标题"] [--series "系列名"] [--weight 10]');
  return;
 }
 const parts=positionals[0].split(/[/\\]/);
 if(positionals.length!==1||!['zh','en'].includes(values.lang)||
    parts.some(s=>!/^[-_\p{L}\p{N}]+$/u.test(s)||/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(s)))
  throw Error('请使用 posts 下的相对路径，每段只使用字母、汉字、数字、下划线或短横线。');
 const series=values.series?.trim(),weight=values.weight===undefined?undefined:Number(values.weight);
 if(values.series!==undefined&&!series)throw Error('系列名不能为空。');
 if(weight!==undefined&&(!values.weight.trim()||!Number.isFinite(weight)))throw Error('weight 需要填写数字。');
 let folder=fileURLToPath(new URL('../content/',import.meta.url));
 const path=[values.lang,'posts',...parts];
 for(const [i,part] of path.entries()){
  const match=readdirSync(folder).find(name=>name.toLowerCase()===part.toLowerCase());
  folder=join(folder,match??part);
  if(match){
   const info=lstatSync(folder);
   if(!info.isDirectory()||info.isSymbolicLink())throw Error('路径不可用 '+folder);
   if(i===path.length-1)throw Error('目录已存在，未覆盖 '+folder);
  }else mkdirSync(folder);
 }
 const title=values.title?.trim()||parts.at(-1).replace(/[-_]+/g,' ');
 const date=new Date(Date.now()+8*3600000).toISOString().slice(0,19)+'+08:00';
 const yaml=stringify({title,description:'',date,draft:true,series,weight,categories:[],tags:[],comments:true});
 const file=join(folder,'index.md');
 mkdirSync(join(folder,'img'));
 writeFileSync(file,'---\n'+yaml+'---\n\n## '+(values.lang==='zh'?'引言':'Introduction')+'\n\n',{flag:'wx'});
 console.log('已创建草稿 '+file+'\n预览路径 /'+path.join('/').toLowerCase()+'/');
}
try{create()}catch(error){console.error(error.message);process.exitCode=1}
