import fs from 'node:fs';
import path from 'node:path';
import aliases from '../legacy-case.json' with {type:'json'};

// Older links used mixed-case section names even though post routes are lowercase.
export function copyLegacyAssets(pub){
 function copy(source,target){
  const dest=path.join(pub,target);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.copyFileSync(source,dest);
 }
 copy('../static/avatar.jpg','img/avatar.jpg');
 copy('../static/back_top.svg','back_top.svg');
 fs.cpSync('../static/icons/math-env',pub+'/icons/math-env',{recursive:true});
 const paper='Wang-Jin-Khachaturyan2002.pdf';
 copy('../static/attachments/PF_Papers/'+paper,'attachments/PF_Paper/'+paper);
 for(const [category,file] of [
  ['mathematics','E8Petrie.svg'],['phase field','41524_2020_445_Fig3_HTML.webp'],['programming','msg-intellisense.png']
 ]){
  const dir='zh/categories/'+category.replace(' ','-')+'/';
  copy('../content/zh/categories/'+category+'/'+file,dir+file);
  for(const name of fs.readdirSync('legacy-category-images')){
   if(name.startsWith(path.parse(file).name+'_hu_'))copy('legacy-category-images/'+name,dir+name);
  }
 }
 for(const [legacy,canonical] of Object.entries(aliases)){
  const source=path.join(pub,canonical);
  if(!fs.existsSync(source))copy('../content/'+legacy,canonical);
  // On Windows both names resolve to one file. export.ps1 adds the second ZIP entry.
  if(!fs.existsSync(path.join(pub,legacy)))copy(source,legacy);
  if(legacy.startsWith('zh/posts/PF_Tutorial/'))copy(source,legacy.slice(3));
 }
}
