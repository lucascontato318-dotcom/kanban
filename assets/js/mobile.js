'use strict';
(() => {
  const board = $('board');
  const compact = matchMedia('(max-width: 735px)');
  let sizeObserver, drag, suppressClick = 0;

  function go(lanes, index) {
    const col = lanes.children[index];
    if (!col) return;
    lanes.scrollTo({
      left: col.offsetLeft - lanes.firstElementChild.offsetLeft,
      behavior: state.priorityMotion===false || reduceMotion.matches ? 'instant' : 'smooth'
    });
  }

  const defaultAdd = $('newTask').onclick;
  $('newTask').onclick = () => {
    const col = board.querySelector('.stages [aria-current=true]');
    if (compact.matches && col && !board.classList.contains('hidden')) {
      openTask(current().id, null, col.dataset.id);
    } else defaultAdd();
  };

  function setup() {
    if (!board.querySelector(".lanes")) sizeObserver?.disconnect();
    cancel();
    const lanes = board.querySelector('.lanes');
    if (!lanes || lanes.previousElementSibling?.classList.contains('stage-row')) return;
    const strip = document.createElement('div');
    strip.className = 'stage-row';
    const edit = document.createElement('button');
    edit.type='button';
    edit.className='icon stage-edit';
    edit.innerHTML=icon('more');
    const stages = document.createElement('nav');
    stages.className = 'stages';
    stages.ariaLabel = 'Etapas do quadro';
    const cols = Array.from(lanes.children);
    cols.forEach((col, i) => {
      const tab = document.createElement('button');
      tab.dataset.id = col.dataset.column;
      tab.type = 'button';
      const title=col.getAttribute('aria-label');
      const short=new Map([['Em andamento','Fazendo'],['Em revisão','Revisão'],['Concluído','Feito']]).get(title);
      if(short){
        const full=document.createElement('span');
        full.className='full-title';
        full.textContent=title;
        const brief=document.createElement('span');
        brief.className='short-title';
        brief.textContent=short;
        tab.append(full,brief);
        tab.title=title;
      }else tab.textContent=title;
      const count = document.createElement('span');
      count.className='stage-count';
      count.textContent = col.querySelector('.count').textContent;
      tab.append(count);
      tab.style.setProperty('--tone', col.querySelector('.status-symbol').style.color);
      tab.onclick = () => go(lanes, i);
      stages.append(tab);
    });
    strip.append(stages,edit);
    lanes.before(strip);
    if (board.querySelector('.lanes') !== lanes) return;
    let selected = -1;
    function mark() {
      const stride = cols[1] ? cols[1].offsetLeft - cols[0].offsetLeft : 0;
      const n = stride ? Math.round(lanes.scrollLeft / stride) : 0;
      if (!compact.matches || selected === n || !cols[n]) return;
      selected = n;
      const active = stages.children[n];
      edit.dataset.editColumn=active.dataset.id;
      edit.setAttribute('aria-label','Editar coluna '+cols[n].getAttribute('aria-label'));
      for (const t of stages.children) t.setAttribute('aria-current', String(t === active));
      stages.scrollTo({left: active.offsetLeft + (active.offsetWidth - stages.clientWidth)/2,
        behavior: state.priorityMotion===false || reduceMotion.matches ? 'instant' : 'smooth'});
    }
    lanes.addEventListener('scroll', mark, {passive:true});
    sizeObserver?.disconnect();
    sizeObserver = new ResizeObserver(mark);
    sizeObserver.observe(lanes);
    mark();
  }
  const observer = new MutationObserver(setup);
  observer.observe(board, {childList:true});
  setup();

  function cancel() {
    if (!drag) return;
    clearTimeout(drag.hold);
    cancelAnimationFrame(drag.frame);
    drag.ghost?.remove();
    drag.card.classList.remove('picked');
    drag.lanes.querySelectorAll('.landing,.insert-before').forEach(el=>el.classList.remove('landing','insert-before'));
    if (drag.ghost) suppressClick = performance.now() + 450;
    drag = null;
  }
  function track(now) {
    const d = drag;
    if (!d || !d.card.isConnected || document.hidden || document.querySelector('dialog[open]')) return cancel();
    const {x,y,lanes} = d;
    const rect = lanes.getBoundingClientRect();
    const direction = x > rect.right - 48 ? 1 : x < rect.left + 48 ? -1 : 0;
    if (direction !== d.direction) {
      d.next = now + 190;
      d.direction = direction;
    }
    if (direction && now >= d.next && lanes.children[d.index+direction]) {
      d.index += direction;
      go(lanes, d.index);
      d.next = now + 720;
    }
    if (y > innerHeight-68 && rect.bottom > innerHeight) window.scrollBy(0, 9);
    if (y < 80 && rect.top < 0) window.scrollBy(0, -9);
    const col = lanes.children[d.index];
    if (col !== d.col) {
      d.col?.classList.remove('landing');
      col.classList.add('landing');
      d.col = col;
      d.caption.textContent = col.getAttribute('aria-label');
    }
    const before = [...col.querySelectorAll('.task')].find(el=>{
      const r = el.getBoundingClientRect();
      return el !== d.card && y < r.top + r.height/2;
    });
    if (d.before !== before) {
      d.before?.classList.remove('insert-before');
      before?.classList.add('insert-before');
      d.before = before;
    }
    const left = Math.max(10, Math.min(innerWidth - d.ghost.offsetWidth - 10, x - d.ghost.offsetWidth/2));
    d.ghost.style.transform = 'translate3d('+left+'px,'+Math.max(8,y-100)+'px,0) rotate(-2deg)';
    d.frame = requestAnimationFrame(track);
  }
  board.addEventListener('touchstart', e=>{
    cancel();
    const card = e.target.closest('.lanes .task');
    if (!card || e.target.closest('.task-controls') || !compact.matches || e.touches.length !== 1) return;
    const lanes = card.closest('.lanes');
    const d = drag = {card,lanes,x:e.touches[0].clientX,y:e.touches[0].clientY,
      index:[...lanes.children].indexOf(card.closest('.column'))};
    d.hold = setTimeout(()=>{
      d.ghost = document.createElement('div');
      d.ghost.className = 'lifted-card';
      d.caption = document.createElement('small');
      const title = document.createElement('strong');
      title.textContent = card.querySelector('h3').textContent;
      d.ghost.append(d.caption,title);
      document.body.append(d.ghost);
      card.classList.add('picked');
      track(performance.now());
    },320);
  }, {passive:true});
  board.addEventListener('touchmove', e=>{
    if (!drag) return;
    if (e.touches.length !== 1) return cancel();
    const {clientX:x,clientY:y} = e.touches[0];
    if (!drag.ghost) {
      if (Math.hypot(x-drag.x,y-drag.y)>8) cancel();
      return;
    }
    if (e.cancelable) e.preventDefault();
    drag.x=x;
    drag.y=y;
    drag.moved=true;
  },{passive:false});
  board.addEventListener('touchend', e=>{
    const d = drag;
    if (!d?.ghost) return cancel();
    if (e.cancelable) e.preventDefault();
    cancel();
    if (!d.moved || !d.col?.isConnected || d.y < d.lanes.getBoundingClientRect().top-58) return;
    const b=current(), task=b.tasks.find(t=>t.id===d.card.dataset.task);
    if (!task || b.id!==d.card.dataset.b) return;
    const dest=d.col.dataset.column;
    const target=d.before?.dataset.task;
    if (task.column===dest && d.card.nextElementSibling?.dataset.task===target) return;
    b.tasks.splice(b.tasks.indexOf(task),1);
    task.column=dest;
    const pos=b.tasks.findIndex(t=>t.id===target);
    b.tasks.splice(pos<0?b.tasks.length:pos,0,task);
    const offset=d.col.offsetLeft-d.lanes.firstElementChild.offsetLeft;
    commit();
    board.querySelector('.lanes').scrollLeft=offset;
    flashTask(task.id);
    notify('Movida para '+d.caption.textContent);
  },{passive:false});
  board.addEventListener('touchcancel',cancel);
  window.addEventListener('blur',cancel);
  window.addEventListener('resize',cancel);
  window.addEventListener('click',e=>{
    if (performance.now()<suppressClick && e.target.closest('.lanes')) {
      e.preventDefault(); e.stopImmediatePropagation(); suppressClick=0;
    }
  },true);
  for(const type of ['contextmenu','dragstart']) board.addEventListener(type,e=>{
    if(drag && e.target.closest('.task')) { e.preventDefault(); e.stopImmediatePropagation(); }
  },true);
})();
