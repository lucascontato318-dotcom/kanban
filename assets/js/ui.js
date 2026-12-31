'use strict';

const iconPaths = {
  playTimer:'<path d="M7 4.7q0-1.6 1.5-.8l12 7.2q1.4.9 0 1.8l-12 7.2q-1.5.8-1.5-.8z" fill="currentColor" stroke="none"/>',
  pauseTimer:'<path d="M8 5v14m8-14v14" stroke-width="4" stroke-linecap="round"/>',
  lock:'<rect x="4.5" y="10" width="15" height="11" rx="3"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 14.5v2"/>',
  unlocked:'<rect x="4.5" y="10" width="15" height="11" rx="3"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0M12 14.5v2"/>',
  sliders:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  panel:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 4v16"/>',
  pencil:'<path d="M14 5l5 5M4 20l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15z"/>',
  pending:'<circle cx="12" cy="12" r="9"/>',
  progress:'<circle cx="12" cy="12" r="9"/><path d="M12 6a6 6 0 0 1 0 12z" fill="currentColor" stroke="none"/>',
  review:'<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/>',
  saved:'<path d="M6 18a5 5 0 0 1-1-9.9A7 7 0 0 1 18.5 9 4.6 4.6 0 0 1 18 18M9 15l2.5 2.5L16 13"/>',
  sparkles:'<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4ZM20 2v4M18 4h4"/>',
  board:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16M15 4v16"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  workspace:'<rect x="4" y="6" width="16" height="15" rx="3"/><path d="M9 6V3h6v3M4 11h16M10 11v3h4v-3"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20.5 13.1A9 9 0 0 1 10.9 3.5a9 9 0 1 0 9.6 9.6Z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  upload:'<path d="M12 15V3m-4 4 4-4 4 4M4 16v4h16v-4"/>',
  check:'<path d="m6 12 4 4 8-8"/>',
  complete:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  circle:'<circle cx="12" cy="12" r="9"/><path d="M12 3v4"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m9 3-.7 2.3-2.2 1L4 5.8 2.5 8.4 4 10.2v2.6l-1.5 1.8L4 17.2l2.1-.5 2.2 1L9 20h3l.7-2.3 2.2-1 2.1.5 1.5-2.6-1.5-1.8v-2.6l1.5-1.8L17 5.8l-2.1.5-2.2-1L12 3Z" transform="translate(1.5 .5)"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  reset:'<path d="M3 9a9 9 0 1 1 .3 7M3 3v6h6"/>',
  more:'<circle cx="5" cy="12" r=".8"/><circle cx="12" cy="12" r=".8"/><circle cx="19" cy="12" r=".8"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 11h18"/>',
  checklist:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7 12 3 3 7-7"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>',
  arrow:'<path d="m9 5 7 7-7 7"/>',
  move:'<path d="M12 3v18M3 12h18m-12-6 3-3 3 3m-6 12 3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  inbox:'<path d="m3 14 3-9h12l3 9v6H3Zm0 0h5l2 3h4l2-3h5"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>'
};
function icon(name){return `<svg class="svg-icon" viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name]||iconPaths.circle}</svg>`;}
document.querySelectorAll('[data-icon]').forEach(el=>{el.outerHTML=icon(el.dataset.icon);});
document.querySelectorAll('[data-close]').forEach(el=>{if(el.classList.contains('icon'))el.innerHTML=icon('close');});
let trashOpen=false;

function shortDate(d){
  if(!d)return 'Sem prazo';
  if(d===today())return 'Hoje';
  if(d===afterDays(1))return 'Amanhã';
  const [year,month,day]=d.split('-');
  const months=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  return Number(day)+' '+months[Number(month)-1]+(year===today().slice(0,4)?'':' '+year);
}

function actionButton(t){
  return `<button type="button" class="icon card-options" aria-label="Opções de ${esc(t.title)}" aria-haspopup="dialog" aria-controls="cardMenu" title="Opções da tarefa">${icon('more')}</button>`;
}

function priorityBadge(t){
  return `<span class="priority p-${esc(t.priority)}${t.animatePriority===false?' motion-paused':''}">${priorityArt(t.priority)}${priorityNames[t.priority]||'Média'}</span>`;
}

function card(b,t){
  const checked=t.checklist.filter(c=>c.done).length;
  const inTrash=isTrash(b,t);
  const tone=({'Planejamento':1,'Desenvolvimento':0,'Organização':3,'Revisão':2})[t.tag] ?? Array.from(t.tag||'Geral').reduce((sum,c)=>sum+c.charCodeAt(0),0)%4;
  const completed=isDone(b,t);
  const toggleAvailable=!inTrash&&b.columns.some(c=>!c.trash&&c.done!==completed);
  const initials=(t.person||'').split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase();
  return `<article class="task ${completed?'finished':''}" draggable="true" tabindex="0" role="group" data-task="${esc(t.id)}" data-b="${esc(b.id)}" aria-label="Editar ${esc(t.title)}">
    <div class="task-top"><span class="tag${t.tag?'':' untagged'}" data-tone="${tone}">${esc(t.tag||'Geral')}</span><div class="task-controls">${toggleAvailable?`<button type="button" class="quick-check icon" data-complete="${esc(t.id)}" title="${completed?'Reabrir':'Concluir'} tarefa" aria-label="${completed?'Reabrir':'Concluir'} ${esc(t.title)}">${icon(completed?'complete':'pending')}</button>`:''}${inTrash?'':actionButton(t)}</div></div>
    <h3><button class="open-card" type="button">${esc(t.title)}</button></h3>${t.desc?`<p class="desc">${esc(t.desc)}</p>`:''}
    ${t.checklist.length?`<div class="task-check-progress" aria-label="${checked} de ${t.checklist.length} subtarefas concluídas"><i style="width:${checked/t.checklist.length*100}%"></i></div>`:''}
    <div class="task-bottom">${priorityBadge(t)}<div class="meta">${t.checklist.length?`<span class="meta-item">${icon('checklist')}${checked}/${t.checklist.length}</span>`:''}${t.due?`<span class="meta-item ${overdue(b,t)?'late':''}" title="${dateLabel(t.due)}">${icon('calendar')}${shortDate(t.due)}</span>`:`<span class="meta-item undated">${icon('calendar')}Sem prazo</span>`}</div></div>
    ${t.person?`<div class="person"><span class="person-avatar" aria-hidden="true">${esc(initials)}</span>${esc(t.person)}</div>`:''}
    ${inTrash?`<div class="trash-actions"><button data-restore="${esc(t.id)}">Restaurar</button><button class="danger" data-purge="${esc(t.id)}">Excluir</button></div>`:''}
  </article>`;
}

function render(){
  refreshMotionSetting();
  appearance.render();
  const b=current();
  document.body.classList.toggle('dark',state.theme==='dark');
  document.querySelector('meta[name="theme-color"]').content=state.theme==='dark'?'#0c121f':'#f5f7fc';
  $('projects').innerHTML=state.boards.map(x=>`<button data-project="${esc(x.id)}" class="${scope==='board'&&x.id===b.id?'active':''}" ${scope==='board'&&x.id===b.id?'aria-current="page"':''}><span class="nav-label">${icon(x.vault?(x.id===b.id&&!b.vault?'unlocked':'lock'):'board')}<span>${esc(x.name)}</span></span>${privacy.opened(x).vault?'<span class="nav-count" aria-label="Bloqueado">•••</span>':'<span class="nav-count">'+activeTasks(privacy.opened(x)).length+'</span>'}</button>`).join('');
  $('totalSide').textContent=all().length;
  for(const [id,s] of [['allTasks','all'],['todayTasks','today'],['lateTasks','late']])$(id).classList.toggle('active',scope===s);
  const title=scope==='board'?b.name:({all:'Todas as tarefas',today:'Para hoje',late:'Atrasadas'})[scope];
  $('crumb').textContent=scope==='board'?b.name:({all:'Todas as tarefas',today:'Para hoje',late:'Atrasadas'})[scope];
  $('boardName').textContent=title;
  $('boardSettings').classList.toggle('hidden',scope!=='board');
  const allRows=all();
  $('todayCount').textContent=allRows.filter(({b,t})=>t.due===today()&&!isDone(b,t)).length;
  $('lateCount').textContent=allRows.filter(({b,t})=>overdue(b,t)).length;
  if(privacy.showGate(b))return;
  const r=rows(),n=r.length,done=r.filter(({b,t})=>isDone(b,t)).length,perc=n?Math.round(done/n*100):0;
  const scoped=scope==='today'||scope==='late';
  $('stats').classList.toggle('hidden',scoped);
  $('boardSubtitle').textContent=scoped ? (n===1?'1 tarefa pendente':n+' tarefas pendentes') :
    n===0?'Crie sua primeira tarefa para começar.':done+' de '+n+(n===1?' tarefa concluída':' tarefas concluídas');
  updateCompletion(perc, b.id, scope, n);
  const activeFilters=[$('priorityFilter'),$('dueFilter')].filter(el=>el.value);
  $('filterCount').hidden=!activeFilters.length;
  $('filterCount').textContent=activeFilters.length;
  const feedback=$('filterFeedback'),query=$('search').value.trim();
  feedback.classList.toggle('hidden',!query&&!activeFilters.length);
  if(query||activeFilters.length){
    const found=r.filter(({b,t})=>filtered(b,t)).length;
    feedback.innerHTML='<span>'+found+(found===1?' tarefa encontrada':' tarefas encontradas')+'</span>'+
      activeFilters.map(el=>`<button data-clear="${el.id}">${esc(el.selectedOptions[0].textContent)}${icon('close')}</button>`).join('')+
      '<button data-clear="all">Limpar tudo</button>';
  }
  const isKanban=view==='kanban'&&scope==='board';
  $('board').classList.toggle('hidden',!isKanban);$('list').classList.toggle('hidden',isKanban);
  $('kanbanView').disabled=scope!=='board';
  $('kanbanView').classList.toggle('active',isKanban);$('listView').classList.toggle('active',!isKanban);
  $('kanbanView').setAttribute('aria-pressed',String(isKanban));$('listView').setAttribute('aria-pressed',String(!isKanban));
  if(isKanban){
    $('list').replaceChildren();
    const scroll=$('board').dataset.boardId===b.id?($('board').querySelector('.lanes')?.scrollLeft||0):0;
    $('board').dataset.boardId=b.id;
    const trash=b.columns.find(c=>c.trash),trashed=b.tasks.filter(t=>t.column===trash.id),shownTrash=trashed.filter(t=>filtered(b,t));
    $('board').innerHTML='<div class="lanes">'+b.columns.filter(c=>!c.trash).map((c,index)=>{
      const ts=b.tasks.filter(t=>t.column===c.id&&filtered(b,t));
      return `<section class="column" data-column="${esc(c.id)}" style="--column-index:${index}" aria-label="${esc(c.name)}"><header class="column-head"><span class="status-symbol" style="color:${safeColor(c.color)}">${icon(c.done?'complete':index===1?'progress':index===2?'review':'pending')}</span><span class="column-title">${esc(c.name)}</span><span class="count">${ts.length}</span><div class="column-controls"><button class="icon" data-edit-column="${esc(c.id)}" aria-label="Editar coluna ${esc(c.name)}" title="Editar coluna">${icon('more')}</button><button class="icon" data-add-column-task="${esc(c.id)}" title="Adicionar tarefa" aria-label="Adicionar tarefa em ${esc(c.name)}">${icon('plus')}</button></div></header><div class="cards">${ts.length?ts.map(t=>card(b,t)).join(''):`<div class="empty">${emptyScene(query||activeFilters.length,index)}</div>`}</div><button class="add" data-add-column-task="${esc(c.id)}">${icon('plus')}Adicionar tarefa</button></section>`;
    }).join('')+'</div>'+`<div class="board-bottom"><button class="newcol" id="newColumn">${icon('plus')}Nova coluna</button><span class="board-hint">${icon('move')}Arraste os cartões entre as colunas</span><div class="trash" data-column="${esc(trash.id)}"><button id="toggleTrash" class="trash-toggle" aria-expanded="${trashOpen}" aria-controls="trashPanel" title="Abrir lixeira ou arrastar tarefas para cá">${icon('trash')}Lixeira<span class="trash-count">${trashed.length}</span></button></div></div><section class="trash-panel ${trashOpen?'':'hidden'}" id="trashPanel" data-column="${esc(trash.id)}" aria-label="Lixeira"><div class="trash-panel-head"><p>Restaure uma tarefa ou exclua-a definitivamente.</p><button class="danger" id="emptyTrash" ${trashed.length?'':'disabled'}>Esvaziar lixeira</button></div><div class="cards">${shownTrash.length?shownTrash.map(t=>card(b,t)).join(''):'<div class="empty">Nenhuma tarefa na lixeira.</div>'}</div></section>`;
    $('board').querySelector('.lanes').scrollLeft=scroll;
  }else{
    const items=r.filter(({b,t})=>filtered(b,t));
    $('list').innerHTML=`<table><thead><tr><th>Tarefa</th><th>Quadro / Status</th><th>Prioridade</th><th>Prazo</th><th>Responsável</th><th aria-label="Opções"></th></tr></thead><tbody>${items.map(({b,t})=>`<tr tabindex="0" aria-label="Editar ${esc(t.title)}" data-task="${esc(t.id)}" data-b="${esc(b.id)}"><td><strong>${esc(t.title)}</strong><div class="small">${esc(t.tag)}</div></td><td>${esc(b.name)} / ${esc(b.columns.find(c=>c.id===t.column)?.name||'')}</td><td>${priorityBadge(t)}</td><td class="${overdue(b,t)?'late':''}">${t.due?dateLabel(t.due):'Sem prazo'}</td><td class="${t.person?'':'unassigned'}">${esc(t.person||'—')}</td><td>${actionButton(t)}</td></tr>`).join('')||'<tr><td colspan="6" class="empty">'+emptyScene(query||activeFilters.length,0)+'</td></tr>'}</tbody></table>`;
  }
}

function flashTask(id){
  const task=Array.from(document.querySelectorAll('[data-task]')).find(el=>el.dataset.task===id);
  if(task){task.classList.add('just-moved');task.addEventListener('animationend',()=>task.classList.remove('just-moved'),{once:true});}
}

// The initial reveal runs only once, so filtering never restarts the animation.
setTimeout(()=>document.body.classList.remove('intro'),1400);
document.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.metaKey||event.altKey||event.target.closest('input,textarea,select,[contenteditable="true"]')||document.querySelector('dialog[open]'))return;
  if(event.key.toLowerCase()==='n'&&!event.repeat){event.preventDefault();openTask(current().id);}
  if(event.key==='/'&&!$('privateBoard').hidden){event.preventDefault();$('unlockPin').focus();return;}
  if(event.key==='/'){event.preventDefault();$('search').focus();}
  if(event.key==='Escape')$('sidebar').classList.remove('open');
});
const sidebarObserver=new MutationObserver(()=>{
  const open=document.getElementById('sidebar').classList.contains('open');
  document.getElementById('mobileOverlay').classList.toggle('visible',open);
  document.getElementById('menuBtn').setAttribute('aria-expanded',String(open));
});
sidebarObserver.observe(document.getElementById('sidebar'),{attributes:true,attributeFilter:['class']});
