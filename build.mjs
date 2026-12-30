import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {page,routes,shell,repo} from './src/pages.mjs'
const metrics=JSON.parse(read('src/metrics.json','utf8'))
const {version}=metrics
const sdk=process.argv[2]||'./web-sdk'
const file=name=>read(sdk+'/'+name)
const wasm=file('eonloci_wasm.wasm')
if(!WebAssembly.validate(wasm)||createHash('sha256').update(wasm).digest('hex')!==metrics.sha256)
  throw Error('Use the measured Web SDK or regenerate metrics before publishing')
const mark=read('src/mark.svg').toString('base64')
const css=read('src/site.css','utf8')
const sample=file('river.geojson')
const {header,footer}=shell('',false,mark)
const adapter=file('map.js').toString().replaceAll('\r\n','\n').replace('export async','async')
const html=read('src/page.html','utf8').replaceAll('\r\n','\n')
 .replace('SITE_HEADER',()=>header).replace('SITE_FOOTER',()=>footer)
 .replace('SITE_CSS',()=>css)
 .replaceAll('ENGINE_VERSION',version).replaceAll('REPO',repo)
 .replaceAll('MARK',mark).replace('\nSDK\n',()=> '\n'+adapter+'\n')
 .replace('FIXTURE',sample.toString('base64')).replace('BINARY',wasm.toString('base64'))
if(!html.includes('async function createMap')||!html.includes('v'+version))throw Error('Invalid web preview')
mkdirSync('docs',{recursive:true})
write('docs/index.html',html)
for(const [id] of routes)for(const en of [false,true]){
 const output=page(id,en,mark,version,metrics)
 write('docs/'+id+(en?'-en':'')+'.html',output)
}
for(const f of ['mark.svg','site.css','metrics.json'])write('docs/'+f,read('src/'+f))
write('docs/river.geojson',sample)
write('docs/THIRD_PARTY.txt',file('THIRD_PARTY.txt'))
write('docs/LICENSE.txt',read('LICENSE'))
const notice='EonLociMap website\nCopyright 2026 EonLociMap contributors\nIncludes EonLociMap v'+version+' WebAssembly, JavaScript and synthetic sample data under Apache-2.0.\nSee docs/THIRD_PARTY.txt for dependency notices.\n'
write('NOTICE',notice)
write('docs/NOTICE.txt',notice)
const base='https://guotao0628.github.io/EonLociMap-website/'
const today=new Date().toISOString().slice(0,10)
const urls=[{loc:base,priority:'1.0'},...routes.flatMap(([id])=>[{loc:base+id+'.html',priority:'0.8'},{loc:base+id+'-en.html',priority:'0.8'}])]
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+u.loc+'</loc><lastmod>'+today+'</lastmod><priority>'+u.priority+'</priority></url>').join('\n')+'\n</urlset>\n'
write('docs/sitemap.xml',sitemap)
write('docs/robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
console.log('Built',routes.length*2+1,'pages; Web SDK',version)
