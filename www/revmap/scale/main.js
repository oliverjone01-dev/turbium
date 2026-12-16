'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),motion=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width:960px)'),topbar=$('header'),menu=$('#menu'),dialog=$('#modal'),film=$('#movie'),video=$('#movie video');
const link='<i class="arr"></i>',num=n=>n.toLocaleString('ru-RU').replace(/(\d)(?=(\d{3})+$)/g,'$1 ');
const route=JSON.parse($('#context').textContent), sector=route.index, doc=route.data, root=route.root;
const conn=navigator.connection;
const frugal=Boolean(conn&&(conn.saveData||conn.downlink<2||/2g|3g/.test(conn.effectiveType)));
if(frugal)document.body.classList.add('economy');
const near=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){
 const el=entry.target;
 if(el.dataset.src)el.src=root+'media/'+el.dataset.src+(frugal||mobile.matches?'-light':'')+'.webp';
 el.classList.add('near');near.unobserve(el)
}}, {rootMargin:frugal?'40px':'360px'});
all('[data-src],#connect').forEach(n=>near.observe(n));
const cafes=['Садовая, 8','Мира, 12'],replies=doc.slice(9,11),maps=['Яндекс Карты','2ГИС','Zoon'];
const industries=[
 ['Кафе','Вместе со счётом','Поставьте табличку на стол. Гость сможет написать о визите, пока ждёт расчёта.','Как прошёл визит?',69],
 ['Салон','У зеркала мастера','Попросите оценить стрижку, когда клиент увидит результат.','Как вам стрижка?',65],
 ['Клиника','На стойке регистрации','После приёма спросите, удобно ли было записаться. Медицинские данные для этого не нужны.','Как прошла запись?',67],
 ['Автосервис','При выдаче ключей','Предложите оценить, насколько понятно мастер объяснил работу и стоимость.','Как вам сервис?',66],
 ['Отель','При выезде','Пока гость возвращает ключ, предложите рассказать, как прошла поездка.','Как вам проживание?',66]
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
for(let w=0;w<2;w++)for(let i=0;i<2;i++)weeks[w][i][3]=doc[11+w*2+i];
if(sector){
 const samples=[
  [[[2,2,4,14,30],6,21],[[1,1,1,8,56],4,17]],
  [[[3,3,5,23,45],12,31],[[1,2,3,16,63],10,22]],
  [[[2,3,5,11,28],8,20],[[0,0,2,10,42],5,18]],
  [[[4,1,5,30,57],15,43],[[1,1,3,20,81],11,39]]
 ][sector-1];
 for(let i=0;i<2;i++){
  weeks[0][i].splice(0,3,...samples[i]);
  weeks[1][i].splice(0,3,[1,1,2+i,8+sector,34+sector*5+i*6],5+sector+i,22+sector*2+i);
 }
}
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
 const d=stats(branch);updateAtlas(d);
 $('#branches').innerHTML=cafes.map((c,i)=>{const x=stats(i);return '<button class="branch" data-branch="'+i+'" aria-pressed="'+(branch===i)+'"><strong>'+c+'<span>'+x.avg+' ★</span></strong><small>Оценки '+x.n+' · Сообщения '+x.letters+' · Переходы '+x.clicks+'</small></button>'}).join('');
 $('#graphHead').innerHTML='<b>'+cafes[branch]+'</b> · Распределение оценок';
 $('#bars').innerHTML=d.b.map((n,i)=>'<div class="col">'+n+'<i style="height:'+Math.max(.05,n*6.6/Math.max(...d.b))+'rem;animation-delay:'+i*50+'ms"></i>'+(i+1)+' ★</div>').join('');
 const impact=$('#impact');impact.hidden=!d.last;
 impact.textContent=d.last?'Ваш визит · '+cafes[branch]+' · '+(d.last.stars?' +1 оценка ('+d.last.stars+' из 5) · ':'')+(d.last.text?'+1 сообщение':'+1 переход в '+d.last.map):'';
 $('#insight').innerHTML='<b>'+change(branch)+'</b><p>'+d.reason+'</p>';
 const sheet=$('#sheet');sheet.hidden=false;
 sheet.innerHTML='<span class="sheetHead">REVMAP <span>'+week.selectedOptions[0].text+'</span></span><strong>'+doc[5]+'</strong>'+
 cafes.map((c,i)=>{const x=stats(i);return '<span class="sheetRow"><span>'+c+'<small>'+'Оценки '+x.n+' · '+x.letters+' сообщ.</small></span><span>'+x.avg+' ★</span></span>'}).join('')+
 '<span class="sheetEnd">Учебная сводка <i class="arr"></i></span>';
 const actions=[
 [doc[22],'Сверьте время приготовления кофе и подачи за стол.','Проверьте загрузку столиков у окна в часы пик.','Уточните у бариста, как часто спрашивают безлактозное молоко.'],
 [doc[22],'Уточните, как мастер согласует оттенок с клиентом, и покажите приём коллегам.','Проверьте, когда клиентам отправляют напоминание о визите.','Добавьте фотографию входа в подтверждение записи.'],
 [doc[22],'Разберите с администраторами, как предложить удобное время приёма.','Проверьте, виден ли от входа указатель на гардероб.','Укажите номер стойки в напоминании о визите.'],
 [doc[22],'Попросите приёмщика показать коллегам, как он объясняет смету.','Сопоставьте обещанное и фактическое время выдачи.','Проверьте, кто сообщает клиенту дату поставки деталей.'],
 [doc[22],'Сверьте график администраторов с часами выезда.','Добавьте время завтрака в памятку при заселении.','Укажите, где оставить вещи до заселения.']
 ];
 $('#decision span').textContent=cafes[branch]+' · Следующий шаг';
 $('#decision strong').textContent=actions[sector][Number(week.value)*2+branch];
}
week.onchange=report;
$('#branches').onclick=e=>{const b=e.target.closest('[data-branch]');if(b){branch=+b.dataset.branch;report();$('[data-branch="'+branch+'"]').focus({preventScroll:true})}};
function stars(){return '<div class="stars" role="group" aria-label="Ваша оценка">'+[1,2,3,4,5].map(n=>'<button aria-label="'+n+' из 5" data-star="'+n+'" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8 15.2 8.4 22.5 9.4 17.2 14.6 18.5 22 12 18.4 5.5 22 6.8 14.6 1.5 9.4 8.8 8.4Z"/></svg></button>').join('')+'</div>'}
function rate(root,n){root.querySelectorAll('[data-star]').forEach((b,i)=>{b.setAttribute('aria-pressed',n===i+1);b.classList.toggle('on',n>i)})}
const stage=$('#stage'),addr=()=>cafes[selected]+' · '+doc[7+selected],score=()=>rating?rating+' из 5':'Без оценки';
function render(s='guest'){
 step=s;const manager=s==='manager';
 $('.demoRight').classList.toggle('manager',manager);
 $('#role').textContent=manager?'Демо · Управляющий':'Демо · '+['Гость','Клиент','Пациент','Клиент','Гость'][sector];
 const asset=root+'media/'+(sector?(frugal?'industry'+sector:route.end):'table'+selected+(frugal?'-light':''))+'.webp';
 if($('#table').getAttribute('src')!==asset)$('#table').setAttribute('src',asset);
 all('[data-cafe]').forEach((b,i)=>b.setAttribute('aria-pressed',i===selected));
 let html='<p class="micro">'+addr()+(s==='guest'?'':' · '+score())+'</p>';
 const back='<button class="link" data-return>К оценке</button>';
 if(s==='guest')html+='<h2>'+industries[sector][3]+'</h2><p>Так выглядит страница после сканирования QR-кода. Выберите, куда написать, и посмотрите, что увидит управляющий.</p>'+stars()+'<div class="actions"><button class="btn outline" data-write>Написать лично</button><button class="btn outline" data-maps>Отзыв на картах</button></div><p class="micro">Оценка по желанию. В демо ничего не публикуется.</p><button class="example" data-quick><span>Подставить пример сообщения</span><strong>«'+replies[selected].slice(0,-1)+'»</strong>'+link+'</button>';
 if(s==='write')html+='<h2>Что запомнилось?</h2><p>Пример личного сообщения для команды.</p><button class="link" data-fill>Вставить пример</button><textarea aria-label="Сообщение команде" maxlength="180" placeholder="Расскажите о визите"></textarea><span class="micro">Не указывайте личные данные.</span><div class="actions"><button class="btn" data-submit disabled>Отправить в демо '+link+'</button>'+back+'</div>';
 if(s==='maps')html+='<h2>Куда перейти?</h2><p>В демо покажем, как управляющий увидит переход. Сайт площадки не откроется.</p><div class="options">'+maps.map((m,i)=>'<button data-to="'+i+'">'+m+link+'</button>').join('')+'</div>'+back;
 if(manager){
 const v=records[selected].at(-1);
 const response=v.text===replies[selected]?doc[15+selected]:'Команда видит обращение по адресу '+cafes[selected]+'. Сопоставьте его с другими сообщениями за неделю.';
 html+='<h2>'+(v.text?'Сообщение команде':'Переход на карты')+'</h2>'+(v.text?'<blockquote></blockquote><p>'+response+'</p>':'<blockquote>'+v.map+'</blockquote><p>В отчёте появился один переход. Публикацию отзыва это не подтверждает.</p>')+'<div class="actions"><button data-results class="btn">Открыть карту сети '+link+'</button></div><span class="micro">Учебный пример · '+(v.text?'+1 сообщение':'+1 переход')+(rating?' · +1 оценка':'')+'</span>';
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
 if('fill' in a){const field=stage.querySelector('textarea');field.value=replies[selected];field.oninput();field.focus();return}
 if('submit' in a)commit('');
 if('to' in a)commit(maps[+a.to]);
 if('results' in a){week.value='0';branch=selected;report();go('#network');if(atlas.classList.contains('lit'))illuminate();return}
 const title=stage.querySelector('h2');title.tabIndex=-1;title.focus({preventScroll:true});
 if(mobile.matches)go('.demoRight');
};
$('[data-reset]').onclick=()=>{records.forEach(a=>a.length=0);drafts.fill(null);week.value='0';branch=selected;report();startCafe(selected,true)};
all('[data-cafe]').forEach(b=>b.onclick=()=>{if(+b.dataset.cafe!==selected){startCafe(+b.dataset.cafe);enter($('#table'))}});
$('#tryOther').onclick=()=>{startCafe(1-branch);go('#demo')};
let closing=false,filmTimer,preferredQuality;
function finishFlight(){if(motion.matches){endFilm();return}
 if(closing||!film.open)return;if(!film.animate||!video.animate){endFilm();return}
 closing=true;
 go('#demo',true);
 requestAnimationFrame(()=>{
  if(!film.open)return;
  const rect=$('.photo').getBoundingClientRect(),w=innerWidth,h=innerHeight,from=video.getBoundingClientRect(),position=getComputedStyle(video).objectPosition;
  const to='inset('+rect.top+'px '+Math.max(0,w-rect.right)+'px '+Math.max(0,h-rect.bottom)+'px '+rect.left+'px)';
  const into={duration:720,easing:'cubic-bezier(.62,.01,.17,1)',fill:'forwards'};
  film.classList.add('landing');
  film.animate([{clipPath:'inset(0px 0px 0px 0px)'},{clipPath:to}],into);
  const anim=video.animate([{width:from.width+'px',height:from.height+'px',transform:'translate('+from.left+'px,'+from.top+'px)',objectPosition:position},{width:rect.width+'px',height:rect.height+'px',transform:'translate('+rect.left+'px,'+rect.top+'px)',objectPosition:getComputedStyle($('#table')).objectPosition}],into);
  anim.onfinish=endFilm
 })
}
function endFilm(){
 if(!film.open)return;clearTimeout(filmTimer);const q=film.querySelector('.quality');if(q)q.onclick=null;video.pause();film.close();video.removeAttribute("src");video.load();closing=false;film.classList.remove('landing');[...film.getAnimations(),...video.getAnimations()].forEach(a=>a.cancel());go('#demo',true);enter(stage)
}
function heroSelect(i){
 all('[data-pick-cafe]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pickCafe===i));
 all('[data-play]').forEach(b=>b.dataset.play=String(i));
 $('#visitor strong').textContent='«'+replies[i].slice(0,-1)+'»';enter($('#visitor'));
 $('.target').setAttribute('aria-label',(sector?'Демо · ':'Смотреть видео пролёта · ')+cafes[i])
}
all('[data-pick-cafe]').forEach(b=>b.onclick=()=>{
 const i=+b.dataset.pickCafe;
 if(i!==selected)startCafe(i);
 branch=i;report()
});
const city=$('.fullCity');
city.src=(sector?root+'media/industry'+sector+'.webp':mobile.matches||frugal?root+'media/city-light.webp':root+'../assets/city.webp');

if(city.decode)city.decode().then(()=>city.classList.add('ready')).catch(()=>{});else city.onload=()=>city.classList.add('ready');
function play(i,explicit=false){
 if(film.open)return;
 startCafe(i);const net=navigator.connection;
 const slow=net&&(net.saveData||/2g|3g/.test(net.effectiveType)||net.downlink<2);
 if((!explicit&&(motion.matches||slow))||!route.film){go('#demo');return}
 video.style.setProperty('--x',sector?'65%':'50%');let lite=sector?(slow||mobile.matches||(net&&net.downlink<8)):!!(net&&(net.saveData||/2g|3g/.test(net.effectiveType)||net.downlink<1.35));
 film.classList.toggle('cafeFlight',!sector);
 const detail=film.querySelector('.flightInfo');
 if(detail)detail.textContent=doc[5]+' · '+cafes[i];
 film.style.setProperty('--elapsed','0%');
 const quality=film.querySelector('.quality'),status=film.querySelector('#airState');
 if(quality&&preferredQuality)lite=preferredQuality===720;
 const source=()=>root+'media/'+(sector?'film'+sector:(i?'mira':'sadovaya'))+(lite?'-lite':'')+'.mp4'+(sector?'':'?v=51');
 const markQuality=()=>{
    if(!quality)return;
    for(const button of quality.children)button.setAttribute('aria-pressed',Number(button.dataset.quality)===(lite?720:1080));
    status.textContent='Загрузка видео…';status.hidden=false;
 };
 markQuality();
 video.src=source();
 film.showModal();
 if(!motion.matches)film.animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease-out'});
 if(!motion.matches&&innerWidth>innerHeight)video.animate([{transform:'translateX('+(!mobile.matches?'21%':'0')+') scale(1.08)'},{transform:'translateX(0) scale(1)'}],{duration:740,easing:'cubic-bezier(.25,.8,.22,1)'});
 let last=0,stalled=performance.now();
 function beginFlight(){
   video.play().catch(e=>{if(e.name!=='AbortError'&&film.open)endFilm()});
 }
 function restart(useLite){
   lite=useLite;last=0;stalled=performance.now();
   film.style.setProperty('--elapsed','0%');markQuality();
   video.src=source();beginFlight()
 }
 if(quality)quality.onclick=e=>{
   const value=Number(e.target.dataset.quality);
   if(!value||closing)return;
   preferredQuality=value;
   if(lite!==(value===720))restart(value===720);
 };
 function watch(){if(!film.open||closing)return;
 if(document.hidden)stalled=performance.now();
 if(video.currentTime>last){last=video.currentTime;stalled=performance.now()}
 const wait=performance.now()-stalled;
 if(last===0&&quality&&!preferredQuality&&!lite&&wait>3100)restart(true);
 if(status){
   status.hidden=last>0&&wait<500;
   if(!status.hidden&&wait>500){
     const buf=video.buffered,duration=video.duration;
     const percent=buf.length&&duration?Math.min(100,Math.round(buf.end(buf.length-1)*100/duration)):0;
     const hint='Загрузка видео'+(percent?' · '+percent+'%':'…');
     if(status.textContent!==hint)status.textContent=hint
   }
 }
 if(wait>(preferredQuality||explicit?90000:8500)){endFilm();return}
 filmTimer=setTimeout(watch,250)}watch();
 beginFlight();
 function pan(){if(!film.open||closing)return;if(video.duration)film.style.setProperty('--elapsed',100*video.currentTime/video.duration+'%');const f=Math.min(1,Math.max(0,(video.currentTime-3.97)/1.48));video.style.setProperty('--x',(sector?65:50+12*f*f*(3-2*f))+'%');requestAnimationFrame(pan)}pan();
}
video.onended=finishFlight;video.onerror=$('#skip').onclick=endFilm;
film.oncancel=e=>{e.preventDefault();endFilm()};
all('[data-play]').forEach(b=>b.onclick=()=>play(+b.dataset.play,!sector&&b.classList.contains('target')));
$('[data-replay]').onclick=()=>play(selected,true);
const atlas=$('#network'),district=$('#district');
function updateAtlas(d){
 const last=d.last;
 const active=cafes[branch],impact=last?(last.stars?'+'+1+' оценка · ':'')+(last.text?'+1 сообщение':'+1 переход'):'';
 $('#focusName').textContent=active+'  /  '+d.avg+' ★';
 $('#focusTitle').textContent=last?.text?'«'+last.text+'»':last?.map?'Переход в '+last.map:d.reason;
 $('#focusTitle').classList.toggle('long',$('#focusTitle').textContent.length>85);
 $('#focusNext').textContent=last?impact+' · '+(last.map?'Проверить публикацию можно на самой площадке.':last.text===replies[branch]?doc[15+branch]:'Обсудите сообщение с командой этого адреса.'):doc[15+Number(week.value)*2+branch];
 const size=stats(0).n+stats(1).n;
 $('#netTotal').textContent=size;
 $('#netPeriod').textContent=week.selectedOptions[0].text;
 atlas.dataset.focus=String(branch);
 all('[data-point]').forEach((btn,i)=>{
  btn.setAttribute('aria-pressed',branch===i);
  btn.querySelector('b').textContent=stats(i).avg+' ★';
 });
}
function illuminate(){
 atlas.classList.add('lit');
 if(!motion.matches){
  const path=$('.routeStroke'),curve=path.getTotalLength();
  path.animate([{strokeDasharray:curve,strokeDashoffset:branch?-curve:curve},{strokeDasharray:curve,strokeDashoffset:0}],{duration:1200,easing:'cubic-bezier(.33,.13,.16,1)'});
  $('#focusCopy').animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:470,easing:'ease-out'});
 }
}
new IntersectionObserver(([e])=>{if(e.isIntersecting&&!atlas.classList.contains('lit'))illuminate()}, {threshold:.16}).observe(atlas);
all('[data-point]').forEach(btn=>btn.onclick=()=>{branch=+btn.dataset.point;report();illuminate()});
$('#swapPoint').onclick=()=>{branch=1-branch;report();illuminate()};
$('#replayNet').onclick=()=>{atlas.classList.remove('lit');void atlas.offsetWidth;illuminate()};


render();report();


function utmSearch(){let tags=new URLSearchParams();for(const [k,v] of new URLSearchParams(location.search))if(/^utm_(source|medium|campaign|term|content)$/.test(k)&&/^[a-zа-яё0-9._ -]{1,85}$/i.test(v)&&!/[0-9]{10}/.test(v))tags.set(k,v);return tags.size?"?"+tags:""}
for(const a of all(".choose a"))a.search=utmSearch();
let placeTouched=false;
const tabs=$('#industry'),shots=$('#shots');
tabs.innerHTML=industries.map((v,i)=>'<button data-place="'+i+'" class="pill">'+v[0]+'</button>').join('');
shots.innerHTML=industries.map(([title,,,,pos],i)=>'<img loading="lazy" decoding="async" src="'+root+'media/'+(i?'industry'+i:'table0')+'.webp" alt="'+title+' · Размещение таблички с QR-кодом" style="--focus:'+pos+'%">').join('');
function choosePlace(i,user=true){
 if(user)placeTouched=true;
 place=(i+industries.length)%industries.length;
 const [,title,desc]=industries[place];
 all('#shots img').forEach((img,k)=>{img.classList.toggle('active',k===place);img.setAttribute('aria-hidden',k!==place);if(k===place&&scrollY>0)img.loading='eager'});
 all('[data-place]').forEach((btn,k)=>{btn.setAttribute('aria-pressed',k===place);if(place===k)tabs.scrollTo({left:btn.offsetLeft-tabs.clientWidth/2+btn.clientWidth/2,behavior:motion.matches?'instant':'smooth'})});
 $('#fullStory').href=root+route.slugs[place]+'/'+utmSearch();$('#fullStory').textContent='Весь сценарий · '+industries[place][0];
 $('#counter').textContent='0'+(place+1)+' / 05';
 $('#sceneText').innerHTML='<h3>'+title+'</h3><p>'+desc+'</p>';enter($('#sceneText'));if(user)switchScene()
}
tabs.onclick=e=>{if(e.target.dataset.place)choosePlace(+e.target.dataset.place)};
all('[data-dir]').forEach(b=>b.onclick=()=>choosePlace(place+Number(b.dataset.dir)));
let touch;
$('.gallery').addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
$('.gallery').addEventListener('touchend',e=>{if(!touch)return;let dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)choosePlace(place-Math.sign(dx));touch=null},{passive:true});
choosePlace(sector,false);
const box=$('#content');
function modal(eye,title,html){
 box.innerHTML='<div class="type">'+eye+'</div><h2 id="modalTitle" tabindex="-1">'+title+'</h2>'+html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;$('#modalTitle').focus({preventScroll:true});enter(box);
}
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
function sample(data={s:0,body:""}){
 if(!place){location.assign(root+'cafe/#demo');return}
 const [label,,,question]=industries[place];
 let s=data.s;
 modal(label+' · Демо',question,stars()+'<p class="micro">Выберите канал связи. Ничего не отправляется.</p><div class="options"><button id="direct">Написать лично '+link+'</button><button id="public">Отзыв на картах '+link+'</button></div>');
 rate(box,s);all('#content [data-star]').forEach(b=>b.onclick=()=>{s=s===+b.dataset.star?0:+b.dataset.star;data.s=s;rate(box,s)});
 function result(t){modal(label+' · '+(s?s+' из 5':'Без оценки'),t,'<p>В демо ничего не публикуется. Для своего бизнеса можно выбрать другой вопрос и площадки.</p><div class="actions"><button data-pick class="btn">Подобрать план</button><a class="link" href="'+root+route.slugs[place]+'/">Полное демо</a><button class="link" data-again>Повторить</button></div>');$('[data-again]').onclick=()=>sample();$('[data-pick]').onclick=()=>begin(0,place,1)}
 $('#direct').onclick=()=>{modal(label+' · Демо','Напишите команде','<textarea aria-label="Ваше сообщение" placeholder="Без личных данных" maxlength="180"></textarea><div class="actions"><button class="btn" disabled id="letter">Отправить в демо</button><button class="link" id="again">Назад</button></div>');const field=$('#content textarea');field.value=data.body;field.oninput=()=>{data.body=field.value;$('#letter').disabled=!data.body.trim()};field.oninput();$('#letter').onclick=()=>result('Сообщение увидит команда заведения');$('#again').onclick=()=>sample(data)};
 $('#public').onclick=()=>{modal(label+' · Демо','Выберите площадку',options(maps)+'<button class="link" id="again">Назад</button>');optionsClick(i=>result('Переход на '+maps[i]));$('#again').onclick=()=>sample(data)}
}
$('#sample').onclick=()=>{if(place===sector){go('#demo');return}sample()};
const count=$('#count'),range=$('#range'),calc=$('#estimate');
const goals=['Собирать отзывы','Сравнивать филиалы','Вести клиентов агентства'];
const labels=industries.map(x=>x[0]).concat('Другой бизнес');
let amount=1,configured=route.industry,plan={place:route.industry?sector:null,goal:null},draftPlan=null;
function tariff(n){
 const multi=n>5,base=n===1?3000:multi?10000:5000;
 return {name:n===1?'Старт':multi?'Сеть':'Бизнес',cost:(multi?'от ':'')+num(base)+' ₽',unit:num(Math.round(base/n))+' ₽',details:n===1?'Одна точка. Страница заведения, QR-код и базовая статистика.':multi?'Включает сопровождение сети. Стоимость зависит от числа адресов и состава работ. Итог уточнит команда.':'До пяти адресов, оформление страницы под ваш бренд и аналитика по филиалам.'}
}
function advice(n,g){
 if(g===2)return 'Согласуйте с первым клиентом площадки и дату разбора отчёта. Условия работы с несколькими компаниями обсуждаются отдельно.';
 if(g===1)return n>1?'Сравните оценки филиалов за одну неделю. Проверьте, сколько ответов собрал каждый адрес.':'Пока у вас один адрес, сравните две недели. Сравнение филиалов появится в плане после добавления второго адреса.';
 return 'Подготовьте ссылки на карты и выберите, кто будет разбирать сообщения.'
}
function recap(){
 const contact=$('#connect'),visual=plan.place>0&&plan.place<industries.length;
 contact.classList.toggle('chosen',visual);$('#venue').hidden=!visual;
 if(visual)contact.style.setProperty('--scene','url("'+new URL(root+'media/industry'+plan.place+'.webp',document.baseURI).href+'")');
 else contact.style.removeProperty('--scene');
 const ag=plan.goal===2,t=tariff(amount),placeName=labels[plan.place],point=amount===1?'1 адрес':num(amount)+' '+(amount%10===1&&amount%100!==11?'адрес':amount%10>=2&&amount%10<=4&&!(amount%100>=12&&amount%100<=14)?'адреса':'адресов');
 $('#connect h2').textContent=ag?'Начнём с первого клиента?':configured&&amount>1?'Подключим ваши филиалы?':'Начнём с одного адреса?';
 $('#recap').textContent=configured?[(ag?'Пилот для агентства':''),placeName,point].filter(Boolean).join(' · ')+'\n'+t.name+' — '+t.cost+' в месяц':'Оставьте контакт. Обсудим, где разместить QR-код, какие площадки подключить и кто получит сообщения.';
 $('#copyPlan').hidden=!configured;$('#copyStatus').textContent='';
 const info=$('#briefPlan');info.hidden=!configured;
 info.textContent=ag?'Расчёт для одной компании. Условия агентства согласуются отдельно.':plan.goal===1&&amount===1?'Для одного адреса сравните показатели по неделям.':plan.goal!==null?advice(amount,plan.goal):t.details;
 $('#summary').textContent=configured?$('#recap').textContent:'Тариф и число адресов обсудим при подключении.';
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
 $('#finish').onclick=()=>{plan={goal:d.goal,place:d.place};placeTouched=false;quote(d.count);dialog.close();go('#request')};$('#back').onclick=()=>quiz(2)
 }
}
$('#quiz').onclick=()=>begin();
$('#adjust').onclick=()=>begin(plan.goal,plan.place??(placeTouched?place:null));
$('[data-agency]').onclick=e=>{e.preventDefault();begin(2,plan.place,1)};
const lead=$('#reserve'),destination=new URL(lead.href);
for(const id of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
 const p=new URLSearchParams(location.search).get(id);
 if(p&&/^[a-zа-яё0-9._ -]{1,85}$/i.test(p)&&!/[0-9]{10}/.test(p))destination.searchParams.set(id,p)
}
lead.href=destination.href;
function weekPrint(){
 const head=week.selectedOptions[0].text,now=+week.value;
 const view=cafes.map((name,i)=>{
  const x=stats(i),delta=change(i);
  const discussion=doc[15+now*2+i];
  const bars=x.b.map((v,j)=>'<div>'+(j+1)+' ★<i style="border-width:'+Math.max(0,v/Math.max(...stats(0).b,...stats(1).b)*18)+'mm"></i>'+v+'</div>').join('');
  return '<section><h3>'+name+' <b>'+x.avg+' ★</b></h3><p>Оценок — '+x.n+' · Сообщений — '+x.letters+' · Переходов — '+x.clicks+'</p><p>'+delta+'</p><div class="histPrint">'+bars+'</div><p>'+x.reason+'</p><p><b>'+discussion+'</b></p></section>'
 }).join('');
 const title=doc[5]+' · '+head;
 const template='<div class="clientReport">'+view+'<small>Учебные данные. '+(now?'Показана первая неделя и её сопоставление со второй.':'В цифрах учтены действия в демо.')+' На графике и в сводке — оценки REVMAP. Переходы не подтверждают публикаций. Тексты гостей из демо в выгрузку не входят.</small></div>';
 const reportTitle='REVMAP · '+title;
 modal('Отчёт для клиента',title,template+'<div class="actions"><button class="btn" id="print">Печать / PDF</button><button class="link" id="save">Скачать TXT</button><button class="link" id="compare">К аналитике</button></div>');
 $('#save').onclick=()=>{const a=document.createElement('a');a.download='REVMAP-week.txt';a.href=URL.createObjectURL(new Blob(['\ufeff'+reportTitle+'\n\n'+$('.clientReport').innerText],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
 $('#compare').onclick=()=>{dialog.close();go('#report')};
 $('#print').onclick=()=>{
  $('#printReport').innerHTML='<img width="184" src="'+root+'../assets/Revmap-black.svg" alt="REVMAP"><h2>'+title+'</h2>'+template;
  dialog.close();document.body.classList.add('printing');window.print()
 }
}
addEventListener('afterprint',()=>document.body.classList.remove('printing'));
$('#sheet').onclick=$('#brief').onclick=weekPrint;
$('#exportWeek').onclick=weekPrint;


if(!motion.matches&&matchMedia('(hover:hover) and (pointer:fine)').matches){
 const mark=$('.agency img'),panel=$('.agency');
 panel.onpointermove=e=>{const r=panel.getBoundingClientRect();mark.style.translate=((e.clientX-r.left)/r.width-.5)*24+'px '+((e.clientY-r.top)/r.height-.5)*15+'px'};
 panel.onpointerleave=()=>mark.style.translate='0px 0px';
}
const reveal=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){if(!motion.matches)e.target.animate([{transform:'translateY(25px)',opacity:.25},{transform:'none',opacity:1}],{duration:660,easing:'cubic-bezier(.2,.72,.2,1)'});reveal.unobserve(e.target)}},{threshold:.06});
all('.spread,.compare article,.agency .wrap,.steps article,.contact .wrap,.calc').forEach(el=>reveal.observe(el));
// Static Pages uses the existing REVMAP contact form. A production build can enable /api/leads.
const form=$('#leadForm'),send=$('#sendLead'),feedback=$('#feedback');
let busy=false,done=false,lastSubmit=0,caseKey='';
function showState(message,success=false){
 feedback.textContent=message;feedback.classList.toggle('ok',success);
 feedback.focus({preventScroll:true});
 if(!success)$('#fallback').hidden=false;
}
function contactData(){
 const data=Object.fromEntries(new FormData(form));
 const params=Object.fromEntries([...destination.searchParams].map(([k,v])=>[k,v]));
 return {name:data.name.trim(),phone:data.phone.trim(),company:data.company.trim(),city:data.city.trim(),
 branches:configured?amount:null,role:plan.goal===2?'Агентство':'Представитель бизнеса',
 industry:labels[plan.place]||'Уточнить',selectedPlan:configured?tariff(amount).name:'Обсудить',
 goal:goals[plan.goal]||'Подключение',consent:data.consent==='yes',...params};
}
function cf7(data){
 const body=new FormData();
 const business=[data.company,data.city,data.industry,data.goal,data.branches?'Адресов — '+data.branches:'',data.selectedPlan].filter(Boolean).join(' · ');
 const fields={_wpcf7:'12',_wpcf7_version:'6.1.6',_wpcf7_locale:'ru_RU',_wpcf7_unit_tag:'wpcf7-f12-p47-o1',_wpcf7_container_post:'47',_wpcf7_posted_data_hash:'',_wpcf7dtx_version:'5.0.6','text-987':data.name,'tel-844':data.phone,'text-554':business,'acceptance-675':'1'};
 for(const [key,v] of Object.entries(fields))body.append(key,v);
 for(const [key,v] of Object.entries(data))if(key.startsWith('utm_'))body.append(key.replace('_','-'),v);
 return body;
}
form.addEventListener('input',e=>{if(!busy&&!done){e.target.setCustomValidity('');caseKey=''}});
form.addEventListener('focusin',()=>analytics('lead_form_open'),{once:true});
form.onsubmit=async e=>{
 e.preventDefault();
 if(done||busy||form.elements.website.value)return;
 const data=contactData();
 for(const key of ['name','company','city','phone']){
  if(key==='phone'?!/^\+?[0-9() -]+$/.test(data.phone)||!/^\d{7,15}$/.test(data.phone.replace(/\D/g,'')):data[key].length<2){
   form.elements[key].setCustomValidity(key==='phone'?'Проверьте номер телефона.':'Введите хотя бы два символа.');form.reportValidity();return
  }
 }
 if(!data.consent||!form.reportValidity())return;
 if(!navigator.onLine){showState('Нет подключения. Проверьте интернет и отправьте заявку ещё раз.');return}
 if(Date.now()-lastSubmit<2000)return;
 lastSubmit=Date.now();busy=true;
 caseKey=caseKey||crypto.randomUUID();
 const api=route.channel==='api';
 const body=api?JSON.stringify({...data,requestId:caseKey}):cf7(data);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),14000);
 form.querySelector('fieldset').disabled=true;send.disabled=true;send.textContent='Отправляем…';feedback.textContent='';$('#fallback').hidden=true;
 try{
  const response=await fetch(api?'/api/leads':'https://revmap.ru/wp-json/contact-form-7/v1/contact-forms/12/feedback',{
   method:'POST',body,signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',
   headers:api?{'Content-Type':'application/json'}:{}});
  const result=await response.json();
  if(!response.ok||(api?result.accepted!==true:result.status!=='mail_sent'||Number(result.contact_form_id)!==12)){
   if([400,422,429].includes(response.status)||['validation_failed','mail_failed','spam','acceptance_missing'].includes(result.status)){
    showState(response.status===429?'Слишком много попыток. Попробуйте позже.':'Форма не приняла заявку. Проверьте данные или используйте запасную форму.');
    analytics('lead_submit_error');return
   }
   throw Error('unknown result')
  }
  done=true;form.reset();form.querySelector('fieldset').hidden=true;send.hidden=true;
  showState('Заявка принята. Команда REVMAP сможет связаться с вами по указанному телефону.',true);
  analytics('lead_submit_success',{sector:doc[0],plan:data.selectedPlan});
 }catch{
  showState('Ответ не получен. Заявка могла дойти. Перед повторной отправкой проверьте связь.');
  analytics('lead_submit_error');
 }finally{
  clearTimeout(timer);busy=false;
  if(!done){send.disabled=false;send.textContent='Отправить заявку';form.querySelector('fieldset').disabled=false}
 }
};
send.disabled=false;


// Keep the overview, the short gallery clips and the entrance into the demo independent.
const overview=$('#overview'), movie=overview.querySelector('video'), state=$('#watchState');
const lowData=()=>frugal||Boolean(conn&&(conn.saveData||conn.downlink<3||/2g|3g/.test(conn.effectiveType)));
function clearFilm(el){el.pause();el.removeAttribute('src');el.load()}
$('[data-overview]').onclick=()=>{
 stopScene();
 movie.src=root+'media/overview'+(matchMedia('(orientation: portrait)').matches?'-mobile':'')+(lowData()?'-lite':'')+'.mp4?v=51';
 overview.showModal();state.textContent='Загружаем видео…';
 movie.play().catch(()=>{if(overview.open&&!movie.error)state.textContent='Нажмите ▶ для просмотра'});
};
movie.onplaying=()=>state.textContent='Видео без звука';
movie.onwaiting=()=>state.textContent='Загружаем видео…';
movie.onerror=()=>state.textContent='Видео недоступно. Откройте демо.';
movie.onended=()=>state.textContent='Теперь попробуйте сами';
$('#endOverview').onclick=()=>overview.close();
overview.onclose=()=>clearFilm(movie);
$('#watchDemo').onclick=()=>{overview.close();go('#demo')};
const scene=$('#sceneMovie'),control=$('#sceneControl'),notice=$('#sceneNotice');
let autoSeen=false;
function playback(mode,caption){
 control.dataset.mode=mode;
 control.querySelector('span').textContent=caption;
 control.setAttribute('aria-label',caption+' · '+industries[place][0]);
}
function stopScene(){
 if(scene.hasAttribute('src'))clearFilm(scene);
 scene.classList.remove('visible');
 notice.textContent='';
 playback('ready','Смотреть видео');
}
function showScene(){
 autoSeen=true;
 const src=root+'media/'+(place?'film'+place:'sadovaya')+(mobile.matches||lowData()?'-lite':'')+'.mp4'+(place?'':'?v=51');
 if(scene.getAttribute('src')!==src)scene.src=src;
 notice.textContent='';
 playback('playing','Пауза');
 scene.play().catch(err=>{if(err.name!=='AbortError'&&scene.getAttribute('src')===src){
 playback('ready','Смотреть видео');if(scene.error)notice.textContent='Видео недоступно'
 }});
}
scene.onplaying=()=>{scene.classList.add('visible');playback('playing','Пауза')};
scene.onpause=()=>{if(!scene.ended&&scene.hasAttribute('src'))playback('paused','Продолжить')};
scene.onended=()=>playback('ended','Смотреть ещё раз');
scene.onerror=()=>{scene.classList.remove('visible');notice.textContent='Видео недоступно';playback('ready','Повторить')};
control.onclick=()=>scene.paused?showScene():scene.pause();
function switchScene(){stopScene();autoSeen=true;if(!lowData()&&!motion.matches&&!dialog.open)showScene()}
stopScene();
new IntersectionObserver(([e])=>{
 if(!e.isIntersecting)scene.pause();
 else if(!autoSeen&&e.intersectionRatio>.32&&!motion.matches&&!lowData()&&!document.querySelector('dialog[open]'))showScene();
},{threshold:[0,.33]}).observe($('.gallery'));
document.addEventListener('visibilitychange',()=>{if(document.hidden){movie.pause();scene.pause()}});
$('#sample').addEventListener('click',()=>scene.pause());

const query=new URLSearchParams(location.search);
const analytics=(event,context={})=>document.dispatchEvent(new CustomEvent('revmap:stage',{detail:{event,...context}}));
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');if(!el)return;
 const ev=el.matches('[data-point],#swapPoint')?'branch_compare':el.matches('[data-star]')?'demo_rating_selected':el.matches('#toLead')?'pricing_selected':el.matches('[data-play]')?'demo_start':el.matches('[data-submit],[data-to]')?'demo_action':el.matches('#finish')?'plan_confirm':el===lead?'fallback_open':el.matches('[href="#report"],[data-results]')?'report_open':null;
 if(ev)analytics(ev,{sector:doc[0]})
});

if(/^[01]$/.test(query.get('c'))){startCafe(+query.get('c'));requestAnimationFrame(()=>go('#demo',true))}
else if(/^[1-4]$/.test(query.get('s'))){choosePlace(+query.get('s'));requestAnimationFrame(()=>{go('#places',true);sample()})}

