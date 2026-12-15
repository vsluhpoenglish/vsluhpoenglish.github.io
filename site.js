{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del=k=>{try{localStorage.removeItem(k)}catch{}};
// Цели аналитики: lead, login, support. Уходят, только если счётчик подключён и человек согласился
const goal=n=>{const id=window.METRIKA_ID;if(id&&window.ym&&get('vsluh-cookies')?.analytics)window.ym(id,'reachGoal',n)};

$('#menu').onclick=()=>{const o=$('.top').classList.toggle('open');$('#menu').setAttribute('aria-expanded',o);$('#menu').textContent=o?'Закрыть':'Меню'};
const inside=!!get('vsluh-cab')&&(!window.SRV||!!get('vsluh-acc'));if(inside){const l=$('.acts a[href="/vhod/"]');l.href='/kabinet/';l.textContent='Кабинет'}$$('[data-in]').forEach(e=>e.hidden=!inside);$$('[data-out]').forEach(e=>e.hidden=inside);

/* фрагмент материала на главной */
if($('#film')&&typeof FILM!=='undefined'){
 const draw=FILM.mount($('#film'),'gb'),b=$('#fp'),bar=$('#fb');let a=null;
 draw(9.98);
 const stop=t=>{b.textContent=t};
 const tick=()=>{if(!a||a.paused)return;draw(warp('gb',a.currentTime));bar.value=a.currentTime;requestAnimationFrame(tick)};
 b.onclick=()=>{
  if(!a){a=new Audio('/app/audio/lesson-1-gb.mp3');a.onplay=()=>{stop('Пауза');tick()};a.onpause=()=>stop('Продолжить');a.ontimeupdate=()=>{draw(warp('gb',a.currentTime));bar.value=a.currentTime;if(a.currentTime>30.98&&!a.paused){a.onpause=a.ontimeupdate=null;a.pause();a=null;draw(31.18);b.textContent='Посмотреть ещё раз'}}}
  a.paused?a.play().catch(()=>stop('Не удалось включить звук')):a.pause()};
 bar.max=30.98;
}

/* фильтры */
if($('#filt')){const f=()=>{const l=$('#f-lv').value,g=$('#f-g').value;let n=0;$$('#cards .crs').forEach(c=>{const base=c.dataset.g=='osnova',ok=(!l||c.dataset.lv==l)&&(!g||c.dataset.g==g||(base&&(l=='0'||l=='A1')));c.hidden=!ok;n+=ok});$$('#cards .route').forEach(r=>r.hidden=!r.querySelector('.crs:not([hidden])'));$('#celi').hidden=!$$('#cards .crs').some(c=>!c.hidden&&c.dataset.g!='osnova');$('#cards').classList.toggle('flt',!!l);$('#cnt').textContent=n?`Подборок: ${n}`:g=='osnova'?'Основа у вас уже есть. Выберите подборку под цель.':g=='ekzameny'?'Экзамены начинаются с B1. Сначала откройте подборку для уровня A2 под другую цель.':'Для вашего уровня под эту цель подборки нет. Выберите другую.'};$('#filt').onchange=f;f()}

/* формы: заявка уходит в базу (функция request_send), владелец видит её в своём кабинете. Нет базы — честно говорим, что не отправлено */
const FIELD={n:'p_name',c:'p_contact',t:'p_topic',lv:'p_level',m:'p_msg'},CONTACTS='Напишите нам в Telegram или на почту, контакты внизу страницы.';
const post=async f=>{const b={p_kind:f.dataset.kind,p_agree:'2026-12-15.3'};for(const x of f.elements){const k=FIELD[x.id.split('-')[1]];if(k)b[k]=x.value.trim()}
 let r;try{r=await fetch(SRV.url+'/rest/v1/rpc/request_send',{method:'POST',headers:{'Content-Type':'application/json',apikey:SRV.key},body:JSON.stringify(b),signal:AbortSignal.timeout(12000)})}catch{throw'Не отправлено: нет связи. Проверьте интернет и попробуйте ещё раз. Текст остался в форме.'}
 if(r.ok)return;const m=(await r.json().catch(()=>({}))).message;throw m=='too_many'?'Слишком много обращений подряд. Попробуйте через час. '+CONTACTS:m=='bad_data'?'Проверьте, что имя и контакт указаны верно.':'Не отправлено: сервис сейчас не справился. '+CONTACTS};
$$('form[data-next]').forEach(f=>f.onsubmit=async e=>{e.preventDefault();const bad=[...f.elements].filter(x=>x.willValidate&&(!x.checkValidity()||(x.type!='checkbox'&&x.required&&!x.value.trim())));[...f.elements].forEach(x=>x.removeAttribute('aria-invalid'));bad.forEach(x=>x.setAttribute('aria-invalid','true'));
 const er=f.querySelector('.err');if(bad.length){er.textContent=bad[0].type=='checkbox'?'Отметьте согласие, без него мы не сможем принять заявку.':'Заполните поле «'+f.querySelector(`label[for="${bad[0].id}"]`).textContent+'».';bad[0].focus();return}
 if(!window.SRV?.url){er.textContent='Не отправлено: форма пока не работает. '+CONTACTS;return}
 const b=f.querySelector('button.main'),t=b.textContent;er.textContent='';b.disabled=true;b.textContent='Отправляем';
 try{await post(f)}catch(x){er.textContent=typeof x=='string'?x:'Не отправлено. '+CONTACTS;b.disabled=false;b.textContent=t;return}
 f.reset();b.disabled=false;b.textContent=t;goal(f.dataset.goal||'support');location.href=f.dataset.next});

/* cookies */
const ck=()=>{$('#ck')?.remove();const c=get('vsluh-cookies')||{},d=document.createElement('section');d.id='ck';d.setAttribute('aria-label','Настройка cookies');
 d.innerHTML=`<h3>Какие cookies разрешить?</h3><p class="ck"><input type="checkbox" id="c0" checked disabled><label for="c0">Необходимые</label></p><p class="ck"><input type="checkbox" id="c1" ${c.analytics?'checked':''}><label for="c1">Аналитика</label></p><p class="ck"><input type="checkbox" id="c2" ${c.marketing?'checked':''}><label for="c2">Маркетинг</label></p><p class="row"><button id="cs">Сохранить выбор</button><button id="cn">Только необходимые</button><button id="cy">Разрешить все</button></p><p><a href="/cookies/">Подробнее</a></p>`;
 document.body.append(d);const done=(x,y)=>{set('vsluh-cookies',{analytics:x,marketing:y});d.remove()};$('#cs').onclick=()=>done($('#c1').checked,$('#c2').checked);$('#cn').onclick=()=>done(false,false);$('#cy').onclick=()=>done(true,true)};
$$('#ck-open,#ck-open2').forEach(b=>b.onclick=ck);if(!get('vsluh-cookies'))ck();

/* конспект */
if($('#kon'))SYNC.ready.then(m=>{
 if(!inside||m.state=='out')return location.replace('/vhod/'+(inside?'?again':''));if(m.state=='closed')return location.replace('/kabinet/');
 const K='vsluh-k'+$('#kon').dataset.n,d=get(K)||{},er=(get('vsluh-v1')||{}).err||[];
 $('#errs').innerHTML=er.length?er.map(e=>`<div class="e3"><p><span class="dim">Что я сказал(а):</span> <span lang="en">${esc(e.said)}</span></p><p><span class="dim">Как правильно:</span> <b lang="en">${esc(e.right)}</b></p><p><span class="dim">Почему:</span> ${esc(e.why)}</p></div>`).join(''):'<p class="dim noprint">После разговора здесь появятся ваши ошибки. Можно вписать их и самостоятельно.</p>'+['Что я сказал(а)','Как правильно','Почему'].map((l,i)=>`<div><label for="er${i}">${l}</label><textarea id="er${i}" data-s rows="1"></textarea></div>`).join('');
 const fs=$$('#kon [data-s]');fs.forEach(e=>{if(e.type=='checkbox')e.checked=!!d[e.id];else if(d[e.id])e.value=d[e.id]});
 $('#kon').oninput=()=>{fs.forEach(e=>d[e.id]=e.type=='checkbox'?e.checked:e.value);set(K,d);if(!window.SRV)$('#sv').textContent='Сохранено на этом устройстве'};
 if(window.SRV){$('#sv').textContent='Сохраняется автоматически';SYNC.on(s=>$('#sv').textContent={wait:'Сохраняем',ok:'Сохранено в кабинете',offline:'Нет связи. Отправим, когда появится интернет',out:'Войдите снова, чтобы сохранить',closed:'Доступ закрыт, запись не сохранена',error:'Не сохранилось. Обновите страницу'}[s])}
 $('#kon').onsubmit=e=>e.preventDefault();$('#pdf').onclick=()=>window.print();
});
}
