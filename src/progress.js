// Indeterminate while Astro prepares the next page. The element survives the swap.
const bar=document.querySelector('#navigation-progress');
let delay,fade,reset,current;
function start(signal){
 clearTimeout(delay);
 clearTimeout(fade);
 clearTimeout(reset);
 bar.removeAttribute('data-phase');
 current=signal;
 delay=setTimeout(()=>bar.dataset.phase='loading',120);
 signal?.addEventListener('abort',()=>{if(current===signal)finish()},{once:true});
}
function finish(){
 clearTimeout(delay);
 if(bar.dataset.phase!=='loading')return;
 bar.dataset.phase='complete';
 fade=setTimeout(()=>bar.dataset.phase='fade',150);
 reset=setTimeout(()=>bar.removeAttribute('data-phase'),340);
}
if(document.readyState!=='complete')start();
window.addEventListener('load',finish,{once:true});
window.addEventListener('pageshow',event=>{if(event.persisted)finish()});
document.addEventListener('astro:before-preparation',event=>{
 start(event.signal);
 const load=event.loader;
 event.loader=async()=>{
  try{await load()}
  catch(error){if(current===event.signal)finish();throw error}
 };
 if(event.defaultPrevented)finish();
});
document.addEventListener('astro:page-load',finish);
