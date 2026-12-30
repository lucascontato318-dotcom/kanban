'use strict';
(() => {
  const wrap = document.querySelector('.filter-wrap');
  const pane = $('filterPane');
  const toggle = $('filterToggle');
  function filters(open) {
    pane.classList.toggle('hidden', !open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.onclick = () => filters(pane.classList.contains('hidden'));
  $('dismissFilters').onclick = () => { filters(false); toggle.focus(); };
  document.addEventListener('click', e => { if (!wrap.contains(e.target)) filters(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !pane.classList.contains('hidden')) {
      filters(false);
      toggle.focus();
    }
  });
  $('filterFeedback').onclick = e => {
    const id = e.target.closest('[data-clear]')?.dataset.clear;
    if (!id) return;
    if (id === 'all') $('clearFilters').click();
    else { $(id).value=''; render(); }
    toggle.focus();
  };
  $('foldSide').onclick = () => {
    const folded = document.querySelector('.shell').classList.toggle('folded');
    $('foldSide').setAttribute('aria-expanded', String(!folded));
    $('foldSide').title = folded ? 'Expandir menu' : 'Recolher menu';
    $('foldSide').setAttribute('aria-label', $('foldSide').title);
  };
  $('closeMenu').onclick = () => { $('sidebar').classList.remove('open'); $('menuBtn').focus(); };
  const previous = new Map();
  $('board').addEventListener('click', e => {
    const button=e.target.closest('[data-complete]');
    if(!button)return;
    e.stopImmediatePropagation();
    const b=current(), t=b.tasks.find(item=>item.id===button.dataset.complete);
    if(!t||isTrash(b,t))return;
    const done=isDone(b,t);
    const options=b.columns.filter(c=>!c.trash&&c.done!==done);
    const key=JSON.stringify([b.id,t.id]);
    const destination=(done&&options.find(c=>c.id===previous.get(key)))||options[0];
    if(!destination)return;
    if(done)previous.delete(key);else previous.set(key,t.column);
    t.column=destination.id;
    commit();
    flashTask(t.id);
    notify(done?'Tarefa reaberta em '+destination.name:'Tarefa concluída');
    if(e.detail===0){
      const newButton=Array.from($('board').querySelectorAll('[data-complete]')).find(el=>el.dataset.complete===t.id);
      (newButton||$('newTask')).focus();
    }
  },true);
  const hero=document.querySelector('.hero');
  const noMotion=matchMedia('(prefers-reduced-motion: reduce)');
  hero.addEventListener('pointermove', e=>{
    if(e.pointerType!=='mouse'||noMotion.matches||state.priorityMotion===false)return;
    const rect=hero.getBoundingClientRect();
    hero.style.setProperty('--drift', (0.5-(e.clientX-rect.left)/rect.width)*10+'px');
  });
  hero.addEventListener('pointerleave',()=>hero.style.removeProperty('--drift'));
  $('nameForm').addEventListener('submit',()=>{
    if(nameAction?.kind==='new-column'&&!$('nameDialog').open){
      const lanes=document.querySelector('.lanes');
      lanes?.scrollTo({left:lanes.scrollWidth,behavior:noMotion.matches||state.priorityMotion===false?'instant':'smooth'});
    }
  });
})();
