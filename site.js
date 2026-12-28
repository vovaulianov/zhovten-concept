const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const SITE='https://zhovten-kino.kyiv.ua',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MON=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'],DOW=['нд','пн','вт','ср','чт','пт','сб'];
const dt=s=>new Date(s+'T12:00'),day=s=>dt(s).getDate(),mon=s=>MON[dt(s).getMonth()],dow=s=>DOW[dt(s).getDay()];
const LANG={o:'мова оригіналу',u:'укр., SDH',e:'англ. субтитри',l:'з лекцією',n:'українською'},TAG={o:'ORIG',u:'УКР SDH',e:'ENG SUB',l:'Лекція',n:'УКР'},EXTRA={f:'FEST',p:'Прем’єра',3:'3D'},TODAY='2026-12-28';
// Зображення: великі версії з TMDB, браузер сам бере потрібну ширину. Для сайту замінити файлами від прокатників
const TM='https://media.themoviedb.org/t/p/',own=p=>p.startsWith('/images/');
const still=(f,sizes)=>own(f.img)?`src="${SITE+f.img}"`:`sizes="${sizes}" srcset="${TM}w780${f.img} 780w, ${TM}w1280${f.img} 1280w, ${TM}w1920_and_h1080_bestv2${f.img} 1920w${f.w[0]>1920?`, ${TM}original${f.img} ${f.w[0]}w`:''}" src="${TM}w1280${f.img}"`;
const poster=(f,sizes)=>`sizes="${sizes}" srcset="${TM}w342${f.po} 342w, ${TM}w500${f.po} 500w, ${TM}w780${f.po} 780w" src="${TM}w500${f.po}"`;
const film=id=>'film.html?id='+id,dur=m=>`${Math.floor(m/60)}\u00a0год ${m%60?m%60+'\u00a0хв':''}`.trim();
const theme=(b,f)=>{const s=document.documentElement.style;s.setProperty('--bg',b);s.setProperty('--fg',f)};
// Дати: рядок найближчих днів під назвою місяця; остання клітинка «інші» відкриває календар і показує обраний там день
function dates(box,list,D,pick){
 const N=innerWidth>900?7:6,near=list.length>N+1?list.slice(0,N):list,far=list.slice(near.length),pop=document.createElement('div');
 const NOM=['Січень','Лютий','Березень','Квітень','Травень','Червень','Липень','Серпень','Вересень','Жовтень','Листопад','Грудень'];
 const name=d=>`${day(d)} ${mon(d)}, ${d===TODAY?'сьогодні':dow(d)}`,months=[...new Set(near.map(d=>d.slice(0,7)))].map(m=>[NOM[m.slice(5)-1].toLowerCase(),near.filter(d=>d.startsWith(m)).length]);
 const draw=focus=>{const out=far.includes(D);
  box.innerHTML=`<div class="days" style="--k:${near.length+(far.length?1:0)}">${months.map(([n,k])=>`<small class="mon" style="grid-column:span ${k}">${k>1||near.length===1?n:n.slice(0,3)}</small>`).join('')}${far.length?`<small class="mon">${out?NOM[dt(D).getMonth()].toLowerCase().slice(0,3):''}</small>`:''}${near.map(d=>`<button data-d="${d}" aria-pressed="${d===D}" aria-label="${name(d)}"><small>${dow(d)}</small><span class="rub">${day(d)}</span></button>`).join('')}${far.length?`<button class="other" aria-pressed="${out}" aria-label="${out?name(D)+', обрати іншу дату':'Інші дати'}">${out?`<small>${dow(D)}</small><span class="rub">${day(D)}</span>`:'<small>інші</small><svg viewBox="0 0 24 14" aria-hidden="true"><path d="M2 2l10 10L22 2"/></svg>'}</button>`:''}</div>`;
  $$('button[data-d]',box).forEach(b=>b.onclick=()=>set(b.dataset.d));const o=$('.other',box);if(o)o.popoverTargetElement=pop;
  $$('button',pop).forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===D));if(focus)$('[aria-pressed=true]',box).focus({preventScroll:true})};
 const set=d=>{D=d;if(pop.matches(':popover-open'))pop.hidePopover();draw(true);pick(d)};
 if(far.length){
  const pad=n=>String(n).padStart(2,'0'),last=list.at(-1);
  pop.className='popup';pop.popover='auto';pop.innerHTML=[...new Set(list.map(d=>d.slice(0,7)))].map(m=>{
   const [y,mm]=m.split('-').map(Number),end=m===last.slice(0,7)?+last.slice(8):new Date(y,mm,0).getDate(),from=m===list[0].slice(0,7)?+list[0].slice(8):1;
   return `<p>${NOM[mm-1]}</p><div>${Array.from({length:end-from+1},(_,i)=>{const d=`${m}-${pad(from+i)}`;return `<button data-d="${d}" ${i?'':`style="grid-column:${(dt(d).getDay()+6)%7+1}"`} ${list.includes(d)?'':'disabled'} aria-label="${day(d)} ${mon(d)}, ${dow(d)}">${from+i}</button>`}).join('')}</div>`}).join('');
  if(box.pop)box.pop.replaceWith(pop);else document.body.append(pop);box.pop=pop;$$('button',pop).forEach(b=>b.onclick=()=>set(b.dataset.d));
  pop.addEventListener('beforetoggle',e=>{if(e.newState!=='open')return;const q=$('.other',box).getBoundingClientRect(),w=Math.min(364,innerWidth-32);pop.style.width=w+'px';pop.style.left=Math.max(16,Math.min(q.left,innerWidth-w-16))+'px';pop.style.top=q.bottom+scrollY+6+'px'});
 }
 draw();
}
// Квадратик із часом: коротка позначка для ока, повна назва в підказці й для читача екрана
const chip=(id,[d,t,k,,x=''])=>{const full=[LANG[k],...[...x].map(c=>({f:'фестивальний',p:'прем’єра',3:'3D'})[c])].join(', ');return `<a class="chip" href="kvytok.html?id=${id}&s=${d}_${t}" title="${full}" aria-label="${t}, ${full}"><span class="rub">${t}</span><small>${[TAG[k],...[...x].map(c=>EXTRA[c])].join(' ')}</small></a>`};
// Афіша дня. На головній без фільтрів, на сторінці «Сеанси» з ними
const FILTERS=[['','Усі',()=>true],['orig','Мовою оригіналу',s=>s.k==='o'],['ukr','Українською',s=>'unl'.includes(s.k)],['sdh','SDH',s=>s.k==='u'],['fest','Фестивальне',s=>s.x.includes('f')],['lecture','З лекцією',s=>s.k==='l'],['premiere','Прем’єра',s=>s.x.includes('p')],['engsub','Англійські субтитри',s=>s.k==='e'],['3d','3D',s=>s.x.includes('3')],['kids','Для дітей',s=>s.f.r==='0+'],['ua','Українське кіно',s=>/^Україна/.test(s.f.c)]];
function sessions(root,filters){
 const all=Object.entries(FILMS).flatMap(([id,f])=>f.s.map(s=>({id,f,s,d:s[0],k:s[2],x:s[4]||''}))),cal=$('.cal',root),bar=$('.filter',root);
 let K=filters&&FILTERS.find(x=>x[0]===new URLSearchParams(location.search).get('f'))||FILTERS[0],D;
 const list=()=>{const by=new Map();all.filter(x=>x.d===D&&K[2](x)).sort((a,b)=>a.s[1]<b.s[1]?-1:1).forEach(x=>by.set(x.id,[...(by.get(x.id)||[]),x.s]));
  $('.sr',root).textContent=`${day(D)} ${mon(D)}, фільмів: ${by.size}`;
  $('.posters',root).innerHTML=[...by].map(([id,ss],n)=>{const f=FILMS[id];return `<li><a class="pic" href="${film(id)}" tabindex="-1" aria-hidden="true"><span class="age">${f.r}</span><img loading="${n<5?'eager':'lazy'}" ${poster(f,'(max-width:700px) 46vw, (max-width:1200px) 24vw, 19vw')} alt=""></a><h3><a href="${film(id)}">${f.t}</a></h3><div class="times">${ss.map(s=>chip(id,s)).join('')}</div></li>`}).join('')+(filters?'':'<li><a class="pic allin" href="seansy.html"><span class="rub">Усі сеанси</span></a></li>')};
 // показуємо лише дні, коли є сеанси за обраним фільтром
 const fill=()=>{const ds=[...new Set(all.filter(K[2]).map(x=>x.d))].sort();if(!ds.includes(D))D=ds[0];dates(cal,ds,D,d=>{D=d;list()});list()};
 if(filters){bar.innerHTML=FILTERS.filter(x=>all.some(x[2])).map(([k,t])=>`<button data-k="${k}" aria-pressed="${k===K[0]}">${t}</button>`).join('');
  $$('button',bar).forEach(b=>b.onclick=()=>{K=FILTERS.find(x=>x[0]===b.dataset.k);$$('button',bar).forEach(x=>x.setAttribute('aria-pressed',x===b));history.replaceState(null,'',K[0]?'?f='+K[0]:location.pathname);fill()})}
 fill();
}
function note(t,p){const d=document.createElement('dialog');d.innerHTML=`<h3>${t}</h3><p>${p}</p><form method="dialog"><button class="btn">Зрозуміло</button></form>`;document.body.append(d);d.onclose=()=>d.remove();d.showModal()}
// Перо пише «Кінотеатр», а літери «ЖОВТЕНЬ» тим часом вмикаються, як на вивісці. Обидві частини закінчують разом
function playLogo(svg,T=1150){
 if(calm)return;const ps=$$('.pen path',svg),L=ps.map(p=>p.getTotalLength()),sum=L.reduce((a,b)=>a+b,0);let t=80;
 ps.forEach((p,i)=>{const l=L[i],ms=T*l/sum;p.animate([{strokeDasharray:`${l} ${l}`,strokeDashoffset:l},{strokeDasharray:`${l} ${l}`,strokeDashoffset:0}],{duration:ms,delay:t,fill:'backwards',easing:'linear'});t+=ms});
 // літери м'яко розгоряються зліва направо, одна хвиля слідом за пером
 const dot=$('.dot',svg);if(dot)dot.animate([{opacity:0},{opacity:1}],{duration:260,delay:80+T*.3,fill:'backwards'});
 $$('.word>path',svg).forEach((p,i)=>p.animate([{opacity:0},{opacity:1}],{duration:620,delay:80+T*.55+i*75,fill:'backwards',easing:'cubic-bezier(.35,0,.25,1)'}));
}
// Схематична зала для адаптованих показів
const hallArt=()=>`<svg class="hall" viewBox="0 0 640 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="640" height="400" fill="#8E8E8C"/><rect x="80" y="36" width="480" height="250" fill="#BDBDBA"/><rect x="190" y="226" width="260" height="36" fill="#111"/><text x="320" y="251" text-anchor="middle" fill="#fff" font-family="Terykon" font-weight="600" font-size="22">[грає скрипка]</text>${[0,1,2,3,4,5,6].map(i=>`<path d="M${i*100-22} 400v-34a42 42 0 0 1 84 0v34z" fill="#3A3A39"/>`).join('')}</svg>`;
// Буклети для глядачів: одна обкладинка на головній і на своїй сторінці
const LEAF={
 adaptovani:['Адаптовані покази','Субтитри й аудіоопис для глядачів із порушеннями слуху та зору',()=>hallArt()],
 znyzhky:['Знижки','Квиток за гривню або дешевше на десять',()=>'<span class="coin one">1<small>грн</small></span><span class="coin ten">–\u200a10<small>грн</small></span>'],
 sertyfikat:['Сертифікат на кіно','Подаруйте вечір у «Жовтні»',()=>`<div class="stub">${logo2()}</div>`]};
const leaf=(k,link)=>{const [t,p,art]=LEAF[k],T=link?'a':'div';return `<${T} class="leaf ${k}" ${link?`href="${k}.html"`:'aria-hidden="true"'}><div class="cover"><h3>${t}</h3><p>${p}</p><div class="art">${art()}</div></div></${T}>`};
const pocket=skip=>`<section class="pocket" aria-label="Глядачам">${Object.keys(LEAF).filter(k=>k!==skip).map(k=>leaf(k,true)).join('')}</section>`;
(function shell(){
 const here=location.pathname.split('/').pop()||'kadr.html',nav=[['seansy.html','Сеанси'],['skoro.html','Скоро у прокаті'],['history.html','Історія'],['contacts.html','Контакти']];
 const h=document.createElement('header');h.className='head';
 h.innerHTML=`<a class="home" href="kadr.html" aria-label="Кінотеатр Жовтень, на головну">${logo(31,true)}</a><nav aria-label="Головне меню">${nav.map(([u,t])=>`<a href="${u}" ${u===here?'aria-current="page"':''}>${t}</a>`).join('')}</nav>`;
 document.body.prepend(h);
 const f=document.createElement('footer');f.className='foot';
 f.innerHTML=`<div class="cols"><div><a class="rub big" href="tel:+380673299830">(067) 329-98-30</a><p>вул. Костянтинівська, 26, Київ<br>метро «Контрактова площа»</p></div>
 <div><p class="ttl">Кінотеатр</p><ul>${nav.map(([u,t])=>`<li><a href="${u}">${t}</a></li>`).join('')}</ul></div>
 <div><p class="ttl">Глядачам</p><ul><li><a href="adaptovani.html">Адаптовані покази</a></li><li><a href="znyzhky.html">Знижки</a></li><li><a href="sertyfikat.html">Сертифікат на кіно</a></li></ul></div>
 <div><p class="ttl">На зв’язку</p><ul><li><a href="https://www.facebook.com/zhovten/">Facebook</a></li><li><a href="https://instagram.com/zhovten.cinema">Instagram</a></li><li><a href="mailto:ms-kino@zhovten-kino.kyiv.ua">Email</a></li></ul></div></div>
 ${logo(15)}<div class="legal"><span>ТОВ «Кіноман», 2005–2026</span><span>Єдиний в Україні учасник Europa Cinemas</span><span>Концепт редизайну, не офіційний сайт. Квитки тут не продаються</span><span>Схема: дані © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a></span></div>`;
 document.body.append(f);
 // на головній щоразу, на внутрішніх лише коли прийшли ззовні
 if(here==='kadr.html'||!document.referrer.startsWith(location.origin))playLogo($('.head .lockup'));
 const fl=$('.foot .lockup');new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();playLogo(fl)}},{threshold:.4}).observe(fl);
})();
