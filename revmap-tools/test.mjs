import assert from 'node:assert/strict';
import {once} from 'node:events';
import {randomUUID} from 'node:crypto';
import {receiver} from './api.mjs';
const origin='https://demo.invalid';
const payload={requestId:randomUUID(),name:'QA',phone:'+70000000000',company:'Тест',city:'Город',branches:3,role:'Агентство',industry:'Автосервис',selectedPlan:'Бизнес',goal:'Подключение',consent:true,utm_source:'qa'};
const deliveries=[];
async function forward(url,options){
 const data=JSON.parse(options.body);assert.equal(data.requestId,options.headers['Idempotency-Key']);
 deliveries.push(data);
 return Response.json({accepted:true,requestId:data.requestId});
}
for(const hook of ['', 'https://example.invalid/']){
 const api=receiver({origin,webhook:hook,forward});api.listen(0,'127.0.0.1');await once(api,'listening');
 const post=async(body,o=origin)=>fetch('http://127.0.0.1:'+api.address().port+'/api/leads',{method:'POST',headers:{origin:o,'content-type':'application/json'},body:JSON.stringify(body)});
 try{
  assert.equal((await post(payload,'https://wrong.invalid')).status,403);
  for(const bad of [{consent:false},{branches:6},{phone:'123'},{website:'spam'}])assert.equal((await post({...payload,...bad})).status,422);
  if(!hook){assert.equal((await post(payload)).status,503);continue}
  assert.equal((await post(payload)).status,201);
  assert.equal((await post(payload)).status,200);
  assert.equal((await post({...payload,city:'Другой'})).status,409);
  assert.deepEqual(deliveries,[payload]);
  for(let i=0;i<6;i++)await post(payload);assert.equal((await post(payload)).status,429);
 }finally{api.close()}
}
console.log('API fixture OK · delivery count',deliveries.length);

