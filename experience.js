// The illustration follows the reader without pinning the text or changing the scroll speed.
(() => {
  const scene=document.querySelector('#experience .career');
  const stage=scene.querySelector('.infrastructure');
  const timeline=scene.querySelector('.timeline');
  const chapters=[...timeline.querySelectorAll('article')];
  const glass=stage.querySelector('.crystal');
  const panel=stage.querySelector('#servers');
  const ctx=panel.getContext('2d');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-width: 760px)');
  const bar=document.querySelector('header');
  const clamp=n=>Math.max(0,Math.min(1,n));
  const full=Math.PI*2;
  function ease(t){const s=clamp(t);return s*s*(3-2*s)}
  const between=(value,a,b)=>ease((value-a)/(b-a));
  let reduced=motion.matches,visible=true,frame=0,last=0,time=0,ratio=1;
  let cursorX=0,cursorY=0,cameraX=0,cameraY=0;
  let progress=0,destination=0,enter=1,phase=-1;

  function measure(){
    const box=scene.getBoundingClientRect(),nav=bar.offsetHeight;
    const offset=nav-box.top;
    const distance=narrow.matches ? stage.clientHeight*.70 : Math.min(367,box.height*.54);
    destination=reduced?0:clamp((offset+16)/distance);
    enter=reduced?1:between(innerHeight-box.top,0,innerHeight*.75);
    // Keep the whole network below the header before it scrolls out of view.
    const bounds=stage.getBoundingClientRect();
    const space=(bounds.bottom-nav)/Math.max(1,bounds.height);
    const fit=reduced||narrow.matches ? 1 : Math.min(1,Math.max(.595,space/.884));
    stage.style.setProperty('--fit',fit.toFixed(4));
    const list=timeline.getBoundingClientRect();
    const pct=narrow.matches ? clamp((innerHeight*.42-list.top)/(list.height*.69)) : destination;
    timeline.style.setProperty('--read',reduced?1:pct.toFixed(3));
    const selected=chapters.findIndex(entry=>entry.querySelector('details').open);
    if(selected>=0)destination=[0,.48,1][selected];
    const next=selected>=0?selected:reduced||(narrow.matches&&bounds.bottom>nav+20)?-1:pct<.27?0:pct<.73?1:2;
    if(next!==phase){
      chapters.forEach((entry,i)=>entry.classList.toggle('current',i===next));
      phase=next;
    }
  }
  function size(){
    const side=Math.min(1600,Math.ceil(panel.clientWidth*Math.min(devicePixelRatio||1,2)));
    if(panel.width!==side){panel.width=panel.height=side}
    ratio=side/700;
    measure();
    progress=destination;
    paint();
  }
  scene.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||reduced)return;
    const rect=scene.getBoundingClientRect();
    cursorX=((e.clientX-rect.left)/rect.width-.5)*.8;
    cursorY=((e.clientY-rect.top)/rect.height-.5)*.72;
  });
  scene.addEventListener('pointerleave',()=>{cursorX=cursorY=0});
  const at=(a,b,k)=>a+(b-a)*k;
  function line(points,stroke,width=1,fill='',closed=false){
    ctx.beginPath();
    points.forEach(([x,y],i)=>i===0?ctx.moveTo(x,y):ctx.lineTo(x,y));
    if(closed)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
  }
  function fade(x,y,w,h,start,end){
    const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,start);g.addColorStop(1,end);return g;
  }
  function led(x,y,color,size,blur=10){
    ctx.save();ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=blur*ratio;
    ctx.beginPath();ctx.arc(x,y,size,0,full);ctx.fill();ctx.restore();
  }
  function glowField(x,y,r,c){
    const light=ctx.createRadialGradient(x,y,1,x,y,r);
    light.addColorStop(0,c);light.addColorStop(1,'rgba(16,82,198,0)');
    ctx.fillStyle=light;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function paint(){
    if(!ratio)return;
    const t=reduced?0:time;
    const joining=between(progress,.12,.38);
    const monitoring=between(progress,.59,.86);
    const net=joining-monitoring;
    const ascent=1-enter;
    const spin=.654+Math.sin(t*.35)*.046+cameraX*.27+joining*.226+monitoring*.31-ascent*.37;
    const cs=Math.cos(spin),sn=Math.sin(spin);
    const angle=.413+cameraY*.12+net*.077;
    const originX=350+cameraX*18;
    const originY=425+ascent*60-net*29-monitoring*34;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,700,700);
    ctx.save();
    ctx.lineCap='round';ctx.lineJoin='round';
    function project(x,z,h=0){
      return [originX+x*cs-z*sn,originY+(x*sn+z*cs)*angle-h];
    }
    // Front edges and front faces of a layered, projected server enclosure.
    function server(x,z,h,size,thickness,top=false,mini=false){
      const r=size;
      const points=[[r,-r],[r,r],[-r,r],[-r,-r]];
      const upper=points.map(([a,b])=>project(x+a,z+b,h));
      const lower=points.map(([a,b])=>project(x+a,z+b,h-thickness));
      const [cx,cy]=project(x,z,h);
      for(let j=0;j<2;j++){
        const next=j+1,A=upper[j],B=upper[next];
        line([A,B,lower[next],lower[j]],'#4274b3',.85,fade(A[0],A[1],B[0]-A[0],B[1]-A[1],j?'#102852':'#17396a',j?'#061329':'#04142b'),true);
        const dot=(k,depth=.55)=>[at(A[0],B[0],k),at(A[1],B[1],k)+depth*thickness];
        line([dot(.015,.91),dot(.98,.91)],'#498cfca1',1);
        if(!mini){
          for(let i=0;i<11;i++)line([dot(.37+i*.037,.34),dot(.37+i*.037,.64)],'#010a1b',2);
          for(let i=0;i<3;i++)led(...dot(.1+i*.05),i===0?'#b8f3ff':'#3e89ec',1.65,5);
        }else led(...dot(.25),'#8fdfff',1.6,4);
      }
      const surface=ctx.createLinearGradient(cx-r,cy-r/2,cx+r,cy+r/2);
      surface.addColorStop(0,'#235597');surface.addColorStop(.45,'#0c2246');surface.addColorStop(1,'#071836');
      line(upper,'#72aef2',1.35,surface,true);
      const inset=k=>points.map(([a,b])=>project(x+a*k,z+b*k,h+.6));
      line(inset(.89),'#76c3ff73',.78,undefined,true);
      if(top){
        for(let r=0;r<3;r++){
          ctx.beginPath();ctx.ellipse(cx,cy,24+r*16,(24+r*16)*angle,0,0,full);
          ctx.strokeStyle=['#bfeaff','#5aabff','#4e97ee80'][r];ctx.lineWidth=1.2;ctx.stroke();
        }
        glowField(cx,cy,84,'#2987fa88');
        led(cx,cy,'#c5efff',3);
      }
    }
    // Draw orbital traces, depth cues and the four office connections.
    ctx.globalAlpha=.18+.72*enter;
    glowField(originX,originY,252,'#0d3c8c6f');
    for(let n=0;n<3;n++){
      const radius=202+n*54+net*26;
      ctx.beginPath();
      ctx.setLineDash(n===1?[2,6]:[]);
      ctx.ellipse(originX,originY+55,radius,radius*angle,0,0,full);
      ctx.strokeStyle=n===1?'#77b4ff58':'#4396ef32';ctx.lineWidth=1;ctx.stroke();
      ctx.setLineDash([]);
      for(let i=0;i<3;i++){
        const a=t*.17*(n===1?-1:1)+n*.48+i*2.094+progress*1.7;
        led(originX+radius*Math.cos(a),originY+55+radius*angle*Math.sin(a),'#6aacf8',1.5,5);
      }
    }
    const radius=100+net*143;
    const offices=Array.from({length:4},(_,i)=>{
      const a=i*Math.PI/2+spin-Math.PI/4+.14;
      return {x:radius*Math.sin(a),z:radius*Math.cos(a),i};
    });
    const locations=offices.map(o=>({...o,screen:project(o.x,o.z,-16)})).sort((a,b)=>a.screen[1]-b.screen[1]);
    function office({x,z,screen,i}){
      ctx.save();ctx.globalAlpha=between(net,.29,1);
      const [ox,oy]=screen;
      const a=project(0,0,35),b=project(x*.58,z*.58,35),c=project(x*.58,z*.58,-16);
      line([a,b,c,screen],'#65abff96',1.3);
      ctx.save();ctx.setLineDash([16,200]);ctx.lineDashOffset=-(t*88+i*56)%216;
      line([a,b,c,screen],'#cbf9ff',2.4);
      ctx.restore();
      server(x,z,-20,28,13,false,true);
      server(x,z,-2,28,13,false,true);
      led(ox,oy-24,'#81e8ff',3.3);
      ctx.fillStyle='#c0e2ff';ctx.textAlign='center';ctx.font=ratio<1.25||narrow.matches?'700 25px DM, sans-serif':'700 19px DM, sans-serif';
      ctx.fillText('Branch '+(i+1),ox,oy+59);ctx.restore();
    }
    if(net>.01)locations.slice(0,2).forEach(office);
    const r=109-43*net-19*monitoring;
    const spread=36+15*(1-joining)+ascent*26;
    const topHeight=73-net*26-monitoring*15;
    for(let i=2;i>=0;i--)server(0,0,topHeight-i*spread,r,23,i===0);
    const cloudSize=321-(net*69+monitoring*49)+ascent*24;
    const cloudY=originY-topHeight-cloudSize*.65-49-net*31+ascent*-20+cameraY*22;
    glass.style.width=(cloudSize/7).toFixed(3)+'%';
    glass.style.left=((originX-cloudSize/2+cameraX*48)/7).toFixed(3)+'%';
    glass.style.top=(cloudY/7).toFixed(3)+'%';
    const targetY=cloudY+cloudSize*.55;
    const center=originY-topHeight;
    for(let i=-2;i<=2;i++){
      const x=originX+i*16;
      const endX=x+cameraX*44;
      line([[x,center],[endX,targetY]],'#5eb5ff49',1.1);
      const k=(t*.48+.17*(i+2))%1;
      led(at(x,endX,k),at(center,targetY,k),'#9fddff',1.9);
    }
    if(net>.01)locations.slice(2).forEach(office);
    // Illustrative monitoring trace, with no invented production measurements.
    if(monitoring>.01){
      ctx.globalAlpha=monitoring;
      const top=486+(1-monitoring)*112, x=originX-204;
      ctx.translate(originX,top);
      ctx.scale(1.17,1.17);
      ctx.translate(-originX,-top);
      ctx.beginPath();ctx.roundRect(x,top,408,134,18);
      ctx.fillStyle=fade(x,top,0,134,'#0e254ae8','#040d1ed9');ctx.fill();ctx.strokeStyle='#9fcdff70';ctx.lineWidth=1.3;ctx.stroke();
      ctx.font='700 22px DM, sans-serif';ctx.fillStyle='#a9cffa';ctx.fillText('CloudWatch',x+22,top+32);
      ctx.fillStyle='#b3c8e3';ctx.textAlign='right';ctx.fillText('Simulation',x+385,top+32);
      for(let j=0;j<4;j++)line([[x+22,top+48+j*21],[x+386,top+48+j*21]],'#6092cf30',1);
      const wave=Array.from({length:81},(_,n)=>{
        const v=n*.31+t*.79;
        return [x+22+n*4.5,top+85-9*Math.sin(v)-4*Math.sin(v*2.4)-26*Math.pow(Math.max(0,Math.sin(v*.57)),12)];
      });
      const lineCount=Math.max(1,Math.ceil(monitoring*wave.length));
      const graph=wave.slice(0,lineCount);
      line([...graph,[graph.at(-1)[0],top+115],[x+22,top+115]],null,0,fade(x,top+42,0,78,'#37b9ff77','#276eec01'),true);
      line(graph,'#7ad5ff',2.3);
      led(...graph.at(-1),'#b5f7ff',3.4);
    }
    ctx.restore();
  }
  function animate(ms){
    if(!visible||reduced||document.hidden)return;
    if(ms-last>=1000/32){
      const dt=Math.min(.065,(ms-last)/1000);
      last=ms; time+=dt;
      const blend=1-Math.exp(-dt*8);
      progress+=(destination-progress)*blend;
      cameraX+=(cursorX-cameraX)*blend;
      cameraY+=(cursorY-cameraY)*blend;
      paint();
    }
    frame=requestAnimationFrame(animate);
  }
  function resume(){
    cancelAnimationFrame(frame);
    if(reduced){
      cursorX=cursorY=cameraX=cameraY=0;
      progress=destination;paint();
    }else if(visible&&!document.hidden){
      last=performance.now();
      frame=requestAnimationFrame(animate);
    }
  }
  for(const item of chapters) item.querySelector('details').addEventListener('toggle',()=>{
    measure();
    if(reduced){progress=destination;paint()}
  });
  let pending=false;
  window.addEventListener('scroll',()=>{
    if(!pending&&visible){
      pending=true;
      requestAnimationFrame(()=>{pending=false;measure()});
    }
  },{passive:true});
  window.addEventListener('resize',size);
  if('ResizeObserver' in window)new ResizeObserver(size).observe(stage);
  document.fonts.ready.then(size);
  document.addEventListener('visibilitychange',resume);
  motion.addEventListener('change',e=>{reduced=e.matches;size();resume()});
  if('IntersectionObserver' in window)new IntersectionObserver(([item])=>{
    visible=item.isIntersecting;
    if(visible)size();
    resume();
  },{rootMargin:'80px'}).observe(scene);
  size();resume();
})();
