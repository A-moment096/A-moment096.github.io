import express from 'express';
import {readFileSync, readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const library=resolve(process.env.AUDIO_DIR||fileURLToPath(new URL('../library/',import.meta.url)));
const allowed=new Set(JSON.parse(readFileSync(resolve(root,'catalog.json'),'utf8')).map(t=>t.key));
function files(){
 const result=new Map();
 let entries;
 try{entries=readdirSync(library,{withFileTypes:true})}
 catch(e){if(e.code==='ENOENT')return result;throw e}
 for(const f of entries.sort((a,b)=>a.name.localeCompare(b.name))){
  const key=/^([a-zA-Z0-9_-]+)\.(mp3|m4a|opus|wav|ogg|flac)$/i.exec(f.name)?.[1];
  if(f.isFile()&&allowed.has(key)&&!result.has(key))result.set(key,f.name);
 }
 return result;
}
const app=express();
app.disable('x-powered-by');
app.get('/api/library.json',(_req,res)=>{
 res.set('Cache-Control','no-store').json([...files().keys()]);
});
app.get('/audio/:key',(req,res)=>{
 const file=files().get(req.params.key);
 if(!file)return res.sendStatus(404);
 res.sendFile(file,{root:library,dotfiles:'deny',acceptRanges:true});
});
app.use(express.static(root,{dotfiles:'deny'}));
app.use((err,req,res,next)=>{
 if(res.headersSent)return next(err);
 res.sendStatus(err.status||500);
});
const server=app.listen(Number(process.env.PORT||4390),'127.0.0.1',()=>{
 console.log('Blog http://127.0.0.1:'+server.address().port);
});
