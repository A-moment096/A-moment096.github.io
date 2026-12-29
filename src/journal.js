import {initArchive} from './archive';
import {imageZoom} from './zoom';
const $=s=>document.querySelector(s);
const indexes=new Map();
function searchIndex(lang){
 if(!indexes.has(lang))indexes.set(lang,fetch('/'+lang+'/page/search/index.json')
  .then(r=>{if(!r.ok)throw Error('Search index unavailable');return r.json()})
  .catch(e=>{indexes.delete(lang);throw e}));
 return indexes.get(lang);
}
function search(en){
 const lang=en?'en':'zh';
 const box=$('#keyword'),full=$('#fullquery'),url=new URL(location.href);
 const rows=[...document.querySelectorAll('#search [data-text]')];
 const metadata=new Map(rows.map(a=>[a.pathname,a.dataset.text]));
 const clean=s=>s.toLowerCase().trim();
 const details=$('.search-full');
 box.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){
   e.preventDefault();
   details.click();
  }
 };
 function excerpt(post,q){
  const at=post.content.toLowerCase().indexOf(q);
  const start=Math.max(0,at-38);
  const snippet=document.createElement('span');
  snippet.className='excerpt';
  if(q&&at>=0){
   const mark=document.createElement('mark');
   mark.textContent=post.content.slice(at,at+q.length);
   const end=at+q.length+72;
   snippet.append((start?'…':'')+post.content.slice(start,at),mark,post.content.slice(at+q.length,end)+(end<post.content.length?'…':''));
  }else snippet.textContent=post.content.slice(0,120)+(post.content.length>120?'…':'');
  return snippet;
 }
 box.oninput=async()=>{
  const q=clean(box.value);
  details.href='/'+lang+'/page/search/?keyword='+encodeURIComponent(box.value);
  const data=q?await searchIndex(lang).catch(()=>null):[];
  if(!box.isConnected||q!==clean(box.value))return;
  const hits=new Map((data||[]).filter(x=>clean(x.content).includes(q)).map(x=>[x.permalink,x]));
  for(const a of rows){
   a.querySelector('.excerpt')?.remove();
   const hit=hits.get(a.pathname);
   a.hidden=!a.dataset.text.includes(q)&&!hit;
   if(hit)a.querySelector('span').append(excerpt(hit,q));
  }
  $('#search section').scrollTop=0;
  $('#empty').textContent=data?(en?'No matching posts':'没有匹配的文章'):(en?'Full text unavailable. Showing title and tag matches.':'正文索引暂不可用，仅显示标题和标签匹配。');
  $('#empty').hidden=!!data&&rows.some(a=>!a.hidden);
 };
 if(!full)return;
 full.value=url.searchParams.get('keyword')||url.searchParams.get('q')||'';
 const status=$('.find p'),out=$('#results');
 full.oninput=async()=>{
  const q=clean(full.value);
  if(q)url.searchParams.set('keyword',full.value);else url.searchParams.delete('keyword');
  url.searchParams.delete('q');history.replaceState(history.state,'',url);
  const data=await searchIndex(lang).catch(()=>null);
  if(!full.isConnected||q!==clean(full.value))return;
  if(!data){status.textContent=en?'Could not load index':'索引加载失败';return}
  out.replaceChildren();
  for(const post of data){
   const at=post.content.toLowerCase().indexOf(q);
   if(at===-1&&!metadata.get(post.permalink)?.includes(q))continue;
   const a=document.createElement('a'),b=document.createElement('b'),snippet=document.createElement('p');
   a.href=post.permalink;b.textContent=post.title;
   snippet.append(excerpt(post,q));
   a.append(b,snippet);out.append(a);
  }
  status.textContent=out.childElementCount+(en?' posts':' 篇文章');
 };
 full.oninput();
}
function gallery(){
 const dialog=$('#lightbox');if(!dialog)return;
 const all=[...document.querySelectorAll('.gallery-grid figure,.page-cover,.body .illustration')];
 if(!all.length)return;
 let visible=all,current=0,pending;
 const en=document.documentElement.lang==='en';
 const viewer=dialog.querySelector('.viewer');
 const zoom=imageZoom(viewer,delta=>show(current+delta));
 const status=viewer.querySelector('.image-status');
 const message=status.querySelector('[role=status]');
 const retry=status.querySelector('[data-retry-image]');
 function cancel(){
  const old=pending;
  pending=null;
  old?.removeAttribute('src');
  status.hidden=true;
  message.textContent='';
 }
 function loadImage(pic){
  cancel();
  const preview=new Image();
  const thumb=pic.querySelector('img');
  preview.alt=pic.getAttribute('aria-label')||'';
  preview.onload=zoom.draw;
  preview.src=thumb.naturalWidth?thumb.currentSrc:thumb.src;
  viewer.querySelector('img').replaceWith(preview);
  zoom.fit();
  const large=new Image();
  pending=large;
  large.alt=preview.alt;
  if(document.activeElement===retry)dialog.querySelector('[data-close]').focus({preventScroll:true});
  retry.hidden=true;
  status.hidden=false;
  status.classList.add('loading');
  message.textContent=en?'Loading high-resolution image…':'正在加载高清图…';
  large.src=pic.dataset.large||pic.dataset.full;
  large.decode().then(()=>{
   if(pending!==large)return;
   pending=null;
   preview.replaceWith(large);
   zoom.draw();
   status.hidden=true;
   message.textContent='';
  }).catch(()=>{
   if(pending!==large)return;
   pending=null;
   status.classList.remove('loading');
   message.textContent=en?'Image failed to load':'高清图加载失败';
   retry.hidden=false;
  });
  retry.onclick=()=>loadImage(pic);
 }
 dialog.onclose=()=>{if(!dialog.open)cancel()};
 document.addEventListener('astro:before-swap',cancel,{once:true});
 function show(n){
  current=(n+visible.length)%visible.length;
  const item=visible[current],pic=item.matches('button')?item:item.querySelector('.picture');
  loadImage(pic);
  $('#left').hidden=$('#right').hidden=visible.length<2;
  dialog.querySelector('.captions span').textContent=(current+1)+' / '+visible.length;
  dialog.querySelector('.captions div').replaceChildren(item.querySelector('template')?.content.cloneNode(true)??pic.getAttribute('aria-label'));
  const original=document.createElement('a');
  original.href=pic.dataset.full;original.target='_blank';original.rel='noopener';
  original.textContent=document.documentElement.lang==='en'?'Original image ↗':'查看原图 ↗';
  dialog.querySelector('.captions div').append(original);
  if(!dialog.open)dialog.showModal();
 }
 all.forEach(card=>(card.querySelector('.picture')||card).onclick=()=>show(visible.indexOf(card)));
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('[data-filter]').forEach(el=>{el.classList.toggle('on',el===b);el.setAttribute('aria-pressed',String(el===b))});
  const value=b.dataset.filter;
  visible=all.filter(card=>!(card.hidden=!!value&&!JSON.parse(card.dataset.genres).includes(value)));
  $('#total').textContent=visible.length;
 });

 $('#left').onclick=()=>show(current-1);$('#right').onclick=()=>show(current+1);
 dialog.onkeydown=e=>{
  if(e.key==='ArrowLeft')show(current-1);
  if(e.key==='ArrowRight')show(current+1);
 };

}
function topButton(){const b=$('#backtop');if(b)b.hidden=scrollY<520}
window.addEventListener('scroll',topButton,{passive:true});
document.addEventListener('click',e=>{
 if(!e.target.closest('#links,#menu')&&$('#links')?.classList.contains('open')){
  $('#links').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  $('#links').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');
 }
});
document.addEventListener('astro:page-load',()=>{
 const en=document.documentElement.lang==='en';
 initArchive(en);search(en);gallery();topButton();
 $('#backtop').onclick=()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 document.querySelectorAll('.friends img').forEach(img=>{
  img.onerror=()=>img.hidden=true;
  if(img.complete&&!img.naturalWidth)img.hidden=true;
 });
 const dark=()=>document.documentElement.dataset.scheme==='dark'?'dark_dimmed':'light_protanopia';
 $('#theme').addEventListener('click',()=>requestAnimationFrame(()=>{
  $('.giscus iframe')?.contentWindow?.postMessage({giscus:{setConfig:{theme:dark()}}},'https://giscus.app');
 }));
 const section=$('.discussion');
 if(!section)return;
 const host=section.querySelector('.giscus');
 const retry=section.querySelector('[data-retry-comments]');
 const status=section.querySelector('[role=status]');
 function mount(){
  if(!section.isConnected||host.childElementCount)return;
  retry.hidden=true;
  status.textContent=en?'Loading comments…':'正在加载评论…';
  const script=document.createElement('script');
  script.src='https://giscus.app/client.js';script.async=true;script.crossOrigin='anonymous';
  for(const [key,value] of Object.entries(JSON.parse(section.dataset.config)))script.setAttribute(key,value);
  script.dataset.theme=dark();script.dataset.loading='eager';
  script.onload=()=>{status.textContent=''};
  script.onerror=()=>{
   status.textContent=en?'Comments unavailable.':'评论加载失败。';
   script.remove();retry.hidden=false;
  };
  host.append(script);
 }
 retry.onclick=mount;
 if(!('IntersectionObserver' in window)){mount();return}
 const dock=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--height'))+($('#outline-toggle')?.offsetHeight||0);
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){
   observer.disconnect();mount();
  }
 },{rootMargin:'0px 0px -'+dock+'px 0px'});
 observer.observe(section);
 document.addEventListener('astro:before-swap',()=>observer.disconnect(),{once:true});
});
