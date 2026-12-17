'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),motion=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width:960px)'),topbar=$('header'),menu=$('#menu'),dialog=$('#modal'),film=$('#movie'),video=$('#movie video');
const link='<i class="arr"></i>',num=n=>n.toLocaleString('ru-RU').replace(/(\d)(?=(\d{3})+$)/g,'$1\u00a0');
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
 ['Кафе','Вместе со\u00a0счётом','Поставьте табличку на\u00a0стол. Гость сможет оценить завтрак, пока ждёт расчёта.','Как\u00a0прошёл визит?',69],
 ['Салон','У\u00a0зеркала мастера','Клиент видит новую стрижку в\u00a0зеркале. Предложите ему оценить работу мастера.','Как\u00a0вам стрижка?',65],
 ['Клиника','В\u00a0регистратуре','После приёма спросите, легко\u00a0ли\u00a0было записаться. Медицинские данные не\u00a0нужны.','Как\u00a0прошла запись?',67],
 ['Автосервис','При\u00a0выдаче ключей','Спросите, объяснил\u00a0ли\u00a0мастер смету и\u00a0совпала\u00a0ли\u00a0цена с\u00a0той, о\u00a0которой договорились.','Как\u00a0вам сервис?',66],
 ['Отель','При\u00a0выезде','У\u00a0стойки выезда спросите, как\u00a0прошла ночь и\u00a0всё\u00a0ли\u00a0устроило гостя в\u00a0номере.','Как\u00a0вам проживание?',66]
];
function toggle(v){topbar.classList.toggle('open',v);menu.setAttribute('aria-expanded',v)}
menu.onclick=()=>{
 const opening=!topbar.classList.contains('open');
 toggle(opening);
 if(opening)$('#navigation a').focus({preventScroll:true})
};
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&topbar.classList.contains('open')){toggle(false);menu.focus()}});
topbar.addEventListener('focusout',()=>requestAnimationFrame(()=>{if(!topbar.contains(document.activeElement))toggle(false)}));
mobile.addEventListener?.('change',()=>toggle(false));
function go(id,instant=false){toggle(false);$(id).scrollIntoView({behavior:instant||motion.matches?'instant':'smooth',block:'start'})}
let raf=0;
function scrollFX(){raf=0;topbar.classList.toggle('scrolled',scrollY>22);if(scrollY<innerHeight*1.6){$('.town').style.setProperty('--shift',!motion.matches&&!mobile.matches?(scrollY*.105)+'px':'0px')}}
addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(scrollFX)},{passive:true});scrollFX();
// Interrupt transitions at their current opacity. Keyboard input is immediate.
let usingKeys=false;
addEventListener('keydown',()=>{usingKeys=true},true);
addEventListener('pointerdown',()=>{usingKeys=false},true);
const activeTransitions=new WeakMap();
function enter(el){
 const old=activeTransitions.get(el);
 const start=old?.playState==='running'?Number(getComputedStyle(el).opacity):.62;
 old?.cancel();
 if(motion.matches||usingKeys||!el.animate)return;
 activeTransitions.set(el,el.animate([{opacity:start},{opacity:1}],{duration:185,easing:'cubic-bezier(.2,.75,.2,1)'}))
}
const weeks=[
 [[ [2,3,6,26,47],11,37,'В\u00a0сообщениях трижды упомянули долгое ожидание завтрака. Стоит проверить утреннюю смену.'],[[0,1,2,14,90],8,29,'В одном сообщении пожаловались на остывший кофе.']],
 [[ [1,1,4,16,52],7,32,'В двух сообщениях попросили добавить больше мест у окна.'],[[1,1,2,10,69],9,33,'Два гостя попросили добавить безлактозное молоко.']]
];
for(let w=0;w<2;w++)for(let i=0;i<2;i++)weeks[w][i][3]=doc[11+w*2+i].replace('Гости хвалят бариста. ','');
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
// One synthetic visit ledger powers the map, report, employees and print view.
cafes.push('Лесная, 5','Речная, 3','Полевая, 14','Мостовая, 6');
const extra=[
 ['В\u00a0выходные гости долго ждут счёт.','Два гостя не\u00a0нашли детское меню.','Вечером блюда успевают остыть.','Просили добавить столики на\u00a0двоих.'],
 ['Двое не\u00a0смогли записаться через сайт.','Не\u00a0всем объяснили стоимость ухода.','Дважды упомянули слишком тёмный оттенок.','Просили добавить вечерние часы.'],
 ['Два пациента долго ждали у\u00a0стойки.','Не\u00a0всем пришло напоминание о\u00a0приёме.','Не\u00a0сразу нашли нужный кабинет.','Не\u00a0всем подошло время записи.'],
 ['При\u00a0выдаче забыли объяснить гарантию.','Дважды задержали выдачу машины.','Вопросы о\u00a0наличии деталей повторились.','Просили заранее прислать смету.'],
 ['Дважды пожаловались на\u00a0шум.','При\u00a0раннем заезде пришлось ждать.','В\u00a0номерах не\u00a0нашли пароль от\u00a0Wi\u2011Fi.','Просили продлить время завтрака.']
][sector];
const moreSteps=[
 ['Сопоставьте время запроса и\u00a0оплаты счёта.','Проверьте, предлагают\u00a0ли\u00a0детское меню при\u00a0посадке.','Сравните порядок выдачи заказов в\u00a0разные смены.','Проверьте загрузку небольших столов в\u00a0выходные.'],
 ['Проверьте, как\u00a0администратор подтверждает запись.','Согласуйте стоимость до\u00a0начала процедуры.','Разберите с\u00a0командой консультацию по\u00a0цвету.','Сверьте вечерний спрос со\u00a0свободными окнами.'],
 ['Проверьте, сколько окон открыто утром.','Сравните варианты напоминаний.','Проверьте навигацию от\u00a0стойки до\u00a0кабинета.','Сопоставьте спрос и\u00a0доступные часы приёма.'],
 ['Добавьте условия гарантии в\u00a0памятку.','Сравните обещанное и\u00a0фактическое время.','Проверьте, как\u00a0сообщают о\u00a0поставках.','Уточните, когда клиент получает расчёт.'],
 ['Проверьте, в\u00a0каких номерах слышно улицу.','Сверьте график уборки и\u00a0заезда.','Положите памятку о\u00a0Wi\u2011Fi в\u00a0номер.','Сопоставьте загрузку зала с\u00a0часами завтрака.']
][sector];
const teamNames=['Анна','Михаил','Лиза','Илья','София','Марк','Вера','Павел','Алла','Олег','Мария','Ирина','Сергей','Алина','Антон','Вадим','Диана','Юлия'];
for(let w=0;w<2;w++)for(let i=0;i<4;i++){
 const ix=(i+w)%4;
 weeks[w].push([[2+(i%2),1+ix,4+i,11+ix*4,62+sector*2-ix*11],4+i,26-i*3+w,extra[ix]]);
}
const codes=JSON.parse($('#codes').textContent);
const examples=[
 ['Долго ждали счёт.','Не\u00a0нашли детское меню.','Остывшее блюдо.','Не\u00a0хватило столиков на\u00a0двоих.'],
 ['Не\u00a0смогла записаться.','Не\u00a0объяснили стоимость ухода.','Цвет оказался темнее.','Нет записи вечером.'],
 ['Очередь у\u00a0стойки.','Не\u00a0пришло напоминание.','Долго искал кабинет.','Не\u00a0подошло время.'],
 ['Не\u00a0объяснили гарантию.','Задержали выдачу машины.','Не\u00a0было деталей.','Не\u00a0получил смету.'],
 ['В\u00a0номере шумно.','Пришлось ждать заселения.','Не\u00a0нашёл пароль от\u00a0Wi\u2011Fi.','Рано закончился завтрак.']
][sector];
replies.push(...examples);
if(sector){
 replies[1]=['','Не\u00a0согласовали цвет.','Не\u00a0подошло время записи.','Не\u00a0прислали смету.','На\u00a0выезде была очередь.'][sector];
 weeks[0][1][3]=['','Задали вопрос о\u00a0согласовании оттенка.','Не\u00a0всем подошло время записи.','Попросили присылать смету заранее.','При\u00a0выезде пришлось ждать.'][sector];
 doc[16]=['','Когда мастер согласует цвет?','Какие часы оказались неудобными?','Когда отправляют смету?','Сколько стоек было открыто?'][sector];
}
const records=cafes.map(()=>[]),week=$('#week'),people=cafes.map((_,i)=>teamNames.slice(3*i,3*i+3));
let selected=0,branch=0,rating=0,draft='',step='guest',place=0;
const ledger=weeks.map((group,w)=>group.map(([bins,msg,click],i)=>{
 const rows=[];let l=0,h=0;
 bins.forEach((total,z)=>{
  for(let j=0;j<total;j++){
   const low=z<3,linkOut=!low&&h++<click;
   const slot=(j*7+z+i+w)%10;
   rows.push({stars:z+1,staff:slot<4?0:slot<7?1:2,map:linkOut?maps[(j+z*3+i)%6<3?0:(j+z*3+i)%6<5?1:2]:'',text:low&&l++<msg?'пример':''});
  }
 });
 for(let j=0;j<19+i*4+sector+w*3;j++)rows.push({stars:0,staff:(j+2*i)%4===3?2:j%3});
 return rows
}));
function metrics(rows){
 const b=[0,0,0,0,0];let sum=0,n=0,letters=0,clicks=0;
 for(const r of rows){
  if(r.stars){b[r.stars-1]++;sum+=r.stars;n++}
  if(r.text)letters++;if(r.map)clicks++
 }
 const visits=rows.length;
 return {visits,n,b,letters,clicks,avg:n?(sum/n).toFixed(1).replace('.',','):'—',rate:visits?Math.round(clicks*1000/visits)/10:0}
}
function stats(i,w=+week.value){
 const visits=w===0?records[i]:[];
 const rows=ledger[w][i].concat(visits);
 return {...metrics(rows),rows,reason:weeks[w][i][3],last:visits.at(-1)}
}
const staffSelect=$('#staffSelect'),sourceSelect=$('#sourceSelect'),order=$('#order');
function clearFilters(){staffSelect.value='';sourceSelect.value=''}
function dashboard(d){
 const id=staffSelect.value;
 const rows=d.rows.filter(r=>id===''||r.staff===+id);
 const chosen=sourceSelect.value;
 const perf=items=>metrics(chosen?items.map(r=>r.map===chosen?r:{...r,map:''}):items);
 const m=perf(rows);
 const pct=v=>String(v).replace('.',',')+'%';
 const source=chosen||'площадку';
 $('#scope').textContent=cafes[branch]+' · '+week.selectedOptions[0].text+' · '+(id===''?'Вся команда':people[branch][+id]);
 $('#visitMetrics').innerHTML=[['Визиты по QR',m.visits],['Оценки',m.n],['Средняя',m.avg+' ★'],['Директору',m.letters],['Переходы',m.clicks],['Конверсия',pct(m.rate)]].map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('');
 const funnel=[['Открыли страницу',m.visits],['Поставили оценку',m.n],['Перешли на '+source,m.clicks]];
 $('#funnel').innerHTML=funnel.map(([label,v])=>'<div><span>'+label+'</span><strong>'+v+'</strong><i style="--part:'+100*v/m.visits+'%"></i></div>').join('');
 $('#platforms').innerHTML=maps.map(name=>'<span>'+name+' <b>'+rows.filter(r=>r.map===name).length+'</b></span>').join('');
 const staff=people[branch].map((name,k)=>({name,k,...perf(d.rows.filter(r=>r.staff===k))})).sort((a,b)=>b[order.value]-a[order.value]||b.visits-a.visits);
 $('#rankRows').innerHTML=staff.map((v,j)=>'<tr><th scope="row"><button data-staff="'+v.k+'" aria-pressed="'+(id===String(v.k))+'">'+(j+1)+'. '+v.name+'</button></th><td>'+v.visits+'</td><td>'+v.n+'</td><td>'+v.clicks+'</td><td>'+pct(v.rate)+'</td><td>'+num(v.n*10)+' ₽</td></tr>').join('');
 $('#bonus').textContent='Учебный расчёт · '+m.n+' × 10 ₽ = '+num(m.n*10)+' ₽.';
}
function filterReport(){dashboard(stats(branch))}
staffSelect.onchange=sourceSelect.onchange=order.onchange=filterReport;
$('#rankRows').onclick=e=>{
 const b=e.target.closest('[data-staff]');if(!b)return;
 staffSelect.value=staffSelect.value===b.dataset.staff?'':b.dataset.staff;filterReport();
 $('[data-staff="'+b.dataset.staff+'"]').focus({preventScroll:true});
 $('#scope').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'})
};
$('#resetScope').onclick=()=>{clearFilters();filterReport()};

function change(i){
 const a=stats(i,0),b=stats(i,1);
 const n=Math.round(10*(Number(a.avg.replace(',','.'))-Number(b.avg.replace(',','.'))))/10;
 return '1–7 дек. · '+b.avg+' → 8–14 дек. · '+a.avg+' ('+(n>0?'+':'')+n.toFixed(1).replace('.',',')+')'
}
// Each light is one submitted rating. Filter only this breakdown, never the full report.
function ratingLens(){
 const area=$('#bars'), graph=$('#ratingField'), ctx=graph.getContext('2d');
 const buttons=all('[data-band]'), legend=$('#bandReadout');
 const inks=['#ff7f99','#ff926e','#ffbc63','#eceeab','#e0f66b'];
 let focus=-1, model, prior,previousVisit, visible=false, raf=0, points=[], seen=false;
 const reduce=()=>motion.matches||!ctx;
 const fmt=n=>String(n).replace('.',',');
 function explain(){
  if(!model)return;
  const bin=focus+1;
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',focus===i));
  const lines=focus<0?model.rows:model.rows.filter(r=>r.stars===bin);
  const m=metrics(lines);
  const older=stats(branch,1),newer=stats(branch,0);
  const vals=[older,newer].map(d=>focus<0?d.n:d.b[focus]);
  const detail=focus<0?'Нажмите на\u00a0столбец':bin+' ★  ·  '+fmt(Math.round(1000*m.n/model.n)/10)+'% оценок';
  legend.innerHTML='<div><strong>'+detail+'</strong><span>'+(focus<0?'Одна точка на\u00a0графике\u00a0— одна оценка':!m.n?'За\u00a0эту неделю таких оценок нет':bin<4?'Написали директору · '+m.letters+' из\u00a0'+m.n:'Перешли на\u00a0карты · '+m.clicks+' из\u00a0'+m.n)+'</span></div>'+
   '<div class="weekly">'+vals.map((v,i)=>'<span class="'+(+week.value===1-i?'chosen':'')+'"><small>'+ (i?'8–\u206014\u00a0дек.':'1–\u20607\u00a0дек.')+'</small><b>'+v+'</b></span>').join('')+'</div>';
 }
 function draw(animate){
  cancelAnimationFrame(raf);
  if(!ctx||!model)return;
  const width=graph.clientWidth,height=graph.clientHeight;
  if(!width||!height)return;
  const ratio=Math.min(2,devicePixelRatio||1);
  graph.width=Math.round(width*ratio);graph.height=Math.round(height*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  const unit=width/5, peak=Math.max(1,...model.b);
  const cols=Math.max(2,Math.round(Math.sqrt(peak*unit*.72/height)));
  const step=Math.min(unit*.71/cols,(height-20)/Math.ceil(peak/cols),19);
  const radius=step*.34,old=points;
  points=[];
  const targets=[];
  model.b.forEach((amount,band)=>{
   for(let k=0;k<amount;k++){
    const row=Math.floor(k/cols),left=Math.min(cols,amount-row*cols);
    targets.push({x:(band+.5)*unit+(k%cols-(left-1)/2)*step,y:height-10-step*row,band,row,mine:band+1===model.last?.stars&&k===amount-1});
   }
  });
  const on=animate&&visible&&!usingKeys&&!reduce();
  const first=!seen;
  if(visible)seen=true;
  const duration=first?1050:380,start=performance.now();
  // Five arms of the mark give way to the five rating bands.
  const begins=targets.map((p,i)=>{
   if(!first&&old.length)return old[i%old.length];
   const a=2*Math.PI*(i%5)/5-Math.PI/2,r=height*(.09+.31*((i*23)%71)/71);
   return {x:width/2+Math.cos(a)*r,y:height/2+Math.sin(a)*r};
  });
  function frame(t){
   const f=on?Math.min(1,Math.max(0,(t-start)/duration)):1;
   ctx.clearRect(0,0,width,height);
   for(let band=0;band<5;band++){
    const x=(band+.5)*unit;
    ctx.globalAlpha=focus===band?.12:.045;
    ctx.fillStyle=inks[band];
    for(let j=0;j<Math.ceil(peak/cols);j++)for(let k=0;k<cols;k++){
     ctx.beginPath();ctx.arc(x+(k-(cols-1)/2)*step,height-10-step*j,Math.max(1,radius*.29),0,Math.PI*2);ctx.fill()
    }
   }
   targets.forEach((p,i)=>{
    const u=Math.max(0,Math.min(1,(f-.2*(i%13)/12)/.8));
    const a=u*u*(3-2*u),from=begins[i];
    const x=from.x+(p.x-from.x)*a,y=from.y+(p.y-from.y)*a-Math.sin(Math.PI*a)*height*.13;
    points[i]={x,y};
    const color=inks[p.band];
    ctx.globalAlpha=focus<0||focus===p.band?1:.23;
    ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
    if(focus===p.band||u<1){
     ctx.globalAlpha*=.14;ctx.beginPath();ctx.arc(x,y,1.65*radius,0,Math.PI*2);ctx.fill()
    }
    if(p.mine){
     ctx.globalAlpha=1;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;
     ctx.beginPath();ctx.arc(x,y,radius+2.4,0,Math.PI*2);ctx.stroke();
    }
    ctx.globalAlpha=1
   });
   if(f<1&&visible)raf=requestAnimationFrame(frame);
  }
  frame(start)
 }
 function pick(i){focus=focus===i?-1:i;explain();draw(false)}
 buttons.forEach((b,i)=>b.onclick=()=>pick(i));
 new IntersectionObserver(entries=>{
  visible=entries[entries.length-1].isIntersecting;
  if(visible)draw(!seen);else cancelAnimationFrame(raf)
 },{threshold:.12}).observe(area);
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>draw(false)).observe(area);
 else addEventListener('resize',()=>draw(false));
 motion.addEventListener?.('change',()=>draw(false));
 return d=>{
  if(branch!==prior)focus=-1;
  if(d.last&&d.last!==previousVisit)focus=d.last.stars-1;
  if(!d.last&&previousVisit&&+week.value===0)focus=-1;
  previousVisit=d.last;
  prior=branch;model=d;
  const older=stats(branch,1),newer=stats(branch,0);
  $('#graphHead').innerHTML='<div><b>'+cafes[branch]+'</b><span>Средняя оценка в\u00a0REVMAP</span></div><strong>'+d.avg+' <i>★</i></strong>';
  buttons.forEach((b,i)=>{
   b.style.setProperty('--inkBand',inks[i]);
   b.querySelector('b').textContent=d.b[i];
   b.setAttribute('aria-label','Оценка '+(i+1)+' из 5. Количество — '+d.b[i]+'. Показать детали');
  });
  $('#insight b').textContent='1–\u20607\u00a0дек.  '+older.avg+' ★  →  8–\u206014\u00a0дек.  '+newer.avg+' ★';
  $('#insight p').textContent=d.reason;
  explain();draw(true)
 }
}
const plotRatings=ratingLens();

function report(){
 const d=stats(branch);digest(d);const changed=atlas.dataset.focus!==String(branch);updateAtlas(d);if(changed&&atlas.classList.contains('lit'))illuminate();$('#showQR').innerHTML='QR\u2011код · '+cafes[branch]+link;
 if(staffSelect.dataset.site!==String(branch)){
  staffSelect.innerHTML='<option value="">Вся команда</option>'+people[branch].map((name,j)=>'<option value="'+j+'">'+name+'</option>').join('');
  staffSelect.dataset.site=String(branch);clearFilters();
 }
 dashboard(d);
 $('#branches').innerHTML=cafes.map((c,i)=>{const x=stats(i);return '<button class="branch" data-branch="'+i+'" aria-pressed="'+(branch===i)+'"><strong>'+c+'<span>'+x.avg+' ★</span></strong><small>Оценки '+x.n+' · Сообщения '+x.letters+' · Переходы '+x.clicks+'</small></button>'}).join('');
 plotRatings(d);
 const activeRow=$('#branches [aria-pressed=true]');
 const icon=$('[data-point] svg').cloneNode(true);icon.setAttribute('aria-hidden','true');activeRow.querySelector('strong').prepend(icon);
 const impact=$('#impact');impact.hidden=!d.last;
 impact.textContent=d.last?'Ваш визит · '+cafes[branch]+' · '+(d.last.stars?' +1\u00a0оценка ('+d.last.stars+' из\u00a05) · ':'')+(d.last.text?'+1\u00a0сообщение':'+1\u00a0переход в\u00a0'+d.last.map):'';
 const sheet=$('#sheet');sheet.hidden=false;
 sheet.innerHTML='<span class="sheetHead">REVMAP <span>'+week.selectedOptions[0].text+'</span></span><strong>'+doc[5]+'</strong>'+
 cafes.slice(0,2).map((c,i)=>{const x=stats(i);return '<span class="sheetRow"><span>'+c+'<small>'+'Оценки '+x.n+' · '+x.letters+'\u00a0сообщ.</small></span><span>'+x.avg+' ★</span></span>'}).join('')+
 '<span class="sheetEnd">2\u00a0из\u00a06\u00a0адресов <i class="arr"></i></span>';
 const actions=[
 [doc[22],'Сверьте время приготовления кофе и\u00a0подачи за\u00a0стол.','Проверьте загрузку столиков у\u00a0окна в\u00a0часы пик.','Уточните у\u00a0бариста, как\u00a0часто спрашивают безлактозное молоко.'],
 [doc[22],'Проверьте, как\u00a0мастер согласует оттенок до\u00a0окрашивания.','Проверьте, когда клиентам отправляют напоминание о\u00a0визите.','Добавьте фотографию входа в\u00a0подтверждение записи.'],
 [doc[22],'Разберите с\u00a0администраторами, как\u00a0предложить удобное время приёма.','Проверьте, виден\u00a0ли\u00a0от\u00a0входа указатель на\u00a0гардероб.','Укажите номер стойки в\u00a0напоминании о\u00a0визите.'],
 [doc[22],'Проверьте, когда приёмщик отправляет смету клиенту.','Сопоставьте обещанное и\u00a0фактическое время выдачи.','Проверьте, кто сообщает клиенту дату поставки деталей.'],
 [doc[22],'Сверьте график администраторов с\u00a0часами выезда.','Добавьте время завтрака в\u00a0памятку при\u00a0заселении.','Укажите, где\u00a0оставить вещи до\u00a0заселения.']
 ];
 $('#decision span').textContent=cafes[branch]+' · Следующий шаг';
 $('#decision strong').textContent=branch<2?actions[sector][Number(week.value)*2+branch]:moreSteps[(branch-2+Number(week.value))%4];
}
$('#showQR').onclick=()=>{
 const url=location.pathname+'?c='+branch;
 modal('Персональный QR\u2011код · Демо',cafes[branch],'<div class="qrExample"><img src="'+codes[branch]+'" alt="QR-код для\u00a0'+cafes[branch]+'"><p>'+doc[5]+' · '+people[branch][0]+'</p><p>Наведите камеру телефона или\u00a0откройте ссылку. Адрес уже\u00a0указан. На\u00a0каждом устройстве демо запускается отдельно.</p><a class="btn" href="'+url+'" target="_blank" rel="noopener">Открыть как\u00a0клиент '+link+'</a></div>');
};
week.onchange=()=>report();
$('#branches').onclick=e=>{
 const b=e.target.closest('[data-branch]');if(!b)return;
 branch=+b.dataset.branch;report();
 $('[data-branch="'+branch+'"]').focus({preventScroll:true});
 if(innerWidth<961)go('.graph');
};
function stars(){return '<div class="stars" role="group" aria-label="Ваша оценка">'+[1,2,3,4,5].map(n=>'<button aria-label="'+n+' из 5" data-star="'+n+'" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8 15.2 8.4 22.5 9.4 17.2 14.6 18.5 22 12 18.4 5.5 22 6.8 14.6 1.5 9.4 8.8 8.4Z"/></svg></button>').join('')+'</div>'}
function rate(root,n){root.querySelectorAll('[data-star]').forEach((b,i)=>{b.setAttribute('aria-pressed',n===i+1);b.classList.toggle('on',n>i)})}
const stage=$('#stage'),addr=()=>cafes[selected]+' · '+(selected<2?doc[7+selected]:people[selected][0]),score=()=>rating?rating+' из\u00a05':'Без\u00a0оценки';
stage.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||!e.target.closest('[data-star]'))return;
 stage.classList.add('aiming')
});
const failedPhotos=new Set();
const tablePhoto=$('#table');
tablePhoto.addEventListener('load',()=>$('.photo').classList.remove('noArt'));
tablePhoto.addEventListener('error',()=>{
 const asset=tablePhoto.getAttribute('src');
 if(!asset)return;
 if(asset.startsWith('data:')){$('.photo').classList.add('noArt');return}
 failedPhotos.add(asset);
 $('.photo').classList.add('qrOnly');
 tablePhoto.alt='QR\u2011код · '+cafes[selected];
 tablePhoto.src=codes[selected];
});
function render(s='guest'){
 stage.classList.remove('aiming');
 step=s;const manager=s==='manager';
 $('.demoRight').classList.toggle('manager',manager);
 $('#role').textContent=manager?'Демо · Управляющий':'Демо · '+['Гость','Клиент','Пациент','Клиент','Гость'][sector];
 const custom=selected>(sector?0:1);
 $('.photo').classList.toggle('qrOnly',custom);
 $('[data-replay]').hidden=custom;
 $('#table').alt=(custom?'QR\u2011код':'Табличка REVMAP')+' · '+cafes[selected];
 const asset=custom?codes[selected]:root+'media/'+(sector?(frugal?'industry'+sector:route.end):'table'+selected+(frugal?'-light':''))+'.webp'+(sector?'':'?v=58');
 const fallback=failedPhotos.has(asset);
 if(fallback){$('.photo').classList.add('qrOnly');tablePhoto.alt='QR\u2011код · '+cafes[selected]}
 const photoSource=fallback?codes[selected]:asset;
 if(tablePhoto.getAttribute('src')!==photoSource)tablePhoto.src=photoSource;
 $('#siteOrigin').textContent='QR · '+addr();
 $('#qrOrigin').textContent=addr();
 let html='<p class="micro"><span class="venue">'+doc[5]+' · </span>'+cafes[selected]+' · '+people[selected][0]+(s==='guest'?'':' · '+score())+'</p>';
 const back='<button class="link" data-return>К\u00a0оценке</button>';
 if(s==='guest')html+='<h2>'+industries[sector][3]+'</h2><p>Поставьте оценку. Код уже\u00a0привязан к\u00a0адресу и\u00a0сотруднику.</p>'+stars()+'<div class="destinations"><div><b>1–\u20603\u00a0★</b>Личное сообщение директору</div><div><b>4–\u20605\u00a0★</b>Отзыв на\u00a0картах</div></div><button class="example" data-quick><span>Пример сообщения · 2 ★</span><strong>«'+replies[selected].slice(0,-1)+'»</strong>'+link+'</button>';
 if(s==='write')html+='<h2>Напишите директору</h2><p>Опишите, что\u00a0случилось. Сообщение останется в\u00a0демо.</p><button class="link" data-fill>Вставить пример</button><textarea aria-label="Сообщение директору" maxlength="180" placeholder="Расскажите о визите"></textarea><div class="fieldNote micro"><span>Без\u00a0личных данных</span><span id="messageLength"></span></div><div class="actions"><button class="btn" data-submit disabled>Отправить в\u00a0демо '+link+'</button>'+back+'</div>';
 if(s==='maps')html+='<h2>Где\u00a0оставить отзыв?</h2><p>Выберите площадку. В\u00a0демо мы\u00a0покажем переход в\u00a0отчёте. Ничего не\u00a0публикуется.</p><div class="options channels">'+maps.map((m,i)=>'<button data-to="'+i+'"><span aria-hidden="true">'+['Я','2','Z'][i]+'</span>'+m+link+'</button>').join('')+'</div>'+back;
 if(manager){
 const v=records[selected].at(-1);
 const response=v.text===replies[selected]?(selected<2?doc[15+selected]:moreSteps[selected-2]):'Команда видит обращение по\u00a0адресу '+cafes[selected]+'. Сопоставьте его с\u00a0другими сообщениями за\u00a0неделю.';
 html+='<h2>'+(v.text?'Сообщение директору':'Переход на\u00a0карты')+'</h2>'+(v.text?'<blockquote></blockquote><p>'+response+'</p>':'<blockquote>'+v.map+'</blockquote><p>В\u00a0отчёте появился один переход. Публикацию отзыва это\u00a0не\u00a0подтверждает.</p>')+'<div class="actions"><button data-results class="btn">Открыть карту сети '+link+'</button></div><span class="micro">Учебный пример · '+(v.text?'+1\u00a0сообщение':'+1\u00a0переход')+(rating?' · +1\u00a0оценка':'')+'</span>';
 }
 stage.innerHTML=html;
 if(s==='guest'){rate(stage,rating);if(draft)stage.querySelector('[data-quick]').hidden=true}
 if(s==='write'){const field=stage.querySelector('textarea');field.value=draft;field.oninput=()=>{draft=field.value;$('[data-submit]').disabled=!draft.trim();$('[data-fill]').disabled=!!draft.trim();$('#messageLength').textContent=draft.length+' / 180'};field.oninput()}
 if(stage.querySelector('blockquote')&&manager&&records[selected].at(-1).text)stage.querySelector('blockquote').textContent='«'+records[selected].at(-1).text+'»';
 const quote=stage.querySelector('blockquote');
 if(quote && quote.textContent.length>90)quote.classList.add('extended');
 enter(stage);
}
const drafts=cafes.map(()=>null);
function startCafe(i,reset=false){
 if(!reset)drafts[selected]=step==='manager'?null:{rating,draft};
 selected=i;branch=i;report();heroSelect(i);rating=drafts[i]?.rating||0;draft=drafts[i]?.draft||'';render()
}
function commit(map){
 if(!rating||step==='manager'||Boolean(map)!==(rating>=4)||(!map&&!draft.trim()))return; clearFilters();
 records[selected].push({staff:0,stars:rating,text:map?'':draft.trim(),map});branch=selected;week.value='0';report();render('manager');

}
stage.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;const a=b.dataset;
 if(a.star){rating=+a.star;render(rating>=4?'maps':'write')}
 if('quick' in a){rating=2;draft=replies[selected];render('write')}
 if('return' in a)render();
 if('fill' in a){const field=stage.querySelector('textarea');if(!field.value.trim()){field.value=replies[selected];field.oninput()}field.focus();return}
 if('submit' in a)commit('');
 if('to' in a)commit(maps[+a.to]);
 if('results' in a){week.value='0';branch=selected;report();go('#network');if(atlas.classList.contains('lit'))illuminate();return}
 const title=stage.querySelector('h2');title.tabIndex=-1;title.focus({preventScroll:true});
 if(mobile.matches){const top=$('.demoRight').getBoundingClientRect().top; if(top<topbar.offsetHeight-2||top>innerHeight*.28)go('.demoRight',true)}
};
$('[data-reset]').onclick=()=>{records.forEach(a=>a.length=0);drafts.fill(null);week.value='0';branch=selected;clearFilters();order.value='rate';report();startCafe(selected,true)};
$('#tryOther').onclick=()=>{drafts[selected]=null;startCafe(selected,true);go('#demo')};
// Store the original MP4 bytes, not a low-resolution preview. The previous
// 900p edition used keyframe ranges; keep those keys for returning visitors.
const filmSizes={"street67.mp4":6658486,"corner65.mp4":6797552,"corner66.mp4":9852230,"film1-lite.mp4":299135,"film1.mp4":2977853,"film2-lite.mp4":124506,"film2.mp4":1413192,"film3-lite.mp4":190884,"film3.mp4":2202994,"film4-lite.mp4":391741,"film4.mp4":3704526,"mira-lite.mp4":3827258,"mira.mp4":11374676,"overview-lite.mp4":2755185,"overview-mobile-lite.mp4":2394207,"overview-mobile.mp4":6945738,"overview.mp4":7667505,"sadovaya-lite.mp4":3827458,"sadovaya.mp4":11373648,"story1-mobile.mp4":1891100,"story1.mp4":1715823,"story2-mobile.mp4":1524123,"story2.mp4":1328114,"story3-mobile.mp4":1734464,"story3.mp4":1472708,"story4-mobile.mp4":2090366,"story4.mp4":1911324};
const oldEdges=[0,123226,383461,749558,1072814,1422204,1806948,2226546,2714783,3181271,3663097,4146098,4641813,5110355,5561508,6002479,6424787,6797552];
let filmStore,foreground;
async function requestFilm(src,signal,progress,priority){
 if(priority!=='high')return bufferedFile(src,signal,progress,priority);
 let release;
 const pending=foreground=new Promise(resolve=>{release=resolve});
 try{return await bufferedFile(src,signal,progress,priority)}
 finally{
  if(foreground===pending)foreground=null;
  release()
 }
}
function openFilmStore(){
 if(filmStore)return filmStore;
 filmStore=new Promise(resolve=>{
  let expired=false;
  const done=val=>{clearTimeout(timer);expired=true;resolve(val)};
  const timer=setTimeout(()=>done(null),600);
  try{
   const req=indexedDB.open('revmap-corner-65',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('parts');
   req.onerror=req.onblocked=()=>done(null);
   req.onsuccess=()=>{
    const db=req.result;
    if(expired){db.close();return}
    db.onversionchange=()=>{db.close();filmStore=null};
    done(db)
   }
  }catch{done(null)}
 });
 return filmStore
}
async function bufferedFile(src,signal,progress,priority='auto'){
 const file=new URL(src,document.baseURI);
 const name=file.pathname.split('/').pop(),size=filmSizes[name];
 if(!size)throw new Error('Unlisted video');
 const count=Math.ceil(size/786432);
 const edges=name==='corner65.mp4'?oldEdges:Array.from({length:count+1},(_,i)=>Math.floor(i*size/count));
 const parts=Array(edges.length-1).fill(null),offsets=parts.map(()=>0);
 const key=i=>file.href+'?part='+i;
 const db=await openFilmStore();
 const check=()=>{if(signal.aborted)throw new DOMException('Closed','AbortError')};
 let last=0;
 function report(){
  const p=Math.min(99,Math.floor(offsets.reduce((a,b)=>a+b,0)*100/size));
  if(p>last&&!signal.aborted){last=p;progress(p)}
 }
 function accept(i,bytes,persist){
  if(parts[i]||bytes?.byteLength!==edges[i+1]-edges[i])return;
  parts[i]=bytes;offsets[i]=bytes.byteLength;
  if(db&&persist)try{
   db.transaction('parts','readwrite').objectStore('parts').put(bytes,key(i))
  }catch{}
 }
 check();
 if(db)await Promise.all(parts.map((_,i)=>new Promise(resolve=>{
  try{
   const r=db.transaction('parts').objectStore('parts').get(key(i));
   r.onsuccess=()=>{accept(i,r.result,false);resolve()};
   r.onerror=()=>resolve()
  }catch{resolve()}
 })));
 check();report();
 const missing=parts.map((_,i)=>i).filter(i=>!parts[i]);
 async function get(i){
  // Let a film opened by the visitor finish before queuing more background ranges.
  while(priority!=='high'&&foreground&&!signal.aborted)await foreground;
  check();if(parts[i])return;
  // Combine adjacent cold ranges. Keep persisting each completed part so a
  // reload or a foreground film need not restart the entire transfer.
  let end=i+1;
  if(priority!=='high')while(end<parts.length&&!parts[end])end++;
  const a=edges[i],b=edges[end],ctl=new AbortController();
  const stop=()=>ctl.abort();
  signal.addEventListener('abort',stop,{once:true});
  let timer;
  function refresh(){clearTimeout(timer);timer=setTimeout(stop,18000)}
  refresh();
  try{
   const r=await fetch(file,{headers:{Range:'bytes='+a+'-'+(b-1)},signal:ctl.signal,priority,cache:'no-store'});
   const whole=r.status===200;
   if(!whole&&(r.status!==206||r.headers.get('content-range')!=='bytes '+a+'-'+(b-1)+'/'+size))throw Error('Video range');
   const begin=whole?0:a, stopAt=whole?size:b;
   let pos=begin,j=whole?0:i,block;
   function append(chunk){
    if(pos+chunk.length>stopAt)throw Error('Oversized video');
    let k=0;
    while(k<chunk.length){
     const n=Math.min(edges[j+1]-pos,chunk.length-k);
     if(!parts[j]){
      if(!block)block=new Uint8Array(edges[j+1]-edges[j]);
      block.set(chunk.subarray(k,k+n),pos-edges[j]);
      offsets[j]=pos-edges[j]+n
     }
     pos+=n;k+=n;
     if(pos===edges[j+1]){
      if(block)accept(j,block.buffer,true);
      block=null;j++
     }
    }
    report()
   }
   if(r.body?.getReader){
    const reader=r.body.getReader();
    for(;;){
     const {value,done}=await reader.read();
     if(done)break;
     check();refresh();append(value);
     if(!whole&&priority!=='high'&&foreground&&j>i&&pos<stopAt){
      await reader.cancel().catch(()=>{});return
     }
    }
   }else append(new Uint8Array(await r.arrayBuffer()));
   if(pos!==stopAt)throw Error('Short video');
   report()
  }finally{clearTimeout(timer);signal.removeEventListener('abort',stop)}
 }
 async function next(i){
  if(parts[i])return;
  try{await get(i)}catch(e){
   check();if(navigator.onLine===false)throw e;
   await new Promise(r=>setTimeout(r,500));await get(i)
  }
 }
 // Probe once so servers ignoring Range send only one full response.
 if(priority!=='high'){
  for(const i of missing)await next(i);
  missing.length=0
 }else if(missing.length)await next(missing.shift());
 async function worker(){while(missing.length)await next(missing.shift())}
 await Promise.all([worker(),worker(),worker()]);
 check();
 if(parts.includes(null))throw Error('Incomplete video');
 return new Blob(parts,{type:'video/mp4'})
}

function filmIndicator(){
 const el=document.createElement('span');
 el.className='filmLoad';el.hidden=true;
 el.innerHTML='<svg class="filmPin" aria-hidden="true" viewBox="0 0 190 230"><path fill-rule="evenodd" fill="#101412" d="M8 56 Q32 9 84 1 L60 48Z"/><path fill-rule="evenodd" fill="#101412" d="M106 1 Q157 9 182 56 L129 48Z"/><path fill-rule="evenodd" fill="#101412" d="M1.6 77 L38.5 113 L30 165 Q-7 129 1.6 77Z"/><path fill-rule="evenodd" fill="#101412" d="M188.4 77 L151.5 113 L160 165 Q197 129 188.4 77Z"/><path fill-rule="evenodd" fill="#101412" d="M44 179 L95 153 L146 179 L95 230Z"/></svg><span class="filmPct" aria-hidden="true"></span>';
 el.setAttribute('role','progressbar');
 el.setAttribute('aria-label','Загрузка видео');
 const count=el.querySelector('.filmPct');
 function set(n){
  el.hidden=false;count.textContent=n+'%';
  el.setAttribute('aria-valuenow',n);
  el.style.setProperty('--download',n+'%')
 }
 return {el,set,hide(){el.hidden=true}}
}

// One URL per player. Drop network activity and release the old Blob when
// the viewer closes the player or chooses another resolution.
function bufferedPlayer(v,indicator){
 let active,url;
 function clear(){
  active?.abort();active=null;
  v.onloadeddata=v.onerror=null;
  v.pause();v.removeAttribute('src');v.load();
  if(url){URL.revokeObjectURL(url);url=null}
  indicator.hide()
 }
 async function load(src,onReady,onFail,priority){
  clear();
  const job=active=new AbortController();
  indicator.set(0);
  function failed(){
   if(active!==job)return;
   clear();onFail()
  }
  try{
   const file=await requestFilm(src,job.signal,indicator.set,priority);
   if(active!==job)return;
   v.onloadeddata=()=>{
    if(active!==job)return;
    v.onloadeddata=null;indicator.hide();onReady()
   };
   v.onerror=failed;
   v.preload='auto';v.muted=true;
   url=URL.createObjectURL(file);v.src=url;v.load()
  }catch{failed()}
 }
 return {load,clear}
}

function modalFilm(container,v){
 const indicator=filmIndicator(),loader=bufferedPlayer(v,indicator);
 const panel=document.createElement('div'),action=document.createElement('button');
 panel.className='filmPanel';action.type='button';action.className='filmResume';
 panel.hidden=true;panel.append(indicator.el,action);container.append(panel);
 function offer(label,run){
  if(!container.open)return;
  indicator.hide();panel.hidden=false;action.hidden=false;
  action.textContent=label;action.onclick=run
 }
 function open(file,onPlay){
  panel.hidden=false;action.hidden=true;action.onclick=null;
  v.controls=false;
  function playReady(){
   if(!container.open)return;
   const source=v.src;
   v.play().then(()=>{
    if(v.src!==source||!container.open)return;
    panel.hidden=true;onPlay()
   }).catch(err=>{
    if(v.src===source&&container.open&&err.name!=='AbortError')offer('Смотреть видео',playReady)
   })
  }
  loader.load(file,playReady,()=>offer('Загрузить ещё раз',()=>open(file,onPlay)),'high')
 }
 function clear(){panel.hidden=true;action.onclick=null;loader.clear()}
 return {open,clear}
}
const airPlayer=modalFilm(film,video);


let closing=false,preferredQuality;
function finishFlight(){
 if(!film.open||closing)return;
 if(motion.matches||!film.animate){endFilm();return}
 closing=true;
 go('#demo',true);
 // Reveal the destination without flying the camera back out of the cafe.
 const fade=film.animate([{opacity:1},{opacity:0}],{duration:360,easing:'ease-out',fill:'forwards'});
 fade.onfinish=endFilm;
}
function endFilm(){
 if(!film.open)return;const q=film.querySelector('.quality');if(q)q.onclick=null;airPlayer.clear();film.close();closing=false;[...film.getAnimations(),...video.getAnimations()].forEach(a=>a.cancel());go('#demo',true);enter(stage);const heading=stage.querySelector('h2');heading.tabIndex=-1;heading.focus({preventScroll:true})
}
function heroSelect(i){
 const direct=i;if(i>(sector?0:1))i=0;
 all('[data-play]').forEach(b=>b.dataset.play=String(i));
 $('#visitor strong').textContent='«'+replies[direct].slice(0,-1)+'»';enter($('#visitor'));
 $('.target').setAttribute('aria-label',sector?'Посмотреть историю · '+doc[5]+', 30 секунд':'Войти в кафе · посмотреть пролёт, '+cafes[i])
}

// The preview travels with the HTML. Never animate traffic on a blank stage.
const city=$('.fullCity'),preview=$('.previewCity'),town=$('.town');
function syncScene(){
 const painted=!!(preview.naturalWidth||city.classList.contains('ready'));
 town.classList.toggle('painted',painted);
 town.classList.toggle('noArt',!painted&&preview.complete&&city.complete);
}
preview.addEventListener('load',syncScene);
preview.addEventListener('error',syncScene);
city.addEventListener('load',()=>{city.classList.add('ready');syncScene()});
city.addEventListener('error',()=>{city.classList.remove('ready');syncScene()});
if(location.hash==='#street')city.loading='lazy';
city.src=sector?root+'media/industry'+sector+'.webp':frugal?root+'media/city-light.webp':root+'../assets/city.webp';
syncScene();

// Preserve working demo codes and links even when optional media is blocked.
function missingMedia(img){
 if(img.matches('.logo')){
  const word=document.createElement('span');
  word.className='mediaWord';word.textContent='REVMAP';img.replaceWith(word);
 }else if(img.matches('.realExample img,.enlarged')){
  const retry=document.createElement('button');
  retry.type='button';retry.className='link imgUnavailable';
  retry.textContent='Загрузить снимок Pandora ещё раз';
  const slot=img.closest('.realExample')||img;
  slot.hidden=true;slot.after(retry);
  retry.onclick=()=>{retry.remove();slot.hidden=false;img.src=img.src};
 }else if(img.matches('.turnPhoto,.agency>img,.voice img,.door')){
  img.style.visibility='hidden';
 }
}
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)missingMedia(e.target)},true);
all('img[src]').filter(img=>img.complete&&!img.naturalWidth).forEach(missingMedia);

function play(i,explicit=false){
 if(film.open)return;
 if(explicit&&i>1)i=0;startCafe(i);const net=navigator.connection;
 const slow=net&&(net.saveData||/2g|3g/.test(net.effectiveType)||net.downlink<2);
 if((i>(sector?0:1)&&!explicit)||(!explicit&&(motion.matches||slow))||!route.film){go('#demo');return}
 let lite=!!net?.saveData;
 if(preferredQuality)lite=preferredQuality===720;
 film.classList.toggle('cafeFlight',!sector);
 video.style.setProperty('--x',sector?'65%':'50%');
 const detail=film.querySelector('.flightInfo');
 if(detail)detail.textContent=doc[5]+' · '+cafes[i];
 const quality=film.querySelector('.quality');
 function start(){
  film.style.setProperty('--elapsed','0%');
  if(quality)for(const button of quality.children)button.setAttribute('aria-pressed',Number(button.dataset.quality)===(lite?720:1080));
  const file=root+'media/'+(sector?'film'+sector:(i?'mira':'sadovaya'))+(lite?'-lite':'')+'.mp4'+(sector?'':'?v=58');
  airPlayer.open(file,()=>{})
 }
 if(quality)quality.onclick=e=>{
  const value=Number(e.target.dataset.quality);
  if(!value||closing)return;
  preferredQuality=value;
  if(lite!==(value===720)){lite=value===720;start()}
 };
 film.showModal();start();
 if(!motion.matches)film.animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease-out'});

 function pan(){if(!film.open||closing)return;if(video.duration)film.style.setProperty('--elapsed',100*video.currentTime/video.duration+'%');if(!sector&&matchMedia('(max-aspect-ratio: 16/9)').matches){const f=Math.min(1,Math.max(0,(video.currentTime-3.25)/2.35));video.style.setProperty('--x',(50+12*f*f*(3-2*f))+'%')}requestAnimationFrame(pan)}pan();
}
video.onended=finishFlight;$('#skip').onclick=endFilm;
film.oncancel=e=>{e.preventDefault();endFilm()};
function openGuest(example=false){
 const i=selected;
 drafts[i]=null;startCafe(i,true);
 if(example){rating=2;draft=replies[i];render('write')}
 go(mobile.matches?'.demoRight':'#demo',usingKeys);
 const title=stage.querySelector('h2');title.tabIndex=-1;title.focus({preventScroll:true})
}
$('.intro [data-play]').onclick=()=>openGuest();
$('.note').onclick=()=>openGuest(true);
$('.target').onclick=()=>sector?overviewFilm(sector):play(+$('.target').dataset.play,true);
$('[data-replay]').onclick=()=>sector?overviewFilm(sector):play(selected,true);
const atlas=$('#network'),district=$('#district');
// The same grid cell contains every available branch summary. Its intrinsic
// height follows the tallest real text, including new guest messages and zoom.
const focusRows=$('#focusRows');
function summary(i,d){
 const last=d.last,slot=+week.value;
 const question=i<2?doc[15+2*slot+i]:moreSteps[(i-2+slot)%4];
 if(!last)return [d.reason,question];
 if(last.map)return ['Переход в '+last.map,'+1 оценка · +1 переход. Публикацию отзыва можно проверить на площадке.'];
 return ['«'+last.text+'»','+1 оценка · +1 сообщение. '+(last.text===replies[i]?question:'Обсудите сообщение с командой этого адреса.')]
}
function updateAtlas(d){
 const list=cafes.map((_,i)=>i===branch?d:stats(i));
 $('#focusName').textContent=cafes[branch]+'  /  '+d.avg+' ★';
 const rows=list.map((info,i)=>{
  const [title,detail]=summary(i,info);
  const row=document.createElement('div'),heading=document.createElement('h3'),copy=document.createElement('p');
  if(i===branch){
   heading.id='focusTitle';copy.id='focusNext'
  }else{
   row.setAttribute('aria-hidden','true');row.inert=true
  }
  heading.textContent=title;heading.classList.toggle('long',title.length>85);
  copy.textContent=detail;row.append(heading,copy);
  return row
 });
 focusRows.replaceChildren(...rows);
 $('#netTotal').textContent=list.reduce((sum,item)=>sum+item.n,0);
 $('#netPeriod').textContent=week.selectedOptions[0].text.replace(/–(?=\d)/,'–\u2060').replace(' ','\u00a0');
 atlas.dataset.focus=String(branch);
 pins.forEach((btn,i)=>{
  btn.setAttribute('aria-pressed',branch===i);
  btn.querySelector('b').textContent=list[i].avg+' ★'
 })
}


// An illustrative street plan for six demo locations. Coordinates belong to
// this drawing only. Ink, labels and hit areas share the same local origin.
const cityInk=$('.cityInk'), plane=$('.cityPlane'), pins=all('[data-point]');
let cityPull,locations=[],lastPlan='',mapVisible=false;
const lanes=$('#district .road');
function cityPlan(){
 const w=district.clientWidth,h=district.clientHeight;
 const key=w+'x'+h;
 if(!w||!h||lastPlan===key)return;
 lastPlan=key;
 const small=w<=700, pad=small?65:136;
 const sites=small?[[.147,.505],[.59,.639],[.09,.24],[.55,.29],[.113,.872],[.54,.9]]:
  [[.303,.56],[.6,.642],[.14,.27],[.68,.22],[.168,.854],[.778,.83]];
 const span=Math.min(w,1890);
 locations=sites.map(([x,y],i)=>{
  const left=(w-span)/2+x*span,top=y*h;
  pins[i].style.left=left+'px';pins[i].style.top=top+'px';
  return [left,top]
 });
 const dpr=Math.min(2,window.devicePixelRatio||1,Math.sqrt(4400000/(w*(h+2*pad))));
 cityInk.width=Math.round(w*dpr);cityInk.height=Math.round((h+pad*2)*dpr);
 cityInk.style.top=-pad+'px';cityInk.style.height=h+2*pad+'px';
 const c=cityInk.getContext('2d',{alpha:false});
 if(!c)return;
 c.setTransform(dpr,0,0,dpr,0,pad*dpr);
 c.fillStyle='#101410';c.fillRect(0,-pad,w,h+2*pad);
 let seed=846;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const stroke=(path,ink,width,dash=[])=>{
  c.lineWidth=width;c.strokeStyle=ink;c.setLineDash(dash);c.stroke(path);c.setLineDash([])
 };
 const line=(x,y,u,v)=>{const a=new Path2D();a.moveTo(x,y);a.lineTo(u,v);return a};
 const u=small?.75:Math.min(1.35,Math.max(.84,w/1380));
 // Different street orientations on either side of the old city.
 function ward(x0,x1,angle,north){
  const cut=new Path2D(),k=north?-.105:.115;
  cut.moveTo(x0*w-k*(h/2+pad),-pad);cut.lineTo(x1*w-k*(h/2+pad),-pad);
  cut.lineTo(x1*w+k*(h/2+pad),h+pad);cut.lineTo(x0*w+k*(h/2+pad),h+pad);cut.closePath();
  c.save();c.clip(cut);
  const mid=(x0+x1)*w/2;
  c.translate(mid,h/2);c.rotate(angle);
  const rw=((x1-x0)*w/2+Math.abs(Math.sin(angle))*(h/2+pad)+120);
  const rh=(h/2+pad+Math.abs(Math.sin(angle))*(x1-x0)*w/2+48);
  const col=[],row=[];
  for(let x=-rw;x<=rw+54;x+=u*(22+rnd()*27))col.push(x);
  for(let y=-rh;y<=rh+50;y+=u*(16+rnd()*15))row.push(y);
  for(let i=0;i<col.length-1;i++){
   for(let j=0;j<row.length-1;j++){
    const x=col[i]+2*u,y=row[j]+2*u,dx=col[i+1]-x-2*u,dy=row[j+1]-y-2*u;
    const park=rnd()<.062;
    c.fillStyle=park?'#253427':'#1c221f';c.fillRect(x,y,dx,dy);
    if(park){
     c.fillStyle='#3e513942';
     for(let q=0;q<14;q++)c.fillRect(x+rnd()*(dx-3),y+rnd()*(dy-3),3,3);
     continue
    }
    const tone=['#313631','#282e29','#333834','#252b28','#353932'];
    for(let e=0;e<2;e++){
     let a=0;
     while(a<dx-3){
      const size=Math.min(dx-a,(4+rnd()*12)*u),deep=(.17+rnd()*.29)*dy;
      c.fillStyle=tone[Math.floor(rnd()*tone.length)];
      c.fillRect(x+a,y+(e?dy-deep:0),size,deep);
      if(rnd()<.21){
       const l=1+rnd()*2;
       c.fillStyle=l>2.66?'#e4d28bab':'#aca68361';
       c.fillRect(x+a,y+(e?dy:0),l,.96)
      }
      a+=size+1.6*u
     }
    }
   }
  }
  for(const [grid,vert] of [[col,true],[row,false]])grid.forEach((v,i)=>{
   const p=vert?line(v,-rh,v,rh):line(-rw,v,rw,v);
   stroke(p,i%4?'#454b405e':'#999c7866',i%4?.68:1.26);
   if(i%4===0)stroke(p,'#e3ce8e7d',1,[1.6,6+rnd()*11,3,27])
  });
  c.restore()
 }
 ward(-.3,.16,.31,true);ward(.16,.405,-.36,true);ward(.405,.65,.14,true);
 ward(.65,.855,-.61,true);ward(.855,1.3,-.24,true);
 // The old ring, radial avenues and the outer orbital.
 const cx=w*.456,cy=h*.49;
 lanes.replaceChildren();lanes.setAttribute('viewBox','0 0 '+w+' '+h);
 function track(d){
  const path=document.createElementNS(lanes.namespaceURI,'path');
  path.setAttribute('d',d);lanes.append(path)
 }
 function avenue(p,scale=1){
  stroke(p,'#101512',6*u*scale);
  stroke(p,'#797963',3.3*u*scale);
  stroke(p,'#252923',1.65*u*scale);
  stroke(p,'#ffecaaac',1.15*u,[1.7,8,2,18,4,36])
 }
 for(const r of [.22,.395,.72]){
  const p=new Path2D();
  p.ellipse(cx,cy,Math.min(w*.93,h*2)*r,Math.min(w,h*1.65)*r*.77,-.195,0,Math.PI*2);
  avenue(p,r===.395?1.12:.9);
  if(r!==.72){
   const a=Math.min(w*.93,h*2)*r,b=Math.min(w,h*1.65)*r*.77;
   track('M'+(-a)+' 0a'+a+' '+b+' 0 1 1 '+(a*2)+' 0a'+a+' '+b+' 0 1 1 '+(-2*a)+' 0');
   lanes.lastChild.setAttribute('transform','translate('+cx+' '+cy+') rotate('+(-.195*180/Math.PI)+')')
  }
 }
 for(let i=0;i<13;i++){
  const t=(i+.28)*Math.PI*2/13;
  const X=Math.cos(t),Y=Math.sin(t),s=Math.max(w,h)*1.3;
  const p=new Path2D();
  p.moveTo(cx+X*26,cy+Y*26);
  p.bezierCurveTo(cx+X*s*.18,cy+Y*s*.13,cx+X*s*.42+Y*75,cy+Y*s*.32+X*50,cx+X*s,cy+Y*s*.87);
  avenue(p,.78)
 }
 // A dark river, lit quays and separate bridge decks.
 const river=new Path2D(),depth=small?26:Math.min(56,h*.115);
 function bank(t){return h*(.51+.16*Math.cos(t*7.8-.5)+.095*Math.sin(t*14.1+.36))}
 for(let i=-20;i<=320;i++){let t=i/300;river.lineTo(w*t,bank(t))}
 stroke(river,'#111713',depth+16);
 stroke(river,'#84866b',depth+9);stroke(river,'#252b24',depth+7);
 stroke(river,'#b3a574',depth+2);
 stroke(river,'#0a1112',depth);
 stroke(river,'#0f1b1b',depth*.66);
 for(const t of [.079,.247,.405,.525,.684,.857,.972]){
  const a=t*w,b=bank(t),angle=Math.atan2(bank(t+.001)-bank(t-.001),.002*w);
  c.save();c.translate(a,b);c.rotate(angle);
  const len=depth*.5+9;
  avenue(line(0,-len,0,len),1.2);
  const x=Math.sin(angle)*len,y=Math.cos(angle)*len;
  track('M'+(a-x)+' '+(b+y)+' L'+(a+x)+' '+(b-y));
  for(const side of [-1,1])for(const end of [-1,1]){
   c.fillStyle='#e6d896';c.fillRect(side*2-1,end*(len-5)-1,2,2)
  }
  c.restore()
 }
}
for(const pin of pins){
 const ring=document.createElement('i');ring.className='echo';ring.setAttribute('aria-hidden','true');pin.append(ring)
}
const planObserver=new IntersectionObserver(entries=>{
 mapVisible=entries[entries.length-1].isIntersecting;
 if(mapVisible)cityPlan()
},{rootMargin:'650px 0px'});
planObserver.observe(district);
const resizePlan=()=>{if(mapVisible)cityPlan()};
if(window.ResizeObserver)new ResizeObserver(resizePlan).observe(district);
else addEventListener('resize',resizePlan);
function illuminate(){
 cityPlan();
 const first=!atlas.classList.contains('lit');
 atlas.classList.add('lit');
 if(motion.matches||usingKeys||!plane.animate||!locations.length){
  cityPull?.cancel();
  for(const pin of pins)pin.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
  return
 }
 const [x,y]=locations[branch];
 cityPull?.cancel();
 if(first){
  plane.style.transformOrigin=x+'px '+y+'px';
  cityPull=plane.animate([{transform:'scale(1.17)'},{transform:'scale(1)'}],{duration:1540,easing:'cubic-bezier(.15,.65,.19,1)'});
 }
 if(first&&!frugal)Array.from(lanes.children).forEach((path,i)=>{
  const length=path.getTotalLength(),unit=i<2?length/8:length;
  path.style.strokeDasharray=(i<2?6:3)+' '+(unit-(i<2?6:3));
  path.animate([{strokeDashoffset:0,opacity:0},{opacity:.91,offset:.24},{opacity:.76,offset:.72},{strokeDashoffset:(i%2?-1:1)*unit,opacity:0}],
    {duration:i<2?2900:1600,delay:260+i*155,iterations:2,easing:'linear'})
 });
 pins.forEach((pin,j)=>{
  const [u,v]=locations[j],delay=first&&j!==branch?80+Math.round(Math.hypot(u-x,v-y)/district.clientWidth*460):0;
  pin.getAnimations({subtree:true}).forEach(a=>a.cancel());
  if(first||j===branch){
   if(first)pin.animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:490,delay,fill:'backwards',easing:'ease-out'});
   const ring=pin.querySelector('.echo');

   ring.animate([{opacity:.86,transform:'scale(.34)'},{opacity:0,transform:'scale(1.72)'}],{duration:1550,delay:delay+100,easing:'ease-out'})
  }
 });
 enter($('#focusRows > div:not([inert])'));
}
new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)&&!atlas.classList.contains('lit'))illuminate()}, {rootMargin:'0px 0px -15% 0px'}).observe(district);

all('[data-point]').forEach(btn=>btn.onclick=()=>{branch=+btn.dataset.point;report()});
$('#swapPoint').onclick=()=>{branch=(branch+1)%cafes.length;report()};
$('#replayNet').onclick=()=>{atlas.classList.remove('lit');void atlas.offsetWidth;illuminate()};


// A worked example. Timings and outcomes belong to the business, never to the QR ledger.
const outcome=$('#outcome');
const lesson=[
 ['Блюда ждали официанта','Кухня готовила вовремя. Задержку заметили, когда сверили время готовности и\u00a0подачи. На\u00a0утреннюю смену поставили второго официанта.','Завтраки подают быстрее','Кафе сверило время от\u00a0заказа до\u00a0подачи по\u00a040\u00a0утренним чекам за\u00a0каждую неделю. В\u00a0среднем гость ждал на\u00a09\u00a0минут меньше.','Время подачи','мин',24,15],
 ['Между записями нет запаса','Администратор сверил расписание с\u00a0началом визитов. После сложного окрашивания оставили 15\u00a0минут на\u00a0подготовку места.','Меньше задержек между визитами','Салон сравнил по\u00a050\u00a0записей за\u00a0две недели. На\u00a0второй неделе с\u00a0опозданием больше десяти минут начались два визита.','Задержки','из\u00a050',8,2],
 ['В\u00a0регистратуре час пик','Администратор сверил журнал звонков с\u00a0расписанием. С\u00a08\u00a0до\u00a010\u00a0утра на\u00a0звонки стал отвечать ещё\u00a0один сотрудник.','Меньше пропущенных звонков','В\u00a0журнале телефонии сравнили по\u00a0100\u00a0утренних звонков за\u00a0каждую неделю. Пропущенных стало на\u00a0восемь меньше.','Пропущено','из\u00a0100',12,4],
 ['Смету меняли без\u00a0звонка','Мастер сверил заказ\u2011наряды. Теперь до\u00a0начала дополнительных работ он\u00a0звонит клиенту и\u00a0присылает новую смету.','Меньше расхождений в\u00a0счёте','Сервис сравнил по\u00a030\u00a0заказ\u2011нарядов за\u00a0каждую неделю. Расхождений с\u00a0последней согласованной сметой стало на\u00a0пять меньше.','Расхождения','из\u00a030',6,1],
 ['Стойка не\u00a0знала о\u00a0готовых номерах','Руководитель сверил время уборки и\u00a0выдачи ключей. Теперь горничная отмечает готовность номера сразу после проверки.','Гости быстрее получают ключи','Отель сопоставил по\u00a040\u00a0заселений за\u00a0каждую неделю. В\u00a0журнале стойки среднее время ожидания сократилось на\u00a011\u00a0минут.','До\u00a0выдачи ключей','мин',18,7]
][sector];
const [actionTitle,actionCopy,finalTitle,finalCopy,metric,unit,from,to]=lesson;
const beats=[
 ['«'+doc[9].replace(/\.$/,'')+'»',doc[11]+' Управляющий открыл отчёт по\u00a0Садовой и\u00a0решил проверить, где\u00a0теряется время.'.replace('где\u00a0теряется время',sector===3?'как\u00a0менялась смета':'где\u00a0теряется время'),3,'сообщения','8–\u206014\u00a0декабря'],
 [actionTitle,actionCopy,from,unit,metric+' до\u00a0изменений'],
 [finalTitle,finalCopy,to,unit,metric+' через неделю']
];
// Reserve the full story copy at the actual width. Hidden rows never contain controls.
for(const [heading,body] of beats){
 const row=document.createElement('div'),title=document.createElement('h2'),copy=document.createElement('p');
 row.setAttribute('aria-hidden','true');row.inert=true;
 title.textContent=heading;copy.textContent=body;
 row.append(title,copy);$('#turnRows').append(row)
}
const stops=all('#outcome [data-beat]'),progress=$('#hand'),value=$('#quantity');
const face=$('#scaleMarks');
for(let i=0;i<60;i++){
 const line=document.createElementNS('http://www.w3.org/2000/svg','line');
 for(const [k,v] of Object.entries({x1:200,x2:200,y1:12,y2:i%5?18:25,transform:'rotate('+6*i+' 200 200)'}))line.setAttribute(k,v);
 face.append(line)
}
let current=0,frameId=0,dialIntro;
function beat(n,animate=true){
 dialIntro?.cancel();current=n;const [head,copy,end,label,caption]=beats[n];
 outcome.dataset.beat=n;
 stops.forEach((el,i)=>el.setAttribute('aria-pressed',i===n));
 $('#turnTitle').textContent=head;
 $('#turnTitle').setAttribute('aria-label',head+' · '+caption+' — '+end+' '+label+(n===2?', было '+from+' '+unit:''));$('#turnText').textContent=copy;
 $('#measure').textContent=label;$('#clockCaption').textContent=caption;
 $('#nextBeat').firstElementChild.textContent=['Решение','Через неделю','Сначала'][n];
 const start=Number(value.textContent);
 cancelAnimationFrame(frameId);
 const play=animate&&!motion.matches&&!usingKeys;
 const begin=performance.now();
 const time=now=>{
  const t=play?Math.max(0,Math.min(1,(now-begin)/420)):1;
  value.textContent=Math.round(start+(end-start)*(1-(1-t)**4));
  if(t<1)frameId=requestAnimationFrame(time)
 };
 time(begin);
 progress.style.strokeDashoffset=100-([30,86,86*to/from][n]);
 $('#beforeMark').textContent=n===2?'Было '+from+' '+unit:'';
 if(play)enter($('#turnRows').firstElementChild);
}
stops.forEach((el,i)=>el.onclick=()=>beat(i));
$('#nextBeat').onclick=()=>beat((current+1)%3);
beat(0,false);
new IntersectionObserver((entries,observer)=>{
 if(!entries.some(entry=>entry.isIntersecting))return;
 observer.disconnect();outcome.classList.add('inFrame');
 if(motion.matches||current!==0||!face.animate)return;
 face.animate([{transform:'rotate(-40deg)',opacity:0},{transform:'rotate(0)',opacity:1}],{duration:1250,easing:'ease-out'});
 dialIntro=progress.animate([{strokeDashoffset:100},{strokeDashoffset:70}],{duration:680,easing:'ease-out'})
},{threshold:.22}).observe(outcome);

// Report depth follows the reader. Keep the selected branch and all filters.
const panel=$('#report'),modes=all('[data-depth]');
function depth(mode){
 panel.dataset.depth=mode;
 modes.forEach(b=>b.setAttribute('aria-pressed',b.dataset.depth===mode));
 $('#compactStats').hidden=mode!=='one';$('#agencyView').hidden=mode!=='agency';
 $('#showMoreData').hidden=mode==='network';
 $('#showMoreData').setAttribute('aria-expanded',mode==='network');
}
function digest(d){
 $('#compactStats').innerHTML=[['Оценки',d.n],['Сообщения',d.letters],['На\u00a0карты',d.clicks]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('');
 $('#agencyView strong').textContent=doc[5]+' · '+week.selectedOptions[0].text;
 $('#agencyView p').textContent=['Оценки','Сообщения','Переходы на\u00a0карты'].map((name,k)=>name+' — '+cafes.reduce((sum,_,i)=>sum+stats(i)[['n','letters','clicks'][k]],0)).join(' · ');
}
modes.forEach(b=>b.onclick=()=>depth(b.dataset.depth));
$('#showMoreData').onclick=e=>{
 const expanded=e.currentTarget.getAttribute('aria-expanded')==='true';
 e.currentTarget.setAttribute('aria-expanded',!expanded);
};
$('#openBrief').onclick=weekPrint;
const compact=matchMedia('(max-width:700px)');
let pickedDepth=false;
modes.forEach(b=>b.addEventListener('click',()=>{pickedDepth=true}));
compact.addEventListener?.('change',()=>{if(!pickedDepth)depth(compact.matches?'one':'network')});
depth(compact.matches?'one':'network');
$('.netActions a').addEventListener('click',()=>{pickedDepth=true;depth('network')});
function openDeepLink(){
 if(['#employees','#funnelStart','#branches'].includes(location.hash))depth('network')
}
addEventListener('hashchange',openDeepLink);openDeepLink();
$('.turnFoot a').addEventListener('click',()=>{branch=0;week.value='0';clearFilters();report()});
$('.followStory').addEventListener('click',()=>beat(0,false));

render();report();
const steps=all('.thread article');
function trace(){
 const line=innerHeight*.51;
 for(const item of steps){
  const {top,height}=item.getBoundingClientRect();
  const progress=motion.matches?1:Math.min(1,Math.max(0,(line-top-20)/height));
  item.classList.toggle('arrived',motion.matches||top<=line);
  item.style.setProperty('--progress',progress);
 }
}
let tracking;
function syncStory(){if(!tracking)tracking=requestAnimationFrame(()=>{tracking=0;trace()})}
addEventListener('scroll',syncStory,{passive:true});addEventListener('resize',syncStory);trace();
const caseItems=all('#cases details');
const faqItems=all('#questions details');
if(faqItems.length>6 && !location.hash.startsWith('#questions')){
 const more=document.createElement('button');
 more.className='link moreQuestions';more.setAttribute('aria-expanded','false');
 const show=value=>{
   for(const q of faqItems.slice(6))q.hidden=!value;
   more.setAttribute('aria-expanded',String(value));
   more.textContent=value?'Свернуть вопросы ↑':'Все\u00a0вопросы ('+faqItems.length+') ↓';
 };
 show(false);$('#questions').append(more);
 more.onclick=()=>{
  const reveal=more.getAttribute('aria-expanded')!=='true';show(reveal);
  if(reveal){faqItems[6].querySelector('summary').focus({preventScroll:true});go('#questions details:nth-child(7)')}
  else {go('#faq');more.focus({preventScroll:true})}
 }
}
caseItems.forEach(item=>item.ontoggle=()=>{
 if(!item.open)return;
 caseItems.forEach(other=>{if(other!==item)other.open=false});
 if(item.getBoundingClientRect().bottom>0 && item.getBoundingClientRect().top<topbar.offsetHeight)item.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'})
});

function utmSearch(){let tags=new URLSearchParams();for(const [k,v] of new URLSearchParams(location.search))if(/^utm_(source|medium|campaign|term|content)$/.test(k)&&/^[a-zа-яё0-9._ -]{1,85}$/i.test(v)&&!/[0-9]{10}/.test(v))tags.set(k,v);return tags.size?"?"+tags:""}
for(const a of all(".choose a"))a.search=utmSearch();
let placeTouched=false;
const tabs=$('#industry'),shots=$('#shots'),sceneText=$('#sceneText');
const panels=industries.map(([label,title,detail],i)=>{
 const btn=document.createElement('button');
 btn.type='button';btn.dataset.place=i;btn.textContent=label;
 btn.setAttribute('aria-controls','sceneText');tabs.append(btn);
 const text=document.createElement('div'),heading=document.createElement('h3'),copy=document.createElement('p');
 heading.textContent=title;copy.textContent=detail;
 text.append(heading,copy);sceneText.append(text);
 return {btn,text}
});
// Decode the next poster off-screen. A late response cannot replace the current one.
const photos=new Map();
let galleryNear=false,posterId=0;
function getShot(i){
 if(photos.has(i))return photos.get(i);
 const img=new Image();
 img.alt='';img.decoding='async';img.draggable=false;
 img.style.setProperty('--focus',industries[i][4]+'%');
 const job=new Promise(resolve=>{
  img.onerror=()=>{photos.delete(i);resolve(null)};
  img.onload=async()=>{try{await img.decode()}catch{}resolve(img)};
  img.src=root+'media/'+(i?'industry'+i:'table0'+(frugal?'-light':''))+'.webp'+(i?'':'?v=58')
 });
 photos.set(i,job);return job
}
async function setShot(i){
 const serial=++posterId;
 shots.setAttribute('aria-busy','true');
 const prior=shots.querySelector('img:last-child');
 const timer=setTimeout(()=>{if(serial===posterId)shots.classList.add('pending')},155);
 const image=await getShot(i);
 clearTimeout(timer);
 if(serial!==posterId)return;
 shots.classList.remove('pending');
 shots.removeAttribute('aria-busy');
 shots.classList.toggle('shotMissing',!image);
 if(!image){
  const failed=document.createElement('span');failed.className='shotNotice';
  failed.textContent='Фото недоступно';
  shots.replaceChildren(failed);return
 }
 if(prior===image)return;
 if(!prior||motion.matches||usingKeys||!image.animate){shots.replaceChildren(image)}
 else{
  // Keep the previous photograph underneath until the new one is opaque.
  prior.getAnimations().forEach(a=>a.cancel());
  shots.replaceChildren(prior,image);
  const fade=image.animate([{opacity:0},{opacity:1}],{duration:225,easing:'ease-out'});
  fade.onfinish=()=>{if(shots.lastElementChild===image)prior.remove()}
 }
 if(!frugal&&!document.hidden)getShot((i+1)%panels.length)
}
function choosePlace(i,user=true){
 if(user)placeTouched=true;
 const next=(i+panels.length)%panels.length;
 if(user&&place===next){if(shots.classList.contains('shotMissing'))setShot(place);return}
 place=next;
 const name=industries[place][0];
 shots.setAttribute('aria-label','Открыть демо · '+name);
 if(galleryNear||user)setShot(place);
 $('#sceneControl').setAttribute('aria-label','Смотреть видео · '+name+' · 30\u00a0секунд');
 panels.forEach(({btn,text},k)=>{
  btn.setAttribute('aria-pressed',k===place);
  text.setAttribute('aria-hidden',k!==place);
  text.inert=k!==place
 });
 const link=$('#fullStory');
 link.href=root+route.slugs[place]+'/'+utmSearch();
 link.textContent='Весь сценарий · '+name+' ↗';
 link.hidden=place===sector&&route.industry;
 $('#counter').textContent=name+'   /   0'+(place+1);
 if(user)enter(panels[place].text)
}
const nearGallery=new IntersectionObserver((entries,observer)=>{
 if(!entries.some(entry=>entry.isIntersecting))return;
 observer.disconnect();galleryNear=true;setShot(place)
},{rootMargin:'650px 0px'});
if(location.hash==='#places')galleryNear=true;
else nearGallery.observe(shots);
tabs.addEventListener('keydown',e=>{
 const move={ArrowRight:1,ArrowLeft:-1,Home:-place,End:panels.length-1-place}[e.key];
 if(move===undefined)return;
 e.preventDefault();choosePlace(place+move);panels[place].btn.focus({preventScroll:true})
});

tabs.onclick=e=>{const btn=e.target.closest('[data-place]');if(btn)choosePlace(+btn.dataset.place)};
all('[data-dir]').forEach(b=>b.onclick=()=>choosePlace(place+Number(b.dataset.dir)));
let touch,lastSwipe=-Infinity;
$('.gallery').addEventListener('touchcancel',()=>{touch=null},{passive:true});
$('.gallery').addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
$('.gallery').addEventListener('touchend',e=>{if(!touch)return;let dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4){lastSwipe=performance.now();choosePlace(place-Math.sign(dx))}touch=null},{passive:true});
choosePlace(sector,false);
const box=$('#content');
function modal(eye,title,html){
 box.innerHTML='<div class="type">'+eye+'</div><h2 id="modalTitle" tabindex="-1">'+title+'</h2>'+html;
 if(!dialog.open)dialog.showModal();
 box.scrollTop=0;dialog.scrollTop=0;$('#modalTitle').focus({preventScroll:true});enter(box);
}
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
function visitExample(i){
 if(i===sector){if(selected!==0)startCafe(0,true);openGuest();return}
 const target=new URL(root+route.slugs[i]+'/'+utmSearch(),document.baseURI);
 target.searchParams.set('c','0');
 location.assign(target.href);
}
function sample(){visitExample(place)}
$('#sample').onclick=sample;
shots.onclick=e=>{if(e.detail===0||performance.now()-lastSwipe>400)sample()};
const count=$('#count'),range=$('#range'),calc=$('#estimate');
const goals=['Собирать отзывы','Сравнивать филиалы','Вести клиентов агентства'];
const labels=industries.map(x=>x[0]).concat('Другой бизнес');
let amount=1,configured=route.industry,plan={place:route.industry?sector:null,goal:null},draftPlan=null;
function tariff(n){
 const multi=n>5,base=n===1?3000:multi?10000:5000;
 return {name:n===1?'Старт':multi?'Сеть':'Бизнес',cost:(multi?'от\u00a0':'')+num(base)+'\u00a0₽',unit:num(Math.round(base/n))+'\u00a0₽',details:n===1?'Одна точка. Страница заведения, QR\u2011код и\u00a0базовая статистика. Уточните подключение уведомлений в\u00a0Telegram.':multi?'Сопровождение сети. Обсудите работу с\u00a0карточками и\u00a0выгрузку отчётов. Состав работ и\u00a0итоговую цену согласуем отдельно.':'До\u00a0пяти адресов, оформление страницы под\u00a0ваш бренд и\u00a0аналитика по\u00a0филиалам.'}
}
function advice(n,g){
 if(g===2)return 'Согласуйте с\u00a0первым клиентом площадки и\u00a0дату разбора отчёта. Условия работы с\u00a0несколькими компаниями обсуждаются отдельно.';
 if(g===1)return n>1?'Сравните оценки филиалов за\u00a0одну неделю. Проверьте, сколько ответов собрал каждый адрес.':'Пока у\u00a0вас один адрес, сравните две недели. Сравнение филиалов появится в\u00a0плане после добавления второго адреса.';
 return 'Подготовьте ссылки на\u00a0карты и\u00a0выберите, кто будет разбирать сообщения.'
}
function recap(){
 const contact=$('#connect'),visual=Number.isInteger(plan.place)&&plan.place>=0&&plan.place<industries.length;
 contact.classList.toggle('chosen',visual);$('#venue').hidden=!visual;
 if(visual)contact.style.setProperty('--scene','url("'+new URL(root+'media/'+(plan.place?'industry'+plan.place:'table0-light')+'.webp?v=55',document.baseURI).href+'")');
 else contact.style.removeProperty('--scene');
 const ag=plan.goal===2,t=tariff(amount),placeName=labels[plan.place],point=amount===1?'1\u00a0адрес':num(amount)+'\u00a0'+(amount%10===1&&amount%100!==11?'адрес':amount%10>=2&&amount%10<=4&&!(amount%100>=12&&amount%100<=14)?'адреса':'адресов');
 $('#connect h2').textContent=ag?'Начнём с\u00a0первого клиента?':configured&&amount>1?'Подключим ваши филиалы?':'Начнём с\u00a0одного\u00a0адреса?';
 $('#recap').textContent=configured?[(ag?'Пилот для\u00a0агентства':''),placeName,point].filter(Boolean).join(' · ')+'\n'+t.name+'. После пробного периода\u00a0— '+t.cost+' в\u00a0месяц':'Уточним адрес и\u00a0площадки для\u00a0отзывов. Подготовим QR\u2011код и\u00a0настроим, кому придут сообщения гостей.';
 $('#copyPlan').hidden=!configured;$('#copyStatus').textContent='';
 const info=$('#briefPlan');info.hidden=!configured;
 info.textContent=ag?'Расчёт для\u00a0одной компании. Условия агентства согласуются отдельно.':plan.goal===1&&amount===1?'Для\u00a0одного адреса сравните показатели по\u00a0неделям.':plan.goal!==null?advice(amount,plan.goal):t.details;
 $('#summary').textContent=configured?$('#recap').textContent:'Тариф и\u00a0число адресов обсудим при\u00a0подключении.';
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
 all('[data-tier]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.tier)===(n===1?1:n<=5?2:6)));
 $('#toLead').innerHTML='Подключить «'+t.name+'» '+link;
 const last=calc.querySelector('h3')?.textContent;
 calc.innerHTML='<h3>'+t.name+'</h3><strong>'+t.cost+'<small> / мес.</small></strong><p>'+(n>1&&n<=5?'В\u00a0среднем '+t.unit+' за\u00a0адрес. ':'')+t.details+'</p>';
 if(last&&last!==t.name&&!sliding)enter(calc);
 $('#limit').textContent='Введите от\u00a01\u00a0до\u00a01\u00a0000\u00a0адресов. Ползунок до\u00a0'+num(hi)+'.';
 $('#cost .actions').hidden=false;recap()
}
function readCount(){
 if(!count.validity.valid||!count.value||!/^[0-9]+$/.test(count.value)){
  count.setAttribute('aria-invalid','true');
  $('#limit').textContent='Введите целое число от\u00a01\u00a0до\u00a01\u00a0000.';
  calc.innerHTML='<h3>Уточните число адресов</h3><p>Выберите готовый вариант или\u00a0исправьте число.</p>';
  all('[data-tier]').forEach(el=>el.setAttribute('aria-pressed','false'));$('#cost .actions').hidden=true;all('[data-sign]').forEach(b=>b.disabled=false);all('[data-count]').forEach(b=>b.setAttribute('aria-pressed','false'));return;
 }
 quote(+count.value)
}
$('#presets').innerHTML=[1,2,5,10,50].map(n=>'<button class="pill" data-count="'+n+'">'+n+'</button>').join('');
all('[data-count]').forEach(b=>b.onclick=()=>quote(Number(b.dataset.count)));
all('[data-sign]').forEach(b=>b.onclick=()=>quote(Math.min(1000,Math.max(1,amount+Number(b.dataset.sign)))));
count.oninput=readCount;
count.onkeydown=e=>{if(e.key==='Enter')count.blur()};
range.oninput=()=>quote(+range.value,true,true);
all('[data-tier]').forEach(el=>el.onclick=()=>{
 const n=+el.dataset.tier;
 if(el.getAttribute('aria-pressed')!=='true'||count.getAttribute('aria-invalid')==='true')quote(n);
 if(mobile.matches)go('.calc')
});
quote(1,false);
function keepSelection(){configured=true;if(placeTouched){plan.place=place;placeTouched=false}recap()}
$('#toLead').onclick=keepSelection;
$('.trial a').onclick=keepSelection;
$('.tryFree').onclick=keepSelection;
$('#proofMethod').onclick=()=>{
 const hidden=!$('#proofMath').hidden;
 $('#proofMath').hidden=hidden;
 $('#proofMethod').setAttribute('aria-expanded',String(!hidden));
 $('#proofMethod i').textContent=hidden?'+':'−'
};
function options(items,active=-1){return '<div class="options">'+items.map((v,i)=>'<button data-option="'+i+'" aria-pressed="'+(i===active)+'">'+v+link+'</button>').join('')+'</div>'}
function optionsClick(cb){all('[data-option]').forEach(b=>b.onclick=()=>cb(+b.dataset.option))}
function begin(goal=plan.goal,industry=placeTouched?place:plan.place,step=0){
 draftPlan={goal,place:industry,count:amount};quiz(step)
}
function quiz(i){
 const d=draftPlan,back='<button id="back" class="link">Назад</button>';
 if(i===0){
 d.fromCase=false;
 modal('План запуска · 1 из 3','Что вы хотите сделать?',options(goals,d.goal));
 optionsClick(k=>{d.goal=k;quiz(1)})
 }
 if(i===1){
 modal(d.fromCase?'План запуска':'План запуска · 2 из 3',d.goal===2?'Кого подключим первым?':'Что у вас за бизнес?',options(labels,d.place)+back);
 optionsClick(k=>{d.place=k;quiz(2)});$('#back').onclick=()=>quiz(0)
 }
 if(i===2){
 modal(d.fromCase?'Ваш план · '+labels[d.place]:'План запуска · 3 из 3','Сколько адресов подключим?','<p>'+(d.goal===2?'Для первого клиента укажите число адресов одной компании.':d.fromCase?'Укажите число адресов вашей компании. Рассчитаем стоимость и предложим, где разместить QR-код.':'Число из калькулятора можно изменить.')+'</p><input id="number" aria-label="Число адресов" type="number" inputmode="numeric" min="1" max="1000" required value="'+d.count+'"><div class="actions"><button class="btn" id="next">Показать план</button>'+back+'</div>');
 const field=$('#number');
 field.enterKeyHint='next';
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#next').click()}};
 field.oninput=()=>{if(field.validity.valid)d.count=+field.value};
 $('#next').onclick=()=>{if(!field.reportValidity())return;d.count=+field.value;quiz(3)};$('#back').onclick=()=>quiz(1)
 }
 if(i===3){
 const example=industries[d.place],ag=d.goal===2,t=tariff(d.count);
 modal('Ваш план · '+labels[d.place],ag?'Пилот у первого клиента':'Тариф «'+t.name+'»','<p>Адресов — '+d.count+'. Для одной компании — '+t.cost+' в месяц.</p><p>'+(example?example[2]:'Выберите место для QR-кода рядом с кассой.')+'</p><p>'+advice(d.count,d.goal)+'</p><div class="actions"><button id="finish" class="btn">К заявке '+link+'</button>'+back+'</div>');
 $('#finish').onclick=()=>{plan={goal:d.goal,place:d.place};placeTouched=false;quote(d.count);dialog.close();go('#request')};$('#back').onclick=()=>quiz(2)
 }
}
all('.casePlan').forEach(el=>el.onclick=()=>{
 const n=+el.dataset.size;
 draftPlan={goal:n>1?1:0,place:+el.dataset.case,count:configured?amount:n,fromCase:true};quiz(draftPlan.place===5?1:2)
});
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
  const discussion=i<2?doc[15+now*2+i]:moreSteps[(i-2+now)%4];
  const bars=x.b.map((v,j)=>'<div>'+(j+1)+' ★<i style="border-width:'+Math.max(0,v/Math.max(...cafes.flatMap((_,j)=>stats(j).b))*13)+'mm"></i>'+v+'</div>').join('');
  return '<section><h3>'+name+' <b>'+x.avg+' ★</b></h3><p>Визитов — '+x.visits+' · Оценок — '+x.n+' · Сообщений — '+x.letters+' · Переходов — '+x.clicks+' ('+String(x.rate).replace('.',',')+'%)</p><p>'+delta+'</p><div class="histPrint">'+bars+'</div><p>'+x.reason+'</p><p><b>'+discussion+'</b></p></section>'
 }).join('');
 const title=doc[5]+' · '+head;
 const template='<div class="clientReport">'+view+'<small>Учебные данные. '+(now?'Показана первая неделя и её сопоставление со второй.':'В цифрах учтены действия в демо.')+' На графике и в сводке — оценки REVMAP. Переходы не подтверждают публикаций. Тексты гостей из демо в выгрузку не входят.</small></div>';
 const reportTitle='REVMAP · '+title;
 modal('Отчёт для клиента',doc[5]+' <span class="period">'+head+'</span>',template+'<div class="actions"><button class="btn" id="print">Печать / PDF</button><button class="link" id="save">Скачать TXT</button><button class="link" id="compare">К аналитике</button></div>');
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
// Static Pages uses the existing REVMAP contact form. A production build can enable /api/leads.
const form=$('#leadForm'),send=$('#sendLead'),feedback=$('#feedback');
if(route.channel==='api'){
 $('#optional').open=true;$('#optional summary').textContent='Компания и город';
 form.elements.company.required=form.elements.city.required=true;
}
// Leave browser validation intact until the enhanced form is ready.
const contactFields=['name','phone','company','city','consent'].map(key=>form.elements[key]);
function checkField(field){
 const val=field.value.trim(),key=field.name;
 let msg='';
 if(key==='consent'){
  if(!field.checked)msg='Для ответа на заявку нужно ваше согласие.'
 }else if(field.required&&!val){
  msg=({name:'Укажите ваше имя.',phone:'Укажите телефон для связи.',company:'Укажите компанию.',city:'Укажите город.'})[key]
 }else if(key==='phone'){
  if(!/^\+?[0-9() \u00a0\u202f\u2010\u2011\u2013-]+$/.test(val)||!/^\d{7,15}$/.test(val.replace(/\D/g,'')))msg='Введите телефон с кодом города или оператора.'
 }else if((val||field.required)&&val.length<2)msg='Введите хотя бы два символа.';
 const id='error-'+key;
 let note=document.getElementById(id);
 if(!msg){
  note?.remove();field.removeAttribute('aria-invalid');field.removeAttribute('aria-describedby');return true
 }
 if(!note){
  note=document.createElement('small');note.id=id;note.className='inputError';
  field.closest('label').after(note)
 }
 note.textContent=msg;field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',id);
 const more=field.closest('details');if(more)more.open=true;
 return false
}
function checkContact(){
 const invalid=contactFields.filter(field=>!checkField(field));
 if(!invalid.length)return true;
 invalid[0].focus({preventScroll:true});
 invalid[0].scrollIntoView({block:'center',behavior:'instant'});return false
}
form.addEventListener('input',e=>{
 if(e.target.getAttribute('aria-invalid'))checkField(e.target);
 if(!busy&&!done){e.target.setCustomValidity('');caseKey=''}
});
form.noValidate=true;

let busy=false,done=false,caseKey='',lastSubmit=0;
function showState(message,success=false){
 feedback.textContent=message;feedback.classList.toggle('ok',success);
 feedback.focus({preventScroll:true});if(feedback.getBoundingClientRect().bottom>innerHeight||feedback.getBoundingClientRect().top<topbar.offsetHeight)feedback.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});
 if(!success)$('#fallback').hidden=false;
}
function contactData(){
 const data=Object.fromEntries(new FormData(form));
 const params=Object.fromEntries([...destination.searchParams].map(([k,v])=>[k,v]));
 return {name:data.name.trim(),phone:data.phone.trim().replace(/[\u00a0\u202f]/g,' ').replace(/[\u2010\u2011\u2013]/g,'-'),company:data.company.trim(),city:data.city.trim(),
 branches:configured?amount:null,role:plan.goal===2?'Агентство':'Представитель бизнеса',
 industry:labels[plan.place]||'Уточнить',selectedPlan:configured?tariff(amount).name:'Обсудить',
 goal:goals[plan.goal]||'Подключение',consent:data.consent==='yes',...params};
}
function cf7(data){
 const body=new FormData();
 const business=[data.company||'Название уточнить',data.city||'Город уточнить',data.industry,data.goal,data.branches?'Адресов — '+data.branches:'',data.selectedPlan].filter(Boolean).join(' · ');
 const fields={_wpcf7:'12',_wpcf7_version:'6.1.6',_wpcf7_locale:'ru_RU',_wpcf7_unit_tag:'wpcf7-f12-p47-o1',_wpcf7_container_post:'47',_wpcf7_posted_data_hash:'',_wpcf7dtx_version:'5.0.6','text-987':data.name,'tel-844':data.phone,'text-554':business,'acceptance-675':'1'};
 for(const [key,v] of Object.entries(fields))body.append(key,v);
 for(const [key,v] of Object.entries(data))if(key.startsWith('utm_'))body.append(key.replace('_','-'),v);
 return body;
}

form.addEventListener('focusin',()=>analytics('lead_form_open'),{once:true});
form.onsubmit=async e=>{
 e.preventDefault();
 if(done||busy||form.elements.website.value||!checkContact())return;
 const data=contactData();
 if(!navigator.onLine){showState('Нет подключения. Проверьте интернет и отправьте заявку ещё раз.');return}
 if(Date.now()-lastSubmit<2000){
  feedback.textContent='Подождите пару секунд перед повторной отправкой.';return
 }
 lastSubmit=Date.now();busy=true;
 form.setAttribute('aria-busy','true');send.setAttribute('aria-busy','true');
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
  showState('Заявка принята. Свяжемся с вами по указанному телефону.',true);
  analytics('lead_submit_success',{sector:doc[0],plan:data.selectedPlan});
 }catch{
  showState('Ответ не получен. Заявка могла дойти. Перед повторной отправкой проверьте связь.');
  analytics('lead_submit_error');
 }finally{
  clearTimeout(timer);busy=false;form.removeAttribute('aria-busy');send.removeAttribute('aria-busy');
  if(!done){send.disabled=false;send.innerHTML='Запросить 14 дней бесплатно '+link;form.querySelector('fieldset').disabled=false}
 }
};
send.disabled=false;


// The stand is a stable scan target. Playback only begins on a deliberate press.
const overview=$('#overview'),movie=overview.querySelector('video'),state=$('#watchState');
const picture=document.createElement('div');
picture.className='overviewPicture';movie.before(picture);picture.append(movie);
const overviewPlayer=modalFilm(overview,movie);picture.append(overview.querySelector('.filmPanel'));
const titles=['Кафе','Салон','Клиника','Автосервис','Отель'];
const transcripts=[
 $('#storyTranscript').textContent,
 'Клиентка сообщает о задержке. После окрашивания оставляют запас времени. В примере из 50 визитов сначала восемь, затем два начинаются с опозданием больше десяти минут.',
 'Пациентка не сразу дозвонилась. В часы пик к звонкам подключается второй администратор. В примере число пропущенных звонков сократилось с 12 до 4 из 100.',
 'При выдаче ключей клиент пишет, что не понял итоговую цену. Мастер начинает согласовывать доплату заранее. В учебном примере вместо шести расхождений со сметой осталось одно на 30 заказов.',
 'Гость сообщает о задержке заселения. Горничная теперь сразу сообщает о готовности номера. В учебном примере среднее ожидание ключей сократилось с 18 до 7 минут.'
];
let watchPlace=0,fromGallery=false;
function overviewFilm(i,context=false){
 if(overview.open)return;
 watchPlace=i;fromGallery=context;
 const portrait=matchMedia('(orientation: portrait)').matches;
 const asset=i?'story'+i:'overview';
 const src=root+'media/'+asset+(portrait?'-mobile':'')+(!i&&conn?.saveData?'-lite':'')+'.mp4?v=56';
 const title=titles[i]+' · REVMAP за 30 секунд';
 $('#storyTranscript').textContent=transcripts[i];
 overview.setAttribute('aria-label',title);
 $('.screenTop span').textContent=title;
 movie.setAttribute('aria-label',title);
 $('#watchDemo').innerHTML='Открыть демо '+link;
 overview.showModal();state.textContent='Загружаем…';
 overviewPlayer.open(src,()=>{movie.controls=true});
}
$('[data-overview]').onclick=()=>overviewFilm(sector);
$('#sceneControl').onclick=()=>overviewFilm(place,true);
movie.onplaying=()=>state.textContent='Учебный пример';
movie.onwaiting=()=>state.textContent='Загружаем…';
movie.onerror=()=>{if(overview.open)state.textContent='Видео недоступно'};
movie.onended=()=>state.textContent='Попробуйте сами';
$('#endOverview').onclick=()=>overview.close();
overview.onclose=overviewPlayer.clear;
$('#watchDemo').onclick=()=>{
 overview.close();
 if(fromGallery)sample();else if(watchPlace===sector||!watchPlace)openGuest();else visitExample(watchPlace)
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)movie.pause()});

const query=new URLSearchParams(location.search);
const analytics=(event,context={})=>document.dispatchEvent(new CustomEvent('revmap:stage',{detail:{event,...context}}));
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');if(!el)return;
 const ev=el.matches('[data-point],#swapPoint')?'branch_compare':el.matches('[data-star]')?'demo_rating_selected':el.matches('#toLead')?'pricing_selected':el.matches('[data-play]')?'demo_start':el.matches('[data-submit],[data-to]')?'demo_action':el.matches('#finish')?'plan_confirm':el===lead?'fallback_open':el.matches('[href="#report"],[data-results]')?'report_open':null;
 if(ev)analytics(ev,{sector:doc[0]})
});

if(/^[0-5]$/.test(query.get('c'))){
 startCafe(+query.get('c'));
 requestAnimationFrame(()=>{
  go(mobile.matches?'.demoRight':'#demo',true);
  const heading=stage.querySelector('h2');heading.tabIndex=-1;heading.focus({preventScroll:true})
 });
}
else if(/^[1-4]$/.test(query.get('s'))){
 const deep=new URL(root+route.slugs[+query.get('s')]+'/'+utmSearch(),document.baseURI);
 deep.searchParams.set('c','0');location.replace(deep.href)
}


$('.realExample').onclick=()=>modal('Снимок от 16 декабря 2026 года','Страница салона Pandora','<img class="enlarged" width="780" height="1060" src="'+root+'media/pandora-page.jpg" alt="Салон Pandora предлагает оценить визит по пятибалльной шкале"><p class="footnote">Источник — revmap.ru/pandora/. Снимок показан для знакомства с сервисом.</p>');

// The photo sequence and the local film share one scroll clock.
function streetSequence(scene){
 const stage=scene.querySelector('.streetStage'),video=scene.querySelector('video');
 const voices=[...scene.querySelectorAll('.voice')];
 const lines=[...scene.querySelectorAll('.lines p')], examples=scene.querySelector('.streetExamples');
 const hint=scene.querySelector('.streetHint'),poster=scene.querySelector('.door');
 const end=scene.querySelector('.streetEnd'),title=$('#streetTitle');
 const narrow=matchMedia('(max-aspect-ratio:1/1)');
 const clamp=x=>Math.max(0,Math.min(1,x));
 function smooth(n){const t=clamp(n);return t*t*(3-2*t)}
 const cue=scene.querySelector('.scrollCue');
 const limited=Boolean(conn&&(conn.saveData||/2g/.test(conn.effectiveType)));
 let active=false,task=0,target=0,lastTime=0,pace=0,peakGap=0;
 // Cut in on the question. Frame 45 matches the poster in both crops.
 const opening=45/479;
 const sceneTime=t=>opening+(1-opening)*t;
 $('#streetTrial').onclick=keepSelection;
 hint.onclick=e=>{
  e.preventDefault();
  scrollTo({top:scrollY+scene.getBoundingClientRect().top+scene.offsetHeight-stage.offsetHeight-2,behavior:'instant'});
  pace=0;target=1;captions(1);title.focus({preventScroll:true});change()
 };
 let priorCaption=-1,priorReview=-1;
 function cueAt(nodes,previous,index,lift){
  if(index===previous)return index;
  nodes.forEach((node,i)=>{
   node.getAnimations?.().forEach(a=>a.cancel());
   node.style.opacity=i===index?'1':'0';
   if(i===index&&node.animate&&!motion.matches&&!usingKeys){
    node.animate([{opacity:.42,transform:'translateY('+lift+'px)'},{opacity:1,transform:'translateY(0)'}],{duration:195,easing:'cubic-bezier(.2,.8,.2,1)'})
   }
  });
  return index
 }
 function captions(t){
  stage.style.setProperty('--shot',clamp((t-opening)/(1-opening)).toFixed(4));
  const ready=t>=.872||motion.matches;
  stage.style.setProperty('--final',ready?'1':'0');
  end.inert=!ready;hint.inert=ready;
  hint.style.visibility=ready?'hidden':'visible';
  const line=ready?-1:t<.268?0:t<.476?1:2;
  priorCaption=cueAt(lines,priorCaption,line,6);
  const review=t<.365||t>=.855?-1:t<.487?0:t<.608?1:t<.73?2:3;
  priorReview=cueAt(voices,priorReview,review,12);
  examples.style.opacity=review<0?'0':'1';
  stage.style.setProperty('--lift',smooth((t-.80)/.13).toFixed(4));
  cue.style.opacity=1-smooth((t-opening)/.105);
  stage.style.setProperty('--room',smooth((t-.29)/.22)*(1-.23*smooth((t-.54)/.27)));
  stage.style.setProperty('--streetPan',smooth((t-.465)/.24)*(1-.85*smooth((t-.715)/.23)));
 }
 // Keep the full-size photographic sequence while the file is in transit.
 const cuts=[poster],stillNames=['yes','door','city'];
 let previous=-1,requested=-1,started=false,close=false;
 let replayY=0,loaded=false,replaying=false,failed=false,readyToShow=false;
 const nav=scene.querySelector('.streetNav'),indicator=filmIndicator();
 const action=document.createElement('button');
 action.type='button';action.className='streetAgain';action.hidden=true;
 nav.insertBefore(indicator.el,hint);nav.append(action);
 const player=bufferedPlayer(video,indicator);
 function updateStill(){
  let i=target<.185?0:target<.344?1:target<.667?2:3;
  while(i>0&&!cuts[i]?.naturalWidth)i--;
  if(i!==previous){
   cuts.forEach((p,j)=>{if(j)p.classList.toggle('current',j===i)});
   previous=i
  }

 }
 function updateAction(){
  const show=active&&!motion.matches&&(failed||replaying||readyToShow&&target>=.925);
  action.hidden=!show;
  if(show){
   const text=failed?'Загрузить ещё раз':replaying?'К финалу':'Смотреть целиком';
   if(action.textContent!==text)action.textContent=text
  }
  scene.classList.toggle('filmRetry',failed);
  scene.classList.toggle('filmReplay',replaying)
 }
 function loadFilm(){
  if(loaded||motion.matches||limited||!video.canPlayType('video/mp4'))return;
  failed=false;
  const pixels=Math.max(innerWidth,innerHeight*16/9);
  // A portrait phone crops the sides. Don't use the former 540p proxy.
  const large=pixels*Math.min(devicePixelRatio||1,3)>1600;
  const portrait=narrow.matches;
  const file=portrait?'street67.mp4':large?'corner66.mp4':'corner65.mp4';
  video.classList.toggle('portraitCut',portrait);
  player.load(root+'media/'+file,()=>{
   loaded=true;requested=-1;change()
  },()=>{
   release();failed=true;loaded=false;readyToShow=false;replaying=false;
   scene.classList.remove('hd');change()
  },active?'auto':'low');
  updateAction()
 }
 // Reload the full field of view only if a cropped film turns landscape.
 narrow.addEventListener?.('change',()=>{
  if(!narrow.matches&&video.classList.contains('portraitCut')){
   release();stopReplay();player.clear();loaded=readyToShow=false;lastTime=0;
   scene.classList.remove('hd');loadFilm()
  }
 });
 function preload(){
  if(started||motion.matches)return;
  started=true;poster.loading='eager';
  if(cuts.length===1)stillNames.forEach((name,i)=>{
   const still=new Image();
   still.className='door still';still.alt='';still.decoding='async';
   still.onload=change;cuts.push(still);video.before(still);
   still.src=root+'media/corner66-'+name+'.webp'
  });
  if(!warming)loadFilm()
 }
 function present(){
  if(readyToShow||!active||motion.matches||!loaded||video.seeking||video.readyState<2||video.error)return;
  if(Math.abs(video.currentTime*60-479*target)<5){
   readyToShow=true;scene.classList.add('hd');updateAction()
  }
 }
 // Let the hardware decoder advance adjacent frames during a forward gesture.
 // Use exact seeks for reverse, large jumps and the final resting frame.
 let tracking=false,canTrack=true;
 function release(){
  if(!tracking)return;
  tracking=false;video.pause();video.playbackRate=1;requested=-1
 }
 function render(moving){
  if(motion.matches||!active)return;
  if(!readyToShow)updateStill();
  if(!loaded||replaying)return;
  const frame=Math.round(target*479);
  const error=target*479/60-video.currentTime;
  const rate=pace*479/60;
  if(readyToShow&&canTrack&&moving&&!document.hidden&&rate>.4&&rate<1.85&&
     Math.abs(error)<.09&&error>-.018&&video.readyState>=2&&!video.seeking){
   const desired=Math.max(.4,Math.min(1.85,rate+4*(error-.016)));
   if(Math.abs(video.playbackRate-desired)>.065)video.playbackRate=desired;
   if(!tracking){
    tracking=true;
    video.play().catch(()=>{
     if(tracking&&video.paused){canTrack=false;release();change()}
    })
   }
   return
  }
  release();
  if(video.seeking)return;
  if(moving&&pace>0&&error<0&&error>-.045)return;
  if(requested!==frame){
   try{video.currentTime=(frame+.25)/60;requested=frame}catch{return}
  }else present()
 }
 function stopReplay(){
  if(!replaying)return;
  replaying=false;video.pause();requested=-1;lastTime=0;
  updateAction();change()
 }
 action.onclick=()=>{
  if(failed){loadFilm();return}
  if(replaying){stopReplay();return}
  if(!readyToShow)return;
  release();replayY=scrollY;replaying=true;pace=0;video.currentTime=opening*479/60;updateAction();
  video.play().catch(stopReplay);change()
 };
 video.addEventListener('ended',stopReplay);
 addEventListener('online',()=>{if(failed&&close)loadFilm()});
 addEventListener('scroll',()=>{if(replaying&&Math.abs(scrollY-replayY)>2)stopReplay()},{passive:true});
 addEventListener('pagehide',e=>{release();stopReplay();if(!e.persisted)player.clear()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){release();stopReplay()}else change()});

 function sync(now){
  task=0;
  if(motion.matches)return;
  const box=scene.getBoundingClientRect();
  close=box.top<=innerHeight+margin&&box.bottom>=-margin;
  if(close&&!started)preload();
  if(box.bottom<=0||box.top>=innerHeight){
   if(active){release();active=false;lastTime=0;topbar.classList.remove('cinema')}
   return
  }
  active=true;
  const height=stage.offsetHeight;
  const raw=clamp(-box.top/Math.max(1,box.height-height));
  const open=smooth(1-box.top/(height*.64));
  stage.style.setProperty('--inset',((1-open)*7).toFixed(2)+'%');
  const immersive=box.top<topbar.offsetHeight*.66&&box.bottom>height-6;
  topbar.classList.toggle('cinema',immersive);
  if(replaying){
   target=clamp(video.currentTime/8);captions(target);change();return
  }
  const goal=sceneTime(clamp(raw/.952)),delta=goal-target,gap=Math.abs(delta);
  const dt=Math.max(.001,Math.min(.045,(now-lastTime)/1000));
  // Discrete wheel ticks used to skip the middle of a walking stride. Bound
  // playback speed during a gesture and drop old momentum on direction changes.
  if(!lastTime||gap<.0009||gap>.88||box.top>3||box.bottom<height-3){
   target=goal;pace=0;peakGap=0
  }else{
   if(pace*delta<0){pace=0;peakGap=0}
   peakGap=Math.max(gap,peakGap*Math.exp(-dt/1.2));
   // Preserve the speed of the conversation and the approaching pedestrians.
   // A deliberate long swipe can still traverse the scene without scroll locking.
   const excess=Math.max(0,peakGap-.07);
   const limit=.15+1.4*excess+3.8*excess*excess;
   const speed=Math.sign(delta)*Math.min(limit,18*gap);
   pace+=(speed-pace)*(1-Math.exp(-dt/.032));
   target=Math.abs(pace*dt)>=gap?goal:target+pace*dt
  }
  lastTime=now;
  captions(target);render(target!==goal);updateAction();
  if(target!==goal)change()
 }
 function change(){if(!task&&!motion.matches)task=requestAnimationFrame(sync)}

 function reset(){
  scene.classList.toggle('scrub',!motion.matches);
  if(motion.matches){
   lastTime=0;release();stopReplay();player.clear();started=warming=false;loaded=false;readyToShow=false;
   failed=false;action.hidden=true;
   stage.style.setProperty('--inset','0%');
   scene.classList.remove('hd');topbar.classList.remove('cinema');
   cuts.forEach(p=>p.classList.remove('current'));previous=-1;captions(1)
  }else{if(close||active)preload();change()}
 }
 for(const event of ['loadedmetadata','loadeddata','canplay','progress','error'])video.addEventListener(event,change);
 poster.addEventListener('load',change);
 video.addEventListener('seeked',()=>{present();change()});
 // A cached deep link can enter and leave the viewport within a single
 // observer delivery. Sample the final layout once per animation frame instead.
 const margin=limited?550:frugal?2300:5000;
 // The deferred script runs after the high-priority hero has been discovered.
 // Warm only video bytes. Do not fetch the four photos until near the scene.
 let warming=false;
 function warm(){
  if(started||warming||document.hidden||limited||motion.matches||film.open||overview.open)return;
  if(location.hash&&['#request','#price','#questions'].includes(location.hash))return;
  warming=true;loadFilm()
 }
 if(!frugal||location.hash==='#street')warm();
 else addEventListener('scroll',warm,{passive:true,once:true});
 document.addEventListener('visibilitychange',()=>{if(!frugal)warm()});
 addEventListener('scroll',change,{passive:true});
 for(const event of ['resize','pageshow','load','hashchange'])addEventListener(event,change);
 document.addEventListener('visibilitychange',change);
 document.fonts?.ready.then(change);
 motion.addEventListener?.('change',reset);
 reset();change()
}

if($('#street'))streetSequence($('#street'));
// Web fonts and the demo above can move a deep link while the page opens.
if(['#street','#cases','#places'].includes(location.hash)&&$(location.hash)){
 const target=$(location.hash),initial=location.hash;
 let interacted=false;
 const cancel=()=>{interacted=true};
 const events=['wheel','pointerdown','touchstart','keydown'];
 events.forEach(name=>addEventListener(name,cancel,{once:true,passive:true}));
 addEventListener('load',async()=>{
  await document.fonts.ready;
  requestAnimationFrame(()=>{
   if(!interacted&&location.hash===initial)target.scrollIntoView({block:'start',behavior:'instant'});
   events.forEach(name=>removeEventListener(name,cancel))
  })
 },{once:true})
}
