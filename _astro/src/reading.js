import {fixConsoleBlock,annotateConsoleBlock} from './codeBlockConsole';
import {getDisplayLang} from './codeBlockLang';

function element(tag,cls,text=''){
 const node=document.createElement(tag);
 node.className=cls;
 node.textContent=text;
 return node;
}
function codeBlock(pre,en){
 const code=pre.querySelector('code');
 if(!code)return;
 const lang=code.dataset.lang||'text';
 const wrap=pre.parentElement.matches('.highlight')?pre.parentElement:pre;
 if(lang==='console'){fixConsoleBlock(wrap);annotateConsoleBlock(wrap)}
 const lines=[...code.querySelectorAll('.line .cl')];
 const commands=lang==='console'?lines.filter(line=>line.querySelector('.gp')):[];
 const source=commands.length?commands.map(line=>line.textContent.slice(line.querySelector('.gp').textContent.length)).join(''):
  lines.length?lines.map(line=>line.textContent).join(''):code.textContent;
 const count=lines.length||source.trimEnd().split('\n').length;
 const panel=element('div','listing'),bar=element('div','code-block-header');
 wrap.before(panel);panel.append(bar,wrap);
 const copy=element('button','copy');
 const label=commands.length?(en?'Copy commands':'复制命令'):(en?'Copy':'复制');
 copy.textContent=label;
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(source);copy.textContent=en?'Copied':'已复制'}
  catch{copy.textContent=en?'Copy failed':'复制失败'}
  setTimeout(()=>copy.textContent=label,1600);
 };
 bar.append(element('b','',lang==='pwsh'?'PowerShell':getDisplayLang(lang)),
  element('span','',count+(en?(count===1?' line':' lines'):' 行')),copy);
 if(count>10){
  const toggle=element('button','code-block-toggle');
  panel.append(toggle);
  function expand(open){
   panel.classList.toggle('folded',!open);
   toggle.setAttribute('aria-expanded',String(open));
   toggle.textContent=open?(en?'Collapse  ↑':'收起代码  ↑'):(en?'Show all '+count+' lines  ↓':'展开全部 '+count+' 行  ↓');
   if(!open)pre.scrollTop=0;
  }
  toggle.onclick=()=>{
   const opening=panel.classList.contains('folded');
   expand(opening);
   if(!opening&&panel.getBoundingClientRect().top<0)panel.scrollIntoView();
  };
  expand(false);
 }
}
function illustrate(img,en){
 if(img.closest('a,button,.react-island'))return;
 const next=img.nextSibling;
 const match=next?.nodeType===3&&next.data.match(/^\s*\{width\s*=\s*["'“]?(\d+(?:\.\d+)?)(%|px|em|rem)?["'”]?\}/i);
 const button=element('button','illustration');
 if(match){
  button.style.width=match[1]+(match[2]||'px');
  next.deleteData(0,match[0].length);
 }
 button.dataset.full=img.dataset.original||img.src;
 button.setAttribute('aria-label',img.alt||(en?'View image':'查看图片'));
 img.before(button);button.append(img);
 if(img.dataset.reader)button.dataset.reader=img.dataset.reader;
 if(img.alt&&!img.closest('figure')?.querySelector('figcaption')&&!button.parentElement.textContent.trim()){
  button.after(element('span','figure-caption',img.alt));
 }
}
function progressivePictures(body,en){
 const pictures=body.querySelectorAll('.illustration[data-reader]');
 if(!pictures.length)return;
 function upgrade(button){
  const img=button.querySelector('img');
  const note=element('span','picture-progress',en?'Loading image…':'正在加载高清图…');
  note.setAttribute('role','status');
  button.append(note);
  const reader=new Image();
  reader.src=button.dataset.reader;
  reader.decode().then(()=>{
   if(!button.isConnected)return;
   img.src=reader.src;
   note.remove();
  }).catch(()=>{
   if(!button.isConnected)return;
   note.remove();
   const retry=element('button','picture-retry',en?'Image failed · Retry':'高清图加载失败 · 重试');
   button.after(retry);
   retry.onclick=()=>{retry.remove();upgrade(button)};
  });
 }
 if(!('IntersectionObserver' in window)){pictures.forEach(upgrade);return}
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   observer.unobserve(entry.target);
   upgrade(entry.target);
  }
 },{rootMargin:'180px 0px'});
 pictures.forEach(pic=>observer.observe(pic));
 document.addEventListener('astro:before-swap',()=>observer.disconnect(),{once:true});
}
export function prepareReading(body){
 const en=document.documentElement.lang==='en';
 body.querySelectorAll('pre').forEach(el=>codeBlock(el,en));
 if(body.closest('.page')?.querySelector('#lightbox')){
  body.querySelectorAll('img.gallery-image,img:not([class])').forEach(img=>illustrate(img,en));
  progressivePictures(body,en);
 }
}

export function followOutline(body){
 const aside=document.querySelector('#outline'),button=document.querySelector('#outline-toggle');
 if(!aside||!button)return;
 const byHash=hash=>{
  try{return document.getElementById(decodeURIComponent(hash.slice(1)))}
  catch{return null}
 };
 const controller=new AbortController(),{signal}=controller;
 document.addEventListener('astro:before-swap',()=>controller.abort(),{once:true});
 const items=[];
 for(const link of aside.querySelectorAll('#TableOfContents a[href^="#"]')){
  const heading=byHash(link.hash);
  if(heading)items.push({heading,link});
 }
 let active;
 function center(){
  if(!active?.offsetWidth)return;
  const top=active.getBoundingClientRect().top-aside.getBoundingClientRect().top;
  if(top<30||top+active.offsetHeight>aside.clientHeight-30)aside.scrollTop+=top-aside.clientHeight/2;
 }
 function drawer(open){
  aside.classList.toggle('shown',open);
  button.setAttribute('aria-expanded',String(open));
  if(open)center();
 }
 button.onclick=()=>drawer(!aside.classList.contains('shown'));
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&aside.classList.contains('shown')){drawer(false);button.focus()}
 },{signal});
 document.addEventListener('click',e=>{
  if(!aside.contains(e.target)&&!button.contains(e.target))drawer(false);
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const target=byHash(a.hash);
  if(!target)return;
  e.preventDefault();drawer(false);
  if(location.hash!==a.hash)history.pushState(history.state,'',a.hash);
  target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 },{signal});
 function update(){
  let next;
  for(const {heading,link} of items){
   if(heading.getBoundingClientRect().top>95)break;
   next=link;
  }
  if(next===active)return;
  active?.removeAttribute('aria-current');
  active=next;
  const caption=button.querySelector('span');
  caption.replaceChildren();
  if(active)caption.append(...Array.from(active.childNodes,node=>node.cloneNode(true)));
  active?.setAttribute('aria-current','location');
  center();
 }
 window.addEventListener('scroll',update,{passive:true,signal});
 window.addEventListener('resize',update,{signal});
 const observer=new ResizeObserver(update);
 observer.observe(body);
 signal.addEventListener('abort',()=>observer.disconnect());
 if(location.hash)byHash(location.hash)?.scrollIntoView();
 update();
}
