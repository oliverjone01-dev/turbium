// Street geometry uses the coordinates of the architectural rendering (1152 x 648).
// Draw only the crossing and its approaches. Building lights and pins use the same frame.
(()=>{
 const view=document.querySelector('.cityFrame');
 if(!view)return;
 const canvas=view.querySelector('canvas'),g=canvas.getContext('2d'),btn=document.querySelector('#cityPause');
 const points=[
 // Roof point, grade, outline of the business below it
 [747,287,5,[[693,340],[783,289],[783,369],[693,425]]],
 [440,307,3,[[393,326],[497,369],[497,460],[393,401]]],
 [757,457,2,[[696,476],[807,528],[807,623],[696,565]]],
 [432,188,4,[[390,211],[477,180],[477,223],[390,251]]],
 [755,174,1,[[719,180],[788,199],[788,236],[719,218]]]
 ];
 const colors=['','#801836','#dc3826','#f47b26','#ffb529','#ffda38'];
 const ns='http://www.w3.org/2000/svg';
 const lights=view.querySelector('svg.lights');
 const pins=points.map(([x,y,r,face])=>{
   const color=colors[r],group=document.createElementNS(ns,'g');
   const poly=(p,fill,opacity,stroke='none')=>{
     const el=document.createElementNS(ns,'polygon');
     el.setAttribute('points',p.map(v=>v.join(',')).join(' '));
     el.setAttribute('fill',fill);el.setAttribute('fill-opacity',opacity);
     el.setAttribute('stroke',stroke);el.setAttribute('stroke-width',1);
     group.append(el);
   };
   poly(face,color,.26,color);
   const xy=(u,v)=>[0,1].map(i=>(1-v)*((1-u)*face[0][i]+u*face[1][i])+v*((1-u)*face[3][i]+u*face[2][i]));
   for(let n=0;n<6;n++){
    const u=n/6+.032;
    poly([xy(u,.78),xy(u+.091,.78),xy(u+.091,.96),xy(u,.96)],color,.52);
   }
   group.style.color=color;lights.append(group);
   const mark=document.createElement('span');
   mark.setAttribute('aria-hidden','true');mark.className='grade grade'+r;
   mark.style.cssText='left:'+x/11.52+'%;top:'+y/6.48+'%;--tone:'+color;
   mark.innerHTML='<b>'+r+'<svg viewBox="0 0 20 20"><path fill="currentColor" d="M10 0 13 6.5 20 7.4 15 12.3 16.2 19.5 10 16.2 3.8 19.5 5 12.3 0 7.4 7 6.5Z"/></svg></b>';
   view.append(mark);
   return {mark,group,r};
 });
 const pi=Math.PI;
 function path(ps,fill){
   g.fillStyle=fill;g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()
 }
 function dot(x,y,rx,ry,color,angle=0){
   g.beginPath();g.ellipse(x,y,rx,ry,angle,0,pi*2);g.fillStyle=color;g.fill()
 }
 function stroke(a,b,w,col){
   g.beginPath();g.lineWidth=w;g.strokeStyle=col;g.moveTo(...a);g.lineTo(...b);g.stroke()
 }
 const paint=[
 ['#fff8e7','#ded5c0','#aa9b81'],['#e06c41','#bb4022','#842816'],['#727b7b','#414b4e','#2e353a'],
 ['#dcc698','#ae9573','#675443'],['#eeeae1','#b9c1b9','#808885'],['#b5bf72','#7c8650','#525d32']
 ];
 function vehicle(x,y,road,dir,kind,index){
   g.save();g.translate(x,y);
   const scale=.98+(y-542)*.0011;
   g.scale(scale,scale);
   const [light,body,shade]=paint[index],glass='#485052',rim='#d9d5c7';
   const truck=kind==='truck',coupe=kind==='coupe',L=truck?26:coupe?17:18,W=truck?8.5:7.5,H=truck?11:coupe?6:7.5;
   const proj=([a,b,h=0])=>[(a*dir-b)*.78*road,(a*dir+b)*.51-h*.92];
   const face=(v,c)=>path(v.map(proj),c);
   const solid=(l,r,w,z,h,palette)=>{
    const a=dir>0?r:l;
    face([[a,-w,z],[a,w,z],[a,w,h],[a,-w,h]],palette[2]);
    face([[l,w,z],[r,w,z],[r,w,h],[l,w,h]],palette[1]);
    face([[l,-w,h],[r,-w,h],[r,w,h],[l,w,h]],palette[0])
   };
   dot(5,3,L*1.16,W*.96,'rgba(52,39,27,.20)',road*.58);
   dot(1,1,L*.99,W*.95,'rgba(49,37,24,.44)',road*.58);
   if(truck)solid(-L,L,W,2,H,[light,body,shade]);
   else{
     // Chamfered bumper, shoulder line and sloping nose in street projection.
     const tail=H-.55,nose=H-(coupe?1.55:1),a=dir*L,end=dir>0?nose:tail;
     face([[-L+1,W,2],[L-1,W,2],[L,W-1,nose],[L-6,W,H],[-L+4,W,H],[-L,W-1,tail]],body);
     face([[a,-W+1,2],[a,W-1,2],[a,W-1,end],[a,-W+1,end]],shade);
     face([[-L,-W+1,tail],[-L+4,-W,H],[L-6,-W,H],[L,1-W,nose],[L,W-1,nose],[L-6,W,H],[-L+4,W,H],[-L,W-1,tail]],light);
     stroke(proj([-L+1,W,2]),proj([L-1,W,2]),.8,'#4c4741');
     stroke(proj([a,-W*.4,3]),proj([a,W*.4,3]),1.1,'#302c24');
     if(coupe){
       stroke(proj([-L+1,1-W,H+.6]),proj([-L+1,W-1,H+.6]),1.45,shade);
       stroke(proj([L-4,-4,H]),proj([L-1,-3,nose]),.7,body);
       stroke(proj([L-4,4,H]),proj([L-1,3,nose]),.7,body)
     }
   }
   for(const a of truck?[-L+6,L-6]:[-L+5.6,L-5.6]){
     const [u,v]=proj([a,W,2.45]);dot(u,v,2.45,3.25,'#292724',road*-.45);dot(u,v,1.34,2,rim,road*-.45);dot(u,v,.63,1,'#756f63')
   }
   if(truck){
     solid(-L,L-14,W+.15,H,22,[light,body,shade]);
     solid(L-13,L,W,H,H+5,[light,body,shade]);
     face([[L-10,W,H],[L-2,W,H],[L-2,W,H+4],[L-10,W,H+4]],glass);
     stroke(proj([-L,W,4]),proj([L-14,W,4]),1.4,shade);
     stroke(proj([L-13,1-W,H+5]),proj([L-13,W,H+5]),.8,body);
     if(dir>0)face([[L,-W+1,H],[L,W-1,H],[L,W-1,H+4],[L,-W+1,H+4]],glass)
   }else{
     const h=coupe?9.4:12;
     face([[-L+3,W-1,H],[L-5,W-1,H],[4,W-2,h],[-8,W-2,h]],glass);
     if(dir>0)face([[4,1-W,h],[4,W-2,h],[L-5,W-1,H],[L-5,1-W,H]],'#687575');
     else face([[-L+3,1-W,H],[-L+3,W-1,H],[-8,W-2,h],[-8,1-W,h]],glass);
     face([[-8,1-W,h],[4,1-W,h],[4,W-2,h],[-8,W-2,h]],light);
     stroke(proj([-2,W-1,H]),proj([-3,W-2,h]),.8,shade);
     stroke(proj([-L+1,W,H-1]),proj([L-1,W,H-1]),.5,light);
   }
   for(const b of [-1,1])stroke(proj([dir*L,b*W*.5,H-1.8]),proj([dir*L,b*W*.91,H-1.8]),1.45,dir===1?'#fffce1':'#a43020');
   g.restore()
 }
 function walker(x,y,t,d,color,scale){
   g.save();g.translate(x,y);g.scale(scale,scale);g.lineCap='round';
   const step=Math.sin(t*5.65),bounce=.42*Math.cos(t*11.3);
   dot(5,1,6.8,1.25,'#452f2142',.18);
   for(const s of [-1,1]){
    const dx=s*(.7+step*1.95*d);
    stroke([0,-6.1+bounce],[dx,-.8+dx*.48*d],1.14,'#51473f');
    stroke([s*1.3,-9+bounce],[s*(1.6-step*1.28*d),-5+bounce],.95,color);
   }
   stroke([0,-9+bounce],[0,-6+bounce],3.3,color);
   dot(0,-11.65+bounce,1.36,1.55,'#635044');dot(.33*d,-11.14+bounce,.8,.85,'#c69c76');
   g.restore()
 }
 const pedestrians=[[486,466,559,505,0,'#414748'],[491,462,555,500,4,'#ad6939'],[597,504,688,442,6,'#673835'],[601,497,677,444,2,'#383f45'],[657,553,732,607,7,'#534a36'],[661,552,730,604,7.56,'#a75f43'],[716,413,821,347,1,'#554537'],[408,407,477,448,5,'#574744'],[498,576,425,633,2,'#474a4e']];
 // Right-of-way alternates at the crossing. Vehicles enter behind the foreground blocks.
 function draw(t){
  g.clearRect(350,300,540,350);g.save();
  g.beginPath();g.moveTo(470,448);g.lineTo(567,514);g.lineTo(690,424);g.lineTo(690,575);g.lineTo(760,640);g.lineTo(760,652);g.lineTo(672,652);g.lineTo(595,588);g.lineTo(561,584);g.lineTo(476,651);g.lineTo(382,651);g.lineTo(467,586);g.lineTo(470,448);g.closePath();g.clip();
  const flow=[
    [1,1,578,0,'saloon',2],[1,-1,547,1.24,'coupe',1],
    [-1,1,577,4,'truck',0],[-1,-1,546,4.95,'saloon',3],
    [1,1,578,7.68,'coupe',5],[1,-1,547,8.25,'truck',4],
    [-1,1,577,11,'saloon',2],[-1,-1,546,12.12,'coupe',1]
  ];
  for(const [axis,d,y,pass,type,i] of flow){
    const dt=(t+21-pass)%14-7;
    const offset=dt*(type==='truck'?57:type==='coupe'?89:71)*d;
    const x=576+offset*axis;
    if(x<360||x>756)continue;
    vehicle(x,y+offset*.68,axis,d,type,i)
  }
  g.restore();
  for(const [x,y,a,b,start,c] of pedestrians){
    const dist=Math.hypot(a-x,b-y),k=((t+start)*10.2/dist)%2,f=k<1?k:2-k;
    walker(x+f*(a-x),y+f*(b-y),t+start,(a-x)*(b-y)>0?1:-1,c,y<450?.83:1.06)
  }
  pins.forEach(({mark,group,r},i)=>{
    const phase=(t+17.4-3.2*i)%16;
    const narrow=innerWidth<701;
    const p=Math.max(0,Math.min(1,phase/.44,((narrow?4.4:5.65)-phase)/.53));
    const k=p*p*(3-2*p);
    group.style.opacity=k;mark.style.opacity=k;
    mark.style.transform='translate(-50%,-100%) translateY('+((1-k)*15-3*Math.sin(Math.min(1,phase/.63)*pi))+'px) scale('+(0.65+k*.35)+')'
  });
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let time=0,last=0,id=0,visible=true,paused=reduced.matches;
 reduced.addEventListener?.('change',()=>{paused=reduced.matches;sync()});
 function render(now){
   if(now-last>=32){if(last)time+=Math.min(now-last,80)/1000;last=now;draw(time)}
   id=requestAnimationFrame(render)
 }
 function sync(){
   cancelAnimationFrame(id);last=0;
   btn.setAttribute('aria-label',paused?'Оживить город':'Остановить анимацию города');
   btn.classList.toggle('still',paused);
   if(visible&&!paused&&!document.hidden&&!document.querySelector('dialog[open]'))id=requestAnimationFrame(render)
 }
 function resize(){
   const s=Math.min(devicePixelRatio||1,2)*view.getBoundingClientRect().width/1152;
   canvas.width=Math.round(540*s);canvas.height=Math.round(350*s);
   g.setTransform(s,0,0,s,-350*s,-300*s);draw(time)
 }
 btn.onclick=()=>{paused=!paused;sync()};
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(view);
 if(window.ResizeObserver)new ResizeObserver(resize).observe(view);
 else addEventListener('resize',resize);
 document.addEventListener('visibilitychange',sync);
 new MutationObserver(sync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 resize();sync()
})();
