'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),motion=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width:960px)'),topbar=$('header'),menu=$('#menu'),dialog=$('#modal'),film=$('#movie'),video=$('video');
const link='<i class="arr"></i>',num=n=>n.toLocaleString('ru-RU').replace(/(\d)(?=(\d{3})+$)/g,'$1 ');
const cafes=['Садовая, 8','Мира, 12'],replies=['Ждали завтрак полчаса.','Кофе принесли холодным.'],maps=['Яндекс Карты','2ГИС','Zoon'];
const industries=[
 ['Кафе','Вместе со счётом','Поставьте табличку на стол. Гость сможет написать о визите, пока ждёт расчёта.','Как прошёл визит?',69],
 ['Салон','У зеркала мастера','Попросите оценить стрижку, когда клиент увидит результат.','Как вам стрижка?',65],
 ['Клиника','На стойке регистрации','После приёма спросите, удобно ли было записаться. Медицинские данные для этого не нужны.','Как прошла запись?',67],
 ['Автосервис','При выдаче ключей','Предложите оценить, насколько понятно мастер объяснил работу и стоимость.','Как вам сервис?',66],
 ['Отель','При выезде','Пока гость возвращает ключ, предложите рассказать, как прошла поездка.','Как вам проживание?',66]
];
const questions=[
 ['У меня одно заведение. Мне подойдёт?','Да. Начните с QR-кода для одного адреса. Проверьте, где гостю удобнее его заметить — у кассы, на столе или вместе с заказом.'],
 ['Гостю нужно устанавливать приложение?','Страница REVMAP открывается в браузере по QR-коду или ссылке. Для публикации отзыва площадка может попросить войти в аккаунт.'],
 ['Кто увидит сообщение в кафе?','Его получает команда заведения. На картах такое сообщение не появляется. Получателей и способ связи согласуйте при подключении.'],
 ['Переход на карты считается отзывом?','Нет. REVMAP учитывает нажатие на ссылку. Публикация и модерация отзыва происходят на выбранной площадке.'],
 ['Можно посмотреть отчёт до подключения?','Да. В демо доступны два кафе и две недели. Все цифры учебные. Ваши сообщения остаются в этой вкладке до обновления страницы.'],
 ['Что понадобится для заявки?','На сайте REVMAP укажите имя, телефон, название бизнеса и город. Для настройки подготовьте адреса и ссылки на карточки ваших заведений.']
];
function toggle(v){topbar.classList.toggle('open',v);menu.setAttribute('aria-expanded',v)}
menu.onclick=()=>toggle(!topbar.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
function go(id,instant=false){toggle(false);$(id).scrollIntoView({behavior:instant||motion.matches?'instant':'smooth',block:'start'})}
let raf=0;
function scrollFX(){raf=0;topbar.classList.toggle('scrolled',scrollY>22);if(scrollY<innerHeight*1.6){$('.town').style.setProperty('--shift',!motion.matches&&!mobile.matches?(scrollY*.105)+'px':'0px')}}
addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(scrollFX)},{passive:true});scrollFX();
function enter(el){el.classList.remove('appear');void el.offsetWidth;el.classList.add('appear')}
const weeks=[
 [[ [2,3,6,26,47],11,37,'В сообщениях трижды упомянули долгое ожидание завтрака. Стоит проверить утреннюю смену.'],[[0,1,2,14,90],8,29,'Гости хвалят бариста. В одном сообщении пожаловались на остывший кофе.']],
 [[ [1,1,4,16,52],7,32,'В двух сообщениях попросили добавить больше мест у окна.'],[[1,1,2,10,69],9,33,'Два гостя попросили добавить безлактозное молоко.']]
];
const records=[[],[]],week=$('#week');
let selected=0,branch=0,rating=0,draft='',step='guest',place=0;
function stats(i,w=+week.value){
 const [hist,m,k,reason]=weeks[w][i],b=hist.slice(),visits=w===0?records[i]:[];
 for(const visit of visits)if(visit.stars)b[visit.stars-1]++;
 const n=b.reduce((a,v)=>a+v,0),avg=(b.reduce((a,v,j)=>a+v*(j+1),0)/n).toFixed(1).replace('.',',');
 return {n,avg,b,reason,letters:m+visits.filter(v=>v.text).length,clicks:k+visits.filter(v=>v.map).length,last:visits.at(-1)};
}
function change(i){
 const a=stats(i,0),b=stats(i,1);
 const n=Math.round(10*(Number(a.avg.replace(',','.'))-Number(b.avg.replace(',','.'))))/10;
 return '1–7 дек. · '+b.avg+' → 8–14 дек. · '+a.avg+' ('+(n>0?'+':'')+n.toFixed(1).replace('.',',')+')'
}
function report(){
 const d=stats(branch);
 $('#branches').innerHTML=cafes.map((c,i)=>{const x=stats(i);return '<button class="branch" data-branch="'+i+'" aria-pressed="'+(branch===i)+'"><strong>'+c+'<span>'+x.avg+' ★</span></strong><small>Оценки '+x.n+' · Сообщения '+x.letters+' · Переходы '+x.clicks+'</small></button>'}).join('');
 $('#graphHead').innerHTML='<b>'+cafes[branch]+'</b> · Распределение оценок';
 $('#bars').innerHTML=d.b.map((n,i)=>'<div class="col">'+n+'<i style="height:'+Math.max(.05,n*6.6/Math.max(...d.b))+'rem;animation-delay:'+i*50+'ms"></i>'+(i+1)+' ★</div>').join('');
 const impact=$('#impact');impact.hidden=!d.last;
 impact.textContent=d.last?'Ваш визит · '+cafes[branch]+' · '+(d.last.stars?' +1 оценка ('+d.last.stars+' из 5) · ':'')+(d.last.text?'+1 сообщение':'+1 переход в '+d.last.map):'';
 $('#insight').innerHTML='<b>'+change(branch)+'</b><p>'+d.reason+'</p>';
 const arrow=stats(0,0),prior=stats(0,1);
 const decline=Number(arrow.avg.replace(',','.'))<Number(prior.avg.replace(',','.'));
 $('#report h2').innerHTML=decline?'Где упали<br>оценки гостей?':'Как менялись<br>оценки гостей?';
}
week.onchange=report;
$('#branches').onclick=e=>{const b=e.target.closest('[data-branch]');if(b){branch=+b.dataset.branch;report();$('[data-branch="'+branch+'"]').focus({preventScroll:true})}};
function stars(){return '<div class="stars" role="group" aria-label="Ваша оценка">'+[1,2,3,4,5].map(n=>'<button aria-label="'+n+' из 5" data-star="'+n+'" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8 15.2 8.4 22.5 9.4 17.2 14.6 18.5 22 12 18.4 5.5 22 6.8 14.6 1.5 9.4 8.8 8.4Z"/></svg></button>').join('')+'</div>'}
function rate(root,n){root.querySelectorAll('[data-star]').forEach((b,i)=>{b.setAttribute('aria-pressed',n===i+1);b.classList.toggle('on',n>i)})}
const stage=$('#stage'),addr=()=>cafes[selected]+' · Стол '+(selected?3:7),score=()=>rating?rating+' из 5':'Без оценки';
function render(s='guest'){
 step=s;const manager=s==='manager';
 $('.demoRight').classList.toggle('manager',manager);
 $('#role').textContent=manager?'Демо · Управляющий':'Демо · Гость';
 $('#table').src='media/table'+selected+'.webp';
 all('[data-cafe]').forEach((b,i)=>b.setAttribute('aria-pressed',i===selected));
 let html='<p class="micro">'+addr()+(s==='guest'?'':' · '+score())+'</p>';
 const back='<button class="link" data-return>К оценке</button>';
 if(s==='guest')html+='<h2>Как прошёл визит?</h2><p>Оцените визит и выберите, куда написать. Дальше вы увидите результат в отчёте управляющего.</p>'+stars()+'<div class="actions"><button class="btn outline" data-write>Написать в кафе</button><button class="btn outline" data-maps>Отзыв на картах</button></div><p class="micro">Оценка по желанию. В демо ничего не публикуется.</p><button class="example" data-quick><span>Попробовать с примером</span><strong>«'+replies[selected].slice(0,-1)+'»</strong>'+link+'</button>';
 if(s==='write')html+='<h2>Что запомнилось?</h2><p>Пример личного сообщения для команды кафе.</p><button class="link" data-fill>Вставить пример</button><textarea aria-label="Сообщение в кафе" maxlength="180" placeholder="Расскажите о визите"></textarea><span class="micro">Не указывайте личные данные.</span><div class="actions"><button class="btn" data-submit disabled>Отправить в демо '+link+'</button>'+back+'</div>';
 if(s==='maps')html+='<h2>Куда перейти?</h2><p>В демо покажем, как управляющий увидит переход. Сайт площадки не откроется.</p><div class="options">'+maps.map((m,i)=>'<button data-to="'+i+'">'+m+link+'</button>').join('')+'</div>'+back;
 if(manager){
 const v=records[selected].at(-1);
 const response=v.text===replies[selected]?(selected?'Можно уточнить у бариста, сколько времени проходит от приготовления до подачи.':'Управляющий может сверить время заказа на кухне и обсудить утреннюю смену.'):'Управляющий видит, из какого кафе пришло сообщение, и может обсудить его со сменой.';
 html+='<h2>'+(v.text?'Сообщение в кафе':'Переход на карты')+'</h2>'+(v.text?'<blockquote></blockquote><p>'+response+'</p>':'<blockquote>'+v.map+'</blockquote><p>В отчёте появился один переход. Публикацию отзыва это не подтверждает.</p>')+'<div class="actions"><button data-results class="btn">Сравнить два кафе '+link+'</button></div><span class="micro">Учебный пример · '+(v.text?'+1 сообщение':'+1 переход')+(rating?' · +1 оценка':'')+'</span>';
 }
 stage.innerHTML=html;
 if(s==='guest'){rate(stage,rating);if(draft)stage.querySelector('[data-quick]').hidden=true}
 if(s==='write'){const field=stage.querySelector('textarea');field.value=draft;field.oninput=()=>{draft=field.value;$('[data-submit]').disabled=!draft.trim()};field.oninput()}
 if(stage.querySelector('blockquote')&&manager&&records[selected].at(-1).text)stage.querySelector('blockquote').textContent='«'+records[selected].at(-1).text+'»';
 enter(stage);
}
const drafts=[null,null];
function startCafe(i,reset=false){
 if(!reset)drafts[selected]=step==='manager'?null:{rating,draft};
 selected=i;branch=i;report();heroSelect(i);rating=drafts[i]?.rating||0;draft=drafts[i]?.draft||'';render()
}
function commit(map){
 const original=stage.querySelector('textarea')?.getBoundingClientRect();

 if(step==='manager'||(!map&&!draft.trim()))return;
 records[selected].push({stars:rating,text:map?'':draft.trim(),map});branch=selected;week.value='0';report();render('manager');
 const quote=stage.querySelector('blockquote');
 if(quote&&original&&!motion.matches){
 const box=quote.getBoundingClientRect();
 quote.animate([{transform:'translateY('+(original.top-box.top)+'px) scale(.65)',opacity:.35},{transform:'translateY(0) scale(1)',opacity:1}],{duration:680,easing:'cubic-bezier(.19,1,.22,1)'})
 }
}
stage.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;const a=b.dataset;
 if(a.star){rating=rating===+a.star?0:+a.star;rate(stage,rating);return}
 if('quick' in a){draft=replies[selected];render('write')}
 if('write' in a)render('write');
 if('maps' in a)render('maps');
 if('return' in a)render();
 if('fill' in a){const field=$('textarea');field.value=replies[selected];field.oninput();field.focus();return}
 if('submit' in a)commit('');
 if('to' in a)commit(maps[+a.to]);
 if('results' in a){week.value='0';branch=selected;report();go('#report');return}
 const title=stage.querySelector('h2');title.tabIndex=-1;title.focus({preventScroll:true});
 if(mobile.matches)go('.demoRight');
};
$('[data-reset]').onclick=()=>{records.forEach(a=>a.length=0);drafts.fill(null);week.value='0';branch=selected;report();startCafe(selected,true)};
all('[data-cafe]').forEach(b=>b.onclick=()=>{if(+b.dataset.cafe!==selected){startCafe(+b.dataset.cafe);enter($('#table'))}});
$('#tryOther').onclick=()=>{startCafe(1-branch);go('#demo')};
let closing=false,filmTimer;
function finishFlight(){
 if(closing||!film.open)return;
 closing=true;
 go('#demo',true);
 requestAnimationFrame(()=>{
  if(!film.open)return;
  const rect=$('.photo').getBoundingClientRect(),w=innerWidth,h=innerHeight;
  const to='inset('+rect.top+'px '+Math.max(0,w-rect.right)+'px '+Math.max(0,h-rect.bottom)+'px '+rect.left+'px)';
  const into={duration:720,easing:'cubic-bezier(.62,.01,.17,1)',fill:'forwards'};
  film.classList.add('landing');
  film.animate([{clipPath:'inset(0px 0px 0px 0px)'},{clipPath:to}],into);
  const anim=video.animate([{width:w+'px',height:h+'px',transform:'translate(0,0)',objectPosition:'68% 50%'},{width:rect.width+'px',height:rect.height+'px',transform:'translate('+rect.left+'px,'+rect.top+'px)',objectPosition:getComputedStyle($('#table')).objectPosition}],into);
  anim.onfinish=endFilm
 })
}
function endFilm(){
 if(!film.open)return;clearTimeout(filmTimer);video.pause();film.close();closing=false;film.classList.remove('landing');[...film.getAnimations(),...video.getAnimations()].forEach(a=>a.cancel());go('#demo',true);enter(stage)
}
function heroSelect(i){
 all('[data-pick-cafe]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pickCafe===i));
 all('[data-play]').forEach(b=>b.dataset.play=String(i));
 $('#visitor strong').textContent='«'+replies[i].slice(0,-1)+'»';enter($('#visitor'));
 $('.target').setAttribute('aria-label','Демо · '+cafes[i])
}
all('[data-pick-cafe]').forEach(b=>b.onclick=()=>{
 const i=+b.dataset.pickCafe;
 if(i!==selected)startCafe(i);
 branch=i;report()
});
const city=$('.fullCity');
if(city.decode)city.decode().then(()=>city.classList.add('ready')).catch(()=>{});else city.onload=()=>city.classList.add('ready');
function play(i){
 if(film.open)return;
 startCafe(i);if(motion.matches||navigator.connection?.saveData){go('#demo');return}
 video.style.setProperty('--x','50%');video.src='media/'+(i?'mira':'sadovaya')+'.mp4';
 film.showModal();
 film.animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease-out'});
 video.animate([{transform:'translateX('+(!mobile.matches?'21%':'0')+') scale(1.08)'},{transform:'translateX(0) scale(1)'}],{duration:740,easing:'cubic-bezier(.25,.8,.22,1)'});
 filmTimer=setTimeout(()=>{if(video.currentTime<0.2)endFilm()},5500);
 video.play().catch(endFilm);
 function pan(){if(!film.open)return;const f=Math.min(1,Math.max(0,(video.currentTime-2.65)/2.2));video.style.setProperty('--x',(50+18*f*f*(3-2*f))+'%');requestAnimationFrame(pan)}pan();
}
video.onended=finishFlight;video.onerror=$('#skip').onclick=endFilm;
film.oncancel=e=>{e.preventDefault();endFilm()};
all('[data-play]').forEach(b=>b.onclick=()=>play(+b.dataset.play));
$('[data-replay]').onclick=()=>play(selected);
render();report();

let placeTouched=false;
const tabs=$('#industry'),shots=$('#shots');
tabs.innerHTML=industries.map((v,i)=>'<button data-place="'+i+'" class="pill">'+v[0]+'</button>').join('');
shots.innerHTML=industries.map(([title,,,,pos],i)=>'<img loading="lazy" decoding="async" src="media/'+(i?'industry'+i:'table0')+'.webp" alt="'+title+' · Размещение таблички с QR-кодом" style="--focus:'+pos+'%">').join('');
function choosePlace(i,user=true){
 if(user)placeTouched=true;
 place=(i+industries.length)%industries.length;
 const [,title,desc]=industries[place];
 all('#shots img').forEach((img,k)=>{img.classList.toggle('active',k===place);img.setAttribute('aria-hidden',k!==place);if(k===place&&scrollY>0)img.loading='eager'});
 all('[data-place]').forEach((btn,k)=>{btn.setAttribute('aria-pressed',k===place);if(place===k)tabs.scrollTo({left:btn.offsetLeft-tabs.clientWidth/2+btn.clientWidth/2,behavior:motion.matches?'instant':'smooth'})});
 $('#counter').textContent='0'+(place+1)+' / 05';
 $('#sceneText').innerHTML='<h3>'+title+'</h3><p>'+desc+'</p>';enter($('#sceneText'))
}
tabs.onclick=e=>{if(e.target.dataset.place)choosePlace(+e.target.dataset.place)};
all('[data-dir]').forEach(b=>b.onclick=()=>choosePlace(place+Number(b.dataset.dir)));
let touch;
$('.gallery').addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
$('.gallery').addEventListener('touchend',e=>{if(!touch)return;let dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)choosePlace(place-Math.sign(dx));touch=null},{passive:true});
choosePlace(0,false);
const box=$('#content');
function modal(eye,title,html){
 box.innerHTML='<div class="type">'+eye+'</div><h2 id="modalTitle" tabindex="-1">'+title+'</h2>'+html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;$('#modalTitle').focus({preventScroll:true});enter(box);
}
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
function sample(data={s:0,body:""}){
 if(!place){startCafe(0);go('#demo');return}
 const [label,,,question]=industries[place];
 let s=data.s;
 modal(label+' · Демо',question,stars()+'<p class="micro">Выберите канал связи. Ничего не отправляется.</p><div class="options"><button id="direct">Написать лично '+link+'</button><button id="public">Отзыв на картах '+link+'</button></div>');
 rate(box,s);all('#content [data-star]').forEach(b=>b.onclick=()=>{s=s===+b.dataset.star?0:+b.dataset.star;data.s=s;rate(box,s)});
 function result(t){modal(label+' · '+(s?s+' из 5':'Без оценки'),t,'<p>В демо ничего не публикуется. Для своего бизнеса можно выбрать другой вопрос и площадки.</p><div class="actions"><button data-pick class="btn">Составить план запуска</button><button class="link" data-again>Повторить</button></div>');$('[data-again]').onclick=()=>sample();$('[data-pick]').onclick=()=>begin(0,place,1)}
 $('#direct').onclick=()=>{modal(label+' · Демо','Напишите команде','<textarea aria-label="Ваше сообщение" placeholder="Без личных данных" maxlength="180"></textarea><div class="actions"><button class="btn" disabled id="letter">Отправить в демо</button><button class="link" id="again">Назад</button></div>');const field=$('#content textarea');field.value=data.body;field.oninput=()=>{data.body=field.value;$('#letter').disabled=!data.body.trim()};field.oninput();$('#letter').onclick=()=>result('Сообщение увидит команда заведения');$('#again').onclick=()=>sample(data)};
 $('#public').onclick=()=>{modal(label+' · Демо','Выберите площадку',options(maps)+'<button class="link" id="again">Назад</button>');optionsClick(i=>result('Переход на '+maps[i]));$('#again').onclick=()=>sample(data)}
}
$('#sample').onclick=()=>sample();
const count=$('#count'),range=$('#range'),calc=$('#estimate');
const goals=['Собирать отзывы гостей','Сравнивать филиалы','Вести клиентов агентства'];
const labels=industries.map(x=>x[0]).concat('Другой бизнес');
let amount=1,configured=false,plan={place:null,goal:null},draftPlan=null;
function tariff(n){
 const multi=n>5,base=n===1?3000:multi?10000:5000;
 return {name:n===1?'Старт':multi?'Сеть':'Бизнес',cost:(multi?'от ':'')+num(base)+' ₽',unit:num(Math.round(base/n))+' ₽',details:n===1?'Одна точка. Страница заведения, QR-код и базовая статистика.':multi?'Включает сопровождение сети. Стоимость зависит от числа адресов и состава работ. Итог уточнит команда.':'До пяти адресов, оформление страницы под ваш бренд и аналитика по филиалам.'}
}
function advice(n,g){
 if(g===2)return 'Согласуйте с первым клиентом площадки и дату разбора отчёта. Условия работы с несколькими компаниями обсуждаются отдельно.';
 if(g===1)return n>1?'Сравните оценки филиалов за одну неделю. Проверьте, сколько ответов собрал каждый адрес.':'Пока у вас один адрес, сравните две недели. Сравнение филиалов появится в плане после добавления второго адреса.';
 return 'Подготовьте ссылки на карточки заведения и выберите, кто будет разбирать сообщения гостей.'
}
function recap(){
 const contact=$('#connect'),visual=plan.place>0&&plan.place<industries.length;
 contact.classList.toggle('chosen',visual);
 if(visual)contact.style.setProperty('--scene','url("media/industry'+plan.place+'.webp")');
 else contact.style.removeProperty('--scene');
 const ag=plan.goal===2,t=tariff(amount),placeName=labels[plan.place],point=amount===1?'1 адрес':num(amount)+' '+(amount%10===1&&amount%100!==11?'адрес':amount%10>=2&&amount%10<=4&&!(amount%100>=12&&amount%100<=14)?'адреса':'адресов');
 $('#connect h2').textContent=ag?'Начнём с первого клиента?':configured&&amount>1?'Подключим ваши филиалы?':'Начнём с одного адреса?';
 $('#recap').textContent=configured?[(ag?'Пилот для агентства':''),placeName,point].filter(Boolean).join(' · ')+'\n'+t.name+' — '+t.cost+' в месяц':'Обсудите с командой, где предложить QR-код гостям и как получать их сообщения.';
 $('#copyPlan').hidden=!configured;$('#copyStatus').textContent='';
 const info=$('#briefPlan');info.hidden=!configured;
 info.textContent=ag?'Расчёт для одной компании. Условия агентства согласуются отдельно.':plan.goal===1&&amount===1?'Для одного адреса сравните показатели по неделям.':plan.goal!==null?advice(amount,plan.goal):t.details;
 $('#adjust').textContent=configured?'Изменить план':'Подобрать план';
}
$('#copyPlan').onclick=async()=>{
 const text=['REVMAP',$('#recap').innerText,$('#briefPlan').innerText,industries[plan.place]?.[2], 'https://revmap.ru/#lead'].filter(Boolean).join('\n');
 try{await navigator.clipboard.writeText(text);$('#copyStatus').textContent='План скопирован'}catch{
 modal('Ваш план','Сохраните для разговора','<textarea aria-label="План подключения" rows="7" readonly></textarea>');const field=$('#content textarea');field.value=text;field.select()
 }
};
function quote(n,user=true,sliding=false){
 if(user)configured=true;
 amount=n;count.value=n;count.setAttribute('aria-invalid','false');
 const hi=sliding?Number(range.max):(n>50?1000:50);
 range.max=hi;range.value=n;range.setAttribute('aria-valuetext',String(n));range.style.setProperty('--at',(n-1)/(hi-1)*100+'%');
 all('[data-sign]').forEach(b=>b.disabled=n===1&&b.dataset.sign==='-1'||n===1000&&b.dataset.sign==='1');
 all('[data-count]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.count===n));
 const t=tariff(n);
 const last=calc.querySelector('h3')?.textContent;
 calc.innerHTML='<h3>'+t.name+'</h3><strong>'+t.cost+'<small> / мес.</small></strong><p>'+(n>1&&n<=5?'В среднем '+t.unit+' за адрес. ':'')+t.details+'</p>';
 if(last&&last!==t.name)enter(calc);
 $('#limit').textContent='Введите от 1 до 1 000 адресов. Ползунок до '+num(hi)+'.';
 $('#cost .actions').hidden=false;recap()
}
function readCount(){
 if(!count.validity.valid||!count.value||!/^[0-9]+$/.test(count.value)){
  count.setAttribute('aria-invalid','true');
  $('#limit').textContent='Введите целое число от 1 до 1 000.';
  calc.innerHTML='<h3>Уточните число адресов</h3><p>Выберите готовый вариант или исправьте число.</p>';
  $('#cost .actions').hidden=true;all('[data-sign]').forEach(b=>b.disabled=false);all('[data-count]').forEach(b=>b.setAttribute('aria-pressed','false'));return;
 }
 quote(+count.value)
}
$('#presets').innerHTML=[1,2,5,10,50].map(n=>'<button class="pill" data-count="'+n+'">'+n+'</button>').join('');
all('[data-count]').forEach(b=>b.onclick=()=>quote(Number(b.dataset.count)));
all('[data-sign]').forEach(b=>b.onclick=()=>quote(Math.min(1000,Math.max(1,amount+Number(b.dataset.sign)))));
count.oninput=readCount;
count.onkeydown=e=>{if(e.key==='Enter')count.blur()};
range.oninput=()=>quote(+range.value,true,true);
quote(1,false);
$('#toLead').onclick=()=>{configured=true;if(placeTouched){plan.place=place;placeTouched=false}recap()};
function options(items,active=-1){return '<div class="options">'+items.map((v,i)=>'<button data-option="'+i+'" aria-pressed="'+(i===active)+'">'+v+link+'</button>').join('')+'</div>'}
function optionsClick(cb){all('[data-option]').forEach(b=>b.onclick=()=>cb(+b.dataset.option))}
function begin(goal=plan.goal,industry=placeTouched?place:plan.place,step=0){
 draftPlan={goal,place:industry,count:amount};quiz(step)
}
function quiz(i){
 const d=draftPlan,back='<button id="back" class="link">Назад</button>';
 if(i===0){
 modal('План запуска · 1 из 3','Что вы хотите сделать?',options(goals,d.goal));
 optionsClick(k=>{d.goal=k;quiz(1)})
 }
 if(i===1){
 modal('План запуска · 2 из 3',d.goal===2?'Кого подключим первым?':'Что у вас за бизнес?',options(labels,d.place)+back);
 optionsClick(k=>{d.place=k;quiz(2)});$('#back').onclick=()=>quiz(0)
 }
 if(i===2){
 modal('План запуска · 3 из 3','Сколько адресов подключим?','<p>'+(d.goal===2?'Для первого клиента укажите число адресов одной компании.':'Число из калькулятора можно изменить.')+'</p><input id="number" aria-label="Число адресов" type="number" inputmode="numeric" min="1" max="1000" required value="'+d.count+'"><div class="actions"><button class="btn" id="next">Показать план</button>'+back+'</div>');
 const field=$('#number');
 field.oninput=()=>{if(field.validity.valid)d.count=+field.value};
 $('#next').onclick=()=>{if(!field.reportValidity())return;d.count=+field.value;quiz(3)};$('#back').onclick=()=>quiz(1)
 }
 if(i===3){
 const example=industries[d.place],ag=d.goal===2,t=tariff(d.count);
 modal('Ваш план · '+labels[d.place],ag?'Пилот у первого клиента':'Тариф «'+t.name+'»','<p>Адресов — '+d.count+'. Для одной компании — '+t.cost+' в месяц.</p><p>'+(example?example[2]:'Выберите место для QR-кода рядом с кассой.')+'</p><p>'+advice(d.count,d.goal)+'</p><div class="actions"><button id="finish" class="btn">К заявке '+link+'</button>'+back+'</div>');
 $('#finish').onclick=()=>{plan={goal:d.goal,place:d.place};placeTouched=false;quote(d.count);dialog.close();go('#connect')};$('#back').onclick=()=>quiz(2)
 }
}
$('#quiz').onclick=()=>begin();
$('#adjust').onclick=()=>begin(plan.goal,plan.place??(placeTouched?place:null));
$('[data-agency]').onclick=e=>{e.preventDefault();begin(2,plan.place,1)};
const lead=$('#connect a.btn'),destination=new URL(lead.href);
for(const id of ['utm_source','utm_medium','utm_campaign','utm_content']){
 const p=new URLSearchParams(location.search).get(id);
 if(p&&/^[a-zа-яё0-9._ -]{1,85}$/i.test(p)&&!/[0-9]{10}/.test(p))destination.searchParams.set(id,p)
}
lead.href=destination.href;
function weekPrint(){
 const head=week.selectedOptions[0].text,now=+week.value;
 const view=cafes.map((name,i)=>{
  const x=stats(i),delta=change(i);
  const discussion=[['Где утром скапливаются заказы на завтрак?','Сколько времени проходит от приготовления кофе до подачи?'],['В какие часы заняты все места у окна?','Как часто гости спрашивают безлактозное молоко?']][now][i];
  const bars=x.b.map((v,j)=>'<div>'+(j+1)+' ★<i style="border-width:'+Math.max(0,v/Math.max(...stats(0).b,...stats(1).b)*18)+'mm"></i>'+v+'</div>').join('');
  return '<section><h3>'+name+' <b>'+x.avg+' ★</b></h3><p>Оценок — '+x.n+' · Сообщений — '+x.letters+' · Переходов — '+x.clicks+'</p><p>'+delta+'</p><div class="histPrint">'+bars+'</div><p>'+x.reason+'</p><p><b>'+discussion+'</b></p></section>'
 }).join('');
 const title='Кафе «Линия» · '+head;
 const template='<div class="clientReport">'+view+'<small>Учебные данные. '+(now?'Показана первая неделя и её сопоставление со второй.':'В цифрах учтены действия в демо.')+' На графике и в сводке — оценки REVMAP. Переходы не подтверждают публикаций. Тексты гостей из демо в выгрузку не входят.</small></div>';
 const reportTitle='REVMAP · '+title;
 modal('Отчёт для клиента',title,template+'<div class="actions"><button class="btn" id="print">Печать / PDF</button><button class="link" id="save">Скачать TXT</button><button class="link" id="compare">К аналитике</button></div>');
 $('#save').onclick=()=>{const a=document.createElement('a');a.download='REVMAP-week.txt';a.href=URL.createObjectURL(new Blob(['\ufeff'+reportTitle+'\n\n'+$('.clientReport').innerText],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
 $('#compare').onclick=()=>{dialog.close();go('#report')};
 $('#print').onclick=()=>{
  $('#printReport').innerHTML='<img width="184" src="../assets/Revmap-black.svg" alt="REVMAP"><h2>'+title+'</h2>'+template;
  dialog.close();document.body.classList.add('printing');window.print()
 }
}
addEventListener('afterprint',()=>document.body.classList.remove('printing'));
$('#brief').onclick=weekPrint;
$('#exportWeek').onclick=weekPrint;

$('#questions').innerHTML=questions.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('');
if(!motion.matches&&matchMedia('(hover:hover) and (pointer:fine)').matches){
 const mark=$('.agency img'),panel=$('.agency');
 panel.onpointermove=e=>{const r=panel.getBoundingClientRect();mark.style.translate=((e.clientX-r.left)/r.width-.5)*24+'px '+((e.clientY-r.top)/r.height-.5)*15+'px'};
 panel.onpointerleave=()=>mark.style.translate='0px 0px';
}
const reveal=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){if(!motion.matches)e.target.animate([{transform:'translateY(25px)',opacity:.25},{transform:'none',opacity:1}],{duration:660,easing:'cubic-bezier(.2,.72,.2,1)'});reveal.unobserve(e.target)}},{threshold:.06});
all('.spread,.compare article,.agency .wrap,.steps article,.contact .wrap,.calc').forEach(el=>reveal.observe(el));
const query=new URLSearchParams(location.search);
const analytics=(event,context={})=>document.dispatchEvent(new CustomEvent('revmap:stage',{detail:{event,...context}}));
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');if(!el)return;
 const ev=el.matches('[data-play]')?'demo_start':el.matches('[data-submit],[data-to]')?'demo_action':el.matches('#finish')?'plan_confirm':el===lead?'lead_form_open':el.matches('[href="#report"],[data-results]')?'report_open':null;
 if(ev)analytics(ev)
});

if(/^[01]$/.test(query.get('c'))){startCafe(+query.get('c'));requestAnimationFrame(()=>go('#demo',true))}
else if(/^[1-4]$/.test(query.get('s'))){choosePlace(+query.get('s'));requestAnimationFrame(()=>{go('#places',true);sample()})}

