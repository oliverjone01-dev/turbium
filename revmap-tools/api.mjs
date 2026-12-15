// Mount behind a reverse proxy at POST /api/leads. Node 22+.
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {z} from 'zod';
const field = max=>z.string().trim().min(2).max(max).regex(/^[^\u0000-\u001f]+$/);
const tag=z.string().regex(/^[a-zа-яё0-9._ -]{1,85}$/i).optional();
const schema=z.strictObject({
 requestId:z.uuid(),name:field(70),phone:z.string().max(22).regex(/^\+?[\d() -]+$/).refine(v=>/^\d{7,15}$/.test(v.replace(/\D/g,''))),
 email:z.email().max(160).optional(),company:field(95),city:field(65),industry:field(40),goal:field(60),role:field(45),
 branches:z.number().int().min(1).max(1000).nullable(),selectedPlan:z.enum(['Старт','Бизнес','Сеть','Обсудить']),
 consent:z.literal(true),utm_source:tag,utm_medium:tag,utm_campaign:tag,utm_content:tag,utm_term:tag
}).refine(v=>v.selectedPlan===(v.branches===null?'Обсудить':v.branches===1?'Старт':v.branches<=5?'Бизнес':'Сеть'));
export function receiver({origin=process.env.PUBLIC_ORIGIN,webhook=process.env.CRM_WEBHOOK,token=process.env.CRM_TOKEN,forward=fetch}={}){
 const limits=new Map(),seen=new Map();
 return createServer(async(req,res)=>{
  const end=(code,accepted=false)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({accepted}))};
  if(req.url!=='/api/leads'||req.method!=='POST')return end(404);
  if(!origin||req.headers.origin!==origin)return end(403);
  if(!/^application\/json(;|$)/i.test(req.headers['content-type']||''))return end(415);
  const now=Date.now(),ip=req.socket.remoteAddress;
  for(const map of [seen,limits])for(const [key,value] of map)if(value.expiry<=now)map.delete(key);
  const rate=limits.get(ip)||{n:0,expiry:now+60000};limits.set(ip,rate);if(++rate.n>12)return end(429);
  let data;
  try{
   let raw='';req.setEncoding('utf8');
   for await (const chunk of req){raw+=chunk;if(raw.length>8192)return end(413)}
   data=schema.parse(JSON.parse(raw));
  }catch{return end(422)}
  if(!webhook||!URL.canParse(webhook)||!webhook.startsWith('https://'))return end(503);
  const id=data.requestId,hash=createHash('sha256').update(JSON.stringify(data)).digest('hex'),prev=seen.get(id);
  if(prev)return prev.hash===hash&&prev.accepted?end(200,true):end(409);
  const record={hash,expiry:now+3600000,accepted:false};seen.set(id,record);
  try{
   const response=await forward(webhook,{method:'POST',redirect:'error',headers:{'content-type':'application/json','Idempotency-Key':id,...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data),signal:AbortSignal.timeout(9000)});
   if(!response.ok)return end(502);
   const r=await response.json();
   if(r.accepted!==true||r.requestId!==id)return end(502);
   record.accepted=true;end(201,true)
  }catch{end(502)}
 })
}
if(process.argv[1]===fileURLToPath(import.meta.url))receiver().listen(Number(process.env.PORT||8787),'127.0.0.1');

