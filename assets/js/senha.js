'use strict';

// v1: PBKDF2-SHA256, 16-byte salt, AES-256-GCM with a fresh 96-bit IV per write.
const vault = (() => {
  const encode = value => new TextEncoder().encode(value);
  const bytes = data => Uint8Array.from(atob(data), c => c.charCodeAt(0));
  const random = length => crypto.getRandomValues(new Uint8Array(length));
  function base64(data) {
    let binary = '';
    for (let i=0; i<data.length; i+=8192) binary += String.fromCharCode(...data.subarray(i,i+8192));
    return btoa(binary);
  }
  async function derive(password, salt = base64(random(16))) {
    const material = await crypto.subtle.importKey('raw',encode(password),'PBKDF2',false,['deriveKey']);
    const key = await crypto.subtle.deriveKey({
      name:'PBKDF2', salt:bytes(salt), iterations:600000, hash:'SHA-256'
    },material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    return {key,salt};
  }
  function params(id,iv) {
    return {name:'AES-GCM',iv,additionalData:encode('flow:v1:'+id)};
  }
  async function encrypt(id,content,{key,salt}) {
    const iv = random(12);
    const data = await crypto.subtle.encrypt(params(id,iv),key,encode(JSON.stringify(content)));
    return {v:1,salt,iv:base64(iv),data:base64(new Uint8Array(data))};
  }
  async function decrypt(id,block,password) {
    if (!validBlock(block)) throw Error('invalid');
    const secret = await derive(password,block.salt);
    const data = await crypto.subtle.decrypt(params(id,bytes(block.iv)),secret.key,bytes(block.data));
    return {secret,content:JSON.parse(new TextDecoder().decode(data))};
  }
  function validBlock(block) {
    try {
      return block?.v===1 && bytes(block.salt).length===16 && bytes(block.iv).length===12 && bytes(block.data).length>16;
    } catch {return false;}
  }
  return {derive,encrypt,decrypt,validBlock};
})();
// Protected records in state are always encrypted, even when their editor is open.
// Only this session holds the decrypted board and its non-exportable key.
const privacy = (() => {
  let session=null, revision=0, pending=null, failed=false, lastStored, mode='', unlocking=0;
  const opened = b => session?.record===b ? session.board : b;
  const allowTransfer = id => !session || session.board.id===id ||
    confirm('O quadro de destino não tem senha. Continuar e deixar essa tarefa visível?');
  function conflict() {
    if($('tabConflict').open)return;
    for(const id of ['taskDialog','nameDialog','cardMenu'])$(id).close();
    discard();
    $('tabConflict').showModal();
  }
  function write(data) {
    if($('tabConflict').open)return false;
    try {
      if(localStorage.getItem(KEY)!==lastStored){conflict();return false;}
      const next=JSON.stringify(data);
      if(next!==lastStored){
        localStorage.setItem(KEY,next);
        queueMicrotask(()=>window.dispatchEvent(new Event('flow-saved')));
      }
      lastStored=next;
      $('saveStatus').innerHTML=icon('saved')+'Salvo neste navegador';
      return true;
    }catch{
      $('saveStatus').textContent='Não foi possível salvar';
      notify('Armazenamento indisponível. Exporte um backup.');
      return false;
    }
  }
  function save(){
    if(!session)return write(state);
    const active=session, token=++revision;
    $('saveStatus').textContent='Salvando…';
    pending=vault.encrypt(active.board.id,active.board,active.secret).then(block=>{
      if(token!==revision)return;
      active.record.vault=block;
      failed=false;
      write(state);
    }).catch(()=>{
      if(token===revision){
        failed=true;
        $('saveStatus').textContent='Falha ao proteger alterações';
        notify('O quadro não foi salvo. Tente novamente antes de sair.');
      }
    }).finally(()=>{if(token===revision)pending=null;});
    return pending;
  }
  async function ready(){
    if(failed&&session)save();
    while(pending)await pending;
    return !failed;
  }
  function clearPin(){
    $('unlockPin').value='';
    $('unlockPin').type='password';
    $('showPin').setAttribute('aria-label','Mostrar senha');
    $('showPin').setAttribute('aria-pressed','false');
    $('unlockError').textContent='';
  }
  function discard(){
    session=null;
    revision++;
    pending=null;
    failed=false;
    unlocking++;
    clearPin();
    $('unlockBoard').disabled=false;
    $('unlockPin').readOnly=false;
    draftChecks=[]; editing=null; dragId=null; trashOpen=false;
    $('taskForm').reset();
    $('checkProgress').textContent='';
    $('toast').textContent='';
    for(const id of ['taskColumn','taskBoard','checklist','cardMenuTitle','board','list','filterFeedback'])$(id).replaceChildren();
    $('nameInput').value='';
    $('search').value='';
    $('priorityFilter').value='';
    $('dueFilter').value='';
    $('filterPane').classList.add('hidden');
    $('filterToggle').setAttribute('aria-expanded','false');
    $('toast').classList.add('hidden');
  }
  async function navigate(next,id,lock=false){
    $('sidebar').classList.remove('open');
    if(session && (lock||next!=='board'||id!==session.board.id)){
      if(!await ready())return;
      discard();
    }
    if(!session){
      unlocking++;
      clearPin();
      $('unlockBoard').disabled=false;
      $('unlockPin').readOnly=false;
    }
    scope=next;
    if(next==='board'){
      view='kanban';
      state.active=id;
      if(!session)save();
    }
    render();
    if(!$('privateBoard').hidden)$('unlockPin').focus({preventScroll:true});
  }
  function showGate(b){
    const locked=scope==='board'&&!!b.vault;
    $('privateBoard').hidden=!locked;
    document.querySelector('.toolbar').hidden=locked;
    $('privateHint').hidden=scope==='board'||!state.boards.some(x=>x.vault);
    $('boardSettings').classList.toggle('hidden',locked||scope!=='board');
    $('lockBoard').hidden=!session;
    $('newTask').disabled=!availableBoards().length;
    if(!locked)return false;
    $('stats').classList.remove('complete','at-zero');
    $('stats').querySelectorAll('.celebration').forEach(el=>el.remove());
    $('boardSubtitle').textContent='Acesso com senha';
    $('privateName').textContent=b.name;
    $('stats').classList.add('hidden');
    $('completion').value=0;
    $('percentage').textContent='';
    $('stats').style.setProperty('--progress','0%');
    lastProgress=null;
    for(const id of ['board','list','filterFeedback']){
      $(id).classList.add('hidden');
      $(id).replaceChildren();
    }
    return true;
  }
  function error(id,message,field){
    $(id).textContent=message;
    if(field){$(field).focus();$(field).select();}
  }
  const numeric=value=>/^[0-9]{4,12}$/.test(value);
  const unavailable='Use um navegador com suporte à criptografia em arquivo local ou HTTPS.';
  async function unlock(event){
    event.preventDefault();
    const record=current(), pin=$('unlockPin').value;
    if(!record.vault||$('unlockBoard').disabled)return;
    if(!globalThis.crypto?.subtle)return error('unlockError',unavailable);
    if(!numeric(pin))return error('unlockError','Digite de 4 a 12 números.','unlockPin');
    const token=++unlocking;
    $('unlockError').textContent='';
    $('unlockBoard').disabled=true;
    $('unlockPin').readOnly=true;
    try{
      const {secret,content}=await vault.decrypt(record.id,record.vault,pin);
      if(token!==unlocking)return;
      if(content.id!==record.id||!validBoard(content))throw Error('invalid');
      ensureTrash(content);
      session={record,secret,board:content};
    }catch{
      if(token===unlocking){
        clearPin();
        error('unlockError','Senha incorreta ou dados inválidos. Tente de novo.','unlockPin');
      }
      return;
    }finally{
      if(token===unlocking){
        $('unlockBoard').disabled=false;
        $('unlockPin').readOnly=false;
      }
    }
    clearPin();
    render();
    $('lockBoard').focus({preventScroll:true});
  }
  function setMode(next){
    mode=next;
    $('pinFields').hidden=!mode;
    $('oldPinRow').hidden=!['change','remove'].includes(mode);
    $('newPinRows').hidden=mode==='remove';
    $('changePin').setAttribute('aria-pressed',String(mode==='change'));
    $('removePin').setAttribute('aria-pressed',String(mode==='remove'));
    $('pinAdvice').textContent=mode==='remove'?
      'Ao salvar, o quadro ficará acessível sem senha.':
      'Prefira 6 dígitos ou mais. Guarde a senha, pois não há recuperação. O nome do quadro continua visível.';
    $('pinError').textContent='';
    for(const id of ['oldPin','newPin','repeatPin'])$(id).value='';
    if(mode)$(mode==='create'?'newPin':'oldPin').focus();
  }
  function setup(kind){
    const managing=kind==='edit-board'&&!!session;
    $('boardPrivacy').hidden=!kind.endsWith('-board');
    $('pinSwitchRow').hidden=managing;
    $('pinManage').hidden=!managing;
    $('usePin').checked=false;
    setMode('');
  }
  async function submit(kind,name){
    const form=$('nameForm'), dialog=$('nameDialog'), creating=kind==='new-board';
    if(form.inert)return;
    const pin=$('newPin').value, old=$('oldPin').value;
    if(mode&&!globalThis.crypto?.subtle)return error('pinError',unavailable);
    if(mode==='change'||mode==='remove'){
      if(!numeric(old))return error('pinError','Informe a senha atual.','oldPin');
    }
    if(mode==='create'||mode==='change'){
      if(!numeric(pin))return error('pinError','Use de 4 a 12 números.','newPin');
      if(pin!==$('repeatPin').value)return error('pinError','As senhas não coincidem.','repeatPin');
    }
    $('pinError').textContent='';
    form.inert=true;
    const operation=mode;
    try{
      if(!await ready())return error('pinError','Não foi possível salvar as últimas mudanças.');
      const board=creating?makeBoard(name):{...current(),name};
      let secret=creating?null:session?.secret;
      if(operation==='change'||operation==='remove'){
        try{await vault.decrypt(board.id,session.record.vault,old);}
        catch{form.inert=false;return error('pinError','Senha atual incorreta.','oldPin');}
        secret=null;
      }
      if(operation==='create'||operation==='change')secret=await vault.derive(pin);
      const record=secret?{id:board.id,name,vault:await vault.encrypt(board.id,board,secret)}:board;
      if(!dialog.open||$('tabConflict').open)return;
      const boards=creating?[...state.boards,record]:state.boards.map(b=>b.id===board.id?record:b);
      const next={...state,boards,active:board.id};
      if(!write(next))return error('pinError','Não foi possível salvar. Confira o espaço disponível.');
      discard();
      state=next;
      if(secret)session={record,secret,board};
      scope='board';
      if(creating)view='kanban';
      dialog.close();
      setMode('');
      render();
      if(operation)notify(({create:'Quadro protegido com senha',change:'Senha alterada',remove:'Senha removida'})[operation]);
    }catch{
      error('pinError','Não foi possível atualizar o quadro. Tente novamente.');
    }finally{form.inert=false;}
  }
  function init(){
    try{lastStored=localStorage.getItem(KEY);}catch{}
    $('lockBoard').onclick=()=>navigate('board',current().id,true);
    $('unlockForm').onsubmit=unlock;
    $('unlockPin').oninput=()=>$('unlockError').textContent='';
    $('showPin').onclick=()=>{
      const show=$('unlockPin').type==='password';
      $('unlockPin').type=show?'text':'password';
      $('showPin').setAttribute('aria-pressed',String(show));
      $('showPin').setAttribute('aria-label',show?'Ocultar senha':'Mostrar senha');
      $('unlockPin').focus();
    };
    $('usePin').onchange=()=>setMode($('usePin').checked?'create':'');
    $('changePin').onclick=()=>setMode(mode==='change'?'':'change');
    $('removePin').onclick=()=>setMode(mode==='remove'?'':'remove');
    $('nameDialog').addEventListener('cancel',event=>{if($('nameForm').inert)event.preventDefault();});
    $('nameDialog').addEventListener('close',()=>{if(!$('nameDialog').open)setMode('');});
    $('tabConflict').oncancel=event=>event.preventDefault();
    $('reloadBoard').onclick=()=>location.reload();
    addEventListener('storage',event=>{
      if((event.key===KEY||event.key===null)&&localStorage.getItem(KEY)!==lastStored)conflict();
    });
    addEventListener('beforeunload',event=>{
      if(pending||failed){event.preventDefault();event.returnValue=true;}
    });
    addEventListener('pageshow',event=>{
      if(event.persisted&&localStorage.getItem(KEY)!==lastStored)conflict();
    });
    addEventListener('pagehide',()=>{
      if(session||$('nameDialog').open||!$('privateBoard').hidden){
        for(const id of ['taskDialog','nameDialog','cardMenu'])$(id).close();
        setMode('');
        discard();
        render();
      }
    });
  }
  return {init,save,opened,setup,submit,showGate,navigate,discard,ready,allowTransfer,write,canReceive:()=>!pending&&!failed&&!session};
})();
