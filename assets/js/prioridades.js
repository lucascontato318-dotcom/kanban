'use strict';
(() => {
  const menu=$('cardMenu');
  const sheet=matchMedia('(max-width: 600px)');
  let selected=null;
  $('desktopMotion').onclick=$('motionToggle').onclick=()=>{
    state.priorityMotion=state.priorityMotion===false;
    refreshMotionSetting();
    save();
    if(state.priorityMotion && matchMedia('(prefers-reduced-motion: reduce)').matches){
      notify('O sistema está com a opção de reduzir movimento ativa.');
    }
  };
  $('taskPriority').addEventListener('change',refreshPriorityPreview);
  $('taskMotion').addEventListener('change',refreshPriorityPreview);

  function positionMenu(){
    if(!selected||!menu.open)return;
    if(sheet.matches){
      menu.style.removeProperty('left');
      menu.style.removeProperty('top');
      return;
    }
    const anchor=selected.trigger.getBoundingClientRect();
    const gap=8, edge=12;
    const x=Math.max(edge,Math.min(anchor.right-menu.offsetWidth,innerWidth-menu.offsetWidth-edge));
    const fits=anchor.bottom+gap+menu.offsetHeight<=innerHeight-edge;
    const y=fits?anchor.bottom+gap:Math.max(edge,anchor.top-menu.offsetHeight-gap);
    menu.style.left=x+'px';
    menu.style.top=y+'px';
    menu.style.transformOrigin=fits?'top right':'bottom right';
  }
  function showMenu(event){
    const trigger=event.target.closest('.card-options');
    if(!trigger)return;
    event.stopImmediatePropagation();
    const item=trigger.closest('[data-task]');
    const board=availableBoards().find(b=>b.id===item.dataset.b);
    const task=board?.tasks.find(t=>t.id===item.dataset.task);
    if(!task||isTrash(board,task))return;
    selected={board,task,trigger};
    $('cardMenuTitle').textContent=task.title;
    $('menuMotion').setAttribute('aria-checked',String(task.animatePriority!==false));
    updateMotionHint($('menuMotionHint'));
    menu.showModal();
    positionMenu();
  }
  for(const parent of [$('board'),$('list')])parent.addEventListener('click',showMenu,true);
  window.addEventListener('resize',positionMenu);
  menu.addEventListener('click',event=>{
    if(event.target===menu)menu.close();
  });
  menu.addEventListener('close',()=>{if(!menu.open)selected=null});
  $('menuCancel').onclick=()=>menu.close();
  $('menuEdit').onclick=()=>{
    const {board,task}=selected;
    menu.close();
    openTask(board.id,task.id);
  };
  $('menuMotion').onclick=()=>{
    const {task,trigger}=selected;
    if(task.animatePriority===false)delete task.animatePriority;
    else task.animatePriority=false;
    $('menuMotion').setAttribute('aria-checked',String(task.animatePriority!==false));
    trigger.closest('[data-task]').querySelector('.priority').classList.toggle('motion-paused',task.animatePriority===false);
    save();
  };
  $('menuTrash').onclick=()=>{
    const {board,task,trigger}=selected;
    const row=trigger.closest('[data-task]');
    const next=(row.nextElementSibling||row.previousElementSibling)?.dataset.task;
    const container=trigger.closest('#board,#list');
    menu.close();
    moveToTrash(board,task);
    commit();
    const target=[...container.querySelectorAll('[data-task]')].find(el=>el.dataset.task===next);
    (target?.querySelector('.card-options')||$('newTask')).focus({preventScroll:true});
    notify('Tarefa movida para a lixeira');
  };
})();
