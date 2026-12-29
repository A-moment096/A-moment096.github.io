import MarkdownIt from 'markdown-it';
import footnotes from 'markdown-it-footnote';

import {load} from 'cheerio';
import {createHighlighter,bundledLanguages} from 'shiki';
import katex from 'katex';
import 'katex/contrib/mhchem';
import macros from '../macros.json' with {type:'json'};

const md=new MarkdownIt({html:true,linkify:true}).use(footnotes);
export const escape=md.utils.escapeHtml;
const themes={light:'github-light',dark:'everforest-dark'};
const engine=await createHighlighter({themes:Object.values(themes),langs:[]});
const languages={sh:'shellscript',shell:'shellscript',bash:'shellscript',pwsh:'powershell',zsh:'shellscript',gdscript3:'gdscript'};
async function codeTokens(code,raw){
 const lang=languages[raw]||raw;
 if(!bundledLanguages[lang]||raw==='console')return code.split('\n').map(text=>{
  const prompt=text.match(/^([>$%#])(?= )/);
  return raw==='console'?'<span class="'+(prompt?'gp':'go')+'">'+escape(prompt?.[1]||text)+'</span>'+(prompt?escape(text.slice(1)):''):escape(text);
 });
 if(!engine.getLoadedLanguages().includes(lang))await engine.loadLanguage(lang);
 return engine.codeToTokens(code,{lang,themes}).tokens.map(line=>line.map(t=>
  '<span style="color:'+t.htmlStyle.color+';--dark:'+t.htmlStyle['--shiki-dark']+'">'+escape(t.content)+'</span>').join(''));
}
async function fence(token){
 const info=token.info.trim(),raw=info.split(/\s+/)[0]||'text';
 if(raw==='mermaid'){
  const title=token.attrs?.find(([k])=>k==='title')?.[1]||info.match(/title\s*=\s*"([^"]*)"/)?.[1]||'';
  return '<figure class="mermaid-container"><div class="mermaid">'+escape(token.content.trimEnd())+'</div><figcaption>'+escape(title)+'</figcaption></figure>';
 }
 const lines=await codeTokens(token.content.replace(/\n+$/,''),raw.toLowerCase());
 return '<div class="highlight"><pre tabindex="0"><code data-lang="'+escape(raw)+'">'+lines.map((line,i)=>
  '<span class="line"><span class="ln">'+(i+1)+'</span><span class="cl">'+line+'\n</span></span>').join('')+'</code></pre></div>';
}

// Keep TeX opaque until after Markdown, headings and callout titles are parsed.
const delimiters=[['\\$','\\$'],['$$','$$'],['\\[','\\]'],['\\(','\\)'],['$','$']];
md.inline.ruler.before('escape','tex',(state,silent)=>{
 const pair=delimiters.find(([left])=>state.src.startsWith(left,state.pos));
 if(!pair)return false;
 const [left,right]=pair,start=state.pos+left.length;
 let end=start,depth=0;
 for(;end<state.posMax;end++){
  if(depth===0&&state.src.startsWith(right,end))break;
  if(state.src[end]==='\\')end++;
  else if(state.src[end]==='{')depth++;
  else if(state.src[end]==='}')depth=Math.max(0,depth-1);
 }
 if(end>=state.posMax||end===start)return false;
 if(!silent){
  const token=state.push('tex','',0);
  token.content=state.src.slice(start,end);
  token.markup=left;
 }
 state.pos=end+right.length;
 return true;
});
md.renderer.rules.tex=(tokens,i,opts,env)=>{
 const {content,markup}=tokens[i];
 const index=env.math.push({content,escaped:markup==='\\$',displayMode:markup==='$$'||markup==='\\['})-1;
 return '\uE000'+index+'\uE001';
};
const formula=/\uE000(\d+)\uE001/g;

md.inline.ruler.before('html_inline','shortcode',(state,silent)=>{
 const match=/^\{\{<\s*(music|friend|react|filelink)\b([\s\S]*?)>\}\}/i.exec(state.src.slice(state.pos));
 if(!match)return false;
 if(!silent){
  const [,kind,args]=match;
  const params=Object.fromEntries([...args.matchAll(/(\w+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]+))/g)].map(m=>[m[1],m[2]??m[3]??m[4]]));
  const token=state.push('html_inline','',0);
  if(kind==='react')token.content='<span class="react-island" data-component="'+escape(params.component)+'" data-props="'+escape(JSON.stringify(params))+'"></span>';
  if(kind==='filelink'){
   const positional=[...args.matchAll(/"([^"]*)"/g)].map(m=>m[1]);
   const file=params.path||positional[0];
   token.content='<a href="/attachments/'+escape(encodeURI(file))+'">'+escape(params.text||positional[1]||file.split('/').pop())+'</a>';
  }
 }
 state.pos+=match[0].length;
 return true;
});

const environments=[
 ['Theorem','定理','THM'],['Lemma','引理','LEM'],['Definition','定义','DEF'],
 ['Corollary','推论','COR'],['Proposition','命题','PROP'],['Proof','证明'],
 ['Example','例','EX'],['Remark','注','REM'],['Question','问题'],
 ['Note','说明','','ⓘ'],['Tip','提示','','✧'],['Important','重要','','❖'],
 ['Warning','警告','','⚠'],['Caution','注意','','⊘']
];
function callouts($,en){
 $('blockquote').each((index,el)=>{
  const box=$(el),p=box.children().first();
  if(!p.is('p'))return;
  const marker=p.html().match(/^\s*\[!(\w+)\][ \t]*(.*?)(?:<br>)?(?:\n|$)/);
  if(!marker)return;
  const key=marker[1].toUpperCase();
  const info=environments.find(([name,,alias])=>name.toUpperCase()===key||alias===key);
  if(!info)return;
  const [name,zh,,icon]=info;
  const id=box.attr('id')||name+'-'+(index+1);
  box.attr({'data-kind':name,id});
  const rest=p.html().slice(marker[0].length);
  if(rest)p.html(rest);else p.remove();
  const label=(icon?icon+' ':'')+(en?name:zh);
  const nameText=marker[2].trim().replace(/^\{(.*)\}$/,'$1');
  const title=nameText?'<span class="env-name">'+nameText+'</span>':'';
  box.prepend('<div class="'+(icon?'github-alert-title':'math-title')+'"><a class="env-label" href="#'+escape(id)+'">'+label+'</a>'+title+'</div>');
 });
}

function contents($,env){
 const ids=new Set(),root={children:[],level:0},stack=[root];
 $('h1,h2,h3,h4,h5,h6').each((_,el)=>{
  const h=$(el),level=Number(el.name[1]);
  const base=h.attr('id')||h.text().replace(formula,(_,i)=>env.math[i].escaped?env.math[i].content:'').trim().toLowerCase().replace(/--+/g,'—').replace(/ /g,'-').replace(/[^\p{L}\p{N}_-]/gu,'');
  let id=base||'heading',n=0;
  while(ids.has(id))id=base+'-'+(++n);
  ids.add(id);h.attr('id',id);
  while(stack.at(-1).level>=level)stack.pop();
  const label=h.clone();label.find('a').each((_,a)=>$(a).replaceWith($(a).contents()));
  const item={id,level,html:label.html(),children:[]};
  stack.at(-1).children.push(item);stack.push(item);
 });
 const list=(items,prefix='')=>items.length?'<ol>'+items.map((item,index)=>{
  const number=prefix+(index+1);
  return '<li><a href="#'+escape(item.id)+'"><span class="toc-number">'+number+'</span>'+item.html+'</a>'+list(item.children,number+'.')+'</li>';
 }).join('')+'</ol>':'';
 return '<nav id="TableOfContents">'+list(root.children)+'</nav>';
}

export async function render(source,url){
 const env={math:[]};
 const tokens=md.parse(source.replace(/^<\/span>\n(?=\S)/gm,'</span>\n\n'),env);
 for(const token of tokens)if(['fence','code_block'].includes(token.type)){
  token.content=await fence(token);token.type='html_block';
 }
 const $=load(md.renderer.render(tokens,md.options,env),null,false);
 $('p').each((_,p)=>{
  const node=$(p);
  if(node.children().length===1&&node.children().is('.react-island'))node.replaceWith(node.contents());
  else if(!node.contents().length)node.remove();
 });
 $('a[href^="http"]').attr({target:'_blank',rel:'noopener'});
 // Preserve Hugo's fragment IDs, including repeated references to one footnote.
 function footnoteId(value){
  return value.replace(/^(#?)fnref(\d+)(?::(\d+))?$/,(_,hash,n,repeat)=>hash+'fnref'+(repeat||'')+':'+n)
   .replace(/^(#?)fn(\d+)$/,'$1fn:$2');
 }
 $('.footnote-ref a, .footnote-item, .footnote-backref').each((_,el)=>{
  for(const attr of ['id','href']){
   const value=$(el).attr(attr);
   if(value)$(el).attr(attr,footnoteId(value));
  }
 });
 callouts($,url.startsWith("/en/"));
 const toc=contents($,env);
 const plain=$.root().text().replace(formula,(_,i)=>env.math[i].content).trim();
 const cache=new Map(),options={...macros};
 const expand=html=>html.replace(formula,(_,i)=>{
  const {content,displayMode}=env.math[i];
  if(!cache.has(i)){
   try{cache.set(i,katex.renderToString(content,{displayMode,macros:options,strict:'ignore',throwOnError:true}));}
   catch(e){throw Error(url+' '+e.message)}
  }
  return cache.get(i);
 });
 return {html:$.html(),toc,plain,expand};
}
