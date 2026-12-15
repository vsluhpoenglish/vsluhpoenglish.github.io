// Движок мультфильмов: общие рисунки и движения. Кадры каждого материала лежат в film-1.js … film-4.js (KADRY[id]).
// Кадр зависит от секунды озвучки t и отметок из audio/<id>/*.json; now() — «живое» время: люди дышат и моргают, даже когда видео ждёт ответа.
const KADRY={},KINO={mount(el,id,part,marks){
 const C={sun:'#ffd23f',ink:'#1d1a14',red:'#d93a20',blue:'#2f6f9e',sky:'#a9d6f5',cream:'#fff5d6',green:'#11734a',wall:'#f2b632',wood:'#a8541f'};
 const g=(n,s)=>`<g data-n="${n}">${s}</g>`;
 const txt=(s,y=0,fs=40,fill=C.ink,w=800,x=0)=>`<text text-anchor="middle" x="${x}" y="${y}" font-size="${fs}" font-weight="${w}" fill="${fill}">${s}</text>`;
 const wid=(s,fs)=>[...s].reduce((a,c)=>a+(/[.,!?’' il|]/.test(c)?.33:/[mwMWжшщюЖШЩЮ]/.test(c)?.86:/[A-ZА-Я]/.test(c)?.72:.6),0)*fs;
 const TW={};const tile=(n,s,fs=56,bg='#fff',ink=C.ink)=>{const x=TW[n]=wid(s,fs)+fs*.8;return g(n,`<rect x="${-x/2}" y="${-fs*.85}" width="${x}" height="${fs*1.7}" rx="${fs*.38}" fill="${bg}"/>${txt(s,fs*.34,fs,ink)}`)};
 // side: −1 хвостик слева, 1 справа, 0 без хвостика; sub — вторая строка
 const bub=(n,s,side=-1,bg='#fff',fs=40,sub='')=>{const x=Math.max(wid(s,fs),wid(sub,26))+56,h=fs+38+(sub?32:0);return g(n,(side?`<path d="M${side<0?-x/2+30:x/2-30} ${h/2-4}l${side*26} 32 ${-side*62} -32z" fill="${bg}"/>`:'')+`<rect x="${-x/2}" y="${-h/2}" width="${x}" height="${h}" rx="26" fill="${bg}"/>${txt(s,sub?fs*.34-16:fs*.34,fs)}${sub?txt(sub,fs*.34+20,26,'#6b5a2c',600):''}`)};
 const eye=(p,x)=>`<ellipse data-n="${p}${x<0?'e1':'e2'}" cx="${x}" cy="3" rx="5" ry="5" fill="${C.ink}"/>`;
 const HAIR={
  anna:['#22150f','<path d="M-60 62q-12-128 60-130 72 2 60 130-20 14-34 2l-52 0q-14 12-34-2z" fill="#22150f"/>','<path d="M-49 4q-2-62 50-64 50 2 48 64-14-30-30-40-30 26-68 40z" fill="#22150f"/>'],
  alex:['#5a2c16','','<path d="M-49-2q-4-63 50-63t48 63q-12-31-42-35-28 15-56 35z" fill="#5a2c16"/>'],
  tom:['#b5531c','','<path d="M-48 2q-22-26-4-40 0-26 26-24 14-18 34-6 24-8 32 14 20 14 8 40l-4 14q-8-30-22-34-32 10-56 0-10 12-14 36z" fill="#b5531c"/><path d="M-47 8q0 48 47 50 47-2 47-50-8 22-22 20-25-8-50 0-14 2-22-20z" fill="#b5531c"/>'],
  host:['#22150f','',`<path d="M-49-2q-4-63 50-63t48 63q-12-31-42-35-28 15-56 35z" fill="#22150f"/><g fill="#fff" fill-opacity=".35" stroke="${C.ink}" stroke-width="4"><circle cx="-18" cy="4" r="14"/><circle cx="18" cy="4" r="14"/><path d="M-4 4h8"/></g>`],
  doc:['#8d8d92','',`<path d="M-49 0q-6-58 49-60t49 60q-8-24-20-30h-58q-12 6-20 30z" fill="#b9b9bf"/><path d="M-50-28h100" stroke="${C.ink}" stroke-width="6"/><circle cy="-34" r="13" fill="#e9eef2" stroke="${C.ink}" stroke-width="4"/>`],
  kate:['#8a5a12','<circle cx="0" cy="-62" r="24" fill="#e0a52e"/>','<path d="M-49 2q-4-64 50-64t48 64q-10-34-30-42-38 22-68 42z" fill="#e0a52e"/>'],
  david:['#22150f','','<path d="M-49-6q-2-56 49-58t49 58q-6-24-18-30h-62q-12 6-18 30z" fill="#22150f"/>']};
 // Родственники и прочие лица: те же причёски в других цветах
 const long=c=>[c,`<path d="M-60 62q-12-128 60-130 72 2 60 130-20 14-34 2l-52 0q-14 12-34-2z" fill="${c}"/>`,`<path d="M-49 4q-2-62 50-64 50 2 48 64-14-30-30-40-30 26-68 40z" fill="${c}"/>`],short=(c,x='')=>[c,'',`<path d="M-49-2q-4-63 50-63t48 63q-12-31-42-35-28 15-56 35z" fill="${c}"/>${x}`],bun=(c,x='')=>[c,`<circle cy="-66" r="22" fill="${c}"/>`,`<path d="M-49 2q-4-64 50-64t48 64q-10-34-48-44-38 10-50 44z" fill="${c}"/>${x}`],tash=c=>`<path d="M-24 20q12-12 24-2 12-10 24 2-10 8-24 3-14 5-24-3z" fill="${c}"/>`,specs=`<g fill="#fff" fill-opacity=".35" stroke="${C.ink}" stroke-width="4"><circle cx="-18" cy="4" r="14"/><circle cx="18" cy="4" r="14"/><path d="M-4 4h8"/></g>`;
 Object.assign(HAIR,{mom:long('#7a3b1c'),dad:short('#2e1d14',tash('#2e1d14')),gran:bun('#c9c9cf',specs),gpa:['#a9a9b0','',`<path d="M-50 14q-10-30 4-44l6 30zM50 14q10-30-4-44l-6 30z" fill="#c9c9cf"/>${tash('#c9c9cf')}${specs}`],aunt:bun('#b5431c'),uncle:short('#8a5a12'),max:short('#4a2a16'),girl:['#8a5a12','<circle cx="-50" cy="-34" r="17" fill="#e0a52e"/><circle cx="50" cy="-34" r="17" fill="#e0a52e"/>','<path d="M-49 2q-4-64 50-64t48 64q-10-34-30-42-38 22-68 42z" fill="#e0a52e"/>'],boy:short('#b5531c'),pal:bun('#22150f')});
 // Головные уборы: рисуются поверх причёски
 const HAT={helmet:`<path d="M-56-18q0-58 56-58t56 58z" fill="${C.sun}"/><rect x="-66" y="-24" width="132" height="13" rx="6" fill="#e0a52e"/><path d="M0-76v52" stroke="#e0a52e" stroke-width="10"/>`,chef:`<path d="M-44-30v-26q-26-8-18-32 12-20 34-10 12-20 30-18 22 0 28 18 24-6 32 12 6 22-18 30v26z" fill="#fff" stroke="#dfe3e6" stroke-width="3"/>`,nurse:`<path d="M-44-32l6-34h76l6 34z" fill="#fff" stroke="#dfe3e6" stroke-width="3"/><path d="M0-62v22M-11-51h22" stroke="${C.red}" stroke-width="7"/>`,cap:`<path d="M-50-20q0-46 50-46t50 46z" fill="${C.ink}"/><path d="M-54-18q54-22 108 0l-6 10q-48-18-96 0z" fill="#3b3428"/><circle cy="-40" r="7" fill="${C.sun}"/>`,silly:`<path d="M-50-20q0-46 50-46t50 46z" fill="${C.red}"/><path d="M20-30q60-10 70 8l-66 8z" fill="${C.blue}"/><path d="M0-66q-6-30 20-34M0-66q8-26-16-36" stroke="${C.sun}" stroke-width="6" fill="none"/>`,party:`<path d="M-26-40l26-66 26 66z" fill="${C.red}"/><circle cy="-106" r="9" fill="${C.sun}"/><path d="M-18-60h36" stroke="#fff" stroke-width="6"/>`};
 const person=(p,kind,shirt,x='',hat='')=>{const[brow,back,hair]=HAIR[kind],dark=kind=='david',f=dark?'#a9683f':'#efb486',s=dark?'#8d5330':'#dc9a6c';
  const arm=(n,m)=>g(p+n,`<path d="M0 0q${m*34}-20 ${m*30}-76" fill="none" stroke="${shirt}" stroke-width="30" stroke-linecap="round"/><circle cx="${m*29}" cy="-90" r="18" fill="${f}"/>`);
  return g(p,`<path d="M-94 260q2-196 94-200 92 4 94 200z" fill="${shirt}"/>${x}${arm('al',-1)}${arm('ar',1)}`+g(p+'h',`${back}<path d="M-23 34h46v32q-23 22-46 0z" fill="${s}"/><ellipse rx="47" ry="53" fill="${f}"/><circle cx="-47" cy="6" r="9" fill="${s}"/><circle cx="47" cy="6" r="9" fill="${s}"/>${hair}${hat}${eye(p,-17)}${eye(p,17)}<path data-n="${p}b1" fill="none" stroke="${brow}" stroke-width="5" stroke-linecap="round"/><path data-n="${p}b2" fill="none" stroke="${brow}" stroke-width="5" stroke-linecap="round"/><path data-n="${p}m" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`))};
 const coat=`<path d="M-30 64l30 60 30-60" fill="${C.sky}"/><path d="M0 124v130M-30 64l30 60 30-60" fill="none" stroke="#c9d3da" stroke-width="5"/>`,suit=`<path d="M-26 64l26 60 26-60z" fill="#fff"/><path d="M-20 78l40 20v-20l-40 20z" fill="${C.red}"/>`;
 const anna=p=>person(p,'anna',C.red,'<path d="M-30 64q30 30 60 0" fill="none" stroke="#fff5d6" stroke-width="8"/>'),alex=p=>person(p,'alex',C.green),tom=p=>person(p,'tom',C.blue,'<path d="M-84 150h168M-90 190h180" stroke="#fff" stroke-opacity=".5" stroke-width="14"/>');
 const bg=(n,c,x='')=>g(n,`<rect width="800" height="450" fill="${c}"/>${x}`);
 const garland=`<path d="M-40 20q110 80 220 20t220 10 220-10 240 10" fill="none" stroke="${C.ink}" stroke-width="4"/>`+[[40,56,C.red],[110,60,'#fff'],[180,42,C.green],[250,66,C.blue],[330,66,C.red],[400,50,'#fff'],[480,74,C.green],[560,60,C.blue],[640,44,C.red],[720,66,'#fff']].map(([x,y,c])=>`<path d="M${x-16} ${y-8}h32l-16 34z" fill="${c}"/>`).join('');
 const room=n=>g(n,`<rect x="-120" width="1040" height="450" fill="${C.wall}"/><rect x="-120" y="356" width="1040" height="110" fill="${C.wood}"/><path d="M-120 356h1040" stroke="#d4793a" stroke-width="12"/>${garland}<rect x="30" y="110" width="120" height="250" rx="8" fill="#8a4216"/><rect x="44" y="124" width="92" height="100" rx="6" fill="#a8541f"/><circle cx="134" cy="246" r="8" fill="${C.sun}"/><rect x="640" y="130" width="130" height="90" rx="8" fill="${C.cream}"/><path d="M652 208l34-44 24 26 18-20 30 38z" fill="${C.green}"/><circle cx="738" cy="154" r="11" fill="${C.red}"/>`);
 const table=n=>g(n,`<rect x="-230" y="-14" width="460" height="28" rx="10" fill="${C.cream}"/><path d="M-200 14v120M200 14v120" stroke="#e8dcc0" stroke-width="20"/><path d="M-150-14h110l-14-30h-82z" fill="${C.red}"/><circle cx="-112" cy="-50" r="15" fill="${C.sun}"/><circle cx="-84" cy="-54" r="17" fill="${C.green}"/><circle cx="-68" cy="-44" r="12" fill="${C.sun}"/><path d="M60-14v-44h26v44zM104-14v-44h26v44z" fill="#4aa3df"/><path d="M60-40h26M104-34h26" stroke="#fff" stroke-width="5"/>`);
 const mic=n=>g(n,`<circle r="55" fill="#fff"/><circle r="46" fill="${C.red}"/><circle data-n="${n}p" r="46" fill="none" stroke="${C.red}" stroke-width="8"/><rect x="-10" y="-26" width="20" height="33" rx="10" fill="#fff"/><path d="M-19-4a19 19 0 0038 0M0 16v11" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`);
 const note=`<path d="M0 0v-44l28-8v44" fill="none" stroke="${C.ink}" stroke-width="6"/><ellipse cx="-8" rx="11" ry="8" fill="${C.ink}"/><ellipse cx="20" cy="-8" rx="11" ry="8" fill="${C.ink}"/>`;
 const clock=n=>g(n,`<circle r="56" fill="#fff" stroke="${C.ink}" stroke-width="8"/><path d="M0-46v8M46 0h-8M0 46v-8M-46 0h8" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><path data-n="${n}hh" d="M0 4v-28" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/><path data-n="${n}mm" d="M0 4v-40" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/><circle r="5" fill="${C.ink}"/>`);
 const cursor=n=>`<rect data-n="${n}" x="-4" y="-26" width="8" height="52" rx="4" fill="${C.ink}"/>`;
 const thought=(n,s)=>g(n,`<circle cx="-96" cy="78" r="13" fill="#fff"/><circle cx="-126" cy="104" r="8" fill="#fff"/><path d="M-120 22a44 44 0 01-6-84 62 62 0 01104-22 56 56 0 0196 20 46 46 0 0146 44 46 46 0 01-46 46H-100q-12 0-20-4z" fill="#fff"/>${s}`);
 const ball=n=>g(n,`<circle r="54" fill="#fff"/><path d="M-47-26q47 30 94 0M-47 26q47-30 94 0" fill="none" stroke="${C.red}" stroke-width="6"/>${txt('And you?',8,24)}`);
 const mood=(x,c,m)=>`<g transform="translate(${x} 0)"><circle r="54" fill="${c}"/><ellipse cx="-17" cy="-10" rx="6" ry="8" fill="${C.ink}"/><ellipse cx="17" cy="-10" rx="6" ry="8" fill="${C.ink}"/><path d="${m}" fill="${m.endsWith('z')?'#fff':'none'}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`;

 // Ряд плиток встык вокруг центра: возвращает центры
 const row=(ns,cx=400,gap=10)=>{let x=cx-(ns.reduce((a,n)=>a+TW[n],0)+gap*(ns.length-1))/2;return ns.map(n=>{const c=x+TW[n]/2;x+=TW[n]+gap;return c})};
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const cl=x=>Math.max(0,Math.min(1,x)),k=(t,a,d=.45)=>calm?+(t>=a):cl((t-a)/d);
 const io=x=>x*x*(3-2*x),out=x=>1-(1-x)**3,back=x=>x<=0?0:1+2.7*(x-1)**3+1.7*(x-1)**2,mix=(a,b,x)=>a+(b-a)*x;
 const sin=(t,f=1)=>calm?0:Math.sin(t*f),drop=x=>{x=cl(x);return x<.5?4*x*x:1-.28*Math.sin((x-.5)*2*Math.PI)*(1-x)*2};
 const N={};let W=0;
 const P=(n,x,y,s=1,r=0,o=1)=>{const e=N[n];if(s<.012||o<=0){e.style.display='none';return}e.style.display='';e.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);e.setAttribute('opacity',o)};
 const on=n=>P(n,0,0);
 const pop=(n,x,y,u,a,z=1e9,r=0,s=1)=>P(n,x,y,back(k(u,a))*(1-io(k(u,z,.25)))*s,r*(1-k(u,a)));
 // Человек: m настроение −1…1, talk 0/1 рот двигается, look взгляд, l/r угол поднятой руки (null — опущена)
 const man=(p,x,y,s=1,o={})=>{P(p,x,y+sin(W+x,1.8)*1.6,s,o.tilt||0);P(p+'h',0,sin(W+x,2)*1.6,1,sin(W+x,1.2)*1.6+(o.nod||0));
  const{m=1,talk=0,look=0}=o,bl=calm?1:((W+x*.01)%3.3>3.15?.12:1),open=talk?.35+.65*Math.abs(sin(W,11)):0;
  for(const[e,ex]of[['e1',-17],['e2',17]]){N[p+e].setAttribute('ry',(o.wide?7:5)*bl);N[p+e].setAttribute('cx',ex+look*5)}
  N[p+'m'].setAttribute('d',open?`M-13 25Q0 ${25+open*30} 13 25Q0 22-13 25z`:`M-17 ${25-m*2}Q0 ${25+m*15} 17 ${25-m*2}`);N[p+'m'].setAttribute('fill',open?C.ink:'none');
  const b=m<0?-m*8:0,up=m>0?-3*m:0,w=o.wide?-8:0;N[p+'b1'].setAttribute('d',`M-28 ${-13-b/2+up+w}L-8 ${-13+b+up+w}`);N[p+'b2'].setAttribute('d',`M28 ${-13-b/2+up+w}L8 ${-13+b+up+w}`);
  for(const[a,ax,v]of[['al',-74,o.l],['ar',74,o.r]])v==null?P(p+a,0,0,0):P(p+a,ax,112,1,v)};
 const wave=u=>sin(W,12)*15;
 const ring=(x,y,u,a)=>{pop('mic',x,y,u,a);const q=calm?0:(W*1.1)%1;N.micp.setAttribute('r',46+q*30);N.micp.setAttribute('opacity',1-q)};
 const blink=n=>N[n].setAttribute('opacity',calm||W%1<.6?1:0);
 const time=(n,h)=>{N[n+'hh'].setAttribute('transform',`rotate(${h*30})`);N[n+'mm'].setAttribute('transform',`rotate(${h%1*360})`)};
 const dash=(n,x,y,w,h)=>g(n,`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="22" fill="none" stroke="${C.ink}" stroke-width="5" stroke-dasharray="14 12" opacity=".55"/>`);
 const shake=n=>g(n,`<path data-n="${n}1" fill="none" stroke="${C.red}" stroke-width="30" stroke-linecap="round"/><path data-n="${n}2" fill="none" stroke="${C.green}" stroke-width="30" stroke-linecap="round"/><circle data-n="${n}c" r="22" fill="#efb486"/>`)+g(n+'s',[0,1,2,3,4,5].map(i=>`<path d="M0-44v-26" transform="rotate(${i*60})" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`).join(''));
 const now=()=>W;
 // Плитки по очереди в ряд; разговор: рот двигается, пока звучит фраза; подпрыгнуть в момент a
 const line=(ns,y,u,a,d=.15,cx=400,gap=4)=>row(ns,cx,gap).map((x,i)=>(pop(ns[i],x,y,u,a+i*d),x));
 const says=(u,a,d=1.2)=>u>a&&u<a+d;
 const hop=(u,a,h=22,d=.4)=>-h*Math.sin(cl((u-a)/d)*Math.PI);
 const D=KADRY[id]({C,g,txt,wid,TW,tile,bub,person,coat,suit,anna,alex,tom,bg,garland,room,table,mic,note,clock,cursor,thought,ball,mood,row,calm,cl,k,io,out,back,mix,sin,drop,N,P,on,pop,man,wave,ring,blink,time,dash,shake,now,line,says,hop,HAT})[part];
 el.innerHTML=`<svg viewBox="0 0 800 450" role="img" aria-label="Мультфильм" style="font-family:Onest,system-ui,sans-serif"><g data-n="top">${D.el()}</g><path data-n="wipe" d="M-620-20h1080l160 490H-460z"/></svg>`;
 el.querySelectorAll('[data-n]').forEach(x=>N[x.dataset.n]=x);
 const top=[...N.top.children].filter(x=>x.dataset.n);
 return(t,w=t)=>{W=w;const M=marks.scenes;let i=M.findLastIndex(s=>s.t-.28<=t);if(i<0)i=0;const m=M[i],u=Math.max(0,t-m.t);
  top.forEach(x=>x.style.display='none');
  D.sc[i](u,j=>m.en[j][1]-m.t,j=>m.ru[j]-m.t);
  const j=M.findIndex((s,n)=>D.wipe[n]&&Math.abs(t-(s.t-.28))<.34);N.wipe.style.display=j<0||calm?'none':'';
  if(j>=0){N.wipe.setAttribute('fill',D.wipe[j]);N.wipe.setAttribute('transform',`translate(${400+(t-M[j].t+.28)/.34*1150} 0)`)}
 };
}};
