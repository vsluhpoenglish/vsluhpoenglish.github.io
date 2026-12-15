// Аккаунт пользователя: история живёт в localStorage, как и раньше, а этот файл держит его копию на сервере.
// window.SRV={url,key} — база в Supabase (supabase/schema.sql), window.SRV={dev} — свой сервер (server/), пусто — без аккаунтов.
window.SYNC=(()=>{
const A='vsluh-acc',K=/^vsluh-(v1|k[\w-]{1,40})$/,P=Storage.prototype,put=P.setItem,rm=P.removeItem,L=(()=>{try{return localStorage}catch{return null}})();
const read=k=>{try{return JSON.parse(L.getItem(k))}catch{return null}},write=(k,v)=>put.call(L,k,JSON.stringify(v));
const keys=()=>Object.keys(L).filter(k=>K.test(k)),collect=()=>Object.fromEntries(keys().map(k=>[k,read(k)]).filter(x=>x[1]&&typeof x[1]=='object'&&!Array.isArray(x[1])));
const live=()=>me.state!='out'&&me.state!='closed',ok=u=>!u?.access||u.access=='open';
const me={user:null,state:'ok'},subs=[];let acc=window.SRV&&L?read(A):null,rev=acc?.rev||0,base=null,timer=0,busy=null;
const say=s=>{me.state=s;subs.forEach(f=>f(s))};

/* ---- Supabase ---- */
const NET={status:0,error:'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.'};
const SAY={invalid_credentials:'Почта или пароль не подошли.',user_already_exists:'Такая почта уже зарегистрирована. Войдите с паролем.',email_exists:'Такая почта уже зарегистрирована. Войдите с паролем.',email_not_confirmed:'Сначала подтвердите почту: откройте ссылку из письма.',weak_password:'Пароль слишком простой. Придумайте посложнее, от 8 символов.',same_password:'Это ваш прежний пароль. Придумайте другой.',over_request_rate_limit:'Слишком много попыток. Подождите немного и попробуйте снова.',over_email_send_rate_limit:'Письма уходят слишком часто. Попробуйте через час.',signup_disabled:'Регистрация сейчас закрыта.',email_address_invalid:'Проверьте адрес почты.',validation_failed:'Проверьте адрес почты.',bad_data:'Неверные данные.',too_many:'Слишком много обращений подряд. Попробуйте через час или напишите нам в Telegram.',tg_key:'Ключ бота не найден или не подходит. Проверьте, что он сохранён целиком под именем telegram_bot.',tg_net:'Telegram не ответил. Попробуйте ещё раз.',tg_blocked:'Бот не может вам написать: он остановлен в Telegram. Откройте его и нажмите «Старт».',tg_old:'Ссылка на бота устарела. Начните подключение заново.',gone:'Эта заявка уже удалена.',is_owner:'Владельцу доступ закрыть нельзя.',not_owner:'Эта страница только для владельца сервиса.'};
let cl=null;
const client=()=>cl??=new Promise((yes,no)=>{if(window.supabase)return yes();const s=document.createElement('script');s.src='/vendor/supabase.js';s.onload=yes;s.onerror=()=>{cl=null;s.remove();no(NET)};document.head.append(s)}).then(()=>supabase.createClient(SRV.url,SRV.key,{auth:{storageKey:'vsluh-auth',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}));
const trouble=(e,status)=>{const m=String(e.message||'');if(e.status>=500||status>=500)return{status:e.status||status,code:e.code,error:'Связь есть, но сервис сейчас не справился. Попробуйте чуть позже или напишите нам.'};if(e.name=='AuthRetryableFetchError'||(!status&&!e.status&&/fetch|network|load failed|abort/i.test(m)))return NET;
 const st=e.status||status||400;return{status:e.code=='PGRST301'||e.code=='PGRST303'||st==401&&e.code!='42501'?401:st,code:e.code,error:SAY[e.code]||SAY[m]||'Не получилось. Попробуйте ещё раз.'}};
const within=(p,ms=10000)=>Promise.race([p,new Promise((_,no)=>setTimeout(no,ms,NET))]);
const auth=async(f,ms)=>{const c=await within(client(),ms),r=await within(f(c.auth),ms);if(r.error)throw trouble(r.error);return r.data};
const rpc=async(name,args,ms)=>{const c=await within(client(),ms);const r=await within(c.rpc(name,args),ms);if(r.error)throw trouble(r.error,r.status);return r.data};
async function cloud(method,path,body,o){
 if(path=='me'&&method=='GET'){const{session}=await auth(a=>a.getSession(),o.ms);if(!session)return{user:null};try{return await rpc('me',{},o.ms)}catch(e){if(e.status==401)return{user:null};throw e}}
 if(path=='data'){const r=await rpc('save',{p_rev:body.rev,p_data:body.data},o.ms);if(r.conflict)throw{...r,status:409};if(r.access)throw{status:403,access:r.access,error:'Доступ закрыт.'};return r}
 if(path=='me'){await rpc('delete_me',{});await auth(a=>a.signOut({scope:'local'})).catch(()=>{});return{}}
 if(path=='logout')return auth(a=>a.signOut({scope:'local'})).catch(()=>({}));
}
async function api(method,path,body,o={}){
 if(SRV.url)return cloud(method,path,body,o);
 let r;try{r=await fetch('/api/'+path,{method,credentials:'same-origin',headers:method=='GET'?{}:{'Content-Type':'application/json'},body:method=='GET'?undefined:JSON.stringify(body||{}),signal:o.keepalive?undefined:AbortSignal.timeout(o.ms||10000),keepalive:!!o.keepalive})}catch{throw{status:0,error:'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.'}}
 const j=await r.json().catch(()=>({}));if(!r.ok)throw{error:'Не получилось. Попробуйте ещё раз.',...j,status:r.status};return j}

/* ---- сложение двух копий: просмотренные материалы и фразы не теряются, в остальном главнее b ---- */
const full=o=>Object.fromEntries(Object.entries(o||{}).filter(([,v])=>v!=null&&v!==''));
function mergeV1(a,b){
 a={...a};b={...b};for(const[x,y]of[[a,b],[b,a]])if(x.demo&&!y.demo&&y.level!=null)for(const k of['demo','level','lv'])delete x[k];
 const r={...a,...full(b)},at={...a.at};for(const[k,t]of Object.entries(b.at||{}))at[k]=Math.min(t,at[k]??t);
 const ph=new Map();for(const p of[...(a.ph||[]),...(b.ph||[])]){const o=ph.get(p.en);if(!o||(p.step||0)>=(o.step||0))ph.set(p.en,p)}
 if(a.done||b.done)r.done={...a.done,...full(b.done)};if(Object.keys(at).length)r.at=at;if(ph.size)r.ph=[...ph.values()];
 if(a.les&&b.les)r.les=(a.les.fin||0)*1e3+(a.les.max||0)>(b.les.fin||0)*1e3+(b.les.max||0)?a.les:b.les;{const w=x=>(x?.fin||0)*1e3+(x?.max||0),u={...a.lesx,...b.lesx};for(const i in u)if(w(a.lesx?.[i])>w(b.lesx?.[i]))u[i]=a.lesx[i];if(Object.keys(u).length)r.lesx=u}if(a.err?.length&&!b.err?.length)r.err=a.err;
 return r}
const merge=(a,b)=>{const r={...a};for(const k in b)r[k]=!a[k]?b[k]:k=='vsluh-v1'?mergeV1(a[k],b[k]):{...a[k],...full(b[k])};return r};
const apply=d=>{for(const k of keys())if(!(k in d))rm.call(L,k);for(const k in d)write(k,d[k])};
const mark=x=>{acc={...acc,...x};write(A,acc)};

/* ---- отправка ---- */
async function send(o){
 for(let n=0;n<4;n++){
  const was=collect(),s=JSON.stringify(was),d=base?merge(base,was):was;
  try{const r=await api('PUT','data',{rev,data:d},o);rev=r.rev;const same=JSON.stringify(collect())==s;if(base)base=d;if(same&&base)apply(d);mark({rev,dirty:same?0:1});say('ok');if(!same)plan();return true}
  catch(e){if(e.status==409){base=e.data;rev=e.rev;continue}
   if(e.status==401){out();return false}
   if(e.status==403&&e.access){shut(e.access);return false}
   say(e.status==0||e.status==429||e.status>=500?'offline':'error');if(me.state=='offline')plan(15000);return false}}
 plan(5000);return false}
const flush=async o=>{clearTimeout(timer);while(busy)await busy;if(!acc?.dirty||!live())return true;busy=send(o);try{return await busy}finally{busy=null}};
const plan=(ms=1500)=>{clearTimeout(timer);timer=setTimeout(flush,ms)};
const shut=a=>{me.user={...me.user,access:a};mark({user:me.user});say('closed')};
const out=()=>{rm.call(L,'vsluh-cab');say('out')};
if(window.SRV&&L){
 const touch=()=>{if(acc&&live()){if(!acc.dirty)mark({dirty:1});say('wait');plan()}};
 P.setItem=function(k,v){const mine=this===L&&K.test(k),old=mine&&L.getItem(k);put.call(this,k,v);if(mine&&old!==String(v))touch()};
 P.removeItem=function(k){const mine=this===L&&K.test(k)&&L.getItem(k)!=null;rm.call(this,k);if(mine)touch()};
 // Уходим со страницы: отправляем сразу. Если не успеет, отметка dirty останется, и отправка повторится при следующем открытии
 const bye=()=>{if(acc?.dirty&&!busy&&live()){const small=new Blob([JSON.stringify(collect())]).size<55000;flush(small?{keepalive:true}:{})}};
 addEventListener('pagehide',bye);document.addEventListener('visibilitychange',()=>document.hidden&&bye());addEventListener('online',()=>acc?.dirty&&plan(300));
}
/* ---- открытие страницы: сначала свежие данные, потом экран ---- */
const ready=(async()=>{
 if(!acc)return me;
 try{const r=await api('GET','me',null,{ms:4000});if(r.user?.id!==acc.id){out();return me}
  me.user=r.user;mark({user:r.user});if(!ok(r.user)){me.state='closed';return me}
  if(acc.dirty){if(r.rev!==rev){base=r.data;rev=r.rev;apply(merge(r.data,collect()))}plan(200)}
  else{apply(r.data);rev=r.rev;mark({rev})}
 }catch{me.user=acc.user||null;me.state=ok(acc.user)?'offline':'closed';if(live()&&acc.dirty)plan(15000)}
 return me})();

const wipe=()=>{for(const k of Object.keys(L))if(/^vsluh-(v1|cab|seen|acc|auth|k)/.test(k))rm.call(L,k);acc=null;base=null;rev=0;clearTimeout(timer)};
return Object.assign(me,{ready,api,flush,rpc,
 async signup({email,password,name,fam}){const d=await auth(a=>a.signUp({email,password,options:{data:{name,fam,agree:true,agree_v:'2026-12-15.3'},emailRedirectTo:location.origin+location.pathname}}));if(!d.session){if(d.user&&!d.user.identities?.length)throw{status:400,error:SAY.user_already_exists};return false}return true},
 signin:(email,password)=>auth(a=>a.signInWithPassword({email,password})),
 again:email=>auth(a=>a.resend({type:'signup',email,options:{emailRedirectTo:location.origin+location.pathname}})),
 forgot:email=>auth(a=>a.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname+'?parol'})),
 session:async()=>!!(await auth(a=>a.getSession())).session,
 newpass:password=>auth(a=>a.updateUser({password})),
 merge,on:f=>subs.push(f),signed:()=>!!(acc&&read('vsluh-cab')),
 hasGuest:()=>!acc&&!!Object.keys(read('vsluh-v1')?.done||{}).length,
 // После входа: прогресс гостя складываем с аккаунтом, чужой прогресс на общем компьютере — нет
 async enter(who){
  const r=await api('GET','me');if(!r.user)throw{error:'Войти не получилось. Попробуйте ещё раз.'};
  const mine=collect(),d=acc&&acc.id!==r.user.id?r.data:acc?merge(r.data,mine):merge(mine,r.data),v={...d['vsluh-v1']};
  if(who){v.name=who.name;v.fam=who.fam}v.name||=r.user.name;v.fam||=r.user.fam;d['vsluh-v1']=v;
  // Доступ закрыт или ждёт одобрения: прогресс гостя остаётся в браузере и уйдёт в аккаунт, когда доступ откроют
  if(!ok(r.user)){if(acc&&acc.id!==r.user.id)apply({});else if(who)write('vsluh-v1',{...read('vsluh-v1'),...who});acc=null;rev=0;me.user=r.user;me.state='closed';mark({id:r.user.id,user:r.user,rev:0,dirty:collect()['vsluh-v1']?1:0});write('vsluh-cab',1);return}
  const keep=L.getItem('vsluh-auth');wipe();if(keep)put.call(L,'vsluh-auth',keep);apply(d);rev=r.rev;me.user=r.user;me.state='ok';mark({id:r.user.id,user:r.user,rev,dirty:1});write('vsluh-cab',1);await flush()},
 async leave(){if(!await flush())throw{error:'Последние изменения ещё не сохранены. Проверьте интернет и выйдите чуть позже.'};await api('POST','logout');wipe()},
 async erase(){await api('DELETE','me');wipe()}});
})();
