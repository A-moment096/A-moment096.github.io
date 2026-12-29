import {startSlideshow} from './slideshow';
import {prepareReading,followOutline} from './reading';
import {navigate} from 'astro:transitions/client';
const $=s=>document.querySelector(s);
document.addEventListener('astro:before-swap',e=>{
 e.newDocument.documentElement.dataset.scheme=document.documentElement.dataset.scheme;
});
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key==='k'&&!$('dialog[open]')){e.preventDefault();$('#search').showModal()}
});
document.addEventListener('click',e=>{
 if(e.target.closest('[data-close]')||e.target.matches('dialog'))e.target.closest('dialog')?.close();
});
const modules=import.meta.glob('../../_frontend/components/**/*.tsx');
let roots=[];
const initializedArticles=new WeakSet();
document.addEventListener('astro:before-swap',()=>{roots.forEach(r=>r.unmount());roots=[]});
document.addEventListener('astro:page-load',async()=>{
 $('#theme').onclick=()=>localStorage.scheme=document.documentElement.dataset.scheme=document.documentElement.dataset.scheme==='dark'?'light':'dark';
 $('#menu').onclick=e=>e.currentTarget.setAttribute('aria-expanded',$('#links').classList.toggle('open'));
 $('[data-open="search"]').onclick=()=>$('#search').showModal();
 const announcement=$('[data-announcement]');
 if(announcement){
  $('.notice-history').onclick=()=>$('#notices').showModal();
  const key='dismiss:'+announcement.dataset.announcement;
  announcement.hidden=localStorage.getItem(key)==='1';
  announcement.querySelector('button').onclick=()=>{
   announcement.hidden=true;
   localStorage.setItem(key,'1');
  };
 }
 if($('#feed')){
  const rows=[...document.querySelectorAll('.post')];
  let filter='',limit=7;
  function refresh(){
   let count=0;
   rows.forEach(row=>row.hidden=(filter&&!JSON.parse(row.dataset.cats).includes(filter))||++count>limit);
   $('#more').hidden=count<=limit;
  }
  document.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{
   $('.filters .on').classList.remove('on');b.classList.add('on');filter=b.dataset.category;limit=7;refresh();
  });
  $('#more').onclick=()=>{limit+=7;refresh()};
  $('#random').onclick=e=>{e.preventDefault();navigate(rows[Math.floor(Math.random()*rows.length)].querySelector('a').href)};
  startSlideshow($('.hero'));
 }
 const body=$('.body');
 if(!body||initializedArticles.has(body))return;
 initializedArticles.add(body);
 if(body.querySelector('.mermaid')){
  import('mermaid').then(async({default:mermaid})=>{
   if(!body.isConnected)return;
   mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:document.documentElement.dataset.scheme==='dark'?'dark':'neutral'});
   await mermaid.run({nodes:body.querySelectorAll('.mermaid')});
  }).catch(error=>console.warn('Diagram rendering failed',error));
 }
 prepareReading(body);
 followOutline(body);
 for(const el of body.querySelectorAll('.react-island')){
  const load=modules['../../_frontend/components/'+el.dataset.component+'.tsx'];
  if(!load)continue;
  const [React,{createRoot},mod]=await Promise.all([import('react'),import('react-dom/client'),load()]);
  if(!el.isConnected)return;
  const root=createRoot(el);roots.push(root);root.render(React.createElement(mod.default||Object.values(mod)[0],JSON.parse(el.dataset.props||'{}')));
 }
});
