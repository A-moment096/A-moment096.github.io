import {execFileSync} from 'node:child_process';

function day(value){
 const text=String(value);
 if(/^\d{4}-\d\d-\d\d$/.test(text))return text;
 return new Date(Date.parse(text)+8*3600000).toISOString().slice(0,10);
}

// One history walk for all languages, including paths with Unicode and spaces.
export function revisions(cwd='..'){
 const dates=new Map();
 function git(args){
  return execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:64*1024*1024});
 }
 try{
  if(git(['rev-parse','--is-shallow-repository']).trim()==='true'){
   console.warn('Shallow Git history: use fetch-depth: 0 for article dates. Falling back to publication dates.');
   return dates;
  }
  const log=git(['log','--format=%ct','--name-only','--no-renames','-z',
   '--invert-grep','--grep=^Blog-Lastmod: skip$','--','content']);
  let date;
  for(const token of log.split('\0')){
   const path=token.replace(/^\n/,'');
   if(/^\d+$/.test(path))date=new Date(Number(path)*1000+8*3600000).toISOString().slice(0,10);
   else if(path.endsWith('/index.md')&&!dates.has(path))dates.set(path,date);
  }
 }catch{
  console.warn('Git history unavailable. Falling back to article publication dates.');
 }
 return dates;
}

export function updatedDay(file,data,history){
 if(data.lastmod)return day(data.lastmod);
 const published=data.date||data.publishDate?day(data.date??data.publishDate):undefined;
 const committed=history.get(file.replace(/^\.\.\//,''));
 return !published||committed>published?committed:published;
}
