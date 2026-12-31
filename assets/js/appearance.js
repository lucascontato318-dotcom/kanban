'use strict';

// Local persistence and GitHub confirmation are separate events.
const saveFeedback = (() => {
  const badge = document.getElementById('saveStatus');
  const button = document.getElementById('saveDetails');
  const labels = {
    local: ['saved', 'Salvo neste navegador'],
    writing: ['clock', 'Salvando…'],
    failed: ['inbox', 'Falha ao salvar'],
    protect: ['lock', 'Falha na proteção'],
    conflict: ['panel', 'Atualize esta aba'],
    pending: ['upload', 'Envio pendente'],
    checking: ['reset', 'Sincronizando…'],
    choose: ['board', 'Escolha a versão'],
    first: ['upload', 'Confirme o envio'],
    waiting: ['clock', 'Sincronização pausada'],
    error: ['reset', 'Falha ao sincronizar'],
    ok: ['saved', 'Salvo no GitHub']
  };
  let localState='local', github='local';
  function paint(replay=false) {
    const key=localState==='local' ? github : localState;
    if (!replay && badge.dataset.state===key) return;
    const [symbol, text]=labels[key];
    badge.dataset.state=key;
    badge.innerHTML=icon(symbol)+'<span>'+text+'</span>';
    button.title=text+' · Ver sincronização';
  }
  button.onclick=()=>document.getElementById('syncButton').click();
  return {
    local(key,changed=false) {
      localState=key;
      if (changed && github==='ok') github='pending';
      paint(changed && github==='local');
    },
    cloud(key) { github=key; paint(); }
  };
})();

const appearance=(()=>{
  const colors=[
    ['blue','Azul','#155fce','#84baff'],
    ['pink','Rosa','#c42775','#ff94c9'],
    ['purple','Roxo','#7342cb','#c2a0ff'],
    ['green','Verde','#087958','#66d9ae'],
    ['red','Vermelho','#c33142','#ff9298']
  ];
  const palette=document.getElementById('accentPalette');
  const column=document.getElementById('columnPalette');
  const picker=document.getElementById('colColor');
  function populate(group,options,select){
    for(const [id,label,tone] of options){
      const button=document.createElement('button');
      button.type='button';
      button.dataset.tone=id;
      button.title=label;
      button.setAttribute('aria-label',label);
      button.style.setProperty('--sample',tone);
      button.innerHTML=icon('check');
      button.onclick=()=>select(id,tone);
      group.append(button);
    }
  }
  function mark(group,selected){
    for(const btn of group.children)btn.setAttribute('aria-pressed',String(btn.dataset.tone===selected));
  }
  function markColumn(){mark(column,picker.value.toLowerCase());}
  const desktop=document.getElementById('desktopAppearance');
  const desktopPalette=document.getElementById('desktopPalette');
  const themes=desktop.querySelectorAll('[data-theme]');
  function setTheme(theme){
    if(state.theme===theme)return;
    state.theme=theme;
    commit();
  }
  for(const button of themes)button.onclick=()=>setTheme(button.dataset.theme);
  document.getElementById('themeBtn').onclick=()=>setTheme(state.theme==='dark'?'light':'dark');
  function dismiss(event){
    if(desktop.open&&!desktop.contains(event.target))desktop.open=false;
  }
  document.addEventListener('click',dismiss);
  document.addEventListener('focusin',dismiss);
  desktop.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      desktop.open=false;
      desktop.querySelector('summary').focus();
    }
  });
  matchMedia('(min-width:736px)').addEventListener('change',()=>{desktop.open=false;});
  function setAccent(id){
    if((state.accent||'blue')===id)return;
    state.accent=id;
    commit();
  }
  populate(palette,colors,setAccent);
  populate(desktopPalette,colors,setAccent);
  const extras=[['gold','Âmbar','#d18b19'],['gray','Cinza','#778397']];
  populate(column,colors.concat(extras).map(([,name,c])=>[c,name,c]),tone=>{
    picker.value=tone;
    markColumn();
  });
  picker.addEventListener('input',markColumn);
  return {
    markColumn,
    render(){
      const [id,label,base,light]=colors.find(c=>c[0]===state.accent)||colors[0];
      mark(palette,id);
      mark(desktopPalette,id);
      document.getElementById('accentName').textContent=label;
      for(const button of themes){
        button.setAttribute('aria-pressed',String(button.dataset.theme===(state.theme==='dark'?'dark':'light')));
      }
      document.body.style.setProperty('--action',base);
      document.body.style.setProperty('--accent',state.theme==='dark'?light:base);
    }
  };
})();
