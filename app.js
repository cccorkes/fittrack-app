'use strict';

if(typeof FitTrackExerciseMapping==='undefined')throw new Error('FitTrack exercise mapping core is unavailable');
if(typeof FitTrackAnalytics==='undefined')throw new Error('FitTrack analytics core is unavailable');
const APP_VERSION='0.15.1';
// Entity colors identify individual workouts/templates; they intentionally remain independent from the UI theme.
const COLORS=['#ff7a00','#5b8cff','#9b6cff','#54b884','#e05672','#d9a441','#3eb7a3','#8b8f98'];
const THEMES={
  default:{name:'По умолчанию',swatches:['#111214','#191a1d','#ff7a00','#f5f5f6']},
  obsidian:{name:'Obsidian Red',swatches:['#0b0c0d','#1c2023','#e53935','#ffb300']},
  cobalt:{name:'Cobalt Studio',swatches:['#eef3fa','#ffffff','#2457e6','#1746c2']},
  sandstone:{name:'Sandstone',swatches:['#f4eee3','#fff9f0','#b65334','#d48a45']},
  terminal:{name:'Night Terminal',swatches:['#0a0e0b','#172019','#c7ff37','#4a6a4e']},
  plum:{name:'Plum Noir',swatches:['#17101d','#2a1934','#b56cff','#f16aa6']},
  ocean:{name:'Ocean Slate',swatches:['#10202a','#1d3542','#48c9c2','#2d7f8c']},
  contrast:{name:'High Contrast',swatches:['#050505','#202020','#ffd400','#d62828']},
  paper:{name:'Paper & Ink',swatches:['#f7f7f5','#ffffff','#f06a28','#171717']}
};
const GROUPS=['Грудь','Спина','Ноги','Плечи','Бицепс','Трицепс','Ягодицы','Пресс','Икры','Предплечья','Трапеции','Задняя поверхность бедра','Квадрицепс','Кардио'];
const EXERCISES=[];
const addEx=(group,names,m=1)=>names.forEach(name=>EXERCISES.push({id:'builtin:'+slug(name),name,group,multiplier:m,builtin:true}));
function slug(s){return s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/gi,'-').replace(/^-|-$/g,'')}
addEx('Грудь',['Жим штанги лёжа','Жим штанги лёжа узким хватом','Жим штанги на наклонной скамье','Жим штанги на скамье с отрицательным наклоном','Жим в тренажёре сидя','Жим в Смите лёжа','Жим в Смите на наклонной скамье','Отжимания от пола','Отжимания на брусьях с акцентом на грудь','Сведение рук в тренажёре','Сведение рук в кроссовере стоя','Сведение рук в кроссовере снизу','Сведение рук в кроссовере сверху','Пуловер со штангой','Пуловер в блоке']);
addEx('Грудь',['Жим гантелей лёжа','Жим гантелей на наклонной скамье','Жим гантелей на скамье с отрицательным наклоном','Разведение гантелей лёжа','Разведение гантелей на наклонной скамье','Жим гантелей нейтральным хватом'],2);
addEx('Спина',['Подтягивания','Подтягивания широким хватом','Подтягивания обратным хватом','Подтягивания нейтральным хватом','Подтягивания на гравитроне','Тяга верхнего блока к груди','Тяга верхнего блока обратным хватом','Тяга верхнего блока нейтральным хватом','Тяга верхнего блока одной рукой','Тяга нижнего блока','Тяга нижнего блока широким хватом','Тяга Т-грифа','Тяга Т-грифа с упором грудью','Тяга штанги в наклоне','Тяга штанги обратным хватом','Тяга в Смите в наклоне','Тяга горизонтального тренажёра','Тяга вертикального тренажёра','Пуловер в верхнем блоке','Гиперэкстензия','Становая тяга','Рэковая тяга']);
addEx('Спина',['Тяга гантели одной рукой','Тяга двух гантелей в наклоне','Пуловер с гантелью'],1);
addEx('Ноги',['Приседания со штангой','Фронтальные приседания','Приседания в Смите','Гакк-приседания','Жим ногами','Жим ногами узкой постановкой','Жим ногами широкой постановкой','Разгибание ног в тренажёре','Сгибание ног лёжа','Сгибание ног сидя','Сгибание ног стоя','Выпады со штангой','Обратные выпады','Болгарские сплит-приседания','Шаги на платформу','Приседания сумо','Становая тяга сумо','Румынская тяга','Доброе утро со штангой','Приседания на одной ноге','Сведение ног в тренажёре','Разведение ног в тренажёре']);
addEx('Ноги',['Выпады с гантелями','Ходьба выпадами с гантелями','Румынская тяга с гантелями','Приседания с гантелями'],2);
addEx('Ягодицы',['Ягодичный мост со штангой','Ягодичный мост в Смите','Ягодичный мост в тренажёре','Отведение ноги назад в кроссовере','Отведение ноги в сторону в кроссовере','Гиперэкстензия с акцентом на ягодицы','Обратная гиперэкстензия','Шаги в сторону с сопротивлением','Подъём таза на одной ноге','Кикбэк в тренажёре']);
addEx('Квадрицепс',['Сисси-приседания','Разгибание одной ноги в тренажёре','Жим ногами одной ногой','Фронтальный гакк-присед','Сплит-присед в Смите','Высокий шаг на платформу']);
addEx('Задняя поверхность бедра',['Румынская тяга со штангой','Румынская тяга в Смите','Тяга на прямых ногах','Сгибание одной ноги лёжа','Сгибание одной ноги сидя','Нордическое сгибание ног','Гиперэкстензия с акцентом на бицепс бедра']);
addEx('Плечи',['Жим штанги стоя','Жим штанги сидя','Жим в Смите сидя','Жим Арнольда','Жим в плечевом тренажёре','Тяга штанги к подбородку','Махи в кроссовере одной рукой','Обратная бабочка','Разведение рук в тренажёре на заднюю дельту','Тяга каната к лицу']);
addEx('Плечи',['Жим гантелей сидя','Жим гантелей стоя','Махи гантелей в стороны','Махи гантелей перед собой','Разведение гантелей в наклоне','Махи гантелей лёжа на наклонной скамье'],2);
addEx('Бицепс',['Сгибание рук со штангой','Сгибание рук с EZ-грифом','Сгибание рук на скамье Скотта','Сгибание рук в нижнем блоке','Сгибание рук в тренажёре','Паучьи сгибания со штангой','Сгибание одной руки в кроссовере','Сгибание рук обратным хватом']);
addEx('Бицепс',['Сгибание рук с гантелями стоя','Сгибание рук с гантелями сидя','Молотковые сгибания','Сгибание рук на наклонной скамье','Концентрированное сгибание','Молотковые сгибания через корпус','Сгибание Зоттмана'],2);
addEx('Трицепс',['Жим штанги узким хватом','Французский жим со штангой','Французский жим с EZ-грифом','Разгибание рук на верхнем блоке','Разгибание рук с канатом','Разгибание одной руки на блоке','Разгибание рук из-за головы на блоке','Отжимания на брусьях с акцентом на трицепс','Отжимания узким хватом','Разгибание рук в тренажёре']);
addEx('Трицепс',['Французский жим с гантелями','Разгибание гантелей лёжа','Разгибание гантели из-за головы','Кикбэк с гантелями'],2);
addEx('Икры',['Подъём на носки стоя','Подъём на носки сидя','Подъём на носки в тренажёре','Подъём на носки в Смите','Подъём на носки в жиме ногами','Подъём на носок одной ногой','Ослиные подъёмы на носки']);
addEx('Пресс',['Скручивания на блоке','Скручивания в тренажёре','Подъём ног в висе','Подъём коленей в висе','Обратные скручивания','Скручивания на наклонной скамье','Боковые скручивания на блоке','Повороты корпуса на блоке','Русские скручивания с весом','Колесо для пресса']);
addEx('Предплечья',['Сгибание кистей со штангой','Разгибание кистей со штангой','Сгибание кистей с гантелями','Разгибание кистей с гантелями','Удержание штанги','Фермерская прогулка','Сгибание рук обратным хватом на блоке']);
addEx('Трапеции',['Шраги со штангой','Шраги в Смите','Шраги с гантелями','Шраги в тренажёре','Тяга к подбородку широким хватом']);
addEx('Кардио',['Бег на беговой дорожке']);
// Дополняем библиотеку вариациями хвата/угла, чтобы встроенный каталог был действительно большим.
const variants=[
 ['Грудь',['Жим в хаммере','Жим в хаммере одной рукой','Сведение одной рукой в кроссовере','Жим диска перед грудью','Отжимания с дополнительным весом','Жим штанги с паузой','Жим штанги широким хватом','Жим штанги средним хватом']],
 ['Спина',['Тяга верхнего блока за голову','Тяга верхнего блока с V-рукоятью','Тяга нижнего блока с канатом','Тяга нижнего блока одной рукой','Тяга в хаммере одной рукой','Тяга в хаммере двумя руками','Тяга грифа в углу','Тяга штанги Пендли','Тяга блока к поясу стоя','Пуловер в тренажёре']],
 ['Ноги',['Приседания с паузой','Приседания с широкой постановкой','Приседания с узкой постановкой','Гакк-приседания обратные','Жим ногами высоко','Жим ногами низко','Выпады назад в Смите','Выпады вперёд в Смите','Зашагивания со штангой','Приседания на тумбу']],
 ['Плечи',['Жим штанги из-за головы','Жим в Смите стоя','Махи в тренажёре','Махи на блоке из-за спины','Махи на блоке перед корпусом','Тяга каната к подбородку','Разведение на заднюю дельту в кроссовере','Жим одной рукой в тренажёре']],
 ['Бицепс',['Сгибание на блоке с канатом','Сгибание на блоке с прямой рукоятью','Сгибание на блоке с EZ-рукоятью','Сгибание одной руки на скамье Скотта','Сгибание рук с паузой','Молотки на нижнем блоке','Сгибание рук лёжа на наклонной скамье']],
 ['Трицепс',['Разгибание рук на блоке обратным хватом','Разгибание рук на блоке прямой рукоятью','Разгибание рук на блоке V-рукоятью','Французский жим на блоке','Разгибание одной руки из-за головы','Жим в тренажёре узким хватом','Отжимания от скамьи с весом']],
 ['Ягодицы',['Ягодичный мост с паузой','Ягодичный мост одной ногой','Отведение ноги назад в тренажёре','Отведение ноги назад с манжетой','Разведение ног сидя с наклоном вперёд','Разведение ног сидя с наклоном назад','Сумо-присед в Смите']],
 ['Пресс',['Планка с весом','Боковая планка с весом','Подъём корпуса с блином','Дровосек на блоке сверху вниз','Дровосек на блоке снизу вверх','Подъём ног на наклонной скамье','Скручивания с канатом стоя']]
]; variants.forEach(([g,n])=>addEx(g,n));
const unilateral=[
 ['Грудь','Жим гантели лёжа одной рукой'],['Грудь','Жим гантели на наклонной скамье одной рукой'],['Спина','Тяга верхнего блока одной рукой стоя'],['Спина','Тяга нижнего блока одной рукой сидя'],['Ноги','Жим ногами одной ногой низко'],['Ноги','Жим ногами одной ногой высоко'],['Плечи','Жим гантели одной рукой сидя'],['Плечи','Мах гантелью в сторону одной рукой'],['Бицепс','Молотковое сгибание одной рукой'],['Трицепс','Кикбэк одной рукой'],['Икры','Подъём на носок одной ногой с весом'],['Ягодицы','Ягодичный мост одной ногой с весом']
]; unilateral.forEach(([g,n])=>addEx(g,[n]));

const DB={db:null,async open(){return new Promise((resolve,reject)=>{const r=indexedDB.open('fittrack-db',1);r.onupgradeneeded=()=>{const d=r.result;['workouts','templates','programs','customExercises','settings'].forEach(s=>{if(!d.objectStoreNames.contains(s))d.createObjectStore(s,{keyPath:'id'})})};r.onsuccess=()=>{this.db=r.result;resolve()};r.onerror=()=>reject(r.error)})},store(name,mode='readonly'){return this.db.transaction(name,mode).objectStore(name)},getAll(name){return req(this.store(name).getAll())},get(name,id){return req(this.store(name).get(id))},
  put(name,obj){
    if(name==='workouts'||name==='templates')normalizeExerciseOrder(obj);
    if(name==='settings'&&obj.id==='activeWorkout')normalizeExerciseOrder(obj.value);
    if(name!=='settings'||obj.id==='activeWorkout')obj.updatedAt=nowIso();
    const transaction=this.db.transaction([...new Set([name,'settings'])],'readwrite');
    const request=transaction.objectStore(name).put(obj);
    markBackupChange(transaction);
    return new Promise((resolve,reject)=>{
      transaction.oncomplete=()=>resolve(request.result);
      transaction.onabort=()=>reject(transaction.error);
    });
  }
};
function req(r){return new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
const uid=()=>crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const nowIso=()=>new Date().toISOString();
function normalizeExerciseOrder(parent){
  if(!parent||!Array.isArray(parent.exercises))return false;
  const exercises=parent.exercises.filter(Boolean),hasExplicitOrder=exercises.length>0&&exercises.every(exercise=>exercise.sortOrder!==null&&exercise.sortOrder!==''&&Number.isFinite(Number(exercise.sortOrder)));
  if(hasExplicitOrder)exercises.sort((a,b)=>Number(a.sortOrder)-Number(b.sortOrder));
  let changed=exercises.length!==parent.exercises.length;
  exercises.forEach((exercise,index)=>{const sortOrder=(index+1)*10;if(exercise.sortOrder!==sortOrder){exercise.sortOrder=sortOrder;changed=true}});
  // Keep the live editor's array reference across autosaves.
  if(changed||exercises.some((e,i)=>parent.exercises[i]!==e))parent.exercises.splice(0,parent.exercises.length,...exercises);
  return changed;
}
function appendExercise(parent,exercise){parent.exercises=Array.isArray(parent.exercises)?parent.exercises:[];exercise.sortOrder=(parent.exercises.length+1)*10;parent.exercises.push(exercise)}
function moveExercise(exercises,exerciseId,targetId,placeAfter){
  const from=exercises.findIndex(exercise=>exercise.id===exerciseId),target=exercises.findIndex(exercise=>exercise.id===targetId);
  if(from<0||target<0||from===target)return false;
  let to=target+(from<target?-1:0)+(placeAfter?1:0);to=Math.max(0,Math.min(to,exercises.length-1));if(to===from)return false;
  const [exercise]=exercises.splice(from,1);exercises.splice(to,0,exercise);
  exercises.forEach((item,index)=>{item.sortOrder=(index+1)*10});
  return true;
}
async function migrateExerciseOrder(){
  for(const [store,parents] of [['workouts',state.workouts],['templates',state.templates]])for(const parent of parents)if(normalizeExerciseOrder(parent))await DB.put(store,parent);
}
const fmtDate=d=>new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric'}).format(new Date(d));
// Analytics may span years, so abbreviated dates must never hide the year.
const fmtAnalyticsDate=d=>new Intl.DateTimeFormat('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(d));
const esc=s=>String(s??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const nfmt=n=>Math.round(n).toLocaleString('ru-RU');

let state={screen:'diary',workouts:[],templates:[],programs:[],customExercises:[],unresolvedExerciseGroups:[],active:null,activeStartedAt:null,workoutTimer:null,restTimer:null,restLeft:0,selectedDate:null,canUndoRestore:false,theme:'default',analyticsPeriod:'30d',analyticsExerciseKey:null,analyticsTemplateId:null,analyticsTemplateName:null};
const app=document.getElementById('app');
let analyticsCache={signature:null,model:null};
let programCompletionNotice=null;
let completedForReview=null;
let activeExercisePicker=null;
let historyWarmups=null,historyWarmupNotice='';

// This is a one-off correction to the owner's existing history, never a rule for new sessions.
const historyWarmupCutoff=Date.parse('2026-12-27T00:52:21Z');
function historicalWorkout(workout){
  return !workout.deletedAt&&Date.parse(workout.completedAt)<=historyWarmupCutoff;
}

function markHistoryWarmups(workouts,stamp){
  const rows=[];
  let count=0;
  for(const w of workouts){
    if(!historicalWorkout(w))continue;
    const changes=[];
    for(const [index,exercise] of (w.exercises||[]).entries()){
      const first=exercise?.sets?.[0];
      if(!first||first.warmup===true)continue;
      changes.push({index,id:first.id,previous:first.warmup});
      first.warmup=true;
    }
    if(!changes.length)continue;
    w.updatedAt=stamp;
    rows.push({id:w.id,changes});
    count+=changes.length;
  }
  return {stamp,rows,count};
}

function undoHistoryWarmups(workouts,undo,stamp){
  const byId=new Map(workouts.map(w=>[w.id,w]));
  const rows=[];
  let count=0;
  for(const row of undo.rows){
    const w=byId.get(row.id);
    if(!w||w.deletedAt||w.updatedAt!==undo.stamp)continue;
    let restored=0;
    for(const {index,id,previous} of row.changes){
      const first=w.exercises?.[index]?.sets?.[0];
      if(!first||first.id!==id||first.warmup!==true)continue;
      if(previous===undefined)delete first.warmup;
      else first.warmup=previous;
      restored++;
    }
    if(!restored)continue;
    w.updatedAt=stamp;
    rows.push(row);
    count+=restored;
  }
  return {rows,count};
}

// Re-read in one write transaction. Never publish an in-memory change before commit.
function changeHistoryWarmups(revert=false){
  const tx=DB.db.transaction(['workouts','settings'],'readwrite');
  const settings=tx.objectStore('settings'),history=tx.objectStore('workouts');
  return new Promise((resolve,reject)=>{
    const marker=settings.get('historyWarmupsV1'),undo=settings.get('historyWarmupUndoV1');
    const active=settings.get('activeWorkout'),all=history.getAll();
    let result=null;
    tx.onabort=()=>reject(new Error('Не удалось изменить историю. Данные сохранены без изменений.'));
    tx.oncomplete=()=>resolve(result);
    all.onsuccess=()=>{
      if(active.result?.value?.editingWorkoutId)return;
      if(revert?(!undo.result||marker.result?.value?.status!=='applied'):marker.result)return;
      const stamp=nowIso(),workouts=all.result;
      const batch=revert?undoHistoryWarmups(workouts,undo.result.value,stamp):markHistoryWarmups(workouts,stamp);
      if(!revert&&!batch.count)return;
      const ids=new Set(batch.rows.map(row=>row.id));
      for(const w of workouts)if(ids.has(w.id))history.put(w);
      const value={status:revert?'undone':'applied',count:batch.count,workouts:ids.size,
        skipped:revert?undo.result.value.count-batch.count:0};
      settings.put({id:'historyWarmupsV1',value});
      if(revert)settings.delete('historyWarmupUndoV1');
      else settings.put({id:'historyWarmupUndoV1',value:batch});
      markBackupChange(tx);
      result={workouts,value};
    };
  });
}

async function applyHistoryWarmups(revert=false){
  const result=await changeHistoryWarmups(revert);
  if(!result)return false;
  state.workouts=result.workouts;
  analyticsCache={signature:null,model:null};
  completedForReview=null;
  historyWarmups={...result.value,canUndo:!revert};
  return true;
}

function historyWarmupSummary(){
  const {status,count,workouts,skipped}=historyWarmups;
  const action=status==='applied'?'Первых подходов с отметкой «Р»':'Снято отметок разминки';
  return `${action} — ${count}. Тренировок — ${workouts}.${skipped?' Пропущено после правок — '+skipped+'.':''}`;
}

async function initHistoryWarmups(){
  const marker=await DB.get('settings','historyWarmupsV1');
  if(marker){
    const canUndo=!!await req(DB.store('settings').getKey('historyWarmupUndoV1'));
    historyWarmups={...marker.value,canUndo};
    return;
  }
  if(!state.workouts.some(historicalWorkout))return;
  // An explicit restore of an older backup must reproduce the selected snapshot.
  if(await DB.get('settings','historyWarmupsManualOnly'))return;
  const connection=(await DB.get('settings','githubBackup'))?.value;
  if(connection?.owner?.toLowerCase()!=='cccorkes'||!connection.sha||!connection.repoId)return;
  if(state.active?.editingWorkoutId){
    historyWarmupNotice='После редактирования открой FitTrack заново, чтобы отметить разминку в истории.';
    return;
  }
  if(await applyHistoryWarmups())historyWarmupNotice=historyWarmupSummary()+' Отмена доступна в настройках.';
}

function historyWarmupCard(){
  if(!historyWarmups&&!state.workouts.some(w=>historicalWorkout(w)&&w.exercises?.some(e=>e.sets?.[0]&&e.sets[0].warmup!==true)))return '';
  return `<section class="card stack"><div class="workout-title">Разминка в истории</div>
    <div class="subtitle">${historyWarmups?esc(historyWarmupSummary()):'Первый подход каждого упражнения в тренировках, завершённых до '+new Date(historyWarmupCutoff).toLocaleString('ru-RU')+'. Разминка исключается из рабочего объёма и рекордов.'}</div>
    ${!historyWarmups||historyWarmups.canUndo?`<button class="btn full" data-history-warmups>${historyWarmups?'Отменить отметки в истории':'Отметить первые подходы'}</button>`:''}</section>`;
}

async function handleHistoryWarmups(event){
  if(state.active?.editingWorkoutId)return alert('Сначала закончи редактирование тренировки.');
  const revert=!!historyWarmups;
  if(!confirm(revert?'Снять массовые отметки? Тренировки, изменённые после разметки, останутся как есть.':'Отметить первые подходы в истории как разминку? Включены упражнения с одним подходом и невыполненные первые подходы.'))return;
  const button=event.currentTarget;
  button.disabled=true;
  try{
    if(!await applyHistoryWarmups(revert))return alert('История изменилась. Открой приложение заново.');
    historyWarmupNotice='';
    render();
  }catch{alert('История не изменилась. Попробуй ещё раз.')}
  finally{button.disabled=false}
}

async function init(){
  await DB.open();
  [state.workouts,state.templates,state.programs,state.customExercises]=await Promise.all(['workouts','templates','programs','customExercises'].map(s=>DB.getAll(s)));
  await migrateExerciseOrder();
  await repairExerciseGroups();
  const [active,themePreference,pin,undoKey]=await Promise.all([
    DB.get('settings','activeWorkout'),DB.get('settings','themePreference'),
    DB.get('settings','pinnedProgramId'),req(DB.store('settings').getKey('beforeRestore'))
  ]);
  state.canUndoRestore=!!undoKey;
  state.pinnedProgramId=pin?.value;
  if(active?.value){state.active=active.value;if(normalizeExerciseOrder(state.active))await DB.put('settings',{...active,value:state.active});state.activeStartedAt=new Date(state.active.startedAt).getTime();}
  state.theme=THEMES[themePreference?.value]?themePreference.value:'default';
  // Normalize retired or malformed saved preferences without touching any workout data.
  if(themePreference?.value&&themePreference.value!==state.theme)await DB.put('settings',{...themePreference,value:state.theme});
  applyTheme();
  try{await initHistoryWarmups()}
  catch{historyWarmupNotice='Разминка в истории не обновлена. Попробуй снова в настройках.'}
  await startBackups();
  render();
  window.addEventListener('popstate',()=>activeExercisePicker?.closeFromHistory());
  if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
}

function allExercises(){return [...EXERCISES,...state.customExercises.map(x=>({...x,builtin:false}))].sort((a,b)=>a.name.localeCompare(b.name,'ru'))}
function exerciseNeedsGroupRepair(exercise){return !String(exercise?.group||'').trim()||exercise.group==='Другое'}
function refreshUnresolvedExerciseGroups(){
  const index=FitTrackExerciseMapping.buildExerciseIndex(allExercises()),names=new Map();
  for(const parent of [...state.workouts.filter(item=>!item.deletedAt),...state.templates.filter(item=>!item.deletedAt)])for(const exercise of parent.exercises||[]){
    if(!exerciseNeedsGroupRepair(exercise)||!String(exercise.name||'').trim())continue;
    if(FitTrackExerciseMapping.resolveExercise(index,exercise.name).match)continue;
    const key=FitTrackExerciseMapping.normalizeExerciseName(exercise.name);if(key&&!names.has(key))names.set(key,String(exercise.name).trim());
  }
  state.unresolvedExerciseGroups=[...names.values()].sort((a,b)=>a.localeCompare(b,'ru'));
}

function applyTheme(){
  document.documentElement.dataset.theme=state.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
}
async function selectTheme(theme){
  if(!THEMES[theme]||theme===state.theme)return;
  state.theme=theme;
  applyTheme();
  await DB.put('settings',{id:'themePreference',value:theme});
  // Use the common render path so the freshly replaced bottom navigation is rebound.
  render();
}
async function repairExerciseGroups(){
  const index=FitTrackExerciseMapping.buildExerciseIndex(allExercises());
  for(const [store,parents] of [['workouts',state.workouts],['templates',state.templates]])for(const parent of parents){
    if(parent.deletedAt)continue;
    let changed=false;
    for(const exercise of parent.exercises||[]){
      if(!exerciseNeedsGroupRepair(exercise))continue;
      const resolved=FitTrackExerciseMapping.resolveExercise(index,exercise.name).match;if(!resolved)continue;
      exercise.group=resolved.group;if(!exercise.exerciseId)exercise.exerciseId=resolved.id;changed=true;
    }
    if(changed)await DB.put(store,parent);
  }
  refreshUnresolvedExerciseGroups();
}
function workoutVolume(w){return (w.exercises||[]).reduce((sum,e)=>sum+(e.sets||[]).reduce((s,set)=>s+(set.done!==false&&set.warmup!==true?(Number(set.weight)||0)*(Number(set.reps)||0)*(Number(e.multiplier)||1):0),0),0)}
function programStages(program){const saved=Array.isArray(program?.stages)?program.stages.filter(stage=>stage&&stage.id):[];if(saved.length)return saved.map(stage=>({...stage,templateIds:Array.isArray(stage.templateIds)?stage.templateIds:[],targetWorkouts:Math.max(1,Number(stage.targetWorkouts)||1),minWeeks:Math.max(0,Number(stage.minWeeks)||0)}));const templateIds=Array.isArray(program?.templateIds)?program.templateIds:[];return templateIds.length?[{id:`${program.id}:legacy`,name:'Основная ступень',templateIds,targetWorkouts:1,minWeeks:0,legacy:true}]:[]}
function activeProgramStage(program){const stages=programStages(program);return stages.find(stage=>stage.id===program?.activeStageId)||stages[0]||null}
function countedStageWorkouts(workouts,programId,stageId){
  return (workouts||[]).filter(workout=>
    !workout.deletedAt && workout.completedAt && workout.countsTowardProgram!==false &&
    workout.programId===programId && workout.programStageId===stageId
  );
}
function stageWorkoutCount(workouts,programId,stageId){return countedStageWorkouts(workouts,programId,stageId).length}

function stageTemplateName(name){
  return String(name||'').trim().toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ');
}

function recommendedStageTemplate(workouts,program,stage,templates){
  if(!templates.length)return null;
  let latestTime=-Infinity;
  let lastIndex=-1;
  for(const workout of countedStageWorkouts(workouts,program.id,stage.id)){
    const completedTime=Date.parse(workout.completedAt);
    if(!Number.isFinite(completedTime)||completedTime<=latestTime)continue;

    let index=templates.findIndex(template=>template.id===workout.templateId);
    if(index===-1){
      // Linked history can come from an import or a recreated template.
      const name=stageTemplateName(workout.name);
      const matches=templates.filter(template=>stageTemplateName(template.name)===name);
      if(!name||matches.length!==1)continue;
      index=templates.indexOf(matches[0]);
    }
    lastIndex=index;
    latestTime=completedTime;
  }
  return templates[(lastIndex+1)%templates.length];
}
function stageProgress(workouts,program,stage){const completed=stageWorkoutCount(workouts,program.id,stage.id),target=Math.max(1,Number(stage.targetWorkouts)||1);return {completed,target,remaining:Math.max(0,target-completed),ready:completed>=target}}
function dateInputValue(value=new Date()){const date=value instanceof Date?value:new Date(value);if(Number.isNaN(date.getTime()))return '';return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`}
function stageTimeProgress(stage,now=new Date()){const targetWeeks=Math.max(0,Number(stage?.minWeeks)||0),targetDays=targetWeeks*7;if(!targetDays)return {targetWeeks,targetDays,completedDays:0,completedWeeks:0,remainingDays:0,ready:true,startDate:null};const startDate=dateInputValue(stage?.startedAt)||dateInputValue(now),start=new Date(`${startDate}T00:00:00`),today=new Date(`${dateInputValue(now)}T00:00:00`),completedDays=Math.max(0,Math.floor((today-start)/86400000));return {targetWeeks,targetDays,completedDays,completedWeeks:Math.floor(completedDays/7),remainingDays:Math.max(0,targetDays-completedDays),ready:completedDays>=targetDays,startDate}}
function stageIsReady(workouts,program,stage,now=new Date()){return stageProgress(workouts,program,stage).ready&&stageTimeProgress(stage,now).ready}
function programWorkoutContext(programContext=null){return programContext?{programId:programContext.programId,programStageId:programContext.stageId,programStageName:programContext.stageName,countsTowardProgram:true}:{}}
function nextProgramStage(program,stage){const stages=programStages(program),index=stages.findIndex(item=>item.id===stage?.id);return index>=0?stages[index+1]||null:null}
function workoutSetProgress(w){const sets=(w?.exercises||[]).flatMap(e=>e.sets||[]),incomplete=sets.filter(set=>set.done===false).length;return {completed:sets.length-incomplete,total:sets.length,incomplete}}
function markAllWorkoutSetsDone(w){(w?.exercises||[]).forEach(e=>(e.sets||[]).forEach(set=>{set.done=true}))}
function durationSeconds(w){const stored=Number(w?.durationSeconds);if(Number.isFinite(stored)&&stored>0)return stored;if(w?.source==='FitSession CSV')return null;if(w?.completedAt&&w?.startedAt){const sec=Math.max(0,Math.round((new Date(w.completedAt)-new Date(w.startedAt))/1000));return sec>0?sec:0}return null}
function editingWorkoutOriginal(w){return w?.editingWorkoutId?state.workouts.find(item=>item.id===w.editingWorkoutId)||null:null}
function activeWorkoutElapsed(w){if(w?.editingWorkoutId){const originalDuration=durationSeconds(editingWorkoutOriginal(w));if(originalDuration!=null)return Math.max(0,originalDuration);const stored=Number(w.durationSeconds);return Number.isFinite(stored)&&stored>=0?stored:0}return Math.max(0,Math.floor((Date.now()-new Date(w.startedAt))/1000))}
function durationLabel(sec){if(sec==null||!Number.isFinite(Number(sec)))return '—';const m=Math.floor(Number(sec)/60),h=Math.floor(m/60);return h?`${h} ч ${m%60} мин`:`${m} мин`}
function defaultWorkoutName(){return `Тренировка ${new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long'}).format(new Date())}`}
function shortDayName(d){const s=new Intl.DateTimeFormat('ru-RU',{weekday:'short'}).format(new Date(d)).replace(/\.$/,'');return s.charAt(0).toUpperCase()+s.slice(1)}
function mondayOf(d){const x=new Date(d);x.setHours(0,0,0,0);const wd=(x.getDay()+6)%7;x.setDate(x.getDate()-wd);return x}
function monthGenitive(d){const parts=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long'}).formatToParts(new Date(d));return parts.find(p=>p.type==='month')?.value||''}
function weekLabel(d){const start=mondayOf(d),end=new Date(start);end.setDate(start.getDate()+6);const currentYear=new Date().getFullYear();const sy=start.getFullYear(),ey=end.getFullYear();if(sy!==ey)return `${start.getDate()} ${monthGenitive(start)} ${sy} — ${end.getDate()} ${monthGenitive(end)} ${ey}`;const year=sy===currentYear?'':` ${sy}`;if(start.getMonth()===end.getMonth())return `${start.getDate()}—${end.getDate()} ${monthGenitive(end)}${year}`;return `${start.getDate()} ${monthGenitive(start)} — ${end.getDate()} ${monthGenitive(end)}${year}`}
function pluralWorkouts(n){const m=n%100;if(m>=11&&m<=14)return `${n} тренировок`;const x=n%10;return x===1?`${n} тренировка`:x>=2&&x<=4?`${n} тренировки`:`${n} тренировок`}
function workoutCalories(w){const v=Number(w?.calories??w?.kcal);return Number.isFinite(v)&&v>0?Math.round(v):null}
function workoutMeta(w){const parts=[];const duration=durationSeconds(w);if(duration!=null)parts.push(durationLabel(duration));parts.push(`${nfmt(workoutVolume(w))} кг`);const kcal=workoutCalories(w);if(kcal!=null)parts.push(`${nfmt(kcal)} ккал`);else parts.push(`${w.exercises?.length||0} упр.`);return parts.join(' · ')}

function activeWorkoutBanner(){if(!state.active||state.screen==='workout')return '';const progress=workoutSetProgress(state.active);return `<button class="active-workout-banner" data-action="resume" aria-label="Продолжить активную тренировку ${esc(state.active.name)}"><span class="active-workout-indicator" aria-hidden="true"></span><span class="active-workout-copy"><strong>Активная тренировка</strong><small>${esc(state.active.name)} · ${progress.completed}/${progress.total} подходов</small></span><span class="active-workout-resume">Продолжить ›</span></button>`}
function shell(content,title,sub,hideNav=false){
  const back=state.screen==='workout'&&!state.active?.editingWorkoutId?'<button class="icon-btn workout-back" data-action="hide-workout" aria-label="Вернуться в меню">‹</button>':'';
  const settings=!hideNav&&state.screen!=='settings'?'<button class="icon-btn settings-gear" data-nav="settings" aria-label="Настройки">⚙︎</button>':'';
  const library=['templates','exercises'].includes(state.screen)?`<div class="library-tabs">${[['templates','Шаблоны'],['exercises','Упражнения']].map(([id,label])=>`<button data-nav="${id}" aria-pressed="${state.screen===id}">${label}</button>`).join('')}</div>`:'';
  return `<main class="app-shell"><header class="topbar">${back}<div class="grow"><h1>${esc(title)}</h1>${sub?`<div class="subtitle">${esc(sub)}</div>`:''}</div>${settings}</header>${activeWorkoutBanner()}${library}${content}${hideNav?'':nav()}</main>`;
}
function nav(){
  const items=[
    ['diary','Дневник','M4 3h16v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 1-2M3 19a2 2 0 0 1 2-2h15M8 3v14'],
    ['programs','Программы','M4 5h4v4H4zM4 15h4v4H4zM12 7h8M12 17h8'],
    ['analytics','Аналитика','M4 20V10m8 10V4m8 16v-7'],
    ['templates','Библиотека','M3 4h5v16H3zM11 4v16m4-15 4-1 3 15-4 1z']
  ];
  const section=state.screen==='exercises'?'templates':state.screen;
  return `<nav class="nav">${items.map(([id,label,path])=>`<button data-nav="${id}" ${section===id?'class="active" aria-current="page"':''}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>${label}</button>`).join('')}</nav>`;
}
const SECTION_INFO={
  diary:{summary:'История по неделям и быстрый старт.',details:'Нажми на название программы, чтобы открыть её ступени, или начни следующую тренировку кнопкой внизу. Через «+» можно выбрать другую программу, пустую тренировку, повтор или шаблон. Смахни запись влево, чтобы повторить или удалить её.'},
  analytics:{summary:'Динамика нагрузки по завершённым тренировкам.',details:'Показатели, графики и личные рекорды рассчитываются из записей дневника. Выбери период, шаблон или упражнение, чтобы увидеть тренировки, подходы, повторения, объём и изменения относительно прошлого периода. Незавершённые подходы в расчёты не попадают.'},
  templates:{summary:'Заготовки тренировок для быстрого старта.',details:'В шаблоне хранятся упражнения, плановые подходы, веса и повторения, а также тип обычной или круговой тренировки. Создавай и редактируй шаблоны здесь, затем нажимай «Старт», чтобы начать тренировку с этими данными.'},
  programs:{summary:'Планы тренировок и текущие ступени.',details:'Закрепи программу в дневнике. Нажми на название тренировки для просмотра или на ▶ для старта. После завершения следующая тренировка выбирается по порядку. Перейти к следующей ступени можно и досрочно. Результат предыдущей сохранится.'},
  exercises:{summary:'Библиотека упражнений для тренировок и шаблонов.',details:'Здесь доступны встроенные и добавленные вами упражнения с группами мышц. Используйте поиск и фильтр по группе, чтобы быстрее найти нужное упражнение; кнопка сверху создаёт своё упражнение для последующего выбора в тренировках и шаблонах.'},
  settings:{summary:'Хранение данных и резервные копии.',details:'FitTrack сохраняет данные на устройстве. Подключи GitHub для автоматических копий. Для переноса из старой версии выбери полный файл JSON.'}
};
function sectionInfo(section){const item=SECTION_INFO[section];if(!item)return '';return `<details class="section-info"><summary><span class="section-info-icon" aria-hidden="true">i</span><span class="section-info-summary">${esc(item.summary)}</span><span class="section-info-more">Подробнее</span></summary><div class="section-info-details">${esc(item.details)}</div></details>`}

function clearExerciseDragGhosts(){document.querySelectorAll('.exercise-drag-ghost').forEach(ghost=>ghost.remove())}
function render(){clearExerciseDragGhosts();clearInterval(state.workoutTimer);clearInterval(state.restTimer);if(state.screen==='workout'&&state.active)renderWorkout();else if(state.screen==='analytics')renderAnalytics();else if(state.screen==='templates')renderTemplates();else if(state.screen==='programs')renderPrograms();else if(state.screen==='exercises')renderExercises();else if(state.screen==='settings')renderSettings();else renderDiary(); bindGlobal()}
function bindGlobal(){
  app.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{
    state.screen=b.dataset.nav;selectedProgramId=null;showStages=false;
    render();window.scrollTo(0,0);
  });
  app.querySelector('[data-action="resume"]')?.addEventListener('click',()=>{state.screen='workout';render();window.scrollTo(0,0)});
  app.querySelector('[data-action="hide-workout"]')?.addEventListener('click',hideActiveWorkout);
  app.querySelectorAll('[data-advance-program]').forEach(b=>b.onclick=()=>advanceProgram(b.dataset.advanceProgram));
  app.querySelectorAll('[data-count-history]').forEach(b=>b.onclick=()=>openProgramHistoryPicker(b.dataset.countHistory));
}

function diaryLaunch(){
  if(state.active)return '';
  const program=pinnedProgram(ongoingPrograms());
  if(!program)return '<button class="fab" data-action="new-workout" aria-label="Новая тренировка">+</button>';
  const {stage,template}=stageLaunch(program),count=stageProgress(state.workouts,program,stage);
  const ready=stageIsReady(state.workouts,program,stage);
  const action=ready?`data-advance-program="${esc(program.id)}"`:launchAttrs(program,stage,template);
  const title=ready?(nextProgramStage(program,stage)?'Перейти к следующей ступени':'Завершить программу'):template?.name||'Своя тренировка';
  return `<section class="diary-dock">
    <button class="dock-plan" data-nav="programs"><strong>${esc(program.name)}</strong><span>${esc(stage.name)}</span><small>${count.completed} из ${count.target} ›</small></button>
    ${stageMeter(count)}
    <div class="row"><button class="btn primary dock-go" ${action}><span aria-hidden="true">${ready?'✓':'▶'}</span><span class="grow"><small>${ready?'Ступень выполнена':'Начать по программе'}</small><strong>${esc(title)}</strong></span></button>
    <button class="btn dock-plus" data-action="new-workout" aria-label="Выбрать тренировку">+</button></div>
  </section>`;
}
function renderDiary(){
  const sorted=[...state.workouts].filter(w=>!w.deletedAt).sort((a,b)=>new Date(b.startedAt)-new Date(a.startedAt));
  const today=new Date();const monday=new Date(today);const wd=(today.getDay()+6)%7;monday.setDate(today.getDate()-wd);
  const days=[...Array(7)].map((_,i)=>{const d=new Date(monday);d.setDate(monday.getDate()+i);return d});
  const groups=[];const byWeek=new Map();
  sorted.forEach(w=>{const m=mondayOf(w.startedAt),key=m.toISOString().slice(0,10);if(!byWeek.has(key)){const g={key,monday:m,items:[]};byWeek.set(key,g);groups.push(g)}byWeek.get(key).items.push(w)});
  const workoutCard=w=>`<div class="workout-swipe" data-swipe-row data-workout-id="${w.id}"><div class="swipe-actions"><button class="swipe-action swipe-delete" data-swipe-delete="${w.id}" aria-label="Удалить тренировку"><span class="swipe-icon">⌫</span><span>Удалить</span></button><button class="swipe-action swipe-repeat" data-swipe-repeat="${w.id}" aria-label="Повторить тренировку"><span class="swipe-icon">↻</span><span>Повторить</span></button></div><article class="card workout-card diary-workout-card" style="--workout-color:${w.color||COLORS[0]}" data-open-workout="${w.id}"><span class="diary-color-bar" style="background:${w.color||COLORS[0]}"></span><div class="grow"><div class="workout-title diary-workout-title">${esc(w.name)}</div><div class="diary-workout-meta">${esc(shortDayName(w.startedAt))} · ${esc(workoutMeta(w))}</div></div></article></div>`;
  const cards=groups.length?groups.map(g=>`<section class="diary-week"><div class="diary-week-head"><h2 class="diary-week-title">${esc(weekLabel(g.monday))}</h2><span class="diary-week-count">${pluralWorkouts(g.items.length)}</span></div><div class="stack diary-workout-stack">${g.items.map(workoutCard).join('')}</div></section>`).join(''):`<div class="empty">История пока пустая.<br><button class="btn" style="margin-top:12px" data-nav="settings">Восстановить из копии</button></div>`;
  const review=completedForReview&&templateReview(completedForReview);
  completedForReview=null;
  const update=review?.changes.length?'<button class="btn full template-soft tu-offer" data-review>Обновить шаблон по результатам ›</button>':'';
  const notice=programCompletionNotice?`<div class="notice program-completion-notice"><strong>${esc(programCompletionNotice.title)}</strong><br>${esc(programCompletionNotice.text)}</div>`:'';programCompletionNotice=null;
  app.innerHTML=shell(`<div class="calendar">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>`<span>${x}</span>`).join('')}${days.map(d=>`<button class="${d.toDateString()===today.toDateString()?'today':''}">${d.getDate()}</button>`).join('')}</div>${notice}${update}<button class="notice" data-nav="settings" id="backup-warning" ${backupError?'':'hidden'}>${esc(backupError)}</button>${sectionInfo('diary')}<div class="diary-weeks">${cards}</div>${diaryLaunch()}`,'Дневник',new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric'}).format(today));
  if(historyWarmupNotice){
    const info=document.createElement('button');
    info.className='notice full';
    info.textContent=historyWarmupNotice;
    info.onclick=()=>{historyWarmupNotice='';state.screen='settings';render()};
    app.querySelector('.calendar').after(info);
    historyWarmupNotice='';
  }
  app.querySelector('[data-action="new-workout"]')?.addEventListener('click',openNewWorkoutMenu);
  bindProgramLaunches(app);
  app.querySelector('[data-review]')?.addEventListener('click',()=>openTemplateReview([templateReview(review.workout)]));
  bindDiarySwipes();
}

function analyticsSignature(){return `${state.analyticsTemplateId||'all'}:${state.analyticsTemplateName||''}|${state.workouts.map(w=>`${w.id}:${w.updatedAt||''}:${w.deletedAt||''}:${w.exercises?.length||0}`).sort().join('|')}`}
function analyticsModel(){const signature=analyticsSignature();if(analyticsCache.signature!==signature){analyticsCache={signature,model:FitTrackAnalytics.buildModel(state.workouts,new Date(),{templateId:state.analyticsTemplateId,templateName:state.analyticsTemplateName})};}return analyticsCache.model}
function analyticsTemplateOptions(){const options=new Map(),add=(id,name,prefer=false)=>{const key=FitTrackAnalytics.templateNameKey(name);if(!key)return;const existing=options.get(key);if(!existing||prefer)options.set(key,{id,name})};state.workouts.filter(workout=>!workout.deletedAt&&workout.templateId).forEach(workout=>add(workout.templateId,workout.name||'Шаблон из истории'));state.templates.filter(template=>!template.deletedAt).forEach(template=>add(template.id,template.name||'Шаблон',true));return [...options.values()].sort((a,b)=>a.name.localeCompare(b.name,'ru'))}
function analyticsTemplateLabel(){return state.analyticsTemplateName||'Все шаблоны'}
function analyticsTemplateHistoryCount(option){return state.workouts.filter(workout=>!workout.deletedAt&&FitTrackAnalytics.matchesTemplate(workout,option)).length}
function analyticsTemplateFilter(){return `<button class="card analytics-filter" data-select-analytics-template><span><span class="metric-label">Шаблон</span><strong>${esc(analyticsTemplateLabel())}</strong></span><span>›</span></button>`}
function openAnalyticsTemplatePicker(){const options=analyticsTemplateOptions(),rows=[{id:null,name:'Все шаблоны'}];options.forEach(item=>rows.push(item));modal(`<h2>Аналитика по шаблону</h2><div class="subtitle">Шаблон включает привязанные тренировки и прежние записи с таким же названием.</div><div class="card analytics-picker-list">${rows.map((item,index)=>`<button class="list-item analytics-picker-option" data-analytics-template-index="${index}"><span><span class="workout-title">${esc(item.name)}</span>${item.id?`<span class="subtitle">${pluralWorkouts(analyticsTemplateHistoryCount(item))} в истории</span>`:''}</span>${(state.analyticsTemplateId||null)===item.id&&(state.analyticsTemplateName||'')===(item.id?item.name:'')?'<span class="chip">Выбран</span>':'<span>›</span>'}</button>`).join('')}</div>`,modalEl=>modalEl.querySelectorAll('[data-analytics-template-index]').forEach(button=>button.onclick=()=>{const item=rows[Number(button.dataset.analyticsTemplateIndex)];state.analyticsTemplateId=item.id;state.analyticsTemplateName=item.id?item.name:null;state.analyticsExerciseKey=null;closeModal();render()}))}
function openAnalyticsExercisePicker(){const exercises=analyticsModel().exercises;modal(`<h2>Выбрать упражнение</h2><div class="subtitle">${state.analyticsTemplateId?`Во всех тренировках из шаблона «${esc(analyticsTemplateLabel())}».`:'По всей истории тренировок.'}</div><div class="field" style="margin-top:12px"><label>Поиск</label><input id="analyticsExerciseSearch" placeholder="Название упражнения" autofocus></div><div class="card analytics-picker-list" id="analyticsExerciseList"></div>`,modalEl=>{const input=modalEl.querySelector('#analyticsExerciseSearch'),list=modalEl.querySelector('#analyticsExerciseList');const draw=()=>{const query=input.value.toLowerCase().trim(),items=exercises.filter(item=>!query||item.name.toLowerCase().includes(query)).slice(0,100);list.innerHTML=items.length?items.map(item=>`<button class="list-item analytics-picker-option" data-analytics-exercise="${esc(item.key)}"><span><span class="workout-title">${esc(item.name)}</span><span class="subtitle">${esc(item.group||'Упражнение')}</span></span><span>›</span></button>`).join(''):'<div class="empty">Упражнений не найдено.</div>';list.querySelectorAll('[data-analytics-exercise]').forEach(button=>button.onclick=()=>{state.analyticsExerciseKey=button.dataset.analyticsExercise;closeModal();render()})};input.oninput=draw;draw()})}
function bindAnalyticsControls(){app.querySelectorAll('[data-select-analytics-template]').forEach(button=>button.onclick=openAnalyticsTemplatePicker);app.querySelectorAll('[data-select-analytics-exercise]').forEach(button=>button.onclick=openAnalyticsExercisePicker)}
function analyticsInfoButton(metric){const item=FitTrackAnalytics.METADATA[metric];return `<button class="analytics-info" data-analytics-info="${metric}" aria-label="Что означает ${esc(item?.title||metric)}">i</button>`}
function showAnalyticsInfo(metric){const item=FitTrackAnalytics.METADATA[metric];if(!item)return;modal(`<h2>${esc(item.title)}</h2><div class="subtitle analytics-info-text">${esc(item.text)}</div><button class="btn primary full" style="margin-top:18px" data-modal-action="close">Понятно</button>`,m=>m.querySelector('[data-modal-action="close"]').onclick=closeModal)}
function analyticsValue(value,unit=''){return value==null?'—':`${nfmt(value)}${unit}`}
function analyticsDelta(metric,unit=''){if(metric.previous==null)return 'Нет данных ранее';if(metric.delta===0)return 'Без изменений';return `${metric.delta>0?'+':''}${nfmt(metric.delta)}${unit} к пред. периоду`}
function analyticsMetricCard(label,metric,unit='',infoKey){const unavailable=metric.value==null||(metric.value===0&&metric.previous==null);return `<article class="card analytics-metric"><div class="row between"><span class="metric-label">${esc(label)}</span>${analyticsInfoButton(infoKey)}</div><div class="metric-value">${unavailable?'—':analyticsValue(metric.value,unit)}</div><div class="analytics-change ${metric.delta>0?'up':metric.delta<0?'down':''}">${unavailable?'Недостаточно данных':analyticsDelta(metric,unit)}</div></article>`}
function analyticsBars(items,valueKey,label){if(!items.length)return `<div class="analytics-empty-inline">Недостаточно данных</div>`;const max=Math.max(...items.map(item=>Number(item[valueKey])||0),1);return `<div class="analytics-chart" aria-label="${esc(label)}">${items.map(item=>`<div class="analytics-bar-wrap"><div class="analytics-bar" style="height:${Math.max(4,Math.round((Number(item[valueKey])||0)/max*100))}%" title="${esc(item.key)}: ${nfmt(item[valueKey])}"></div><span>${esc(item.key.slice(5))}</span></div>`).join('')}</div>`}
function weeklyCharts(items){return `<div class="analytics-week-charts"><div><div class="analytics-mini-title">Volume / неделя</div>${analyticsBars(items,'volume','Объём по неделям')}</div><div><div class="analytics-mini-title">Sets / неделя</div>${analyticsBars(items,'sets','Подходы по неделям')}</div><div><div class="analytics-mini-title">Reps / неделя</div>${analyticsBars(items,'reps','Повторения по неделям')}</div><div><div class="analytics-mini-title">Workouts / неделя</div>${analyticsBars(items,'workouts','Тренировки по неделям')}</div></div>`}
function renderAnalytics(){
  const model=analyticsModel(),period=state.analyticsPeriod||'30d',overview=FitTrackAnalytics.summary(model,period);
  if(state.analyticsExerciseKey){renderExerciseAnalytics(model,state.analyticsExerciseKey,period);return;}
  const periodButtons=Object.entries(FitTrackAnalytics.PERIODS).map(([id,item])=>`<button class="analytics-period ${period===id?'active':''}" data-analytics-period="${id}">${esc(item.label)}</button>`).join('');
  const activeExerciseKeys=new Set(overview.current.flatMap(workout=>(workout.exercises||[]).map(FitTrackAnalytics.exerciseKey)));const activeExercises=model.exercises.filter(item=>activeExerciseKeys.has(item.key));
  const exercises=activeExercises.length?activeExercises.map(item=>`<button class="list-item analytics-exercise-link" data-analytics-exercise="${esc(item.key)}"><span><span class="workout-title">${esc(item.name)}</span><span class="subtitle">${esc(item.group||'Упражнение')}</span></span><span>›</span></button>`).join(''):`<div class="empty">За выбранный период упражнений пока нет.</div>`;
  app.innerHTML=shell(`${sectionInfo('analytics')}<div class="analytics-periods" role="tablist">${periodButtons}</div>${analyticsTemplateFilter()}<button class="btn full analytics-select-exercise" data-select-analytics-exercise>Выбрать упражнение</button><section class="stack"><div class="row between analytics-section-title"><h2>Общая активность</h2>${analyticsInfoButton('weekly')}</div><div class="metric-grid">${analyticsMetricCard('Тренировки',overview.metrics.workouts,'','workouts')}${analyticsMetricCard('Подходы',overview.metrics.sets,'','sets')}${analyticsMetricCard('Повторения',overview.metrics.reps,'','reps')}${analyticsMetricCard('Объём',overview.metrics.volume,' кг','volume')}</div></section><section class="card analytics-week-card"><div class="row between"><div><div class="workout-title">Нагрузка по неделям</div><div class="subtitle">Динамика выбранного периода</div></div>${analyticsInfoButton('weekly')}</div>${weeklyCharts(FitTrackAnalytics.weeklyMetrics(overview.current))}</section><section><div class="row between analytics-section-title"><h2>Упражнения за период</h2><span class="subtitle">${activeExercises.length}</span></div><div class="card analytics-exercise-list">${exercises}</div></section>`,'Аналитика',FitTrackAnalytics.PERIODS[period].label);
  app.querySelectorAll('[data-analytics-period]').forEach(button=>button.onclick=()=>{state.analyticsPeriod=button.dataset.analyticsPeriod;render()});
  app.querySelectorAll('[data-analytics-info]').forEach(button=>button.onclick=()=>showAnalyticsInfo(button.dataset.analyticsInfo));
  app.querySelectorAll('[data-analytics-exercise]').forEach(button=>{button.onclick=()=>{state.analyticsExerciseKey=button.dataset.analyticsExercise;render()}});
  bindAnalyticsControls();
}
function sessionChart(items,key,label,unit=''){const values=items.filter(item=>item.metrics[key]!=null).map(item=>({...item,key:fmtAnalyticsDate(item.date),value:item.metrics[key]}));return `<section class="card analytics-chart-card"><div class="row between"><div class="workout-title">${esc(label)}</div>${analyticsInfoButton(key==='sets'?'exerciseSets':key==='reps'?'totalReps':key)}</div>${values.length?analyticsBars(values,'value',label):'<div class="analytics-empty-inline">Недостаточно данных</div>'}<div class="analytics-chart-values">${values.length?values.map(item=>`${esc(fmtAnalyticsDate(item.date))}: ${analyticsValue(item.value,unit)}`).join(' · '):''}</div></section>`}
function renderExerciseAnalytics(model,key,period){
  const details=FitTrackAnalytics.exerciseAnalytics(model,key,period);if(!details){state.analyticsExerciseKey=null;render();return;}
  const totalMetric=(value,previous)=>({value,previous,delta:previous==null?null:value-previous});
  const ranges=details.rangePr.map(item=>`<div class="analytics-table-row"><strong>${item.reps}RM</strong><span>${analyticsValue(item.value,' кг')}</span><small>${item.delta==null?'Нет данных ранее':item.delta===0?'Без изменений':`${item.delta>0?'+':''}${nfmt(item.delta)} кг с начала периода`}</small></div>`).join('');
  const repsPr=details.repsPr.length?details.repsPr.map(item=>`<div class="analytics-table-row"><strong>${nfmt(item.weight)} кг</strong><span>${nfmt(item.reps)} повт.</span></div>`).join(''):'<div class="analytics-empty-inline">Недостаточно подходов с весом</div>';
  const events=details.prHistory.length?details.prHistory.slice(0,12).map(item=>`<div class="analytics-event"><span>${esc(fmtAnalyticsDate(item.date))}</span><strong>${esc(item.label)}</strong><small>${esc(item.type)}</small></div>`).join(''):'<div class="analytics-empty-inline">Новых PR за выбранный период нет</div>';
  app.innerHTML=shell(`<button class="btn analytics-back" data-analytics-back>‹ Все упражнения</button><div class="analytics-periods" role="tablist">${Object.entries(FitTrackAnalytics.PERIODS).map(([id,item])=>`<button class="analytics-period ${period===id?'active':''}" data-analytics-period="${id}">${esc(item.label)}</button>`).join('')}</div>${analyticsTemplateFilter()}<button class="btn full analytics-select-exercise" data-select-analytics-exercise>Выбрать другое упражнение</button><section class="card analytics-exercise-head"><div class="workout-title">${esc(details.exercise.name)}</div><div class="subtitle">${esc(details.exercise.group||'Упражнение')} · ${pluralWorkouts(details.current.length)} за период</div></section><div class="metric-grid">${analyticsMetricCard('Peak Weight',totalMetric(details.totals.peakWeight,details.previousTotals.peakWeight),' кг','peakWeight')}${analyticsMetricCard('Estimated 1RM',totalMetric(details.totals.estimated1RM,details.previousTotals.estimated1RM),' кг','estimated1RM')}${analyticsMetricCard('Working Weight',totalMetric(details.totals.workingWeight,details.previousTotals.workingWeight),' кг','workingWeight')}${analyticsMetricCard('Volume',totalMetric(details.totals.volume,details.previousTotals.volume),' кг','volume')}${analyticsMetricCard('Total Reps',totalMetric(details.totals.reps,details.previousTotals.reps),'','totalReps')}${analyticsMetricCard('Sets',totalMetric(details.totals.sets,details.previousTotals.sets),'','exerciseSets')}</div><div class="stack analytics-session-charts">${sessionChart(details.current,'peakWeight','Peak Weight',' кг')}${sessionChart(details.current,'estimated1RM','Estimated 1RM',' кг')}${sessionChart(details.current,'workingWeight','Working Weight',' кг')}${sessionChart(details.current,'volume','Volume',' кг')}${sessionChart(details.current,'reps','Total Reps')}${sessionChart(details.current,'sets','Sets')}</div><section class="card"><div class="row between"><div class="workout-title">PR по диапазонам повторений</div>${analyticsInfoButton('rangePr')}</div><div class="analytics-table">${ranges}</div></section><section class="card"><div class="row between"><div class="workout-title">Reps PR by Weight</div>${analyticsInfoButton('repPr')}</div><div class="analytics-table">${repsPr}</div></section><section class="card"><div class="row between"><div class="workout-title">История PR</div></div><div class="analytics-events">${events}</div></section>`,'Аналитика',FitTrackAnalytics.PERIODS[period].label);
  app.querySelector('[data-analytics-back]').onclick=()=>{state.analyticsExerciseKey=null;render()};
  app.querySelectorAll('[data-analytics-period]').forEach(button=>button.onclick=()=>{state.analyticsPeriod=button.dataset.analyticsPeriod;render()});
  app.querySelectorAll('[data-analytics-info]').forEach(button=>button.onclick=()=>showAnalyticsInfo(button.dataset.analyticsInfo));
  bindAnalyticsControls();
}

function closeDiarySwipe(row){if(!row)return;const card=row.querySelector('.diary-workout-card');row.classList.remove('swipe-open','dragging');if(card)card.style.transform='translateX(0px)'}
function openDiarySwipe(row){if(!row)return;app.querySelectorAll('[data-swipe-row].swipe-open').forEach(x=>{if(x!==row)closeDiarySwipe(x)});row.classList.add('swipe-open');const card=row.querySelector('.diary-workout-card');if(card)card.style.transform='translateX(-136px)'}
function bindDiarySwipes(){
  const ACTION_WIDTH=136,OPEN_THRESHOLD=32;
  app.querySelectorAll('[data-swipe-row]').forEach(row=>{
    const card=row.querySelector('.diary-workout-card');if(!card)return;
    let startX=0,startY=0,baseX=0,lastX=0,dragging=false,horizontal=false;
    card.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;startX=e.clientX;startY=e.clientY;baseX=row.classList.contains('swipe-open')?-ACTION_WIDTH:0;lastX=baseX;dragging=true;horizontal=false;row.dataset.suppressClick='0';row.classList.add('dragging');try{card.setPointerCapture(e.pointerId)}catch{}});
    card.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-startX,dy=e.clientY-startY;if(!horizontal){if(Math.abs(dx)<5&&Math.abs(dy)<5)return;if(Math.abs(dy)>Math.abs(dx)){dragging=false;row.classList.remove('dragging');return}horizontal=true;row.dataset.suppressClick='1'}const x=Math.max(-ACTION_WIDTH,Math.min(0,baseX+dx));lastX=x;card.style.transform=`translateX(${x}px)`});
    const finish=()=>{if(!dragging&&!horizontal)return;dragging=false;row.classList.remove('dragging');if(horizontal&&(lastX<-OPEN_THRESHOLD||(baseX<0&&lastX<-ACTION_WIDTH+OPEN_THRESHOLD)))openDiarySwipe(row);else closeDiarySwipe(row);setTimeout(()=>{row.dataset.suppressClick='0'},80)};
    card.addEventListener('pointerup',finish);card.addEventListener('pointercancel',finish);
    card.addEventListener('click',e=>{if(row.dataset.suppressClick==='1'){e.preventDefault();e.stopPropagation();return}if(row.classList.contains('swipe-open')){e.preventDefault();closeDiarySwipe(row);return}openCompletedWorkout(row.dataset.workoutId)});
  });
  app.querySelectorAll('[data-swipe-delete]').forEach(b=>b.onclick=async e=>{e.stopPropagation();const w=state.workouts.find(x=>x.id===b.dataset.swipeDelete);if(!w)return;if(confirm(`Удалить тренировку «${w.name}»?`)){w.deletedAt=nowIso();await DB.put('workouts',w);state.workouts=await DB.getAll('workouts');render()}});
  app.querySelectorAll('[data-swipe-repeat]').forEach(b=>b.onclick=async e=>{e.preventDefault();e.stopPropagation();const w=state.workouts.find(x=>x.id===b.dataset.swipeRepeat);if(!w)return;if(activeWorkoutExists())return;const row=b.closest('[data-swipe-row]');if(row)closeDiarySwipe(row);b.disabled=true;await startFromPreviousWorkout(w)});
  app.addEventListener('pointerdown',e=>{if(e.target.closest('[data-swipe-row]'))return;app.querySelectorAll('[data-swipe-row].swipe-open').forEach(closeDiarySwipe)},{once:true});
}

function openNewWorkoutMenu(){
  if(activeWorkoutExists())return;
  const programs=ongoingPrograms(),pinned=pinnedProgram(programs);
  const choices=programs.sort((a,b)=>Number(b===pinned)-Number(a===pinned)).map(p=>{
    const {stage,template}=stageLaunch(p);
    return `<button class="sheet-option plan-option" ${launchAttrs(p,stage,template)}><span class="grow"><strong>${esc(template?.name||'Своя тренировка')}</strong><small>${esc(p.name)} · ${esc(stage.name)}</small></span><b>Старт</b></button>`;
  }).join('');
  const planMenu=choices?`<div class="sheet-label">По программе</div><div class="sheet-menu">${choices}</div>`:'';
  modal(`${planMenu}<div class="sheet-label">${choices?'Вне программы':'Начать тренировку'}</div><div class="sheet-menu"><button class="sheet-option" data-modal-action="blank-workout">Пустая тренировка</button><button class="sheet-option" data-modal-action="repeat-workout">Повторить тренировку</button><button class="sheet-option" data-modal-action="choose-template">Использовать шаблон</button></div><button class="sheet-cancel" data-modal-action="cancel">Отменить</button>`,m=>{
    bindProgramLaunches(m);
    m.querySelector('[data-modal-action="cancel"]').onclick=closeModal;
    m.querySelector('[data-modal-action="blank-workout"]').onclick=()=>{closeModal();startBlankWorkout()};
    m.querySelector('[data-modal-action="repeat-workout"]').onclick=()=>{closeModal();openRepeatWorkoutPicker()};
    m.querySelector('[data-modal-action="choose-template"]').onclick=()=>{closeModal();openTemplateWorkoutPicker()};
  },'start-sheet');
}

function openRepeatWorkoutPicker(){
  const workouts=[...state.workouts].filter(w=>!w.deletedAt).sort((a,b)=>new Date(b.startedAt)-new Date(a.startedAt));
  const list=workouts.length?workouts.slice(0,40).map(w=>`<button class="list-item workout-choice" data-repeat-workout="${w.id}"><span class="row grow"><span class="template-color" style="height:38px;background:${w.color||COLORS[0]}"></span><span><span style="display:block">${esc(w.name)}</span><span class="subtitle">${fmtDate(w.startedAt)} · ${w.exercises?.length||0} упражнений · ${nfmt(workoutVolume(w))} кг</span></span></span><span>›</span></button>`).join(''):`<div class="empty">В истории пока нет тренировок для повторения.</div>`;
  modal(`<h2>Повторить тренировку</h2><div class="card">${list}</div><button class="btn full" style="margin-top:10px" data-modal-action="back">Назад</button>`,m=>{
    m.querySelector('[data-modal-action="back"]').onclick=()=>{closeModal();openNewWorkoutMenu()};
    m.querySelectorAll('[data-repeat-workout]').forEach(b=>b.onclick=()=>{const w=state.workouts.find(x=>x.id===b.dataset.repeatWorkout);if(!w)return;closeModal();startFromPreviousWorkout(w)});
  });
}

function openTemplateWorkoutPicker(){
  const templates=state.templates.filter(t=>!t.deletedAt);
  const list=templates.length?templates.map(t=>`<button class="list-item workout-choice" data-new-from-template="${t.id}"><span class="row grow"><span class="template-color" style="height:38px;background:${t.color||COLORS[0]}"></span><span><span style="display:block">${esc(t.name)}</span><span class="subtitle">${t.mode==='circuit'?`${t.rounds||1} круг. · отдых ${timeMMSS(t.roundRestSeconds||120)}`:`${t.exercises?.length||0} упражнений`}</span></span></span><span>›</span></button>`).join(''):`<div class="empty">Шаблонов пока нет. Их можно создать в «Библиотеке» → «Шаблоны».</div>`;
  modal(`<h2>Использовать шаблон</h2><div class="card">${list}</div><button class="btn full" style="margin-top:10px" data-modal-action="back">Назад</button>`,m=>{
    m.querySelector('[data-modal-action="back"]').onclick=()=>{closeModal();openNewWorkoutMenu()};
    m.querySelectorAll('[data-new-from-template]').forEach(b=>b.onclick=()=>{const t=state.templates.find(x=>x.id===b.dataset.newFromTemplate);if(!t)return;closeModal();startFromTemplate(t)});
  });
}

function activeWorkoutExists(){if(!state.active)return false;modal(`<h2>Уже идёт тренировка</h2><div class="subtitle">«${esc(state.active.name)}» остаётся активной. Новую тренировку можно начать после её завершения или удаления.</div><div class="modal-actions"><button class="btn" data-modal-action="cancel">Отмена</button><button class="btn primary" data-modal-action="resume">Продолжить</button></div>`,m=>{m.querySelector('[data-modal-action="cancel"]').onclick=closeModal;m.querySelector('[data-modal-action="resume"]').onclick=()=>{closeModal();state.screen='workout';render()}});return true}
async function startBlankWorkout(programContext=null){if(activeWorkoutExists())return;const startedAt=nowIso();state.active={id:uid(),name:defaultWorkoutName(),startedAt,completedAt:null,color:COLORS[0],templateId:null,...programWorkoutContext(programContext),mode:'normal',plannedRounds:null,currentRound:1,roundRestSeconds:120,exercises:[],createdAt:startedAt,updatedAt:startedAt};state.activeStartedAt=Date.now();await saveActive();state.screen='workout';render();window.scrollTo(0,0)}
async function startFromTemplate(t,programContext=null){if(!t)return;if(activeWorkoutExists())return;const startedAt=nowIso();state.active={id:uid(),name:t.name,startedAt,completedAt:null,color:t.color,templateId:t.id,...programWorkoutContext(programContext),mode:t.mode||'normal',plannedRounds:t.rounds||null,currentRound:1,roundRestSeconds:t.roundRestSeconds||120,exercises:(t.exercises||[]).map(e=>({...e,id:uid(),sets:(e.sets||[]).map(s=>({...s,id:uid(),...(s.id?{templateSetId:s.id}:{}),done:false}))})),createdAt:startedAt,updatedAt:startedAt};state.activeStartedAt=Date.now();await saveActive();state.screen='workout';render();window.scrollTo(0,0)}
function copyExercisesForRepeat(exercises){return (exercises||[]).map(e=>({...e,id:uid(),sets:(e.sets||[]).map(s=>({...s,id:uid(),done:false}))}))}
async function startFromPreviousWorkout(w){if(activeWorkoutExists())return;const startedAt=nowIso();state.active={id:uid(),name:w.name,startedAt,completedAt:null,color:w.color||COLORS[0],templateId:w.templateId||null,repeatOfWorkoutId:w.id,mode:w.mode||'normal',plannedRounds:w.plannedRounds||null,currentRound:1,roundRestSeconds:w.roundRestSeconds||120,exercises:copyExercisesForRepeat(w.exercises),createdAt:startedAt,updatedAt:startedAt};state.activeStartedAt=Date.now();await saveActive();state.screen='workout';render();requestAnimationFrame(()=>window.scrollTo(0,0))}
async function saveActive(){if(!state.active)return;state.active.updatedAt=nowIso();await DB.put('settings',{id:'activeWorkout',value:state.active,updatedAt:state.active.updatedAt})}
async function clearActive(){await DB.put('settings',{id:'activeWorkout',value:null,updatedAt:nowIso()});state.active=null;state.activeStartedAt=null}
async function hideActiveWorkout(){if(!state.active)return;await saveActive();state.screen='diary';render()}

function setValueLabel(value,unit=''){return value!==''&&value!=null?`${value}${unit}`:'—'}
function setSummaryLine(set){return `${set?.warmup===true?'Р · ':''}${setValueLabel(set?.weight,' кг')} × ${setValueLabel(set?.reps)}`}
function exerciseSetsSummary(exercise){const sets=exercise?.sets||[];const goal=repGoal(exercise);return sets.length?(goal?'Цель '+goalLabel(goal)+' · ':'')+sets.map(setSummaryLine).join(' · '):'Нет подходов'}
function normalizeTemplateExercises(template){
  template.exercises=(Array.isArray(template.exercises)?template.exercises:[]).filter(Boolean).map(exercise=>({
    ...exercise,
    id:exercise.id||uid(),
    sets:(Array.isArray(exercise.sets)?exercise.sets:[]).filter(Boolean).map(set=>({...set,id:set.id||uid()}))
  }));
  normalizeExerciseOrder(template);
}
function compactExerciseRow(exercise,index,kind){const isWorkout=kind==='workout',isReadOnly=kind==='history',sets=exercise.sets||[];const completed=sets.filter(s=>s.done!==false).length,hasIncomplete=isReadOnly&&completed<sets.length,allDone=isWorkout&&sets.length&&sets.every(s=>s.done);const openAttr=isWorkout?'data-open-workout-exercise':isReadOnly?'data-open-history-exercise':'data-open-template-exercise';const removeAttr=isWorkout?'data-action="remove-exercise" data-eid':kind==='template'?'data-remove-te':null;const reorderAttr=!isReadOnly?`data-exercise-drag-source="${exercise.id}" title="Удерживайте и перетащите, чтобы изменить порядок"`:'';const progress=isWorkout?`${sets.filter(s=>s.done).length}/${sets.length}`:hasIncomplete?`${completed}/${sets.length}`:'';return `<div class="card compact-exercise-row ${allDone?'done':''} ${hasIncomplete?'incomplete':''}" data-exercise-row="${exercise.id}"><button class="compact-exercise-main" ${openAttr}="${exercise.id}" ${reorderAttr} aria-label="Открыть ${esc(exercise.name)}"><span class="compact-exercise-index">${index+1}</span><span class="compact-exercise-copy"><span class="compact-exercise-name">${esc(exercise.name)}</span><span class="compact-exercise-summary">${esc(exerciseSetsSummary(exercise))}</span></span>${progress?`<span class="compact-exercise-progress">${progress}</span>`:''}</button>${removeAttr?`<button class="icon-btn compact-exercise-remove" ${removeAttr}="${exercise.id}" aria-label="Удалить ${esc(exercise.name)}">×</button>`:''}</div>`}
function bindExerciseReorder(container,exercises,onCommit,onMove){
  const clear=()=>container.querySelectorAll('.is-reordering,.drop-before,.drop-after').forEach(row=>row.classList.remove('is-reordering','drop-before','drop-after'));
  const refreshIndexes=()=>container.querySelectorAll('.compact-exercise-index').forEach((index,row)=>{index.textContent=row+1});
  const animateReorder=(change,draggedRow)=>{const before=new Map([...container.querySelectorAll('[data-exercise-row]')].map(item=>[item,item.getBoundingClientRect()]));change();const moved=[...container.querySelectorAll('[data-exercise-row]')].filter(item=>item!==draggedRow);moved.forEach(item=>{const previous=before.get(item),current=item.getBoundingClientRect(),offset=previous&&previous.top-current.top;if(offset){item.style.transition='none';item.style.transform=`translate3d(0,${offset}px,0)`}});requestAnimationFrame(()=>moved.forEach(item=>{if(!item.style.transform)return;item.style.transition='transform 190ms cubic-bezier(.2,.82,.2,1)';item.style.transform='';setTimeout(()=>item.style.removeProperty('transition'),200)}));};
  container.querySelectorAll('[data-exercise-drag-source]').forEach(source=>source.addEventListener('pointerdown',event=>{
    if(event.button!==undefined&&event.button!==0)return;
    const exerciseId=source.dataset.exerciseDragSource,row=source.closest('[data-exercise-row]');if(!row)return;
    let active=false,changed=false,finished=false,suppressClick=false,startX=event.clientX,startY=event.clientY,ghost=null,ghostFrame=0,ghostX=startX,ghostY=startY,ghostRect=null,autoScrollFrame=0,autoScrollVelocity=0,lastDragY=startY;
    const scrollHost=(()=>{let parent=container.parentElement;while(parent&&parent!==document.body){const overflow=getComputedStyle(parent).overflowY;if((overflow==='auto'||overflow==='scroll')&&parent.scrollHeight>parent.clientHeight)return parent;parent=parent.parentElement}return document.scrollingElement})();
    const paintGhost=()=>{ghostFrame=0;if(ghost&&ghostRect)ghost.style.transform=`translate3d(${ghostX-startX}px,${ghostY-startY}px,0)`};
    const moveGhost=(x,y)=>{ghostX=x;ghostY=y;if(!ghostFrame)ghostFrame=requestAnimationFrame(paintGhost)};
    const removeGhost=()=>{cancelAnimationFrame(ghostFrame);ghostFrame=0;ghost?.remove();ghost=null};
    const settleGhost=()=>new Promise(resolve=>{if(!ghost||!ghostRect){resolve();return}cancelAnimationFrame(ghostFrame);ghostFrame=0;const target=row.getBoundingClientRect();ghost.style.transition='transform 210ms cubic-bezier(.2,.82,.2,1)';ghost.style.transform=`translate3d(${target.left-ghostRect.left}px,${target.top-ghostRect.top}px,0)`;setTimeout(()=>{removeGhost();resolve()},220)});
    const findTarget=clientY=>{const rows=[...container.querySelectorAll('[data-exercise-row]')].filter(item=>item!==row),candidate=rows.find(item=>{const rect=item.getBoundingClientRect();return clientY>=rect.top&&clientY<=rect.bottom});if(!candidate)return;const placeAfter=clientY>candidate.getBoundingClientRect().top+candidate.getBoundingClientRect().height/2;if(!moveExercise(exercises,exerciseId,candidate.dataset.exerciseRow,placeAfter))return;animateReorder(()=>candidate[placeAfter?'after':'before'](row),row);refreshIndexes();changed=true;onMove?.();};
    const runAutoScroll=()=>{autoScrollFrame=0;if(!active||!autoScrollVelocity)return;const before=scrollHost.scrollTop;scrollHost.scrollTop+=autoScrollVelocity;if(scrollHost.scrollTop!==before)findTarget(lastDragY);autoScrollFrame=requestAnimationFrame(runAutoScroll)};
    const updateAutoScroll=clientY=>{lastDragY=clientY;const rect=scrollHost===document.scrollingElement?{top:0,bottom:window.innerHeight}:scrollHost.getBoundingClientRect(),edge=76,above=rect.top+edge-clientY,below=clientY-(rect.bottom-edge);autoScrollVelocity=above>0?-Math.max(2,Math.ceil(above/edge*12)):below>0?Math.max(2,Math.ceil(below/edge*12)):0;if(autoScrollVelocity&&!autoScrollFrame)autoScrollFrame=requestAnimationFrame(runAutoScroll)};
    const updateDrag=(clientX,clientY)=>{moveGhost(clientX,clientY);findTarget(clientY);updateAutoScroll(clientY)};
    const direct=source.classList.contains('pe-grip');
    if(direct)source.setPointerCapture?.(event.pointerId);
    const begin=()=>{if(finished)return;active=true;source.setPointerCapture?.(event.pointerId);ghostRect=row.getBoundingClientRect();ghost=row.cloneNode(true);ghost.classList.remove('is-reordering');ghost.classList.add('exercise-drag-ghost');ghost.setAttribute('aria-hidden','true');ghost.style.width=`${ghostRect.width}px`;ghost.style.height=`${ghostRect.height}px`;ghost.style.left=`${ghostRect.left}px`;ghost.style.top=`${ghostRect.top}px`;document.body.appendChild(ghost);row.classList.add('is-reordering');navigator.vibrate?.(8)};
    const holdTimer=direct?null:setTimeout(begin,180);
    const cleanup=()=>{clearTimeout(holdTimer);cancelAnimationFrame(autoScrollFrame);autoScrollFrame=0;autoScrollVelocity=0;source.removeEventListener('pointermove',move);source.removeEventListener('pointerup',end);source.removeEventListener('pointercancel',pointerCancel);source.removeEventListener('lostpointercapture',pointerLost);document.removeEventListener('touchmove',moveTouch);document.removeEventListener('touchend',finishTouch);document.removeEventListener('touchcancel',cancel);document.removeEventListener('visibilitychange',cancelWhenHidden);window.removeEventListener('blur',cancel);source.releasePointerCapture?.(event.pointerId)};
    const move=moveEvent=>{if(!active&&Math.hypot(moveEvent.clientX-startX,moveEvent.clientY-startY)>8){clearTimeout(holdTimer);if(!direct)return;begin()}if(active){moveEvent.preventDefault();updateDrag(moveEvent.clientX,moveEvent.clientY)}};
    const moveTouch=touchEvent=>{if(!active)return;const touch=touchEvent.touches[0];if(!touch)return;touchEvent.preventDefault();updateDrag(touch.clientX,touch.clientY)};
    const consumeClick=clickEvent=>{if(suppressClick){clickEvent.preventDefault();clickEvent.stopImmediatePropagation();suppressClick=false}};
    const end=async()=>{if(finished)return;finished=true;cleanup();if(active){suppressClick=true;source.addEventListener('click',consumeClick,{capture:true,once:true})};await settleGhost();clear();if(changed)await onCommit?.()};
    const cancel=()=>{if(finished)return;finished=true;cleanup();removeGhost();clear()};
    const finishTouch=()=>end(),cancelWhenHidden=()=>{if(document.hidden)cancel()},pointerCancel=()=>{if(!active)cancel()},pointerLost=()=>{if(!active)cancel()};
    source.addEventListener('pointermove',move);source.addEventListener('pointerup',end);source.addEventListener('pointercancel',pointerCancel);source.addEventListener('lostpointercapture',pointerLost);document.addEventListener('touchmove',moveTouch,{passive:false});document.addEventListener('touchend',finishTouch,{passive:true});document.addEventListener('touchcancel',cancel,{passive:true});document.addEventListener('visibilitychange',cancelWhenHidden);window.addEventListener('blur',cancel);
  }));
}
function hasTrainingTargets(item){
  return item?.exercises?.some(e=>repGoal(e)||e.sets?.some(s=>s.warmup===true));
}

function repGoal(exercise){
  const r=exercise?.repRange;
  return Number.isInteger(r?.min)&&Number.isInteger(r?.max)&&r.min>=1&&r.min<=r.max&&r.max<=999?r:null;
}

function goalLabel(goal){
  return goal.min===goal.max?String(goal.min):`${goal.min}–${goal.max}`;
}

// Use a whole series at a single load. A missing row is never a successful set.
function loadAdvice(sets,goal){
  if(!goal)return '';
  const work=sets.filter(s=>s?.warmup!==true);
  if(!work.length)return 'Для подсказки нужен рабочий подход.';
  if(work.some(s=>!s||s.done===false))return 'Остались невыполненные рабочие подходы. Для прибавки пока мало данных.';
  if(work.some(s=>!Number.isInteger(Number(s.reps))||Number(s.reps)<1))return 'Проверь повторения в рабочих подходах.';
  const least=Math.min(...work.map(s=>Number(s.reps)));
  if(least<goal.min)return 'Меньше цели. Проверь отдых между подходами. Если техника страдает, уменьши нагрузку.';
  const weight=Number(work[0].weight);
  if(work.some(s=>Number(s.weight)!==weight))return 'В рабочих подходах разный вес. Сравни каждый подход с прошлым результатом отдельно.';
  const weighted=weight>0&&Number.isFinite(weight);
  if(least>=goal.max)return weighted
    ?`Цель достигнута во всех рабочих подходах. Если техника сохранилась и есть запас, попробуй минимальную прибавку к ${weight} кг.`
    :'Цель достигнута. Повтори с той же нагрузкой и сохрани технику.';
  const number=sets.findIndex(s=>s?.warmup!==true&&Number(s.reps)===least)+1;
  return (weighted?`Оставь ${weight} кг. `:'')+`Попробуй добавить одно повторение в подходе № ${number}, сохраняя технику.`;
}

function progressionText(exercise,transfer,live){
  const goal=repGoal(exercise);
  if(!goal)return '';
  const sets=exercise.sets,work=sets.filter(s=>s.warmup!==true);
  if(!work.length)return 'Для подсказки нужен рабочий подход.';
  if(live){
    const done=work.filter(s=>s.done).length;
    if(done===0){
      if(!transfer?.comparable||work.some(s=>!transfer.source.get(s)))return 'Отметь рабочие подходы, чтобы получить подсказку.';
      const prior=sets.map(s=>s.warmup===true?s:transfer.source.get(s));
      const changed=prior.some((s,i)=>s&&s.warmup!==true&&Number(sets[i].weight)>0&&Number(s.weight)!==Number(sets[i].weight));
      if(changed)return 'Вес отличается от прошлой тренировки. Сравни подходы перед переносом.';
      return 'По прошлой тренировке · '+loadAdvice(prior,goal);
    }
    if(done<work.length)return `Выполнено рабочих подходов ${done} из ${work.length}.`;
  }
  return 'В следующий раз · '+loadAdvice(sets,goal);
}

function rangeControls(exercise,editable){
  const goal=repGoal(exercise);
  if(!editable)return goal?`<div class="goal-label">Цель · ${goalLabel(goal)} повторений</div>`:'';
  return `<details class="rep-goal">
    <summary>${goal?'Цель · '+goalLabel(goal)+' повт.':'Задать цель по повторениям'}</summary>
    <div class="goal-presets">${[[6,8],[8,12],[12,15]].map(([a,b])=>`<button data-range="${a},${b}">${a}–${b}</button>`).join('')}</div>
    <div class="goal-fields">
      <input type="number" inputmode="numeric" min="1" max="999" aria-label="Минимум повторений" placeholder="От" value="${goal?.min??''}">
      <span>–</span>
      <input type="number" inputmode="numeric" min="1" max="999" aria-label="Максимум повторений" placeholder="До" value="${goal?.max??''}">
      <button class="btn primary" data-apply-goal>Задать</button>
    </div>
    <div class="goal-error" role="alert"></div>
    <div class="subtitle">Цель для рабочих подходов. Введённые веса и повторения сохранятся.</div>
    ${goal?'<button data-clear-goal>Убрать цель</button>':''}
  </details>`;
}

function bindRangeControls(box,exercise,save){
  const controls=box.querySelector('.rep-goal');
  if(!controls)return;
  function setGoal(min,max){
    const repRange={min,max};
    if(!repGoal({repRange})){
      controls.querySelector('.goal-error').textContent='Укажи целые числа от 1 до 999. Минимум не должен превышать максимум.';
      return;
    }
    exercise.repRange=repRange;
    save();
  }
  controls.querySelectorAll('[data-range]').forEach(b=>b.onclick=()=>setGoal(...b.dataset.range.split(',').map(Number)));
  controls.querySelector('[data-apply-goal]').onclick=()=>setGoal(...Array.from(controls.querySelectorAll('input'),input=>input.valueAsNumber));
  controls.querySelector('[data-clear-goal]')?.addEventListener('click',()=>{exercise.repRange=null;save()});
}

function setRoleButton(set,index,editable){
  const warm=set.warmup===true;
  const attrs=`class="exercise-set-number${warm?' is-warmup':''}" aria-label="Подход ${index+1} · ${warm?'разминка':'рабочий'}"`;
  return editable?`<button ${attrs} data-warmup="${index}" aria-pressed="${warm}">${warm?'Р':index+1}</button>`:
    `<span ${attrs}>${warm?'Р':index+1}</span>`;
}

function previousExercise(workouts,workout,exercise,templates){
  const key=stageTemplateName(exercise.name);
  const started=Date.parse(workout.startedAt),name=stageTemplateName(workout.name);
  const candidates=templates.filter(t=>!t.deletedAt&&stageTemplateName(t.name)===name);
  const allowLegacy=name&&candidates.length===1&&candidates[0].id===workout.templateId;
  let latest=null,lastSeen=-Infinity;
  for(const w of workouts){
    const time=Date.parse(w.completedAt);
    if(w.deletedAt||!Number.isFinite(time)||time>=started||time<=(latest?.time??-Infinity))continue;
    if(workout.templateId&&w.templateId!==workout.templateId&&!(allowLegacy&&!w.templateId&&stageTemplateName(w.name)===stageTemplateName(workout.name)))continue;
    const items=w.exercises||[];
    let matches=exercise.exerciseId?items.filter(e=>e.exerciseId===exercise.exerciseId):[];
    if(!matches.length&&key)matches=items.filter(e=>stageTemplateName(e.name)===key);
    if(matches.length)lastSeen=Math.max(lastSeen,time);
    if(matches.length!==1||Number(matches[0].multiplier||1)!==Number(exercise.multiplier||1))continue;
    const sets=(matches[0].sets||[]).map(s=>s.done!==false&&Number(s.reps)>0&&s.weight!=null&&s.weight!==''&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0?s:null);
    if(sets.some(Boolean))latest={time,sets,rows:matches[0].sets,exerciseId:matches[0].exerciseId,templateId:w.templateId};
  }
  if(latest){
    latest.comparable=latest.time===lastSeen&&(latest.templateId||null)===(workout.templateId||null)&&
      (!exercise.exerciseId||!latest.exerciseId||exercise.exerciseId===latest.exerciseId);
  }
  return latest;
}
function weightTransfer(sets,previous,undo=new Map()){
  const rows=previous.rows||previous.sets,source=new Map();
  const warm=s=>s?.warmup===true;
  // Keep the original row identities even if a set is removed while the editor is open.
  const linked=sets.some(s=>s.templateSetId)&&rows.some(s=>s?.templateSetId);
  const sameLength=sets.length===rows.length;
  const byRole=[[],[]],offset=[0,0];
  rows.forEach((s,i)=>byRole[Number(warm(s))].push(i));
  for(const [i,set] of sets.entries()){
    const role=Number(warm(set));
    let pos=sameLength?i:byRole[role][offset[role]++];
    if(linked){
      const id=set.templateSetId;
      pos=id?rows.findIndex(s=>(s?.templateSetId||s?.id)===id):-1;
    }
    const candidate=previous.sets[pos];
    source.set(set,candidate&&warm(candidate)===warm(set)?candidate:null);
  }
  const work=sets.filter(s=>!warm(s));
  const comparable=previous.comparable&&!previous.other&&work.length===byRole[0].length&&
    work.every(s=>source.get(s))&&new Set(work.map(s=>source.get(s))).size===work.length;
  function eligible(set){
    const old=source.get(set);
    return !set.done&&old&&(set.weight==null||set.weight===''||Number(set.weight)!==Number(old.weight));
  }
  function apply(){
    for(const set of sets){
      if(!eligible(set))continue;
      undo.set(set,set.weight);
      set.weight=Number(source.get(set).weight);
    }
  }
  function revert(){
    for(const [set,value] of undo)if(!set.done)set.weight=value;
    undo.clear();
  }
  return {source,undo,eligible,apply,revert,comparable,previous};
}
function exerciseChoice(row){
  return {id:row.exerciseId||null,name:row.name,group:row.group||'Другое',multiplier:Number(row.multiplier)===2?2:1};
}

function sameChoice(row,choice){
  return !!choice.id&&row.exerciseId===choice.id||stageTemplateName(row.name)===stageTemplateName(choice.name);
}

function exerciseFromChoice(choice,planned,template){
  const sets=planned.map(s=>({id:uid(),...(s.warmup===true?{warmup:true}:{}),weight:s.weight??'',reps:s.reps??'',...(!template?{done:false}:{})}));
  return {id:uid(),exerciseId:choice.id,name:choice.name,group:choice.group,multiplier:choice.multiplier||1,...(repGoal(choice)?{repRange:{...choice.repRange}}:{}),sets};
}

function exerciseSwap(original,choice,live){
  const sets=original.sets||[];
  const completed=live?sets.filter(s=>s.done):[];
  const remaining=live?sets.filter(s=>!s.done):sets;
  if((sets.length&&!remaining.length)||sameChoice(original,choice))return null;
  const planned=choice.plan?.length?choice.plan:remaining.map(s=>({reps:s.reps,warmup:s.warmup}));
  const next=exerciseFromChoice(choice,planned.length?planned:[{}],!live);
  if(live){
    next.replacedExercise=original.replacedExercise||{exerciseId:original.exerciseId||null,name:original.name};
  }
  const kept=completed.length?{...original,sets:structuredClone(completed)}:null;
  return {original,kept,next};
}

function replacementHistory(exercise,live){
  const workout=live?state.active:{startedAt:nowIso()};
  const previous=previousExercise(state.workouts,workout,exercise,state.templates);
  if(previous||!workout.templateId)return previous;
  const other=previousExercise(state.workouts,{startedAt:workout.startedAt},exercise,state.templates);
  return other?{...other,other:true}:null;
}

function openExerciseSetEditor(exercises,exerciseId,{mode='workout',onChange,onClose,onDelete}={}){
  const transfers=new Map();
  if(!exercises?.length)return;
  const isReadOnly=mode==='history',editable=!isReadOnly,trackDone=mode==='workout',layout=trackDone?'workout':editable?'template':'history';
  let currentIndex=Math.max(0,exercises.findIndex(item=>item.id===exerciseId));
  const overlay=document.createElement('div');overlay.className='modal-backdrop exercise-set-backdrop';
  const close=()=>{overlay.remove();onClose?.()};
  const changed=async()=>{await onChange?.()};
  let undoSwap=null;
  async function commitSwap(index,remove,rows){
    const snapshot=exercises.slice();
    const update=items=>{
      exercises.splice(0,exercises.length,...items);
      exercises.forEach((item,i)=>{item.sortOrder=(i+1)*10});
    };
    const items=snapshot.slice();
    items.splice(index,remove,...rows);
    overlay.inert=true;
    update(items);
    try{await changed();return true}
    catch{
      update(snapshot);
      alert('Не удалось сохранить замену. Попробуй ещё раз.');
      return false;
    }finally{overlay.inert=false}
  }
  function bindSwap(box,exercise){
    const swap=box.querySelector('[data-swap]');
    if(swap)swap.onclick=()=>exercisePicker(async choice=>{
      const change=exerciseSwap(exercise,choice,trackDone);
      if(!change)return false;
      const {kept,next}=change;
      const rows=kept?[kept,next]:[next];
      if(!await commitSwap(currentIndex,1,rows))return false;
      if(kept)currentIndex++;
      undoSwap={...change,initial:JSON.stringify(rows)};
      draw();
    },{original:exercise,exercises,live:trackDone});
    const undo=box.querySelector('[data-swap-undo]');
    if(undo)undo.onclick=async()=>{
      const {original,kept,next,initial}=undoSwap;
      const rows=kept?[kept,next]:[next];
      if(kept&&kept.sets.some(s=>s.done&&!original.sets.some(old=>old.id===s.id&&old.done))){
        alert('У исходного упражнения появились новые выполненные подходы. Сначала сними их отметки.');return;
      }
      if(trackDone&&next.sets.some(s=>s.done)){
        alert('Сначала сними отметки с выполненных подходов нового упражнения.');return;
      }
      if(JSON.stringify(rows)!==initial&&!confirm('Отменить замену и изменения подходов после неё?'))return;
      const start=currentIndex-(kept?1:0);
      if(!await commitSwap(start,rows.length,[original]))return;
      currentIndex=start;
      undoSwap=null;
      draw();
    };
  }
  function swapControls(exercise){
    if(isReadOnly||trackDone&&state.active.editingWorkoutId)return '';
    const done=trackDone?exercise.sets.filter(s=>s.done).length:0;
    const allDone=done&&done===exercise.sets.length;
    const undo=undoSwap?.next===exercise?`<div class="swap-undo"><span>Вместо «${esc(undoSwap.original.name)}»</span><button data-swap-undo>Отменить замену</button></div>`:'';
    if(allDone)return undo;
    return `${undo}<button data-swap class="btn full swap-button">${done?'Заменить оставшиеся подходы':'Заменить упражнение'}</button>`;
  }
  const addSet=async exercise=>{const previous=exercise.sets?.[exercise.sets.length-1]||{};exercise.sets=exercise.sets||[];exercise.sets.push({id:uid(),weight:previous.weight??'',reps:previous.reps??'',done:false});await changed();draw()};
  const navigate=delta=>{const next=currentIndex+delta;if(next<0||next>=exercises.length)return;currentIndex=next;draw()};
  const draw=()=>{
    const exercise=exercises[currentIndex];
    const sets=exercise.sets??=[];
    for(const set of sets)if(!set.id)set.id=uid();
    const swapped=exercise.replacedExercise||undoSwap?.next===exercise;
    if((trackDone&&!state.active?.editingWorkoutId||mode==='template'&&swapped)&&!transfers.has(exercise)){
      const previous=swapped?replacementHistory(exercise,trackDone):previousExercise(state.workouts,state.active,exercise,state.templates);
      transfers.set(exercise,previous?{...weightTransfer(sets,previous),time:previous.time,other:previous.other}:null);
    }
    const transfer=transfers.get(exercise);
    const live=trackDone&&!state.active?.editingWorkoutId;
    const goalUI=rangeControls(exercise,editable);
    const roleHelp=editable?'Нажми номер подхода, чтобы отметить разминку (Р) или снять отметку.':'Р — разминка';
    const help=editable||sets.some(s=>s.warmup===true)?`<div class="role-help">${roleHelp}</div>`:'';
    const previousCell=set=>{
      if(!transfer)return '';
      const old=transfer.source.get(set);
      return `<span class="previous-set">${old?`${esc(old.weight)} × ${esc(old.reps)}`:'—'}</span>`;
    };
    overlay.innerHTML=`<div class="modal exercise-set-modal ${transfer?'with-previous':''}"><div class="exercise-set-body"><div class="exercise-set-titlebar"><button class="icon-btn exercise-set-close" data-set-editor-close aria-label="Закрыть">⌄</button><div class="exercise-set-heading"><h2>${esc(exercise.name)}</h2><div class="exercise-set-group">${esc(exercise.group||'Упражнение')}${exercise.multiplier===2?' · объём ×2':''}</div></div><span class="exercise-set-count">${currentIndex+1}/${exercises.length}</span></div>${goalUI}<div class="load-tip" aria-live="polite"></div><div class="exercise-set-columns ${layout}"><span>#</span>${transfer?'<span>В прошлый<br>раз</span>':''}<span>КГ</span><span>ПОВТ.</span>${trackDone?'<span>✓</span>':isReadOnly?'<span>СТАТУС</span>':''}${editable?'<span></span>':''}</div><div class="exercise-set-list">${sets.length?sets.map((set,i)=>`<div class="exercise-set-row ${layout} ${trackDone&&set.done?'done':''} ${isReadOnly&&set.done===false?'incomplete':''}">${setRoleButton(set,i,editable)}${previousCell(set)}<input class="${transfer?.undo.has(set)?'weight-copied':''}" type="number" inputmode="decimal" step="0.5" value="${set.weight??''}" data-editor-field="weight" data-editor-sid="${set.id}" aria-label="Вес, подход ${i+1}" ${editable?'':'disabled'}><input type="number" inputmode="numeric" step="1" value="${set.reps??''}" data-editor-field="reps" data-editor-sid="${set.id}" aria-label="Повторения, подход ${i+1}" ${editable?'':'disabled'}>${trackDone?`<button class="check ${set.done?'on':''}" data-editor-toggle="${set.id}" aria-label="${set.done?'Снять выполнение':'Отметить выполненным'}, подход ${i+1}">✓</button>`:isReadOnly?`<span class="history-set-status ${set.done===false?'incomplete':''}">${set.done===false?'Не выполнен':'✓'}</span>`:''}${editable?`<button class="exercise-set-remove" data-editor-remove="${set.id}" aria-label="Удалить подход ${i+1}" ${sets.length<=1?'disabled':''}>−</button>`:''}</div>`).join(''):'<div class="empty exercise-set-empty">Нет подходов</div>'}</div>${help}${transfer?`<div class="previous-date">${transfer.other?'Из другой тренировки':'Прошлая тренировка'} · ${fmtDate(transfer.time)}</div><div class="weight-actions" aria-live="polite"></div>`:''}${swapControls(exercise)}${onDelete?'<button class="btn danger full exercise-delete" data-editor-delete-exercise>Удалить упражнение</button>':''}</div><div class="exercise-set-toolbar"><button class="exercise-toolbar-button" data-editor-previous aria-label="Предыдущее упражнение" ${currentIndex===0?'disabled':''}>‹</button><button class="exercise-toolbar-button" data-editor-add aria-label="Дублировать последний подход" ${editable?'':'disabled'}>+</button><button class="exercise-toolbar-close" data-set-editor-done aria-label="Закрыть редактор">⌄</button><button class="exercise-toolbar-button exercise-toolbar-next" data-editor-next aria-label="Следующее упражнение" ${currentIndex===exercises.length-1?'disabled':''}>›</button></div></div>`;
    const modalEl=overlay.querySelector('.exercise-set-modal');
    const updateAdvice=()=>{
      const area=modalEl.querySelector('.load-tip');
      area.textContent=mode==='template'?'':progressionText(exercise,transfer,live);
      area.hidden=!area.textContent;
    };
    updateAdvice();
    bindRangeControls(modalEl,exercise,async()=>{draw();await changed()});
    modalEl.querySelectorAll('[data-warmup]').forEach(button=>button.onclick=async()=>{
      const set=sets[Number(button.dataset.warmup)];
      set.warmup=set.warmup!==true;
      if(transfer){
        const next=weightTransfer(sets,transfer.previous,transfer.undo);
        Object.assign(transfer,next);
      }
      draw();
      await changed();
    });
    const updateWeightActions=()=>{
      if(!transfer)return;
      const area=modalEl.querySelector('.weight-actions');
      const undo=transfer.undo.size>0;
      area.innerHTML=undo?`<div class="weight-feedback">Веса перенесены · ${transfer.undo.size}<button>↶ Отменить</button></div>`:
        sets.some(transfer.eligible)?'<button class="btn full template-soft">Перенести прошлые веса</button>':'<div class="subtitle">Нет весов для переноса</div>';
      const button=area.querySelector('button');
      if(button)button.onclick=async()=>{
        if(undo)transfer.revert();else transfer.apply();
        draw();await changed();
      };
    };
    updateWeightActions();
    bindSwap(modalEl,exercise);
    modalEl.querySelector('[data-set-editor-close]').onclick=close;modalEl.querySelector('[data-set-editor-done]').onclick=close;
    modalEl.querySelector('[data-editor-previous]').onclick=()=>navigate(-1);modalEl.querySelector('[data-editor-next]').onclick=()=>navigate(1);
    modalEl.querySelector('[data-editor-add]').onclick=()=>editable&&addSet(exercise);
    modalEl.querySelectorAll('[data-editor-field]').forEach(input=>input.oninput=async event=>{const set=sets.find(s=>s.id===event.target.dataset.editorSid);if(!set)return;set[event.target.dataset.editorField]=event.target.value===''?'':Number(event.target.value);if(transfer&&event.target.dataset.editorField==='weight'){transfer.undo.delete(set);input.classList.remove('weight-copied');updateWeightActions()}updateAdvice();await changed()});
    modalEl.querySelectorAll('[data-editor-toggle]').forEach(button=>button.onclick=async()=>{const set=sets.find(s=>s.id===button.dataset.editorToggle);if(!set)return;set.done=!set.done;transfer?.undo.delete(set);await changed();draw()});
    modalEl.querySelectorAll('[data-editor-remove]').forEach(button=>button.onclick=async()=>{if(sets.length<=1)return;const index=sets.findIndex(s=>s.id===button.dataset.editorRemove);if(index<0)return;transfer?.undo.delete(sets[index]);if(transfer&&sets[index].warmup!==true)transfer.comparable=false;sets.splice(index,1);await changed();draw()});
    modalEl.querySelector('[data-editor-delete-exercise]')?.addEventListener('click',async()=>{if(confirm('Удалить упражнение?')){await onDelete(exercise);close()}})
  };
  overlay.addEventListener('click',event=>{if(event.target===overlay)close()});document.body.appendChild(overlay);draw()
}

function restSecondsLeft(w){return w?.restEndsAt?Math.max(0,Math.ceil((new Date(w.restEndsAt).getTime()-Date.now())/1000)):0}
function renderWorkout(){const w=state.active,editing=!!w.editingWorkoutId,elapsed=activeWorkoutElapsed(w),restLeft=restSecondsLeft(w),programLabel=w.programId&&w.programStageName?`<div class="notice workout-program-notice">Программа · ${esc(w.programStageName)}</div>`:'';
  const exHtml=w.exercises.length?w.exercises.map((e,i)=>compactExerciseRow(e,i,'workout')).join(''):`<div class="empty">Добавь первое упражнение</div>`;
  const round=w.mode==='circuit'?`<section class="card round-card"><div class="row between"><div><div class="workout-title">Круговой режим</div><div class="round-progress">Упражнения подряд → отдых после круга</div></div><span class="chip">Круг ${w.currentRound}/${w.plannedRounds||'∞'}</span></div><div id="restTimer" class="timer-display ${restLeft?'':'hidden'}">${timeMMSS(restLeft||w.roundRestSeconds||120)}</div><div class="row"><button class="btn full" data-action="round-done">Завершить круг</button><button class="btn primary full" data-action="rest">Отдых ${timeMMSS(w.roundRestSeconds||120)}</button></div></section>`:'';
  app.innerHTML=shell(`${programLabel}<div class="sticky-metrics"><div class="metric-grid"><div class="card"><div class="metric-label">Время</div><div class="metric-value" id="elapsed">${timeHHMMSS(elapsed)}</div></div><div class="card"><div class="metric-label">Рабочий объём</div><div class="metric-value" id="volume">${nfmt(workoutVolume(w))} кг</div></div></div></div><div class="field"><label>Название</label><input id="workoutName" value="${esc(w.name)}"></div><div class="stack" style="margin-top:10px"><div id="workoutExerciseList" class="stack">${exHtml}</div>${round}<button class="btn full" data-action="add-exercise">+ Добавить упражнение</button><button class="btn primary full" data-action="finish">${editing?'Сохранить изменения':'Завершить тренировку'}</button><button class="btn danger full" data-action="discard">${editing?'Отменить редактирование':'Удалить тренировку'}</button></div>${editing?'<div class="workout-edit-toolbar"><button class="workout-modal-close" data-action="close-editing" aria-label="Закрыть редактирование">⌄</button></div>':''}`,editing?'Редактирование':'Тренировка',editing?'Исходная длительность сохранена':'Автосохранение включено',true);
  app.querySelector('.app-shell')?.classList.toggle('editing-workout',editing);
  if(!editing)state.workoutTimer=setInterval(()=>{const el=app.querySelector('#elapsed');if(el)el.textContent=timeHHMMSS(activeWorkoutElapsed(w))},1000);
  if(w.restEndsAt)resumeRestTimer();
  bindWorkout();
}
function bindWorkout(){
  app.querySelector('#workoutName').oninput=async e=>{state.active.name=e.target.value;await saveActive()};
  bindExerciseReorder(app.querySelector('#workoutExerciseList'),state.active.exercises,async()=>{await saveActive();render()});
  app.querySelectorAll('[data-open-workout-exercise]').forEach(button=>button.onclick=()=>{const ex=state.active.exercises.find(x=>x.id===button.dataset.openWorkoutExercise);if(!ex)return;openExerciseSetEditor(state.active.exercises,ex.id,{mode:'workout',onChange:async()=>{await saveActive();refreshWorkoutNumbers()},onClose:render,onDelete:async current=>{state.active.exercises=state.active.exercises.filter(x=>x.id!==current.id);await saveActive()}})});
  app.querySelectorAll('[data-action="remove-exercise"]').forEach(b=>b.onclick=async()=>{if(confirm('Удалить упражнение из тренировки?')){state.active.exercises=state.active.exercises.filter(x=>x.id!==b.dataset.eid);await saveActive();render()}});
  app.querySelector('[data-action="add-exercise"]').onclick=()=>exercisePicker(async ex=>{appendExercise(state.active,exerciseFromChoice(ex,ex.plan||[{},{},{}],false));await saveActive();render()});
  app.querySelector('[data-action="finish"]').onclick=finishWorkout;
  const discard=async confirmed=>{const editing=!!state.active.editingWorkoutId;if(!confirmed&&!confirm(editing?'Отменить редактирование? Изменения не сохранятся.':'Удалить незавершённую тренировку?'))return false;await clearActive();state.screen='diary';render();return true};
  app.querySelector('[data-action="discard"]').onclick=()=>discard();
  app.querySelector('[data-action="close-editing"]')?.addEventListener('click',()=>discard());
  if(state.active.editingWorkoutId)bindSwipeDownClose(app.querySelector('.topbar'),()=>discard(true),{canClose:()=>confirm('Отменить редактирование? Изменения не сохранятся.')});
  app.querySelector('[data-action="round-done"]')?.addEventListener('click',async()=>{state.active.currentRound=(state.active.currentRound||1)+1;await saveActive();render()});
  app.querySelector('[data-action="rest"]')?.addEventListener('click',startRestTimer);
}
function refreshWorkoutNumbers(){const el=app.querySelector('#volume');if(el)el.textContent=`${nfmt(workoutVolume(state.active))} кг`}
function timeMMSS(sec){const m=Math.floor(sec/60),s=sec%60;return `${m}:${String(s).padStart(2,'0')}`}
function timeHHMMSS(sec){const h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=sec%60;return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`}
async function startRestTimer(){if(!state.active)return;state.active.restEndsAt=new Date(Date.now()+(state.active.roundRestSeconds||120)*1000).toISOString();await saveActive();resumeRestTimer()}
function resumeRestTimer(){clearInterval(state.restTimer);const el=app.querySelector('#restTimer'),tick=async()=>{const left=restSecondsLeft(state.active);if(el){el.classList.remove('hidden');el.textContent=timeMMSS(left)}if(left>0)return;clearInterval(state.restTimer);if(state.active?.restEndsAt){delete state.active.restEndsAt;await saveActive()}if(el)el.textContent='Готово'};tick();state.restTimer=setInterval(tick,1000)}
async function finishWorkout(){if(!state.active.exercises.length&&!confirm('Завершить тренировку без упражнений?'))return;const progress=workoutSetProgress(state.active);if(progress.incomplete){openFinishWorkoutConfirmation(progress);return}await saveFinishedWorkout()}
function openFinishWorkoutConfirmation(progress){const overlay=modal(`<div class="finish-workout-confirm"><h2>Есть невыполненные подходы</h2><div class="finish-workout-progress">Выполнено <strong>${progress.completed} из ${progress.total}</strong> подходов</div><div class="finish-workout-actions"><button class="btn primary full" data-modal-action="finish-as-is">Завершить как есть</button><button class="btn full" data-modal-action="finish-all">Отметить всё выполненным и завершить</button><button class="btn full" data-modal-action="continue-workout">Продолжить тренировку</button></div></div>`,m=>{m.querySelector('[data-modal-action="continue-workout"]').onclick=()=>overlay.remove();m.querySelector('[data-modal-action="finish-as-is"]').onclick=async()=>{overlay.remove();await saveFinishedWorkout()};m.querySelector('[data-modal-action="finish-all"]').onclick=async()=>{markAllWorkoutSetsDone(state.active);await saveActive();overlay.remove();await saveFinishedWorkout()}},'finish-workout-backdrop')}
async function saveFinishedWorkout(){const original=editingWorkoutOriginal(state.active);if(state.active.editingWorkoutId){const preservedDuration=durationSeconds(original)??activeWorkoutElapsed(state.active);state.active.durationSeconds=Math.max(0,preservedDuration);state.active.completedAt=original?.completedAt||new Date(new Date(state.active.startedAt).getTime()+state.active.durationSeconds*1000).toISOString();delete state.active.editingWorkoutId}else{state.active.completedAt=nowIso();state.active.durationSeconds=Math.floor((new Date(state.active.completedAt)-new Date(state.active.startedAt))/1000)}delete state.active.restEndsAt;state.active.updatedAt=nowIso();await DB.put('workouts',state.active);state.workouts=await DB.getAll('workouts');if(state.active.programId&&state.active.programStageId){const program=state.programs.find(item=>item.id===state.active.programId),stage=program&&programStages(program).find(item=>item.id===state.active.programStageId);if(program&&stage){const progress=stageProgress(state.workouts,program,stage);programCompletionNotice={title:'Тренировка засчитана в программу',text:`${stage.name}: ${progress.completed} из ${progress.target}${stageIsReady(state.workouts,program,stage)?' · ступень выполнена':''}`}}}completedForReview=state.active;await clearActive();state.screen='diary';render();window.scrollTo(0,0)}

function openCompletedWorkout(id){
  const workout=state.workouts.find(item=>item.id===id);if(!workout)return;
  const program=workout.programId&&state.programs.find(item=>item.id===workout.programId),stage=program&&programStages(program).find(item=>item.id===workout.programStageId);
  const programBlock=program?`<div class="notice" style="margin-top:12px"><strong>Учтена в программе</strong><br>${esc(program.name)} · ${esc(stage?.name||workout.programStageName||'Ступень')}</div>`:'';
  const review=templateReview(workout);
  const update=review?.changes.length?'<button class="btn full template-soft tu-offer" data-review>Обновить шаблон по результатам ›</button>':'';
  const unlinkButton=program?'<button class="btn full" data-modal-action="unlink-program">Убрать из программы</button>':'';
  modal(`<div class="workout-detail-scroll"><div class="workout-modal-header" data-workout-close-handle><span class="workout-drag-handle" aria-hidden="true"></span><h2>${esc(workout.name)}</h2></div><div class="metric-grid"><div class="card"><div class="metric-label">Объём</div><div class="metric-value">${nfmt(workoutVolume(workout))} кг</div></div><div class="card"><div class="metric-label">Время</div><div class="metric-value">${durationLabel(durationSeconds(workout))}</div></div></div>${programBlock}${update}<div class="stack compact-history-exercises" style="margin-top:12px">${workout.exercises.map((exercise,index)=>compactExerciseRow(exercise,index,'history')).join('')}<button class="btn full" data-modal-action="edit-workout">Редактировать</button>${unlinkButton}<button class="btn danger full" data-modal-action="delete-workout">Удалить тренировку</button></div></div><div class="workout-close-toolbar"><button class="workout-modal-close" data-modal-action="close-workout" aria-label="Закрыть тренировку">⌄</button></div>`,modalEl=>{
    const close=()=>closeModal();
    modalEl.querySelector('[data-modal-action="close-workout"]').onclick=close;
    modalEl.querySelector('[data-review]')?.addEventListener('click',()=>{close();openTemplateReview([review])});
    bindSwipeDownClose(modalEl.querySelector('[data-workout-close-handle]'),close);
    modalEl.querySelectorAll('[data-open-history-exercise]').forEach(button=>button.onclick=()=>{const exercise=workout.exercises.find(item=>item.id===button.dataset.openHistoryExercise);if(exercise)openExerciseSetEditor(workout.exercises,exercise.id,{mode:'history'})});
    modalEl.querySelector('[data-modal-action="unlink-program"]')?.addEventListener('click',async()=>{if(!confirm('Убрать эту тренировку из программы? Сама тренировка останется в дневнике.'))return;delete workout.programId;delete workout.programStageId;delete workout.programStageName;delete workout.countsTowardProgram;await DB.put('workouts',workout);state.workouts=await DB.getAll('workouts');closeModal();render()});
    modalEl.querySelector('[data-modal-action="delete-workout"]').onclick=async()=>{if(confirm('Удалить тренировку?')){workout.deletedAt=nowIso();await DB.put('workouts',workout);state.workouts=await DB.getAll('workouts');closeModal();render()}};
    modalEl.querySelector('[data-modal-action="edit-workout"]').onclick=async()=>{state.active=structuredClone(workout);state.active.completedAt=null;state.active.editingWorkoutId=workout.id;state.active.startedAt=workout.startedAt;await saveActive();closeModal();state.screen='workout';render()};
  },'workout-detail-backdrop');
}

function renderTemplates(){const ts=state.templates.filter(t=>!t.deletedAt);const cards=ts.length?ts.map(t=>`<article class="card compact-template-card"><span class="template-color compact-template-color" style="background:${t.color||COLORS[0]}"></span><div class="grow compact-template-copy"><div class="workout-title compact-template-title">${esc(t.name)}</div><div class="compact-template-meta">${t.mode==='circuit'?`Круговая · ${t.rounds||1} круг. · отдых ${timeMMSS(t.roundRestSeconds||120)}`:`Обычная · ${t.exercises?.length||0} упр.`}</div></div><button class="btn compact-template-start" data-start-template="${t.id}" aria-label="Начать тренировку из шаблона ${esc(t.name)}">Старт</button><button class="icon-btn compact-template-edit" data-edit-template="${t.id}" aria-label="Редактировать шаблон ${esc(t.name)}">⋯</button></article>`).join(''):`<div class="empty">Шаблонов пока нет.</div>`;app.innerHTML=shell(`<div class="stack compact-template-stack">${sectionInfo('templates')}${ts.length?'<button class="btn full template-soft" data-review-all>Обновить по результатам</button>':''}${cards}<button class="btn full" data-action="new-template">+ Новый шаблон</button></div>`,'Библиотека','');app.querySelector('[data-review-all]')?.addEventListener('click',()=>reviewLatestTemplates(ts));app.querySelector('[data-action="new-template"]').onclick=()=>templateEditor();app.querySelectorAll('[data-start-template]').forEach(b=>b.onclick=()=>startFromTemplate(state.templates.find(t=>t.id===b.dataset.startTemplate)));app.querySelectorAll('[data-edit-template]').forEach(b=>b.onclick=()=>templateEditor(state.templates.find(t=>t.id===b.dataset.editTemplate)))}

function templateEditor(existing=null,{fromProgram=false,onReturn,copy=null}={}){
  const t=existing?structuredClone(existing):{id:uid(),name:'Новый шаблон',color:COLORS[0],mode:'normal',rounds:4,roundRestSeconds:120,exercises:[],createdAt:nowIso()};
  if(copy){
    Object.assign(t,{name:copy.name+' · копия',color:copy.color,mode:copy.mode,rounds:copy.rounds,
      roundRestSeconds:copy.roundRestSeconds,exercises:structuredClone(copy.exercises||[])});
    t.exercises.forEach(e=>{e.id=uid();(e.sets||[]).forEach(s=>s.id=uid())});
  }
  normalizeTemplateExercises(t);
  const close=saved=>{
    if(!overlay.isConnected)return;
    clearExerciseDragGhosts();overlay.remove();
    render();onReturn?.(saved);
  };
  const overlay=modal(`<div class="editor-modal-header" data-editor-close-handle><span class="workout-drag-handle" aria-hidden="true"></span><h2>${existing?'Шаблон':'Новый шаблон'}</h2></div><div class="stack">
    ${existing?templateUsage(existing):''}
    ${fromProgram?'<div class="notice">'+(existing?'Изменения сохранятся во всех программах.':'Шаблон сохранится в библиотеке. Чтобы закрепить его в ступени, сохрани программу.')+'</div>':''}
    <div class="field"><label>Название</label><input id="tName" value="${esc(t.name)}"></div><div class="field"><label>Цвет</label><div class="color-row">${COLORS.map(c=>`<button class="color-dot ${c===t.color?'selected':''}" style="background:${c}" data-color="${c}" aria-label="Цвет"></button>`).join('')}</div></div><div class="field"><label>Тип</label><select id="tMode"><option value="normal" ${t.mode==='normal'?'selected':''}>Обычная</option><option value="circuit" ${t.mode==='circuit'?'selected':''}>Круговая</option></select></div><div id="circuitFields" class="stack ${t.mode==='circuit'?'':'hidden'}"><div class="field"><label>Количество кругов</label><input id="tRounds" type="number" min="1" value="${t.rounds||4}"></div><div class="field"><label>Отдых после круга, сек</label><input id="tRest" type="number" min="0" value="${t.roundRestSeconds??120}"></div></div><div><div class="group-title">Упражнения</div><div id="tExercises" class="stack">${t.exercises.map((e,i)=>compactExerciseRow(e,i,'template')).join('')}</div><button class="btn full" data-modal-action="add-template-ex">+ Добавить упражнение</button></div><div class="modal-actions"><button class="btn" data-modal-action="cancel">Отмена</button><button class="btn primary" data-modal-action="save">Сохранить</button></div>${existing&&!fromProgram?'<button class="btn danger full" data-modal-action="delete">Удалить шаблон</button>':''}</div>`,m=>{
  bindSwipeDownClose(m.querySelector('[data-editor-close-handle]'),()=>close());
    let color=t.color;const mode=m.querySelector('#tMode');const redrawCircuit=()=>m.querySelector('#circuitFields').classList.toggle('hidden',mode.value!=='circuit');mode.onchange=redrawCircuit;m.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{color=b.dataset.color;m.querySelectorAll('[data-color]').forEach(x=>x.classList.toggle('selected',x===b))});
    m.querySelector('[data-modal-action="cancel"]').onclick=()=>close();m.querySelector('[data-modal-action="add-template-ex"]').onclick=()=>exercisePicker(ex=>{appendExercise(t,exerciseFromChoice(ex,ex.plan||[{reps:10},{reps:10},{reps:10}],true));renderTemplateExerciseRows(m,t)});
    bindTemplateRows(m,t);
    m.querySelector('[data-modal-action="save"]').onclick=async()=>{t.name=m.querySelector('#tName').value.trim()||'Шаблон';t.color=color;t.mode=mode.value;t.rounds=Number(m.querySelector('#tRounds')?.value)||4;t.roundRestSeconds=Number(m.querySelector('#tRest')?.value??120);
      normalizeExerciseOrder(t);
      t.updatedAt=nowIso();
      overlay.inert=true;
      try{
        if(existing)await writeTemplateBatch([{before:existing,after:t}]);
        else await DB.put('templates',t);
        state.templates=await DB.getAll('templates');
      }catch{overlay.inert=false;alert('Не удалось сохранить шаблон. Проверь актуальную версию.');return}
      close(t);
    };
    m.querySelector('[data-modal-action="delete"]')?.addEventListener('click',async()=>{if(confirm('Удалить шаблон?')){t.deletedAt=nowIso();await DB.put('templates',t);state.templates=await DB.getAll('templates');closeModal();render()}})
  },'template-editor');
  overlay.addEventListener('click',event=>{
    if(event.target===overlay){event.stopImmediatePropagation();close()}
  },true);
}
function renderTemplateExerciseRows(m,t){const box=m.querySelector('#tExercises');box.innerHTML=t.exercises.map((e,i)=>compactExerciseRow(e,i,'template')).join('');bindTemplateRows(m,t)}
function bindTemplateRows(m,t){bindExerciseReorder(m.querySelector('#tExercises'),t.exercises,()=>renderTemplateExerciseRows(m,t));m.querySelectorAll('[data-open-template-exercise]').forEach(button=>button.onclick=()=>{const ex=t.exercises.find(x=>x.id===button.dataset.openTemplateExercise);if(ex)openExerciseSetEditor(t.exercises,ex.id,{mode:'template',onClose:()=>renderTemplateExerciseRows(m,t)})});m.querySelectorAll('[data-remove-te]').forEach(button=>button.onclick=()=>{t.exercises=t.exercises.filter(e=>e.id!==button.dataset.removeTe);normalizeExerciseOrder(t);renderTemplateExerciseRows(m,t)})}

function programStageTemplates(stage){return (stage.templateIds||[]).map(id=>state.templates.find(template=>template.id===id&&!template.deletedAt)).filter(Boolean)}

function ongoingPrograms(){
  return state.programs.filter(p=>!p.deletedAt&&!p.completedAt&&activeProgramStage(p));
}
function pinnedProgram(programs){
  return programs.find(p=>p.id===state.pinnedProgramId)||programs[0]||null;
}
function stageLaunch(program){
  const stage=activeProgramStage(program);
  const template=recommendedStageTemplate(state.workouts,program,stage,programStageTemplates(stage));
  return {stage,template};
}
function launchAttrs(program,stage,template){
  const action=template?`data-start-program-template="${esc(template.id)}"`:'data-start-program-blank';
  return `${action} data-program-id="${esc(program.id)}" data-stage-id="${esc(stage.id)}"`;
}
function bindProgramLaunches(root){
  root.querySelectorAll('[data-start-program-template],[data-start-program-blank]').forEach(button=>button.onclick=()=>{
    const program=ongoingPrograms().find(item=>item.id===button.dataset.programId);
    const stage=program&&activeProgramStage(program);
    if(!stage||stage.id!==button.dataset.stageId)return;
    const template=programStageTemplates(stage).find(t=>t.id===button.dataset.startProgramTemplate);
    if(!template&&button.hasAttribute('data-start-program-template'))return;
    if(root!==app)closeModal();
    if(template)startFromTemplate(template,{programId:program.id,stageId:stage.id,stageName:stage.name});
    else startBlankWorkout({programId:program.id,stageId:stage.id,stageName:stage.name});
  });
}
function stageMeter(count){
  const percent=Math.min(100,100*count.completed/count.target);
  return `<div class="program-progress" aria-label="${count.completed} из ${count.target} тренировок"><div style="width:${percent}%"></div></div>`;
}
function renderProgramCardWithDuration(program,pinned=false){
  const stages=programStages(program),stage=activeProgramStage(program),id=esc(program.id);
  if(!stage)return `<button class="btn full" data-edit-program="${id}">${esc(program.name)} · Добавить ступень</button>`;
  const count=stageProgress(state.workouts,program,stage),time=stageTimeProgress(stage);
  const ready=count.ready&&time.ready,next=nextProgramStage(program,stage);
  const templates=programStageTemplates(stage);
  const suggested=recommendedStageTemplate(state.workouts,program,stage,templates);
  const rows=(suggested?[suggested,...templates.filter(t=>t.id!==suggested.id)]:[]).map(t=>{
    const first=t===suggested;
    return `<div class="plan-row ${first?'suggested':''}">
      <button class="plan-preview" data-preview-template="${esc(t.id)}" data-plan="${id}"><span class="template-color" style="background:${t.color||COLORS[0]}"></span><span class="grow"><strong>${esc(t.name)}</strong>${first?'<small>Рекомендуется следующей</small>':''}</span></button>
      <button class="plan-play" ${launchAttrs(program,stage,t)} aria-label="Начать · ${esc(t.name)}">▶</button></div>`;
  }).join('');
  const transition=ready?`<button class="btn full primary" data-advance-program="${id}">${next?'Перейти к ступени «'+esc(next.name)+'»':'Завершить программу'}</button>`:
    next?`<button class="early-step" data-advance-program="${id}"><span class="grow">Далее · ${esc(next.name)}</span><strong>Перейти досрочно ›</strong></button>`:'';
  const timing=time.targetWeeks?(time.ready?`✓ Срок ${time.targetWeeks} нед. пройден`:`Срок · ${time.completedWeeks} из ${time.targetWeeks} нед.`):'';
  return `<article class="card program-card">
    <div class="row between"><div class="grow">${pinned?'<div class="plan-pin">◆ В дневнике</div>':''}<div class="plan-title">${esc(program.name)}</div></div><button class="icon-btn" data-edit-program="${id}" aria-label="Редактировать программу">⋯</button></div>
    <div class="row between plan-stage"><strong class="grow">Ступень ${stages.findIndex(x=>x.id===stage.id)+1} · ${esc(stage.name)}</strong><button class="plan-link" data-roadmap="${id}">Все ступени (${stages.length}) ›</button></div>
    <div class="row between"><span>Тренировки</span><strong>${count.completed} из ${count.target}</strong></div>
    ${stageMeter(count)}
    <div class="row between program-progress-copy"><span>${count.ready?'Цель достигнута':'Ещё '+pluralWorkouts(count.remaining)}</span><span class="${time.ready?'time-done':''}">${timing}</span></div>
    ${transition}
    <div class="plan-choices">${rows||'<div class="subtitle">В ступени пока нет шаблонов.</div>'}</div>
    <div class="row between plan-footer"><button ${launchAttrs(program,stage,null)}>+ Своя тренировка</button><button data-count-history="${id}">↶ Учесть из истории</button></div>
    ${pinned?'':`<button class="btn full template-soft" data-pin="${id}">Закрепить в дневнике</button>`}
  </article>`;
}
function stageHistoryCandidates(stage){
  const templates=programStageTemplates(stage);
  const ids=new Set(templates.map(template=>template.id));
  const names=new Set(templates.map(template=>stageTemplateName(template.name)));
  return state.workouts.filter(workout=>!workout.deletedAt && workout.completedAt && !workout.programId &&
    (ids.has(workout.templateId)||names.has(stageTemplateName(workout.name))))
    .sort((a,b)=>new Date(b.startedAt)-new Date(a.startedAt));
}
function openProgramHistoryPicker(programId){const program=state.programs.find(item=>item.id===programId),stage=program&&activeProgramStage(program);if(!program||!stage)return;const workouts=stageHistoryCandidates(stage),rows=workouts.length?workouts.map(workout=>`<button class="list-item workout-choice" data-count-history-workout="${workout.id}"><span><span class="workout-title">${esc(workout.name)}</span><span class="subtitle">${esc(fmtDate(workout.startedAt))} · ${esc(workoutMeta(workout))}</span></span><span>+</span></button>`).join(''):'<div class="empty">Нет завершённых тренировок из шаблонов этой ступени, которые ещё не учтены в программе.</div>';modal(`<h2>Учесть тренировку</h2><div class="subtitle">Выбери завершённую тренировку из истории. Её данные не изменятся — добавится только связь со ступенью «${esc(stage.name)}».</div><div class="card" style="margin-top:12px">${rows}</div>`,modalEl=>modalEl.querySelectorAll('[data-count-history-workout]').forEach(button=>button.onclick=async()=>{const workout=state.workouts.find(item=>item.id===button.dataset.countHistoryWorkout);if(!workout)return;if(!confirm(`Учесть тренировку «${workout.name}» в ступени «${stage.name}»?`))return;workout.programId=program.id;workout.programStageId=stage.id;workout.programStageName=stage.name;workout.countsTowardProgram=true;await DB.put('workouts',workout);state.workouts=await DB.getAll('workouts');closeModal();render()}))}
let selectedProgramId=null,showStages=false;
function programSummary(p){
  const stage=activeProgramStage(p),progress=stage&&stageProgress(state.workouts,p,stage);
  const detail=p.completedAt?'Программа завершена':stage?`${stage.name} · ${progress.completed} из ${progress.target}`:'Добавь первую ступень';
  return `<button class="card plan-summary" ${stage?'data-open-program':'data-edit-program'}="${esc(p.id)}"><span class="grow"><strong>${esc(p.name)}</strong><small>${esc(detail)}</small></span>›</button>`;
}
function stagesView(program){
  const current=activeProgramStage(program),stages=programStages(program);
  const rows=stages.map((stage,i)=>{
    const transition=(program.stageTransitions||[]).find(t=>t.fromStageId===stage.id);
    const past=!!transition||program.completedAt||i<stages.findIndex(x=>x.id===current?.id);
    const active=!past&&stage.id===current?.id;
    const count=stageProgress(state.workouts,program,stage);
    const status=transition?.early?'Досрочный переход':past?'Пройдена':active?'Сейчас':'Впереди';
    const timing=stage.minWeeks?` · минимум ${stage.minWeeks} нед.`:'';
    const templates=programStageTemplates(stage).map(t=>esc(t.name)).join(' · ');
    return `<div class="stage-overview ${active?'current-stage':''}">
      <div class="row between"><strong class="grow">${i+1}. ${esc(stage.name)}</strong><small>${status}</small></div>
      <div class="subtitle">${active||past?`Тренировки · ${count.completed} из ${count.target}`:pluralWorkouts(count.target)}${timing}</div>
      ${transition?.early&&transition.completedWorkouts!==count.completed?`<div class="subtitle">На момент перехода · ${transition.completedWorkouts} из ${transition.targetWorkouts}</div>`:''}
      ${active||past?stageMeter(count):''}<div class="stage-names">${templates||'Своя тренировка'}</div></div>`;
  }).join('');
  return `<button class="plan-link" data-stage-back>‹ К программе</button><div class="card">${rows}</div><button class="btn full" data-edit-program="${esc(program.id)}">Изменить план</button>`;
}
function renderPrograms(){
  const plans=state.programs.filter(p=>!p.deletedAt),pinned=pinnedProgram(ongoingPrograms());
  const selected=plans.find(p=>p.id===selectedProgramId);
  const others=plans.filter(p=>!p.completedAt&&p!==pinned),archive=plans.filter(p=>p.completedAt);
  let content,title='Программы',subtitle='';
  if(selected&&showStages){
    title='Все ступени';subtitle=selected.name;
    content=stagesView(selected);
  }else if(selected&&selected!==pinned&&!selected.completedAt){
    content=`<button class="plan-link" data-nav="programs">‹ Все программы</button>${renderProgramCardWithDuration(selected)}`;
  }else{
    selectedProgramId=null;showStages=false;
    content=`${pinned?renderProgramCardWithDuration(pinned,true):'<div class="empty">Нет текущей программы. Создай её из шаблонов в библиотеке.</div>'}
      ${others.length?`<strong>Другие программы</strong>${others.map(programSummary).join('')}`:''}
      ${archive.length?`<details class="plans-archive"><summary>Завершённые · ${archive.length}</summary>${archive.map(programSummary).join('')}</details>`:''}
      <button class="btn full" data-action="new-program">+ Новая программа</button>${sectionInfo('programs')}`;
  }
  app.innerHTML=shell(`<div class="stack plans">${content}</div>`,title,subtitle);
  app.querySelector('[data-action="new-program"]')?.addEventListener('click',()=>programEditor());
  const find=id=>plans.find(p=>p.id===id);
  app.querySelectorAll('[data-edit-program]').forEach(b=>b.onclick=()=>programEditor(find(b.dataset.editProgram)));
  app.querySelectorAll('[data-open-program],[data-roadmap]').forEach(b=>b.onclick=()=>{
    selectedProgramId=b.dataset.openProgram||b.dataset.roadmap;
    showStages=!!b.dataset.roadmap||!!find(selectedProgramId)?.completedAt;
    render();window.scrollTo(0,0);
  });
  app.querySelector('[data-stage-back]')?.addEventListener('click',()=>{
    showStages=false;if(selected.completedAt)selectedProgramId=null;render();
  });
  app.querySelectorAll('[data-pin]').forEach(b=>b.onclick=async()=>{
    const id=b.dataset.pin;
    if(!confirm(`Закрепить «${find(id).name}» в дневнике? Прогресс обеих программ сохранится.`))return;
    await DB.put('settings',{id:'pinnedProgramId',value:id});
    state.pinnedProgramId=id;selectedProgramId=null;render();window.scrollTo(0,0);
  });
  app.querySelectorAll('[data-preview-template]').forEach(b=>b.onclick=()=>{
    const program=find(b.dataset.plan),stage=activeProgramStage(program);
    const t=programStageTemplates(stage).find(t=>t.id===b.dataset.previewTemplate);
    if(!t)return;
    const latest=latestTemplateResults(state.workouts,state.templates).get(t.id);
    const review=latest&&compareTemplate(t,latest,latest);
    const rows=(t.exercises||[]).map(e=>`<div class="list-item"><div><strong>${esc(e.name)}</strong><div class="subtitle">${(e.sets||[]).map(s=>`${esc(s.weight)} × ${esc(s.reps)}`).join(' · ')}</div></div></div>`).join('');
    modal(`<h2>${esc(t.name)}</h2><div class="subtitle">${esc(program.name)} · ${esc(stage.name)}</div>${rows}
      <div class="stack tu-preview"><button class="btn full" data-edit-plan>Редактировать шаблон</button>
      ${review?.changes.length?'<button class="btn template-soft full" data-review-plan>Обновить по результатам</button>':''}</div>
      <div class="modal-actions"><button class="btn" data-close>Закрыть</button><button class="btn primary" ${launchAttrs(program,stage,t)}>Начать</button></div>`,m=>{
      m.querySelector('[data-edit-plan]').onclick=()=>{closeModal();templateEditor(t,{fromProgram:true})};
      m.querySelector('[data-review-plan]')?.addEventListener('click',()=>{closeModal();openTemplateReview([review])});
      m.querySelector('[data-close]').onclick=closeModal;bindProgramLaunches(m);
    });
  });
  bindProgramLaunches(app);
}
function advanceProgram(programId){
  const program=ongoingPrograms().find(item=>item.id===programId);
  if(!program)return;
  const stage=activeProgramStage(program),next=nextProgramStage(program,stage);
  const count=stageProgress(state.workouts,program,stage),time=stageTimeProgress(stage);
  const early=!count.ready||!time.ready;
  if(early&&!next)return;
  const action=next?`Перейти к ступени «${esc(next.name)}»`:'Завершить программу';
  modal(`<div class="stack"><h2>${early?'Перейти досрочно?':next?'Перейти дальше?':'Завершить программу?'}</h2>
    <strong>${esc(stage.name)} · ${count.completed} из ${count.target} тренировок</strong>${stageMeter(count)}
    <div class="subtitle">Фактический результат сохранится.${time.ready?'':` Прошло ${time.completedWeeks} из ${time.targetWeeks} нед.`}</div>
    ${next?`<div>Далее · ${esc(next.name)}<div class="subtitle">${pluralWorkouts(next.targetWorkouts)}${next.minWeeks?` · от ${next.minWeeks} нед.`:''} · старт сегодня</div></div>`:''}
    <button class="btn full primary" data-transition>${action}</button><button class="btn full" data-cancel>Остаться на текущей ступени</button></div>`,m=>{
    m.querySelector('[data-cancel]').onclick=closeModal;
    m.querySelector('[data-transition]').onclick=async event=>{
      event.currentTarget.disabled=true;
      const updated=structuredClone(program);
      if(next){
        updated.stages.find(item=>item.id===next.id).startedAt=dateInputValue();
        updated.activeStageId=next.id;
        updated.stageTransitions=[...(updated.stageTransitions||[]),{fromStageId:stage.id,toStageId:next.id,at:nowIso(),completedWorkouts:count.completed,targetWorkouts:count.target,early}];
      }else updated.completedAt=nowIso();
      try{
        await DB.put('programs',updated);
        state.programs=await DB.getAll('programs');
        m.closest('.modal-backdrop').remove();render();window.scrollTo(0,0);
      }catch{m.querySelector('[data-transition]').disabled=false;alert('Не удалось сохранить переход. Попробуй ещё раз.')}
    };
  });
}
function newProgramStage(number){
  return {id:uid(),name:`Ступень ${number}`,templateIds:[],targetWorkouts:8,minWeeks:0,startedAt:''};
}
function programDraft(existing){
  const draft=existing?structuredClone(existing):{id:uid(),name:'Новая программа',createdAt:nowIso()};
  if(!draft.stages?.length)draft.stages=programStages(draft).map(stage=>({...stage,legacy:undefined}));
  if(!draft.stages.length)draft.stages.push(newProgramStage(1));
  draft.stages.forEach((stage,i)=>{
    stage.id=stage.id||uid();
    stage.name=String(stage.name||`Ступень ${i+1}`);
    stage.templateIds=Array.isArray(stage.templateIds)?stage.templateIds:[];
    stage.targetWorkouts=Math.max(1,Number(stage.targetWorkouts)||8);
    stage.minWeeks=Math.max(0,Number(stage.minWeeks)||0);
  });
  const active=draft.stages.find(stage=>stage.id===draft.activeStageId)||draft.stages[0];
  draft.activeStageId=active.id;
  if(!active.startedAt)active.startedAt=dateInputValue();
  else if(!/^\d{4}-\d{2}-\d{2}$/.test(active.startedAt))active.startedAt=dateInputValue(active.startedAt)||dateInputValue();
  return draft;
}
function stageEditorStatus(program,stage){
  const index=program.stages.indexOf(stage);
  const transition=program.stageTransitions?.find(t=>t.fromStageId===stage.id);
  if(transition?.early)return 'Досрочный переход';
  if(program.completedAt||transition||index<program.stages.findIndex(item=>item.id===program.activeStageId))return 'Пройдена';
  return stage.id===program.activeStageId?'Текущая':'В плане';
}
function canChangeStageOrder(program,stage){
  return !!stage&&stageEditorStatus(program,stage)==='В плане'&&
    !stageWorkoutCount(state.workouts,program.id,stage.id)&&
    !(state.active?.programId===program.id&&state.active.programStageId===stage.id);
}
function stageStepper(field,label,value,min){
  return `<div><label for="pe-${field}">${label}</label><div class="pe-stepper">
    <button data-adjust="-1" aria-label="Уменьшить · ${label}" ${value<=min?'disabled':''}>−</button>
    <input id="pe-${field}" type="number" inputmode="numeric" min="${min}" step="1" value="${value}" data-limit="${field}">
    <button data-adjust="1" aria-label="Увеличить · ${label}">+</button></div></div>`;
}
function programEditor(existing=null){
  const program=programDraft(existing),stages=program.stages;
  let stage=stages.find(item=>item.id===program.activeStageId);
  const available=state.templates.filter(t=>!t.deletedAt);
  const templates=new Map(available.map(t=>[t.id,t]));
  const original=JSON.stringify(program);
  let saving=false;
  const overlay=modal('',null,'plan-editor');
  const panel=overlay.querySelector('.modal');
  const canLeave=()=>!saving&&(JSON.stringify(program)===original||confirm('Закрыть без сохранения изменений?'));
  const close=()=>{clearExerciseDragGhosts();overlay.remove()};
  function cancel(){if(canLeave())close()}
  overlay.addEventListener('click',event=>{
    if(event.target===overlay){event.stopImmediatePropagation();cancel()}
  },true);

  function sheet(title,body,bind){
    const dialog=modal(`<div class="row between"><strong class="grow">${esc(title)}</strong><button class="icon-btn" data-dismiss aria-label="Закрыть">×</button></div>${body}`,null,'plan-sheet');
    const box=dialog.querySelector('.modal');
    const dismiss=()=>{dialog.remove();overlay.inert=false};
    overlay.inert=true;
    dialog.addEventListener('click',event=>{if(event.target===dialog)dismiss()});
    box.querySelector('[data-dismiss]').onclick=dismiss;
    bind(box,dismiss);
  }
  async function persist(deleting=false){
    if(saving)return;
    const record=deleting?structuredClone(existing):structuredClone(program);
    if(deleting)record.deletedAt=nowIso();
    else{
      record.name=record.name.trim()||'Программа';
      record.stages.forEach((item,i)=>{item.name=item.name.trim()||`Ступень ${i+1}`});
      record.templateIds=[...new Set(record.stages.flatMap(item=>item.templateIds))];
    }
    saving=true;
    panel.inert=true;
    try{
      // IndexedDB returns programs in key order. Preserve the implicit pin before a new ID can sort first.
      const currentPin=pinnedProgram(ongoingPrograms());
      if(!existing&&currentPin&&currentPin.id!==state.pinnedProgramId){
        await DB.put('settings',{id:'pinnedProgramId',value:currentPin.id});
        state.pinnedProgramId=currentPin.id;
      }
      await DB.put('programs',record);
      state.programs=await DB.getAll('programs');
    }catch{
      saving=false;panel.inert=false;alert('Не удалось сохранить программу. Попробуй ещё раз.');return;
    }
    close();render();
  }
  function rename(){
    sheet('Название программы',`<input id="pName" aria-label="Название программы" value="${esc(program.name)}"><button class="btn primary full" data-rename>Готово</button>`,(box,dismiss)=>{
      const input=box.querySelector('input');
      input.focus();input.select();
      const apply=()=>{program.name=input.value.trim()||program.name;dismiss();draw()};
      box.querySelector('[data-rename]').onclick=apply;
      input.onkeydown=e=>{if(e.key==='Enter')apply()};
    });
  }
  function addStage(){
    if(program.completedAt)return;
    stage=newProgramStage(stages.length+1);stages.push(stage);draw();
  }
  function manage(){
    const rows=stages.map((item,i)=>{
      const count=stageProgress(state.workouts,program,item);
      const status=stageEditorStatus(program,item);
      const movable=canChangeStageOrder(program,item);
      return `<div class="pe-manage-row">
        <button data-select="${i}" class="grow"><strong>${i+1}. ${esc(item.name)}</strong>
          <small>${status} · ${count.completed} из ${count.target}${item.minWeeks?' · от '+item.minWeeks+' нед.':''}</small></button>
        ${movable?`<button data-shift="-1" data-pos="${i}" aria-label="Поднять ступень" ${canChangeStageOrder(program,stages[i-1])?'':'disabled'}>↑</button>
          <button data-shift="1" data-pos="${i}" aria-label="Опустить ступень" ${canChangeStageOrder(program,stages[i+1])?'':'disabled'}>↓</button>
          <button data-remove-stage="${i}" class="pe-red" aria-label="Удалить ступень">×</button>`:''}</div>`;
    }).join('');
    sheet('Все ступени',`<div>${rows}</div>
      ${program.completedAt?'':'<button class="btn full" data-append>+ Добавить ступень</button>'}
      ${existing?'<button class="btn full danger" data-modal-action="delete">Удалить программу</button>':''}`,(box,dismiss)=>{
      box.querySelectorAll('[data-select]').forEach(b=>b.onclick=()=>{stage=stages[+b.dataset.select];dismiss();draw()});
      box.querySelectorAll('[data-shift]').forEach(b=>b.onclick=()=>{
        const i=+b.dataset.pos,j=i+Number(b.dataset.shift);
        if(!canChangeStageOrder(program,stages[i])||!canChangeStageOrder(program,stages[j]))return;
        [stages[i],stages[j]]=[stages[j],stages[i]];
        const offset=box.scrollTop;dismiss();draw();manage();document.querySelector('.plan-sheet .modal').scrollTop=offset;
      });
      box.querySelectorAll('[data-remove-stage]').forEach(b=>b.onclick=()=>{
        const i=+b.dataset.removeStage,item=stages[i];
        if(!canChangeStageOrder(program,item)||!confirm(`Убрать ступень «${item.name}»? Шаблоны сохранятся.`))return;
        stages.splice(i,1);
        if(item===stage)stage=stages[i-1];
        dismiss();draw();manage();
      });
      box.querySelector('[data-append]')?.addEventListener('click',()=>{dismiss();addStage()});
      box.querySelector('[data-modal-action="delete"]')?.addEventListener('click',()=>{
        if(confirm('Удалить программу? История тренировок сохранится.')){dismiss();persist(true)}
      });
    });
  }
  function editStageTemplate(existing=null,copy=null){
    overlay.inert=true;
    templateEditor(existing,{fromProgram:true,copy,onReturn:saved=>{
      overlay.inert=false;
      if(!saved)return;
      available.splice(0,available.length,...state.templates.filter(t=>!t.deletedAt));
      templates.clear();
      available.forEach(t=>templates.set(t.id,t));
      if(!existing)stage.templateIds.push(saved.id);
      draw(true);
    }});
  }
  function pickTemplate(){
    const choices=available.filter(t=>!stage.templateIds.includes(t.id));
    const rows=choices.map((t,i)=>`<button class="pe-pick" data-pick="${i}"><span class="template-color" style="background:${t.color||COLORS[0]}"></span><span class="grow">${esc(t.name)}</span>＋</button>`).join('');
    sheet('Добавить шаблон','<button class="pe-pick" data-create-template>＋ Создать новый шаблон</button>'+rows,(box,dismiss)=>{
      box.querySelector('[data-create-template]').onclick=()=>{dismiss();editStageTemplate()};
      box.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
        stage.templateIds.push(choices[+b.dataset.pick].id);
        dismiss();draw();const list=panel.querySelector('.pe-scroll');list.scrollTop=list.scrollHeight;
      });
    });
  }
  function templateOptions(index){
    const ids=stage.templateIds;
    const item=templates.get(ids[index]);
    sheet(item?.name||'Недоступный шаблон',`<div>
      ${item?'<button class="pe-pick" data-edit-item>Редактировать шаблон</button><button class="pe-pick" data-copy-item>Добавить копию в ступень</button>':''}
      <button class="pe-pick" data-move="-1" ${index===0?'disabled':''}>↑ Выше</button>
      <button class="pe-pick" data-move="1" ${index===ids.length-1?'disabled':''}>↓ Ниже</button>
      <button class="pe-pick pe-red" data-unlink>− Убрать из ступени</button></div>`,(box,dismiss)=>{
      box.querySelector('[data-edit-item]')?.addEventListener('click',()=>{dismiss();editStageTemplate(item)});
      box.querySelector('[data-copy-item]')?.addEventListener('click',()=>{dismiss();editStageTemplate(null,item)});
      box.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{
        const target=index+Number(b.dataset.move);
        [ids[index],ids[target]]=[ids[target],ids[index]];
        dismiss();draw(true);
      });
      box.querySelector('[data-unlink]').onclick=()=>{ids.splice(index,1);dismiss();draw(true)};
    });
  }
  function draw(keepScroll=false){
    const offset=keepScroll?panel.querySelector('.pe-scroll')?.scrollTop||0:0;
    const index=stages.indexOf(stage),start=Math.max(0,Math.min(index-1,stages.length-3));
    const status=stageEditorStatus(program,stage),active=status==='Текущая';
    const count=stageWorkoutCount(state.workouts,program.id,stage.id);
    const tabs=stages.slice(start,start+3).map((item,i)=>`<button data-select="${start+i}" aria-pressed="${item===stage}"><small>Ступень ${start+i+1}</small><strong>${esc(item.name)}</strong></button>`).join('');
    const ordered=programStageTemplates(stage),first=ordered[0];
    const next=active?recommendedStageTemplate(state.workouts,program,stage,ordered):null;
    const entries=stage.templateIds.map((templateId,i)=>({id:String(i),templateId}));
    const rows=entries.map(({templateId,id})=>{
      const t=templates.get(templateId),name=t?.name||'Недоступный шаблон';
      const note=t&&t===next?'Следующая':t&&status==='В плане'&&t===first?'Первая':'';
      return `<div class="pe-template" data-exercise-row="${id}">
        <button data-exercise-drag-source="${id}" class="pe-grip" aria-label="Переместить · ${esc(name)}">⠿</button>
        <span class="template-color" style="background:${t?.color||COLORS[0]}"></span>
        <div class="grow"><strong>${esc(name)}</strong>${note?`<small>${note}</small>`:''}</div>
        <button data-options="${id}" aria-label="Действия · ${esc(name)}">⋯</button></div>`;
    }).join('');
    const canAdd=!program.completedAt;
    panel.innerHTML=`<div class="pe-header" data-editor-close-handle><span class="workout-drag-handle"></span>
      <div class="row between"><button data-program-name class="grow"><span class="grow"><small>${existing?'Редактор программы':'Создание программы'}</small><strong>${esc(program.name)} <span aria-hidden="true">✎</span></strong></span></button>
      <button class="icon-btn" data-modal-action="cancel" aria-label="Закрыть редактор">×</button></div></div>
      <div class="pe-scroll">
        <div class="row between"><strong>Ступени</strong><button class="plan-link" data-manage>⇅ Управлять</button></div>
        <div class="pe-tabs">${tabs}</div>
        <div class="pe-field"><div class="row between"><label for="pe-name">Название ступени</label><small class="${active?'pe-active':''}">${status}</small></div>
        <input id="pe-name" value="${esc(stage.name)}" placeholder="Ступень ${index+1}"></div>
        <div class="pe-limits">${stageStepper('targetWorkouts','Тренировок',stage.targetWorkouts,1)}${stageStepper('minWeeks','Минимум недель',stage.minWeeks,0)}</div>
        <div class="pe-start" ${active?'':'hidden'}><label for="pe-date">Дата начала</label><input id="pe-date" type="date" value="${esc(stage.startedAt||'')}"></div>
        <div class="row between pe-order"><strong>Порядок тренировок</strong><small>Выполнено · ${count} из <span data-target>${stage.targetWorkouts}</span></small></div>
        <div class="pe-list"><div data-templates>${rows}</div>
          <button class="pe-add" data-pick-template>＋ Добавить шаблон</button></div>
      </div>
      <div class="pe-footer">${canAdd?'<button class="btn" data-modal-action="add-stage">＋ Ступень</button>':''}<button class="btn primary" data-modal-action="save">Сохранить</button></div>`;
    const one=selector=>panel.querySelector(selector);
    bindSwipeDownClose(one('.pe-header'),close,{canClose:canLeave});
    one('[data-program-name]').onclick=rename;
    one('[data-manage]').onclick=manage;
    one('[data-modal-action="cancel"]').onclick=cancel;
    one('[data-modal-action="save"]').onclick=()=>persist();
    one('[data-modal-action="add-stage"]')?.addEventListener('click',addStage);
    one('[data-pick-template]')?.addEventListener('click',pickTemplate);
    panel.querySelectorAll('[data-select]').forEach(b=>b.onclick=()=>{stage=stages[+b.dataset.select];draw()});
    one('#pe-name').oninput=e=>{
      stage.name=e.target.value;
      one('[aria-pressed=true] strong').textContent=stage.name||`Ступень ${index+1}`;
    };
    one('#pe-date').onchange=e=>{
      stage.startedAt=e.target.value||dateInputValue();
      e.target.value=stage.startedAt;
    };
    panel.querySelectorAll('[data-limit]').forEach(input=>{
      const key=input.dataset.limit,min=+input.min,stepper=input.parentElement;
      const update=value=>{
        if(!Number.isSafeInteger(value))return;
        stage[key]=Math.max(min,value);
        stepper.querySelector('[data-adjust="-1"]').disabled=stage[key]===min;
        one('[data-target]').textContent=stage.targetWorkouts;
      };
      input.oninput=()=>update(input.valueAsNumber);
      input.onblur=()=>{input.value=stage[key]};
      stepper.querySelectorAll('[data-adjust]').forEach(b=>b.onclick=()=>{
        update(stage[key]+Number(b.dataset.adjust));input.value=stage[key];
      });
    });
    const container=one('[data-templates]'),selected=stage;
    panel.querySelectorAll('[data-options],.pe-grip').forEach(b=>b.onclick=()=>{
      const id=b.closest('[data-exercise-row]').dataset.exerciseRow;
      templateOptions(entries.findIndex(item=>item.id===id));
    });
    bindExerciseReorder(container,entries,()=>{
      if(container.isConnected)draw(true);
    },()=>{selected.templateIds=entries.map(item=>item.templateId)});
    one('.pe-scroll').scrollTop=offset;
  }
  draw();
}

function renderExercises(){app.innerHTML=shell(`${sectionInfo('exercises')}<button class="btn full" data-action="new-custom-ex">+ Своё упражнение</button><div class="field" style="margin-top:12px"><label>Поиск</label><input id="exSearch" placeholder="Название упражнения"></div><div class="field" style="margin-top:9px"><label>Группа</label><select id="exGroup"><option value="">Все группы</option>${[...new Set(allExercises().map(x=>x.group))].sort().map(g=>`<option>${esc(g)}</option>`).join('')}</select></div><div class="status-line" style="margin:10px 2px" id="exCount"></div><div class="card" id="exList"></div>`,'Библиотека','');const search=app.querySelector('#exSearch'),group=app.querySelector('#exGroup'),list=app.querySelector('#exList'),count=app.querySelector('#exCount');const draw=()=>{const q=search.value.toLowerCase().trim(),g=group.value;const xs=allExercises().filter(x=>(!q||x.name.toLowerCase().includes(q))&&(!g||x.group===g));count.textContent=`${xs.length} упражнений`;list.innerHTML=xs.slice(0,120).map(x=>`<div class="list-item"><div><div>${esc(x.name)}</div><div class="subtitle">${esc(x.group)}</div></div><span class="chip">${x.builtin?'Встроенное':'Моё'}</span></div>`).join('')+(xs.length>120?`<div class="empty">Уточни поиск, чтобы увидеть остальные ${xs.length-120}</div>`:'')};search.oninput=draw;group.onchange=draw;draw();app.querySelector('[data-action="new-custom-ex"]').onclick=()=>customExerciseEditor()}
function customExerciseEditor({name='',group='',onCreated}={}){
  const dialog=modal(`<h2>Своё упражнение</h2><div class="stack">
    <div class="field"><label for="ceName">Название</label><input id="ceName" value="${esc(name)}"></div>
    <div class="field"><label for="ceGroup">Группа мышц</label><select id="ceGroup">${GROUPS.map(g=>`<option ${g===group?'selected':''}>${esc(g)}</option>`).join('')}</select></div>
    <div class="field"><label for="ceMult">Множитель объёма</label><select id="ceMult"><option value="1">×1</option><option value="2">×2 — две гантели</option></select></div>
    <div class="modal-actions"><button class="btn" data-modal-action="cancel">Отмена</button><button class="btn primary" data-modal-action="save">${onCreated?'Создать и выбрать':'Создать'}</button></div></div>`,m=>{
    m.querySelector('[data-modal-action="cancel"]').onclick=()=>dialog.remove();
    m.querySelector('[data-modal-action="save"]').onclick=async()=>{
      const name=m.querySelector('#ceName').value.trim();
      if(!name)return alert('Введите название');
      if(allExercises().some(e=>stageTemplateName(e.name)===stageTemplateName(name)))return alert('Это упражнение уже есть в библиотеке. Выбери его в поиске.');
      const ex={id:'custom:'+uid(),name,group:m.querySelector('#ceGroup').value,multiplier:Number(m.querySelector('#ceMult').value),createdAt:nowIso()};
      dialog.inert=true;
      try{
        await DB.put('customExercises',ex);
        state.customExercises=await DB.getAll('customExercises');
      }catch{dialog.inert=false;alert('Не удалось сохранить упражнение.');return}
      dialog.remove();
      if(onCreated)await onCreated(ex);
      else{await repairExerciseGroups();render()}
    };
  },'custom-editor');
  return dialog;
}

function exercisePicker(onPick,{original=null,exercises=[],live=false}={}){
  activeExercisePicker?.close();
  const overlay=document.createElement('div'),historyEntry={fittrackModal:'exercisePicker',id:uid()};
  let closed=false,custom=null;
  const viewport=window.visualViewport;
  function fitKeyboard(){
    const compact=viewport&&viewport.height<window.innerHeight-100;
    overlay.classList.toggle('pick-keyboard',!!compact);
    overlay.style.height=compact?viewport.height+'px':'';
    overlay.style.top=compact?viewport.offsetTop+'px':'';
  }
  const close=(fromHistory=false)=>{
    if(closed)return;
    closed=true;
    if(activeExercisePicker?.id===historyEntry.id)activeExercisePicker=null;
    viewport?.removeEventListener('resize',fitKeyboard);
    viewport?.removeEventListener('scroll',fitKeyboard);
    custom?.remove();
    overlay.remove();
    if(!fromHistory&&history.state?.fittrackModal==='exercisePicker'&&history.state.id===historyEntry.id)history.back();
  };
  activeExercisePicker={id:historyEntry.id,close,closeFromHistory:()=>close(true)};
  history.pushState(historyEntry,'',location.href);
  const recent=new Map(),plans=[];
  const key=ex=>stageTemplateName(ex.name)+'|'+Number(ex.multiplier||1);
  for(const w of state.workouts){
    const time=Date.parse(w.completedAt);
    if(w.deletedAt||!Number.isFinite(time))continue;
    for(const row of w.exercises||[]){
      if(!row.name||recent.get(key(row))?.time>=time)continue;
      const sets=(row.sets||[]).filter(s=>s?.done!==false&&Number(s?.reps)>0);
      if(sets.length)recent.set(key(row),{...exerciseChoice(row),time,sets});
    }
  }
  for(const template of state.templates){
    if(template.deletedAt)continue;
    for(const row of template.exercises||[]){
      if(row.name&&row.sets?.length)plans.push({...exerciseChoice(row),source:template.name,plan:row.sets,repRange:row.repRange});
    }
  }
  const group=original?.group;
  let tab='all';
  const partial=live&&original?.sets.some(s=>s.done);
  overlay.className='modal-backdrop picker';
  overlay.innerHTML=`<div class="modal picker-modal" role="dialog" aria-modal="true" aria-labelledby="pickerTitle">
    <div class="picker-header"><button class="btn small picker-back" data-pick-close>‹ Назад</button>
    <h2 id="pickerTitle">${original?'Заменить упражнение':'Добавить упражнение'}</h2></div>
    ${original?`<div class="pick-origin">${esc(original.name)}</div>`:''}
    <input type="search" id="pickSearch" placeholder="Поиск упражнения" aria-label="Поиск упражнения">
    <div class="library-tabs pick-tabs"><button data-tab="all">Все</button><button data-tab="recent">Недавние</button><button data-tab="plan">Из шаблонов</button></div>
    <select aria-label="Группа мышц" id="pickGroup"><option value="">Все группы</option>${[...new Set([...GROUPS,...plans.map(e=>e.group),...Array.from(recent.values(),e=>e.group)])].map(g=>`<option>${esc(g)}</option>`).join('')}</select>
    <div class="pick-note"></div>
    <div class="card picker-list" id="pickList"></div>
    <button class="btn full" data-pick-new>＋ Своё упражнение</button></div>`;
  document.body.appendChild(overlay);
  viewport?.addEventListener('resize',fitKeyboard);
  viewport?.addEventListener('scroll',fitKeyboard);
  fitKeyboard();
  const search=overlay.querySelector('#pickSearch'),filter=overlay.querySelector('#pickGroup'),list=overlay.querySelector('#pickList');
  async function pick(choice){
    if(overlay.inert||closed)return;
    overlay.inert=true;
    try{if(await onPick(choice)!==false)close()}
    finally{overlay.inert=false}
  }
  function draw(){
    const terms=stageTemplateName(search.value).split(' ');
    const source=tab==='plan'?plans:tab==='recent'?[...recent.values()].sort((a,b)=>b.time-a.time):allExercises();
    const choices=source.filter(ex=>(!original||!sameChoice(original,ex))&&(!filter.value||filter.value===ex.group)
      &&terms.every(word=>stageTemplateName(ex.name+' '+(ex.source||'')).includes(word)));
    if(tab==='all'&&original){
      const rank=ex=>(ex.group===group?2:0)+(recent.has(key(ex))?1:0);
      choices.sort((a,b)=>rank(b)-rank(a));
    }
    overlay.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(tab===b.dataset.tab)));
    overlay.querySelector('.pick-note').textContent=(partial?'Выполненные подходы останутся у исходного упражнения. ':'')+
      (tab==='plan'?'Скопируются все подходы с весами и повторами из шаблона.':
        original?'Сохранятся повторы. Вес можно выбрать после замены.':'');
    list.innerHTML=choices.map((ex,i)=>{
      const old=recent.get(key(ex));
      const summary=ex.plan?exerciseSetsSummary({sets:ex.plan}):old?exerciseSetsSummary(old):'';
      const duplicate=original&&exercises.some(e=>sameChoice(e,ex));
      return `<button class="list-item" data-pick="${i}" ${duplicate?'disabled':''}>
        <span class="grow"><strong>${esc(ex.name)}</strong>
        <small>${esc(ex.source||ex.group)}${ex.multiplier===2?' · ×2':''}${duplicate?' · Уже добавлено':''}</small>
        ${summary?`<small class="pick-stats">${ex.plan?'':fmtAnalyticsDate(old.time)+' · '}${esc(summary)}</small>`:''}</span>
        <span aria-hidden="true">${duplicate?'✓':original?'›':'＋'}</span></button>`;
    }).join('')||'<div class="empty">Нет подходящих упражнений</div>';
    list.scrollTop=0;
    list.querySelectorAll('button').forEach(button=>button.onclick=()=>pick(choices[+button.dataset.pick]));
  }
  search.oninput=filter.onchange=draw;
  overlay.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;draw()});
  overlay.querySelector('[data-pick-new]').onclick=()=>{
    custom=customExerciseEditor({name:search.value,group:filter.value||group,onCreated:async ex=>{draw();await pick(ex)}});
  };
  overlay.querySelector('[data-pick-close]').onclick=()=>close();
  overlay.addEventListener('click',event=>{if(event.target===overlay)close()});
  draw();
}

function renderSettings(){
  const backupCard=`<section class="card stack">
    <div class="workout-title">Перенос через файл</div>
    <div class="subtitle">На iPhone выбери «Сохранить в Файлы» → iCloud Drive. Копия включает историю, шаблоны, программы, свои упражнения, тему и текущую тренировку.</div>
    <button class="btn full" data-action="backup">Сохранить копию JSON</button>
    <button class="btn full" data-action="restore">Восстановить из файла</button>
    <input id="restore" type="file" accept=".json,application/json" hidden>
    ${state.canUndoRestore?'<button class="btn full" data-action="undo-restore">Вернуть данные до восстановления</button>':''}
  </section>`;
  const unresolved=state.unresolvedExerciseGroups;
  const themeCard=`<div class="card theme-card"><div class="workout-title">Цветовая схема</div><div class="subtitle">Применяется сразу и сохраняется только на этом устройстве.</div><div class="theme-options" role="radiogroup" aria-label="Цветовая схема">${Object.entries(THEMES).map(([id,theme])=>`<button class="theme-option ${state.theme===id?'selected':''}" data-theme="${id}" role="radio" aria-checked="${state.theme===id}"><span class="theme-swatches" aria-hidden="true">${theme.swatches.map(color=>`<i style="background:${color}"></i>`).join('')}</span><span>${esc(theme.name)}</span><span class="theme-check" aria-hidden="true">${state.theme===id?'✓':''}</span></button>`).join('')}</div></div>`;
  const groupAuditCard=unresolved.length?`<div class="card"><div class="workout-title">Нераспознанные группы</div><div class="subtitle">Эти названия не удалось однозначно сопоставить с библиотекой. Пришлите список, чтобы назначить группы вручную.</div><div class="group-audit-list">${unresolved.map(name=>`<div>${esc(name)}</div>`).join('')}</div><button class="btn full" style="margin-top:12px" data-action="copy-unresolved">Скопировать список</button></div>`:`<div class="card"><div class="workout-title">Группы упражнений</div><div class="subtitle">Все упражнения с группой «Другое» удалось сопоставить либо таких упражнений нет.</div></div>`;
  app.innerHTML=shell(`<div class="stack">${sectionInfo('settings')}<div class="card"><div class="workout-title">FitTrack V${APP_VERSION}</div><div class="subtitle">Данные хранятся на этом устройстве.</div></div>${backupCardHtml()}${backupCard}${themeCard}${groupAuditCard}<div class="card"><div class="workout-title">FitSession</div><div class="subtitle">Импорт CSV можно запускать в любой момент. Повторный импорт того же файла не создаёт дубли.</div><input id="fitImport" type="file" accept=".csv,text/csv" style="margin-top:12px"><button class="btn full" style="margin-top:9px" data-action="export-csv">Экспорт истории CSV</button></div><div class="card"><div class="workout-title">Шаблоны</div><div class="subtitle">Импорт / экспорт всех шаблонов.</div><button class="btn full" style="margin-top:12px" data-action="export-templates">Экспорт шаблонов JSON</button><input id="templateImport" type="file" accept=".json,application/json" style="margin-top:9px"></div></div>`,'Настройки','Данные и оформление');
  bindBackupSettings();
  app.querySelector('#backup-status').closest('section').insertAdjacentHTML('beforebegin',historyWarmupCard());
  app.querySelector('[data-history-warmups]')?.addEventListener('click',handleHistoryWarmups);
  app.querySelector('#fitImport').onchange=importFitSession;
  app.querySelector('[data-action="export-csv"]').onclick=exportHistoryCsv;
  app.querySelector('[data-action="export-templates"]').onclick=()=>downloadJson('fittrack-templates.json',{app:'FitTrack',kind:'templates',version:APP_VERSION,createdAt:nowIso(),templates:state.templates.filter(t=>!t.deletedAt)});
  app.querySelector('#templateImport').onchange=importTemplates;
  app.querySelector('[data-action="backup"]').onclick=backupAll;
  const restoreInput=app.querySelector('#restore');
  restoreInput.onchange=restoreAll;
  app.querySelector('[data-action="restore"]').onclick=()=>restoreInput.click();
  app.querySelector('[data-action="undo-restore"]')?.addEventListener('click',async()=>{
    try{
      const previous=await DB.get('settings','beforeRestore');
      await restoreBackup(previous?.value);
    }catch(error){alert(error.message)}
  });
  app.querySelector('[data-action="copy-unresolved"]')?.addEventListener('click',copyUnresolvedExerciseGroups);
  app.querySelectorAll('[data-theme]').forEach(button=>button.addEventListener('click',()=>selectTheme(button.dataset.theme)));
}

async function copyUnresolvedExerciseGroups(){
  const text=state.unresolvedExerciseGroups.join('\n');if(!text)return;
  try{await navigator.clipboard.writeText(text);alert('Список скопирован. Пришлите его в чат.')}catch{downloadText('fittrack-unresolved-exercises.txt',text,'text/plain;charset=utf-8');alert('Не удалось скопировать автоматически. Список сохранён в файл.')}
}

function parseDelimited(text,delimiter=';'){const rows=[];let row=[],cell='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];if(c==='"'){if(quoted&&n==='"'){cell+='"';i++}else quoted=!quoted}else if(c===delimiter&&!quoted){row.push(cell);cell=''}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&n==='\n')i++;row.push(cell);if(row.some(x=>x!==''))rows.push(row);row=[];cell=''}else cell+=c}if(cell||row.length){row.push(cell);rows.push(row)}return rows}
async function importFitSession(ev){
  const file=ev.target.files?.[0]; if(!file)return;
  try{
    const text=(await file.text()).replace(/^\uFEFF/,'');
    const delimiter=detectDelimiter(text);
    const rows=parseDelimited(text,delimiter);
    if(rows.length<2)throw new Error('CSV пустой');
    const headers=rows.shift().map(x=>String(x||'').trim().toUpperCase());
    const idx=n=>headers.indexOf(n);
    const required=['ДАТА','ТРЕНИРОВКА','УПРАЖНЕНИЕ','ПОВТОРЕНИЯ'];
    const missing=required.filter(h=>idx(h)<0);
    if(missing.length)throw new Error(`Нет колонок: ${missing.join(', ')}`);
    const grouped=new Map(); let ignoredRows=0;
    for(const r of rows){
      const date=String(r[idx('ДАТА')]||'').trim();
      const time=idx('ВРЕМЯ')>=0?String(r[idx('ВРЕМЯ')]||'').trim():'';
      const name=String(r[idx('ТРЕНИРОВКА')]||'').trim();
      const exercise=String(r[idx('УПРАЖНЕНИЕ')]||'').trim();
      if(!date||!name||!exercise){ignoredRows++;continue;}
      const key=`${date}|${time}|${name}`;
      if(!grouped.has(key))grouped.set(key,[]);
      grouped.get(key).push(r);
    }
    let added=0,updated=0,skipped=0,setsImported=0,skippedSets=0;const exerciseIndex=FitTrackExerciseMapping.buildExerciseIndex(allExercises());
    for(const [key,rs] of grouped){
      const normalized=rs.map(r=>headers.map((_,i)=>String(r[i]??'').trim()).join('|')).join('\n');
      const fingerprint=hashString(`${key}\n${normalized}`);
      const existing=state.workouts.find(w=>w.source==='FitSession CSV'&&(w.importIdentity===key||String(w.sourceRef||'').startsWith(`fitsession:${key}:`)));
      if(existing?.sourceFingerprint===fingerprint||hasTrainingTargets(existing)){skipped++;continue;}
      const [date,time,name]=key.split('|');
      const started=parseFitSessionDate(date,time);
      if(!started){ignoredRows+=rs.length;continue;}
      const exMap=new Map();
      for(const r of rs){
        const en=String(r[idx('УПРАЖНЕНИЕ')]||'').trim();
        if(!en)continue;
        if(!exMap.has(en)){
          const known=FitTrackExerciseMapping.resolveExercise(exerciseIndex,en).match;
          const multRaw=idx('МНОЖИТЕЛЬ')>=0?numOrBlank(r[idx('МНОЖИТЕЛЬ')]):'';
          exMap.set(en,{id:uid(),exerciseId:known?.id||null,name:en,group:known?.group||'Другое',multiplier:multRaw===''?1:multRaw,sets:[]});
        }
        const skippedRaw=idx('ПРОПУЩЕН')>=0?r[idx('ПРОПУЩЕН')]:'';
        const done=!isSkippedFitSession(skippedRaw)&&r[idx('ВЫПОЛНЕН')]!=='0';
        const repRange={min:Number(r[idx('ЦЕЛЬ ОТ')]),max:Number(r[idx('ЦЕЛЬ ДО')])};
        if(repGoal({repRange}))exMap.get(en).repRange=repRange;
        const set={id:uid(),weight:idx('ВЕС КГ')>=0?numOrBlank(r[idx('ВЕС КГ')]):'',reps:numOrBlank(r[idx('ПОВТОРЕНИЯ')]),done};
        if(r[idx('РАЗМИНКА')]==='1')set.warmup=true;
        exMap.get(en).sets.push(set); setsImported++; if(!done)skippedSets++;
      }
      const sourceRef=`fitsession:${key}:${rs.length}`;
      const durationIdx=['ДЛИТЕЛЬНОСТЬ С','ДЛИТЕЛЬНОСТЬ, С','DURATION S','DURATION_SEC','WORKOUT DURATION S'].map(idx).find(i=>i>=0);
      const durationRaw=durationIdx>=0?numOrBlank(rs[0][durationIdx]):'';
      const importedDuration=durationRaw!==''&&Number(durationRaw)>0?Number(durationRaw):null;
      const completedAt=importedDuration?new Date(started.getTime()+importedDuration*1000).toISOString():started.toISOString();
      const base={name,startedAt:started.toISOString(),completedAt,durationSeconds:importedDuration,color:existing?.color||COLORS[0],mode:'normal',exercises:[...exMap.values()],sourceRef,importIdentity:key,sourceFingerprint:fingerprint,source:'FitSession CSV',durationSource:importedDuration?'csv':'unavailable',updatedAt:nowIso()};
      if(existing){await DB.put('workouts',{...existing,...base,id:existing.id,createdAt:existing.createdAt||nowIso()});updated++;}
      else{await DB.put('workouts',{...base,id:uid(),createdAt:nowIso()});added++;}
    }
    state.workouts=await DB.getAll('workouts');
    const templateResult=await syncFitSessionTemplatesFromHistory();
    await repairExerciseGroups();
    ev.target.value='';
    const hasDurationColumn=headers.some(h=>['ДЛИТЕЛЬНОСТЬ С','ДЛИТЕЛЬНОСТЬ, С','DURATION S','DURATION_SEC','WORKOUT DURATION S'].includes(h));
    const durationNote=hasDurationColumn?'':'\nПродолжительность: в этом CSV FitSession её нет, поэтому она отображается как «—». Колонка «ВРЕМЯ» содержит время начала тренировки.';
    alert(`Импорт FitSession завершён.
Добавлено тренировок: ${added}.
Обновлено ранее импортированных: ${updated}.
Без изменений: ${skipped}.
Подходов импортировано: ${setsImported}.
Пропущенных подходов: ${skippedSets}.
Шаблонов создано: ${templateResult.added}.
Шаблонов обновлено: ${templateResult.updated}.${ignoredRows?`
Строк пропущено из-за неполных данных: ${ignoredRows}.`:''}${durationNote}`);
    render();
  }catch(e){console.error(e);alert(`Не удалось импортировать FitSession CSV. ${e.message||'Проверьте формат файла.'}`);}
}
function detectDelimiter(text){const first=(text.split(/\r?\n/,1)[0]||'');return first.split(';').length>=first.split(',').length?';':','}
function hashString(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')}
function isSkippedFitSession(v){const s=String(v??'').trim().toUpperCase();return ['1','ДА','YES','TRUE','Y','SKIPPED'].includes(s)}
function parseFitSessionDate(date,time=''){const dm=String(date).trim().match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2}|\d{4})$/);if(!dm)return null;let y=Number(dm[3]);if(y<100)y+=2000;const tm=String(time||'').trim().match(/^(\d{1,2})(?::(\d{1,2}))?/);const h=tm?Number(tm[1]):0,m=tm?Number(tm[2]||0):0;const d=new Date(y,Number(dm[2])-1,Number(dm[1]),h,m,0,0);return Number.isNaN(d.getTime())?null:d}
function numOrBlank(v){if(v==null||String(v).trim()==='')return '';const n=Number(String(v).replace(',','.'));return Number.isFinite(n)?n:''}
function fitSessionTemplateIdentity(name){return `fitsession-template:${String(name||'').trim().toLowerCase()}`}
async function syncFitSessionTemplatesFromHistory(){
  const imported=state.workouts.filter(w=>!w.deletedAt&&w.source==='FitSession CSV'&&Array.isArray(w.exercises));
  const latestByName=new Map();
  for(const w of imported){
    const name=String(w.name||'').trim();if(!name)continue;
    const usable=(w.exercises||[]).some(e=>(e.sets||[]).some(s=>s.weight!==''&&s.weight!=null&&s.reps!==''&&s.reps!=null));
    if(!usable)continue;
    const key=name.toLowerCase(),prev=latestByName.get(key);
    if(!prev||new Date(w.startedAt)>new Date(prev.startedAt))latestByName.set(key,w);
  }
  let added=0,updated=0,skipped=0,colorIndex=0;
  for(const w of latestByName.values()){
    const identity=fitSessionTemplateIdentity(w.name);
    const derivedExercises=(w.exercises||[]).map(e=>({id:uid(),...(repGoal(e)?{repRange:e.repRange}:{}),exerciseId:e.exerciseId||null,name:e.name,group:e.group||'Другое',multiplier:e.multiplier||1,sets:(e.sets||[]).filter(s=>s.weight!==''||s.reps!=='').map(s=>({id:uid(),weight:s.weight,reps:s.reps,...(s.warmup===true?{warmup:true}:{})}))})).filter(e=>e.sets.length);
    if(!derivedExercises.length){skipped++;continue;}
    const fingerprint=hashString(JSON.stringify(derivedExercises.map(e=>[e.name,e.multiplier,e.sets.map(s=>[s.weight,s.reps])])));
    const existingDerived=state.templates.find(t=>t.source==='FitSession-derived'&&t.importIdentity===identity);
    const manualSameName=state.templates.find(t=>!t.deletedAt&&t.source!=='FitSession-derived'&&String(t.name||'').trim().toLowerCase()===String(w.name||'').trim().toLowerCase());
    if(manualSameName&&!existingDerived){skipped++;continue;}
    // A repeat import must never restore a deleted plan or overwrite manual edits.
    if(existingDerived){
      const shape=(existingDerived.exercises||[]).map(e=>[e.name,e.multiplier,(e.sets||[]).map(s=>[s.weight,s.reps])]);
      if(existingDerived.deletedAt||hasTrainingTargets(existingDerived)||existingDerived.sourceFingerprint===fingerprint||
        existingDerived.sourceFingerprint!==hashString(JSON.stringify(shape))||
        existingDerived.mode!=='normal'||fitSessionTemplateIdentity(existingDerived.name)!==identity){
        skipped++;continue;
      }
    }
    const base={name:w.name,color:existingDerived?.color||COLORS[colorIndex++%COLORS.length],mode:'normal',rounds:4,roundRestSeconds:120,exercises:derivedExercises,source:'FitSession-derived',importIdentity:identity,sourceFingerprint:fingerprint,sourceWorkoutId:w.id,updatedAt:nowIso()};
    if(existingDerived){await DB.put('templates',{...existingDerived,...base,id:existingDerived.id,createdAt:existingDerived.createdAt||nowIso(),deletedAt:null});updated++;}
    else{await DB.put('templates',{...base,id:uid(),createdAt:nowIso()});added++;}
  }
  state.templates=await DB.getAll('templates');
  return {added,updated,skipped};
}
function csvEscape(v){const s=String(v??'');return /[;"\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s}
function exportHistoryCsv(){const rows=[['ДАТА','ВРЕМЯ','ТРЕНИРОВКА','ДЛИТЕЛЬНОСТЬ С','ЦВЕТ','РЕЖИМ','УПРАЖНЕНИЕ','ВЕС КГ','МНОЖИТЕЛЬ','ПОВТОРЕНИЯ','ВЫПОЛНЕН','ИСТОЧНИК','РАЗМИНКА','ЦЕЛЬ ОТ','ЦЕЛЬ ДО']];[...state.workouts].filter(w=>!w.deletedAt).sort((a,b)=>new Date(a.startedAt)-new Date(b.startedAt)).forEach(w=>{const d=new Date(w.startedAt),date=d.toLocaleDateString('ru-RU'),time=d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});(w.exercises||[]).forEach(e=>(e.sets||[]).forEach(s=>rows.push([date,time,w.name,durationSeconds(w),w.color||'',w.mode||'normal',e.name,s.weight,e.multiplier||1,s.reps,s.done!==false?1:0,w.source||'FitTrack',s.warmup===true?1:0,repGoal(e)?.min??'',repGoal(e)?.max??'']))) });downloadText(`fittrack-history-${new Date().toISOString().slice(0,10)}.csv`,'\uFEFF'+rows.map(r=>r.map(csvEscape).join(';')).join('\n'),'text/csv;charset=utf-8')}
async function importTemplates(ev){const f=ev.target.files?.[0];if(!f)return;try{const data=JSON.parse(await f.text()),arr=Array.isArray(data)?data:data.templates;if(!Array.isArray(arr))throw new Error('Нет массива templates');let added=0,updated=0;for(const raw of arr){if(!raw||typeof raw!=='object'||!String(raw.name||'').trim())continue;const t=structuredCloneSafe(raw);const existing=t.id?state.templates.find(x=>x.id===t.id):null;t.id=t.id||uid();t.color=t.color||COLORS[0];t.updatedAt=nowIso();t.createdAt=t.createdAt||nowIso();await DB.put('templates',t);existing?updated++:added++;}state.templates=await DB.getAll('templates');await repairExerciseGroups();ev.target.value='';alert(`Шаблоны импортированы. Добавлено: ${added}. Обновлено: ${updated}.`);render()}catch(e){console.error(e);alert(`Некорректный JSON шаблонов. ${e.message||''}`)}}
function structuredCloneSafe(x){return typeof structuredClone==='function'?structuredClone(x):JSON.parse(JSON.stringify(x))}
const backupStores=['workouts','templates','programs','customExercises','settings'];
const localSettings=['activeWorkout','themePreference','pinnedProgramId','historyWarmupsV1'];

function readBackup(transaction){
  const requests=backupStores.map(store=>req(transaction.objectStore(store).getAll()));
  return Promise.all(requests).then(results=>{
    const data=Object.fromEntries(backupStores.map((store,index)=>[store,results[index]]));
    data.settings=data.settings.filter(item=>localSettings.includes(item.id));
    return {app:'FitTrack',kind:'full-backup',version:APP_VERSION,schemaVersion:1,createdAt:nowIso(),...data};
  });
}

async function backupAll(){
  try{
    const data=await readBackup(DB.db.transaction(backupStores));
    const name='fittrack-backup-'+data.createdAt.slice(0,19).replaceAll(':','-')+'.json';
    const file=new File([JSON.stringify(data,null,2)],name,{type:'application/json'});
    if(navigator.canShare?.({files:[file]})){
      try{
        await navigator.share({files:[file]});
        return;
      }catch(error){
        if(error.name==='AbortError')return;
      }
    }
    downloadJson(name,data);
  }catch{
    alert('Не удалось создать копию. Попробуй ещё раз.');
  }
}

function validateBackup(data){
  if(data?.app!=='FitTrack'||data.kind!=='full-backup'||data.schemaVersion!==1){
    throw new Error('Выбери полную резервную копию FitTrack в формате JSON.');
  }
  for(const store of backupStores){
    const records=data[store];
    if(!Array.isArray(records))throw new Error('В копии отсутствует раздел '+store);
    const ids=new Set();
    for(const record of records){
      if(!record?.id||ids.has(record.id))throw new Error('Повреждены записи в разделе '+store);
      ids.add(record.id);
    }
  }
  data.settings=data.settings.filter(item=>localSettings.includes(item.id));
  const active=data.settings.find(item=>item.id==='activeWorkout')?.value;
  const workouts=active?[...data.workouts,active]:data.workouts;
  for(const workout of workouts){
    if(!workout.deletedAt&&!Number.isFinite(Date.parse(workout.startedAt)))throw new Error('Некорректная дата тренировки.');
  }
  for(const template of data.templates){
    if(!template.deletedAt&&template.exercises==null)template.exercises=[];
    for(const exercise of template.exercises||[]){
      if(exercise&&exercise.sets==null)exercise.sets=[];
    }
  }
  for(const parent of [...workouts,...data.templates]){
    if(parent.deletedAt)continue;
    if(!Array.isArray(parent.exercises)||parent.exercises.some(ex=>!ex||!Array.isArray(ex.sets)||ex.sets.some(set=>!set))){
      throw new Error('В копии повреждены упражнения или подходы.');
    }
  }
  if(data.customExercises.some(ex=>typeof ex.name!=='string'))throw new Error('Некорректное название упражнения.');
}

function backupSummary(data){
  const count=records=>records.filter(item=>!item.deletedAt).length;
  const active=data.settings.some(item=>item.id==='activeWorkout'&&item.value);
  return [
    'Тренировок — '+count(data.workouts),
    'Шаблонов — '+count(data.templates),
    'Программ — '+count(data.programs),
    'Своих упражнений — '+count(data.customExercises),
    active?'Есть незавершённая тренировка':''
  ].filter(Boolean).join('\n');
}

function replaceFromBackup(data,connection){
  // Read the previous state and replace all five stores in one transaction.
  const transaction=DB.db.transaction(backupStores,'readwrite');
  return new Promise((resolve,reject)=>{
    transaction.oncomplete=resolve;
    transaction.onabort=()=>reject(new Error('Запись не удалась. Прежние данные сохранены.'));
    readBackup(transaction).then(previous=>{
      for(const store of backupStores){
        const target=transaction.objectStore(store);
        if(store==='settings'){
          for(const key of [...localSettings,'beforeRestore','historyWarmupUndoV1'])target.delete(key);
        }else target.clear();
        for(const record of data[store])target.add(record);
      }
      const settings=transaction.objectStore('settings');
      settings.put({id:'historyWarmupsManualOnly',value:true});
      if(hasBackupData(previous))settings.put({id:'beforeRestore',value:previous});
      if(connection){
        const revision=uid();
        settings.put({id:'backupRevision',value:revision});
        settings.put({id:'githubBackup',value:{...connection,revision,savedAt:data.createdAt}});
      }else markBackupChange(transaction);
    }).catch(()=>{if(transaction.error===null)transaction.abort()});
  });
}

async function restoreBackup(data,connection=null){
  validateBackup(data);
  const title=connection?'Копия на GitHub':'Резервная копия';
  const message=title+'\n'+backupSummary(data)+'\n\nЗаменить данные на этом устройстве? Предыдущие данные можно вернуть в настройках до следующего восстановления.';
  if(!confirm(message))return false;
  await replaceFromBackup(data,connection);
  location.reload();
  return true;
}

async function restoreAll(event){
  const file=event.target.files?.[0];
  if(!file)return;
  event.target.value='';
  try{
    await restoreBackup(JSON.parse(await file.text()));
  }catch(error){
    alert(error instanceof SyntaxError?'Не удалось прочитать JSON. Проверь файл копии.':error.message);
  }
}
function downloadJson(name,obj){downloadText(name,JSON.stringify(obj,null,2),'application/json')}
function downloadText(name,text,type){const blob=new Blob([text],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}

function bindSwipeDownClose(handle,onClose,{canClose}={}){
  if(!handle)return;
  const surface=handle.closest('.modal')||handle.closest('.app-shell'),backdrop=surface?.closest('.modal-backdrop');
  if(!surface)return;
  let startX=0,startY=0,lastX=0,lastY=0,lastTime=0,velocity=0,tracking=false,dragging=false,frame=0;
  const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const paint=distance=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{surface.style.transform=`translate3d(0,${distance}px,0)`;if(backdrop){const progress=Math.min(1,distance/Math.max(1,window.innerHeight)),opacity=Math.max(0,1-progress);backdrop.style.backgroundColor=`color-mix(in srgb,var(--overlay) ${opacity*100}%,transparent)`}})};
  const settle=(close=false)=>{cancelAnimationFrame(frame);const duration=reducedMotion?0:close?220:240;surface.style.transition=`transform ${duration}ms ${close?'cubic-bezier(.22,.72,.2,1)':'cubic-bezier(.2,.75,.25,1)'}`;surface.style.transform=`translate3d(0,${close?Math.max(window.innerHeight,surface.getBoundingClientRect().height+32):0}px,0)`;if(backdrop){backdrop.style.transition=`background-color ${duration}ms ease`;backdrop.style.backgroundColor=close?'transparent':'var(--overlay)'}setTimeout(()=>{if(close){onClose()}else{surface.style.removeProperty('transform');surface.style.removeProperty('transition');surface.style.removeProperty('will-change');if(backdrop){backdrop.style.removeProperty('background-color');backdrop.style.removeProperty('transition')}}},duration)};
  handle.addEventListener('touchstart',event=>{if(event.touches.length!==1)return;const touch=event.touches[0];startX=lastX=touch.clientX;startY=lastY=touch.clientY;lastTime=performance.now();velocity=0;tracking=true;dragging=false;surface.style.transition='none';surface.style.willChange='transform';if(backdrop)backdrop.style.transition='none'},{passive:true});
  handle.addEventListener('touchmove',event=>{if(!tracking||event.touches.length!==1)return;const touch=event.touches[0],dx=touch.clientX-startX,dy=touch.clientY-startY;if(!dragging){if(Math.abs(dx)<6&&Math.abs(dy)<6)return;if(dy<=0||Math.abs(dx)>=Math.abs(dy)){tracking=false;settle();return}dragging=true}event.preventDefault();const currentTime=performance.now(),elapsed=Math.max(1,currentTime-lastTime);velocity=velocity*.55+((touch.clientY-lastY)/elapsed)*.45;lastX=touch.clientX;lastY=touch.clientY;lastTime=currentTime;paint(Math.max(0,dy))},{passive:false});
  handle.addEventListener('touchend',async()=>{if(!tracking)return;tracking=false;if(!dragging){settle();return}const dx=lastX-startX,dy=Math.max(0,lastY-startY),threshold=Math.min(160,Math.max(96,surface.getBoundingClientRect().height*.22)),shouldClose=dy>=threshold||velocity>.65&&dy>36;if(!shouldClose||dy<=Math.abs(dx)*1.1){settle();return}if(canClose&&!await canClose()){settle();return}settle(true)});
  handle.addEventListener('touchcancel',()=>{if(!tracking&&!dragging)return;tracking=false;dragging=false;settle()});
}
function modal(html,onReady,extraClass=''){const overlay=document.createElement('div');overlay.className=`modal-backdrop ${extraClass}`.trim();overlay.innerHTML=`<div class="modal">${html}</div>`;document.body.appendChild(overlay);overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.remove()});onReady?.(overlay.querySelector('.modal'));return overlay}
function closeModal(){clearExerciseDragGhosts();document.querySelector('.modal-backdrop:not(.picker)')?.remove()}

init().catch(e=>{console.error(e);app.innerHTML=`<main class="app-shell"><div class="card" style="margin-top:30px">Не удалось открыть локальную базу данных. Попробуйте перезапустить приложение.</div></main>`});
