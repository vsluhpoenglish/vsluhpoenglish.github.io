// Кабинет владельца: кто пользуется сервисом, что открывал, у кого открыт доступ.
// Здесь только показ: права проверяет база, пользователю функции owner_* ничего не вернут.
{
const $=s=>document.querySelector(s),view=$('#view'),DAY=864e5,esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const pl=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
const date=t=>new Date(t).toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric'});
const ago=t=>{if(!t)return'ещё не было';const a=new Date(t),n=Math.round((new Date().setHours(0,0,0,0)-new Date(t).setHours(0,0,0,0))/DAY);return n<=0?'сегодня в '+a.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'}):n==1?'вчера':n<30?`${n} ${pl(n,'день','дня','дней')} назад`:date(t)};
const toast=t=>{const e=$('#toast');e.textContent=t;e.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',3500)};
const LV=['с нуля','A1','A2','B1','B2'],ST={open:'Доступ открыт',closed:'Доступ закрыт',wait:'Ждёт одобрения'},obj=v=>v&&typeof v=='object'&&!Array.isArray(v)?v:{};
// Ключ просмотренного материала → материал. Одинаковые материалы разных подборок считаем один раз
const LES={};for(const c of Object.values(KURSY))c.ls.forEach((l,i)=>{if(l.r)LES[l.r.done]??={t:l.t,k:l.r.k,task:l.r.task,n:i+1,c:c.t}});
let D=null,R=null,T=null,at=0,q='',flt='all',rf='new';
function calc(s){
 const done=obj(s.done),when=obj(s.at),S={level:Number.isInteger(s.level)?s.level:null,demo:s.demo,goals:Array.isArray(s.goals)?s.goals:[]},p=coursePath(S),C=KURSY[p?p.steps[p.i].href:'/podborki/s-nulya/#a1'];
 const les=Object.keys(done).filter(k=>done[k]&&LES[k]).map(k=>({...LES[k],at:+when[k]||0,ok:!!obj(s.tasks)[LES[k].k]})).sort((a,b)=>a.at-b.at);
 return{C,les,known:!!p,lv:p?LV[S.level]:null,n:C?C.ls.filter(l=>l.r&&done[l.r.done]).length:0,all:C?.ls.length||0,talks:['travel','work','life','film'].filter(k=>done[k]).length}}
const who=s=>esc([s.name,s.fam].filter(Boolean).join(' '))||'Без имени',tag=s=>s.owner?'<span class="tag">Это вы</span>':`<span class="tag ${s.access}">${ST[s.access]}</span>`;
const act=s=>s.owner?'':s.access=='open'?`<button data-a="closed" data-id="${s.id}">Закрыть доступ</button>`:s.access=='wait'?`<button class="main" data-a="open" data-id="${s.id}">Одобрить</button><button data-a="closed" data-id="${s.id}">Отказать</button>`:`<button class="main" data-a="open" data-id="${s.id}">Вернуть доступ</button>`;
function list(){
 const A=D.list,wait=A.filter(s=>s.access=='wait'&&!s.owner).length,stud=A.filter(s=>!s.owner),week=stud.filter(s=>s.seen&&Date.now()-new Date(s.seen)<7*DAY).length,num=(a,b)=>`<div class="num"><p>${a}</p><b>${b}</b></div>`;
 view.innerHTML=`<h1>Пользователи</h1><div class="nums">${num('Всего пользователей',stud.length)}${num('Заходили за неделю',week)}${num('Доступ закрыт',stud.filter(s=>s.access=='closed').length)}</div>
 ${wait?`<p class="ex">${wait==1?'Один человек ждёт':`${wait} ${pl(wait,'человек ждёт','человека ждут','человек ждут')}`} одобрения.</p>`:''}
 <div class="find"><div><label for="q">Найти по имени или почте</label><input id="q" type="search" autocomplete="off" value="${esc(q)}"></div><div><label for="fl">Показать</label><select id="fl">${[['all','Всех'],['open','С доступом'],['wait','Ждут одобрения'],['closed','С закрытым доступом'],['idle','Не заходили неделю']].map(([k,t])=>`<option value="${k}"${k==flt?' selected':''}>${t}</option>`).join('')}</select></div><button id="re">Обновить</button></div>
 <div id="rows"></div>
 <div class="card"><h2>Новые пользователи</h2><label class="chk"><input type="checkbox" id="ap"${D.approve?' checked':''}><span>Открывать доступ только после моего одобрения</span></label><p class="mut">Сейчас ${D.approve?'новый пользователь ждёт, пока вы нажмёте «Одобрить»':'доступ открывается сразу после регистрации'}. Тех, у кого доступ уже есть, настройка не затрагивает.</p></div>`;
 const rows=()=>{const t=q.trim().toLowerCase(),R=A.filter(s=>(!t||`${s.name} ${s.fam} ${s.email}`.toLowerCase().includes(t))&&(flt=='all'||(flt=='idle'?!s.owner&&!(s.seen&&Date.now()-new Date(s.seen)<7*DAY):!s.owner&&s.access==flt)));
  $('#rows').innerHTML=R.length?`<ul class="list studs">${R.map(s=>{const c=calc(s);return`<li><a href="#u-${s.id}"><span><strong>${who(s)}</strong><small>${esc(s.email)}</small></span><span class="prog"><b>${c.C?`${c.n} из ${c.all} материалов`:`Материалов: ${c.les.length}`}</b><small>${c.C?`${c.known?'':'без теста, '}${c.C.from} → ${c.C.to}`:'подборка не выбрана'}</small></span><span><small>Последний заход</small>${ago(s.seen)}</span>${tag(s)}</a><div class="row">${act(s)}</div></li>`}).join('')}</ul>`:`<div class="card"><p>${stud.length?'Никого не нашлось. Измените поиск или фильтр.':'Пока никто не зарегистрировался. Пришлите знакомым ссылку на сайт, и они появятся здесь.'}</p></div>`};
 rows();$('#q').oninput=e=>{q=e.target.value;rows()};$('#fl').onchange=e=>{flt=e.target.value;rows()};$('#re').onclick=e=>{e.target.disabled=true;load(true)};
 $('#ap').onchange=async e=>{const b=e.target;b.disabled=true;try{await SYNC.rpc('owner_approve',{p_on:b.checked});D.approve=b.checked;toast('Сохранено');list()}catch(x){b.checked=!b.checked;b.disabled=false;toast(x.error)}};
}
function card(id){
 const s=D.list.find(s=>s.id==id);if(!s){location.hash='';return}const c=calc(s),last=c.les.at(-1);
 view.innerHTML=`<p><a href="#">Все пользователи</a></p><h1>${who(s)}</h1><p class="sub">${esc(s.email)}</p><div class="row">${tag(s)}${act(s)}</div>
 ${s.access=='closed'?'<p class="mut">История сохранена. Вернёте доступ, и человек продолжит с того же места.</p>':''}
 <div class="nums"><div class="num"><p>Просмотрено материалов</p><b>${c.C?`${c.n} из ${c.all}`:c.les.length}</b></div><div class="num"><p>Сохранено фраз</p><b>${+s.phrases||0}</b></div><div class="num"><p>Уровень материалов</p><b>${c.lv||'—'}</b></div></div>
 <div class="grid"><section class="card"><h2>Активность</h2><p>Последний заход: ${ago(s.seen)}</p><p>Регистрация: ${date(s.created)}</p><p>Разговоров: ${c.talks} из 4</p></section>
 <section class="card"><h2>Идея на неделю</h2>${last?`<p>${last.task}</p><p><b>${last.ok?'Отмечено: сделано':'Пока не отмечено'}</b></p>`:'<p>Появится после первого материала.</p>'}</section>
 <section class="card wide"><h2>История</h2>${c.les.length?`<ul class="done-l">${[...c.les].reverse().map(l=>`<li><span>${l.t}<small>${l.c}, материал ${l.n}</small></span><span>${l.at?date(l.at):''}<small>${l.ok?'Идея отмечена':'Идея не отмечена'}</small></span></li>`).join('')}</ul>`:'<p>Пока нет.</p>'}</section></div><p class="mut">Личные записи из конспектов здесь не показываются.</p>`;
}
/* ---- заявки с сайта и обращения из кабинета ---- */
const KIND={demo:'Заявка на демо-доступ',support:'Вопрос с сайта',kabinet:'Обращение из кабинета'};
const when=t=>new Date(t).toLocaleString('ru',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
// Контакт пишет человек: ссылку делаем, только если это точно почта, телефон или ник в Telegram
const reach=c=>{const t=c.trim(),d=t.replace(/[\s()-]/g,'');return/^[^\s@<>"'?&]+@[^\s@<>"'?&]+\.[^\s@<>"'?&]+$/.test(t)?['mailto:'+t,'Ответить письмом']:/^\+?\d{10,15}$/.test(d)?['tel:'+d,'Позвонить']:/^@\w{4,32}$/.test(t)?['https://t.me/'+t.slice(1),'Открыть Telegram']:null};
/* ---- уведомления в Telegram: ключ бота владелец кладёт в Supabase сам, сюда он не попадает ---- */
const VAULT=`https://supabase.com/dashboard/project/${new URL(window.SRV?.url||'https://x.y').hostname.split('.')[0]}/integrations/vault/secrets`;
const tgAsk=async d=>{const{req}=await SYNC.rpc('owner_tg',{p_do:d});for(let i=0;i<12;i++){await new Promise(r=>setTimeout(r,1000));const r=await SYNC.rpc('owner_tg',{p_do:d,p_req:req});if(!r.wait)return r}throw{error:'Telegram не ответил. Попробуйте ещё раз.'}};
function tgCard(err=''){
 const c=$('#tg');if(!c)return;const out=u=>`href="${esc(u)}" target="_blank" rel="noopener"`;
 c.innerHTML='<h2>Уведомления в Telegram</h2>'+(T.on?`<p>Включены${T.who?`, приходят сюда: <b>${esc(T.who)}</b>`:''}. В сообщении только вид и тема заявки, без имени и контакта.</p><div class="row"><button data-t="test">Отправить проверочное</button><button data-t="off">Отключить</button></div>`
 :T.link?`<p>Откройте бота и нажмите в нём «Старт». Потом вернитесь сюда и проверьте подключение.</p><div class="row"><a class="btn main" ${out(T.link)}>Открыть @${esc(T.bot)}</a><button data-t="find">Проверить подключение</button></div>`
 :T.key?`<p>Ключ бота найден. Осталось связать бота с вашим Telegram.</p><div class="row"><button class="main" data-t="bot">Подключить</button></div>`
 :`<p>Бот напишет вам, когда придёт новая заявка.</p><ol class="stp"><li>Откройте <a ${out('https://t.me/BotFather')}>@BotFather</a>, отправьте ему /newbot, придумайте название и имя, которое заканчивается на bot. В ответ он пришлёт ключ.</li><li>Откройте <a ${out(VAULT)}>хранилище секретов Supabase</a> и нажмите Add new secret. В поле Name впишите <b>telegram_bot</b>, в поле Secret вставьте ключ и сохраните.</li><li>Вернитесь сюда и нажмите «Ключ сохранён».</li></ol><p class="mut">Ключ даёт полный доступ к боту. Никому его не присылайте.</p><div class="row"><button class="main" data-t="state">Ключ сохранён</button></div>`)+`<p class="err" role="alert">${err}</p>`}
view.addEventListener('click',async e=>{const b=e.target.closest('[data-t]');if(!b)return;const d=b.dataset.t,t=b.textContent;b.disabled=true;b.textContent='Подождите';let err='';
 try{if(d=='state'){T=await SYNC.rpc('owner_tg',{});if(!T.key)err='Ключ пока не найден. Проверьте имя telegram_bot и что ключ вставлен целиком.'}
  else if(d=='off'){await SYNC.rpc('owner_tg',{p_do:'off'});T={key:true};toast('Уведомления отключены')}
  else{const r=await tgAsk(d);if(d=='bot')T={...T,bot:r.bot,link:`https://t.me/${encodeURIComponent(r.bot)}?start=${r.code}`};
   else if(d=='test')toast('Отправлено, посмотрите в Telegram');
   else if(r.on){T=await SYNC.rpc('owner_tg',{});toast('Уведомления включены')}else err='Бот пока не видит вашего сообщения. Откройте его по кнопке и нажмите «Старт».'}}
 catch(x){err=x.error||'Не получилось. Попробуйте ещё раз.';if(x.error?.startsWith('Ссылка'))T={key:true}}
 if(b.isConnected){b.disabled=false;b.textContent=t}tgCard(err)});
const fresh=()=>(R||[]).filter(r=>!r.done).length;
function asks(){
 if(!R)return bad('Заявки','Не удалось загрузить заявки. Обновите страницу или попробуйте позже.');
 const A=R.filter(r=>rf=='all'||r.done==(rf=='done'));
 view.innerHTML=`<h1>Заявки и обращения</h1><div class="find two"><div><label for="rf">Показать</label><select id="rf">${[['new','Без ответа'],['done','С ответом'],['all','Все']].map(([k,t])=>`<option value="${k}"${k==rf?' selected':''}>${t}</option>`).join('')}</select></div><button id="re">Обновить</button></div>
 ${A.length?A.map(r=>{const l=reach(r.contact);return`<section class="card ask"><div class="split"><p class="cap">${KIND[r.kind]}${r.topic?': '+esc(r.topic.toLowerCase()):''}</p><span class="tag ${r.done?'open':'wait'}">${r.done?'Есть ответ':'Без ответа'}</span></div><h2>${esc(r.name)||'Без имени'}</h2><p>${esc(r.contact)}</p>${r.level?`<p>Уровень: ${r.level=='0'?'с нуля':esc(r.level)}</p>`:''}${r.msg?`<p class="msg">${esc(r.msg)}</p>`:''}<p class="mut">${when(r.created)}</p><div class="row">${l?`<a class="btn main" href="${esc(l[0])}"${/^https/.test(l[0])?' target="_blank" rel="noopener"':''}>${l[1]}</a>`:''}<button data-r="${r.id}" data-do="${r.done?'new':'done'}">${r.done?'Вернуть в новые':'Ответ дан'}</button><button data-r="${r.id}" data-do="delete">Удалить</button></div></section>`}).join(''):`<div class="card"><p>${rf=='new'?'Все заявки с ответом. Новые появятся здесь.':'Пока пусто.'}</p></div>`}`;
 if(T){const c=document.createElement('section');c.className='card ask';c.id='tg';view.append(c);tgCard()}
 $('#rf').onchange=e=>{rf=e.target.value;asks()};$('#re').onclick=e=>{e.target.disabled=true;load(true)};
}
view.addEventListener('click',async e=>{const b=e.target.closest('[data-r]');if(!b)return;const id=+b.dataset.r,d=b.dataset.do;
 if(d=='delete'&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Точно удалить?';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Удалить'}},4000);return}
 b.disabled=true;try{await SYNC.rpc('owner_request',{p_id:id,p_do:d});if(d=='delete')R=R.filter(r=>r.id!=id);else R.find(r=>r.id==id).done=d=='done';const y=scrollY;draw();scrollTo(0,y);toast(d=='delete'?'Заявка удалена':d=='done'?'Отмечено: ответ дан':'Заявка снова в новых')}catch(x){b.disabled=false;toast(x.error||'Не получилось. Попробуйте ещё раз.')}});
const draw=()=>{const m=location.hash.match(/^#u-([\w-]+)$/),z=location.hash=='#zayavki',n=fresh();$('#own').innerHTML=`<a href="#"${z?'':' aria-current="page"'}>Пользователи</a><a href="#zayavki"${z?' aria-current="page"':''}>Заявки${n?` <b>${n}</b>`:''}</a>`;document.title=(z?'Заявки':'Пользователи')+' | Вслух';m?card(m[1]):z?asks():list()};
const bad=(h,p,b='')=>view.innerHTML=`<h1>${h}</h1><div class="card"><p>${p}</p>${b?`<div class="row">${b}</div>`:''}</div>`;
async function load(note){
 try{const[a,b,t]=await Promise.all([SYNC.rpc('owner_list',{}),SYNC.rpc('owner_requests',{}).catch(()=>null),SYNC.rpc('owner_tg',{}).catch(()=>null)]);D=a;T=T?.link&&t&&!t.on?{...T,...t}:t||T;R=b||R;at=Date.now();draw();if(note)toast('Обновлено')}
 catch(e){if(e.error&&/владельца/.test(e.error))return bad('Страница владельца','Она открывается только под аккаунтом владельца сервиса.','<a class="btn" href="/kabinet/">Мой кабинет</a>');if(D)return toast(e.error||'Не получилось обновить');bad('Не удалось загрузить',e.error||'Попробуйте позже.','<button class="main" onclick="location.reload()">Обновить</button>')}}
view.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const s=D.list.find(s=>s.id==b.dataset.id),a=b.dataset.a;b.disabled=true;
 try{await SYNC.rpc('owner_access',{p_id:s.id,p_access:a});s.access=a;const y=scrollY;draw();scrollTo(0,y);toast(`${s.name||s.email}: ${ST[a].toLowerCase()}`)}catch(x){b.disabled=false;toast(x.error||'Не получилось. Попробуйте ещё раз.')}});
if(!window.SRV?.url)bad('Пользователи','Список появится, когда подключим базу.');
else if(!SYNC.signed())location.replace('/vhod/');
else SYNC.ready.then(m=>{if(m.state=='out')return location.replace('/vhod/?again');if(m.state!='offline'&&!m.user?.owner)return bad('Страница владельца','Она открывается только под аккаунтом владельца сервиса.','<a class="btn" href="/kabinet/">Мой кабинет</a>');
 load();addEventListener('hashchange',()=>{if(D){draw();scrollTo(0,0)}});
 // Вернулись на вкладку — показываем свежее
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-at>6e4&&document.activeElement?.id!='q')load()})});
}
