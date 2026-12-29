import fs from 'node:fs';
import {parse} from 'yaml';

function timestamp(value){
 const s=String(value);
 const time=Date.parse(/^\d{4}-\d\d-\d\d$/.test(s)?s+'T00:00:00+08:00':s);
 if(!Number.isFinite(time))throw Error('Invalid publication date '+s);
 return time;
}
export function* bundles(includePages=false,preview=false){
 const now=Date.now();
 const pattern=includePages?'{zh,en}/{posts/**,page/{about,links,attachments,friends}}/index.md':'{zh,en}/posts/**/index.md';
 const seen=new Set();
 for(const filename of fs.globSync(pattern,{cwd:'../content'})){
  const file='../content/'+filename.replaceAll('\\','/');
  const id=file.slice('../content/'.length,-'/index.md'.length).toLowerCase();
  const match=/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'));
  if(!match||seen.has(id))throw Error('Invalid or duplicate article '+file);
  seen.add(id);
  const data=parse(match[1]);
  if((data.draft&&!preview)||(!data.draft&&timestamp(data.publishDate??data.date??0)>now)||
     (data.expiryDate&&timestamp(data.expiryDate)<=now))continue;
  if(preview&&data.draft){
   data.title ||= id.split('/').pop();
   data.description ??= '';
   if(data.image==null)delete data.image;
  }
  yield {file,id,data,body:match[2]};
 }
}
