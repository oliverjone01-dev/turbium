// Read-only browser checks. Run against a local build. No form data leaves Playwright.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL(process.env.ROOT || 'http://127.0.0.1:8767/revmap/scale/');
const screens=(process.env.WIDTHS||'320,360,375,390,412,430,480,600,700,701,768,960,961,1024,1280,1440,1920').split(',').map(Number);
const pages=['','cafe/','salon/','clinic/','service/','hotel/'];
const errors=[];
const capture=process.env.CAPTURE;
async function walk(page,folder){
 // Advance by less than the visible height. Sticky headers must not hide a strip.
 require('node:fs').mkdirSync(folder,{recursive:true});
 let next=0;
 for(let n=0;n<150;n++){
  await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),next);
  await page.waitForTimeout(140);
  await page.screenshot({path:folder+'/'+String(n).padStart(3,'0')+'.jpg',quality:90});
  const [y,step,total]=await page.evaluate(()=>[scrollY,innerHeight-document.querySelector('header').offsetHeight-48,document.documentElement.scrollHeight]);
  if(y+page.viewportSize().height>=total-1){await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));return}
  assert(step>0&&y+step>next,'cannot scroll to footer');
  next=y+step;
 }
 throw Error('Footer not reached at '+page.url())
}
async function check(engine){
 const b=await engine.launch(engine===chromium&&process.env.CHANNEL?{channel:process.env.CHANNEL}:{});
 try{
 for(const path of pages){
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true, reducedMotion:'reduce',serviceWorkers:'block'});
  p.on('pageerror',err=>errors.push([engine.name(),path,err.message]));
  await p.route('**/*',r=>['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
  await p.goto(new URL(path,root).href,{waitUntil:'domcontentloaded'});
  await p.waitForSelector('#industry [data-place]');
  await p.evaluate(()=>document.fonts.ready);
  for(const width of screens){
   await p.setViewportSize({width,height:width<360?640:width>=960?900:844});
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const failure=await p.evaluate(()=>{
    const failures=[],box=e=>e.getBoundingClientRect(),all=q=>[...document.querySelectorAll(q)];
    const size=e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1;
    if(document.documentElement.scrollWidth>innerWidth+1)failures.push('page overflow');
    for(const q of ['.choose a','#industry [data-place]','.depth button']){
     const items=all(q).map(box);
     if(items.length!==(q==='.depth button'?3:5))failures.push(q+' missing');
     if(innerWidth<=700&&items.some(r=>Math.abs(items[0].y-r.y)>2))failures.push(q+' wrap');
     for(let i=0;i<items.length;i++){
      const r=items[i];
      if(r.left<-.51||r.right>innerWidth+.51)failures.push(q+' off screen');
      if(innerWidth<=480&&(r.width<43.99||r.height<43.99))failures.push(q+' small '+i);
      if(innerWidth<=480&&i&&r.left-items[i-1].right<7.9)failures.push(q+' gap');
     }
    }
    for(const el of all('.btn,#industry button,.choose a,.depth button,header a')){
     const r=box(el); if(!r.width||el.closest('dialog:not([open])')||getComputedStyle(el).visibility==='hidden')continue;
     if(size(el))failures.push('overflow '+el.textContent.trim().slice(0,40));
     const arrow=el.querySelector('.arr');
     if(arrow&&box(arrow).width&&r.right-box(arrow).right<10)failures.push('arrow '+el.id);
    }
    if(innerWidth<=480){
     for(const el of all('#leadForm .contactField input')){
      const r=box(el);if(r.height&&r.height<44)failures.push(el.name+' height');
     }
    }
    return failures;
   });
   if(failure.length)errors.push([engine.name(),path,width,failure]);
   if(capture&&[390,768,1440].includes(width))await walk(p,capture+'/'+engine.name()+'/'+(path.slice(0,-1)||'home')+'/'+width);
  }
  console.log(engine.name(),path||'home',screens.length);
  await p.close()
 }
 }finally{await b.close()}
}
(async()=>{
 for(const engine of [chromium,webkit])await check(engine);
 if(errors.length)console.error(JSON.stringify(errors,null,1));
 assert.equal(errors.length,0);
})().catch(err=>{console.error(err.message);process.exitCode=1});

