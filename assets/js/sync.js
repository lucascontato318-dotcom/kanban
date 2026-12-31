'use strict';

// Only the encrypted/public representation already saved by Flow may leave the device.
// Optional device storage is separate from boards, backups and the GitHub data file.
(() => {
  const host = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
  const repo = host && host[1] + '/kanban-dados';
  const api = 'https://api.github.com/repos/' + repo;
  const file = '/contents/dados.json';
  const dialog = $('syncDialog');
  const info = $('syncInfo');
  const encoder = new TextEncoder();
  let token = '', base = null, remote = null, choice = false, busy = false;
  let debounce, paused = false, retryAfter = 0;

  const supported = !!repo && location.protocol==='https:' && window.top===window.self;
  const device = deviceConnection(repo);
  const channel = supported && typeof BroadcastChannel!=='undefined' ? new BroadcastChannel('flow-device-sync') : null;
  let deviceId = '', storageError = false, connecting = false, persistenceRequested = false;
  let revision=0, retryTimer, failures=0;
  class TemporaryFailure extends Error {}
  function clearRetry() {
    clearTimeout(retryTimer);
    retryTimer=null;
  }
  function retry(message) {
    clearRetry();
    const delay=Math.min(60000,4000*2**Math.min(4,failures++));
    status(message+' Nova tentativa em '+delay/1000+' s. Seus dados locais foram mantidos.','error');
    retryTimer=setTimeout(()=>{
      retryTimer=null;
      refresh();
    },delay);
  }

  function status(message, type='idle', phase) {
    const display=phase || ({idle:'local',ok:'ok',wait:'waiting',error:'error'})[type];
    saveFeedback.cloud(display);
    info.textContent = message;
    $('syncBadge').dataset.status = type;
    $('syncButton').title = message;
    $('syncButton').setAttribute('aria-label', 'Sincronizar. ' + message);
  }
  function controls() {
    $('syncSetup').hidden = !!token;
    $('syncPolicy').hidden = !!base && !choice;
    $('syncStop').hidden = !token && !storageError;
    $('syncDevice').hidden = !token && !storageError;
    $('syncDevice').dataset.remembered=String(!!deviceId && !storageError);
    $('syncDevice').textContent = storageError ? 'O armazenamento local falhou. Use Desconectar para limpar o acesso ou confira os dados do site.' :
      deviceId ? 'Conexão salva neste navegador. Desconectar remove o acesso salvo.' :
      connecting ? (busy ? 'Validando a conexão…' : 'Conexão ainda não confirmada.') : 'Conexão válida somente nesta aba.';
    $('rememberDevice').disabled=busy;
    $('syncNow').textContent = token ? 'Verificar agora' : 'Conectar';
    $('syncChoices').hidden = !choice;
    $('syncDownload').hidden = !remote?.data;
    $('syncUpload').textContent = remote?.data ? 'Usar versão deste dispositivo' : 'Enviar deste dispositivo';
    for(const id of ['syncNow','syncToken','syncStop','syncUpload','syncDownload'])$(id).disabled=busy;
  }
  async function stop(notifyTabs=true) {
    const oldId=deviceId, remove=!!oldId||storageError;
    revision++;
    clearRetry(); failures=0;
    deviceId='';
    connecting=persistenceRequested=false;
    clearTimeout(debounce);
    token = ''; base = remote = null; choice = paused = false;
    $('syncToken').value = '';
    $('syncCount').textContent = '';
    status('Sincronização desativada. Os dados locais foram mantidos.');
    if(remove && notifyTabs){
      try{
        await device.forget(oldId);
        storageError=false;
        channel?.postMessage({clear:oldId});
      }catch{
        storageError=true;
        status('Não foi possível remover o acesso salvo. Limpe os dados deste site após exportar um backup.','error');
      }
    }
    controls();
  }
  function local() {
    const raw = localStorage.getItem(KEY);
    if(!raw || $('tabConflict').open || raw !== JSON.stringify(state))
      throw Error('Não foi possível confirmar a cópia local. Exporte um backup e recarregue a página.');
    return JSON.parse(raw);
  }
  // Opening another board is navigation, not a change to its data.
  function snapshot(data) {
    const {active, ...shared}=data;
    return JSON.stringify(shared);
  }
  function encode(raw) {
    const bytes=encoder.encode(raw);
    if(bytes.length>1000000)throw Error('O arquivo ultrapassa 1 MB. Exporte um backup local.');
    let binary='';
    for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return btoa(binary);
  }
  function decode(content) {
    const bytes=Uint8Array.from(atob(content),c=>c.charCodeAt(0));
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  }
  async function request(path='', body) {
    const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json'};
    if(body)headers['Content-Type']='application/json';
    const operation=body?'enviar os quadros':path?'ler os quadros':'verificar o acesso';
    const controller=new AbortController();
    const deadline=setTimeout(()=>controller.abort(),25000);
    const payload=body?JSON.stringify(body):undefined;
    let response;
    try{
      response=await fetch(api+path,{
        headers,method:body?'PUT':'GET',body:payload,
        credentials:'omit',redirect:'error',cache:'no-store',signal:controller.signal
      });
      if(response.ok)return await response.json();
    }catch(error){
      if(controller.signal.aborted)throw new TemporaryFailure('O GitHub demorou para '+operation+'.');
      if(error instanceof SyntaxError)throw new TemporaryFailure('O GitHub não retornou uma resposta válida.');
      if(navigator.onLine===false)throw new TemporaryFailure('Dispositivo sem conexão.');
      throw new TemporaryFailure('Sem resposta de api.github.com ao tentar '+operation+'.');
    }finally{
      clearTimeout(deadline);
    }
    if(response.status===413)throw Error('Arquivo maior que 1 MB. Exporte um backup local.');
    if(response.status===408||response.status>=500)
      throw new TemporaryFailure('GitHub temporariamente indisponível ('+response.status+').');
    if(response.status===409||response.status===422){
      choice=false;
      throw Error('O GitHub recusou a atualização. Verifique a versão mais recente antes de continuar.');
    }
    if(response.status===429||response.headers.get('x-ratelimit-remaining')==='0'){
      retryAfter=Math.max(Date.now()+60000,Number(response.headers.get('x-ratelimit-reset')||0)*1000);
      throw Error('Limite do GitHub atingido. Aguarde antes de tentar novamente.');
    }
    if(response.status===401){
      await stop();
      throw Error('O GitHub rejeitou o token. Confira se ele ainda está ativo e conecte novamente.');
    }
    if([403,404].includes(response.status)){
      throw Error('Acesso indisponível ('+response.status+'). Confira se o token tem acesso a kanban-dados e a permissão Contents de leitura e escrita.');
    }
    throw Error('GitHub indisponível. A cópia local continua salva.');
  }
  async function checkRepo() {
    const metadata=await request();
    if(metadata.private!==true||metadata.full_name?.toLowerCase()!==repo){
      await stop();
      throw Error('Conexão recusada. O destino precisa ser o repositório privado kanban-dados desta conta.');
    }
  }
  async function readRemote(){
    const result=await request(file);
    if(!result.sha||result.encoding!=='base64'||!result.content)throw Error('Arquivo remoto ausente ou grande demais.');
    const payload=decode(result.content);
    if(payload.format!=='flow-v1'||(payload.data!==null&&!valid(payload.data)))
      throw Error('Arquivo incompatível. Nenhuma versão foi substituída.');
    return {sha:result.sha,data:payload.data};
  }
  function choose() {
    choice=true;
    const count=data=>data.boards.length===1?'1 quadro':data.boards.length+' quadros';
    $('syncCount').textContent='Neste dispositivo, '+count(local())+'. No GitHub, '+(remote.data?count(remote.data):'nenhum quadro')+'.';
    status(remote.data?'As versões são diferentes. Exporte um backup e escolha qual manter.':'Nenhum dado no GitHub. Confirme o primeiro envio no dispositivo que contém seus quadros.','wait',remote.data?'choose':'first');
    if(!dialog.open)notify('Abra Sincronizar para escolher a versão dos quadros.');
  }
  async function accept(data,sha) {
    const changed=base?.sha!==sha;
    base={sha,text:snapshot(data)};
    choice=false;
    remote=null;
    if(snapshot(state)===base.text){
      status('Sincronizado às '+new Date().toLocaleTimeString('pt-BR')+'.','ok');
    }else{
      status('Há alterações mais recentes neste dispositivo.','wait','pending');
    }
    if(deviceId && changed){
      try { await device.checkpoint(deviceId,base); }
      catch { storageError=true; }
    }
  }
  async function download(manual) {
    if(!privacy.canReceive()||document.querySelector('dialog[open]:not(#syncDialog)')||dragId){
      status('Feche a edição e bloqueie o quadro protegido para receber a atualização.','wait');
      return;
    }
    if(manual&&!confirm('Usar a cópia já recebida do GitHub? Isso substitui os quadros deste navegador. Se quiser guardar a versão local, cancele e exporte um backup primeiro.')){
      choose();
      return;
    }
    // All remote data came from JSON. This also works on older mobile browsers.
    const next=JSON.parse(JSON.stringify(remote.data));
    if(next.boards.some(b=>b.id===state.active))next.active=state.active;
    next.boards.filter(b=>!b.vault).forEach(ensureTrash);
    if(!privacy.write(next))throw Error('Não foi possível salvar a versão recebida.');
    privacy.discard();
    state=next;
    scope='board'; view='kanban';
    render();
    await accept(next,remote.sha);
  }
  async function upload(manual) {
    if(manual&&!confirm(remote.data?'Substituir a versão do GitHub pelos quadros deste dispositivo?':'Enviar os quadros deste dispositivo ao repositório privado e iniciar a sincronização?'))return;
    await checkRepo();
    const data=local();
    if(!manual&&snapshot(data)===base.text){await accept(data,base.sha);return;}
    const result=await request(file,{
      message:'Atualiza os quadros do Flow',sha:remote.sha,
      content:encode(JSON.stringify({format:'flow-v1',data}))
    });
    if(!result.content?.sha)throw Error('O GitHub não confirmou o envio. Verifique novamente.');
    await accept(data,result.content.sha);
    if(snapshot(local())!==base.text)schedule();
  }
  async function sync(action='check') {
    if(busy||!token||$('tabConflict').open)return;
    const useReceived=action==='download'&&choice&&!!remote?.data;
    if(!useReceived&&Date.now()<retryAfter){status('Aguarde o limite de requisições do GitHub.','wait');return;}
    clearRetry();
    const started=revision;
    busy=true; paused=false;
    controls();
    // A routine poll should not flash the indicator on every idle device.
    const silent=action==='check' && base && !dialog.open && $('syncBadge').dataset.status==='ok';
    if(!silent)status(useReceived?'Aplicando a cópia recebida…':'Verificando o repositório privado…','wait','checking');
    try{
      if(!await privacy.ready())throw Error('Há uma alteração pendente. Salve o quadro antes de continuar.');
      // The user selected the exact version shown in the dialog. Use its SHA as
      // the baseline. A later check can then receive a newer version safely.
      if(useReceived){
        local();
        if(!remote?.data || started!==revision)return;
        await download(true);
        return;
      }
      if(connecting||!base||action!=='check')await checkRepo();
      const previous=remote?.sha;
      const result=await readRemote();
      if(started!==revision)return;
      remote=result;
      if(connecting && persistenceRequested && !deviceId){
        try{
          deviceId=await device.remember(token);
          storageError=false;
        }catch{storageError=true;}
      }
      connecting=false;
      const here=snapshot(local());
      if(remote.data&&snapshot(remote.data)===here){await accept(remote.data,remote.sha);return;}
      if(action!=='check'&&choice&&previous===remote.sha){
        choose();
        if(action==='upload')await upload(true);
      }else if(!base||choice||!remote.data){
        choose();
      }else if(remote.sha===base.sha){
        await upload(false);
      }else if(here===base.text){
        await download(false);
      }else choose();
    }catch(error){
      if(useReceived){
        choice=!!remote?.data;
        status(error instanceof TypeError?'Não foi possível aplicar os quadros. Recarregue a página para atualizar o aplicativo.':error.message,'error');
        return;
      }
      choice=false;
      if(error instanceof TemporaryFailure && started===revision && token){
        // Retry a fresh read, never replay a stale or unconfirmed write.
        retry(error.message);
      }else{
        paused=true;
        status(error instanceof TypeError?'Erro ao processar os quadros. Exporte um backup antes de tentar de novo.':error.message,'error');
      }
    }finally{
      if(!retryTimer)failures=0;
      busy=false;
      controls();
    }
  }
  function schedule() {
    if(!token||choice||paused)return;
    if(base && snapshot(state)===base.text){
      if(!busy && !retryTimer && $('syncBadge').dataset.status==='ok')saveFeedback.cloud('ok');
      return;
    }
    if(!busy)status('Alterações salvas neste navegador. Envio pendente.','wait','pending');
    clearTimeout(debounce);
    debounce=setTimeout(()=>sync(),1600);
  }
  $('syncButton').onclick=()=>{
    $('sidebar').classList.remove('open');
    controls();
    dialog.showModal();
    if(!token)$('syncToken').focus();
  };
  dialog.onclose=()=>{$('syncToken').value='';};
  $('syncForm').onsubmit=event=>{
    event.preventDefault();
    if(!supported){
      status('Conecte pelo endereço HTTPS do seu site no GitHub Pages.','error');
      $('syncToken').value='';
      return;
    }
    if(!token){
      const input=$('syncToken').value.trim();
      $('syncToken').value='';
      if(!/^github_pat_[A-Za-z0-9_]+$/.test(input)){
        status('Use um token de acesso restrito (fine-grained) do GitHub.','error');
        return;
      }
      token=input;
      connecting=true;
      persistenceRequested=$('rememberDevice').checked;
    }
    sync();
  };
  $('syncDownload').onclick=()=>sync('download');
  $('syncUpload').onclick=()=>sync('upload');
  $('syncStop').onclick=()=>stop();
  if(channel)channel.onmessage=event=>{
    if(deviceId && event.data?.clear===deviceId)stop(false);
  };
  $('syncBackup').onclick=()=>$('exportBtn').click();
  window.addEventListener('flow-saved',schedule);
  window.addEventListener('online',()=>{if(token&&!choice)sync();});
  function refresh() {
    if(!document.hidden&&token&&!paused&&!choice&&!document.querySelector('dialog[open]:not(#syncDialog)'))sync();
  }
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh();});
  setInterval(()=>{if(!retryTimer)refresh();},30000);
  async function reconnect(){
    if(!supported)return;
    busy=true;
    controls();
    try {
      const saved=await device.restore();
      if(!saved)return;
      deviceId=saved.session;
      token=saved.token;
      saveFeedback.cloud('checking');
      connecting=true;
      if(saved.checkpoint){
        const here=snapshot(local());
        const matches=await device.digest(here)===saved.checkpoint.hash;
        if(matches)base={sha:saved.checkpoint.sha,text:here};
      }
    }catch{
      storageError=true;
      status('Não foi possível recuperar a conexão. Confira o armazenamento do navegador.','error');
      return;
    }finally{
      busy=false;
      controls();
    }
    await sync();
  }
  reconnect();
})();
