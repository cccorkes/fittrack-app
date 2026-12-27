'use strict';

(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.FitTrackExerciseMapping=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const DEFAULT_GROUP_ALIASES=Object.freeze({
    'Армейский жим':'Плечи',
    'Армейский жим штанги стоя':'Плечи',
    'Бег на беговой дорожке':'Кардио',
    'Выпады назад с гантелями':'Ноги',
    'Гакк-приседания в тренажере':'Ноги',
    'Жим гантелей лежа на наклонной скамье':'Грудь',
    'Жим лежа':'Грудь',
    'Жим лежа узким хватом':'Трицепс',
    'Жим платформы по одной ноге':'Квадрицепс',
    'Махи с гантелями стоя':'Плечи',
    'Обратные отжимания с ногами на полу':'Трицепс',
    'Отжимания':'Грудь',
    'Отжимания на брусьях':'Трицепс',
    'Отжимания на кольцах':'Грудь',
    'Подтягивания в гравитроне':'Спина',
    'Подъем гантелей на бицепс молотковым хватом попеременно стоя':'Бицепс',
    'Подъем гантелей на бицепс одновременно стоя':'Бицепс',
    'Подъем гантелей на бицепс с супинацией попеременно стоя':'Бицепс',
    'Подъем на носки сидя в тренажере':'Икры',
    'Подъем EZ-штанги на бицепс стоя':'Бицепс',
    'Разведение на задние дельты':'Плечи',
    'Разгибание рук с гантелями лежа':'Трицепс',
    'Разгибания голеней сидя в тренажере':'Квадрицепс',
    'Скручивания':'Пресс',
    'Тяга блока к груди сидя':'Спина',
    'Тяга верхнего блока широким хватом':'Спина',
    'Удержание штанги горизонтально':'Плечи',
    'Французский жим EZ-штанги лежа':'Трицепс',
    'Фронтальные приседания со штангой':'Ноги',
    'Шраги с гантелями стоя':'Трапеции'
  });

  function normalizeExerciseName(value){
    return String(value||'')
      .normalize('NFKC')
      .toLocaleLowerCase('ru-RU')
      .replace(/ё/g,'е')
      .replace(/[‐‑‒–—−-]+/g,' ')
      .replace(/[^\p{L}\p{N}]+/gu,' ')
      .trim()
      .replace(/\s+/g,' ');
  }

  // The first spelling is displayed. Matching is exact, never by muscle or substring.
  const french='Французский жим с гантелями лёжа';
  const benchHold='Удержание штанги лёжа',oldHold='Удержание штанги горизонтально';
  const nameGroups=[
    ['Тяга нижнего блока','Тяга блока к груди сидя'],
    ['Тяга верхнего блока широким хватом','Тяга верхнего блока к груди'],
    ['Гакк-приседания','Гакк-приседания в тренажере'],
    ['Жим гантелей на наклонной скамье','Жим гантелей лёжа на наклонной скамье'],
    [french,'Французский жим с гантелями','Разгибание гантелей лёжа','Разгибание рук с гантелями лёжа'],
    ['Армейский жим штанги стоя','Армейский жим','Жим штанги стоя'],
    ['Махи гантелей в стороны','Махи с гантелями стоя'],
    ['Жим платформы одной ногой','Жим платформы по одной ноге','Жим ногами одной ногой','Жим ногами'],
    ['Тяга штанги к подбородку широким хватом','Тяга к подбородку широким хватом','Тяга штанги к подбородку'],
    [benchHold,oldHold],
    ['Отжимания от пола','Отжимания'],
    ['Молотковые сгибания стоя поочерёдно','Молотковые сгибания','Подъем гантелей на бицепс молотковым хватом попеременно стоя'],
    ['Сгибание рук с гантелями стоя с супинацией поочерёдно','Подъем гантелей на бицепс с супинацией попеременно стоя'],
    ['Сгибание рук с гантелями стоя одновременно','Подъем гантелей на бицепс одновременно стоя']
  ];
  const key=name=>String(name??'').trim().toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ');
  const aliases=new Map(nameGroups.flatMap(group=>group.map(name=>[key(name),group])));
  const hasAlias=name=>aliases.has(key(name));
  const canonicalName=name=>aliases.get(key(name))?.[0]??name;
  const exerciseKey=name=>key(canonicalName(name));
  const searchNames=name=>(aliases.get(key(name))||[name]).map(key).join(' ');
  const isHold=name=>canonicalName(name)===benchHold||key(name)==='удержание платформы одной ногой';
  const multiplier=exercise=>canonicalName(exercise.name)===french?2:(Number(exercise.multiplier)||1);
  const isBodyweight=name=>/^(отжимания|обратные отжимания|подтягивания)(?: |$)/u.test(key(name))&&!key(name).includes('гравитрон');

  // The imported horizontal holds used the repetitions field for kilograms.
  // Only project those rows for display and calculations, leaving the source intact.
  function viewExercise(exercise){
    if(key(exercise.name)!==key(oldHold))return exercise;
    return {...exercise,name:benchHold,group:'Грудь',sets:(exercise.sets||[]).map(s=>
      (s.weight==null||s.weight==='')&&Number(s.reps)>0?{...s,weight:Number(s.reps),reps:0}:s)};
  }

  function buildExerciseIndex(exercises,aliases=DEFAULT_GROUP_ALIASES){
    const index=new Map();
    for(const [name,group] of Object.entries(aliases||{})){
      const key=normalizeExerciseName(name);
      if(key&&group)index.set(key,[{id:null,name,group,alias:true}]);
    }
    for(const exercise of exercises||[]){
      const key=normalizeExerciseName(exercise?.name);
      if(!key||!exercise?.group)continue;
      if(index.get(key)?.some(item=>item.alias)){
        if(!exercise.builtin||!hasAlias(exercise.name))continue;
        index.delete(key);
      }
      if(!index.has(key))index.set(key,[]);
      index.get(key).push(exercise);
    }
    return index;
  }

  function resolveExercise(index,name){
    const candidates=index.get(normalizeExerciseName(canonicalName(name)))||index.get(normalizeExerciseName(name))||[];
    const groups=[...new Set(candidates.map(item=>item.group).filter(Boolean))];
    if(groups.length!==1)return {match:null,ambiguous:groups.length>1,candidates};
    const exact=candidates.find(item=>String(item.name||'').toLocaleLowerCase('ru-RU')===String(name||'').toLocaleLowerCase('ru-RU'));
    return {match:exact||candidates[0],ambiguous:false,candidates};
  }

  return {DEFAULT_GROUP_ALIASES,normalizeExerciseName,buildExerciseIndex,resolveExercise,
    hasAlias,canonicalName,exerciseKey,searchNames,isHold,isBodyweight,multiplier,viewExercise};
});
