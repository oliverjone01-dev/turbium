// Run from this directory. Only writes to a fresh output directory.
import {mkdir,cp,readFile,writeFile,readdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
const source=resolve(process.env.SOURCE||'../www/revmap'),dest=resolve(process.argv[2]||'dist');
const domain=new URL(process.env.PUBLIC_ORIGIN);
if(domain.protocol!=='https:'||domain.href!==domain.origin+'/'||domain.hostname.endsWith('github.io'))throw Error('Use an HTTPS origin for a standalone host');
const indexable=process.env.ENABLE_INDEXING==='yes';
const base=domain.href,dev='https://oliverjone01-dev.github.io/turbium/revmap/scale/';
await mkdir(dest);
await cp(join(source,'scale'),dest,{recursive:true});
await cp(join(source,'assets'),join(dest,'assets'),{recursive:true,filter:x=>!x.endsWith('.mp4')});
const sitemap=(await readFile(join(dest,'sitemap.xml'),'utf8')).replaceAll(dev,base);
for(const [,address] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)){
 const slug=new URL(address).pathname.slice(1);
 const file=join(dest,slug,'index.html');
 let html=(await readFile(file,'utf8')).replaceAll(dev,base).replaceAll(slug?'../../assets/':'./../assets/',slug?'../assets/':'./assets/');
 if(indexable)html=html.replace('noindex,nofollow','index,follow,max-image-preview:large');
 if(process.env.LEAD_CHANNEL==='api')html=html.replace('"channel": "cf7"','"channel": "api"');
 await writeFile(file,html);
}
for(const file of ['style.css','main.js']){
 const p=join(dest,file);await writeFile(p,(await readFile(p,'utf8')).replaceAll('../assets/','assets/'));
}
await writeFile(join(dest,'sitemap.xml'),sitemap);
await writeFile(join(dest,'robots.txt'),'User-agent: *\n'+(indexable?'Allow: /\nSitemap: '+base+'sitemap.xml\n':'Disallow: /\n'));
console.log(indexable?'index enabled':'noindex',dest);

