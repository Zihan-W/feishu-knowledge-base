const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const base=document.body.dataset.base, find=$('#find'), light=$('#light'), q=$('#q');
let index;
function results(){
  const term=q.value.trim().toLowerCase(), hits=$('#hits');
  hits.replaceChildren();
  const matched=term ? index.filter(e=>[e.heading,e.text,e.title].some(t=>t.toLowerCase().includes(term))) : index.filter(e=>!e.url.includes('#'));
  if(!matched.length) hits.textContent='没有找到相关章节，试试其他关键词。';
  for(const item of matched){
    const a=document.createElement('a'), sub=document.createElement('small');
    a.href=base+item.url;
    a.textContent=term ? item.heading : item.title;
    const pos=Math.max(0,item.text.toLowerCase().indexOf(term)-24);
    sub.textContent=(term ? item.title+'　·　' : '')+item.text.slice(pos,pos+72)+'…';
    a.append(sub); a.onclick=()=>find.close(); hits.append(a);
  }
}
async function search(){
  find.showModal(); q.focus();q.select();
  if(!index){
    $('#hits').textContent='正在载入索引…';
    try{
      const response=await fetch(base+'search-index.json');
      if(!response.ok) throw Error(response.status);
      index=await response.json();
    }catch(e){$('#hits').textContent='索引加载失败，请通过网站访问并重试。';return}
  }
  results();
}
$('.search').onclick=search;
q.oninput=()=>{if(index)results()};
q.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();find.close()}if(e.key==='Enter')$('#hits a')?.click()};
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!light.open)search()}
});
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d||e.target.closest('.close'))d.close()});
all('.zoom').forEach(b=>b.onclick=()=>{
  const img=b.querySelector('img');$('#light img').src=img.src;$('#light img').alt=img.alt;light.showModal();
});
if($('.paper')){
  const aside=$('aside'), links=all('.section'), headings=links.map(a=>document.querySelector(a.hash));
  $('#menu').onclick=()=>aside.classList.toggle('open');
  links.forEach(a=>a.onclick=()=>aside.classList.remove('open'));
  let prev=-1;
  function update(){
    $('#progress').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%';
    const active=headings.filter(h=>h.getBoundingClientRect().top<=165).length-1;
    if(active!==prev){
      links[prev]?.classList.remove('current');prev=active;
      const a=links[active];if(!a)return;
      a.classList.add('current');
      if(innerWidth>850 && (a.getBoundingClientRect().bottom>innerHeight-30||a.getBoundingClientRect().top<95))aside.scrollTop+=a.getBoundingClientRect().top-innerHeight*.44;
    }
  }
  addEventListener('scroll',update,{passive:true});update();
  addEventListener('message',event=>{
    const frame=all('iframe').find(f=>f.contentWindow===event.source);
    if(frame && Number.isFinite(event.data?.height))frame.style.height=Math.max(180,Math.min(2000,event.data.height))+'px';
  });
  all('video').forEach(v=>v.onplay=()=>all('video').forEach(o=>{if(o!==v)o.pause()}));
}
const filters=all('.filters select');
filters.forEach(f=>f.onchange=()=>{
  let total=0;
  for(const row of all('.resource')){
    row.hidden=(filters[0].value!==''&&row.dataset.doc!==filters[0].value)||(filters[1].value!==''&&row.dataset.kind!==filters[1].value);
    if(!row.hidden)total++;
  }
  $('#total').textContent=total;$('#none').hidden=total>0;
});
