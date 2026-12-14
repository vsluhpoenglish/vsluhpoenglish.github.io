// Личный кабинет. Сервера пока нет: данные ученика лежат в localStorage этого браузера и считаются здесь.
// ?primer — пример с выдуманными данными, ?primer=novyy|proyden|zagruzka|oshibka — остальные состояния. Пример ничего не сохраняет.
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],view=$('#view'),DAY=864e5,NOW=Date.now();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const pl=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
const low=s=>s[0].toLowerCase()+s.slice(1),days=n=>`${n} ${pl(n,'день','дня','дней')}`;
const day=t=>new Date(t).toLocaleDateString('ru',{day:'numeric',month:'short'}),full=t=>new Date(t).toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric'});
const acct=()=>!!window.SRV&&!isDemo;
const demo=new URLSearchParams(location.search).get('primer'),isDemo=demo!=null;
const svg=d=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const I={play:'<svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 2.5v15l12-7.5z"/></svg>',lock:svg('M6 11h12v9H6zM8 11V8a4 4 0 018 0v3'),mail:svg('M3 6h18v12H3zM3 7l9 7 9-7'),ok:svg('M5 13l4 4L19 7')};
let FAKE=null;
// Хранилище. Запись возвращает false, если браузер не дал сохранить
const get=k=>{if(FAKE)return FAKE[k]??null;const v=localStorage.getItem(k);return v==null?null:JSON.parse(v)};
const put=(k,v)=>{if(FAKE){FAKE[k]=v;return true}try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const toast=t=>{const e=$('#toast');e.textContent=t;e.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',3500)};
const fail=()=>{clearTimeout(FAIL);view.innerHTML='<div class="card fail"><p>Не удалось загрузить данные. Обновите страницу или попробуйте позже.</p><button class="main" id="again">Обновить</button></div>';$('#again').onclick=()=>isDemo?location.search='?primer':location.reload()};

/* ---- пример ---- */
function sample(){
 const c=KURSY['/kursy/obshchiy/#a1'],f=Array.from({length:12},(_,i)=>'f'+i),all=demo=='proyden'?12:4;
 c.ls.forEach((l,i)=>{if(i<=all)l.r={k:'p'+i,done:'p'+i,min:20,plan:PLAN,task:'Опишите свой день вслух, 2 минуты. Запишите на телефон и послушайте себя.',f,kon:'#',app:'#'}});
 const at={},done={};if(demo!='novyy')for(let i=0;i<all;i++){done['p'+i]=1;at['p'+i]=NOW-(all==12?40-i*3:[20,16,10,3][i])*DAY}
 return{'vsluh-v1':demo=='novyy'?{}:{name:'Анна',fam:'Ким',level:0,goals:['work'],done,at,ph:[{en:"Hello! I'm Anna.",step:3},{en:'Nice to meet you!',step:2},{en:'What do you do?',step:2}]},['vsluh-kp'+(all-1)]:Object.fromEntries(f.slice(0,7).map(x=>[x,'…']))};
}

/* ---- расчёты ---- */
function model(){
 const S=stamp(get('vsluh-v1')||{}),D=S.done||{},at=S.at||{},path=coursePath(S);
 // Уровень ещё не определён — показываем первый курс с нуля; если курса под уровень нет, ученик выбирает его сам
 const href=path?path.steps[path.i].href:'/kursy/obshchiy/#a1',C=KURSY[href]||null,is=l=>!!(l.r&&D[l.r.done]);
 const M={S,C,known:!!path,first:!Object.values(D).some(Boolean),name:(S.name||(!isDemo&&SYNC.user?.name)||'').trim(),fam:(S.fam||'').trim()};
 M.init=((M.name[0]||'')+(M.fam[0]||'')).toUpperCase();
 if(C){M.all=C.ls.length;M.n=C.ls.filter(is).length;
  // Пункт «могу» уровня — это умение урока. Засчитан, когда урок пройден
  M.pct=Math.round(M.n/M.all*100);
  // Следующий урок: первый непройденный из готовых, а если готовых нет — просто первый непройденный
  M.next=C.ls.findIndex(l=>l.r&&!is(l));if(M.next<0)M.next=C.ls.findIndex(l=>!is(l));
  M.state=i=>is(C.ls[i])?'done':i==M.next?'now':'next';
  M.block=i=>{const l=C.ls[i];if(!l.r)return'Этот урок ещё готовится.';const p=C.ls.findIndex((x,j)=>j<i&&x.r&&!is(x));return p<0||is(l)?'':`Сначала пройдите урок ${p+1}.`}}
 // Пройденные уроки всех курсов по порядку: отсюда «Я уже могу», задание и конспект
 const seen=new Set();M.past=[C,...Object.values(KURSY)].filter(Boolean).flatMap(c=>c.ls.map((l,i)=>({l,i,c}))).filter(x=>is(x.l)&&!seen.has(x.l.r.done)&&seen.add(x.l.r.done)).map(x=>({...x,at:at[x.l.r.done]||NOW})).sort((a,b)=>a.at-b.at);
 M.last=M.past.at(-1);M.t0=M.past[0]?.at;
 // Отчёт раз в 14 дней от первого урока
 const k=M.t0?Math.floor((NOW-M.t0)/DAY/14):0;M.reps=Array.from({length:k},(_,i)=>{const to=M.t0+(i+1)*14*DAY,can=M.past.filter(x=>x.at<=to);return{n:i+1,from:to-14*DAY,to,can,fresh:can.filter(x=>x.at>to-14*DAY)}}).reverse();
 M.repAt=M.t0?M.t0+(k+1)*14*DAY:null;M.repIn=M.t0?Math.max(1,Math.ceil((M.repAt-NOW)/DAY)):14;
 M.kon=x=>{const d=get('vsluh-k'+x.l.r.k)||{};return{d,n:x.l.r.f.filter(i=>String(d[i]??'').trim()).length,all:x.l.r.f.length}};
 // Уведомления: новый отчёт и новое задание, не больше трёх
 M.notes=[...M.reps.slice(0,2).map(r=>({id:'r'+r.n,at:r.to,t:`Готов отчёт за ${day(r.from)} – ${day(r.to)}`,h:'#otchet-'+r.n})),...(M.last?[{id:'t'+M.last.l.r.k,at:M.last.at,t:`Новое задание к уроку «${M.last.l.t}»`,h:'#glavnaya'}]:[])].sort((a,b)=>b.at-a.at).slice(0,3);
 return M;
}

/* ---- экраны ---- */
let M;
const title=(h,p='')=>`<h1>${h}</h1>${p?`<p class="sub">${p}</p>`:''}`,own=`<span class="own">${I.lock}Видно только вам</span>`,
 // С общей базой прогресс и отчёты видит и владелец школы
 mine=window.SRV?.url?`<span class="own">${I.lock}Видите вы и школа</span>`:own;
const start=(i,t='Начать урок')=>{const b=M.block(i),l=M.C.ls[i];return b?`<button class="main" disabled>${I.play}${t}</button>`:`<a class="btn main" href="${l.r.app}">${I.play}${t}</a>`};
const bar=(n,all)=>`<div class="bar" role="progressbar" aria-label="Заполнено полей" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${all}"><i style="width:${n/all*100}%"></i></div>`;
const V={
glavnaya(){
 const{C}=M,sub=C?`${C.t} · ${C.from} → ${C.to}${M.known?'':'. <a href="/app/#test">Пройдите тест</a>, и мы подберём курс'}`:'Курс пока не выбран',num=(a,b)=>`<div class="num"><p>${a}</p><b>${b}</b></div>`;
 const rep=M.reps[0],kon=M.last&&M.kon(M.last);
 let next;
 if(!C)next=`<p class="cap">Следующий курс</p><h2>Выберите курс</h2><p>Для вашего уровня в выбранной цели курса нет. Посмотрите другие.</p><div class="row"><a class="btn main" href="/kursy/">Выбрать курс</a></div>`;
 else if(M.next<0)next=`<p class="cap">Следующий урок</p><h2>Курс пройден</h2><p>Выберите следующий курс или отчёт за курс.</p><div class="row"><a class="btn main" href="/kursy/">Выбрать курс</a>${rep?'<a class="btn" href="#otchety">Открыть отчёты</a>':''}</div>`;
 else if(M.first){const z=!(M.S.level>0)||M.S.demo;next=`<p class="cap">Следующий урок</p><h2>Начните с пробного урока</h2><p>Это займёт около ${z?20:7} минут.</p><div class="row"><a class="btn main" href="/app/#${z?'urok':'video'}">${I.play}Начать пробный урок</a></div>`}
 else{const l=C.ls[M.next],b=M.block(M.next);next=`<p class="cap">Следующий урок</p><h2>Урок ${M.next+1}. ${l.t}</h2><p class="meta">${l.r?`${C.to} · ${l.r.min} минут · голос и видео`:'Урок ещё готовится. Пока можно повторить фразы и потренироваться в разговоре.'}</p><div class="row">${l.r?start(M.next):'<a class="btn main" href="/app/#phrases">Повторить фразы</a>'}<a class="btn" href="#urok-${M.next+1}">Посмотреть сценарий</a></div>`}
 const task=M.last?`<p class="cap" id="tc"></p><p class="task">${M.last.l.r.task}</p><label class="chk"><input type="checkbox" id="td"><span>Выполнено</span></label><p class="err" id="te" role="alert"></p>`:'<p class="cap">Задание на неделю</p><p>Задание появится после первого урока.</p>';
 view.innerHTML=`<div class="hi"><h1>Добро пожаловать${M.name?', '+esc(M.name):''}</h1><p class="sub">${sub}</p></div>${acct()&&SYNC.user?.owner?'<p><a class="btn" href="/vladelec/">Ученики школы</a></p>':''}
 <div class="nums">${num('Пройдено уроков',C?`${M.n} из ${M.all}`:'—')}${num(C?`Прогресс до ${C.to}`:'Прогресс',C?M.pct+'%':'—')}${rep?num('Следующий отчёт',day(M.repAt)):num('Первый отчёт',M.t0?`через ${M.repIn} дн.`:'через 2 недели')}</div>
 <div class="grid"><section class="card">${next}</section>
 <section class="card${kon?'':' wide'}">${task}</section>
 ${kon?`<section class="card"><p class="cap">Конспект к уроку ${M.last.i+1}</p><h2>Заполнено ${kon.n} из ${kon.all} полей</h2>${bar(kon.n,kon.all)}<p class="mut">Сохраняется автоматически</p><div class="row"><a class="btn" href="${M.last.l.r.kon}">${kon.n?'Продолжить конспект':'Заполнить конспект'}</a></div></section>`:''}
 <section class="card">${rep?`<div class="split"><p class="cap">Последний отчёт · ${day(rep.to)}</p>${mine}</div><p class="cap">Я уже могу:</p><ul class="can">${rep.can.slice(-3).reverse().map(x=>`<li>${I.ok}<span>${low(x.l.t)}</span></li>`).join('')}</ul><div class="row"><a class="btn" href="#otchet-${rep.n}">Открыть отчёт</a></div>`:`<p class="cap">Последний отчёт</p><p>Первый отчёт придёт через ${M.repIn} дн.${M.t0?'':' после начала занятий.'}</p>`}</section>
 ${C?`<section class="card"><p class="cap">Курс: ${M.all} ${pl(M.all,'урок','урока','уроков')}</p><div class="map">${C.ls.map((l,i)=>`<a class="${M.state(i)}" href="#urok-${i+1}" aria-label="Урок ${i+1}. ${l.t}. ${{done:'Пройден',now:'Сейчас',next:'Впереди'}[M.state(i)]}" title="${l.t}">${i+1}</a>`).join('')}</div><p class="leg"><span class="done">Пройден</span><span class="now">Сейчас</span><span class="next">Впереди</span></p></section>`:''}
 <section class="card"><p class="cap">Нужна помощь?</p><p>Ответим в течение ${CFG.reply||'1 рабочего дня'}. Вы напишете живому человеку из команды.</p><div class="row"><a class="btn" href="#podderzhka">${I.mail}Написать в поддержку</a></div></section></div>`;
 if(M.last){const key='vsluh-k'+M.last.l.r.k,b=$('#td'),cap=()=>$('#tc').textContent=b.checked?'Выполнено на этой неделе':'Задание на неделю';b.checked=!!kon.d.done;cap();
  b.onchange=()=>{const ok=put(key,{...(get(key)||{}),done:b.checked});if(!ok)b.checked=!b.checked;$('#te').textContent=ok?'':'Не сохранилось. Попробуйте ещё раз.';cap()}}
},
uroki(){
 const{C}=M;let i=0;const path=coursePath(M.S);
 view.innerHTML=title('Уроки',C?`${C.t} · ${C.from} → ${C.to}`:'Выберите курс, и здесь появится его программа.')+(C?C.mod.map(([m,n])=>`<h2 class="h">${m}</h2><ul class="list">${C.ls.slice(i,i+=n).map((l,j)=>{const k=i-n+j,s=M.state(k);return`<li><a href="#urok-${k+1}"><b class="sq ${s}">${k+1}</b><span><strong>${l.t}</strong>${l.gr?`<small>${l.gr}</small>`:''}</span><em>${s=='done'?'Пройден':!l.r?'Готовится':M.block(k)?'Впереди':'Можно начать'}</em></a></li>`}).join('')}</ul>`).join(''):'<div class="row"><a class="btn main" href="/kursy/">Выбрать курс</a></div>')
 +`<h2 class="h">Мой путь</h2>${path?`<ol class="path">${path.steps.map((x,n)=>`<li class="${n<path.i?'past':n==path.i?'now':''}">${x.t}${n==path.i?'<small>Сейчас вы здесь</small>':''}</li>`).join('')}</ol>`:'<p>Пройдите тест, и мы покажем, с какой ступени начать.</p><div class="row"><a class="btn" href="/app/#test">Пройти тест</a></div>'}`;
},
urok(n){
 const i=n-1,l=M.C?.ls[i];if(!l)return V.uroki();const b=M.block(i),done=M.state(i)=='done';
 view.innerHTML=`<p><a href="#uroki">Все уроки</a></p>`+title(`Урок ${n}. ${l.t}`,`${M.C.to} · ${l.r?.min||M.C.min} минут · голос и видео`)+`<div class="row">${start(i,done?'Повторить урок':'Начать урок')}${done?`<a class="btn" href="${l.r.kon}">Открыть конспект</a>`:''}</div>${b?`<p class="mut">${b}</p>`:''}
 ${l.gr?`<p>Грамматика: ${l.gr}</p>`:''}<h2 class="h">Сценарий урока</h2>${l.r?'':'<p class="mut">Так устроен обычный урок. Точный сценарий появится вместе с уроком.</p>'}<table><thead><tr><th>Время</th><th>Преподаватель</th><th>Вы</th></tr></thead><tbody>${(l.r?.plan||PLAN).map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>`;
},
konspekty(){
 view.innerHTML=title('Конспекты','Сохраняются автоматически. Любой можно скачать в PDF.')+(M.past.length?`<ul class="list">${[...M.past].reverse().map(x=>{const k=M.kon(x);return`<li><a href="${x.l.r.kon}"><b class="sq done">${x.i+1}</b><span><strong>${x.l.t}</strong><small>Заполнено ${k.n} из ${k.all} полей</small></span><em>${k.n?'Продолжить':'Заполнить'}</em></a></li>`}).join('')}</ul>`:'<div class="card"><p>Конспект появится после первого урока.</p></div>');
},
otchety(){
 view.innerHTML=title('Отчёты','Раз в две недели: что вы освоили и что дальше.')+`<p>${mine}</p>`+(M.reps.length?`<ul class="list">${M.reps.map(r=>`<li><a href="#otchet-${r.n}"><b class="sq next">${r.n}</b><span><strong>${day(r.from)} – ${day(r.to)}</strong><small>Уроков за период: ${r.fresh.length}</small></span><em>Открыть</em></a></li>`).join('')}</ul><p class="mut">Следующий отчёт: ${full(M.repAt)}</p>`:`<div class="card"><p>Первый отчёт придёт через ${M.repIn} дн.${M.t0?'':' после начала занятий.'}</p></div>`);
},
otchet(n){
 const r=M.reps.find(r=>r.n==n);if(!r)return V.otchety();const{C}=M,last=r==M.reps[0],ph=last?(M.S.ph||[]).filter(p=>p.step>=2).slice(0,5):[],plan=last&&C?C.ls.map((l,i)=>({l,i})).filter(x=>M.state(x.i)!='done').slice(0,3):[],ul=a=>`<ul class="can">${a.map(x=>`<li>${I.ok}<span>${x}</span></li>`).join('')}</ul>`;
 view.innerHTML=`<p class="np"><a href="#otchety">Все отчёты</a></p>`+title(`Отчёт за ${day(r.from)} – ${day(r.to)}`,esc([M.name,M.fam].filter(Boolean).join(' ')))+`<p>${mine}</p><div class="card"><h2>Я уже могу</h2>${ul(r.can.map(x=>low(x.l.t)))}</div>
 <div class="card"><h2>За эти две недели</h2><p>${r.fresh.length?`Пройдено ${r.fresh.length} ${pl(r.fresh.length,'урок','урока','уроков')}: ${r.fresh.map(x=>low(x.l.t)).join(', ')}.`:'Новых уроков не было. Всё, что вы освоили раньше, остаётся с вами.'}</p></div>
 ${ph.length?`<div class="card"><h2>Фразы, которые уже запомнились</h2><p lang="en">${ph.map(p=>esc(p.en)).join('<br>')}</p></div>`:''}${plan.length?`<div class="card"><h2>Что дальше</h2><ol>${plan.map(x=>`<li>Урок ${x.i+1}. ${x.l.t}</li>`).join('')}</ol></div>`:''}<div class="row np"><button class="main" id="pdf">Скачать в PDF</button></div>`;
 $('#pdf').onclick=()=>print();
},
zapisi(){view.innerHTML=title('Записи уроков')+`<p>${own}</p><div class="card"><p>Записи появятся, когда школа подключит сервер. Сейчас ваш голос не записывается и не сохраняется.</p><p class="mut">Записи можно будет смотреть здесь, но не скачивать.</p></div>`},
oplata(){view.innerHTML=title('Оплата и тариф')+'<div class="card"><p>Сейчас у вас пробный доступ.</p><div class="row"><a class="btn" href="/tarify/">Посмотреть тарифы</a></div></div>'},
eshche(){view.innerHTML=title('Ещё')+`<ul class="list plain">${[...(acct()&&SYNC.user?.owner?[['/vladelec/','Ученики школы','Прогресс и доступ, видите только вы']]:[]),['/app/#phrases','Повторение фраз',`Фраз к повторению: ${(M.S.ph||[]).filter(p=>p.due<=NOW).length}`],['/app/#talk','Разговоры','Практика без урока'],['#zapisi','Записи уроков','Видно только вам'],['#oplata','Оплата и тариф','Пробный доступ'],['#podderzhka','Поддержка','Пишет живой человек'],['#profil','Профиль','Имя и уровень'],['#nastroyki','Настройки','Данные и согласие'],['/index.html','Сайт школы','Курсы, тарифы, блог']].map(([h,t,d])=>`<li><a href="${h}"><span><strong>${t}</strong><small>${d}</small></span></a></li>`).join('')}</ul>`},
podderzhka(){
 view.innerHTML=title('Написать в поддержку',`Ответим в течение ${CFG.reply||'1 рабочего дня'}. Вы напишете живому человеку из команды.`)+'<div class="card" id="hf"></div>';$('#hf').append($('#t-help').content.cloneNode(true));
 if($('#help'))$('#help').onsubmit=e=>{e.preventDefault();const t=$('#h-m'),er=$('#help .err');if(!t.value.trim()){er.textContent='Напишите, что случилось.';t.focus();return}er.textContent='';
  if(CFG.draft){er.textContent='Обращение не отправлено: сайт ещё в разработке. Текст остался в поле.';return}}
},
profil(){
 const L=['с нуля','A1','A2','B1','B2'];view.innerHTML=title('Профиль')+`<form class="card form" id="pf"><div><label for="p-n">Имя</label><input id="p-n" maxlength="30" autocomplete="given-name" value="${esc(M.name)}"></div><div><label for="p-f">Фамилия</label><input id="p-f" maxlength="40" autocomplete="family-name" value="${esc(M.fam)}"></div>${SYNC.user&&!isDemo?`<p>Почта для входа: <b>${esc(SYNC.user.email)}</b></p>`:''}<button class="main">Сохранить</button><p class="err" role="alert"></p></form><div class="card"><p>Уровень: <b>${M.known?L[M.S.level]:'не определён'}</b></p><div class="row"><a class="btn" href="/app/#test">${M.known?'Пройти тест заново':'Пройти тест'}</a></div></div>`;
 $('#pf').onsubmit=e=>{e.preventDefault();const ok=put('vsluh-v1',{...M.S,name:$('#p-n').value.trim(),fam:$('#p-f').value.trim()});if(!ok){$('#pf .err').textContent='Не сохранилось. Попробуйте ещё раз.';return}M=model();top();toast('Сохранено')};
},
nastroyki(){
 view.innerHTML=title('Настройки')+`<div class="card"><h2>Согласие на обработку данных</h2><p>Отзыв согласия удалит ${acct()?'ваш аккаунт, уровень, историю, фразы и конспекты на всех устройствах':'уровень, историю, фразы и конспекты на этом устройстве'}. Вернуть их нельзя.</p><div class="row" id="rev"><button id="rv">Отозвать согласие и удалить данные</button></div></div><div class="card"><h2>Cookies</h2><p><a href="/cookies/">Изменить выбор</a></p></div>`;
 $('#rv').onclick=()=>{$('#rev').innerHTML=`<p><b>${acct()?'Удалить аккаунт и все данные?':'Удалить все данные с этого устройства?'}</b></p><button id="ry">Удалить</button><button id="rn">Оставить</button>`;$('#rn').onclick=V.nastroyki;$('#ry').onclick=async()=>{if(isDemo)return toast('Это пример: удалять нечего');if(acct()){try{await SYNC.erase();location.href='/'}catch(e){toast(e.error)}return}Object.keys(localStorage).filter(k=>/^vsluh-(v1|cab|seen|k)/.test(k)).forEach(k=>localStorage.removeItem(k));location.href='/'}};
}};

/* ---- доступ закрыт или ждёт одобрения ---- */
function closed(u){
 clearTimeout(FAIL);document.body.classList.add('shut');$('#bell').hidden=true;$('#ava').innerHTML=esc((u.name||'?')[0].toUpperCase());$$('#me .menu a').forEach(a=>a.hash=='#profil'&&a.remove());
 const draw=()=>{$('#me').open=false;if(['#nastroyki','#podderzhka'].includes(location.hash)){V[location.hash.slice(1)]();view.insertAdjacentHTML('afterbegin','<p><a href="#glavnaya">Назад</a></p>');return}
  view.innerHTML=title(u.access=='wait'?'Заявка отправлена':'Доступ закрыт')+`<div class="card"><p>${u.access=='wait'?`${u.name?esc(u.name)+', вы':'Вы'} зарегистрированы. Школа откроет доступ, и здесь появятся уроки.`:'Школа закрыла доступ к урокам. Ваш прогресс сохранён и вернётся, когда доступ откроют. Если это ошибка, напишите в школу.'}</p><div class="row"><button class="main" id="again">Проверить снова</button></div></div>`;$('#again').onclick=()=>location.reload()};
 draw();addEventListener('hashchange',draw)}

/* ---- шапка ---- */
const seen=()=>get('vsluh-seen')||[];
function top(){
 $('#ava').innerHTML=esc(M.init)||svg('M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0');
 const s=seen();$('#dot').hidden=!M.notes.some(n=>!s.includes(n.id));$('#bell summary').setAttribute('aria-label',$('#dot').hidden?'Уведомления':'Уведомления, есть новые');
 $('#notes').innerHTML=M.notes.length?M.notes.map(n=>`<a href="${n.h}">${n.t}<small>${day(n.at)}</small></a>`).join(''):'<p>Новых уведомлений нет</p>';
}
function route(){
 const[k,n]=(location.hash.slice(1)||'glavnaya').split('-'),r=V[k]?k:'glavnaya',tab={urok:'uroki',otchet:'otchety',glavnaya:'glavnaya',uroki:'uroki',konspekty:'konspekty',otchety:'otchety'}[r]||'eshche';
 $$('#nav a').forEach(a=>a.hash=='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));$$('.pop').forEach(p=>p.open=false);view.className='v-'+r;V[r](+n);scrollTo(0,0);
}
const leave=()=>{if(isDemo)return location.href='/kabinet/';if(acct())return SYNC.leave().then(()=>location.href='/',e=>toast(e.error));localStorage.removeItem('vsluh-cab');location.href='/'};
const signed=()=>{try{return window.SRV?SYNC.signed():!!localStorage.getItem('vsluh-cab')}catch{return true}};
if(isDemo)$('#demo').innerHTML=`<p class="ex"><b>Пример.</b> Данные выдуманы, ваши не меняются. ${[['','Обычный день'],['novyy','Первый вход'],['proyden','Курс пройден'],['zagruzka','Загрузка'],['oshibka','Ошибка']].map(([k,t])=>k==demo?`<b>${t}</b>`:`<a data-ok href="/kabinet/?primer${k?'='+k:''}">${t}</a>`).join(' ')} <a data-ok href="/kabinet/">Закрыть пример</a></p>`;
if(!isDemo&&!signed())location.replace('/vhod/');
else if(demo=='zagruzka')clearTimeout(FAIL);
else if(demo=='oshibka')fail();
else(isDemo?Promise.resolve({}):SYNC.ready).then(m=>{if(m.state=='out')return location.replace('/vhod/?again');$('#exit').onclick=leave;if(m.state=='closed')return closed(m.user);try{
 if(isDemo)FAKE=sample();M=model();if(!isDemo&&M.S.done)put('vsluh-v1',M.S);clearTimeout(FAIL);top();route();
 addEventListener('hashchange',route);
 // Вернулись со страницы урока или конспекта — пересчитать
 addEventListener('pageshow',e=>{if(e.persisted){M=model();top();route()}});
 $('#bell').ontoggle=e=>{if(e.target.open){put('vsluh-seen',[...new Set([...seen(),...M.notes.map(n=>n.id)])]);$('#dot').hidden=true}};
 if(acct())SYNC.on(s=>{if(s=='offline')toast('Нет связи. Сохраним, когда появится интернет');if(s=='out')location.replace('/vhod/?again');if(s=='closed')location.reload()});
}catch(e){console.error(e);fail()}});
document.addEventListener('click',e=>{const a=e.target.closest('a');$$('.pop').forEach(p=>{if(!p.contains(e.target))p.open=false});
 if(a&&isDemo&&!a.dataset.ok&&(!a.getAttribute('href').startsWith('#')||a.getAttribute('href')=='#')){e.preventDefault();toast('Это пример, поэтому переход отключён')}});
document.addEventListener('keydown',e=>{if(e.key=='Escape')$$('.pop[open]').forEach(p=>{p.open=false;p.querySelector('summary').focus()})});
}
