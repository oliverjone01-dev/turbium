// Run against a local build, with simulated failures and no live submissions.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL(process.env.ROOT||'http://127.0.0.1:8767/revmap/scale/');
const engine=process.env.B==='webkit'?webkit:chromium;
const shots=process.env.CAPTURE;
async function pageFor(browser,width,slug='',breakImages=false){
 const p=await browser.newPage({viewport:{width,height:width<500?844:900},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce',serviceWorkers:'block'});
 p.setDefaultTimeout(16000);
 const errors=[],movies=[],posts=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',async r=>{
  const q=r.request(),url=new URL(q.url());
  if(q.method()==='POST'){
   posts.push(url.pathname);
   if(posts.length===1)return r.fulfill({status:422,json:{status:'validation_failed'}});
   await new Promise(resolve=>setTimeout(resolve,300));
   return r.fulfill({status:200,json:{status:'mail_sent',contact_form_id:12,accepted:true}});
  }
  if(!['GET','HEAD'].includes(q.method()))return r.abort();
  if(url.pathname.endsWith('.mp4'))movies.push(url.pathname.split('/').pop());
  if(breakImages&&q.resourceType()==='image'&&/\/(assets|media)\//.test(url.pathname))return r.abort();
  return r.continue()
 });
 for(let n=0;n<3;n++)try{await p.goto(new URL(slug,root).href,{waitUntil:'domcontentloaded'});break}catch(e){if(n===2)throw e}
 await p.waitForSelector('#stage h2');await p.evaluate(()=>document.fonts.ready);
 return {p,errors,movies,posts}
}
async function run(){
 const b=await engine.launch(engine===chromium&&process.env.CHANNEL?{channel:process.env.CHANNEL}:{});try{
 for(const w of [390,1440]){
  for(const [i,path] of ['cafe/','salon/','clinic/','service/','hotel/'].entries()){
   const {p,errors,movies}=await pageFor(b,w,path);
   const asset=(i?'story'+i:'overview')+(w===390?'-mobile':'')+'.mp4';
   await p.locator('[data-overview]').click();
   await p.waitForFunction(()=>document.querySelector('#overview video').currentTime>.08);
   assert(movies.includes(asset),movies.join(' '));
   await p.locator('#watchDemo').click();
   await p.waitForFunction(()=>!document.querySelector('#overview').open);
   assert.equal(await p.locator('body').getAttribute('data-industry'),String(i));assert.deepEqual(errors,[]);
   console.log(w,asset,'OK');await p.close();
  }
 }
 for(const w of [320,390,1440]){
  const {p,errors,posts}=await pageFor(b,w,'',true);
  const el=q=>p.locator(q).first(),click=q=>el(q).click();
  await p.waitForFunction(()=>document.querySelector('.previewCity').naturalWidth>0&&document.querySelector('.town.painted'));
  if(shots)await p.screenshot({path:shots+'/offline'+w+'.jpg'});await el('#demo').scrollIntoViewIfNeeded();
  await p.waitForSelector('.photo.qrOnly #table',{state:'attached'});
  assert((await el('#table').getAttribute('src')).startsWith('data:image/'));
  if(shots)await p.screenshot({path:shots+'/codeBack'+w+'.jpg'});
  await click('.demoCTA');await click('[data-star="1"]');
  const field=el('#stage textarea'),limit=Number(await field.getAttribute('maxlength'));assert(limit>0);
  const text='Забронировали столик у окна на 18:30. Подтверждение пришло, но к нашему приходу место ещё не освободили. Трое гостей ждали в коридоре. Администратор предложил нам соседний стол, за которым невозможно разместить коляску. Пожалуйста, предупреждайте, если бронь сдвигается. Номер брони РЕСТОРАН-2026-001295-ЛЕНИНСКИЙ. ';
  await field.fill(text.repeat(Math.ceil(limit/text.length)).slice(0,limit));
  await click('[data-submit]');assert((await el('#stage blockquote').textContent()).includes('Забронировали'));
  await click('[data-results]');await p.waitForSelector('#network.lit');
  await click('[data-place="2"]');await p.waitForSelector('#shots.shotMissing');
  await click('[data-place="4"]');await p.waitForSelector('[data-place="4"][aria-pressed=true]');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);
  await el('#count').fill('1000');await click('#toLead');await click('#sendLead');
  assert.equal(posts.length,0);assert.equal(await p.locator('[aria-invalid=true]').count(),3);
  await el('[name=name]').fill('Ян');await el('[name=phone]').fill('+7\u202f000\u00a0000\u201100\u201100');await el('[name=consent]').check();
  await click('#optional summary');await el('[name=company]').fill('Управляющая компания «Северо-Западная сеть семейных ресторанов и кофеен»');
  await el('[name=city]').fill('Петропавловск-Камчатский');await click('#sendLead');
  await p.waitForSelector('#fallback');assert.equal(posts.length,1);
  assert.equal(await el('[name=name]').inputValue(),'Ян');await p.waitForTimeout(2100);
  await click('#sendLead');await p.waitForSelector('#feedback.ok');
  assert.equal(posts.length,2);assert.deepEqual(errors,[]);
  console.log(w,'failed images, review length',limit,'1000 addresses, invalid, retry OK');await p.close()
 }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

