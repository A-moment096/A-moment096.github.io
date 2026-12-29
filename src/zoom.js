// Translation is measured from the centre of the fitted image in CSS pixels.
export function imageZoom(viewer,step){
 const controls=viewer.parentElement.querySelector('.magnify');
 const reset=controls.querySelector('[data-reset]');
 const pointers=new Map();
 let scale=1,x=0,y=0,swipe;
 function draw(){
  const image=viewer.querySelector('img');
  const {clientWidth:w,clientHeight:h}=viewer;
  const ratio=Math.min(w/image.naturalWidth,h/image.naturalHeight);
  function bounded(value,size,limit){
   const edge=Math.max(0,(size*ratio*scale-limit)/2)||0;
   return Math.min(edge,Math.max(-edge,value));
  }
  x=bounded(x,image.naturalWidth,w);
  y=bounded(y,image.naturalHeight,h);
  image.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
  viewer.classList.toggle('magnified',scale>1);
  reset.textContent=Math.round(scale*100)+'%';
  controls.querySelector('[data-minus]').disabled=scale<=1;
  controls.querySelector('[data-plus]').disabled=scale>=8;
 }
 function zoom(target,clientX,clientY){
  const rect=viewer.getBoundingClientRect();
  const next=Math.max(1,Math.min(8,target));
  const px=clientX==null?0:clientX-rect.left-rect.width/2;
  const py=clientY==null?0:clientY-rect.top-rect.height/2;
  x=px-(px-x)*next/scale;
  y=py-(py-y)*next/scale;
  scale=next;
  draw();
 }
 function fit(){
  pointers.clear();swipe=null;x=y=0;scale=1;
  viewer.classList.remove('dragging');
  draw();
 }
 controls.querySelector('[data-minus]').onclick=()=>zoom(scale/1.5);
 controls.querySelector('[data-plus]').onclick=()=>zoom(scale*1.5);
 reset.onclick=fit;
 viewer.addEventListener('wheel',e=>{
  e.preventDefault();
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?300:1);
  zoom(scale*Math.exp(-delta*.002),e.clientX,e.clientY);
 },{passive:false});
 viewer.ondblclick=e=>{
  if(!e.target.closest('button,.image-status,.magnify'))zoom(scale>1?1:2,e.clientX,e.clientY);
 };
 function gesture(){
  const [a,b]=pointers.values();
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:a;
 }
 viewer.onpointerdown=e=>{
  if(e.button!==0||e.target.closest('button,.image-status,.magnify'))return;
  viewer.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  swipe=pointers.size===1&&scale===1&&e.pointerType==='touch'?gesture():null;
  if(scale>1)viewer.classList.add('dragging');
 };
 viewer.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;
  const old=gesture();
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const now=gesture();
  x+=now.x-old.x;y+=now.y-old.y;
  if(old.d&&now.d)zoom(scale*now.d/old.d,now.x,now.y);
  else draw();
 };
 function finish(e){
  if(!pointers.delete(e.pointerId))return;
  if(!pointers.size)viewer.classList.remove('dragging');
  if(swipe&&e.type==='pointerup'){
   const dx=e.clientX-swipe.x;
   if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(e.clientY-swipe.y))step(-Math.sign(dx));
  }
  swipe=null;
 }
 viewer.onpointerup=viewer.onpointercancel=viewer.onlostpointercapture=finish;
 const resize=new ResizeObserver(draw);
 resize.observe(viewer);
 document.addEventListener('astro:before-swap',()=>resize.disconnect(),{once:true});
 return {fit,draw};
}
