'use strict';
(() => {
  const key='flow.focus.v1';
  const modes={
    focus:{seconds:1500,label:'Foco',end:'Foco concluído'},
    rest:{seconds:300,label:'Pausa',end:'Pausa encerrada'}
  };
  const title=document.title, card=$('focusCard'), start=$('focusStart');
  const buttons=card.querySelectorAll('[data-mode]');
  let mode='focus', seconds=modes.focus.seconds, deadline=0, timer;
  // Session-only. No task details or timer data are sent to GitHub.
  try {
    const saved=JSON.parse(sessionStorage.getItem(key));
    if(saved && Object.hasOwn(modes,saved.mode) && Number.isInteger(saved.seconds)
       && saved.seconds>=0 && saved.seconds<=modes[saved.mode].seconds
       && Number.isSafeInteger(saved.deadline) && saved.deadline>=0){
      ({mode,seconds,deadline}=saved);
    }
  }catch{}
  function save(){
    try{sessionStorage.setItem(key,JSON.stringify({mode,seconds,deadline}));}catch{}
  }
  function paint(){
    const total=modes[mode].seconds;
    const text=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
    $('focusTime').textContent=text;
    $('focusLevel').style.transform='scaleX('+(seconds/total)+')';
    document.title=seconds===0 ? modes[mode].end+' · Flow'
      : deadline || seconds<total ? text+' · '+modes[mode].label+' — Flow' : title;
    const action=deadline?'Pausar':seconds===0?'Repetir':seconds<total?'Continuar':'Iniciar';
    if(start.title!==action){
      start.title=action;
      start.setAttribute('aria-label',action+' temporizador');
      start.innerHTML=icon(deadline?'pauseTimer':'playTimer');
    }
    card.classList.toggle('running',!!deadline);
    $('focusReset').disabled=!deadline && seconds===total;
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
  }
  function update(){
    clearTimeout(timer);
    if(deadline){
      const left=deadline-Date.now();
      seconds=Math.max(0,Math.min(modes[mode].seconds,Math.ceil(left/1000)));
      if(seconds){
        timer=setTimeout(update,Math.min(1000,Math.max(25,left-(seconds-1)*1000)));
      }else{
        deadline=0;
        save();
        notify(mode==='focus'?'Foco concluído! Hora de uma pausa.':'Pausa encerrada. Tudo pronto para voltar.');
      }
    }
    paint();
  }
  function reset(next){
    mode=next;
    deadline=0;
    seconds=modes[mode].seconds;
    save();
    update();
  }
  start.onclick=()=>{
    if(deadline){
      update();
      deadline=0;
    }else{
      if(!seconds)seconds=modes[mode].seconds;
      deadline=Date.now()+seconds*1000;
    }
    save();
    update();
  };
  $('focusReset').onclick=()=>reset(mode);
  for(const button of buttons)button.onclick=()=>{
    if(button.dataset.mode!==mode)reset(button.dataset.mode);
  };
  document.addEventListener('visibilitychange',update);
  window.addEventListener('pageshow',update);
  update();
})();
