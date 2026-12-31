'use strict';

// The illustrations stay legible at rest, including when Reduce Motion is on.
const priorityShapes = {
  baixa: `<g class="flake" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2">
    <path d="M16 4v24M5.6 10l20.8 12M5.6 22l20.8-12"/>
    <path d="M12.6 6.5 16 10l3.4-3.5m0 19L16 22l-3.4 3.5M6 14.3l4.8-1.3-1.3-4.7m13 15.4L21.2 19l4.8-1.3M6 17.7l4.8 1.3-1.3 4.7m13-15.4L21.2 13l4.8 1.3"/>
    <circle cx="16" cy="16" r="2.8" fill="#dcf5ff" stroke-width="1.5"/>
  </g><g class="snow-dust" fill="#74caff"><circle cx="3" cy="6" r="1.6"/><circle cx="29" cy="17" r="1.4"/><circle cx="24" cy="2" r="1.2"/></g>`,
  media: `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.2">
    <path class="steam" d="M10 11C6 8 13 7 10 4"/><path class="steam" d="M16 10C12 6 19 5 16 2"/><path class="steam" d="M22 11C18 8 25 7 22 4"/>
  </g>
  <path fill="#b44b18" d="M10 25h12v3q0 2-6 2t-6-2z"/>
  <path fill="#ed6927" d="M2 16Q3 28 16 28T30 16Z"/>
  <path fill="#ff9750" d="M3 17q1 10 13 10-6-2-7-10z"/>
  <ellipse cx="16" cy="16" rx="14" ry="4.1" fill="#ffc997"/>
  <ellipse cx="16" cy="16" rx="11.5" ry="2.65" fill="#913c14"/>
  <ellipse cx="16" cy="16.7" rx="10.6" ry="1.9" fill="#ffbc33"/>
  <path stroke="#22805b" stroke-linecap="round" stroke-width="2.3" d="m11 16 2 1m6 0 2-1"/><path d="M5 21q2 4 6 4.5" fill="none" stroke="#ffd49d" stroke-linecap="round" stroke-width="1.6"/>`,
  alta: `<path class="flame-shell" fill="#ff4c26" d="M15 1c1 9-9 10-5 17-3-1-4-4-4-6C-1 23 8 31 16 31c11 0 16-11 9-21 0 3-1 4-3 5C23 9 20 4 15 1Z"/>
    <path class="flame-middle" fill="#ff9824" d="M17 9c1 7-7 8-5 13q-3-1-4-4c-2 8 4 12 8 12 8 0 11-8 7-13q-1 4-3 4c2-6-2-10-3-12Z"/>
    <path class="flame-core" fill="#fff29a" d="M16 18c1 4-4 5-4 8a4.4 4.4 0 0 0 8.8 0c0-3-2-6-4.8-8Z"/>
    <path class="ember" fill="#ff8b1b" d="M7 9Q4 7 8 4q2 3-1 5Z"/>`,
  urgente: `<path class="bolt" fill="#e33165" d="M18 1 4 18q-1 2 1 2h8l-2 10q0 2 2 1l15-18q1-2-1-2h-9l2-9q0-2-2-1Z"/>
    <path fill="#ffb4c3" d="M16 7 8 17h7l-2 7 9-11h-8z"/><path class="rays" d="m4 5 3 3m19 15 3 3M3 11l-2-1m28 10 2 1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`
};

function priorityArt(level){
  const key=Object.hasOwn(priorityShapes,level)?level:'media';
  return `<svg viewBox="0 0 32 32" class="priority-art art-${key}" aria-hidden="true" focusable="false">${priorityShapes[key]}</svg>`;
}
function refreshMotionSetting(){
  const enabled=state.priorityMotion!==false;
  if(document.body.classList.contains('priority-still')===enabled){
    document.body.classList.toggle('priority-still',!enabled);
    applyMotionPreference();
  }
  $('motionToggle').setAttribute('aria-checked',String(enabled));
  $('desktopMotion').setAttribute('aria-checked',String(enabled));
}
function moveToTrash(board,task){
  if(isTrash(board,task))return;
  task.previousColumn=task.column;
  task.column=ensureTrash(board).id;
}
function refreshPriorityPreview(){
  $('priorityPreview').innerHTML=priorityArt($('taskPriority').value);
  $('priorityPreview').classList.toggle('motion-paused',!$('taskMotion').checked);
  updateMotionHint($('motionHint'));
}
function updateMotionHint(el){
  const message=state.priorityMotion===false?'Animações pausadas no menu lateral.':
    matchMedia('(prefers-reduced-motion: reduce)').matches?'Movimento reduzido pelo sistema.':'';
  el.textContent=message;
  el.hidden=!message;
}
