import {playerText} from './player-text';
import {lyricDisplay} from './lyrics';
import {mountMusic} from './meting';
const root=document.querySelector('#player');
const $=selector=>root.querySelector(selector);
const local=$('audio'),panel=$('#queue');
const lyrics=lyricDisplay($('#lyric-line'),progress);
let t;
function label(selector,name){
 const el=$(selector);
 el.title=name;
 el.setAttribute('aria-label',name);
}
function localize(){
 t=playerText(document.documentElement.lang);
 for(const id of ['fold','prev','next','seek','volume'])label('#'+id,t[id]);
 $('#lyric-line').setAttribute('aria-label',t.lyrics);
 label('.end [data-queue]',t.queue);
 label('#queue [data-close]',t.close);
 $('.now').title=t.queue;
 $('#queue strong').textContent=t.queue;
 $('#external span').textContent=t.external;
 $('#mini').setAttribute('aria-label',t.expand);
}
localize();
const desktop=matchMedia('(min-width:951px)');
function expand(open){
 root.classList.toggle('expanded',open);
 $('#mini').setAttribute('aria-expanded',String(open));
}
$('#mini').onclick=()=>{expand(true);$('#toggle').focus({preventScroll:true})};
$('#fold').onclick=()=>{expand(false);$('#mini').focus({preventScroll:true})};
desktop.addEventListener('change',()=>expand(false));
document.addEventListener('pointerdown',event=>{
 if(!root.contains(event.target))expand(false);
});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&root.classList.contains('expanded')&&!document.querySelector('dialog[open]'))$('#fold').click();
});
const tracks=JSON.parse(root.dataset.list);
let audio=local, player=null, release=null, request=0, loading=false, message='';
let index=Math.max(0,tracks.findIndex(t=>t.key===localStorage.trackKey)),mode=0;
let volume=Number(localStorage.volume||.7),muted=false;
$('#volume').value=volume*100;
function clock(t){return Number.isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'–:––'}
function progress(){
 const part=player?.list.audios[player.list.index];
 lyrics(part||(local.getAttribute('src')&&tracks[index]),part,audio.currentTime,t);
 root.style.setProperty('--played',audio.duration?audio.currentTime/audio.duration*100+'%':'0%');
 $('#at').textContent=clock(audio.currentTime);$('#duration').textContent=clock(audio.duration);
 $('#seek').value=audio.duration?1000*audio.currentTime/audio.duration:0;
 for(const input of [$('#seek'),$('#volume')])input.style.setProperty('--pct',input.value/input.max*100+'%');
}
function source(s){
 if(s.src)return t.library;
 return s.url.includes('y.qq.com')?t.qq:t.netease;
}
function showSleeve(song,part){
 const img=document.querySelector('.record img');
 if(!img)return;
 const artwork=part?.cover||part?.pic||song.art;
 img.closest('a').title=part?.name||song.title;
 if(img.dataset.art===artwork&&img.dataset.trackKey===song.key)return;
 img.dataset.art=artwork;
 img.dataset.trackKey=song.key;
 img.onerror=()=>{
  img.onerror=null;
  img.style.objectPosition=song.position||'center';
  img.src=song.art;
 };
 img.style.objectPosition=artwork===song.art?song.position||'center':'center';
 img.src=artwork;
}
function syncRail(song,part){
 const list=document.querySelector('.track-scroll');
 if(!list)return;
 showSleeve(song,part);
 if(list.dataset.selected===song.key)return;
 list.dataset.selected=song.key;
 const row=list.querySelector('.current');
 if(!row)return;
 if(row.offsetTop<list.scrollTop||row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight){
  list.scrollTop=row.offsetTop-(list.clientHeight-row.offsetHeight)/2;
 }
}
let previewTimer;
function previewSleeves(){
 clearInterval(previewTimer);
 const box=document.querySelector('.musicbox');
 if(!box||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let cursor=index;
 previewTimer=setInterval(()=>{
  if(!box.isConnected||player||loading||local.getAttribute('src')){clearInterval(previewTimer);return}
  if(document.hidden||box.matches(':hover,:focus-within'))return;
  cursor=(cursor+1)%tracks.length;
  showSleeve(tracks[cursor]);
 },6500);
}
function update(){
 const song=tracks[index], part=player?.list.audios[player.list.index];
 $('.now img').src=$('#mini img').src=song.art;
 $('#mini').title=t.expand+' · '+(part?.name||song.title);
 const ref=song.refs.find(r=>r.path.startsWith('/'+document.documentElement.lang+'/'))||song.refs[0];
 $('#origin').hidden=!ref;
 if(ref){
  $('#origin').href=ref.path;
  $('#origin').textContent=t.origin+(document.documentElement.lang==='en'?ref.title:'《'+ref.title+'》');
 }
 $('#track').textContent=part?.name||song.title;
 $('#artist').textContent=loading?t.connecting+source(song)+'…':part?.artist||song.artist||ref?.title||source(song);
 $('#external').hidden=!song.url;
 $('#external').href=song.url||'';
 $('#notice').textContent=t[message]||'';
 $('#count').textContent=tracks.length;
 document.querySelectorAll('[data-track]').forEach(el=>el.classList.toggle('current',el.dataset.track===song.key));
 syncRail(song,part);
 $('#items').querySelectorAll('button').forEach((el,i)=>el.classList.toggle('current',i===index));
 root.classList.toggle('playing',loading||!audio.paused);
 label('#toggle',loading?t.cancel:audio.paused?t.play:t.pause);
 label('#mode',t.mode+' · '+[t.loop,t.shuffle,t.one][mode]);
 label('#mute',muted?t.unmute:t.mute);
 progress();
}
$('#origin').onclick=()=>panel.close();
function queue(){
 if(desktop.matches)expand(true);
 const items=$('#items');
 items.replaceChildren();
 tracks.forEach((s,i)=>{
  const b=document.createElement('button');
  const pic=new Image();pic.src=s.art;pic.alt='';
  const label=document.createElement('span');label.textContent=s.title;
  const tag=document.createElement('small');tag.textContent=source(s);
  b.append(pic,label,tag);b.onclick=()=>select(i,true);items.append(b);
 });
 update();if(!panel.open)panel.showModal();
 items.children[index]?.scrollIntoView({block:'nearest'});
}
function stop(){
 request++;
 audio.onpause=audio.onplay=audio.onended=audio.onerror=audio.ontimeupdate=audio.ondurationchange=null;
 audio.pause();
 release?.();release=null;player=null;loading=false;
 audio=local;local.removeAttribute('src');local.load();
}
function fail(){
 stop();
 message='failed';
 queue();
}
function attach(el){
 audio=el;audio.volume=volume;audio.muted=muted;
 audio.onpause=audio.onplay=update;
 audio.ontimeupdate=audio.ondurationchange=progress;
 if(player){
   // APlayer schedules a delayed album skip on error, even after destroy()
   // clears the source. Only the active global selection may handle errors.
   audio.addEventListener('error',event=>{
    event.stopImmediatePropagation();
    if(el===audio&&player)fail();
   },true);
   // APlayer handles intermediate album tracks. At the boundary the
   // global queue takes over before APlayer resets its internal list.
   audio.addEventListener('ended',e=>{
     if(el!==audio||!player)return;
     if(mode!==2&&player.list.index<player.list.audios.length-1)return;
     e.stopImmediatePropagation();step(1,true);
   },true);
   player.on('listswitch',()=>queueMicrotask(update));
 }else{audio.onerror=fail;audio.onended=()=>step(1,true)}
}
function start(){
 const current=request;
 audio.play().then(()=>{if(current===request)panel.close()}).catch(error=>{
  if(current!==request||error.name==='AbortError')return;
  if(error.name==='NotAllowedError'){
   message='blocked';queue();
  }else fail();
 });
}
function select(i,play=false){
 const s=tracks[i];if(!s)return;
 const same=i===index&&(player&&!s.src||s.src&&s.src===local.getAttribute('src'));
 if(play)clearInterval(previewTimer);
 index=i;localStorage.trackKey=s.key;message='';
 if(!same)stop();
 if(!play){update();return}
 panel.close();
 if(same){start();return}
 if(s.src){
  attach(local);local.src=s.src;update();start();return;
 }
 loading=true;update();
 const current=request;
 release=mountMusic($('#online'),s.url,ap=>{
  if(current!==request)return;
  loading=false;player=ap;attach(ap.audio);update();start();
 },()=>{if(current===request)fail()});
}
function step(direction,auto=false){
 if(mode===2&&auto){audio.currentTime=0;start();return;}
 if(player&&!auto){
  const target=player.list.index+direction;
  if(target>=0&&target<player.list.audios.length){
   player.list.switch(target);start();return;
  }
 }
 let i=(index+direction+tracks.length)%tracks.length;
 if(mode===1&&tracks.length>1)i=(index+1+Math.floor(Math.random()*(tracks.length-1)))%tracks.length;
 select(i,true);
}
$('#toggle').onclick=()=>{
 if(loading){stop();update();return}
 if(audio.paused)select(index,true);else audio.pause();
};
$('#next').onclick=()=>step(1);$('#prev').onclick=()=>step(-1);
$('#seek').oninput=e=>{if(audio.duration)audio.currentTime=audio.duration*e.target.value/1000};
$('#volume').oninput=e=>{
 volume=e.target.value/100;audio.volume=volume;audio.muted=muted=false;localStorage.volume=volume;
 root.classList.toggle('muted',!volume);label('#mute',t.mute);progress();
};
$('#mute').onclick=()=>{audio.muted=muted=!muted;root.classList.toggle('muted',muted||!volume);label('#mute',muted?t.unmute:t.mute)};
$('#mode').onclick=e=>{
 mode=(mode+1)%3;root.dataset.mode=mode;label('#mode',t.mode+' · '+[t.loop,t.shuffle,t.one][mode]);
};
document.addEventListener('click',e=>{
 if(e.target.closest('[data-queue]'))queue();
 const button=e.target.closest('[data-track]');
 if(button)select(tracks.findIndex(t=>t.key===button.dataset.track),true);
});
document.addEventListener('astro:page-load',()=>{localize();previewSleeves();if(panel.open)queue();else update()});
select(index);
// Static preview serves [], the optional server lists the available IDs.
fetch('/api/library.json',{cache:'no-store'}).then(r=>r.json()).then(keys=>{
 for(const track of tracks){
  if(keys.includes(track.key)&&!track.src)track.src='/audio/'+track.key;
 }
 if(panel.open)queue();else update();
}).catch(()=>{ /* Use online playback if the catalog is unavailable. */ });

