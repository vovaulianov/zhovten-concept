// ---------- Перший екран ----------
// id, підпис, фокус кадру
const S=[['356451','Сьогодні о 19:50. «Золотий ведмідь» Берлінале, мова оригіналу.','50% 45%'],
['356738','Паоло Соррентіно. 29 грудня о 19:40, програма «Літо Соррентіно».','50% 62%'],
['357077','Крістіан Петцольд. Сьогодні о 20:30, мова оригіналу.','50% 70%'],
['356857','30 грудня о 12:20 та 2 січня о 19:00. Мова оригіналу.','50% 60%'],
['351077','Девід Лінч, 2001. Знову на великому екрані щодня.','50% 40%'],
['355599','Філіп Сотниченко. 29 грудня о 19:30, із лекцією.','50% 75%'],
['357223','29 грудня о 14:00. Мова оригіналу, українські субтитри.','50% 30%']];
const HOLD=6500;let cur=-1,timer,left=HOLD,since=0,paused=calm;
const holds=new Set(); // причини тимчасової паузи: наведення, фокус, екран поза видимістю
const hero=$('.hero'),thumbs=$('.thumbs');
thumbs.innerHTML=S.map(([id,,y])=>`<button aria-label="${FILMS[id].t}"><img ${still(FILMS[id],"120px")} alt="" style="object-position:${y}"><i></i></button>`).join('');
// заголовок сторінки один, решта назв у прихованих шарах
$('.now').innerHTML=S.map(([id,txt])=>`<div><h1>${FILMS[id].t}</h1><p>${txt}</p><a class="btn" href="${film(id)}">Обрати сеанс</a></div>`).join('');
const pics=S.map(([,,y])=>{const im=new Image();im.alt='';im.style.objectPosition=y;im.decoding='async';$('.pics').append(im);return im});
const load=k=>{const im=pics[k];if(im.src)return;const t=document.createElement('template');t.innerHTML=`<img ${still(FILMS[S[k][0]],'100vw')}>`;['sizes','srcset','src'].forEach(a=>{const v=t.content.firstChild.getAttribute(a);if(v)im.setAttribute(a,v)})};
function go(i){
 cur=(i+S.length)%S.length;const f=FILMS[S[cur][0]];
 [cur,(cur+1)%S.length].forEach(load);
 pics.forEach((p,k)=>p.classList.toggle('on',k===cur));theme(f.bg,f.fg);$('.pics').href=film(S[cur][0]);
 $$('.now>div').forEach((x,k)=>x.classList.toggle('on',k===cur));
 $$('button',thumbs).forEach((b,k)=>{b.setAttribute('aria-current',k===cur);b.classList.remove('run')});
 const b=thumbs.children[cur];thumbs.scrollTo({left:b.offsetLeft-thumbs.offsetWidth/2+b.offsetWidth/2,behavior:calm?'auto':'smooth'});
 left=HOLD;void b.offsetWidth;b.classList.add('run');tick();
}
function tick(){clearTimeout(timer);const stop=paused||holds.size>0;hero.classList.toggle('still',stop);if(!stop){since=performance.now();timer=setTimeout(()=>go(cur+1),left)}}
function hold(why,on){if(on===holds.has(why))return;if(on&&!holds.size&&!paused)left=Math.max(400,left-(performance.now()-since));on?holds.add(why):holds.delete(why);tick()}
$$('button',thumbs).forEach((b,i)=>b.onclick=()=>{paused=true;hero.classList.add('picked');go(i)}); // обрали фільм самі: більше не гортаємо
const dock=$('.dock');dock.onpointerenter=e=>e.pointerType==='mouse'&&hold('mouse',true);dock.onpointerleave=()=>hold('mouse',false);
hero.addEventListener('focusin',e=>hold('focus',e.target.matches(':focus-visible')));hero.addEventListener('focusout',()=>hold('focus',false));
document.addEventListener('visibilitychange',()=>hold('tab',document.hidden));
new IntersectionObserver(e=>hold('view',!e[0].isIntersecting),{threshold:.25}).observe(hero);
go(0);

// ---------- Сеанси ----------
sessions($('#seansy'));

// ---------- Програми ----------
const EV=[['21','353857'],['22','354310'],['23','353857'],['24','356644'],['25','354310'],['26','356712'],['27','356644']];
$('.french ol').innerHTML=EV.map(([d,id])=>`<li><a href="${film(id)}"><span class="rub">${d}</span><span>${FILMS[id].t}</span></a></li>`).join('');
$('.lect image').setAttribute('href',TM+'w1920_and_h1080_bestv2'+FILMS['355599'].img);$('.sorr img').outerHTML=`<img loading="lazy" ${still(FILMS['356738'],'(max-width:900px) 100vw, 60vw')} alt="Кадр із фільму «Благодать»">`;

// лектор малює по кадру, коли картка з’являється
new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();if(calm)return;let t=200;$$('.lect path').forEach(p=>{const l=p.getTotalLength();p.animate([{strokeDasharray:`${l} ${l}`,strokeDashoffset:l},{strokeDasharray:`${l} ${l}`,strokeDashoffset:0}],{duration:l*1.7,delay:t,fill:'backwards',easing:'ease-in-out'});t+=l*1.7+120})},{threshold:.5}).observe($('.lect'));
if(location.hash)requestAnimationFrame(()=>$(location.hash)?.scrollIntoView());
