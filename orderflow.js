// Visual replay of the offline lab. The portfolio makes no AWS requests.
(() => {
  const button=document.querySelector('#case-toggle');
  const info=document.querySelector('#case-body');
  button.addEventListener('click',()=>{
    info.hidden=!info.hidden;
    button.setAttribute('aria-expanded', String(!info.hidden));
    button.textContent=info.hidden?'View case study':'Hide case study';
    if(!info.hidden && info.getBoundingClientRect().bottom>innerHeight){
      button.scrollIntoView({block:'start'});
    }
  });
  const map=document.querySelector('.flow-map');
  const start=document.querySelector('#run-flow');
  const output=document.querySelector('#flow-result');
  const nodes=[...map.querySelectorAll('[data-step]')];
  const steps=[
    ['api intake sqs','SQS accepts the order. Intake returns HTTP 202.'],
    ['worker','The first write times out. Only this order needs a retry.','error'],
    ['sqs worker','SQS delivers the failed order again.','retry'],
    ['worker db','The worker records the order in DynamoDB.'],
    ['db status','A duplicate was ignored. Status returns one order.','done']
  ];
  let timer;
  function display(i) {
    const [keys,description,state]=steps[i];
    map.dataset.state=state||'busy';
    for (const node of nodes)node.classList.toggle('lit',keys.split(' ').includes(node.dataset.step));
    output.textContent=description;
    if(i<steps.length-1){
      timer=setTimeout(()=>display(i+1),1650);
    }else{
      start.disabled=false;
      start.textContent='Replay retry';
    }
  }
  start.onclick=()=>{
    clearTimeout(timer);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){
      display(steps.length-1);
      output.textContent='The first write timed out. A retry stored one order and a duplicate was ignored.';
    }else{
      start.disabled=true;
      start.textContent='Running…';
      display(0);
    }
  };
})();
