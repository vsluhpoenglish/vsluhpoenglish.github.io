// Страница входа. Supabase — почта и пароль; свой сервер — код из письма; без них — демо-кабинет
{
const $=s=>document.querySelector(s),box=$('#auth'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),go=()=>location.replace('/kabinet/');
let mail='',code='',ticket='',until=0,tm=0;
const err=(t,f)=>{const e=box.querySelector('.err');e.textContent=t;if(f){f.setAttribute('aria-invalid','true');f.focus()}};
const busy=async(b,fn)=>{if(b.disabled)return;b.disabled=true;box.querySelector('.err').textContent='';box.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));try{await fn()}catch(e){if(e===0)return;if(!e.error)console.error(e);err(e.error||'Не получилось. Попробуйте ещё раз.',e.status==400?box.querySelector('input'):null);if(e.again)setTimeout(first,2500)}finally{b.disabled=false}};
const sent=r=>{mail=r.email;code=r.code||'';until=Date.now()+6e4};
function first(note=''){
 clearInterval(tm);box.innerHTML=`<form novalidate><h2>Войти или зарегистрироваться</h2>${note?`<p class="note">${note}</p>`:''}<div><label for="a-m">Электронная почта</label><input id="a-m" type="email" autocomplete="email" inputmode="email" placeholder="ivan@yandex.ru" value="${esc(mail)}"></div><p class="dim">Пришлём код из 6 цифр. Пароль не нужен.</p><button class="main">Получить код</button><p class="err" role="alert"></p></form>`;
 const f=$('#auth form');f.onsubmit=e=>{e.preventDefault();busy(f.querySelector('.main'),async()=>{const v=$('#a-m').value.trim();if(!v)throw{error:'Напишите адрес почты.',status:400};
  // Вернулись на шаг назад и просят код на тот же адрес: прежний ещё действует
  if(v.toLowerCase()==mail&&Date.now()<until)return second();sent(await SYNC.api('POST','code',{email:v}));second()})}}
function second(){
 box.innerHTML=`<form novalidate><h2>Введите код</h2><p>${code?'Вход для':'Отправили письмо на'} <b>${esc(mail)}</b>. <button type="button" class="link" id="a-b">Изменить</button></p>${code?`<p class="note">Тестовый режим, письма не отправляются. Ваш код: <b id="a-dev">${code}</b></p>`:''}<div><label for="a-c">Код из письма</label><input id="a-c" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7"></div><button class="main">Продолжить</button><p class="err" role="alert"></p><p class="dim"><button type="button" class="link" id="a-r"></button></p></form>`;
 const f=$('#auth form'),c=$('#a-c'),r=$('#a-r');c.focus();$('#a-b').onclick=()=>first();
 const tick=()=>{const s=Math.ceil((until-Date.now())/1000);r.disabled=s>0;r.textContent=s>0?`Отправить код ещё раз через ${s} с`:'Отправить код ещё раз'};clearInterval(tm);tick();tm=setInterval(tick,1000);
 r.onclick=()=>busy(r,async()=>{sent(await SYNC.api('POST','code',{email:mail}));second()});
 c.oninput=()=>{c.value=c.value.replace(/\D/g,'').slice(0,6);if(c.value.length==6)f.requestSubmit()};
 f.onsubmit=e=>{e.preventDefault();busy(f.querySelector('.main'),async()=>{if(c.value.length!=6)throw{error:'В коде 6 цифр.',status:400};let x;try{x=await SYNC.api('POST','login',{email:mail,code:c.value})}catch(e){c.value='';throw e}until=0;clearInterval(tm);if(x.isNew){ticket=x.ticket;third()}else{await SYNC.enter();go()}})}}
function third(){
 const S=(()=>{try{return JSON.parse(localStorage.getItem('vsluh-v1'))||{}}catch{return{}}})(),keep=SYNC.hasGuest();
 box.innerHTML=`<form novalidate><h2>Давайте познакомимся</h2>${keep?'<p class="note">Уроки, которые вы уже прошли в этом браузере, перейдут в ваш кабинет.</p>':''}<div><label for="a-n">Имя</label><input id="a-n" maxlength="30" autocomplete="given-name" value="${esc(keep?S.name:'')}"></div><div><label for="a-f">Фамилия, если хотите</label><input id="a-f" maxlength="40" autocomplete="family-name"></div><p class="ck"><input type="checkbox" id="a-a"><label for="a-a">Даю <a href="/soglasie/" target="_blank">согласие на обработку персональных данных</a></label></p><p class="dim">Как мы обращаемся с данными, написано в <a href="/politika/" target="_blank">политике конфиденциальности</a>.</p><button class="main">Создать кабинет</button><p class="err" role="alert"></p></form>`;
 const f=$('#auth form'),n=$('#a-n');n.focus();let made=false;
 f.onsubmit=e=>{e.preventDefault();busy(f.querySelector('.main'),async()=>{const name=n.value.trim(),fam=$('#a-f').value.trim();if(!name)throw{error:'Напишите, как вас зовут.',status:400};if(!$('#a-a').checked){err('Отметьте согласие, без него мы не можем создать кабинет.',$('#a-a'));return}
  if(!made){await SYNC.api('POST','register',{ticket,name,fam,agree:true});made=true}await SYNC.enter({name,fam});go()})}}

/* ---- почта и пароль ---- */
const field=(id,l,x)=>`<div><label for="${id}">${l}</label><input id="${id}" ${x}></div>`;
const eye='<p class="ck"><input type="checkbox" id="a-v"><label for="a-v">Показать пароль</label></p>';
const form=(h,b,btn,fn,x='')=>{box.innerHTML=`<form novalidate>${h}${b}<button class="main">${btn}</button><p class="err" role="alert"></p>${x}</form>`;const f=$('#auth form');f.onsubmit=e=>{e.preventDefault();busy(f.querySelector('.main'),fn)};const v=$('#a-v');if(v)v.onchange=()=>$('#a-p').type=v.checked?'text':'password';return f};
const stop=(id,t)=>{const e=$(id);err(t,e);throw 0};
const mailOk=()=>{mail=$('#a-m').value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail))stop('#a-m','Проверьте адрес почты.');return mail};
const tabs=k=>`<h2>${k=='in'?'Войти':'Регистрация'}</h2>`;
const swap=(t,l,fn)=>{setTimeout(()=>$('#a-s').onclick=fn);return`<p>${t} <button type="button" class="link" id="a-s">${l}</button></p>`};
const mailField=()=>field('a-m','Электронная почта',`type="email" autocomplete="email" inputmode="email" maxlength="200" value="${esc(mail)}"`);
function signin(note=''){
 const f=form(tabs('in')+(note?`<p class="note">${note}</p>`:''),mailField()+field('a-p','Пароль','type="password" autocomplete="current-password" maxlength="72"')+eye,'Войти',async()=>{
  const m=mailOk(),p=$('#a-p').value;if(!p)stop('#a-p','Введите пароль.');try{await SYNC.signin(m,p)}catch(e){if(e.code=='email_not_confirmed')return letter();throw e}await SYNC.enter();go()},`<p><button type="button" class="link" id="a-l">Забыли пароль?</button></p>${swap('Ещё нет аккаунта?','Зарегистрироваться',()=>{mail=$('#a-m').value.trim();signup()})}`);
 $('#a-l').onclick=()=>{mail=$('#a-m').value.trim();forgot()}}
function signup(){
 const S=(()=>{try{return JSON.parse(localStorage.getItem('vsluh-v1'))||{}}catch{return{}}})(),keep=SYNC.hasGuest();let made=false;
 form(tabs('up')+(keep?'<p class="note">Уроки, которые вы уже прошли в этом браузере, перейдут в ваш кабинет.</p>':''),field('a-n','Имя',`maxlength="30" autocomplete="given-name" value="${esc(keep?S.name:'')}"`)+field('a-f','Фамилия, если хотите','maxlength="40" autocomplete="family-name"')+mailField()+field('a-p','Пароль, от 8 символов','type="password" autocomplete="new-password" maxlength="72"')+eye+'<p class="ck"><input type="checkbox" id="a-a"><label for="a-a">Даю <a href="/soglasie/" target="_blank">согласие на обработку персональных данных</a></label></p><p class="dim">Как мы обращаемся с данными, написано в <a href="/politika/" target="_blank">политике конфиденциальности</a>.</p>','Создать кабинет',async()=>{
  const name=$('#a-n').value.trim(),fam=$('#a-f').value.trim();if(!name)stop('#a-n','Напишите, как вас зовут.');const m=mailOk(),p=$('#a-p').value;if(p.length<8)stop('#a-p','Пароль должен быть от 8 символов.');if(!$('#a-a').checked)stop('#a-a','Отметьте согласие, без него мы не можем создать кабинет.');
  if(!made){if(!await SYNC.signup({email:m,password:p,name,fam}))return letter(true);made=true}await SYNC.enter({name,fam});go()},swap('Уже есть аккаунт?','Войти',()=>{mail=$('#a-m').value.trim();signin()}))}
// Ждём, пока ученик откроет ссылку из письма
function letter(fresh){
 if(fresh)until=Date.now()+6e4;clearInterval(tm);
 box.innerHTML=`<form novalidate><h2>Подтвердите почту</h2><p>${fresh?'Мы отправили письмо на':'Письмо со ссылкой мы отправляли на'} <b>${esc(mail)}</b>. Откройте ссылку из него, и кабинет заработает.</p><p class="dim">Письма нет? Посмотрите в папке «Спам» и проверьте адрес.</p><p class="err" role="alert"></p><p><button type="button" class="link" id="a-r"></button></p><p><button type="button" class="link" id="a-b">Указать другую почту</button></p></form>`;
 const r=$('#a-r'),tick=()=>{const s=Math.ceil((until-Date.now())/1000);r.disabled=s>0;r.textContent=s>0?`Отправить ещё раз через ${s} с`:'Отправить письмо ещё раз'};tick();tm=setInterval(tick,1000);
 r.onclick=()=>busy(r,async()=>{await SYNC.again(mail);letter(true)});$('#a-b').onclick=()=>{clearInterval(tm);signup()}}
// Пришли по ссылке из письма: вход уже выполнен, остаётся открыть кабинет
async function linked(){
 box.innerHTML='<p>Открываем ваш кабинет</p>';try{if(await SYNC.session()){await SYNC.enter();return go()}}catch(e){return signin(e.error||'Не получилось. Попробуйте войти.')}
 signin('Почта подтверждена. Войдите с паролем.')}
function forgot(){form('<h2>Новый пароль</h2>',mailField()+'<p class="dim">Пришлём ссылку, по ней вы зададите новый пароль.</p>','Прислать ссылку',async()=>{const m=mailOk();await SYNC.forgot(m);signin('Если такой аккаунт есть, письмо со ссылкой уже в пути. Проверьте и папку «Спам».')},swap('Вспомнили?','Войти',()=>signin()))}
async function newpass(){
 box.innerHTML='<p>Проверяем ссылку</p>';let has=false;try{has=await SYNC.session()}catch(e){return signin(e.error)}
 if(!has){forgot();err('Ссылка устарела. Запросите новую.');return}
 form('<h2>Придумайте новый пароль</h2>',field('a-p','Новый пароль, от 8 символов','type="password" autocomplete="new-password" maxlength="72"')+eye,'Сохранить и войти',async()=>{const p=$('#a-p').value;if(p.length<8)stop('#a-p','Пароль должен быть от 8 символов.');await SYNC.newpass(p);await SYNC.enter();go()})}
const start=window.SRV?.url?t=>!t&&/novyy/.test(location.search)?signup():signin(t):first;
if(window.SRV?.url&&/[#&]error/.test(location.hash)){history.replaceState(null,'',location.pathname+location.search);/[?&]parol/.test(location.search)?(forgot(),err('Ссылка устарела. Запросите новую.')):signin('Ссылка устарела или уже открывалась. Попробуйте войти, а если не получится, мы пришлём новую.')}
else if(window.SRV?.url&&/[?&]parol/.test(location.search))newpass();
else if(window.SRV?.url&&/access_token=/.test(location.hash))linked();
else if(!window.SRV){
 box.innerHTML='<p>Вход по почте с кодом заработает, когда подключим сервер.</p><p class="row"><button class="main" id="demo">Открыть демо-кабинет</button><a class="btn" href="/kabinet/?primer">Посмотреть пример</a></p><p class="dim">Демо хранит данные только в этом браузере.</p>';
 $('#demo').onclick=()=>{localStorage.setItem('vsluh-cab','1');location.href='/kabinet/'};
}else if(SYNC.signed()&&!/again/.test(location.search))SYNC.ready.then(m=>m.state=='out'?start('Вы давно не заходили. Войдите снова, ваш прогресс сохранён.'):go());
else start(/again/.test(location.search)?'Вы давно не заходили. Войдите снова, ваш прогресс сохранён.':'');
}
