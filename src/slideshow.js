export function startSlideshow(hero){
 const scenes=JSON.parse(hero.dataset.scenes);
 if(!scenes.length)return;
 // Shuffle once per visit, retaining the order for back/forward navigation.
 for(let i=scenes.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [scenes[i],scenes[j]]=[scenes[j],scenes[i]];
 }
 const link=hero.querySelector('.scene-link');
 function label(item){
  link.href=item.href;
  link.title=item.title;
  link.querySelector('.scene-label span').textContent=item.title;
 }
 function picture(item,priority='auto'){
  const image=new Image();
  image.alt='';
  image.fetchPriority=priority;
  image.style.objectPosition=item.position;
  image.src=item.src;
  return image;
 }
 const rotation=hero.querySelector('#rotation');
 const number=hero.querySelector('#slide');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const en=document.documentElement.lang==='en';
 const controller=new AbortController();
 const {signal}=controller;
 let paused=reduced.matches,visible=true,timer,pending;
 let current=0,target=0;
 let scene=picture(scenes[0],'high');
 scene.id='scene';
 hero.prepend(scene);
 label(scenes[0]);
 if(scenes.length===1)return;
 let fading;
 function active(){
  return !paused&&visible&&!document.hidden&&!signal.aborted;
 }
 function schedule(){
  clearTimeout(timer);
  if(active()&&!pending)timer=setTimeout(()=>move(1,true),6000);
 }
 function update(){
  rotation.classList.toggle('paused',paused);
  const label=paused?(en?'Play slideshow':'播放轮播'):(en?'Pause slideshow':'暂停轮播');
  rotation.title=label;
  rotation.setAttribute('aria-label',label);
  schedule();
 }
 async function move(step,auto=false){
  clearTimeout(timer);
  target=(target+step+scenes.length)%scenes.length;
  const next=picture(scenes[target]);
  pending=next;
  try{
   await next.decode();
   if(pending!==next||signal.aborted)return;
   if(auto&&!active()){target=current;return}
   fading?.finish();
   const old=scene;
   old.removeAttribute('id');
   next.id='scene';
   old.after(next);
   scene=next;
   current=target;
   label(scenes[current]);
   number.textContent=String(current+1).padStart(2,'0');
   if(reduced.matches)old.remove();
   else{
    fading=next.animate([{opacity:0},{opacity:1}],{duration:650,easing:'ease-in-out'});
    fading.onfinish=()=>old.remove();
   }
  }catch{
   // Keep the displayed image. The following tick skips the failed URL.
  }finally{
   if(pending===next){pending=null;schedule()}
  }
 }
 hero.querySelector('#back').onclick=()=>move(-1);
 hero.querySelector('#forward').onclick=()=>move(1);
 rotation.onclick=()=>{paused=!paused;update()};
 document.addEventListener('visibilitychange',schedule,{signal});
 reduced.addEventListener('change',()=>{paused=reduced.matches;update()},{signal});
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()});
 observer.observe(hero);
 document.addEventListener('astro:before-swap',()=>{
  controller.abort();observer.disconnect();clearTimeout(timer);
  pending?.removeAttribute('src');
 },{once:true});
 update();
}