// Путь ученика: до A2 общий курс, дальше цепочка курсов под цель. Общее правило для теста и кабинета.
// ROUTES собирает src/build.mjs
function coursePath(S){
 const L=['A0','A1','A2','B1','B2'],map={work:'rabota',travel:'puteshestviya',life:'pereezd'},gs=(S.goals||[]).map(g=>map[g]).filter(Boolean);
 if(S.level==null||S.demo)return null;
 const lv=L[S.level],base=[{t:'Английский с нуля, первый курс',d:'Сначала основа: первые фразы, простые вопросы, еда и дорога. К цели перейдёте с уровня A2.',href:'/kursy/obshchiy/#a1'},{t:'Английский с нуля, второй курс',d:'Осталось добрать базу: прошлое, планы и просьбы. Потом перейдёте к цели.',href:'/kursy/obshchiy/#a2'}];
 const g=gs.find(x=>S.level<2||ROUTES[x].steps.some(s=>s.from==lv))||gs[0];
 if(!g)return{i:Math.min(S.level,2),steps:[...base,{t:'Курс под вашу цель',d:S.level<2?'':'Основа у вас уже есть. Выберите, для чего нужен английский.',href:'/kursy/#celi'}]};
 const R=ROUTES[g],steps=[...base,...R.steps.map(s=>({t:`${R.t}, уровень ${s.from}`,d:`${s.name}, ${s.load}.`,href:s.href}))];
 let i=S.level<2?S.level:2+R.steps.findIndex(s=>s.from==lv);
 if(i<2&&S.level>=2){steps.push({t:'Выбрать новую цель',d:`${R.t}: последний курс маршрута рассчитан на ${R.steps.at(-1).from}, а ваш уровень выше.`,href:'/kursy/#celi'});i=steps.length-1}
 return{i,steps};
}
const nextCourse=S=>{const p=coursePath(S);return p&&p.steps[p.i]};
// Когда урок пройден: от этих дат считаются отчёты. Для пройденного раньше ставим сегодняшний день
function stamp(S){const D=S.done||{};for(const k in D)if(D[k]){S.at??={};S.at[k]??=Date.now()}return S}
