// Вибір місць і купівля. УМОВНІ ДАНІ, замінити справжніми: плани зал, єдина ціна, зайняті місця, пробний промокод
// Кількість місць у залах близька до справжньої: найбільше вільних, що було видно в даних сайту
const PLAN={1:[18,20,22,22,22,...Array(12).fill(24),22],2:[14,16,18,18,18,18,18,18,20,20,20],3:[9,9,9,9,9,10],4:[8,8,8,8,8,8],5:[6,6,7,7,7],6:[6,6,6,6]};
const P=220,CODE='KINO60',MAX=6; // 220 грн: ціна на сеанс 07.01 о 14:30 зі сторінки оплати теперішнього сайту

const q=new URLSearchParams(location.search),id=FILMS[q.get('id')]?q.get('id'):'356451',f=FILMS[id];
const [qd,qt]=(q.get('s')||'').split('_'),[D,T,K,H]=f.s.find(s=>s[0]===qd&&s[1]===qt)||f.s[0],rows=PLAN[H];
const when=`${day(D)} ${mon(D)} о ${T}, зал ${HALLS[H]}`,grn=n=>n+' грн';
const tickets=n=>`${n} ${n===1?'квиток':n<5?'квитки':'квитків'}`;
let mine=[],cert=false,step=1;

theme(f.bg,f.fg);document.title=`${f.t}: квитки. Кінотеатр «Жовтень»`;
$('.order h1').innerHTML=`<a href="${film(id)}&s=${D}_${T}">${f.t}</a>`;$('.when').textContent=`${when}, ${LANG[K]}`;

// ---------- Схема ----------
// зайняті місця однакові для того самого сеансу: просте псевдовипадкове число з рядка
let seed=[...id+D+T].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const cols=Math.max(...rows),box=$('.seats');box.style.setProperty('--cols',cols);box.style.setProperty('--g',cols>14?'5px':'9px');box.style.setProperty('--rows',rows.length);
box.innerHTML=rows.map((n,r)=>{
 let run=0;const near=1-Math.abs(r/(rows.length-1)-.65);
 return `<div class="line"><span>${r+1}</span><div>${Array.from({length:n},(_,i)=>{
  if(!run&&rnd()<.16*near)run=1+Math.floor(rnd()*3);const busy=run>0;if(busy)run--;
  const label=`Ряд ${r+1}, місце ${i+1}`;
  return `<button type="button" class="seat" data-r="${r}" data-i="${i}" tabindex="-1" ${busy?`aria-disabled="true" aria-label="${label}, зайняте"`:`aria-pressed="false" aria-label="${label}, ${grn(P)}"`}>${i+1}</button>`}).join('')}</div><span>${r+1}</span></div>`}).join('');
const seat=(r,i)=>$(`.seat[data-r="${r}"][data-i="${i}"]`);
const rove=b=>{$$('.seat[tabindex="0"]').forEach(x=>x.tabIndex=-1);b.tabIndex=0};
rove(seat(Math.floor(rows.length*.6),Math.floor(rows[Math.floor(rows.length*.6)]/2)));
box.onclick=e=>{const b=e.target.closest('.seat');if(!b)return;rove(b);if(b.getAttribute('aria-disabled'))return;
 const r=+b.dataset.r,i=+b.dataset.i,k=mine.findIndex(m=>m.r===r&&m.i===i);
 if(k>=0)mine.splice(k,1);else{if(mine.length===MAX){note('Не більше шести місць','Для більшої компанії телефонуйте адміністратору: (067) 247-59-73.');return}mine.push({r,i})}
 mine.sort((a,b)=>a.r-b.r||a.i-b.i);draw()};
// зі стрілками залою можна ходити, як таблицею
box.onkeydown=e=>{const v={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key],b=e.target.closest('.seat');if(!v||!b)return;e.preventDefault();
 const r=+b.dataset.r,i=+b.dataset.i,nr=Math.min(rows.length-1,Math.max(0,r+v[0])),shift=v[0]?Math.round((rows[nr]-rows[r])/2):0,ni=Math.min(rows[nr]-1,Math.max(0,i+v[1]+shift)),t=seat(nr,ni);rove(t);t.focus()};
const rb=$('.rowsbox'),centre=()=>rb.scrollLeft=(rb.scrollWidth-rb.clientWidth)/2;centre();document.fonts.ready.then(centre);

// ---------- Замовлення ----------
const total=()=>Math.max(0,mine.length-(cert?1:0))*P;
function draw(){
 $$('.seat[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed',mine.some(m=>m.r===+b.dataset.r&&m.i===+b.dataset.i)));
 $('.picked').innerHTML=mine.map((m,k)=>`<li><span>Ряд ${m.r+1}, місце ${m.i+1}</span>${step===1?`<button type="button" data-k="${k}" aria-label="Прибрати ряд ${m.r+1}, місце ${m.i+1}">прибрати</button>`:`<span>${grn(P)}</span>`}</li>`).join('')+(cert&&step>1?`<li><span>Сертифікат</span><span>–${grn(P)}</span></li>`:'');
 $$('.picked button').forEach(b=>b.onclick=()=>{mine.splice(+b.dataset.k,1);draw();($('.picked button')||$('.seat[tabindex="0"]')).focus()});
 const any=mine.length>0;$('.sum').hidden=!any;$('.sum').textContent=(step===3?'Сплачено ':'')+grn(total());$('.next').hidden=!any||step!==1;$('.hint').hidden=any;
 $('.go').textContent=total()?`Оплатити ${grn(total())}`:'Отримати квитки';
}
$('.next').onclick=()=>to(2,true);$('.back').onclick=()=>history.back();

// ---------- Оплата ----------
const mail=$('#mail'),code=$('#code'),say=(el,t)=>{el.textContent=t};
const applyCode=()=>{const v=code.value.trim().toUpperCase();cert=v===CODE;say($('#code-e'),!v?'Введіть код із чека або сертифіката.':cert?'Код прийнято, один квиток безкоштовний.':'Такого коду немає. Перевірте літери й цифри або зателефонуйте: (067) 247-59-73.');draw()};
$('.promo .btn').onclick=applyCode;code.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();applyCode()}};
mail.oninput=()=>{say($('#mail-e'),'');mail.removeAttribute('aria-invalid')};
$('.pay').onsubmit=e=>{e.preventDefault();if(!mail.value.trim()||!mail.checkValidity()){say($('#mail-e'),'Введіть адресу повністю, наприклад name@example.com.');mail.setAttribute('aria-invalid','true');mail.focus();return}to(3,true)};

// ---------- Квитки ----------
function finish(){
 $('.save').textContent=mine.length>1?'Зберегти квитки':'Зберегти квиток';
 $('.done .lead').textContent=`${tickets(mine.length)} на «${f.t}». У справжньому сервісі лист прийшов би на ${mail.value.trim()}. Це зразок: гроші не списано, місця не заброньовано.`;
 $('.tks').innerHTML=mine.map(m=>`<article class="tk"><div>${logo(28)}<div><h3>${f.t}</h3><p>${when}</p><p>Зразок, не дійсний для входу</p></div></div><div><dl><dt>Ряд</dt><dd class="rub">${m.r+1}</dd><dt>Місце</dt><dd class="rub">${m.i+1}</dd></dl></div></article>`).join('');
 if(!calm)$$('.tk').forEach((t,k)=>t.animate([{clipPath:'inset(0 0 100% 0)',transform:'translateY(-24px)'},{clipPath:'inset(0)',transform:'none'}],{duration:620,delay:k*110,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'}));
}
// Квитки одним зображенням: ті самі шрифти, логотип і відрив, що й на екрані
async function ticketImage(){
 await Promise.all(['450 30px Terykon','600 30px Terykon'].map(x=>document.fonts.load(x,'Жовтень 0')));
 const W=1400,H=440,G=24,M=40,c=document.createElement('canvas'),x=c.getContext('2d');c.width=W+2*M;c.height=mine.length*(H+G)-G+2*M;
 x.fillStyle=f.bg;x.fillRect(0,0,c.width,c.height);
 const svg=$('.tk .lockup').cloneNode(true);svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.style.color=f.bg;const vb=svg.viewBox.baseVal,lw=430,lh=lw*vb.height/vb.width;svg.setAttribute('width',lw*2);svg.setAttribute('height',lh*2);
 const im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));await im.decode();
 mine.forEach((m,k)=>{const X=M,Y=M+k*(H+G),cut=X+W*.7;
  x.fillStyle=f.fg;x.fillRect(X,Y,W,H);x.fillStyle=f.bg;[Y,Y+H].forEach(y=>{x.beginPath();x.arc(cut,y,28,0,7);x.fill()});
  x.strokeStyle=f.bg;x.lineWidth=4;x.setLineDash([14,12]);x.beginPath();x.moveTo(cut,Y+48);x.lineTo(cut,Y+H-48);x.stroke();
  x.drawImage(im,X+48,Y+44,lw,lh);
  // назва вміщується: зменшуємо кегль, а тоді ділимо на два рядки
  const max=W*.7-110,fit=(t,s)=>{x.font=`900 ${s}px Terykon`;return x.measureText(t).width<=max};let s=72,L=[f.t];while(s>46&&!fit(f.t,s))s-=2;
  if(!fit(f.t,s)){const w=f.t.split(' ');let a='';while(w.length&&fit((a+' '+w[0]).trim(),s))a=(a+' '+w.shift()).trim();if(a)L=[a,w.join(' ')];while(s>24&&!L.every(t=>fit(t,s)))s-=2}
  fit('',s);L.forEach((t,i)=>x.fillText(t,X+48,Y+H-136-(L.length-1-i)*s*1.08));
  x.font='450 30px Terykon';x.fillText(when,X+48,Y+H-86);x.fillText('Зразок, не дійсний для входу',X+48,Y+H-46);
  [['Ряд',m.r+1,60],['Місце',m.i+1,236]].forEach(([t,n,y])=>{x.font='600 30px Terykon';x.fillText(t,cut+48,Y+y+14);x.font='900 118px Terykon';x.fillText(n,cut+48,Y+y+122)});
 });
 return new Promise(r=>c.toBlob(r,'image/png'));
}
$('.save').onclick=async()=>{const b=$('.save');b.disabled=true;try{const u=URL.createObjectURL(await ticketImage()),a=document.createElement('a');a.href=u;a.download=`zhovten-${D}-${T.replace(':','-')}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(u),4000)}catch{note('Не вдалося зберегти','Спробуйте ще раз або зробіть знімок екрана.')}b.disabled=false};
// Кроки живуть в історії браузера, тож «Назад» працює як очікують
function to(n,push){
 if(n>1&&!mine.length)n=1;if(step===3&&n===2){mine=[];cert=false;n=1} // після купівлі назад до порожньої схеми
 step=n;if(push)history.pushState({n},'');
 $('.buy').className='buy s'+n;$('.map').hidden=n!==1;$('.pay').hidden=n!==2;$('.done').hidden=n!==3;draw();if(n===3)finish();if(n===1)centre();
 scrollTo(0,0);if(n>1)$(n===2?'.pay h2':'.done h2').focus({preventScroll:true});
}
history.replaceState({n:1},'');addEventListener('popstate',e=>to(e.state?.n||1));draw();
