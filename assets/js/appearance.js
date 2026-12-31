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
  const panel=document.getElementById('settingsContent');
  const sidebar=document.getElementById('sideSettings');
  const dialog=document.getElementById('settingsDialog');
  const themes=panel.querySelectorAll('[data-theme]');
  for(const button of themes)button.onclick=()=>{
    if(state.theme===button.dataset.theme)return;
    state.theme=button.dataset.theme;
    commit();
  };

  // Both entry points use the same controls, including the live sync badge.
  document.getElementById('openSettings').onclick=()=>{
    document.getElementById('sidebar').classList.remove('open');
    dialog.append(panel);
    dialog.showModal();
  };
  dialog.addEventListener('close',()=>{
    if(!dialog.open)sidebar.append(panel);
  });
  dialog.addEventListener('click',event=>{
    if(event.target===dialog){
      const rect=dialog.getBoundingClientRect();
      if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();
    }
  });
  panel.addEventListener('click',event=>{
    if(!event.target.closest('.data-actions button'))return;
    if(dialog.open)dialog.close();
    document.getElementById('sidebar').classList.remove('open');
  },true);
  function setAccent(id){
    if((state.accent||'blue')===id)return;
    state.accent=id;
    commit();
  }
  populate(palette,colors,setAccent);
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
      document.getElementById('accentName').textContent=label;
      for(const button of themes){
        button.setAttribute('aria-pressed',String(button.dataset.theme===(state.theme==='dark'?'dark':'light')));
      }
      document.body.style.setProperty('--action',base);
      document.body.style.setProperty('--accent',state.theme==='dark'?light:base);
    }
  };
})();
