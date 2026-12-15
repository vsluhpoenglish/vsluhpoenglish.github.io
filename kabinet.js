// Личный кабинет. Данные пользователя лежат в localStorage этого браузера и считаются здесь; копию в аккаунте держит acc.js.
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
 const c=KURSY['/podborki/s-nulya/#a1'],f=Array.from({length:12},(_,i)=>'f'+i),all=demo=='proyden'?12:4;
 c.ls.forEach((l,i)=>{if(i<=all)l.r={k:'p'+i,done:'p'+i,min:20,plan:PLAN,task:'Опишите свой день вслух, 2 минуты. Запишите на телефон и послушайте себя.',f,kon:'#',app:'#'}});
 const at={},done={};if(demo!='novyy')for(let i=0;i<all;i++){done['p'+i]=1;at['p'+i]=NOW-(all==12?40-i*3:[20,16,10,3][i])*DAY}
 return{'vsluh-v1':demo=='novyy'?{}:{name:'Анна',fam:'Ким',level:0,goals:['work'],done,at,ph:[{en:"Hello! I'm Anna.",step:3},{en:'Nice to meet you!',step:2},{en:'What do you do?',step:2}]},['vsluh-kp'+(all-1)]:Object.fromEntries(f.slice(0,7).map(x=>[x,'…']))};
}

/* ---- расчёты ---- */
function model(){
 const S=stamp(get('vsluh-v1')||{}),D=S.done||{},at=S.at||{},path=coursePath(S);
 // Уровень ещё не определён — показываем первую подборку с нуля; если подборки под уровень нет, пользователь выбирает её сам
 const href=path?path.steps[path.i].href:'/podborki/s-nulya/#a1',C=KURSY[href]||null,is=l=>!!(l.r&&D[l.r.done]);
 const M={S,C,known:!!path,first:!Object.values(D).some(Boolean),name:(S.name||(!isDemo&&SYNC.user?.name)||'').trim(),fam:(S.fam||'').trim()};
 M.init=((M.name[0]||'')+(M.fam[0]||'')).toUpperCase();
 if(C){M.all=C.ls.length;M.n=C.ls.filter(is).length;
  // Следующий материал: первый неоткрытый из готовых, а если готовых нет — просто первый неоткрытый
  M.next=C.ls.findIndex(l=>l.r&&!is(l));if(M.next<0)M.next=C.ls.findIndex(l=>!is(l));
  M.state=i=>is(C.ls[i])?'done':i==M.next?'now':'next';
  M.block=i=>{const l=C.ls[i];if(!l.r)return'Этот материал ещё готовится.';const p=C.ls.findIndex((x,j)=>j<i&&x.r&&!is(x));return p<0||is(l)?'':`Сначала откройте материал ${p+1}.`}}
 // История: просмотренные материалы всех подборок по порядку
 const seen=new Set();M.past=[C,...Object.values(KURSY)].filter(Boolean).flatMap(c=>c.ls.map((l,i)=>({l,i,c}))).filter(x=>is(x.l)&&!seen.has(x.l.r.done)&&seen.add(x.l.r.done)).map(x=>({...x,at:at[x.l.r.done]||NOW})).sort((a,b)=>a.at-b.at);
 M.last=M.past.at(-1);M.week=M.past.filter(x=>NOW-x.at<7*DAY).length;
 M.kon=x=>{const d=get('vsluh-k'+x.l.r.k)||{};return{d,n:x.l.r.f.filter(i=>String(d[i]??'').trim()).length,all:x.l.r.f.length}};
 // Уведомления: идея на неделю к последнему материалу
 M.notes=M.last?[{id:'t'+M.last.l.r.k,at:M.last.at,t:`Идея на неделю к материалу «${M.last.l.t}»`,h:'#glavnaya'}]:[];
 return M;
}

/* ---- экраны ---- */
let M;
const title=(h,p='')=>`<h1>${h}</h1>${p?`<p class="sub">${p}</p>`:''}`,own=`<span class="own">${I.lock}Видно только вам</span>`,
 // С общей базой историю видит и владелец сервиса
 mine=window.SRV?.url?`<span class="own">${I.lock}Видите вы и основатель сервиса</span>`:own;
const start=(i,t='Открыть материал')=>{const b=M.block(i),l=M.C.ls[i];return b?`<button class="main" disabled>${I.play}${t}</button>`:`<a class="btn main" href="${l.r.app}">${I.play}${t}</a>`};
const past=a=>`<ul class="list">${a.map(x=>`<li><a href="${x.l.r.app}"><b class="sq done">${x.i+1}</b><span><strong>${x.l.t}</strong><small>${x.c.t}</small></span><em>${day(x.at)}</em></a></li>`).join('')}</ul>`;
const bar=(n,all)=>`<div class="bar" role="progressbar" aria-label="Заполнено полей" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${all}"><i style="width:${n/all*100}%"></i></div>`;
// Произношение: одно на все видео, фразы и разговоры. По нажатию сохраняем и даём послушать пример
let smp=null;
const accCard=()=>`<section class="card wide acc"><div><h2 id="al">Произношение</h2><p class="dim">Так звучат все видео, фразы и разговоры. Нажмите, чтобы выбрать и послушать.</p></div><div class="two" role="group" aria-labelledby="al">${[['gb','Британское'],['us','Американское']].map(([k,t])=>`<button data-ac="${k}" aria-pressed="${(M.S.accent=='us'?'us':'gb')==k}">${t}</button>`).join('')}</div></section>`;
const bindAcc=()=>$$('[data-ac]').forEach(b=>b.onclick=()=>{const k=b.dataset.ac;if(!put('vsluh-v1',{...(get('vsluh-v1')||{}),accent:k}))return toast('Не сохранилось. Попробуйте ещё раз.');M=model();
 $$('[data-ac]').forEach(x=>x.setAttribute('aria-pressed',x==b));smp?.pause();smp=new Audio(`/app/audio/sample-${k}.mp3?v=14`);smp.play().catch(()=>{})});
const V={
glavnaya(){
 const{C}=M,ph=M.S.ph||[],sub=C?`${C.t} · ${C.from} → ${C.to}${M.known?'':'. <a href="/app/#test">Ответьте на короткий тест</a>, и мы подберём материалы'}`:'Подборка пока не выбрана',num=(a,b)=>`<div class="num"><p>${a}</p><b>${b}</b></div>`;
 const kon=M.last&&M.kon(M.last);
 let next;
 if(!C)next=`<p class="cap">Рекомендация</p><h2>Выберите подборку</h2><p>Для вашего уровня под выбранную цель подборки нет. Посмотрите другие.</p><div class="row"><a class="btn main" href="/podborki/">Выбрать подборку</a></div>`;
 else if(M.next<0)next=`<p class="cap">Рекомендация</p><h2>Вы просмотрели всю подборку</h2><p>Выберите следующую или вернитесь к материалам из истории.</p><div class="row"><a class="btn main" href="/podborki/">Выбрать подборку</a><a class="btn" href="#istoriya">Открыть историю</a></div>`;
 else if(M.first){const z=!(M.S.level>0)||M.S.demo;next=`<p class="cap">Рекомендация</p><h2>Начните с открытого материала</h2><p>Это займёт около ${z?20:7} минут.</p><div class="row"><a class="btn main" href="/app/#${z?'urok':'video'}">${I.play}Открыть материал</a></div>`}
 else{const l=C.ls[M.next];next=`<p class="cap">Рекомендация</p><h2>${l.t}</h2><p class="meta">${l.r?`Материал ${M.next+1} · ${l.r.min} минут · голос и видео`:'Материал ещё готовится. Пока можно повторить фразы и попробовать разговор.'}</p><div class="row">${l.r?start(M.next):'<a class="btn main" href="/app/#phrases">Повторить фразы</a>'}<a class="btn" href="#material-${M.next+1}">Что внутри</a></div>`}
 const task=M.last?`<p class="cap" id="tc"></p><p class="task">${M.last.l.r.task}</p><label class="chk"><input type="checkbox" id="td"><span>Сделано</span></label><p class="err" id="te" role="alert"></p>`:'<p class="cap">Идея на неделю</p><p>Идея появится, когда вы посмотрите первый материал.</p>';
 view.innerHTML=`<div class="hi"><h1>Добро пожаловать${M.name?', '+esc(M.name):''}</h1><p class="sub">${sub}</p></div>${acct()&&SYNC.user?.owner?`<p class="row"><a class="btn" href="/vladelec/">Пользователи сервиса</a><a class="btn" href="/vladelec/#zayavki">Заявки${SYNC.user.fresh?`: ${SYNC.user.fresh} ${pl(SYNC.user.fresh,'новая','новые','новых')}`:''}</a></p>`:''}
 <div class="nums">${num('Просмотрено материалов',C?`${M.n} из ${M.all}`:M.past.length)}${num('За последние 7 дней',M.week)}${num('Сохранено фраз',ph.length)}</div>
 ${accCard()}
 <div class="grid"><section class="card">${next}</section>
 <section class="card${kon?'':' wide'}">${task}</section>
 ${kon?`<section class="card"><p class="cap">Конспект к материалу ${M.last.i+1}</p><h2>Заполнено ${kon.n} из ${kon.all} полей</h2>${bar(kon.n,kon.all)}<p class="mut">Сохраняется автоматически</p><div class="row"><a class="btn" href="${M.last.l.r.kon}">${kon.n?'Продолжить конспект':'Заполнить конспект'}</a></div></section>`:''}
 <section class="card"><div class="split"><p class="cap">История</p>${M.last?mine:''}</div>${M.last?`<ul class="can">${M.past.slice(-3).reverse().map(x=>`<li>${I.ok}<span>${x.l.t}, ${day(x.at)}</span></li>`).join('')}</ul><div class="row"><a class="btn" href="#istoriya">Вся история</a></div>`:'<p>Здесь появятся материалы, которые вы посмотрели.</p>'}</section>
 ${C?`<section class="card"><p class="cap">Подборка: ${M.all} ${pl(M.all,'материал','материала','материалов')}</p><div class="map">${C.ls.map((l,i)=>`<a class="${M.state(i)}" href="#material-${i+1}" aria-label="Материал ${i+1}. ${l.t}. ${{done:'Просмотрен',now:'Рекомендуем',next:'Ещё не просмотрен'}[M.state(i)]}" title="${l.t}">${i+1}</a>`).join('')}</div><p class="leg"><span class="done">Просмотрен</span><span class="now">Рекомендуем</span><span class="next">Ещё не просмотрен</span></p></section>`:''}
 <section class="card"><p class="cap">Нужна помощь?</p><p>Ответим в течение ${CFG.reply||'1 рабочего дня'}. Вы напишете живому человеку из команды.</p><div class="row"><a class="btn" href="#podderzhka">${I.mail}Написать в поддержку</a></div></section></div>`;
 bindAcc();
 if(M.last){const key='vsluh-k'+M.last.l.r.k,b=$('#td'),cap=()=>$('#tc').textContent=b.checked?'Сделано на этой неделе':'Идея на неделю';b.checked=!!kon.d.done;cap();
  b.onchange=()=>{const ok=put(key,{...(get(key)||{}),done:b.checked});if(!ok)b.checked=!b.checked;$('#te').textContent=ok?'':'Не сохранилось. Попробуйте ещё раз.';cap()}}
},
materialy(){
 const{C}=M;let i=0;const path=coursePath(M.S);
 view.innerHTML=title('Материалы',C?`${C.t} · ${C.from} → ${C.to}`:'Выберите подборку, и её материалы появятся здесь.')+(C?C.mod.map(([m,n])=>`<h2 class="h">${m}</h2><ul class="list">${C.ls.slice(i,i+=n).map((l,j)=>{const k=i-n+j,s=M.state(k);return`<li><a href="#material-${k+1}"><b class="sq ${s}">${k+1}</b><span><strong>${l.t}</strong>${l.gr?`<small>${l.gr}</small>`:''}</span><em>${s=='done'?'Просмотрен':!l.r?'Готовится':M.block(k)?'Ещё не открыт':'Можно открыть'}</em></a></li>`}).join('')}</ul>`).join(''):'<div class="row"><a class="btn main" href="/podborki/">Выбрать подборку</a></div>')
 +`<h2 class="h">Подборки для вас</h2>${path?`<ol class="path">${path.steps.map((x,n)=>`<li class="${n<path.i?'past':n==path.i?'now':''}">${x.t}${n==path.i?'<small>Рекомендуем сейчас</small>':''}</li>`).join('')}</ol>`:'<p>Ответьте на короткий тест, и мы подскажем, с какой подборки начать.</p><div class="row"><a class="btn" href="/app/#test">Подобрать материалы</a></div>'}`;
},
material(n){
 const i=n-1,l=M.C?.ls[i];if(!l)return V.materialy();const b=M.block(i),done=M.state(i)=='done';
 view.innerHTML=`<p><a href="#materialy">Все материалы</a></p>`+title(l.t,`Материал ${n} · ${l.r?.min||M.C.min} минут · голос и видео`)+`<div class="row">${start(i,done?'Открыть ещё раз':'Открыть материал')}${done?`<a class="btn" href="${l.r.kon}">Открыть конспект</a>`:''}</div>${b?`<p class="mut">${b}</p>`:''}
 ${l.gr?`<p>Тема: ${l.gr}</p>`:''}<h2 class="h">Что внутри</h2>${l.r?'':'<p class="mut">Так устроен обычный материал. Точное содержание появится вместе с ним.</p>'}<table><thead><tr><th>Время</th><th>Материал</th><th>Вы</th></tr></thead><tbody>${(l.r?.plan||PLAN).map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>`;
},
konspekty(){
 view.innerHTML=title('Конспекты','Сохраняются автоматически. Любой можно скачать в PDF.')+(M.past.length?`<ul class="list">${[...M.past].reverse().map(x=>{const k=M.kon(x);return`<li><a href="${x.l.r.kon}"><b class="sq done">${x.i+1}</b><span><strong>${x.l.t}</strong><small>Заполнено ${k.n} из ${k.all} полей</small></span><em>${k.n?'Продолжить':'Заполнить'}</em></a></li>`}).join('')}</ul>`:'<div class="card"><p>Конспект появится, когда вы посмотрите первый материал.</p></div>');
},
istoriya(){
 view.innerHTML=title('История','Какие материалы вы смотрели. По ней сервис подсказывает, что открыть дальше.')+(M.last?`<p>${mine}</p>${past([...M.past].reverse())}`:'<div class="card"><p>История появится, когда вы посмотрите первый материал.</p></div>');
},
oplata(){view.innerHTML=title('Оплата и тариф')+'<div class="card"><p>Сейчас у вас демо-доступ.</p><div class="row"><a class="btn" href="/tarify/">Посмотреть тарифы</a></div></div>'},
eshche(){view.innerHTML=title('Ещё')+`<ul class="list plain">${[...(acct()&&SYNC.user?.owner?[['/vladelec/','Пользователи сервиса','История и доступ, видите только вы'],['/vladelec/#zayavki','Заявки и обращения',SYNC.user.fresh?`Без ответа: ${SYNC.user.fresh}`:'Новых нет']]:[]),['/app/#phrases','Повторение фраз',`Фраз к повторению: ${(M.S.ph||[]).filter(p=>p.due<=NOW).length}`],['/app/#talk','Разговоры','Практика вслух'],['#oplata','Оплата и тариф','Демо-доступ'],['#podderzhka','Поддержка','Пишет живой человек'],['#profil','Профиль','Имя и уровень материалов'],['#nastroyki','Настройки','Произношение, данные и согласие'],['/index.html','Сайт сервиса','Подборки, тарифы, блог']].map(([h,t,d])=>`<li><a href="${h}"><span><strong>${t}</strong><small>${d}</small></span></a></li>`).join('')}</ul>`},
podderzhka(){
 view.innerHTML=title('Написать в поддержку',`Ответим в течение ${CFG.reply||'1 рабочего дня'}. Вы напишете живому человеку из команды.`)+'<div class="card" id="hf"></div>';$('#hf').append($('#t-help').content.cloneNode(true));
 if($('#help'))$('#help').onsubmit=async e=>{e.preventDefault();const t=$('#h-m'),er=$('#help .err');if(!t.value.trim()){er.textContent='Напишите, что случилось.';t.focus();return}er.textContent='';
  if(isDemo){er.textContent='Это пример, обращение не отправлено.';return}
  if(!window.SRV?.url){er.textContent='Обращение не отправлено: форма пока не работает. Текст остался в поле.';return}
  const b=$('#help .main');b.disabled=true;b.textContent='Отправляем';
  try{await SYNC.rpc('request_send',{p_topic:$('#h-t').value,p_msg:t.value.trim()})}catch(x){if(b.isConnected){er.textContent=(x.error||'Не получилось. Попробуйте ещё раз.')+' Текст остался в поле.';b.disabled=false;b.textContent='Отправить'}return}
  if(b.isConnected)$('#hf').innerHTML=`<h2>Обращение отправлено</h2><p>Ответим на почту <b>${esc(SYNC.user?.email||'из вашего аккаунта')}</b> в течение ${CFG.reply||'1 рабочего дня'}.</p><div class="row"><a class="btn" href="#glavnaya">На главную</a></div>`}
},
profil(){
 const L=['с нуля','A1','A2','B1','B2'];view.innerHTML=title('Профиль')+`<form class="card form" id="pf"><div><label for="p-n">Имя</label><input id="p-n" maxlength="30" autocomplete="given-name" value="${esc(M.name)}"></div><div><label for="p-f">Фамилия</label><input id="p-f" maxlength="40" autocomplete="family-name" value="${esc(M.fam)}"></div>${SYNC.user&&!isDemo?`<p>Почта для входа: <b>${esc(SYNC.user.email)}</b></p>`:''}<button class="main">Сохранить</button><p class="err" role="alert"></p></form><div class="card"><p>Уровень материалов: <b>${M.known?L[M.S.level]:'не выбран'}</b></p><div class="row"><a class="btn" href="/app/#test">${M.known?'Подобрать заново':'Подобрать материалы'}</a></div></div>`;
 $('#pf').onsubmit=e=>{e.preventDefault();const ok=put('vsluh-v1',{...M.S,name:$('#p-n').value.trim(),fam:$('#p-f').value.trim()});if(!ok){$('#pf .err').textContent='Не сохранилось. Попробуйте ещё раз.';return}M=model();top();toast('Сохранено')};
},
nastroyki(){
 view.innerHTML=title('Настройки')+accCard()+`<div class="card"><h2>Согласие на обработку данных</h2><p>Отзыв согласия удалит ${acct()?'ваш аккаунт, уровень, историю, фразы и конспекты на всех устройствах':'уровень, историю, фразы и конспекты на этом устройстве'}. Вернуть их нельзя.</p><div class="row" id="rev"><button id="rv">Отозвать согласие и удалить данные</button></div></div><div class="card"><h2>Cookies</h2><p><a href="/cookies/">Изменить выбор</a></p></div>`;
 bindAcc();$('#rv').onclick=()=>{$('#rev').innerHTML=`<p><b>${acct()?'Удалить аккаунт и все данные?':'Удалить все данные с этого устройства?'}</b></p><button id="ry">Удалить</button><button id="rn">Оставить</button>`;$('#rn').onclick=V.nastroyki;$('#ry').onclick=async()=>{if(isDemo)return toast('Это пример: удалять нечего');if(acct()){try{await SYNC.erase();location.href='/'}catch(e){toast(e.error)}return}Object.keys(localStorage).filter(k=>/^vsluh-(v1|cab|seen|k)/.test(k)).forEach(k=>localStorage.removeItem(k));location.href='/'}};
}};

/* ---- доступ закрыт или ждёт одобрения ---- */
function closed(u){
 clearTimeout(FAIL);document.body.classList.add('shut');$('#bell').hidden=true;$('#ava').innerHTML=esc((u.name||'?')[0].toUpperCase());$$('#me .menu a').forEach(a=>a.hash=='#profil'&&a.remove());
 const draw=()=>{$('#me').open=false;if(['#nastroyki','#podderzhka'].includes(location.hash)){V[location.hash.slice(1)]();view.insertAdjacentHTML('afterbegin','<p><a href="#glavnaya">Назад</a></p>');return}
  view.innerHTML=title(u.access=='wait'?'Заявка отправлена':'Доступ закрыт')+`<div class="card"><p>${u.access=='wait'?`${u.name?esc(u.name)+', вы':'Вы'} зарегистрированы. Мы откроем доступ, и здесь появятся материалы.`:'Доступ к материалам закрыт. Ваша история сохранена и вернётся, когда доступ откроют. Если это ошибка, напишите в поддержку.'}</p><div class="row"><button class="main" id="again">Проверить снова</button></div></div>`;$('#again').onclick=()=>location.reload()};
 draw();addEventListener('hashchange',draw)}

/* ---- шапка ---- */
const seen=()=>get('vsluh-seen')||[];
function top(){
 $('#ava').innerHTML=esc(M.init)||svg('M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0');
 const s=seen();$('#dot').hidden=!M.notes.some(n=>!s.includes(n.id));$('#bell summary').setAttribute('aria-label',$('#dot').hidden?'Уведомления':'Уведомления, есть новые');
 $('#notes').innerHTML=M.notes.length?M.notes.map(n=>`<a href="${n.h}">${n.t}<small>${day(n.at)}</small></a>`).join(''):'<p>Новых уведомлений нет</p>';
}
function route(){
 const[k,n]=(location.hash.slice(1)||'glavnaya').split('-'),r=V[k]?k:'glavnaya',tab={material:'materialy',glavnaya:'glavnaya',materialy:'materialy',konspekty:'konspekty',istoriya:'istoriya'}[r]||'eshche';
 $$('#nav a').forEach(a=>a.hash=='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));$$('.pop').forEach(p=>p.open=false);view.className='v-'+r;V[r](+n);scrollTo(0,0);
}
const leave=()=>{if(isDemo)return location.href='/kabinet/';if(acct())return SYNC.leave().then(()=>location.href='/',e=>toast(e.error));localStorage.removeItem('vsluh-cab');location.href='/'};
const signed=()=>{try{return window.SRV?SYNC.signed():!!localStorage.getItem('vsluh-cab')}catch{return true}};
if(isDemo)$('#demo').innerHTML=`<p class="ex"><b>Пример.</b> Данные выдуманы, ваши не меняются. ${[['','Обычный день'],['novyy','Первый вход'],['proyden','Всё просмотрено'],['zagruzka','Загрузка'],['oshibka','Ошибка']].map(([k,t])=>k==demo?`<b>${t}</b>`:`<a data-ok href="/kabinet/?primer${k?'='+k:''}">${t}</a>`).join(' ')} <a data-ok href="/kabinet/">Закрыть пример</a></p>`;
if(!isDemo&&!signed())location.replace('/vhod/');
else if(demo=='zagruzka')clearTimeout(FAIL);
else if(demo=='oshibka')fail();
else(isDemo?Promise.resolve({}):SYNC.ready).then(m=>{if(m.state=='out')return location.replace('/vhod/?again');$('#exit').onclick=leave;if(m.state=='closed')return closed(m.user);try{
 if(isDemo)FAKE=sample();M=model();if(!isDemo&&M.S.done)put('vsluh-v1',M.S);clearTimeout(FAIL);top();route();
 addEventListener('hashchange',route);
 // Вернулись со страницы материала или конспекта — пересчитать
 addEventListener('pageshow',e=>{if(e.persisted){M=model();top();route()}});
 $('#bell').ontoggle=e=>{if(e.target.open){put('vsluh-seen',[...new Set([...seen(),...M.notes.map(n=>n.id)])]);$('#dot').hidden=true}};
 if(acct())SYNC.on(s=>{if(s=='offline')toast('Нет связи. Сохраним, когда появится интернет');if(s=='out')location.replace('/vhod/?again');if(s=='closed')location.reload()});
}catch(e){console.error(e);fail()}});
document.addEventListener('click',e=>{const a=e.target.closest('a');$$('.pop').forEach(p=>{if(!p.contains(e.target))p.open=false});
 if(a&&isDemo&&!a.dataset.ok&&(!a.getAttribute('href').startsWith('#')||a.getAttribute('href')=='#')){e.preventDefault();toast('Это пример, поэтому переход отключён')}});
document.addEventListener('keydown',e=>{if(e.key=='Escape')$$('.pop[open]').forEach(p=>{p.open=false;p.querySelector('summary').focus()})});
}
