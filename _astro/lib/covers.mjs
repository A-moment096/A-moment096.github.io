import fs from 'node:fs';
import sharp from 'sharp';

// Keep stable original URLs for old links and the gallery lightbox.
export async function renderCovers(pub,entries,incremental){
 const sizes=[['',600,400,83],['reading/',960,1280,86],['large/',2200,1600,90]];
 const art=pub+'/art/';
 for(const [folder] of sizes)fs.mkdirSync(art+folder,{recursive:true});
 const cache=pub+'/../covers.json';
 const covers=incremental&&fs.existsSync(cache)?JSON.parse(fs.readFileSync(cache,'utf8')):{};
 for(const name of fs.readdirSync('../static/images')){
  const source='/images/'+name;
  if(covers[source])continue;
  const img=sharp(pub+source);
  const variants=[];
  for(const [folder,w,h,quality] of sizes){
   const url='/art/'+folder+name+'.webp';
   const info=await img.clone().rotate().resize(w,h,{fit:'inside',withoutEnlargement:true})
    .webp({quality}).toFile(pub+url);
   variants.push({url:encodeURI(url),width:info.width,height:info.height,bytes:info.size});
  }
  const meta=await img.metadata();
  const original={url:encodeURI(source),width:meta.autoOrient.width,height:meta.autoOrient.height,bytes:fs.statSync(pub+source).size};
  // A small original can be lighter than its re-encoded variants.
  if(original.bytes<variants.at(-1).bytes)variants.splice(-1,1,original);
  const choices=[];
  for(const variant of variants){
   while(choices.length&&choices.at(-1).bytes>=variant.bytes)choices.pop();
   if(choices.at(-1)?.width!==variant.width)choices.push(variant);
  }
  const preferred=choices.find(x=>x.width>=900)||choices.at(-1);
  covers[source]={src:preferred.url,width:original.width,height:original.height,
   srcset:choices.map(v=>v.url+' '+v.width+'w').join(', ')};
 }
 if(!incremental||!fs.existsSync(cache))fs.writeFileSync(cache,JSON.stringify(covers));
 for(const entry of entries)entry.cover=covers[entry.image];
}
