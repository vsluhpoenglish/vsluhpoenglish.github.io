// Мультфильм урока 1. Кадр целиком зависит от секунды озвучки t, поэтому пауза, перемотка и скорость работают сами.
const FILM={mount(el,acc='gb'){
 const C={sun:'#ffd23f',ink:'#1d1a14',red:'#d93a20',blue:'#2f6f9e',sky:'#a9d6f5',cream:'#fff5d6',green:'#11734a'};
 const g=(n,s,x='')=>`<g data-n="${n}" ${x}>${s}</g>`;
 const txt=(s,y=0,fs=40,fill=C.ink,w=800)=>`<text text-anchor="middle" y="${y}" font-size="${fs}" font-weight="${w}" fill="${fill}">${s}</text>`;
 const tile=(n,s,w,bg='#fff',ink=C.ink,fs=40)=>g(n,`<rect x="${-w/2}" y="-36" width="${w}" height="72" rx="18" fill="${bg}"/>${txt(s,fs*.34,fs,ink)}`);
 const bub=(n,s,w,h,side,bg='#fff')=>g(n,`<path d="M${side<0?-w/2+26:w/2-26} ${h/2-4}l${side*34} 34 ${-side*64} -34z" fill="${bg}"/><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="26" fill="${bg}"/>${s}`);
 const cup=`<ellipse cy="52" rx="66" ry="9" fill="#fff"/><path d="M-44-12h88q0 60-44 60t-44-60z" fill="#fff"/><path d="M20-12h24q0 60-44 60 24-16 20-60z" fill="#e8dcc0"/><ellipse cy="-12" rx="44" ry="9" fill="#6b3416"/><path d="M44-2q27-2 23 17-4 18-32 16" fill="none" stroke="#fff" stroke-width="9"/>`;
 const bill=`<path d="M-38-56h76V58l-13-10-13 10-12-10-12 10-13-10-13 10z" fill="#fff"/><path d="M-22-34h44M-22-14h44M-22 6h26" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><path d="M8 28h14" stroke="${C.red}" stroke-width="8" stroke-linecap="round"/>`;
 const glass=(n)=>`<path d="M-36-56h72l-9 112h-54z" fill="#fff" opacity=".75"/><clipPath id="flm-${n}"><path d="M-32-48h64l-9 100h-46z"/></clipPath><g clip-path="url(#flm-${n})"><rect data-n="${n}" x="-40" y="-34" width="80" height="100" fill="#4aa3df"/></g><path d="M20-44l-6 84" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
 const barista=(p,shirt=C.blue,host=0)=>g(p,`<path d="M-94 170q2-106 94-110 92 4 94 110z" fill="${shirt}"/>${host?'<path d="M-24 62l24 30 24-30z" fill="#fff"/>':`<path d="M-46 170V96h92v74z" fill="${C.ink}"/><path d="M-30 98l-6-34M30 98l6-34" stroke="${C.ink}" stroke-width="9"/>`}`+
  g(p+'arm',`<path d="M0 0q34-20 30-76" fill="none" stroke="${shirt}" stroke-width="30" stroke-linecap="round"/><circle cx="29" cy="-90" r="18" fill="#efb486"/>`)+
  g(p+'head',`<path d="M-23 34h46v32q-23 22-46 0z" fill="#dc9a6c"/><ellipse rx="47" ry="53" fill="#efb486"/><circle cx="-47" cy="6" r="9" fill="#dc9a6c"/><circle cx="47" cy="6" r="9" fill="#dc9a6c"/><path d="M-49-2q-4-63 50-63t48 63q-12-31-42-35-28 15-56 35z" fill="${host?'#22150f':'#5a2c16'}"/>${host?`<g fill="#fff" fill-opacity=".35" stroke="${C.ink}" stroke-width="4"><circle cx="-18" cy="4" r="14"/><circle cx="18" cy="4" r="14"/><path d="M-4 4h8"/></g>`:''}<ellipse data-n="${p}e1" cx="-17" cy="3" rx="5" ry="5" fill="${C.ink}"/><ellipse data-n="${p}e2" cx="17" cy="3" rx="5" ry="5" fill="${C.ink}"/><path data-n="${p}b1" fill="none" stroke="#5a2c16" stroke-width="5" stroke-linecap="round"/><path data-n="${p}b2" fill="none" stroke="#5a2c16" stroke-width="5" stroke-linecap="round"/><path data-n="${p}m" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`));
 const guy=true; // false — гостья в красном
 const guest=g('gst',`<path d="M-86 230q-4-150 86-158 90 8 86 158z" fill="${guy?C.green:C.red}"/><path d="M-30 84q30 26 60 0v-14h-60z" fill="#fff5d6"/><path d="M-18 30h40v44q-20 16-40 0z" fill="#c98558"/><ellipse cx="4" rx="43" ry="50" fill="#dd9c70"/>${guy?'<circle cx="-22" cy="6" r="9" fill="#c98558"/><path d="M-40 8q-12-60 36-66 50-2 50 34-24 8-52 0-8 8-10 24l-12-4q-6 4-4 18-8-2-8-6z" fill="#8a4a1c"/>':'<path d="M-46 22q-14-76 44-78 46 0 44 40-30 4-46-8-2 38-18 46-4 24-12 26-14-8-12-26z" fill="#22150f"/>'}<ellipse data-n="ge" cx="32" cy="-2" rx="4.5" ry="5" fill="${C.ink}"/><path d="M22 24q10 6 18-2" fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"/>`);
 const cafeBack=`<rect x="-60" y="-60" width="920" height="570" fill="#f2b632"/><rect x="40" y="36" width="400" height="260" rx="14" fill="${C.cream}"/><rect x="52" y="48" width="376" height="236" rx="6" fill="#b9e0f8"/><clipPath id="flm-win"><rect x="52" y="48" width="376" height="236" rx="6"/></clipPath><g clip-path="url(#flm-win)">${g('cl1','<path d="M0 0a24 24 0 0146-10 20 20 0 0130 10 14 14 0 010 24H0A12 12 0 010 0z" fill="#fff"/>')}<path d="M52 230l50-40 40 25 60-75 70 60 50-34 60 48 46-30v100H52z" fill="#6ea9cf"/><path d="M52 290v-36q90-34 190-8t186-12v56z" fill="#4e8c7a"/></g><path d="M236 48v236" stroke="${C.cream}" stroke-width="10"/><rect x="500" y="84" width="270" height="10" rx="5" fill="#a8541f"/><rect x="520" y="44" width="30" height="40" rx="5" fill="${C.red}"/><rect x="560" y="54" width="24" height="30" rx="5" fill="${C.cream}"/><rect x="690" y="40" width="32" height="44" rx="5" fill="${C.blue}"/>`;
 const counter=`<rect x="-60" y="330" width="920" height="190" fill="#a8541f"/><rect x="-60" y="322" width="920" height="22" fill="#d4793a"/><path d="M-60 402h920" stroke="#8a4216" stroke-width="4"/>`;
 const steam=n=>g(n,'<path d="M-14-34q-12-14 0-28t0-26M12-36q-12-14 0-28t0-24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>');

 el.innerHTML=`<svg viewBox="0 0 800 450" role="img" aria-label="Мультфильм урока" style="font-family:Onest,system-ui,sans-serif">`+
 // Приветствие школы
 g('sch',`<rect width="800" height="450" fill="${C.sky}"/><circle cx="215" cy="470" r="250" fill="${C.sun}"/>`+g('hz',barista('H',C.green,1))+bub('hi',txt('Привет!',17,50),270,96,-1)+g('on',txt('Онлайн-школа',0,46))+g('logo',`<path d="M-175 75V-35q0-40 40-40h270q40 0 40 40v70q0 40-40 40z" fill="#fff"/>${txt('Вслух',32,94)}`)+[0,1,2].map(i=>`<path data-n="wv${i}" d="M${198+i*24} ${-24-i*15}q${16+i*9} ${24+i*15} 0 ${48+i*30}" transform="translate(533 270)" fill="none" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/>`).join(''))+
 // 0. Заставка
 g('s0',`<rect width="800" height="450" fill="${C.sun}"/>`+g('i1',`<circle r="78" fill="${C.red}"/><g transform="scale(.95)">${cup}</g>`)+g('i2',`<circle r="78" fill="${C.blue}"/>${bill}`)+g('i3',`<circle r="78" fill="${C.green}"/><g transform="scale(.9)">${glass('w0')}</g>`)+['Как','вежливо','попросить','что угодно'].map((s,i)=>g('h'+i,txt(s,0,56).replace('middle','start'))).join('')+g('sw',`<rect x="-14" y="-128" width="28" height="30" rx="6" fill="${C.ink}"/><circle r="102" fill="#fff" stroke="${C.ink}" stroke-width="12"/><path d="M0-82v14M82 0h-14M0 82v-14M-82 0h14" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><path data-n="hand" d="M0 12v-72" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/><circle r="9" fill="${C.red}"/>`)+g('min',txt('1 минута',0,64).replace('middle','start')))+
 // 1, 6, 7. Кафе
 g('cafe',g('cam',cafeBack+barista('A')+counter+g('cc',cup+steam('stm'))+g('gl',glass('w1'))+guest)+
  bub('b1',txt('Hi there!',13,38),220,76,1)+bub('b2',['Дайте,','пожалуйста,','кофе'].map((s,i)=>g('r'+i,txt(s,0,36))).join(''),432,118,-1)+
  bub('b3',txt('Your turn!',14,40),250,80,1,C.sun)+bub('b4',txt('Попросите',-10,36)+txt('стакан воды',32,36),280,124,-1)+g('ring',`<circle r="50" fill="${C.red}"/><circle data-n="pulse" r="50" fill="none" stroke="${C.red}" stroke-width="8"/><rect x="-11" y="-28" width="22" height="36" rx="11" fill="#fff"/><path d="M-20-4a20 20 0 0040 0M0 17v12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`)+
  bub('b5',txt('Of course!',14,40),260,80,1)+bub('b6',txt('Thank you!',14,40),260,80,-1,C.sun))+
 // 2. Дословный перевод
 g('s2',`<rect width="800" height="450" fill="${C.sky}"/><path data-n="l0" d="M158 160C158 225 178 220 178 285" /><path data-n="l1" d="M400 160C400 225 636 220 636 285"/><path data-n="l2" d="M632 160C632 225 418 220 418 285"/>`+tile('t0','Дайте,',180)+tile('t1','пожалуйста,',262)+tile('t2','кофе',150)+tile('e0','Give me',206,C.ink,'#fff')+tile('e2','a coffee,',216,C.ink,'#fff')+tile('e1','please',172,C.ink,'#fff'))+
 // 3. Крупный план: приказ
 g('s3',`<rect data-n="bg3" width="800" height="450" fill="#f2b632"/><rect data-n="bg3r" width="800" height="450" fill="#e8705a"/>`+g('zoom',barista('B'))+bub('o1',txt('Give me',-14,42)+txt('a coffee,',32,42),270,132,-1)+tile('o2','please',180,'#fff',C.ink,42)+g('stamp',`<rect x="-122" y="-42" width="244" height="84" rx="12" fill="${C.red}" stroke="#fff" stroke-width="6"/>${txt('ПРИКАЗ',16,46,'#fff')}`))+
 // 4. Замена
 g('s4',`<rect width="800" height="450" fill="${C.sun}"/>`+g('n0',`<rect x="-120" y="-44" width="240" height="88" rx="20" fill="#fff"/>${txt('Give me',17,50)}<path data-n="strike" d="M-112 0h224" stroke="${C.red}" stroke-width="12" stroke-linecap="round"/>`)+['Could','I','have…?'].map((s,i)=>tile('c'+i,s,[190,76,240][i],C.ink,'#fff',54)).join('')+g('lit',txt('Мог бы я получить…?',0,40,C.ink,600)))+
 // 5. Фраза-конструктор
 g('s5',`<rect data-n="bg5" width="800" height="450" fill="${C.sky}"/>`+g('p0',`<rect x="-165" y="-40" width="330" height="80" rx="20" fill="${C.ink}"/>${txt('Could I have',16,46,'#fff')}`)+`<clipPath id="flm-slot"><rect x="60" y="160" width="680" height="200"/></clipPath><g clip-path="url(#flm-slot)">`+[['a coffee',cup],[ACC[acc].bill,bill],['a glass of water',`<g>${glass('w2')}</g>`]].map((x,i)=>g('k'+i,`<rect x="-300" y="-84" width="600" height="168" rx="28" fill="#fff"/><g transform="translate(-205 0)"><circle r="68" fill="${[C.red,C.blue,C.green][i]}"/><g transform="scale(.78)">${x[1]}</g></g><text x="-112" y="17" font-size="48" font-weight="800" fill="${C.ink}">${x[0]}</text>`)).join('')+`</g>`+tile('p1','please?',210,C.sun,C.ink,46))+
 `<path data-n="wipe" d="M-620-20h1080l160 490H-460z"/></svg>`;

 const N={};el.querySelectorAll('[data-n]').forEach(x=>N[x.dataset.n]=x);
 ['l0','l1','l2'].forEach(k=>{const p=N[k];p.setAttribute('fill','none');p.setAttribute('stroke',C.red);p.setAttribute('stroke-width','7');p.setAttribute('stroke-linecap','round');p.setAttribute('pathLength','1');p.setAttribute('stroke-dasharray','1 2')});
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const cl=x=>Math.max(0,Math.min(1,x)),k=(t,a,d=.45)=>calm?+(t>=a):cl((t-a)/d);
 const io=x=>x*x*(3-2*x),out=x=>1-(1-x)**3,back=x=>x<=0?0:1+2.7*(x-1)**3+1.7*(x-1)**2,mix=(a,b,x)=>a+(b-a)*x;
 const sin=(t,f=1)=>calm?0:Math.sin(t*f);
 const P=(n,x,y,s=1,r=0,o=1)=>{const e=N[n];e.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${Math.max(.001,s).toFixed(3)})`);e.setAttribute('opacity',o)};
 const pop=(n,x,y,t,a,z=1e9,r=0)=>{const s=back(k(t,a))*(1-io(k(t,z,.25)));P(n,x,y,s,r*(1-k(t,a)),s>.01?1:0)};
 // Лицо: mood от 1 (улыбка) до -1 (хмурится); моргает раз в 3 секунды
 const face=(p,t,m)=>{const bl=calm?1:(t%3.1>2.95?.12:1);for(const e of['e1','e2'])N[p+e].setAttribute('ry',5*bl);N[p+'m'].setAttribute('d',`M-17 ${25-m*2}Q0 ${25+m*15} 17 ${25-m*2}`);const b=m<0?-m*8:0,u=m>0?-3*m:0;N[p+'b1'].setAttribute('d',`M-28 ${-13-b/2+u}L-8 ${-13+b+u}`);N[p+'b2'].setAttribute('d',`M28 ${-13-b/2+u}L8 ${-13+b+u}`);P(p+'head',0,sin(t,2.2)*2,1,sin(t,1.3)*2)};
 // начало сцены, имя, цвет перехода
 const SC=[[-99,'sch'],[0,'s0',C.red],[6.1,'cafe',C.red],[10.6,'s2',C.ink],[14.3,'s3',C.red],[18.95,'s4',C.ink],[24.6,'s5',C.sun],[29.2,'cafe',C.red],[33.75,'s5',C.sun],[36.45,'cafe',C.green]];

 // Сцены размечены от конца приветствия, оно длится INTRO секунд
 const INTRO=2.62;
 return at=>{const t=at-INTRO;
  let i=SC.findLastIndex(s=>s[0]<=t);if(i<0)i=0;const now=SC[i][1],S0=SC[i][0];
  for(const n of['sch','s0','cafe','s2','s3','s4','s5'])N[n].style.display=n===now?'':'none';
  const w=calm?null:SC.find(s=>s[2]&&Math.abs(t-s[0])<.4);N.wipe.style.display=w?'':'none';
  if(w){const q=(t-w[0])/.4;N.wipe.setAttribute('fill',w[2]);N.wipe.setAttribute('transform',`translate(${400+q*1150} 0)`)}

  if(now=='sch'){
   P('hz',205,mix(380,250,out(k(at,0,.4)))+sin(at,2)*2,1.2);face('H',at,1);P('Harm',74,100,1,sin(at,13)*16*(1-k(at,1.3,.3))+k(at,1.3,.4)*12);
   pop('hi',400,120,at,.05,.95);const q=out(k(at,1.05,.4));P('on',535,150+(1-q)*30,1,0,q);pop('logo',535,270,at,1.6,1e9,-8);
   [0,1,2].forEach(j=>N['wv'+j].setAttribute('opacity',calm?1:k(at,1.95+j*.12,.15)));
  }
  if(now=='s0'){
   pop('sw',225,235,t,.2,2.25);N.hand.setAttribute('transform',`rotate(${360*io(k(t,.5,1.7))})`);const qm=out(k(t,.75,.35));P('min',390,256+(1-qm)*30,1,0,qm*(1-k(t,2.25,.2)));
   [[190,160],[350,210],[500,250],[490,0]].forEach((_,j)=>{const a=[2.45,2.65,3.05,3.6][j],q=out(k(t,a,.5)),pos=[[130,120],[345,120],[260,190],[260,260]][j];P('h'+j,[64,188,64,64][j],[110,110,178,246][j]+(1-q)*50,1,0,q)});
   [['i1',500,330,4.1],['i2',670,240,4.4],['i3',640,90,4.7]].forEach(([n,x,y,a],j)=>pop(n,x,y+sin(t+j,2)*7,t,a,1e9,-40));N.w0.setAttribute('y',-34+sin(t,3)*3);
  }
  if(now=='cafe'){
   const act=S0<20?1:S0<30?2:3,z=act==1?mix(1,1.09,io(k(t,6.1,4.5))):act==2?1.06:mix(1.12,1,io(k(t,36.4,2.5)));
   N.cam.setAttribute('transform',`translate(${400-400*z} ${330-330*z}) scale(${z})`);
   P('cl1',80+(t*6)%300,90);P('A',615,170+sin(t,2)*1.5);
   const wave=act==1?k(t,6.5,.3)*(1-k(t,8.4,.4)):act==3?k(t,38.2,.3):0;
   P('Aarm',74,100,wave>0?1:.001,wave*sin(t,13)*16+(1-wave)*50,wave>0?1:0);face('A',t,act==2?.6:1);
   const gx=act==1?mix(-160,130,out(k(t,6.3,1.3))):130;P('gst',gx,205+(act==1?Math.abs(sin(t,9))*-7*(1-k(t,7.5,.2)):sin(t,2.1)*2));N.ge.setAttribute('ry',t%2.7>2.55?.6:5);
   P('cc',act==1?430:430,272,act==1?.9:.001,0,act==1?1:0);P('stm',0,sin(t,3)*4,1,0,.55+sin(t,3)*.35);
   P('gl',mix(540,290,io(k(t,36.9,.9))),266,act==3?.95:.001,0,act==3?1:0);
   pop('b1',415,70,act==1?t:0,6.9,8.7);pop('b2',290,82,act==1?t:0,8.95);['r0','r1','r2'].forEach((n,j)=>{const q=out(k(t,9.05+j*.38,.3));P(n,[-130,66,0][j],[-8,-8,36][j]+(1-q)*14,1,0,q)});
   pop('b3',400,70,act==2?t:0,29.5,30.9);pop('b4',270,86,act==2?t:0,31.05);pop('ring',400,255,act==2?t:0,31.7);const q=calm?0:(t*1.1)%1;N.pulse.setAttribute('r',50+q*34);N.pulse.setAttribute('opacity',1-q);
   pop('b5',410,72,act==3?t:0,36.65,38.2);pop('b6',265,90,act==3?t:0,38.1);
  }
  if(now=='s2'){
   [['t0',158],['t1',400],['t2',632]].forEach(([n,x],j)=>{const q=back(k(t,10.75+j*.15,.4));P(n,x,124-(1-q)*170)});
   [['e0',178,12.65,'l0'],['e2',420,13.1,'l2'],['e1',636,13.6,'l1']].forEach(([n,x,a,l])=>{const d=io(k(t,a-.5,.5));N[l].setAttribute('stroke-dashoffset',1-d);N[l].setAttribute('opacity',d>0?1:0);pop(n,x,322,t,a)});
  }
  if(now=='s3'){
   const bad=io(k(t,15.5,.5)),hit=k(t,16.1,.45),sh=hit>0&&hit<1?sin(t,70)*9*(1-hit):0;
   N.bg3r.setAttribute('opacity',bad);N.zoom.setAttribute('transform',`translate(${575+sh} 205) scale(${mix(1.25,1.5,io(k(t,14.4,2.6)))})`);
   P('B',0,0);P('Barm',0,0,.001,0,0);face('B',t,mix(1,-1,bad));
   const wob=k(t,17.2,.2)*(1-k(t,18.5,.3));pop('o1',205,118,t,14.4);P('o2',210,262,back(k(t,14.6))*(1+wob*.18),wob*sin(t,16)*5);
   P('stamp',215,375,hit>0?mix(2.6,1,out(hit)):.001,-7,hit>0?1:0);
  }
  if(now=='s4'){
   const go=io(k(t,20.5,.45));P('n0',400,mix(200,-90,go),back(k(t,19,.35)),go*-25);const st=io(k(t,19.7,.4));N.strike.setAttribute('transform',`translate(${-112*(1-st)} 0) scale(${Math.max(.001,st)} 1)`);N.strike.setAttribute('opacity',st>0?1:0);
   [['c0',193,21.3],['c1',342,21.5],['c2',516,21.65]].forEach(([n,x,a])=>{const q=back(k(t,a,.4));P(n,x+15,mix(-90,190,q)+sin(t+x,2)*2)});const q=out(k(t,23.2,.45));P('lit',400,305+(1-q)*36,1,0,q);
  }
  if(now=='s5'){
   const wat=S0>30,last=t>=27.3||wat;pop('p0',wat?235:235,92,t,wat?33.8:24.75);
   const spin=wat?2:back(k(t,27.15,.45));[0,1,2].forEach(j=>P('k'+j,400,252+(j-(wat?2+(1-back(k(t,34.5,.45)))*-1:spin))*210+(!wat&&t<25.7&&j==0?(1-back(k(t,25.3,.4)))*210:0)));
   const a=wat?35.5:last?28.45:26.5;pop('p1',630,398,t,a);N.bg5.setAttribute('fill',wat?'#bfe3cf':last?'#ffd9c9':C.sky);N.w2.setAttribute('y',mix(60,-34,io(k(t,34.7,.9))));
  }
 };
}};
