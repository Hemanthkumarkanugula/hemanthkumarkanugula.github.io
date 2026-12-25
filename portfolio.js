const find = (selector, parent = document) => parent.querySelector(selector);
const all = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
const root = document.documentElement;
const icon = id => '<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>';
const changeIcon = (button, id) => find('use', button).setAttribute('href','#'+id);
const pref = matchMedia('(prefers-reduced-motion: reduce)');
let reduced = pref.matches;

const header = find('header');
const menu = find('#toggle');
const nav = all('nav a');
const sections = nav.map(a => find(a.hash));
function toggleMenu(shown) {
  header.classList.toggle('open',shown);
  menu.setAttribute('aria-expanded',String(shown));
  menu.setAttribute('aria-label',shown ? 'Close menu' : 'Open menu');
  changeIcon(menu,shown?'close':'menu');
}
menu.addEventListener('click',()=>toggleMenu(!header.classList.contains('open')));
document.addEventListener('click', event => {
  if (header.classList.contains('open') && !event.target.closest('#toggle')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if(event.key === 'Escape' && header.classList.contains('open')) {toggleMenu(false);menu.focus()}
});
header.addEventListener('focusout', e=>{if(!header.contains(e.relatedTarget)) toggleMenu(false)});
matchMedia('(max-width:760px)').addEventListener('change',()=>toggleMenu(false));
function syncHeader() {
  header.classList.toggle('scrolled',scrollY>20);
  let current=0;
  sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<innerHeight*.34) current=i});
  if (find('#contact').getBoundingClientRect().top<innerHeight*.52) current=-1;
  nav.forEach((a,i)=>{
    if(current===i) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll',syncHeader,{passive:true});
addEventListener('resize',syncHeader);
syncHeader();

let feedbackTimer;
const copyButton=find('#copy');
copyButton.onclick=async ()=>{
  const label=find('.email a'), email=label.textContent, feedback=find('#feedback');
  let copied=false;
  try{ await navigator.clipboard.writeText(email); copied=true }catch{
    let range=document.createRange();
    range.selectNodeContents(label);
    let sel=getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    try{copied=document.execCommand('copy')}catch{}
    if(copied)sel.removeAllRanges();
  }
  feedback.textContent=copied?'Email copied':'Email selected for copying';
  if(copied)changeIcon(copyButton,'check');
  clearTimeout(feedbackTimer);
  feedbackTimer=setTimeout(()=>{feedback.textContent='';changeIcon(copyButton,'copy-icon')},2600);
};

// Each diagram shows a specific step in the project.
const defaultFlow={t:'117,179,255',source:['code','Code'],center:['branch','Build'],targets:[['cloud','Deploy']]};
const flows=projects.map(item=>item.diagram||defaultFlow);
function diagram(index,manual=false){
  const {source,center,targets}=flows[index];
  const multi=targets.length>1, mid=multi?150:180;
  const coords=targets.length===3?[36,92,148]:multi?[60,124]:[92];
  function node([symbol,name],x,y,size,cls=''){
    const label=cls==='target'&&multi
      ? '<text x="43" y="4">'+name+'</text>'
      : '<text y="'+(size/2+20)+'">'+name+'</text>';
    const half=size/2, inset=size*.265;
    return '<g class="terminal '+cls+'" transform="translate('+x+' '+y+')"><rect x="'+(-half)+'" y="'+(-half)+'" rx="'+(size*.26)+'" width="'+size+'" height="'+size+'"/><use href="#'+symbol+'" x="'+(-inset)+'" y="'+(-inset)+'" width="'+(2*inset)+'" height="'+(2*inset)+'"/>'+label+'</g>';
  }
  const edge=(d,delay)=>'<path class="link" d="'+d+'"/><path class="link beam" d="'+d+'" pathLength="100" style="animation-delay:'+delay+'s"/>';
  const lines=edge('M53 92 H'+mid,0)+coords.map((y,i)=>edge(multi?'M150 92 H179 C218 92 204 '+y+' 242 '+y+' H264':'M180 92 H307',manual?0:1.25+i*.35)).join('');
  const nodes=node(source,53,92,43)+node(center,mid,92,62,'primary-node')+targets.map((target,i)=>node(target,multi?264:307,coords[i],multi?34:43,'target')).join('');
  return '<div class="diagram'+(manual?' manual':'')+'" aria-hidden="true"><svg viewBox="0 0 360 185">'+lines+nodes+'</svg></div>';
}
const gallery=find('#gallery'), dialog=find('#study'), study=find('#study-content');

let timer1,timer2;
function simulation(){
  const send=find('#send'), output=find('#request'), nodes=all('.terminal.target',study), paths=all('.beam',study);
  let count=0;
  send.onclick=()=>{
    const to=count%nodes.length;
    ++count;
    nodes.forEach(node=>node.classList.remove('active'));
    paths.forEach(path=>path.classList.remove('sent'));
    function deliver(){
      nodes[to].classList.add('active');
      output.textContent='Request '+count+' → EC2 '+String.fromCharCode(65+to);
      send.disabled=false;
      send.textContent='Send another';
    }
    if(reduced){deliver();return}
    send.disabled=true;
    send.textContent='Routing…';
    output.textContent='Forwarding to target';
    paths[0].classList.add('sent');
    timer1=setTimeout(()=>paths[to+1].classList.add('sent'),400);
    timer2=setTimeout(deliver,900);
  };
}
function viewStudy(i) {
  const project=projects[i];
  const simulate=project.simulation==='round-robin';

  study.innerHTML=diagram(i,simulate)
    +(simulate?'<div class="control"><div><div class="example">Round-robin simulation</div><output aria-live="polite" id="request">Ready for a request</output></div><button class="btn primary" id="send">Send request</button></div>':'')
    +'<div class="study-inner"><h2 id="study-title">'+project.name+'</h2>'
    +'<div class="stack">'+project.tools.map(t=>'<span>'+t+'</span>').join('')+'</div>'
    +'<h4>Goal</h4><p>'+project.task+'</p><h4>How I built it</h4><p>'+project.work+'</p><h4>What I verified</h4><p>'+project.result+'</p>'
    +(project.repo?'<div class="study-foot"><a class="btn ghost" href="'+project.repo+'" target="_blank" rel="noopener">'+icon('github')+'View on GitHub</a></div>':'')+'</div>';
  if(simulate)simulation();
  dialog.showModal();
  dialog.scrollTop=0;
}
find('.close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.onclose=()=>{clearTimeout(timer1);clearTimeout(timer2);study.replaceChildren()};
const perPage=6;
const search=find('#search');
const filters=find('#filters');
const previousPage=find('#prev'),nextPage=find('#next');
const group=item=>item.category||'Other';
const featured=find('#orderflow');
const labKeywords='orderflow terraform infrastructure as code aws serverless microservices python lambda sqs dynamodb api gateway cloudwatch iam dlq dead-letter queue message retry asynchronous rest api order status idempotency';
function jumpToLab(){
  if (location.hash==='#orderflow' && featured.hidden) {
    category='All';search.value='';present();
    featured.scrollIntoView({block:'start'});
  }
}
window.addEventListener('hashchange',jumpToLab);
let pageIndex=0,category='All';
for(const label of ['All',...new Set(projects.map(group))]){
  const filter=document.createElement('button');
  filter.type='button';
  filter.textContent=label;
  filter.addEventListener('click',()=>{
    category=label;
    present();
  });
  filters.append(filter);
}
function cardFor(item,index){
  const i=projects.indexOf(item);
  const card=document.createElement('button');
  card.className='project';

  card.style.setProperty('--delay',index%3*.075+'s');
  card.setAttribute('aria-haspopup','dialog');
  card.setAttribute('aria-label','View project, '+item.name);
  card.innerHTML=diagram(i)+'<span class="project-content"><span class="card-title"></span><span class="card-description"></span><span class="project-end">View case study '+icon('plus')+'</span></span>';
  find('.card-title',card).textContent=item.name;
  find('.card-description',card).textContent=item.description;
  card.onclick=()=>viewStudy(i);
  return card;
}
function present(page=0){
  const words=search.value.toLowerCase().trim().split(/\s+/);
  const includeLab=(category==='All'||category==='AWS') && words.every(word=>labKeywords.includes(word));
  const matches=projects.filter(item=>{
    if(category!=='All'&&group(item)!==category)return false;
    const contents=[item.name,group(item),...item.tools,item.description,item.work,item.result].join(' ').toLowerCase();
    return words.every(word=>contents.includes(word));
  });
  pageIndex=Math.min(Math.max(page,0),Math.max(0,Math.ceil(matches.length/perPage)-1));
  const start=pageIndex*perPage,count=matches.length;
  all('button',filters).forEach(btn=>btn.setAttribute('aria-pressed',String(btn.textContent===category)));
  gallery.replaceChildren(...matches.slice(start,start+perPage).map(cardFor));
  featured.hidden=!includeLab || pageIndex>0;
  const total=count+Number(includeLab);
  find('#results').textContent=total+(total===1?' project':' projects');
  find('#no-results').hidden=total>0;
  find('#pagination').hidden=count<=perPage;
  previousPage.disabled=start===0;
  nextPage.disabled=start+perPage>=count;
  find('#page').textContent='Page '+(pageIndex+1)+' of '+Math.ceil(count/perPage);
}
function turnPage(offset){
  present(pageIndex+offset);
  find('#work').scrollIntoView({block:'start'});
  find('button',gallery)?.focus({preventScroll:true});
}
previousPage.onclick=()=>turnPage(-1);
nextPage.onclick=()=>turnPage(1);
search.addEventListener('input',()=>present());
find('#reset').onclick=()=>{category='All';search.value='';present();search.focus()};
present();
if('IntersectionObserver' in window) {
  const enter=new IntersectionObserver(entries=>{
    for (const e of entries) if(e.isIntersecting){e.target.classList.add('shown');enter.unobserve(e.target)}
  },{rootMargin:'0px 0px 30px'});
  gallery.classList.add('reveal');
  all('.reveal').forEach(el=>enter.observe(el));
  root.classList.add('js');
}

// Only the foreground portrait animates on this clock. The sky is painted once per size.
const home=find('#home'),portrait=find('#portrait');
const stars=find('#stars'),paths=find('#orbits');
const st=stars.getContext('2d'),orb=paths.getContext('2d');
const tau=2*Math.PI;
let scrollDepth=0;
let width,height,side,now=0,previous=0,frame=0,visible=true,dx=0,dy=0,tx=0,ty=0;
let seed=731;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const dust=Array.from({length:176},()=>[rand(),rand(),.35+rand()**3*1.05,rand()*6.28,rand()]);
const rings=[
  [.346,.312,-.72,.074,4.19,.5],
  [.394,.244,-.54,-.104,3.01,.72],
  [.308,.296,.71,.094,5.72,.34],
  [.357,.309,.79,-.061,4.94,.4]
];
function size(canvas,context){
  const ratio=Math.min(2,devicePixelRatio||1),w=canvas.clientWidth,h=canvas.clientHeight;
  canvas.width=Math.round(w*ratio);
  canvas.height=Math.round(h*ratio);
  context.setTransform(ratio,0,0,ratio,0,0);
}
function resize(){
  size(stars,st);size(paths,orb);
  width=home.clientWidth;height=home.clientHeight;side=paths.clientWidth;
  drawSky();
  draw();
}
function point(ctx,x,y,r){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
}
function glow(ctx,x,y,r,flare){
  let halo=ctx.createRadialGradient(x,y,0,x,y,r*6);
  halo.addColorStop(0,'#e4faff');halo.addColorStop(.16,'#6dcaffc9');
  halo.addColorStop(.45,'#388afa50');halo.addColorStop(1,'#276bff00');
  ctx.fillStyle=halo;point(ctx,x,y,r*6);
  ctx.fillStyle='#f4feff';point(ctx,x,y,r*.78);
  if(!flare)return;
  ctx.beginPath();
  ctx.moveTo(x-r*4,y);ctx.lineTo(x-r*.4,y-r*.34);ctx.lineTo(x,y-r*5);
  ctx.lineTo(x+r*.4,y-r*.34);ctx.lineTo(x+r*4,y);ctx.lineTo(x+r*.4,y+r*.34);
  ctx.lineTo(x,y+r*5);ctx.lineTo(x-r*.4,y+r*.34);ctx.closePath();ctx.fill();
}
function drawSky(){
  const w = stars.clientWidth, h = stars.clientHeight;
  const n = Math.min(dust.length,Math.ceil(w*h/5800));
  for(let i=0;i<n;i++){
    const [cx,cy,r,p]=dust[i];
    st.globalAlpha=(.45+.33*Math.sin(p))*(cx<.48?.27:.8);
    if(i%19===2)glow(st,cx*w,cy*h,r+1,true);
    else{st.fillStyle='#c7e1ff';point(st,cx*w,cy*h,r)}
  }
  st.globalAlpha=1;
}
function draw(){
  if(!side||!height)return;
  orb.clearRect(0,0,side,side);
  orb.save();
  orb.translate(side/2,side/2);
  const unit=Math.min(1.18,Math.max(.68,side/803));
  rings.forEach(([rx,ry,angle,rate,start,opacity],idx)=>{
    orb.save();orb.rotate(angle+scrollDepth*(idx%2===0?.48:-.76));
    const x=rx*side,y=ry*side,phase=start+rate*now+scrollDepth*rate*14;
    const gradient=orb.createLinearGradient(-x,-y,x,y);
    ['#5b9fff24','#91ccff','#4886e775','#b9dfff','#608ae31f'].forEach((c,i)=>gradient.addColorStop(i*.25,c));
    orb.globalAlpha=opacity;orb.strokeStyle=gradient;
    orb.lineWidth=(idx===1?1.28:1)*unit;
    if(idx===2)orb.setLineDash([1.7*unit,5*unit]);
    orb.beginPath();orb.ellipse(0,0,x,y,0,0,tau);orb.stroke();
    orb.setLineDash([]);
    // Thin, tapered arc behind each drifting point.
    const direction=Math.sign(rate);
    for(let j=15;j>=0;j--){
      let a=phase-direction*.021*j;
      orb.strokeStyle='#a5deff';
      orb.globalAlpha=Math.pow(1-j/16,1.5)*.86;
      orb.lineWidth=unit*(1.7-.05*j);
      orb.beginPath();
      orb.ellipse(0,0,x,y,0,a-direction*.022,a,rate<0);
      orb.stroke();
    }
    orb.globalAlpha=1;
    glow(orb,x*Math.cos(phase),y*Math.sin(phase),unit*(idx===1?4.6:3.05),false);
    for(let j=1;j<=3;j++){
      const a=phase+j*1.63+idx*.5;
      orb.globalAlpha=(.63+.3*Math.cos(now*1.37+j*3+idx));
      glow(orb,x*Math.cos(a),y*Math.sin(a),unit*(j===2?2.1:1.15),j===2);
    }
    orb.restore();
  });
  orb.restore();
}
// A continuous conveyor of marks. New tools enter from behind the foreground clouds.
const toolStrip=find('.band .loop');
const toolsRow=toolStrip.firstElementChild;
toolStrip.append(toolsRow.cloneNode(true));
const marks=Array.from(toolsRow.children,el=>[el.dataset.symbol,el.dataset.brand]);
const badgeCount=7;
const orbitLayer=find('.satellites');
const badges=Array.from({length:badgeCount},()=>{
  const el=document.createElement('div');
  el.className='sat';
  el.innerHTML='<svg class="ic" aria-hidden="true"><use/></svg>';
  orbitLayer.append(el);
  return {el,use:find('use',el),id:''};
});
function orbit(t){
  // One lap in 59 seconds, independent of scroll direction or mouse hover.
  const travelled=t/59;
  for(let i=0;i<badgeCount;i++){
    const turn=(i+.45)/badgeCount+travelled;
    const lap=Math.floor(turn);
    const phase=turn-lap;
    const a=Math.PI*.5+phase*tau;
    const slot=(i-lap*badgeCount+marks.length*(lap+1))%marks.length;
    const [id,brand]=marks[slot];
    const node=badges[i];
    if(node.id!==id){
      node.id=id;
      node.el.dataset.tool=brand;
      node.use.setAttribute('href','#'+id);
    }
    const x=50+Math.cos(a)*43.4,y=49.8+Math.sin(a)*40.7;
    const coverage=Math.min(1,Math.min(phase,1-phase)/.019);
    const zoom=.94+.09*Math.sin(a)+.045*Math.sin(t*.6+i*2);
    const style=node.el.style;
    style.left=x.toFixed(3)+'%';
    style.top=y.toFixed(3)+'%';
    style.opacity=(coverage*.98).toFixed(3);
    style.transform='translate(-50%,-50%) rotate('+(Math.cos(a)*5).toFixed(2)+'deg) scale('+zoom.toFixed(3)+')';
  }
}
orbit(0);
function tick(timestamp){
  frame=0;
  if(!visible||document.hidden)return;
  if(timestamp-previous>=1000/33){
    now+=Math.min(.06,(timestamp-previous)/1000)*(reduced?.25:1);
    previous=timestamp;
    dx+=(tx-dx)*.082;dy+=(ty-dy)*.082;
    if(Math.abs(dx-tx)+Math.abs(dy-ty)>.015 || reduced){
      portrait.style.setProperty('--mx',dx.toFixed(2)+'px');
      portrait.style.setProperty('--my',dy.toFixed(2)+'px');
    }
    scrollDepth=reduced?0:Math.min(1,Math.max(0,-home.getBoundingClientRect().top/height));
    moveHero(scrollDepth,dx,dy);
    orbit(now);
    draw();
  }
  frame=requestAnimationFrame(tick);
}
function moveHero(p,x,y){
  home.style.setProperty('--scroll',p.toFixed(4));
  home.style.setProperty('--wind',x.toFixed(1)+'px');
  home.style.setProperty('--lift',y.toFixed(1)+'px');
}
function playWhenVisible(){
  cancelAnimationFrame(frame);
  if(visible&&!document.hidden){
    previous=performance.now();
    frame=requestAnimationFrame(tick);
  }
}
home.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduced)return;
  tx=(e.clientX/width-.5)*22;ty=((e.clientY-home.getBoundingClientRect().top)/height-.5)*16;
});
home.addEventListener('pointerleave',()=>{tx=ty=0});

pref.addEventListener('change',e=>{reduced=e.matches;tx=ty=0});
document.addEventListener('visibilitychange',playWhenVisible);
if('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playWhenVisible()}).observe(home);
if('ResizeObserver' in window){
  const obs=new ResizeObserver(resize);
  obs.observe(home);obs.observe(portrait);obs.observe(stars);
}else addEventListener('resize',resize);
resize();
playWhenVisible();
