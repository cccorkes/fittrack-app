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
  const [config,revision,patch,...weights]=await Promise.all([
    DB.get('settings','githubBackup'), DB.get('settings','backupRevision'),DB.get('settings',stagePatchKey),
    ...weightPatchBlobs.map(blob=>DB.get('settings',weightPatchKey(blob)))
  ]);
  stagePatchStatus=patch?.value.status;
  weights.forEach((marker,i)=>weightPatchStatuses.set(weightPatchBlobs[i],marker?.value.status));
  backupConnection=config?.value;
  pendingBackup=!!backupConnection&&(!backupConnection.sha||backupConnection.revision!==revision?.value);
  if(stagePatchStatus==='applied'&&backupConnection?.owner?.toLowerCase()==='cccorkes'&&backupConnection.sha){
    try{await alignWorkingWeights(patch.value.reverse)}
    catch{warmupNotices.push('Не удалось проверить веса в шаблоне. Повторю при следующем запуске.')}
  }
  window.addEventListener('online',()=>scheduleBackup(0));
  document.addEventListener('visibilitychange',()=>scheduleBackup(0));
  scheduleBackup(0);
  if(stagePatchPending()){
    window.addEventListener('online',checkStagePatch);
    document.addEventListener('visibilitychange',checkStagePatch);
    checkStagePatch();
  }
}

// One approved follow-up to the private import. Pin the exact source sets
// without publishing personal IDs, weights or a copy of the owner's plan.
const weightEditKey='stageWorkingWeightsV1';
function workingWeightTarget(reverse,programs,templates){
  const id=reverse?.before?.[0]?.id;
  if(!id)return null;
  const plans=programs.filter(p=>!p.deletedAt);
  const links=plans.flatMap(p=>programStages(p).filter(s=>s.templateIds.includes(id)).map(s=>({program:p.id,stage:s})));
  if(links.length!==1||links[0].program!==reverse.programId||links[0].stage.id!==reverse.stageId||links[0].stage.templateIds[0]!==id)return null;
  const template=templates.find(t=>t.id===id&&!t.deletedAt);
  const rows=template?.exercises.filter(e=>FitTrackExerciseMapping.canonicalName(e.name)==='Жим гантелей на наклонной скамье');
  if(rows?.length!==1)return null;
  const row=rows[0],sets=row.sets.filter(s=>!s.warmup);
  if(sets.length!==4||!Number(sets[0].weight)||sets[1].weight!==sets[0].weight)return null;
  const signature=JSON.stringify([reverse.programId,reverse.stageId,id,row.id,row.name,
    row.sets.map(s=>[s.id,s.warmup===true,s.weight,s.reps])]);
  return {template,sets,signature};
}

async function alignWorkingWeights(reverse){
  if(await DB.get('settings',weightEditKey))return;
  const expected=workingWeightTarget(reverse,state.programs,state.templates);
  if(!expected)return;
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(expected.signature));
  const hex=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
  if(hex!=='a9973d88b0b8ef22701b76f3d955c6bc2a938cfdf9f8f28cd92aae4e2c9ede98')return;

  // Re-read in one transaction after hashing. Preserve independent edits to other rows.
  const tx=DB.db.transaction(['settings','programs','templates'],'readwrite');
  const settings=tx.objectStore('settings'),templates=tx.objectStore('templates');
  const done=settings.get(weightEditKey),marker=settings.get(stagePatchKey);
  const active=settings.get('activeWorkout'),config=settings.get('githubBackup');
  const programs=tx.objectStore('programs').getAll(),row=templates.get(expected.template.id);
  let updated;
  await new Promise((resolve,reject)=>{
    tx.onabort=()=>reject(tx.error);
    tx.oncomplete=resolve;
    row.onsuccess=()=>{
      const saved=marker.result?.value,connection=config.result?.value;
      if(done.result||saved?.status!=='applied'||!row.result||active.result?.value?.templateId===row.result.id)return;
      if(!connection?.sha||!connection.repoId||connection.repoId!==backupConnection?.repoId)return;
      const target=workingWeightTarget(saved.reverse,programs.result,[row.result]);
      if(target?.signature!==expected.signature)return;
      const [first,,third,fourth]=target.sets;
      const before=[third,fourth].map(s=>({id:s.id,weight:s.weight}));
      third.weight=fourth.weight=first.weight;
      updated=target.template;
      updated.updatedAt=nowIso();
      templates.put(updated);
      settings.put({id:weightEditKey,value:{templateId:updated.id,before}});
      markBackupChange(tx);
    };
  });
  if(updated){
    state.templates=state.templates.map(t=>t.id===updated.id?updated:t);
    warmupNotices.push('День 3.1 · Обновлены рабочие веса в жиме гантелей на наклонной скамье.');
  }
}

// Only reviewed, immutable blobs from the owner's private repository are eligible.
const stagePatchBlob='b7c0482029c32ef1a692a9d8914ea607d97c92d1';
const stagePatchKey='stageTemplateImportV1';
const weightPatchBlobs=[
  '73233b66659a3c33beed03aacc3c31deedd59a27',
  '49dc8b3f74b1ee4fb155520b5ccc6fcbdf0617fc',
  '3b735449b794bce26c74f14cf5a2ef6177e175d0',
  '0b0864e35ea174bf50170bd078b1747764c17e6c'
];
const weightPatchKey=blob=>'stageWeights:'+blob;
const weightPatchStatuses=new Map();
const pendingWeightPatches=()=>weightPatchBlobs.filter(blob=>!weightPatchStatuses.get(blob));
let stagePatchStatus='',checkingStagePatch=false,stagePatchRetry;

function stagePatchPending(){
  const pending=!stagePatchStatus||(stagePatchStatus==='applied'&&pendingWeightPatches().length>0);
  return pending&&backupConnection?.owner?.toLowerCase()==='cccorkes'&&
    !!backupConnection.sha&&!!backupConnection.repoId;
}

function sameStageData(a,b){
  const ordered=(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)
    ?Object.fromEntries(Object.keys(v).sort().map(key=>[key,v[key]])):v;
  return JSON.stringify(a,ordered)===JSON.stringify(b,ordered);
}

function stageReferencesMatch(patch,programs,ids){
  if(ids.length!==4||new Set(ids).size!==4)return false;
  const plans=programs.filter(p=>!p.deletedAt);
  const program=plans.find(p=>p.id===patch.programId);
  const stage=program?.stages?.find(s=>s.id===patch.stageId);
  if(!stage||!sameStageData(stage.templateIds,ids))return false;
  if(plans.some(p=>programStages(p).some(s=>
    (p.id!==program.id||s.id!==stage.id)&&s.templateIds.some(id=>ids.includes(id)))))return false;
  return true;
}

function stagePatchMatches(patch,programs,current){
  const ids=patch.before.map(t=>t.id);
  return stageReferencesMatch(patch,programs,ids)&&sameStageData(ids,patch.after.map(t=>t.id))&&
    patch.before.every(t=>!t.deletedAt&&sameStageData(t,current.find(row=>row.id===t.id)));
}

// Work on the transaction's fresh copies. A conflicting prescription skips
// the affected role. A variant change requires the entire exercise to match.
function stageWeightChanges(patch,programs,rows){
  const updated=new Set(),before=[];
  if(!stageReferencesMatch(patch,programs,patch.templateIds))return {status:'conflict',updated:[],before};
  let skipped=false;
  for(const edit of patch.edits){
    const template=rows.find(t=>t.id===edit.templateId&&!t.deletedAt);
    const matches=template?.exercises.filter(e=>e.id===edit.exerciseId&&e.name===edit.name);
    const row=matches?.length===1?matches[0]:null;
    const variant=edit.variantId&&EXERCISES.find(e=>e.id===edit.variantId);
    if(edit.variantId&&(!variant||!row||row.exerciseId!==edit.originalId||
        row.group!==variant.group||row.multiplier!==variant.multiplier||
        template.exercises.some(e=>e!==row&&sameChoice(e,variant)))){
      skipped=true;
      continue;
    }
    const sets=variant?row.sets:(row?.sets||[]).filter(s=>(s.warmup===true)===(edit.warmup===true));
    if(!patch.templateIds.includes(edit.templateId)||sets.length!==edit.sets.length||!sets.every((s,i)=>{
      if(variant&&(s.warmup===true)!==edit.sets[i].warmup)return false;
      const {id,reps,weight,next,nextReps}=edit.sets[i];
      const validReps=nextReps===undefined?s.reps===reps:
        s.warmup===true&&Number.isInteger(nextReps)&&nextReps>0&&(s.reps===reps||s.reps===nextReps);
      return s.id===id&&validReps&&(next===undefined||
        (Number.isFinite(next)&&next>0&&(s.weight===weight||s.weight===next)));
    })){
      skipped=true;
      continue;
    }
    if(variant){
      before.push({templateId:template.id,exerciseId:row.id,originalId:row.exerciseId,name:row.name});
      row.name=variant.name;
      row.exerciseId=variant.id;
      updated.add(template);
    }
    sets.forEach((s,i)=>{
      const {next=s.weight,nextReps=s.reps}=edit.sets[i];
      if(next===s.weight&&nextReps===s.reps)return;
      before.push({templateId:template.id,exerciseId:edit.exerciseId,id:s.id,weight:s.weight,reps:s.reps});
      s.weight=next;
      s.reps=nextReps;
      updated.add(template);
    });
  }
  return {status:skipped?'conflict':'applied',updated:[...updated],before};
}

function changeStageTemplates(patch,connection,weightBlob=null){
  const undo=!patch;
  const tx=DB.db.transaction(['templates','programs','settings'],'readwrite');
  const settings=tx.objectStore('settings'),templates=tx.objectStore('templates');
  return new Promise((resolve,reject)=>{
    let result=null;
    tx.onabort=()=>reject(tx.error||new Error('Шаблоны не изменены.'));
    tx.oncomplete=()=>resolve(result);
    const marker=settings.get(stagePatchKey),config=settings.get('githubBackup');
    const weights=weightBlob?settings.get(weightPatchKey(weightBlob)):null;
    const active=settings.get('activeWorkout'),programs=tx.objectStore('programs').getAll();
    const rows=templates.getAll();
    rows.onsuccess=()=>{
      const saved=marker.result?.value;
      if(weightBlob){
        if(saved?.status!=='applied')return;
        if(weights.result){
          result={weightStatus:weights.result.value.status,updated:rows.result.filter(t=>patch.templateIds.includes(t.id))};
          return;
        }
        const owner=config.result?.value;
        if(!owner?.sha||!connection?.repoId||owner.repoId!==connection.repoId||owner.owner?.toLowerCase()!=='cccorkes')return;
        if(document.querySelector('.modal-backdrop')||patch.edits.some(e=>e.templateId===active.result?.value?.templateId))return;
        const {status,updated,before}=stageWeightChanges(patch,programs.result,rows.result);
        const updatedAt=nowIso();
        for(const row of updated){row.updatedAt=updatedAt;templates.put(row)}
        settings.put({id:weightPatchKey(weightBlob),value:{status,before}});
        if(updated.length)markBackupChange(tx);
        result={weightStatus:status,updated};
        return;
      }
      if(undo&&saved?.status!=='applied')return;
      if(!undo&&saved){
        result={status:saved.status};
        return;
      }
      if(!undo&&(!connection?.repoId||config.result?.value?.repoId!==connection.repoId||!config.result.value.sha))return;
      const change=undo?saved.reverse:patch;
      if(document.querySelector('.modal-backdrop')||change.before.some(t=>t.id===active.result?.value?.templateId))return;
      if(!stagePatchMatches(change,programs.result,rows.result)){
        if(!undo){
          result={status:'conflict'};
          settings.put({id:stagePatchKey,value:result});
        }
        return;
      }
      const stamp=nowIso();
      const updated=change.after.map(t=>({...t,updatedAt:stamp}));
      const value=undo?{status:'undone'}:{status:'applied',reverse:{
        programId:change.programId,stageId:change.stageId,before:updated,after:change.before
      }};
      for(const row of updated)templates.put(row);
      settings.put({id:stagePatchKey,value});
      markBackupChange(tx);
      result={status:value.status,updated};
    };
  });
}

function showStagePatch(result,weightBlob=null){
  if(result.weightStatus)weightPatchStatuses.set(weightBlob,result.weightStatus);
  else stagePatchStatus=result.status;
  if(result.updated){
    state.templates=state.templates.map(t=>result.updated.find(row=>row.id===t.id)||t);
    refreshUnresolvedExerciseGroups();
  }
  if(state.screen==='diary'&&!stagePatchPending())warmupNotices.push(stagePatchText());
  if(['settings','diary','programs','templates'].includes(state.screen)&&!document.querySelector('.modal-backdrop'))render();
}

async function checkStagePatch(){
  const connection=backupConnection;
  if(checkingStagePatch||!stagePatchPending()||!navigator.onLine||document.hidden)return;
  checkingStagePatch=true;
  clearTimeout(stagePatchRetry);
  try{
    const repo=await privateRepository(connection);
    const blobs=stagePatchStatus==='applied'?pendingWeightPatches():[stagePatchBlob];
    for(const blob of blobs){
      const patch=await githubRequest(connection.token,repo+'/git/blobs/'+blob,null,true);
      if(backupConnection?.repoId!==connection.repoId)return;
      const weightBlob=blob===stagePatchBlob?null:blob;
      const result=await changeStageTemplates(patch,connection,weightBlob);
      if(result)showStagePatch(result,weightBlob);
    }
  }catch{
    // Keep the phone usable offline and retry without interfering with automatic backups.
  }finally{
    checkingStagePatch=false;
    if(stagePatchPending())stagePatchRetry=setTimeout(checkStagePatch,60000);
  }
}

function stagePatchText(){
  if(stagePatchStatus==='applied'){
    if(stagePatchPending())return 'Ожидается обновление шаблонов третьей ступени.';
    if([...weightPatchStatuses.values()].includes('conflict'))return 'Часть изменений пропущена. Проверь дни 3.1–3.4. Изменения на телефоне сохранены.';
    if(!pendingWeightPatches().length)return 'Шаблоны дней 3.1–3.4 обновлены.';
  }
  if(stagePatchPending())return 'Ожидается обновление третьей ступени. При подключении к сети FitTrack повторит проверку автоматически.';
  if(stagePatchStatus==='applied')return 'Третья ступень обновлена. Заменены 4 шаблона.';
  if(stagePatchStatus==='conflict')return 'Шаблоны третьей ступени отличаются от исходных. Сохранены данные телефона.';
  if(stagePatchStatus==='undone')return 'Обновление третьей ступени отменено.';
  return '';
}

async function undoStagePatch(){
  if(!confirm('Вернуть четыре прежних шаблона третьей ступени? История тренировок сохранится.'))return;
  try{
    const result=await changeStageTemplates(null);
    if(result)showStagePatch(result);
    else alert('Отмена недоступна. Шаблоны изменились или тренировка ещё идёт.');
  }catch{alert('Не удалось отменить обновление. Шаблоны не изменены.')}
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
  const patch=stagePatchText();
  return `${patch?`<section class="card stack"><div class="status-line">${patch}</div>
    ${stagePatchStatus==='applied'?'<button class="btn full" data-action="undo-stage-patch">Вернуть прежние шаблоны</button>':''}</section>`:''}
  <section class="card stack">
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
  app.querySelector('[data-action="undo-stage-patch"]')?.addEventListener('click',undoStagePatch);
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
