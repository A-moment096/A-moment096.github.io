export function initArchive(en){
 const root=document.querySelector('#archive');
 if(!root)return;
 const categories=[...root.querySelectorAll('[data-category-id]')];
 const tags=[...root.querySelectorAll('[data-tag-id]')];
 const rows=[...root.querySelectorAll('[data-terms]')].map(row=>({row,terms:new Set(JSON.parse(row.dataset.terms))}));
 const years=root.querySelectorAll('.archive section');
 const status=root.querySelector('[role=status]');
 const chosen=root.querySelector('#chosen-tags');
 const clear=root.querySelector('[data-clear]');
 const params=new URLSearchParams(location.search);
 const slug=path=>path.split('/').at(-2);
 const initial=button=>button.getAttribute('aria-pressed')==='true';
 let category=categories.find(b=>slug(b.dataset.categoryId)===params.get('category'))?.dataset.categoryId??categories.find(initial)?.dataset.categoryId??'';
 const selected=new Set(tags.filter(b=>initial(b)||params.getAll('tag').includes(slug(b.dataset.tagId))).map(b=>b.dataset.tagId));
 function update(save=true){
  const required=category||selected.size;
  // Category buttons replace the category. Tags narrow the current result.
  const withTags=rows.filter(({terms})=>[...selected].every(id=>terms.has(id)));
  const matches=withTags.filter(({terms})=>!category||terms.has(category));
  const count=matches.length;
  const visible=new Set(matches.map(({row})=>row));
  rows.forEach(({row})=>row.hidden=!visible.has(row));
  years.forEach(year=>year.hidden=!year.querySelector('a:not([hidden])'));
  function availability(button,n,active){
   button.setAttribute('aria-pressed',String(active));
   button.disabled=!active&&!n;
   button.title=button.disabled?(en?'No posts match this combination':'与已选条件没有共同文章'):(en?n+' posts':n+' 篇文章');
  }
  for(const b of categories){
   const id=b.dataset.categoryId;
   availability(b,withTags.filter(({terms})=>!id||terms.has(id)).length,id===category);
  }
  chosen.replaceChildren();
  for(const b of tags){
   const id=b.dataset.tagId;
   const n=matches.filter(({terms})=>terms.has(id)).length;
   availability(b,n,selected.has(id));
   b.querySelector('small').textContent=n;
   if(!selected.has(id))continue;
   const remove=document.createElement('button');
   remove.textContent=b.firstChild.textContent+' ×';
   remove.setAttribute('aria-label',(en?'Remove tag ':'移除标签 ')+b.firstChild.textContent);
   remove.onclick=()=>{selected.delete(id);update()};
   chosen.append(remove);
  }
  clear.hidden=!required;
  status.textContent=count?(en?count+' posts':'共 '+count+' 篇文章'):(en?'No matching posts':'没有符合条件的文章');
  if(save){
   const url=new URL(root.dataset.base,location.origin);
   if(category)url.searchParams.set('category',slug(category));
   selected.forEach(id=>url.searchParams.append('tag',slug(id)));
   history.replaceState(history.state,'',url);
  }
 }
 categories.forEach(b=>b.onclick=()=>{category=category===b.dataset.categoryId?'':b.dataset.categoryId;update()});
 tags.forEach(b=>b.onclick=()=>{
  const id=b.dataset.tagId;
  if(selected.has(id))selected.delete(id);else selected.add(id);
  update();
 });
 clear.onclick=()=>{category='';selected.clear();update()};
 update(false);
}