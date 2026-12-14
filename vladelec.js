// Кабинет владельца: кто учится, как продвигается, у кого открыт доступ.
// Здесь только показ: права проверяет база, ученику функции owner_* ничего не вернут.
{
const $=s=>document.querySelector(s),view=$('#view'),DAY=864e5,esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const pl=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
const date=t=>new Date(t).toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric'});
const ago=t=>{if(!t)return'ещё не было';const a=new Date(t),n=Math.round((new Date().setHours(0,0,0,0)-new Date(t).setHours(0,0,0,0))/DAY);return n<=0?'сегодня в '+a.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'}):n==1?'вчера':n<30?`${n} ${pl(n,'день','дня','дней')} назад`:date(t)};
const toast=t=>{const e=$('#toast');e.textContent=t;e.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',3500)};
const LV=['с нуля','A1','A2','B1','B2'],ST={open:'Доступ открыт',closed:'Доступ закрыт',wait:'Ждёт одобрения'},obj=v=>v&&typeof v=='object'&&!Array.isArray(v)?v:{};
// Ключ пройденного урока → урок. Одинаковые уроки разных курсов считаем один раз
const LES={};for(const c of Object.values(KURSY))c.ls.forEach((l,i)=>{if(l.r)LES[l.r.done]??={t:l.t,k:l.r.k,task:l.r.task,n:i+1,c:c.t}});
let D=null,at=0,q='',flt='all';
function calc(s){
 const done=obj(s.done),when=obj(s.at),S={level:Number.isInteger(s.level)?s.level:null,demo:s.demo,goals:Array.isArray(s.goals)?s.goals:[]},p=coursePath(S),C=KURSY[p?p.steps[p.i].href:'/kursy/obshchiy/#a1'];
 const les=Object.keys(done).filter(k=>done[k]&&LES[k]).map(k=>({...LES[k],at:+when[k]||0,ok:!!obj(s.tasks)[LES[k].k]})).sort((a,b)=>a.at-b.at),t0=les.find(l=>l.at)?.at;
 return{C,les,known:!!p,lv:p?LV[S.level]:null,n:C?C.ls.filter(l=>l.r&&done[l.r.done]).length:0,all:C?.ls.length||0,talks:['travel','work','life','film'].filter(k=>done[k]).length,reps:t0?Math.floor((Date.now()-t0)/DAY/14):0,next:t0?t0+(Math.floor((Date.now()-t0)/DAY/14)+1)*14*DAY:0}}
const who=s=>esc([s.name,s.fam].filter(Boolean).join(' '))||'Без имени',tag=s=>s.owner?'<span class="tag">Это вы</span>':`<span class="tag ${s.access}">${ST[s.access]}</span>`;
const act=s=>s.owner?'':s.access=='open'?`<button data-a="closed" data-id="${s.id}">Закрыть доступ</button>`:s.access=='wait'?`<button class="main" data-a="open" data-id="${s.id}">Одобрить</button><button data-a="closed" data-id="${s.id}">Отказать</button>`:`<button class="main" data-a="open" data-id="${s.id}">Вернуть доступ</button>`;
function list(){
 const A=D.list,wait=A.filter(s=>s.access=='wait'&&!s.owner).length,stud=A.filter(s=>!s.owner),week=stud.filter(s=>s.seen&&Date.now()-new Date(s.seen)<7*DAY).length,num=(a,b)=>`<div class="num"><p>${a}</p><b>${b}</b></div>`;
 view.innerHTML=`<h1>Ученики</h1><div class="nums">${num('Всего учеников',stud.length)}${num('Заходили за неделю',week)}${num('Доступ закрыт',stud.filter(s=>s.access=='closed').length)}</div>
 ${wait?`<p class="ex">${wait==1?'Один человек ждёт':`${wait} ${pl(wait,'человек ждёт','человека ждут','человек ждут')}`} одобрения.</p>`:''}
 <div class="find"><div><label for="q">Найти по имени или почте</label><input id="q" type="search" autocomplete="off" value="${esc(q)}"></div><div><label for="fl">Показать</label><select id="fl">${[['all','Всех'],['open','С доступом'],['wait','Ждут одобрения'],['closed','С закрытым доступом'],['idle','Не заходили неделю']].map(([k,t])=>`<option value="${k}"${k==flt?' selected':''}>${t}</option>`).join('')}</select></div><button id="re">Обновить</button></div>
 <div id="rows"></div>
 <div class="card"><h2>Новые ученики</h2><label class="chk"><input type="checkbox" id="ap"${D.approve?' checked':''}><span>Открывать доступ только после моего одобрения</span></label><p class="mut">Сейчас ${D.approve?'новый ученик ждёт, пока вы нажмёте «Одобрить»':'доступ открывается сразу после регистрации'}. Тех, кто уже учится, настройка не затрагивает.</p></div>`;
 const rows=()=>{const t=q.trim().toLowerCase(),R=A.filter(s=>(!t||`${s.name} ${s.fam} ${s.email}`.toLowerCase().includes(t))&&(flt=='all'||(flt=='idle'?!s.owner&&!(s.seen&&Date.now()-new Date(s.seen)<7*DAY):!s.owner&&s.access==flt)));
  $('#rows').innerHTML=R.length?`<ul class="list studs">${R.map(s=>{const c=calc(s);return`<li><a href="#u-${s.id}"><span><strong>${who(s)}</strong><small>${esc(s.email)}</small></span><span class="prog"><b>${c.C?`${c.n} из ${c.all} уроков`:`Пройдено уроков: ${c.les.length}`}</b><small>${c.C?`${c.known?'':'тест не пройден, '}${c.C.from} → ${c.C.to}`:'курс не выбран'}</small></span><span><small>Последний заход</small>${ago(s.seen)}</span>${tag(s)}</a><div class="row">${act(s)}</div></li>`}).join('')}</ul>`:`<div class="card"><p>${stud.length?'Никого не нашлось. Измените поиск или фильтр.':'Пока никто не зарегистрировался. Пришлите знакомым ссылку на сайт, и они появятся здесь.'}</p></div>`};
 rows();$('#q').oninput=e=>{q=e.target.value;rows()};$('#fl').onchange=e=>{flt=e.target.value;rows()};$('#re').onclick=e=>{e.target.disabled=true;load(true)};
 $('#ap').onchange=async e=>{const b=e.target;b.disabled=true;try{await SYNC.rpc('owner_approve',{p_on:b.checked});D.approve=b.checked;toast('Сохранено');list()}catch(x){b.checked=!b.checked;b.disabled=false;toast(x.error)}};
}
function card(id){
 const s=D.list.find(s=>s.id==id);if(!s){location.hash='';return}const c=calc(s),last=c.les.at(-1);
 view.innerHTML=`<p><a href="#">Все ученики</a></p><h1>${who(s)}</h1><p class="sub">${esc(s.email)}</p><div class="row">${tag(s)}${act(s)}</div>
 ${s.access=='closed'?'<p class="mut">Прогресс сохранён. Вернёте доступ, и ученик продолжит с того же места.</p>':''}
 <div class="nums"><div class="num"><p>Пройдено уроков</p><b>${c.C?`${c.n} из ${c.all}`:c.les.length}</b></div><div class="num"><p>${c.C?'Прогресс до '+c.C.to:'Прогресс'}</p><b>${c.C?Math.round(c.n/c.all*100)+'%':'—'}</b></div><div class="num"><p>Уровень по тесту</p><b>${c.lv||'—'}</b></div></div>
 <div class="grid"><section class="card"><h2>Активность</h2><p>Последний заход: ${ago(s.seen)}</p><p>Регистрация: ${date(s.created)}</p><p>Фраз на повторении: ${+s.phrases||0}</p><p>Разговоров: ${c.talks} из 4</p></section>
 <section class="card"><h2>Задание и отчёты</h2>${last?`<p>${last.task}</p><p><b>${last.ok?'Выполнено':'Пока не отмечено'}</b></p>`:'<p>Задание появится после первого урока.</p>'}<p>${c.reps?`Отчётов: ${c.reps}. `:''}${c.next?`Следующий отчёт: ${date(c.next)}`:''}</p></section>
 <section class="card wide"><h2>Пройденные уроки</h2>${c.les.length?`<ul class="done-l">${[...c.les].reverse().map(l=>`<li><span>${l.t}<small>${l.c}, урок ${l.n}</small></span><span>${l.at?date(l.at):''}<small>${l.ok?'Задание выполнено':'Задание не отмечено'}</small></span></li>`).join('')}</ul>`:'<p>Пока нет.</p>'}</section></div><p class="mut">Личные записи из конспектов здесь не показываются.</p>`;
}
const draw=()=>{const m=location.hash.match(/^#u-([\w-]+)$/);m?card(m[1]):list()};
const bad=(h,p,b='')=>view.innerHTML=`<h1>${h}</h1><div class="card"><p>${p}</p>${b?`<div class="row">${b}</div>`:''}</div>`;
async function load(note){
 try{D=await SYNC.rpc('owner_list',{});at=Date.now();draw();if(note)toast('Обновлено')}
 catch(e){if(e.error&&/владельца/.test(e.error))return bad('Страница владельца','Она открывается только под аккаунтом владельца школы.','<a class="btn" href="/kabinet/">Мой кабинет</a>');if(D)return toast(e.error||'Не получилось обновить');bad('Не удалось загрузить',e.error||'Попробуйте позже.','<button class="main" onclick="location.reload()">Обновить</button>')}}
view.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const s=D.list.find(s=>s.id==b.dataset.id),a=b.dataset.a;b.disabled=true;
 try{await SYNC.rpc('owner_access',{p_id:s.id,p_access:a});s.access=a;const y=scrollY;draw();scrollTo(0,y);toast(`${s.name||s.email}: ${ST[a].toLowerCase()}`)}catch(x){b.disabled=false;toast(x.error||'Не получилось. Попробуйте ещё раз.')}});
if(!window.SRV?.url)bad('Ученики','Список появится, когда подключим базу учеников.');
else if(!SYNC.signed())location.replace('/vhod/');
else SYNC.ready.then(m=>{if(m.state=='out')return location.replace('/vhod/?again');if(m.state!='offline'&&!m.user?.owner)return bad('Страница владельца','Она открывается только под аккаунтом владельца школы.','<a class="btn" href="/kabinet/">Мой кабинет</a>');
 load();addEventListener('hashchange',()=>{if(D){draw();scrollTo(0,0)}});
 // Вернулись на вкладку — показываем свежее
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-at>6e4&&document.activeElement?.id!='q')load()})});
}
