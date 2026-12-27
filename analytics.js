'use strict';

// Pure, UI-independent analytics layer. It intentionally derives every metric
// from the workout history so no calculated data can get out of sync.
(function(root,factory){
  const api=factory(typeof module==='object'&&module.exports?require('./exercise-mapping.js'):root.FitTrackExerciseMapping);
  if(typeof module==='object'&&module.exports)module.exports=api;
  root.FitTrackAnalytics=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(mapping){
  const PERIODS={
    '30d':{label:'30 дней',days:30},
    '3m':{label:'3 месяца',months:3},
    '6m':{label:'6 месяцев',months:6},
    '1y':{label:'1 год',months:12},
    all:{label:'Всё время'}
  };

  // Epley equation is the one source of truth for estimated 1RM.
  const estimated1RM=(weight,reps)=>{
    const w=number(weight),r=number(reps);
    return w>0&&r>0?w*(1+r/30):null;
  };
  const METADATA={
    holdWeight:{title:'Вес удержания',text:'Наибольший вес в выполненном рабочем удержании за тренировку. Удержания не добавляют повторений или тоннажа.'},
    unweightedBest:{title:'Лучший подход без веса',text:'Максимум повторений в одном рабочем подходе без дополнительного веса за тренировку. Пустое поле и 0 кг означают собственный вес.'},
    extraWeight:{title:'Дополнительный вес',text:'Наибольшее отягощение за тренировку. Собственный вес не прибавляется.'},
    workouts:{title:'Тренировки',text:'Количество тренировок за выбранный период. Изменение показывает разницу с предыдущим таким же периодом.'},
    sets:{title:'Подходы',text:'Количество выполненных подходов за выбранный период. Подходы с отметкой «Р» (разминка) исключены.'},
    reps:{title:'Повторения',text:'Сумма повторений во всех выполненных рабочих подходах за выбранный период.'},
    volume:{title:'Объём',text:'Общий объём работы: вес × повторения для всех выполненных рабочих подходов. Для упражнений с двумя гантелями учитывается вес обеих гантелей.'},
    peakWeight:{title:'Peak Weight',text:'Самый большой записанный рабочий вес за тренировку. Отображается динамика по тренировкам выбранного периода.'},
    estimated1RM:{title:'Estimated 1RM',text:'Расчётный вес для одного повторения. Используется формула Эпли: вес × (1 + повторения / 30). Это приблизительная оценка по вашим рабочим подходам.'},
    workingWeight:{title:'Working Weight',text:'Медианный вес выполненных подходов за тренировку. Медиана меньше зависит от одного лёгкого или необычного подхода.'},
    totalReps:{title:'Total Reps',text:'Сумма повторений в выполненных рабочих подходах упражнения за тренировку и за выбранный период.'},
    exerciseSets:{title:'Sets',text:'Количество выполненных подходов упражнения. Подходы с отметкой «Р» (разминка) исключены.'},
    repPr:{title:'PR по повторениям на весе',text:'Лучшее число повторений, выполненное с конкретным весом. Новый максимум отмечается как PR.'},
    rangePr:{title:'PR по диапазону повторений',text:'Самый большой вес, с которым вы выполнили ровно указанное число повторений. Изменение сравнивается с лучшим результатом до начала выбранного периода.'},
    weekly:{title:'Нагрузка по неделям',text:'Динамика объёма, подходов, повторений и тренировок по календарным неделям. Выбранный период сравнивается с предыдущим таким же периодом.'}
  };
  const REP_RANGES=[1,3,5,8,10,12];
  const number=value=>{const n=Number(value);return Number.isFinite(n)?n:0};
  const median=values=>{const xs=values.filter(v=>Number.isFinite(v)).sort((a,b)=>a-b);if(!xs.length)return null;const mid=Math.floor(xs.length/2);return xs.length%2?xs[mid]:(xs[mid-1]+xs[mid])/2};
  const dateOf=value=>{const d=new Date(value);return Number.isNaN(d.getTime())?null:d};
  const startOfLocalDay=value=>{const d=dateOf(value)||new Date();d.setHours(0,0,0,0);return d};
  const addMonths=(date,months)=>{const d=new Date(date);d.setMonth(d.getMonth()+months);return d};
  const periodBounds=(periodId,now=new Date())=>{
    const end=startOfLocalDay(now);end.setDate(end.getDate()+1);
    const definition=PERIODS[periodId]||PERIODS['30d'];
    if(periodId==='all')return {start:null,end,previousStart:null,previousEnd:null};
    const start=definition.days?new Date(end.getTime()-definition.days*86400000):addMonths(end,-definition.months);
    const previousStart=definition.days?new Date(start.getTime()-definition.days*86400000):addMonths(start,-definition.months);
    return {start,end,previousStart,previousEnd:start};
  };
  const inBounds=(date,bounds,previous=false)=>{
    const d=dateOf(date);if(!d)return false;
    const start=previous?bounds.previousStart:bounds.start,end=previous?bounds.previousEnd:bounds.end;
    return (!start||d>=start)&&(!end||d<end);
  };
  // Workout-row ids are often recreated for each session in legacy/imported
  // history. The visible exercise name is therefore the stable analytical
  // identity; it also joins old rows without exerciseId to newer records.
  const exerciseKey=exercise=>{
    const name=mapping.exerciseKey(exercise?.name);
    if(name)return `name:${name}`;
    const id=String(exercise?.exerciseId||exercise?.id||'').trim().toLocaleLowerCase('ru');
    return id?`id:${id}`:'';
  };
  const templateNameKey=name=>String(name??'').trim().toLocaleLowerCase('ru').replace(/\s+/g,' ');
  const matchesTemplate=(workout,{templateId=null,templateName=null}={})=>{
    const nameKey=templateNameKey(templateName);
    return (!templateId&&!nameKey)||(!!templateId&&workout?.templateId===templateId)||(!!nameKey&&templateNameKey(workout?.name)===nameKey);
  };
  const rawSet=item=>item?.set||item;
  const validSet=item=>{const set=rawSet(item);return set&&!mapping.isHold(item.exercise?.name)&&set.done!==false&&set.warmup!==true&&number(set.reps)>0};
  const weightedSet=item=>{const set=rawSet(item);return validSet(item)&&number(set.weight)>0};
  const workoutDate=workout=>workout?.startedAt||workout?.completedAt;
  const mondayKey=value=>{const d=startOfLocalDay(value);const offset=(d.getDay()+6)%7;d.setDate(d.getDate()-offset);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
  const pointMetrics=sets=>{
    const completed=sets.filter(validSet),weighted=completed.filter(weightedSet);
    return {
      sets:completed.length,
      reps:completed.reduce((sum,item)=>sum+number(item.set.reps),0),
      volume:completed.reduce((sum,item)=>sum+number(item.set.weight)*number(item.set.reps)*mapping.multiplier(item.exercise),0),
      peakWeight:weighted.length?Math.max(...weighted.map(item=>number(item.set.weight))):null,
      estimated1RM:weighted.length?Math.max(...weighted.map(item=>estimated1RM(item.set.weight,item.set.reps))):null,
      workingWeight:weighted.length?median(weighted.map(item=>number(item.set.weight))):null
    };
  };
  const aggregate=workouts=>{
    const all=[];
    workouts.forEach(workout=>(workout.exercises||[]).forEach(exercise=>(exercise.sets||[]).forEach(set=>all.push({workout,exercise,set}))));
    const m=pointMetrics(all);
    return {workouts:workouts.length,sets:m.sets,reps:m.reps,volume:m.volume};
  };
  const delta=(current,previous)=>previous==null?null:current-previous;
  const buildModel=(workouts,now=new Date(),templateFilter={})=>{
    const source=(workouts||[]).filter(workout=>!workout?.deletedAt&&dateOf(workoutDate(workout))&&matchesTemplate(workout,templateFilter)).sort((a,b)=>dateOf(workoutDate(a))-dateOf(workoutDate(b)));
    const exercises=new Map();
    source.forEach(workout=>{
      (workout.exercises||[]).map(mapping.viewExercise).forEach(exercise=>{
        const key=exerciseKey(exercise);if(!key)return;
        if(!exercises.has(key))exercises.set(key,{key,name:mapping.canonicalName(exercise.name)||'Упражнение',group:exercise.group||'',workouts:[]});
        const item=exercises.get(key);
        // Imported records can have an empty or generic group while later
        // library-backed records contain the useful label.
        if((!item.group||item.group==='Другое')&&exercise.group&&exercise.group!=='Другое')item.group=exercise.group;
        item.workouts.push({workout,exercise,date:workoutDate(workout),sets:(exercise.sets||[]).map(set=>({workout,exercise,set}))});
      });
    });
    return {workouts:source,exercises:[...exercises.values()].sort((a,b)=>a.name.localeCompare(b.name,'ru')),now};
  };
  const summary=(model,periodId)=>{
    const bounds=periodBounds(periodId,model.now),current=model.workouts.filter(w=>inBounds(workoutDate(w),bounds)),previous=bounds.previousStart?model.workouts.filter(w=>inBounds(workoutDate(w),bounds,true)):null;
    const currentMetrics=aggregate(current),previousMetrics=previous?aggregate(previous):null;
    const metrics={};['workouts','sets','reps','volume'].forEach(key=>metrics[key]={value:currentMetrics[key],previous:previousMetrics?.[key]??null,delta:previousMetrics?delta(currentMetrics[key],previousMetrics[key]):null});
    return {bounds,metrics,current,previous};
  };
  const exerciseAnalytics=(model,key,periodId)=>{
    const exercise=model.exercises.find(item=>item.key===key);if(!exercise)return null;
    const hold=mapping.isHold(exercise.name),bodyweight=mapping.isBodyweight(exercise.name);
    const bounds=periodBounds(periodId,model.now);
    const sessions=exercise.workouts.map(item=>{
      const metrics=pointMetrics(item.sets);
      if(hold){
        const weights=item.sets.map(row=>row.set).filter(s=>s.done!==false&&!s.warmup&&number(s.weight)>0).map(s=>number(s.weight));
        metrics.holdWeight=weights.length?Math.max(...weights):null;
      }
      if(bodyweight){
        const free=item.sets.filter(row=>validSet(row)&&Number(row.set.weight??0)===0);
        metrics.unweightedBest=free.length?Math.max(...free.map(row=>number(row.set.reps))):null;
        metrics.extraWeight=metrics.peakWeight;
      }
      return {...item,metrics};
    }).filter(item=>item.metrics.sets>0||item.metrics.holdWeight>0);
    const current=sessions.filter(item=>inBounds(item.date,bounds)),previous=bounds.previousStart?sessions.filter(item=>inBounds(item.date,bounds,true)):[];
    const allSets=sessions.flatMap(item=>item.sets).filter(weightedSet),beforeStart=bounds.start?sessions.filter(item=>dateOf(item.date)<bounds.start).flatMap(item=>item.sets).filter(weightedSet):[];
    const totals=pointMetrics(current.flatMap(item=>item.sets)),previousTotals=pointMetrics(previous.flatMap(item=>item.sets));
    const rangePr=REP_RANGES.map(reps=>{
      const best=sets=>{const values=sets.filter(item=>number(item.set.reps)===reps).map(item=>number(item.set.weight));return values.length?Math.max(...values):null};
      const value=best(allSets),baseline=best(beforeStart);return {reps,value,baseline,delta:value!=null&&baseline!=null?value-baseline:null};
    });
    const repsByWeight=new Map();allSets.forEach(item=>{const weight=number(item.set.weight),reps=number(item.set.reps);repsByWeight.set(weight,Math.max(repsByWeight.get(weight)||0,reps))});
    const repsPr=[...repsByWeight.entries()].map(([weight,reps])=>({weight,reps})).sort((a,b)=>b.weight-a.weight);
    const weekly=weeklyMetrics(current);
    return {exercise,bounds,sessions,current,previous,totals,previousTotals,rangePr,repsPr,weekly,prHistory:prEvents(sessions).filter(item=>inBounds(item.date,bounds))};
  };
  const weeklyMetrics=workouts=>{
    const weeks=new Map();
    workouts.forEach(workout=>{const key=mondayKey(workoutDate(workout));if(!weeks.has(key))weeks.set(key,{key,workouts:0,sets:0,reps:0,volume:0});const row=weeks.get(key),m=aggregate([workout]);row.workouts+=1;row.sets+=m.sets;row.reps+=m.reps;row.volume+=m.volume});
    return [...weeks.values()].sort((a,b)=>a.key.localeCompare(b.key));
  };
  const prEvents=sessions=>{
    const events=[],ranges=new Map(REP_RANGES.map(value=>[value,0])),repsAtWeight=new Map();let peak=0;
    sessions.slice().sort((a,b)=>dateOf(a.date)-dateOf(b.date)).forEach(session=>session.sets.filter(weightedSet).forEach(item=>{
      const weight=number(item.set.weight),reps=number(item.set.reps),label=`${weight} кг × ${reps}`;
      if(weight>peak){peak=weight;events.push({date:session.date,label,type:'Новый максимальный вес'});}
      if(reps>(repsAtWeight.get(weight)||0)){repsAtWeight.set(weight,reps);events.push({date:session.date,label,type:`PR: повторения на ${weight} кг`});}
      if(ranges.has(reps)&&weight>ranges.get(reps)){ranges.set(reps,weight);events.push({date:session.date,label,type:`Новый ${reps}RM`});}
    }));
    return events.sort((a,b)=>dateOf(b.date)-dateOf(a.date));
  };
  return {PERIODS,REP_RANGES,METADATA,estimated1RM,exerciseKey,templateNameKey,matchesTemplate,periodBounds,buildModel,summary,exerciseAnalytics,weeklyMetrics,prEvents,median};
});
