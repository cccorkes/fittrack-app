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

  function buildExerciseIndex(exercises,aliases=DEFAULT_GROUP_ALIASES){
    const index=new Map();
    for(const [name,group] of Object.entries(aliases||{})){
      const key=normalizeExerciseName(name);
      if(key&&group)index.set(key,[{id:null,name,group,alias:true}]);
    }
    for(const exercise of exercises||[]){
      const key=normalizeExerciseName(exercise?.name);
      if(!key||!exercise?.group)continue;
      if(index.get(key)?.some(item=>item.alias))continue;
      if(!index.has(key))index.set(key,[]);
      index.get(key).push(exercise);
    }
    return index;
  }

  function resolveExercise(index,name){
    const candidates=index.get(normalizeExerciseName(name))||[];
    const groups=[...new Set(candidates.map(item=>item.group).filter(Boolean))];
    if(groups.length!==1)return {match:null,ambiguous:groups.length>1,candidates};
    const exact=candidates.find(item=>String(item.name||'').toLocaleLowerCase('ru-RU')===String(name||'').toLocaleLowerCase('ru-RU'));
    return {match:exact||candidates[0],ambiguous:false,candidates};
  }

  return {DEFAULT_GROUP_ALIASES,normalizeExerciseName,buildExerciseIndex,resolveExercise};
});
