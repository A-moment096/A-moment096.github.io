import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import path from 'node:path';

const run=promisify(execFile);

// Use Astro's watcher so listeners are released on content configuration reload.
export function watchWriting(watcher,prepare,logger){
 const roots=['../content','../static/images','../static/attachments'].map(dir=>path.resolve(dir));
 let timer,running=false,pending=false,assets=false;
 async function refresh(){
  if(running)return;
  running=true;
  try{
   while(pending){
    const full=assets;
    assets=pending=false;
    try{
     const commit=await prepare();
     await run(process.execPath,['extract.mjs','--preview',...(full?[]:['--update'])]);
     commit();
     logger.info('Writing preview updated');
     // Astro reloads after persisting the updated collection. Reloading here races that write.
    }catch(error){
     if(full)assets=true;
     logger.error(error.message);
     watcher.emit('writing:error',error.message);
    }
   }
  }finally{running=false}
 }
 watcher.on('all',(event,file)=>{
  if(!['add','change','unlink'].includes(event)||!roots.some(root=>path.resolve(file).startsWith(root+path.sep)))return;
  if(!/[/\\]index\.md$/i.test(file)){
   if(!/\.(png|jpe?g|gif|webp|svg|pdf|avif)$/i.test(file))return;
   assets=true;
  }
  pending=true;
  clearTimeout(timer);
  timer=setTimeout(refresh,180);
 });
 watcher.add(roots);
}
