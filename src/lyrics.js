// Standard LRC, including offset, repeated timestamps and bilingual lines.
export function parseLrc(text){
 const offset=Number(text.match(/\[offset:\s*([+-]?\d+)\]/i)?.[1]||0)/1000;
 const groups=new Map();
 for(const row of text.split(/\r?\n/)){
  const tags=[...row.matchAll(/\[(\d+):(\d{1,2})(?:[.:](\d+))?\]/g)];
  const line=row.replace(/\[[^\]]*\]|<\d+:\d+(?:\.\d+)?>/g,'').trim();
  for(const [,mins,secs,fraction] of tags){
   const at=Number(mins)*60+Number(secs)+Number('0.'+(fraction||0))-offset;
   if(!groups.has(at))groups.set(at,new Set());
   if(line)groups.get(at).add(line);
  }
 }
 return [...groups].sort(([a],[b])=>a-b).map(([at,lines])=>({at,text:[...lines].join(' · ')}));
}
async function readLyrics(value,signal){
 if(/\[\d+:\d+/.test(value))return value;
 const url=new URL(value,location.href);
 if(url.protocol!=='https:'&&url.origin!==location.origin)throw Error('Invalid lyrics URL');
 const response=await fetch(url,{signal,credentials:'omit'});
 if(!response.ok)throw Error('Lyrics unavailable');
 const raw=await response.text();
 if(!raw.trimStart().startsWith('{'))return raw;
 const data=JSON.parse(raw);
 return data.lrc?.lyric??data.lyric??data.lrc??'';
}
export function lyricDisplay(output,refresh){
 let key,controller,lines=[],state="idle",display;
 return function sync(current,part,time,labels){
  if(current!==key){
   controller?.abort();
   key=current;
   lines=[];
   const value=part?.lrc||part?.lyric;
   state=!current?'idle':value?'waiting':'missing';
   if(state==='waiting'){
    controller=new AbortController();
    const {signal}=controller;
    readLyrics(value,AbortSignal.any([signal,AbortSignal.timeout(10000)])).then(text=>{
     if(signal.aborted)return;
     lines=parseLrc(text);
     state=lines.some(line=>line.text)?'intro':'missing';
     refresh();
    }).catch(()=>{
     if(signal.aborted)return;
     state='unavailable';
     refresh();
    });
   }
  }
  const line=lines.findLast(line=>line.at<=time);
  const text=line&&state==='intro'?line.text||'♪':labels[state];
  if(text!==display){
   output.textContent=output.title=display=text;
  }
 };
}
