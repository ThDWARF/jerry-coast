const filters = [...document.querySelectorAll('[data-filter]')];
const works = [...document.querySelectorAll('.work')];
const more = document.querySelector('.more');
let selected = '全部';
let expanded = false;
function renderWorks() {
  const matches = works.filter(work => selected === '全部' ? !work.href.endsWith('wave.jpg') && !work.href.endsWith('.mp4') : work.dataset.group === selected);
  const visible = new Set(expanded ? matches : matches.slice(0, 6));
  for (const work of works) work.hidden = !visible.has(work);
  for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.filter === selected));
  more.hidden = matches.length <= 6;
  more.setAttribute('aria-expanded', String(expanded));
  more.textContent = expanded ? '收起作品' : '查看更多作品 · ' + matches.length + ' 篇';
}
for (const filter of filters) {
  filter.addEventListener('click', () => {
    selected = filter.dataset.filter;
    expanded = false;
    renderWorks();
  });
}
more.addEventListener('click', () => {
  expanded = !expanded;
  renderWorks();
  if (!expanded) document.querySelector('#works').scrollIntoView();
});
renderWorks();

const viewer = document.querySelector('.viewer');
const viewerTitle = viewer.querySelector('h2');
const viewerContent = viewer.querySelector('.viewer-content');
const closeViewer = viewer.querySelector('button');

const series=['wave.jpg','run01.jpg','run017.jpg','run018.jpg'];
let slide=0, inSeries=false;
function display(file,title){
  const film=file.endsWith('.mp4');
  const el=document.createElement(film?'video':'img');
  if(film){el.controls=true;el.playsInline=true;el.poster='assets/work-25.jpg';el.setAttribute('aria-label',title)}
  else el.alt=title;
  el.src='assets/'+file;
  viewerTitle.textContent=title;
  viewerContent.replaceChildren(el);
  if(inSeries){
    const bar=document.createElement('div');bar.className='flip';
    bar.innerHTML='<button>上一张</button><span>'+(slide+1)+' / 4</span><button>下一张</button>';
    bar.firstChild.onclick=()=>advance(-1);bar.lastChild.onclick=()=>advance(1);
    viewerContent.append(bar);
  }
  if(!viewer.open)viewer.showModal();
  if(film)el.play().catch(()=>{});
}
function advance(n){slide=(slide+n+4)%4;display(series[slide],'惠州双月湾 · 斜跑成功')}
let startX;
viewer.ontouchstart=e=>startX=e.touches[0].clientX;
viewer.ontouchend=e=>{let d=e.changedTouches[0].clientX-startX;if(inSeries&&Math.abs(d)>45)advance(d<0?1:-1)};
viewer.onkeydown=e=>{if(inSeries&&['ArrowLeft','ArrowRight'].includes(e.key))advance(e.key==='ArrowLeft'?-1:1)};
closeViewer.onclick=()=>viewer.close();
viewer.onclose=()=>viewerContent.replaceChildren();
const scenes=[...document.querySelectorAll('.scene')], diary=document.querySelector('.diary'), dates=[...document.querySelectorAll('[data-at]')];
for(const link of [...works,...scenes])link.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();
 const file=link.dataset.file||link.pathname.split('/').pop();
 if(!viewer.showModal){location.href='assets/'+file;return}
 inSeries=file==='wave.jpg';slide=0;
 display(file,link.querySelector('h3')?.textContent||link.innerText.split(' · ')[0]);
};
function active(i){dates.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))}
active(0);
dates.forEach((b,i)=>b.onclick=()=>{active(i);diary.scrollTo({left:scenes[i].offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});
diary.onscroll=()=>active(Math.round(diary.scrollLeft/(diary.clientWidth+14)));
document.querySelector('.copy').onclick=async e=>{
 const num=document.querySelector('#number').textContent;
 try{await navigator.clipboard.writeText(num);e.target.textContent='已复制小红书号'}catch{prompt('复制小红书号',num)}
};
