'use strict';

// Only the iPhone keeps this connection. The backup format carries no credentials.
let backupConnection=null;
let backupTimer=null;
let backupRunning=false;
let backupError='';
let pendingBackup=false;
let retryDelay=15000;
const backupRepository='fittrack-backups';
const backupPath='/contents/fittrack.json';

function backupStatus(){
  if(backupError)return backupError;
  if(!backupConnection)return 'Автокопирование выключено';
  if(backupRunning)return 'Сохраняю изменения…';
  if(pendingBackup)return navigator.onLine?'Есть изменения для отправки':'Отправлю изменения при подключении к сети';
  return backupConnection.savedAt?'Сохранено '+new Date(backupConnection.savedAt).toLocaleString('ru-RU'):'Ожидаю первую тренировку или импорт';
}

function showBackupStatus(){
  const label=document.getElementById('backup-status');
  if(label)label.textContent=backupStatus();
  const warning=document.getElementById('backup-warning');
  if(warning){
    warning.hidden=!backupError;
    warning.textContent=backupError;
  }
}

async function startBackups(){
  const [config,revision]=await Promise.all([
    DB.get('settings','githubBackup'), DB.get('settings','backupRevision')
  ]);
  backupConnection=config?.value;
  pendingBackup=!!backupConnection&&(!backupConnection.sha||backupConnection.revision!==revision?.value);
  window.addEventListener('online',()=>scheduleBackup(0));
  document.addEventListener('visibilitychange',()=>scheduleBackup(0));
  scheduleBackup(0);
}

function scheduleBackup(delay=3000){
  if(!backupConnection||!pendingBackup)return;
  clearTimeout(backupTimer);
  showBackupStatus();
  if(navigator.onLine&&!backupRunning)backupTimer=setTimeout(sendBackup,delay);
}

function markBackupChange(transaction){
  transaction.objectStore('settings').put({id:'backupRevision',value:uid()});
  transaction.addEventListener('complete',()=>{
    pendingBackup=true;
    scheduleBackup();
  });
}

function encodeSnapshot(data){
  const bytes=new TextEncoder().encode(JSON.stringify(data));
  let binary='';
  for(let i=0;i<bytes.length;i+=8192){
    binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  }
  return btoa(binary);
}

async function githubRequest(token,path,body,raw=false){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),30000);
  try{
    const response=await fetch('https://api.github.com'+path,{
      method:body?'PUT':'GET',cache:'no-store',redirect:'error',credentials:'omit',
      headers:{
        Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json',
        Authorization:'Bearer '+token,'Content-Type':'application/json'
      },
      body:body?JSON.stringify(body):undefined,signal:controller.signal
    });
    if(!response.ok){
      const error=new Error('GitHub • '+response.status);
      error.status=response.status;
      throw error;
    }
    return await response.json();
  }finally{clearTimeout(timeout)}
}

async function privateRepository(connection){
  const path='/repos/'+encodeURIComponent(connection.owner)+'/'+backupRepository;
  const repo=await githubRequest(connection.token,path);
  if(!repo.private||repo.id!==connection.repoId||repo.archived||repo.permissions?.push===false){
    throw new Error('Проверь, что хранилище закрыто и доступно для записи.');
  }
  return path;
}

async function remoteSnapshot(connection){
  const repo=await privateRepository(connection);
  let file;
  try{
    file=await githubRequest(connection.token,repo+backupPath);
  }catch(error){
    if(error.status===404)return null;
    throw error;
  }
  // GitHub omits inline content for files larger than 1 MB.
  const data=file.encoding==='base64'
    ?JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(file.content),char=>char.charCodeAt(0))))
    :await githubRequest(connection.token,repo+'/git/blobs/'+file.sha,null,true);
  validateBackup(data);
  return {data,sha:file.sha};
}

function backupFailure(error){
  if([401,403,404].includes(error.status))return 'Нет доступа к копиям. Подключи GitHub заново.';
  if([409,422].includes(error.status))return 'Копия на GitHub изменилась. Подключись заново для сверки.';
  if(error instanceof TypeError||error.name==='AbortError'||error.status>=500)return 'Не удалось отправить копию. Повторю автоматически.';
  return error.message;
}

async function sendBackup(){
  if(!backupConnection||!pendingBackup||backupRunning||!navigator.onLine)return;
  const connection=backupConnection;
  backupRunning=true;
  backupError='';
  showBackupStatus();
  try{
    const transaction=DB.db.transaction(backupStores);
    const [data,revision]=await Promise.all([
      readBackup(transaction),req(transaction.objectStore('settings').get('backupRevision'))
    ]);
    if(!hasBackupData(data)&&!connection.sha){
      pendingBackup=false;
      return;
    }
    const repo=await privateRepository(connection);
    data.revision=revision?.value||uid();
    let sha;
    try{
      const result=await githubRequest(connection.token,repo+backupPath,{
        message:'FitTrack backup',content:encodeSnapshot(data),sha:connection.sha||undefined
      });
      sha=result.content.sha;
    }catch(error){
      if(![409,422].includes(error.status))throw error;
      // A previous PUT may have succeeded before the phone lost the response.
      const remote=await remoteSnapshot(connection);
      if(!remote||remote.data.revision!==data.revision)throw error;
      sha=remote.sha;
    }
    const updated={...connection,sha,revision:revision?.value,savedAt:data.createdAt};
    await saveBackupConnection(updated);
    const latest=await DB.get('settings','backupRevision');
    pendingBackup=latest?.value!==updated.revision;
    retryDelay=15000;
  }catch(error){
    backupError=backupFailure(error);
    retryDelay=Math.min(retryDelay*2,300000);
  }finally{
    backupRunning=false;
    showBackupStatus();
    if(pendingBackup)scheduleBackup(backupError?retryDelay:1000);
  }
}

function saveBackupConnection(connection){
  const transaction=DB.db.transaction('settings','readwrite');
  return new Promise((resolve,reject)=>{
    transaction.onabort=()=>reject(new Error('Не удалось сохранить подключение.'));
    transaction.oncomplete=()=>{
      backupConnection=connection;
      resolve();
    };
    transaction.objectStore('settings').put({id:'githubBackup',value:connection});
  });
}

function hasBackupData(data){
  return data.settings.some(item=>item.id==='activeWorkout'&&item.value)||
    backupStores.some(store=>store!=='settings'&&data[store].length);
}

function backupCardHtml(){
  return `<section class="card stack">
    <div class="workout-title">Автоматические копии</div>
    <div class="status-line" id="backup-status" role="status">${esc(backupStatus())}</div>
    ${backupConnection?`
      <div class="subtitle">Закрытое хранилище · ${esc(backupConnection.owner)}/${backupRepository}</div>
      <button class="btn full" data-action="cloud-restore">Восстановить из GitHub</button>
      <div class="row"><button class="btn grow" data-action="connect-backup">Обновить доступ</button>
      <button class="btn" data-action="disconnect-backup">Отключить</button></div>`:`
      <div class="subtitle">После изменений FitTrack сохранит тренировки, шаблоны, программы и свои упражнения в закрытом репозитории GitHub. Без сети копия отправится при следующем открытии с интернетом.</div>
      <button class="btn primary full" data-action="connect-backup">Подключить GitHub</button>`}
  </section>`;
}

function openBackupSetup(){
  const url='https://github.com/settings/personal-access-tokens/new?name=FitTrack&contents=write&expires_in=365';
  modal(`<div class="stack">
    <h2>Подключить автокопии</h2>
    <div>1. В GitHub выбери <b>Only select repositories</b> и только <b>fittrack-backups</b>.</div>
    <div>2. Проверь право <b>Contents → Read and write</b> и нажми <b>Generate token</b>.</div>
    <a class="btn full" href="${url}" target="_blank" rel="noopener noreferrer">Открыть GitHub ↗</a>
    <label class="field">3. Вставь ключ на этом устройстве
      <input type="password" id="backup-token" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…">
    </label>
    <div class="subtitle">Ключ хранится на этом устройстве. Стандартный срок по ссылке — год. Затем доступ нужно обновить.</div>
    <div class="status-line" role="status" id="setup-status"></div>
    <div class="modal-actions"><button class="btn" data-cancel>Отмена</button><button class="btn primary" data-connect>Подключить</button></div>
  </div>`,content=>{
    content.querySelector('[data-cancel]').onclick=closeModal;
    const submit=content.querySelector('[data-connect]');
    const status=content.querySelector('#setup-status');
    submit.onclick=async()=>{
      const token=content.querySelector('#backup-token').value.trim();
      if(!token.startsWith('github_pat_')){
        status.textContent='Нужен ключ GitHub с доступом к одному репозиторию.';
        return;
      }
      if(backupRunning){
        status.textContent='Дождись завершения отправки и попробуй ещё раз.';
        return;
      }
      submit.disabled=true;
      backupRunning=true;
      status.textContent='Проверяю закрытое хранилище…';
      try{
        const {login}=await githubRequest(token,'/user');
        const repo=await githubRequest(token,'/repos/'+encodeURIComponent(login)+'/'+backupRepository);
        const connection={token,owner:login,repoId:repo.id};
        const remote=await remoteSnapshot(connection);
        if(!content.isConnected)return;
        if(remote){
          const restored=await restoreBackup(remote.data,{...connection,sha:remote.sha});
          if(restored)return;
          const local=await readBackup(DB.db.transaction(backupStores));
          if(!hasBackupData(local)||!confirm('Сохранить текущие данные телефона как новую версию копии на GitHub?\n'+backupSummary(local)))return;
          connection.sha=remote.sha;
        }
        await saveBackupConnection(connection);
        pendingBackup=true;
        backupError='';
        closeModal();
        render();
      }catch(error){
        status.textContent=backupFailure(error);
      }finally{
        submit.disabled=false;
        if(status.textContent.startsWith('Проверяю'))status.textContent='';
        backupRunning=false;
        scheduleBackup(0);
      }
    };
  });
}

function bindBackupSettings(){
  app.querySelector('[data-action="connect-backup"]').onclick=openBackupSetup;
  app.querySelector('[data-action="disconnect-backup"]')?.addEventListener('click',async()=>{
    if(backupRunning)return alert('Идёт отправка. Попробуй через несколько секунд.');
    if(!confirm('Отключить автокопии на устройстве? Файлы на GitHub сохранятся.'))return;
    clearTimeout(backupTimer);
    try{
      await saveBackupConnection(null);
      backupError='';
      pendingBackup=false;
      render();
    }catch(error){
      alert(error.message);
      scheduleBackup();
    }
  });
  app.querySelector('[data-action="cloud-restore"]')?.addEventListener('click',async()=>{
    if(backupRunning)return alert('Идёт отправка. Попробуй через несколько секунд.');
    backupRunning=true;
    try{
      const remote=await remoteSnapshot(backupConnection);
      if(!remote)throw new Error('В хранилище пока нет копии.');
      await restoreBackup(remote.data,{...backupConnection,sha:remote.sha});
    }catch(error){
      alert(backupFailure(error));
    }finally{
      backupRunning=false;
      scheduleBackup();
    }
  });
}
