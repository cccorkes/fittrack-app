'use strict';

// Explicit links always win. A legacy name is usable only with one live candidate.
function workoutTemplate(workout,templates){
  if(!workout||workout.deletedAt||!Number.isFinite(Date.parse(workout.completedAt)))return null;
  if(workout.templateId)return templates.find(t=>!t.deletedAt&&t.id===workout.templateId)||null;
  const name=stageTemplateName(workout.name);
  const matches=templates.filter(t=>!t.deletedAt&&name&&stageTemplateName(t.name)===name);
  return matches.length===1?matches[0]:null;
}

function latestTemplateResults(workouts,templates){
  const latest=new Map();
  for(const w of workouts){
    const t=workoutTemplate(w,templates);
    if(!t)continue;
    const prev=latest.get(t.id);
    if(!prev||Date.parse(prev.completedAt)<Date.parse(w.completedAt))latest.set(t.id,w);
  }
  return latest;
}

function compareTemplate(template,workout,latest){
  const planned=template.exercises||[],actual=workout.exercises||[];
  const byExercise=new Map(),changes=[],missing=[],order=[];
  const stale=latest?.id!==workout.id||Date.parse(template.updatedAt)>Date.parse(workout.completedAt);
  const same=(a,b)=>a.exerciseId&&b.exerciseId?a.exerciseId===b.exerciseId:
    !!stageTemplateName(a.name)&&stageTemplateName(a.name)===stageTemplateName(b.name);
  const numeric=n=>(typeof n==='number'||typeof n==='string'&&n.trim()!=='')&&Number.isFinite(Number(n));
  const usable=s=>s&&s.done!==false&&numeric(s.reps)&&Number(s.reps)>0;
  const hasWeight=s=>numeric(s.weight)&&Number(s.weight)>=0;
  const value=s=>({...(s.warmup===true?{warmup:true}:{}),weight:hasWeight(s)?Number(s.weight):'',reps:Number(s.reps)});
  const add=(exercise,change)=>{
    if(!byExercise.has(exercise))byExercise.set(exercise,[]);
    const row={...change,selected:!!change.selected};
    byExercise.get(exercise).push(row);
    changes.push(row);
    return row;
  };
  planned.forEach((e,i)=>{
    if(!actual.some(a=>same(a,e)))missing.push(i);
  });
  let ambiguous=false;
  for(const exercise of actual){
    const matches=planned.filter(e=>same(exercise,e));
    const sets=exercise.sets||[];
    if(!sets.some(usable))continue;
    if(actual.filter(e=>same(exercise,e)).length!==1||matches.length>1){
      ambiguous=true;continue;
    }
    const target=matches[0];
    if(!target){
      const candidates=exercise.replacedExercise?missing.filter(i=>same(planned[i],exercise.replacedExercise)):[];
      const replace=candidates.length===1?candidates[0]:-1;
      const addition=add(exercise,{type:'exercise',exercise,sets:sets.filter(usable).map(value),replace});
      order.push({addition,name:exercise.name});
      continue;
    }
    if(Number(exercise.multiplier||1)!==Number(target.multiplier||1)){
      ambiguous=true;continue;
    }
    const index=planned.indexOf(target),original=target.sets||[];
    order.push({index,name:target.name});
    const range=repGoal(exercise),prior=repGoal(target);
    if((range||Object.hasOwn(exercise,'repRange'))&&(range?.min!==prior?.min||range?.max!==prior?.max)){
      add(exercise,{type:'range',index,after:range});
    }
    // New workouts carry set references so removing a warm-up cannot shift every weight.
    const linked=sets.some(s=>s?.templateSetId);
    sets.forEach((s,i)=>{
      if(!usable(s))return;
      let pos=i;
      if(linked){
        // An appended set has no source. Reuse its stable ID when promoted to the plan.
        const key=s.templateSetId||s.id;
        const found=original.filter(p=>key&&p?.id===key);
        if(!s.templateSetId&&!found.length){
          add(exercise,{type:'set',index,pos:i,after:value(s),newId:s.id});
          return;
        }
        if(found.length!==1||sets.filter(p=>(p?.templateSetId||p?.id)===key).length!==1){
          ambiguous=true;return;
        }
        pos=original.indexOf(found[0]);
      }
      const old=original[pos];
      if(!old){
        if(pos>=original.length)add(exercise,{type:'set',index,pos,after:value(s)});
        return;
      }
      const before={index,pos,old,actual:value(s)};
      if((s.warmup===true)!==(old.warmup===true)){
        if((!linked&&sets.length!==original.length)||typeof s.warmup!=='boolean'){ambiguous=true;return}
        add(exercise,{...before,type:'warmup',after:s.warmup===true});
      }
      if(hasWeight(s)&&(!hasWeight(old)||Number(s.weight)!==Number(old.weight))){
        const selected=!s.warmup&&!old.warmup&&!stale&&!!workout.templateId&&hasWeight(old)&&Number(old.weight)>0&&
          Number(s.weight)>Number(old.weight)&&Number(old.reps)>0&&Number(s.reps)>=Number(old.reps)&&
          (linked?!!s.templateSetId:sets.length===original.length);
        add(exercise,{...before,type:'weight',after:Number(s.weight),selected});
      }
      if(Number(s.reps)!==Number(old.reps))add(exercise,{...before,type:'reps',after:Number(s.reps)});
    });
  }
  const common=order.filter(e=>!e.addition);
  if(order.length>1&&(common.length!==order.length||common.some((e,i)=>i&&e.index<common[i-1].index))){
    add(null,{type:'order',order});
  }
  return {template,workout,changes,byExercise,missing,ambiguous,stale};
}

function selectedOrder(order,length){
  return order.filter(e=>!e.addition||e.addition.selected).map(e=>{
    if(!e.addition)return e;
    return {name:e.name,index:e.addition.replace===-1?length++:e.addition.replace};
  });
}

function applyTemplateChanges(review){
  const template=structuredClone(review.template);
  normalizeTemplateExercises(template);
  const items=template.exercises;
  const replacements=new Set();
  const newSet=s=>({id:uid(),...(s.warmup===true?{warmup:true}:{}),weight:s.weight,reps:s.reps});
  for(const change of review.changes){
    if(!change.selected)continue;
    const {type,index,pos,after,exercise,replace,order}=change;
    if(type==='exercise'){
      const row={id:uid(),exerciseId:exercise.exerciseId||null,name:exercise.name,group:exercise.group||'Другое',
        multiplier:exercise.multiplier||1,...(repGoal(exercise)?{repRange:{...exercise.repRange}}:{}),sets:change.sets.map(newSet)};
      if(replace===-1)items.push(row);
      else{
        if(!review.missing.includes(replace)||replacements.has(replace))throw Error('Invalid replacement');
        replacements.add(replace);
        items[replace]=row;
      }
    }else if(type==='range'){
      if(after)items[index].repRange={...after};
      else delete items[index].repRange;
    }else if(type==='order'){
      const indices=selectedOrder(order,review.template.exercises.length).map(e=>e.index);
      const sorted=indices.map(i=>items[i]);
      indices.sort((a,b)=>a-b).forEach((slot,i)=>{items[slot]=sorted[i]});
    }else if(type==='set')items[index].sets.push({...after,id:change.newId||uid()});
    else items[index].sets[pos][type]=after;
  }
  items.forEach((e,i)=>{e.sortOrder=(i+1)*10});
  template.updatedAt=nowIso();
  return template;
}

// Update all selected templates and queue a single backup, or commit nothing.
// The same check prevents undo from overwriting a newer edit in another tab.
function writeTemplateBatch(records){
  return new Promise((resolve,reject)=>{
    const tx=DB.db.transaction(['templates','settings'],'readwrite');
    const store=tx.objectStore('templates');
    tx.oncomplete=()=>resolve();
    tx.onabort=()=>reject(tx.error||Error('Template changed'));
    for(const {before,after} of records){
      const read=store.get(before.id);
      read.onsuccess=()=>{
        if(JSON.stringify(read.result)!==JSON.stringify(before)){tx.abort();return}
        store.put(after);
      };
    }
    markBackupChange(tx);
  });
}

function templateReview(workout){
  const template=workoutTemplate(workout,state.templates);
  if(!template)return null;
  return compareTemplate(template,workout,latestTemplateResults(state.workouts,state.templates).get(template.id));
}

function templateUsage(t){
  const locations=state.programs.filter(p=>!p.deletedAt).flatMap(p=>programStages(p)
    .filter(s=>s.templateIds.includes(t.id)).map(s=>`${p.name} · ${s.name}`));
  return locations.length?`<details class="tu-usage"><summary>Где используется · ${locations.length}</summary>${locations.map(s=>`<div>${esc(s)}</div>`).join('')}</details>`:'';
}

function openTemplateReview(reviews){
  const batch=reviews.length>1;
  const rows=[];
  const setText=s=>esc(setSummaryLine(s));
  function option(review,c){
    const id=rows.push(c)-1;
    let title,detail='',extra='';
    if(c.type==='exercise'){
      title='Добавить упражнение';
      detail=c.sets.map(setText).join(' · ');
      if(review.missing.length){
        extra=`<select data-replace="${id}" aria-label="Добавить или заменить · ${esc(c.exercise.name)}">
          <option value="-1">Добавить в конец</option>${review.missing.map(i=>`<option value="${i}" ${i===c.replace?'selected':''}>Заменить · ${esc(review.template.exercises[i].name)}</option>`).join('')}</select>`;
        title='Включить в шаблон';
      }
    }else if(c.type==='range'){
      title=c.after?'Цель · '+goalLabel(c.after)+' повт.':'Убрать цель по повторениям';
    }else if(c.type==='warmup'){
      title=`№ ${c.pos+1} · ${c.after?'Сделать разминочным':'Сделать рабочим'}`;
    }else if(c.type==='order'){
      title='Сохранить порядок тренировки';
      detail=' ';
    }else if(c.type==='set'){
      title='Добавить подход № '+(c.pos+1);
      detail=setText(c.after);
    }else{
      const weight=c.type==='weight';
      title=`№ ${c.pos+1} · ${c.actual.warmup?'Разминка · ':''}${weight?'Вес':'Повторения'} <b>${esc(setValueLabel(c.old[c.type]))} → ${c.after}${weight?' кг':''}</b>`;
      if(weight&&Number(c.old.reps)!==c.actual.reps)detail=`Повторения · план ${esc(setValueLabel(c.old.reps))}, выполнено ${c.actual.reps}`;
    }
    return `<label><input type="checkbox" data-change="${id}" ${c.selected?'checked':''}><span>${title}${detail?`<small>${detail}</small>`:''}</span></label>${extra}`;
  }
  function section(r){
    const {template:t,workout:w}=r;
    const blocks=[...r.byExercise].map(([exercise,changes])=>`<div class="tu-group">
      ${exercise?`<strong>${esc(exercise.name)}</strong>`:''}${changes.map(c=>option(r,c)).join('')}</div>`).join('');
    return `<section class="tu-section">
      <div class="row between"><strong>${esc(t.name)}</strong><small>${fmtAnalyticsDate(w.completedAt)}</small></div>
      ${templateUsage(t)}
      ${!w.templateId?'<small>Совпадение по названию. Проверь шаблон.</small>':''}
      ${r.stale?'<small>Есть более свежий результат или правка шаблона.</small>':''}
      ${r.ambiguous?'<small>Неоднозначные совпадения пропущены.</small>':''}
      ${blocks||'<div class="subtitle">Нет изменений для переноса.</div>'}</section>`;
  }
  const overlay=modal(`<div class="editor-modal-header"><span class="workout-drag-handle"></span>
    <h2>${batch?'Обновить шаблоны':'Обновить шаблон'}</h2></div>
    <div class="tu-scroll"><div class="subtitle">Изменения применятся во всех программах. История сохранится.</div>
    ${reviews.map(section).join('')}</div>
    <div class="tu-footer"><button class="btn" data-cancel>Отмена</button><button class="btn primary" data-apply></button></div>`,null,'tu-modal');
  const box=overlay.querySelector('.modal'),apply=box.querySelector('[data-apply]');
  const selected=()=>reviews.filter(r=>r.changes.some(c=>c.selected));
  function refresh(){
    for(const review of reviews){
      const change=review.changes.find(c=>c.type==='order');
      if(!change)continue;
      const list=selectedOrder(change.order,review.template.exercises.length);
      const input=box.querySelector(`[data-change="${rows.indexOf(change)}"]`);
      const group=input.closest('.tu-group');
      group.hidden=!list.some((e,i)=>i&&e.index<list[i-1].index);
      if(group.hidden)input.checked=change.selected=false;
      group.querySelector('small').textContent=list.map(e=>e.name).join(' → ');
    }
    const count=selected().length;
    apply.disabled=!count;
    apply.textContent=batch?`Обновить · ${count}`:'Обновить шаблон';
    for(const select of box.querySelectorAll('select')){
      const row=rows[+select.dataset.replace];
      const review=reviews.find(r=>r.changes.includes(row));
      for(const o of select.options)o.disabled=+o.value!==-1&&review.changes.some(c=>c!==row&&c.selected&&c.replace===+o.value);
      if(select.selectedOptions[0]?.disabled){row.replace=-1;select.value='-1'}
    }
  }
  box.onchange=e=>{
    const el=e.target;
    if(el.matches('[data-change]')){
      const row=rows[+el.dataset.change];
      row.selected=el.checked;
    }else if(el.matches('select')){
      const row=rows[+el.dataset.replace];
      row.replace=Number(el.value);
      row.selected=true;
      box.querySelector(`[data-change="${el.dataset.replace}"]`).checked=true;
    }
    refresh();
  };
  refresh();
  const close=()=>overlay.remove();
  bindSwipeDownClose(box.querySelector('.editor-modal-header'),close);
  box.querySelector('[data-cancel]').onclick=close;
  apply.onclick=async()=>{
    if(overlay.inert||!selected().length)return;
    overlay.inert=true;
    try{
      const records=selected().map(r=>({before:r.template,after:applyTemplateChanges(r)}));
      await writeTemplateBatch(records);
      function sync(key){
        for(const record of records){
          const index=state.templates.findIndex(t=>t.id===record[key].id);
          state.templates[index]=record[key];
        }
        render();
      }
      sync('after');
      box.innerHTML=`<div class="workout-title">${records.length===1?'Шаблон обновлён':`Обновлено шаблонов · ${records.length}`}</div>
        <div class="tu-footer"><button class="btn" data-undo>Отменить</button><button class="btn primary" data-done>Готово</button></div>`;
      box.querySelector('[data-done]').onclick=close;
      box.querySelector('[data-undo]').onclick=async()=>{
        overlay.inert=true;
        try{
          await writeTemplateBatch(records.map(({before,after})=>({before:after,after:before})));
          sync('before');close();
        }catch{alert('Не удалось отменить. Проверь актуальную версию шаблона.')}
        finally{overlay.inert=false}
      };
    }catch{alert('Не удалось обновить шаблоны. Открой приложение заново и проверь изменения.')}
    finally{overlay.inert=false}
  };
}

function reviewLatestTemplates(templates){
  const latest=latestTemplateResults(state.workouts,state.templates);
  const reviews=[];
  for(const t of templates){
    const w=latest.get(t.id);
    if(!w)continue;
    const review=compareTemplate(t,w,w);
    if(review.changes.length)reviews.push(review);
  }
  if(reviews.length)openTemplateReview(reviews);
  else alert('Нет новых изменений для переноса из завершённых тренировок.');
}
