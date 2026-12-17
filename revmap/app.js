'use strict';
const app = document.querySelector('#app');
const cafes = [
  {key:'sadovaya', name:'Садовая, 8', table:7, stats:[11,9,37], samples:['Ждали завтрак полчаса.','Спасибо за быстрый завтрак!']},
  {key:'mira', name:'Мира, 12', table:3, stats:[8,8,29], samples:['Кофе принесли холодным.','Очень вкусный кофе, спасибо!']}
];
const platforms = ['Яндекс Карты','2ГИС','Zoon'];
const query = new URLSearchParams(location.search);
const entry = cafes.findIndex(c=>c.key===query.get('cafe'));
const start = () => ({page:'home', i:0, stars:0, text:'', map:'', closed:false, sent:false});
let state = start();
const button = (action,label,kind='primary') => `<button type="button" data-action="${action}" class="${kind}">${label}</button>`;
const lead = '<a class="primary" href="https://revmap.ru/#lead" target="_blank" rel="noopener noreferrer">Обсудить подключение</a>';
const reportLink = () => button('report','Пример отчёта','plain');
const nav = (content='') => `<header><button aria-label="REVMAP, на главную" class="logo" data-action="home"><img src="assets/Revmap-black.svg" alt="REVMAP"></button><nav>${content}</nav></header>`;
const step = (n,role) => `<p class="step">Демо · ${n} из 3 &nbsp; / &nbsp; ${role}</p>`;
const choice = () => cafes.map((c,i)=>button('visit'+i,c.name,i?'outline':'primary')).join('');
const grade = () => state.stars ? 'Оценка '+state.stars+' из 5' : 'Без оценки';
const back = () => button('back','Назад','plain');
const quote = '<blockquote id="quote"></blockquote>';
function home(){
  return `<section class="hero">${nav(reportLink()+button('connect','Подключить','plain'))}
    <div class="headline"><h1>Отзывы гостей по каждому адресу</h1>
    <p>Гость сканирует QR-код и пишет вам или оставляет отзыв на картах. <br>Вы видите, где возникла проблема и кто её решил.</p>
    <button data-action="choose" class="primary big">Попробовать демо</button></div>
    <button class="landmark" data-action="choose" aria-label="Выбрать кафе на карте"></button></section>`;
}
function choose(){
  return `<section class="scene city">${nav(back()+reportLink())}<div class="panel">
    <p class="step">Демо сети кафе «Линия»</p><h1>Выберите кафе</h1>
    <p>Сначала вы оставите отзыв как гость. Затем увидите его глазами управляющего и сравните два адреса за неделю.</p>
    <div class="actions">${choice()}</div><label class="check"><input type="checkbox" id="skip" ${matchMedia('(prefers-reduced-motion: reduce)').matches?'checked':''}> Сразу к оценке, без видео</label>
    </div></section>`;
}
function film(c){
  return `<section class="movie"><video muted playsinline preload="auto" poster="assets/city.webp" aria-label="Пролёт над городом к столику в кафе" src="assets/${c.key}.mp4"></video>
   <img class="brand" alt="REVMAP" src="assets/Revmap-main.svg">
   ${button('guest','Пропустить видео','skip')}</section>`;
}
function guest(c){
  const writing=state.page==='write', maps=state.page==='maps';
  let body;
  if(writing) body=`<h1>Напишите в кафе</h1><p>Выберите пример или напишите свой текст. Демо работает только в этом окне.</p>
    <div class="examples">${c.samples.map((s,i)=>button('sample'+i,s,'option')).join('')}</div>
    <label for="message">Сообщение управляющему</label><textarea id="message" maxlength="240" rows="3" placeholder="Что запомнилось?"></textarea>
    <div class="actions">${button('send','Отправить в демо')}${button('guest','Изменить оценку','plain')}</div>`;
  else if(maps) body=`<h1>Выберите карту</h1><p>В демо вместо сайта площадки откроется кабинет управляющего. Переход будет учтён отдельно от сообщений.</p>
    <div class="actions">${platforms.map((s,i)=>button('platform'+i,s,'outline')).join('')}</div>${button('guest','Вернуться к оценке','plain')}`;
  else body=`<h1>Как прошёл визит?</h1><p>Вы открыли страницу по QR-коду. Оцените визит и выберите, кому написать.</p>
    <div class="stars" role="group" aria-label="Оценка визита">${[1,2,3,4,5].map(n=>`<button data-action="rate${n}" aria-label="${n} из 5" aria-pressed="${n===state.stars}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8 15.2 8.4 22.5 9.4 17.2 14.6 18.5 22 12 18.4 5.5 22 6.8 14.6 1.5 9.4 8.8 8.4Z"/></svg></button>`).join('')}</div>
    <div class="actions">${button('write','Написать в кафе')}${button('maps','Оставить отзыв на картах','outline')}</div>
    <p class="explain" role="status" id="status"></p>`;
  return `<section class="split"><div class="picture" style="--photo:url(assets/table${state.i}.webp)"><button data-action="home" class="logo"><img src="assets/Revmap-main.svg" alt="REVMAP"></button></div>
    <div class="side"><nav>${button(writing||maps?'guest':'choose',writing||maps?'Назад':'Сменить кафе','plain')}${reportLink()}</nav>
    <div class="body">${step(1,'Гость')}<p class="location">«Линия» · ${c.name} · Стол ${c.table}${writing||maps?' · '+grade():''}</p>${body}</div></div></section>`;
}
function manager(c){
  const direct=!state.map;
  return `<section class="manage">${nav(button('reset','Начать заново','plain'))}
    <div class="dual"><article>${step(2,'Управляющий')}<p class="location">${c.name} · Стол ${c.table} · ${grade()}</p>
    ${direct?quote:'<h1>Переход на площадку</h1><p class="platform">'+state.map+'</p>'}
    <p class="result">${direct?'1 сообщение в кафе · 0 переходов на карты':'0 сообщений в кафе · 1 переход на карты'}</p></article>
    <aside><h2>${direct?(state.closed?'Обращение закрыто':'Сообщение получено'):'Что видно в отчёте?'}</h2>
    <p>${direct?(state.closed?'Анна отметила обращение как разобранное. В отчёте изменились два показателя — число сообщений и число закрытых обращений.':'Сообщение видит администратор Анна. Представьте, что смена уже ответила гостю. Отметьте обращение как закрытое или оставьте его открытым.'):'Гость открыл страницу кафе на картах. Опубликовал ли он отзыв, по этому переходу определить нельзя.'}</p>
    <div class="actions">${direct&&!state.closed?button('close','Закрыть обращение'):''}${button('report','Сравнить два кафе',direct&&!state.closed?'outline':'primary')}</div></aside></div></section>`;
}
function report(c){
  const active=state.sent;
  const resume=!active&&['guest','write','maps','choose'].includes(stack.at(-1)?.page);
  const rows=cafes.map((place,i)=>{
    const focus=active&&state.i===i;
    const delta=[!state.map,state.closed,!!state.map];
    return `<tr class="${focus?'current':''}"><th scope="row">${place.name}</th>${place.stats.map((n,j)=>`<td>${n+(focus&&delta[j]?1:0)}${focus&&delta[j]?'<small>+1</small>':''}</td>`).join('')}</tr>`;
  }).join('');
  return `<section class="scene summary">${nav((resume?button('back','Вернуться в демо','plain'):button('reset','Начать заново','plain'))+button('connect','Подключить','plain'))}
  <div class="sheet">${active?step(3,'Отчёт за неделю'):'<p class="step">Пример отчёта за неделю</p>'}
  <h1>Два кафе за неделю</h1><p>«Линия» · 8–14 декабря · Учебные данные</p>
  <table><thead><tr><th>Адрес</th><th>Сообщения</th><th>Закрыто</th><th>Переходы<br>на карты</th></tr></thead><tbody>${rows}</tbody></table>
  ${active?`<h2>Ваш визит · ${c.name} · ${grade()}</h2>${state.map?'':quote}<p>${state.map?'Учли переход в '+state.map+'. Публикация отзыва не подтверждена.':state.closed?'Анна закрыла ваше обращение. В отчёте стало на одно сообщение и на одно закрытое обращение больше.':'Сообщение открыто. Оно вошло в общее число сообщений и ждёт ответа.'}</p>`:'<h2>На Садовой ждут ответа два гостя</h2><p>На Мира смена разобрала все восемь сообщений. Попробуйте оставить отзыв и посмотрите, как изменятся цифры.</p>'}
  <div class="actions">${button('connect','Как подключиться')}${active?button('other','Попробовать другой адрес','outline'):resume?button('back','Продолжить демо','outline'):button('choose','Пройти демо','outline')}</div>
  ${active?'<p class="hint">Новый визит начнётся с исходных данных.</p>':''}</div></section>`;
}
function connect(){
 return `<section class="scene join">${nav(back())}<div class="panel"><p class="step">Подключение REVMAP</p>
  <h1>Начните с одного адреса</h1><p>Подготовьте ссылку на карточку заведения и выберите, кто будет отвечать гостям. Если вы ведёте сеть или работаете в агентстве, укажите количество адресов.</p>
  <div class="actions">${lead}</div><p class="hint">Откроется форма на revmap.ru. Оценки и сообщения из демо останутся в этом окне.</p></div></section>`;
}
const pages={home,choose,film,guest,write:guest,maps:guest,manager,report,connect};
const stack=[];
function render(){
 const c=cafes[state.i];
 document.querySelector('video')?.pause();
 app.innerHTML=pages[state.page](c);
 const title=app.querySelector('h1,blockquote,video');
 if(title){title.tabIndex=-1;title.focus({preventScroll:true})}
 window.scrollTo(0,0);
 const block=app.querySelector('#quote');
 if(block)block.textContent='«'+state.text+'»';
 const input=app.querySelector('#message');
 if(input){
   input.value=state.text;
   input.oninput=()=>{state.text=input.value;app.querySelector('[data-action=send]').disabled=!state.text.trim()};
   input.oninput();
 }
 if(state.page==='guest')updateRating();
 const video=app.querySelector('video');
 if(video){
   const end=()=>{if(video.isConnected)go('guest',false)};
   video.onended=video.onerror=end;
   video.ontimeupdate=()=>{
     const pan=Math.max(0,Math.min(1,(video.currentTime-2.2)/2.3));
     video.style.setProperty('--pan',(50+19*pan)+'%');
   };
   video.play().catch(end);
 }
}
function go(page,push=true){
 if(push&&state.page!=='film')stack.push({...state});
 state.page=page;
 render();
}
function updateRating(){
 app.querySelectorAll('.stars button').forEach((star,i)=>{
   star.classList.toggle('on',i<state.stars);
   star.setAttribute('aria-pressed',i+1===state.stars);
 });
 app.querySelector('#status').textContent=state.stars?
   'Ваша оценка — '+state.stars+' из 5. Напишите в кафе лично или выберите площадку. В демо ничего не публикуется.':
   'Оценка по желанию. Сообщение увидят только сотрудники кафе. В демо ничего не публикуется.';
}
app.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b)return;
 const a=b.dataset.action,n=Number(a.slice(-1));
 if(a==='home'||a==='reset'){
   stack.length=0;state=start();history.replaceState(null,'',location.pathname);return render();
 }
 if(a==='back'){state=stack.pop()||start();return render()}
 if(a.startsWith('rate')){state.stars=state.stars===n?0:n;return updateRating()}
 if(a.startsWith('sample')){
   const field=app.querySelector('textarea');field.value=cafes[state.i].samples[n];field.oninput();field.focus();return;
 }
 if(a.startsWith('visit')||a==='other'){
   const i=a==='other'?1-state.i:n;
   const skip=app.querySelector('#skip')?.checked;
   state={...start(),i};stack.length=0;
   history.replaceState(null,'',location.pathname+'?cafe='+cafes[i].key);
   return go(a==='other'||skip?'guest':'film',false);
 }
 if(a==='send'||a.startsWith('platform')){
   if(a==='send'&&!state.text.trim())return;
   state.map=a==='send'?'':platforms[n];state.sent=true;return go('manager');
 }
 if(a==='close'){state.closed=true;return render()}
 if(a==='choose'&&state.page==='guest'){
   history.replaceState(null,'',location.pathname);
   state=start();stack.length=0;return go('choose');
 }
 if(pages[a])go(a);
});
if(entry>=0){state.i=entry;state.page='guest'}
render();
