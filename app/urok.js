// Материал подборки «с нуля»: видео по частям, повторение, слух, быстрые ответы, разговоры, итог.
// Порядок шагов и тексты приходят из LESSON (собирает src/build.mjs из src/lessons), озвучка лежит в audio/<id>.
const UROK=(()=>{
const ALL=Object.values(LESSON).sort((a,b)=>a.n-b.n),MARKS={};let L=ALL[0],DIR='';const pick=n=>{L=ALL.find(x=>x.n==n)||ALL[0];DIR='audio/'+L.id+'/'};pick(1);
// Где остановились: у первого материала запись S.les, у остальных S.lesx[id]
const place=(S,l,make)=>l.n==1?(make?S.les??={i:0,sec:0,bad:[],max:0}:S.les):(make?(S.lesx??={})[l.id]??={i:0,sec:0,bad:[],max:0}:S.lesx?.[l.id]);
const NAMES={film:'Видео',drill:'Повторение',talk:'Разговор',listen:'Понимание на слух',quick:'Быстрые ответы',recall:'Второй круг',review:'Итог'};
const title=([k,a])=>k=='film'?L.parts[a].replace(/^Часть (\d)\. /,'Видео $1. '):k=='talk'?`Разговор ${a+1}. ${L.talks[a].who}`:k=='drill'?`Повторение: ${L.phrases[a][0]}`:NAMES[k];
const marks=async acc=>MARKS[L.id+acc]??=await fetch(DIR+acc+'.json?v=29').then(r=>r.json());
let stop=[],tick=0;
const end=()=>{stop.forEach(f=>f());stop=[]};

// Сравнение сказанного с образцом: сокращения раскрываем, имя не проверяем, похожие на слух слова считаем одинаковыми
const NUM=['zero','one','two','three','four','five','six','seven','eight','nine'];
const words=s=>s.toLowerCase().replace(/[’`]/g,"'").replace(/\b(i)'m\b/g,'$1 am').replace(/\b(what|name|he|she|it|that|who|where|how)'s\b/g,'$1 is').replace(/\bwhats\b/g,'what is').replace(/\bdon't\b/g,'do not').replace(/\b\d\b/g,d=>NUM[d]).replace(/\bgoodbye\b/g,'bye').replace(/\b(by|buy)\b/g,'bye').replace(/\b(two|to)\b(?=\W*$)/g,'too').replace(/\bmeat\b/g,'meet').replace(/\bhi\b|\bhey\b/g,'hello').replace(/[^a-z ]/g,' ').split(/\s+/).filter(Boolean);
const same=(en,said)=>{if(L.accept?.[en]?.test(said.toLowerCase().replace(/[’`]/g,"'").replace(/[^a-z0-9' ]/g,' ').replace(/\s+/g,' ').trim()))return true;const w=words(en).filter(x=>x!='anna'),s=words(said);return w.every(x=>s.includes(x))};
// Подсказываем am, is, a и другие короткие слова, только когда не хватает ровно этого слова
const lost=(en,said)=>{const s=words(said),m=[...new Set(words(en).filter(x=>x!='anna'&&!s.includes(x)))];return m.length==1&&/^(am|is|are|an?|do|does)$/.test(m[0])?`Потерялось маленькое слово ${m[0]}.`:''};

function run(X,n=1){
 pick(n);const{S,app,$,esc,icon}=X,acc=()=>X.S.accent,st=place(X.S,L,1);let hands=false,snd=null,video=null;
 st.i=Math.min(st.i,L.flow.length-1);
 // Время считаем, пока материал открыт на экране или звучит
 clearInterval(tick);tick=setInterval(()=>{if((!document.hidden||snd||video&&!video.paused)&&L.flow[st.i][0]!='review'){st.sec++;if(st.sec%5==0)X.save()}},1000);
 const go=i=>{end();X.hush();st.i=i;st.max=Math.max(st.max,i);X.save();draw();scrollTo(0,0)};
 const next=()=>go(st.i+1);
 const bad=(en,ru)=>{if(!st.bad.some(b=>b.en==en))st.bad.push({en,ru})};
 // Реплика голосом Artem; возвращает промис, который завершается вместе со звуком
 const mute=()=>{if(snd){const a=snd;snd=null;a.pause();a.done()}};run.mute=mute;
 const play=(t,rate=1,file)=>{mute();X.hush();return new Promise(ok=>{const s=X.slug(t).replace(/^-|-$/g,''),a=snd=new Audio(file||DIR+acc()+'/'+s+'.mp3');a.done=ok;a.playbackRate=rate;a.onended=()=>{if(snd==a)snd=null;ok(true)};a.onerror=()=>{if(snd!=a)return;if(!file&&!a.alt){a.alt=1;a.src=`audio/talk/${acc()}/${s}.mp3`;a.play().catch(()=>{})}else ok(false)};a.play().catch(e=>{if(e.name=='NotAllowedError')ok(false)})})};
 const later=(f,ms)=>{const t=setTimeout(f,ms);stop.push(()=>clearTimeout(t))};

 function draw(){
  stop.push(mute);const[k,...a]=L.flow[st.i],n=L.flow.length;
  app.innerHTML=`<section class="band les"><div class="in cols"><div><div class="prog" role="progressbar" aria-label="Ход материала" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${st.i+1}">${L.flow.map((_,i)=>`<i class="${i<st.i?'past':i==st.i?'on':''}"></i>`).join('')}</div><p class="dim small">Материал ${L.n}. ${L.t}. Шаг ${st.i+1} из ${n}</p><h1 class="h">${title(L.flow[st.i])}</h1>${k=='review'?'':X.accChips()}<div id="step"></div></div><aside><details ${innerWidth>820?'open':''}><summary>Весь материал</summary><ol class="steps">${L.flow.map((f,i)=>`<li><button data-go="${i}" ${i==st.i?'aria-current="step"':''} class="${i<st.max?'past':''}">${title(f)}</button></li>`).join('')}</ol></details><details><summary>Другие материалы</summary><ul class="steps">${ALL.map(l=>`<li><a href="#urok-${l.n}" ${l.n==L.n?'aria-current="page"':''}>${l.n}. ${l.t}</a></li>`).join('')}</ul></details></aside></div></section>${L.list?spisok():''}`;bindList();
  app.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
  let change=V[k]($('#step'),...a);X.bindChips(()=>change?.());
 }
 // Большой список внизу материала: слово, как звучит, перевод и кнопка с голосом
 const spisok=()=>`<section class="band soft" id="list"><div class="in"><h2>${L.list.t}: большой список</h2><p>${L.list.d}</p><p class="dim small">Заглавными буквами отмечено ударение. Русские буквы передают звук приблизительно, точнее слушайте диктора.${L.list.g.some(g=>g[1].some(w=>/th/.test(w[1])))?' Пометка (th): язык между зубами.':''}</p><p><a class="btn" href="/spisok/${L.list.slug}/">Открыть список для печати</a></p><div class="sps">${L.list.g.map(([h,w])=>`<div><h3>${h}</h3><ul>${w.map(x=>`<li><button data-w="${x[0]}" aria-label="Послушать: ${x[0]}">${icon.play}</button><span><b lang="en">${x[0]}</b><small>${x[1]}</small></span><span>${x[2]}</span></li>`).join('')}</ul></div>`).join('')}</div></div></section>`;
 const bindList=()=>app.querySelectorAll('[data-w]').forEach(b=>{if(b.tagName=='BUTTON')b.onclick=()=>{if(video&&!video.paused)video.pause();play('',1,DIR+acc()+'/list/'+X.slug(b.dataset.w).replace(/^-|-$/g,'')+'.mp3')}});
 const foot=(el,label='Дальше')=>{const b=document.createElement('button');b.className='main';b.textContent=label;b.style.marginTop='18px';b.onclick=next;el.append(b);return b};

 const V={
 film(el,p){
  el.innerHTML=`<div class="stage" id="st" style="margin-top:16px"></div><div class="ctl"><button class="main" id="pp" aria-label="Играть">${icon.play}</button><input type="range" id="sk" min="0" max="50" step="0.1" value="0" aria-label="Перемотка"><span id="tm" class="small">0:00</span><button id="sp" aria-label="Скорость">1×</button></div><div id="tu" aria-live="polite"></div>`;
  const a=new Audio();a.preload='auto';X.hold(a);video=a;let M=null,film=null,raf=0,live=0,was=0,wait=-1,passed=new Set(),my=0,off=false;
  stop.push(()=>{off=true;video=null;a.pause();cancelAnimationFrame(raf)});
  const show=()=>{const t=wait>=0?Math.min(a.currentTime,M.scenes[wait].end-.1):a.currentTime;film?.(a.paused&&!t&&!a.ended?M.scenes[0].t+2.4:t,live);$('#sk').value=t;$('#tm').textContent=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')};
  const load=async(at,go)=>{const me=++my,ac=acc(),m=(await marks(ac)).film[p];let u=DIR+`film-${p+1}-${ac}.mp3?v=29`;try{const r=await fetch(u);if(r.ok)u=URL.createObjectURL(await r.blob())}catch{}
   if(off||me!=my)return;const rate=a.playbackRate;M=m;$('#sk').max=m.len;film=KINO.mount($('#st'),L.id,p,m);a.src=u;a.defaultPlaybackRate=a.playbackRate=rate;
   if(at){const s=m.scenes[at.n];a.currentTime=Math.min(m.len-.1,s.t+Math.min(at.u,s.end-s.t))}show();if(go)a.play().catch(()=>{})};
  const turn=i=>{const s=M.scenes[i];wait=i;a.pause();const own=L.own?.[s.say];
   $('#tu').innerHTML=`<div class="turn"><h2>${own?own[0]:`Скажите: <span lang="en">${s.say}</span>`}</h2><p class="small">${L.says[s.say]}</p><p id="fb" style="margin:8px 0 12px"></p><div id="an"></div><button class="link" id="ct">Дальше без проверки</button></div>`;
   const on=()=>{if(wait!=i)return;wait=-1;passed.add(i);X.hush();$('#tu').innerHTML='';a.play().catch(()=>{})};
   $('#ct').onclick=on;X.answer($('#an'),t=>{const ok=own?own[1].test(X.norm(t)):same(s.say,t);
    $('#fb').innerHTML=`Вы сказали: <b>${esc(t)}</b>. ${ok?'Отлично!':(lost(s.say,t)||'Почти. Попробуйте ещё раз.')}`;$('#ct').textContent='Дальше';if(ok)later(on,1400)},'Говорить',{short:1})};
  const loop=w=>{if(off)return;if(!a.paused||wait>=0){live+=Math.min(.1,(w-was)/1000||0);if(M){if(wait<0){const t=a.currentTime,i=M.scenes.findIndex((s,n)=>s.say&&!passed.has(n)&&t>=s.end&&t<s.end+.5);if(i>=0)turn(i)}show()}}was=w;raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);
  // В скрытой вкладке кадры не рисуются, поэтому паузу для ответа проверяем и по звуку
  a.ontimeupdate=()=>{if(off||!M||wait>=0||a.paused)return;const t=a.currentTime,i=M.scenes.findIndex((s,n)=>s.say&&!passed.has(n)&&t>=s.end&&t<s.end+.5);if(i>=0)turn(i);show()};
  a.onplay=()=>{$('#pp').innerHTML=icon.pause;$('#pp').ariaLabel='Пауза'};a.onpause=()=>{if(off)return;$('#pp').innerHTML=icon.play;$('#pp').ariaLabel='Играть'};
  a.onended=()=>{if(off)return;$('#tu').innerHTML='<div class="turn row"><h2 style="flex:1">Часть закончена</h2></div>';const d=$('#tu .turn'),r=document.createElement('button');r.textContent='Посмотреть ещё раз';r.onclick=()=>{passed.clear();$('#tu').innerHTML='';a.currentTime=0;a.play()};d.append(r);foot(d).style.marginTop=0};
  $('#pp').onclick=()=>{if(wait>=0){$('#ct').click();return}if(a.paused){X.hush();if(a.ended)passed.clear();$('#tu').innerHTML='';a.play().catch(()=>$('#tu').innerHTML='<p class="note" style="margin-top:12px">Не удалось включить звук. Обновите страницу.</p>')}else a.pause()};
  $('#sk').oninput=e=>{const t=+e.target.value;wait=-1;X.hush();$('#tu').innerHTML='';a.currentTime=t;M.scenes.forEach((s,i)=>{if(s.end>t)passed.delete(i)});show()};
  $('#sp').onclick=e=>{a.playbackRate=a.playbackRate==1?.75:a.playbackRate==.75?1.25:1;e.target.textContent=String(a.playbackRate).replace('.',',')+'×'};
  load();
  return()=>{const t=a.currentTime,n=M?Math.max(0,M.scenes.findLastIndex(s=>s.t<=t)):0,w=wait,go=!a.paused;load(t?{n,u:t-M.scenes[n].t}:null,go);if(w<0&&!go)play(L.phrases[0][0])};
 },

 drill(el,from,to){
  const P=L.phrases.slice(from,to);let i=0,r=0;const ROUND=['Медленно: послушайте и повторите','Обычный темп: послушайте и повторите','Теперь сами, без диктора'];let cur=null;
  const step=()=>{const[en,ru,tip]=P[i],me=cur={},alive=()=>cur==me;let tries=0;
   el.innerHTML=`<p class="dim" style="margin-top:16px">Фраза ${i+1} из ${P.length}</p><div class="card say"><p class="dots" aria-label="Круг ${r+1} из 3">${[0,1,2].map(x=>`<i class="${x<=r?'on':''}"></i>`).join('')}</p><h2 class="en" lang="en">${r<2?en:'…'}</h2><p class="big">${ru}</p></div><p class="tip"><b>Звук.</b> ${tip}</p><h3 style="margin-top:20px">${ROUND[r]}</h3><p id="fb" aria-live="polite" style="min-height:1.6em"></p><div id="an"></div><div class="row" style="gap:24px"><button class="link" id="re">${r<2?'Послушать ещё раз':'Подсказать'}</button><button class="link" id="sk">Сказал вслух, дальше</button></div>`;
   const on=()=>{if(!alive())return;cur=null;X.hush();if(++r>2){r=0;i++}i<P.length?step():done()};
   const got=(t,v)=>{if(!alive())return;if(v)hands=true;const ok=same(en,t);if(!ok){tries++;if(tries>1||r==2)bad(en,ru)}
    $('#fb').innerHTML=`Вы сказали: <b>${esc(t)}</b>. ${ok?'Верно!':(lost(en,t)||'Не совпало.')+' Попробуйте ещё раз или идите дальше.'}`;if(r==2)el.querySelector('.en').textContent=en;
    if(ok){if(r==2)play(en).then(x=>x!=null&&alive()&&later(on,300));else later(on,900)}};
   const ask=auto=>alive()&&X.answer($('#an'),got,'Повторить вслух',{short:1,auto});
   const hear=()=>{if(r==2)el.querySelector('.en').textContent=en;play(en,r==0?.75:1).then(ok=>{if(ok!=null&&alive())ask(ok&&hands)})};
   $('#re').onclick=()=>hear();$('#sk').onclick=on;ask(false);if(r<2)hear();else if(hands)later(()=>ask(true),300)};
  const done=()=>{el.innerHTML=`<div class="turn" style="margin-top:20px"><h2>Фразы повторены</h2><ul class="plain">${P.map(p=>`<li><b lang="en">${p[0]}</b> ${p[1]}</li>`).join('')}</ul></div>`;foot(el)};
  stop.push(()=>cur=null);step();return()=>{if(cur)$('#re').click()};
 },

 talk(el,n){
  const T=L.talks[n];el.innerHTML=`<p class="dim" style="margin-top:12px">${T.where}. ${T.hints?'Перевод и пример ответа видны сразу.':'Перевод и пример можно открыть кнопкой.'}</p><div id="ms" aria-live="polite"></div><div class="task" id="tk"></div>`;
  return X.dialog(T,{easy:T.hints,say:t=>play(t),after:log=>{
   const w=log.filter(l=>l.tip||!l.ok);st.errs=[...w.filter(l=>l.tip).map(l=>({said:l.t,right:l.s.s,why:l.tip})),...(st.errs||[])];X.save();
   $('#tk').innerHTML=`<h2>${w.length?'Что можно сказать точнее':'Собеседник вас понял, ошибок не заметили'}</h2>${w.map(l=>`<div class="tip"><p><b lang="en">${esc(l.t)}</b></p><p>${l.tip||'Ответ не совсем подошёл к вопросу.'}</p><p class="dim">Можно сказать: <span lang="en">${l.s.s}</span></p></div>`).join('')}<div class="row" id="fr" style="margin-top:18px"></div>`;
   foot($('#fr')).style.marginTop=0;const b=document.createElement('button');b.textContent='Поговорить ещё раз';b.onclick=()=>go(st.i);$('#fr').append(b)}});
 },

 listen(el){
  let n=0;const step=()=>{const d=L.listen[n],ppl=[...new Set(d.lines.map(l=>l[0]))];let heard=0,q=0;
   el.innerHTML=`<p class="dim" style="margin-top:16px">Диалог ${n+1} из ${L.listen.length}. ${d.where}</p><div class="duo">${ppl.map((p,i)=>`<div data-w="${p}"><span class="ava a${i}" aria-hidden="true">${p[0]}</span><b>${p}</b></div>`).join('')}</div><div class="row"><button class="main" id="pl">${icon.play}Слушать диалог</button><span class="dim" id="hd">Послушайте два раза, текст откроем после ответов.</span></div><div id="qs" aria-live="polite"></div>`;
   const light=w=>el.querySelectorAll('[data-w]').forEach(x=>x.classList.toggle('on',x.dataset.w==w));
   $('#pl').onclick=async()=>{const m=(await marks(acc())).listen[n],p=play('',1,DIR+`listen-${n+1}-${acc()}.mp3`),a=snd;a.ontimeupdate=()=>light(m.lines.findLast(l=>l[1]<=a.currentTime+.05)?.[0]);
    const ok=await p;if(!el.isConnected)return;light('');if(!ok)return;heard++;$('#hd').textContent=heard==1?'Теперь второй раз.':'Можно слушать ещё.';$('#pl').lastChild.textContent='Слушать ещё раз';if(heard>=2&&!q)ask()};
   const ask=()=>{const[t,o,r]=d.q[q],b=document.createElement('div');b.className='stack qa';b.innerHTML=`<h3>${t}</h3><div class="opts">${o.map((x,i)=>`<button data-i="${i}">${x}</button>`).join('')}</div><p></p>`;$('#qs').append(b);
    b.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{const ok=+x.dataset.i==r;b.querySelectorAll('button').forEach((y,i)=>{y.disabled=true;if(i==r)y.classList.add('right')});if(!ok)x.classList.add('wrong');b.querySelector('p').textContent=ok?'Верно.':`Правильный ответ: ${o[r]}.`;q++;q<d.q.length?ask():text()})};
   const text=()=>{const b=document.createElement('div');b.innerHTML=`<div class="tip"><h3>Текст диалога</h3>${d.lines.map(l=>`<p><b>${l[0]}:</b> <span lang="en">${l[1]}</span></p>`).join('')}</div>`;$('#qs').append(b);const f=foot(b,n+1<L.listen.length?'Следующий диалог':'Дальше');f.onclick=()=>{mute();if(++n<L.listen.length){step();scrollTo(0,0)}else next()};b.scrollIntoView({block:'nearest'})};
   };step();
 },

 // Слышит реплику и сразу отвечает; текст реплики открывается после ответа
 quick(el){
  let i=0,good=0,cur=null;const step=()=>{const[h,ex,re]=L.quick[i],me=cur={},alive=()=>cur==me;let tries=0;
   el.innerHTML=`<p class="dim" style="margin-top:16px">Реплика ${i+1} из ${L.quick.length}. Отвечайте сразу, не переводя в уме.</p><div class="card say"><h2 class="en" lang="en" id="hh">Слушайте…</h2></div><p id="fb" aria-live="polite" style="min-height:1.6em;margin-top:14px"></p><div id="an"></div><div class="row" style="gap:24px"><button class="link" id="re">Послушать ещё раз</button><button class="link" id="sk">Показать ответ</button></div>`;
   const on=()=>{if(!alive())return;cur=null;X.hush();++i<L.quick.length?step():done()};
   const open=()=>{$('#hh').textContent=h;$('#sk').textContent='Дальше';$('#sk').onclick=on};
   const got=(t,v)=>{if(!alive())return;if(v)hands=true;const ok=re.test(X.norm(t));open();$('#fb').innerHTML=`Вы ответили: <b>${esc(t)}</b>. ${ok?(lost(ex,t)||'Подходит!'):`Можно так: <b lang="en">${ex}</b>`}`;if(ok&&!tries)good++;if(ok)later(on,1500);else tries++};
   const hear=()=>play(h).then(ok=>ok!=null&&alive()&&X.answer($('#an'),got,'Ответить',{short:1,auto:ok&&hands}));
   X.answer($('#an'),got,'Ответить',{short:1});$('#re').onclick=hear;$('#sk').onclick=()=>{tries++;open();$('#fb').innerHTML=`Можно ответить: <b lang="en">${ex}</b>`};hear()};
  const done=()=>{el.innerHTML=`<div class="turn" style="margin-top:20px"><h2>С первого раза: ${good} из ${L.quick.length}</h2><p>${good>7?'Вы отвечаете уверенно.':'Этот шаг можно повторить в любой момент из списка.'}</p></div>`;foot(el)};
  stop.push(()=>cur=null);step();return()=>cur&&$('#re').click();
 },

 recall(el){
  let i=0,cur=null;const step=()=>{const en=L.recall[i],[,ru]=L.phrases.find(p=>p[0]==en),me=cur={},alive=()=>cur==me;
   el.innerHTML=`<p class="dim" style="margin-top:16px">Фраза ${i+1} из ${L.recall.length}. Вспомните, как это по-английски.</p><div class="card say"><h2>${ru}</h2><p class="big" lang="en" id="hh"></p></div><p id="fb" aria-live="polite" style="min-height:1.6em;margin-top:14px"></p><div id="an"></div><button class="link" id="sk">Не помню, показать</button>`;
   const on=()=>{if(!alive())return;cur=null;X.hush();++i<L.recall.length?step():next()};
   const open=async()=>{$('#hh').textContent=en;$('#sk').textContent='Дальше';$('#sk').onclick=on;return play(en)};
   const got=(t,v)=>{if(!alive())return;if(v)hands=true;const ok=same(en,t);if(!ok)bad(en,ru);$('#fb').innerHTML=`Вы сказали: <b>${esc(t)}</b>. ${ok?'Верно!':lost(en,t)||'Сравните с образцом и скажите ещё раз.'}`;open().then(x=>{if(ok&&x!=null&&alive())later(on,400)})};
   $('#sk').onclick=()=>{bad(en,ru);open()};X.answer($('#an'),got,'Сказать по-английски',{short:1});if(hands)later(()=>alive()&&X.answer($('#an'),got,'Сказать по-английски',{short:1,auto:1}),400)};
  stop.push(()=>cur=null);step();
 },

 review(el){
  const S=X.S,er=(st.errs||[]).slice(0,6),first=!st.fin;S.done??={};S.done[L.id]=1;if(first){st.fin=1;S.err=[...(st.errs||[]),...(S.err||[])].slice(0,10)}L.phrases.forEach(p=>X.addPhrase(p[0],p[1]));X.setLevel0();X.save();
  const m=Math.max(1,Math.round(st.sec/60));
  el.innerHTML=`<p class="lead" style="margin-top:12px">Теперь у вас есть фразы, чтобы ${L.goal}.</p><p class="dim">Это заняло ${m} ${X.plural(m,'минуту','минуты','минут')}. ${L.phrases.length} ${X.plural(L.phrases.length,'фраза добавлена','фразы добавлены','фраз добавлено')} в повторение.</p>
  ${er.length?`<h2 style="margin-top:28px">Ошибки в разговорах</h2>${er.map(e=>`<div class="tip"><p><b lang="en">${esc(e.said)}</b></p><p>${e.why}</p><p class="dim">Можно сказать: <span lang="en">${e.right}</span></p></div>`).join('')}`:''}
  ${st.bad.length?`<h2 style="margin-top:28px">Эти фразы стоит повторить</h2><ul class="list">${st.bad.map((b,i)=>`<li class="plain"><div><h3 lang="en">${b.en}</h3><p class="dim small">${b.ru}</p></div><button data-p="${i}">${icon.play}Слушать</button></li>`).join('')}</ul>`:''}
  <h2 style="margin-top:28px">Идея на неделю</h2><p>${L.task}</p><div class="row" style="margin-top:22px">${localStorage.getItem('vsluh-cab')?'<a class="btn main" href="/konspekt/${L.kon}/">Открыть конспект</a>':'<a class="btn main" href="/vhod/">Войти и открыть конспект</a>'}${ALL.some(l=>l.n==L.n+1)?`<a class="btn" href="#urok-${L.n+1}">Следующий материал</a>`:'<a class="btn" href="#today">К рекомендациям</a>'}<button class="link" id="ag">Начать заново</button></div>`;
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>play(st.bad[b.dataset.p].en));
  $('#ag').onclick=()=>{Object.assign(st,{i:0,sec:0,bad:[],errs:[],max:0,fin:0});go(0)};
 }};
 draw();
}
run.stop=()=>{end();run.mute=null;clearInterval(tick)};
run.all=ALL;run.place=place;
run.poster=async(el,n=1)=>{pick(n);const id=L.id,m=(await marks('gb')).film[0];if(el.isConnected)KINO.mount(el,id,0,m)(m.scenes[0].t+2.4,0)};
return run})();
