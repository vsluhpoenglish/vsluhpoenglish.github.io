{
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const norm=s=>s.toLowerCase().replace(/[’`]/g,"'").replace(/[^a-z0-9' ]/g,' ').replace(/\s+/g,' ').trim();
const KEY='vsluh-v1';let S={};try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const save=()=>{stamp(S);try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const icon={play:'<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 2.5v15l12-7.5z"/></svg>',pause:'<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M4 3h4v14H4zm8 0h4v14h-4z"/></svg>',mic:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2.5" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11.5a7 7 0 0014 0M12 18.5v3"/></svg>',ok:'<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-label="Готово"><path d="M4 12l5 5 9-11"/></svg>',book:'<svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden="true"><path d="M3 4h7v14H3zM12 4h7v14h-7z"/></svg>'};

/* ---- голос: только встроенные средства браузера, без платных запросов ---- */
const synth=window.speechSynthesis,SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let audio=null,rec=null;
const lang=()=>ACC[S.accent]?.lang||'en-US';
function voice(){const v=synth?synth.getVoices().filter(v=>/^en/i.test(v.lang)):[],m=v.filter(x=>x.lang.replace('_','-')===lang());return(S.accent=='us'&&m.find(x=>/Evan|Nathan|Aaron|\bAlex\b|\bGuy\b|Andrew/.test(x.name)))||m.find(x=>/Samantha|Google|Ava|Kate|Serena|Daniel/.test(x.name))||m[0]||v[0]}
// Реплики разговоров записаны голосом Artem (audio/talk/gb и us); остальное читает браузер
let clip=null;const shut=()=>{synth?.cancel();UROK.mute?.();if(clip){clip.onerror=null;clip.pause();clip=null}};
const slug=t=>norm(t).replace(/[' ]+/g,'-');
const local=t=>S.accent=='us'?t.replace('pounds','dollars').replace('favourite','favorite'):t;
function speak(t){
 shut();if(!ACC[S.accent]||!CLIPS.has(slug(t)))return read(t);
 const c=clip=new Audio(`audio/talk/${S.accent}/${slug(t)}.mp3`);let bad=0;const fb=()=>{if(clip===c&&!bad){bad=1;clip=null;read(t)}};
 c.playbackRate=(S.level??2)<2?.85:1;c.onerror=fb;c.play().catch(e=>{if(e.name!='AbortError'&&e.name!='NotAllowedError')fb()});return true}
function read(t){if(!synth)return false;const u=new SpeechSynthesisUtterance(t);u.lang=lang();const v=voice();if(v)u.voice=v;u.rate=(S.level??2)<2?.8:(S.level??2)<3?.9:1;synth.speak(u);return true}
if(synth)synth.getVoices();
const hush=()=>{shut();if(rec){rec.onend=null;try{rec.abort()}catch{}rec=null}};
const MICERR={'not-allowed':'Браузер не дал доступ к микрофону. Разрешите его в адресной строке или напишите ответ.','service-not-allowed':'Этот браузер не распознаёт речь. Откройте приложение в Chrome или напишите ответ.','network':'Сервис распознавания недоступен. Попробуйте в Chrome или напишите ответ.','no-speech':'Ничего не услышал. Нажмите и скажите ещё раз.','audio-capture':'Микрофон не найден. Можно написать ответ.'};
// Поле ответа: микрофон + запасной ввод с клавиатуры
// o.short — слушать одну фразу и закончить самому; o.auto — включить микрофон сразу
function answer(box,done,label='Говорить',o={}){
 box.innerHTML=`<button class="mic" type="button">${icon.mic}<span>${label}</span></button><p class="heard" aria-live="polite"></p><form class="say"><input aria-label="Ответ текстом" placeholder="Или напишите по-английски" autocomplete="off" lang="en"><button>Ответить</button></form>`;
 const b=box.querySelector('.mic'),h=box.querySelector('.heard'),f=box.querySelector('form'),lb=b.querySelector('span');
 const reset=()=>{delete b.dataset.on;lb.textContent=label};
 const err=c=>{h.className='heard note';h.textContent=MICERR[c]||'Не получилось распознать речь. Можно написать ответ.'};
 b.onclick=()=>{
  if(rec){rec.stop();return}
  if(!SR){err('service-not-allowed');return}
  shut();let txt='',bad='';const r=rec=new SR();r.lang=lang();r.interimResults=true;r.continuous=!o.short;
  b.dataset.on=1;lb.textContent='Закончить';h.className='heard';h.textContent='Слушаю…';
  r.onresult=e=>{txt=[...e.results].map(x=>x[0].transcript).join(' ').replace(/\s+/g,' ').trim();h.textContent=txt};
  r.onerror=e=>bad=e.error;
  r.onend=()=>{rec=null;reset();if(txt)done(txt,true);else err(bad||'no-speech')};
  try{r.start()}catch{rec=null;reset();err()}
 };
 f.onsubmit=e=>{e.preventDefault();const v=f.firstChild.value.trim();if(v){hush();done(v,false)}};
 if(o.auto&&SR)b.onclick();
}

/* ---- общие расчёты ---- */
const goalKey=()=>(S.goals||[]).find(g=>TALKS[g])||'travel';
const order=()=>{const g=(S.goals||[]).filter(k=>TALKS[k]);return[...g,...Object.keys(TALKS).filter(k=>!g.includes(k))]};
const addPhrase=(en,ru)=>{S.ph??=[];if(!S.ph.some(p=>p.en===en))S.ph.push({en,ru,due:0,step:0})};
const due=()=>(S.ph||[]).filter(p=>p.due<=Date.now());
const bars=()=>Object.entries(SK).map(([k,v])=>{const x=S.lv?.[k];return`<div class="skill"><div><span>${v}</span><span>${x==null?'не оценено':LV[x]}</span></div><div class="bar"><i style="width:${x==null?0:Math.max(4,x*25)}%"></i></div></div>`}).join('');
const plural=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;

/* ---- произношение ---- */
let smp=null;const quiet=()=>{smp?.pause();smp=null};
// Выбирают в кабинете; гостю без кабинета показываем выбор на экране «Сегодня»
const accChips=()=>window.SRV&&SYNC.signed()?'':`<div class="chips" style="margin-top:24px;align-items:center" role="group" aria-labelledby="al"><span id="al">Произношение</span>${Object.entries(ACC).map(([k,v])=>`<button data-ac="${k}" aria-pressed="${S.accent===k}">${v.n}</button>`).join('')}</div>`;
const bindChips=()=>app.querySelectorAll('[data-ac]').forEach(b=>b.onclick=()=>{if(S.accent===b.dataset.ac)return;S.accent=b.dataset.ac;save();app.querySelectorAll('[data-ac]').forEach(x=>x.setAttribute('aria-pressed',x===b));sample()});
// Короткий пример выбранного произношения
const sample=()=>{quiet();smp=new Audio(ACC[S.accent].s+'?v=14');smp.play().catch(()=>{})};

/* ---- разговор по сценарию: общий для раздела «Разговоры» и для материала ---- */
function dialog(T,{easy,say,after}){
 const log=[],o={};let i=0,fails=0;
 const add=(c,t,ru)=>{const raw=t;if(c=='b'){o.last=t;t=local(t)}const d=document.createElement('div');d.className='msg '+c;d.innerHTML=`<p lang="en">${esc(t)}</p>`+(c=='b'?`${ru&&easy?`<p>${ru}</p>`:''}<button class="re">Повторить</button>${ru&&!easy?'<button class="tr">Перевод</button>':''}`:'');$('#ms').append(d);if(c=='b'){d.querySelector('.re').onclick=()=>say(local(raw));const q=d.querySelector('.tr');if(q)q.onclick=()=>{q.outerHTML=`<span class="small">${ru}</span>`};say(t)}};
 const ask=()=>{const s=T.st[i];$('#tk').innerHTML=`<h3>${s.g}</h3><p id="hn" style="margin:6px 0 16px"></p><div id="an"></div>`;
  const hint=()=>$('#hn').innerHTML=`<span class="dim">Например:</span> <span lang="en">${s.s}</span>`;
  if(easy||fails)hint();else{$('#hn').innerHTML='<button class="link">Подсказать</button>';$('#hn button').onclick=hint}
  answer($('#an'),t=>{const x=norm(t);add('m',t);
   if(!s.ok.test(x)&&fails<1){fails++;add('b',"Sorry, I didn't catch that. Could you say it again?",'Простите, не расслышал. Повторите, пожалуйста?');ask();return}
   const tip=[...(s.tips||[]),...COMMON].find(p=>p[0].test(x));log.push({t,s,tip:tip?.[1],ok:s.ok.test(x)});fails=0;i++;
   if(i<T.st.length){const m=T.st[i],r=m.alt?.find(p=>p[0].test(x));add('b',r?r[1]:m.b,m.ru);ask()}else{add('b',T.end);after(log)}
   $('#tk').scrollIntoView({block:i<T.st.length?'nearest':'start'})})};
 add('b',T.st[0].b,T.st[0].ru);ask();
}

/* ---- экраны ---- */
const V={
start(){
 const sel=new Set();
 app.innerHTML=`<section class="band sun" style="flex:1;display:grid;align-items:center"><div class="in hero"><div class="stack"><h1>Английский, на котором вы заговорите</h1><p>Короткие видео на русском показывают фразы, а в разговоре вы пробуете их вслух.</p>
 <div><label for="nm">Как вас зовут</label><input id="nm" maxlength="30" autocomplete="given-name"></div>
 <div><label id="gl">Для чего вам английский</label><div class="chips" role="group" aria-labelledby="gl">${Object.entries(GOALS).map(([k,v])=>`<button type="button" data-g="${k}" aria-pressed="false">${v}</button>`).join('')}</div></div>
 <div><label for="own">Своя цель</label><input id="own" maxlength="80" placeholder="Например, сдать IELTS"></div>
 <div class="row"><button class="main" id="go">Подобрать материалы</button><button id="zero">Начать с нуля</button><button class="link" id="skip">Посмотреть без теста</button></div></div>
 <div class="stage">${CAFE}<div class="bub me good">Could I have a coffee, please?<small>Можно мне кофе?</small></div></div></div></section>`;
 app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const k=b.dataset.g;sel.has(k)?sel.delete(k):sel.add(k);b.setAttribute('aria-pressed',sel.has(k))});
 const take=()=>{S={...S,name:$('#nm').value.trim()||S.name||'',goals:[...sel],own:$('#own').value.trim(),ph:S.ph||[],done:S.done||{}}};
 $('#go').onclick=()=>{take();save();go('test')};
 $('#zero').onclick=()=>{take();setLevel0();go('urok')};
 $('#skip').onclick=()=>{take();S.lv={r:2,l:2,w:2,s:1};S.level=2;S.demo=1;save();go('today')};
},
test(){
 const secs=['r','l','w','s'],res={};let si=0,qi=0,hit=0,miss=0,typed=false,skipped=0;
 const next=ok=>{hush();ok?hit++:miss++;qi++;if(miss>=2||qi>=4)close();else draw()};
 const close=()=>{res[secs[si]]=skipped?null:hit;si++;qi=hit=miss=skipped=0;si<4?draw():finish()};
 const finish=()=>{const v=Object.values(res).filter(x=>x!=null);S.lv=res;S.level=Math.round(v.reduce((a,b)=>a+b,0)/v.length);S.typed=typed;delete S.demo;save();go('result')};
 const draw=()=>{
  const k=secs[si],q=TEST[k][qi];
  app.innerHTML=`<section class="band"><div class="test"><div class="seg">${secs.map((x,i)=>`<span class="${i<si?'past':i==si?'on':''}">${SK[x]}</span>`).join('')}</div><div class="stack" id="q"></div></div></section>`;
  const el=$('#q'),idk='<button class="link" id="idk">Не знаю</button>';
  if(k=='r'||k=='l'){
   el.innerHTML=(k=='r'?`<p class="read big" lang="en">${q.t}</p>`:`<button class="main" id="pl">${icon.play}Прослушать</button><p class="dim small" id="ln">Можно слушать сколько угодно раз.</p>`)+`<h2>${q.q}</h2><div class="opts">${q.o.map((o,i)=>`<button data-i="${i}">${o}</button>`).join('')}</div>${idk}`;
   if(k=='l')$('#pl').onclick=()=>{if(!speak(q.t)||!voice())$('#ln').textContent='В этом браузере нет английского голоса. Откройте приложение в Chrome или Safari.'};
   el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>next(+b.dataset.i===q.a));
  }else if(k=='w'){
   el.innerHTML=`<p class="dim">Переведите на английский</p><h2>${q.q}</h2><form class="stack"><textarea id="ta" rows="3" lang="en" aria-label="Перевод" spellcheck="false"></textarea><div class="row"><button class="main">Дальше</button>${idk.replace('id=','type="button" id=')}</div></form>`;
   $('#ta').focus();el.querySelector('form').onsubmit=e=>{e.preventDefault();if($('#ta').value.trim())next(q.re.test(norm($('#ta').value)))};
  }else{
   el.innerHTML=`<p class="dim">${q.q}</p><h2 lang="en">${q.t}</h2><div id="an"></div><div class="row" style="gap:24px">${idk}<button class="link" id="nos">Сейчас не могу говорить</button></div>`;
   answer($('#an'),(t,voiced)=>{if(!voiced)typed=true;const x=norm(t);let ok;if(q.read){const w=norm(q.t).split(' '),s=new Set(x.split(' '));ok=w.filter(a=>s.has(a)).length/w.length>=.75}else ok=q.ok(x);next(ok)});
   $('#nos').onclick=()=>{hush();skipped=1;close()};
  }
  $('#idk').onclick=()=>next(false);
  app.focus();
 };draw();
},
result(){
 if(!S.lv)return go('start');const a=Object.entries(S.lv).filter(x=>x[1]!=null).sort((x,y)=>x[1]-y[1]),low=a[0],even=a[0][1]==a.at(-1)[1],nc=nextCourse({...S,demo:0});
 app.innerHTML=`<section class="band sun" style="flex:1"><div class="in hero"><div class="stack"><h1>Ваш уровень для подборки: ${LV[S.level]}</h1><p>${even?'Навыки развиты ровно, поэтому подойдут материалы на всё сразу.':`Слабее всего ${SK[low[0]].toLowerCase()}. Этому навыку стоит уделить больше времени.`}</p><p>${S.level<=2?'В разговорах будет подсказка и перевод реплик.':'В разговорах подсказки скрыты, их можно открыть кнопкой.'}</p><p class="dim small">Это быстрая прикидка, не больше 16 заданий, а не экзамен.${S.typed?' Часть устных ответов вы написали, поэтому говорение оценено приблизительно.':''}</p><p><b>Рекомендуем: ${nc.t}.</b> ${nc.d}</p><div class="row"><a class="btn main" href="${nc.href}">Посмотреть подборку</a><a class="btn" href="#today">К материалам</a></div></div><div>${bars()}</div></div></section>`;
},
today(){
 const g=goalKey(),d=S.done||{},dn=due().length,zero=S.level===0,les=UROK.all.find(l=>!d[l.id])||UROK.all[0],steps=[
  ...zero?UROK.all.map(l=>[l.t,`${l.dur[0].toUpperCase()+l.dur.slice(1)}: видео, повторение и три разговора`,'#urok-'+l.n,d[l.id],UROK.place(S,l)?.i?'Продолжить':'Начать',icon.play]):[
 
  ['Видео: вежливые просьбы','40 секунд, объяснение на русском','#video',d.video,'Смотреть',icon.play],
  ['Разговор: '+TALKS[g].t.toLowerCase(),TALKS[g].d,'#talk-'+g,d[g],'Говорить',icon.mic]],
  ['Повторение фраз',dn?`${dn} ${plural(dn,'фраза ждёт','фразы ждут','фраз ждут')}`:S.ph?.length?'На сегодня всё повторено':'Фразы появятся после видео и разговора','#phrases',S.ph?.length&&!dn,'Повторить',icon.book]],nx=steps.find(s=>!s[3]);
 app.innerHTML=`<section class="band sun"><div class="in hero"><div class="stack"><h1>${S.name?esc(S.name)+', сегодня':'Сегодня'} ${zero?'фразы для знакомства':'вежливые просьбы'}</h1><p>${zero?`Фразы, чтобы ${les.goal}.`:'Почему «Give me a coffee» звучит как приказ и что сказать вместо этого.'}</p>${nx?`<a class="btn main" href="${nx[2]}">${nx[5]}${nx[4]}</a>`:'<p><b>На сегодня всё открыто.</b></p>'}</div><a href="#${zero?'urok-'+les.n:'video'}" aria-label="Открыть материал" class="stage"${zero?' id="pic"':''}>${zero?'':CAFE+'<div class="bub me good">Could I have…?</div>'}</a></div></section>
 <section class="band"><div class="in cols"><div><h2>Рекомендации на сегодня</h2><ul class="list">${steps.map(s=>`<li><span class="dot ${s[3]?'done':''}">${s[3]?icon.ok:s[5]}</span><div><h3>${s[0]}</h3><p class="dim small">${s[1]}</p></div><a class="btn" href="${s[2]}">${s[3]?'Ещё раз':s[4]}</a></li>`).join('')}</ul></div>
 <div><h2>Уровень ${LV[S.level]}</h2>${S.demo?'<p class="dim small" style="margin-top:8px">Пример: вы ещё не проходили тест.</p>':''}${bars()}<div class="row" style="margin-top:16px;gap:24px"><a class="btn" href="#test">${S.demo?'Пройти тест':'Пройти заново'}</a><button class="link" id="new">Новый пользователь</button></div><p id="nq"></p>${accChips()}</div></div></section>`;bindChips();
 if(zero)UROK.poster($('#pic'),les.n);
 $('#new').onclick=()=>{$('#nq').innerHTML=`<span class="small">${window.SRV&&SYNC.signed()?'История и фразы в вашем аккаунте сотрутся.':'Профиль и фразы на этом устройстве сотрутся.'}</span> <button id="ny">Стереть и начать</button>`;$('#ny').onclick=()=>{S={};save();go('start')}};
},
// Все материалы: отсюда можно перейти к любому готовому, порядок не навязываем
materialy(){
 const C=KURSY['/podborki/s-nulya/#a1'],d=S.done||{},guest=window.SRV?.url&&!SYNC.signed();let i=0;
 const row=(n,t,sub,href,done,act)=>`<li class="${href?'':'off'}"><span class="dot ${done?'done':''}">${done?icon.ok:n}</span><div><h3>${t}</h3><p class="dim small">${sub}</p></div>${href?`<a class="btn" href="${href}" aria-label="${act}: ${t}">${act}</a>`:'<span class="dim small">Готовится</span>'}</li>`;
 const one=l=>{const n=++i,U=l.r&&UROK.all.find(u=>u.id==l.r.k);if(!U)return row(n,l.t,l.gr||'');
  const p=UROK.place(S,U),done=d[U.id],on=!done&&p?.i>0,lock=guest&&n>1;
  return row(n,l.t,lock?'Откроется после бесплатной регистрации':done?`Просмотрен · ${U.dur}`:on?`Вы остановились на шаге ${p.i+1} из ${U.flow.length}`:U.dur[0].toUpperCase()+U.dur.slice(1),'#urok-'+U.n,done,lock?'Открыть':done?'Ещё раз':on?'Продолжить':'Начать')};
 app.innerHTML=`<section class="band sun"><div class="in stack"><h1>Все материалы</h1><p>Выберите любой готовый. Место, где вы остановились, сохраняется.</p></div></section><section class="band"><div class="in">${C.mod.map(([m,n],j)=>`<h2${j?' style="margin-top:40px"':''}>${m}</h2><ul class="list mats">${C.ls.slice(i,i+n).map(one).join('')}</ul>`).join('')}
 <h2 style="margin-top:40px">Короткое видео</h2><ul class="list mats">${row(icon.play,'Как попросить вежливо','40 секунд, уровень A2','#video',d.video,d.video?'Ещё раз':'Смотреть')}</ul></div></section>`;
},
video(){
 app.innerHTML=`<section class="band"><div class="in cols"><div><a class="up" href="#materialy">← Все материалы</a><h2>Как попросить вежливо</h2><div class="stage" id="st" style="margin-top:16px"></div><div class="ctl"><button class="main" id="pp" aria-label="Играть">${icon.play}</button><input type="range" id="sk" min="0" max="41" step="0.1" value="0" aria-label="Перемотка"><span id="tm" class="small">0:00</span><button id="sp" aria-label="Скорость">1×</button></div><div id="tu"></div></div>
 <div><h2>Другие материалы</h2><ul class="list">${UROK.all.map(l=>`<li class="plain"><div><h3>${l.t}</h3><p class="dim small">С нуля, ${l.dur}</p></div><a class="btn" href="#urok-${l.n}">Открыть</a></li>`).join('')}${SOON.map(s=>`<li class="plain"><div><h3>${s[0]}</h3><p class="dim small">${s[1]}</p></div><span class="dim small">В планах</span></li>`).join('')}</ul></div></div></section>`;
 const a=audio=new Audio();let asked=false,raf=0;
 // blob нужен, чтобы перемотка работала на любом сервере
 let vo=S.accent;const F=()=>warp(vo,a.currentTime);
 const load=async(at=0,play)=>{const v=ACC[vo],my=vo;a.pause();$('#sk').max=v.len;let u=v.f;try{const r=await fetch(v.f,{cache:'no-cache'});if(r.ok)u=URL.createObjectURL(await r.blob())}catch{}
  if(audio!==a||my!==vo)return;const rate=a.playbackRate;a.src=u;a.defaultPlaybackRate=a.playbackRate=rate;if(at)a.currentTime=warp(vo,at,1);if(play)a.play().catch(()=>{})};
 let film=FILM.mount($('#st'),vo);
 const show=t=>{film(t?warp(vo,t):a.paused?5.58:0);$('#sk').value=t;$('#tm').textContent='0:'+String(Math.floor(t)).padStart(2,'0');};
 const turn=()=>{asked=true;a.pause();$('#tu').innerHTML='<div class="turn stack"><h3>Ваша очередь: попросите стакан воды</h3><p id="fb" aria-live="polite"></p><div id="ta2"></div><button id="ct">Дальше</button></div>';
  answer($('#ta2'),t=>{const x=norm(t),w=/\bwater\b/.test(x),p=/\b(could|can|may) i (have|get)\b/.test(x);$('#fb').innerHTML=`<b>«${esc(t)}»</b><br>`+(w&&p?'Отлично, прозвучало вежливо.':w?'Смысл понятен. Попробуйте начать с Could I have…':'Не услышал слово water. Попробуйте: Could I have a glass of water?')});
  $('#ct').onclick=()=>{hush();$('#tu').innerHTML='';a.currentTime=warp(vo,33.35,1);a.play()}};
 const tick=()=>{if(audio!==a)return;show(a.currentTime);if(!asked&&F()>=TURN&&F()<33.98)turn();if(!a.paused)raf=requestAnimationFrame(tick)};
 a.ontimeupdate=()=>{if(audio===a){show(a.currentTime);if(!asked&&!a.paused&&F()>=TURN&&F()<33.98)turn()}};
 a.onplay=()=>{$('#pp').innerHTML=icon.pause;$('#pp').ariaLabel='Пауза';tick()};a.onpause=()=>{if(audio===a){$('#pp').innerHTML=icon.play;$('#pp').ariaLabel='Играть'}};
 a.onended=()=>{S.done??={};S.done.video=1;addPhrase(`Could I have ${ACC[vo].bill}, please?`,'Можно счёт?');addPhrase('Could I have a glass of water, please?','Можно стакан воды?');save();$('#tu').innerHTML=`<div class="turn stack"><h3>Готово, две фразы добавлены в повторение</h3><a class="btn main" href="#talk-travel">${icon.mic}Поговорить с бариста</a></div>`};
 $('#pp').onclick=()=>{if(a.paused){hush();quiet();if(a.ended)asked=false;$('#tu').innerHTML='';a.play().catch(()=>$('#tu').innerHTML='<p class="note" style="margin-top:12px">Не удалось включить звук. Обновите страницу.</p>')}else a.pause()};
 $('#sk').oninput=e=>{a.currentTime=+e.target.value;if(F()<TURN)asked=false;show(+e.target.value)};
 $('#sp').onclick=e=>{a.playbackRate=a.playbackRate==1?.75:a.playbackRate==.75?1.25:1;e.target.textContent=String(a.playbackRate).replace('.',',')+'×'};
 show(0);load();
},
talk(k){
 if(!TALKS[k]){
  app.innerHTML=`<section class="band sun"><div class="in stack"><h1>О чём поговорим?</h1><p>Собеседник ждёт ответа вслух. В конце разберём ошибки на русском.</p></div></section><section class="band"><div class="in"><ul class="list" style="margin:0">${order().map(g=>`<li><span class="dot ${S.done?.[g]?'done':''}">${S.done?.[g]?icon.ok:icon.mic}</span><div><h3>${TALKS[g].t}</h3><p class="dim small">${GOALS[g]}. ${TALKS[g].d}</p></div><a class="btn" href="#talk-${g}">${S.done?.[g]?'Ещё раз':'Начать'}</a></li>`).join('')}</ul>${S.own?`<p class="dim" style="margin-top:20px">Ваша цель «${esc(S.own)}» сохранена. Отдельных разговоров под неё пока нет.</p>`:''}</div></section>`;return}
 const T=TALKS[k],easy=(S.level??2)<=2;
 app.innerHTML=`<section class="band"><div class="chat"><h2>${T.t}</h2><p class="dim">${T.who}. ${T.d}</p><div id="ms" aria-live="polite"></div><div class="task" id="tk"></div></div></section>`;
 const review=log=>{const bad=log.filter(l=>l.tip||!l.ok).length;S.done??={};S.done[k]=1;S.err=[...log.filter(l=>l.tip).map(l=>({said:l.t,right:l.s.s,why:l.tip})),...(S.err||[])].slice(0,10);log.forEach(l=>addPhrase(l.s.s,l.s.sr));save();
  $('#tk').innerHTML=`<h2>${bad?`Разберём ${bad} ${plural(bad,'реплику','реплики','реплик')}`:'Собеседник вас понял'}</h2>${log.map(l=>`<div class="tip"><p><b lang="en">${esc(l.t)}</b></p><p>${l.tip||(l.ok?'Ответ подошёл к ситуации.':'Ответ не совсем подошёл к вопросу.')}</p>${norm(l.t)===norm(l.s.s)?'':`<p class="dim">Можно сказать: <span lang="en">${l.s.s}</span></p>`}</div>`).join('')}<p class="dim small" style="margin-top:14px">Разбор ловит частые ошибки русскоязычных и может пропустить редкие.</p><div class="row" style="margin-top:18px"><a class="btn main" href="#phrases">Повторить фразы</a><button id="ag">Ещё раз</button></div>`;$('#ag').onclick=route};
 dialog(T,{easy,say:speak,after:review});
},
phrases(){
 const q=due(),all=S.ph||[];
 if(!q.length){app.innerHTML=`<section class="band sun"><div class="in stack"><h1>${all.length?'На сегодня всё повторено':'Здесь будут ваши фразы'}</h1><p>${all.length?'Фразы вернутся, когда их пора будет вспомнить.':'Посмотрите видео или проведите разговор, и фразы оттуда попадут в повторение.'}</p><a class="btn main" href="${all.length?'#talk':'#video'}">${all.length?'К разговорам':'Смотреть видео'}</a></div></section>${all.length?`<section class="band"><div class="in"><ul class="list" style="margin:0">${all.map(p=>`<li class="plain"><div><h3 lang="en">${p.en}</h3><p class="dim small">${p.ru}</p></div><span class="dim small">${new Date(p.due).toLocaleDateString('ru',{day:'numeric',month:'long'})}</span></li>`).join('')}</ul></div></section>`:''}`;return}
 const p=q[0];
 app.innerHTML=`<section class="band"><div class="chat stack"><p class="dim">Осталось: ${q.length}</p><div class="card"><h2>${p.ru}</h2><p id="en" class="big" lang="en"></p></div><div id="ac"></div></div></section>`;
 const open=(t)=>{$('#en').textContent=p.en;speak(p.en);const same=t&&norm(t)===norm(p.en);$('#ac').innerHTML=`${t?`<p>${same?'Точно совпало.':`Вы сказали: «${esc(t)}»`}</p>`:''}<div class="row" style="margin-top:14px"><button class="main" id="y">Помню</button><button id="nn">Повторить ещё</button></div>`;
  $('#y').onclick=()=>{const d=[1,3,7,16,35][Math.min(p.step,4)];p.step++;p.due=Date.now()+d*864e5;save();route()};
  $('#nn').onclick=()=>{p.step=0;S.ph=[...all.filter(x=>x!==p),p];save();route()}};
 $('#ac').innerHTML='<div id="an"></div><button class="link" id="op">Показать ответ</button>';answer($('#an'),t=>open(t),'Сказать по-английски');$('#op').onclick=()=>{hush();open()};
}};
V.urok=n=>UROK({get S(){return S},save,app,$,esc,norm,icon,slug,plural,answer,dialog,hush,quiet,addPhrase,COMMON,setLevel0,hold:a=>audio=a},n);
function setLevel0(){if(S.level==null){S.lv={r:0,l:0,w:0,s:0};S.level=0;S.ph??=[];S.done??={};save()}}
const go=h=>{if(location.hash==='#'+h)route();else location.hash=h};
function route(){
 if(!ACC[S.accent])S.accent='gb';
 hush();quiet();UROK.stop?.();if(audio){const a=audio;audio=null;a.pause()}
 let [r,arg]=(location.hash.slice(1)||'today').split('-');if(!V[r])r='today';if(S.level==null&&!['test','video','talk','urok','materialy'].includes(r))r='start';
 const full=['start','test','result'].includes(r);document.body.classList.toggle('nav',!full);
 // Выход в кабинет виден на всех экранах; место в материале сохраняется само
 const cab=window.SRV&&SYNC.signed();$('#cab').textContent=cab?'Кабинет':'Войти';$('#cab').href=cab?'/kabinet/':'/vhod/';
 $('#nav').innerHTML=full?'':[['today','Сегодня'],['materialy','Материалы'],['talk','Разговоры'],['phrases','Фразы']].map(x=>`<a href="#${x[0]}" ${x[0]==(['urok','video'].includes(r)?'materialy':r)?'aria-current="page"':''}>${x[1]}</a>`).join('');
 // Когда есть аккаунты, гостю открыты тест и два материала, остальное — после регистрации
 if((r=='talk'||r=='urok'&&arg>1)&&window.SRV?.url&&!SYNC.signed())app.innerHTML=`<section class="band sun"><div class="in stack"><h1>${r=='talk'?'Разговоры открываются':'Этот материал открывается'} после регистрации</h1><p>Она бесплатная и занимает минуту. Ваша история сохранится.</p><p class="row"><a class="btn main" href="/vhod/?novyy">Зарегистрироваться</a><a class="btn" href="/vhod/">Войти</a></p></div></section>`;else V[r](arg);
 scrollTo(0,0);
}
// Вернулись кнопкой «Назад», а произношение за это время сменили в кабинете
addEventListener('pageshow',e=>e.persisted&&location.reload());
addEventListener('storage',e=>{if(e.key==KEY)try{const a=JSON.parse(e.newValue)?.accent;if(ACC[a])S.accent=a}catch{}});
addEventListener('hashchange',route);route();
}
