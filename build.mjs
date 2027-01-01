import {alternates,base} from './src/family.mjs'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {mkdtempSync,unlinkSync,rmdirSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {page,routes,shell,repo} from './src/pages.mjs'
const metrics=JSON.parse(read('src/metrics.json','utf8'))
const {version}=metrics
const data=JSON.parse(read('src/points.json','utf8'))
const previous=data['0.1.0-alpha.1'], current=data['0.1.0-alpha.2']
if(!previous||!current||current===previous||current.wasmSha256!=='90624f5723f76ae6c5358e66a10c88afe009b8c634d1f00c5ceae78b5f3e02c1'||
   current.fixtureSha256!==previous.fixtureSha256||metrics.differences!==0)
 throw Error('Check versions, input data, rendering parity and Web SDK')
for(const run of [previous,current]){
 if(run.cpu!==previous.cpu||run.node!==previous.node||run.wasm.some(r=>r.frame!==previous.wasm[0].frame))
  throw Error('Inconsistent runtime or rendered frame')
 for(const key of ['windows','wasm']){
  const measurements=run[key], summary=run.summary[key]
  if(measurements.length!==10||Math.max(...measurements.map(r=>r.peak))!==summary.peakBytes)
   throw Error('Unexpected run count or memory peak')
  for(const [op,n] of Object.entries({render:120,hit:300,miss:300,load:1})){
   const samples=measurements.flatMap(r=>r[op]).sort((a,b)=>a-b)
   if(samples.length!==n*10||samples.some(v=>!Number.isFinite(v)||v<0)||
      [0.5,0.95].some((p,i)=>+samples[Math.ceil(samples.length*p)-1].toFixed(6)!==summary[op][i]))
    throw Error('Invalid timing data for '+key+' '+op)
  }
 }
}
const loadP95=[previous,current].map(run=>{
 const samples=run.wasmLoadOnlyMs
 if(samples.length!==50||samples.some(x=>!Number.isFinite(x)||x<=0))throw Error('Invalid load-only samples')
 return [...samples].sort((a,b)=>a-b)[47].toFixed(1)
})
metrics.points={cpu:previous.cpu,node:previous.node,baseline:previous.summary,candidate:current.summary,loadP95}
const sdk=process.argv[2]||'./web-sdk'
const file=name=>read(sdk+'/'+name)
const wasm=file('eonloci_wasm.wasm')
if(!WebAssembly.validate(wasm)||createHash('sha256').update(wasm).digest('hex')!==metrics.sha256)
  throw Error('Use the measured Web SDK or regenerate metrics before publishing')
const mark=read('src/mark.svg').toString('base64')
const css=read('src/site.css','utf8')
const sample=file('river.geojson')
const dateline=file('dateline.geojson')
const observations=file('maps.geojson')
const {header,footer}=shell('',false,mark)
const adapter=file('map.js').toString().replaceAll('\r\n','\n').replace('export async','async')
const clients=['host','home','navigation','filter','loader']
async function compileSite(){
 const dir=mkdtempSync(join(tmpdir(),'eonloci-site-'))
 try{
  write(join(dir,'map.d.ts'),file('map.d.ts'))
  write(join(dir,'roadmap.mts'),read('scripts/roadmap.mts'))
  for(const name of clients)write(join(dir,name+'.ts'),read('src/'+name+'.ts'))
  write(join(dir,'tsconfig.json'),JSON.stringify({
   compilerOptions:{strict:true,target:'ES2022',module:'ES2022',moduleResolution:'Bundler',moduleDetection:'legacy',lib:['DOM','DOM.Iterable','ES2022'],newLine:'lf',types:[],noEmitOnError:true},
   files:[...clients.map(name=>name+'.ts'),'roadmap.mts']
  }))
  const tsc=process.env.TSC
  const args=['--project',dir]
  if(tsc)execFileSync(tsc,args,{stdio:'inherit'})
  else execFileSync(process.execPath,['node_modules/typescript/bin/tsc',...args],{stdio:'inherit'})
  const {renderRoadmap}=await import(pathToFileURL(join(dir,'roadmap.mjs')).href)
  return {renderRoadmap,...Object.fromEntries(clients.map(name=>[name,read(join(dir,name+'.js'),'utf8')]))}
 }finally{
  for(const name of [...clients.flatMap(n=>[n+'.ts',n+'.js']),'map.d.ts','roadmap.mts','roadmap.mjs','tsconfig.json']){
   const path=join(dir,name)
   if(existsSync(path))unlinkSync(path)
  }
  rmdirSync(dir)
 }
}
const {host,home,navigation,filter,loader,renderRoadmap}=await compileSite()
const shared=html=>html.replace('NAVIGATION_SCRIPT',()=>navigation).replace('FILTER_SCRIPT',()=>filter)
const html=read('src/page.html','utf8').replaceAll('\r\n','\n')
 .replace('SITE_ALTERNATES',alternates(''))
 .replace('SITE_HEADER',()=>header).replace('SITE_FOOTER',()=>footer)
 .replace('SITE_CSS',()=>css)
 .replaceAll('ENGINE_VERSION',version).replaceAll('REPO',repo)
 .replaceAll('MARK',mark).replace('\nSDK\n',()=> '\n'+adapter+'\n')
 .replace('HOME_SCRIPT',()=>home+'\n'+host)
 .replace('MAPS_BYTES',observations.toString('base64'))
 .replace('DATELINE_BYTES',dateline.toString('base64'))
 .replace('FIXTURE',sample.toString('base64')).replace('BINARY',wasm.toString('base64'))
if(!html.includes('async function createMap')||!html.includes('v'+version))throw Error('Invalid web preview')
mkdirSync('docs',{recursive:true})
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const share=(text,id,en)=>{
 const file=id+(en?'-en':'')+'.jpg'
 write('docs/share/'+file,read('src/share/'+file))
 return text.replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]+/g,(_,a)=>a+base+'share/'+file)
 .replace('</head>','<meta property="og:image:alt" content="'+text.match(/<title>(.*?)<\/title>/)[1]+'"></head>')
}
mkdirSync('docs/share',{recursive:true})
mkdirSync('docs/en',{recursive:true})
write('docs/404.html',read('src/404.html'))
const bundled=shared(html)
write('docs/offline.html',bundled.replace('</head>','<meta name="robots" content="noindex"></head>'))
const at=bundled.lastIndexOf('<script>'), end=bundled.lastIndexOf('</script>')
const script=bundled.slice(at+8,end)
const start=script.indexOf('function $(selector)'),cut=script.indexOf('function districtZoom()')
if(start<0||cut<start)throw Error('Home script split failed')
const runtime=script.slice(0,start)+'\n'+script.slice(cut)
const homeShell=script.slice(start,cut)
write('docs/map-runtime.js',runtime.trimEnd()+'\n')
const source=bundled.slice(0,at).replace('<a href="#maps"','<a class="btn" href="offline.html" download data-en="Save offline demo">保存离线示例</a><a href="#maps"')+bundled.slice(end+9)
const attach=doc=>doc.replace('</body>',()=>'<script>'+homeShell+'\n'+loader+'</script></body>')
write('docs/index.html',attach(share(source,'index',false)))
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'})
try{
 const p=await browser.newPage()
 await p.setContent(source)
 const injected=await p.addScriptTag({content:homeShell+'\nlanguage(true)'})
 await injected.evaluate(el=>el.remove())
 await p.evaluate(()=>{
  document.head.insertAdjacentHTML('afterbegin','<base href="../">')
  for(const a of document.querySelectorAll('a[href^="#"]'))a.setAttribute('href','en/'+a.getAttribute('href'))
 })
 write('docs/en/index.html',attach(share(await p.content(),'index',true)))
}finally{await browser.close()}
for(const x of [0,1]){
 mkdirSync('docs/tiles/1/'+x,{recursive:true})
 for(const y of [0,1]){
  const path='tiles/1/'+x+'/'+y+'.png'
  const png=file(path)
  if(png.readUInt32BE(0)!==0x89504e47||png.readUInt32BE(16)!==256||png.readUInt32BE(20)!==256)throw Error('Invalid sample '+path)
  write('docs/'+path,png)
 }
}
for(const [id] of routes)for(const en of [false,true]){
 const output=shared(page(id,en,mark,version,metrics,id==='roadmap'?renderRoadmap(en):''))
 write('docs/'+id+(en?'-en':'')+'.html',share(output,id,en))
}
for(const f of ['mark.svg','site.css','roadmap.css','metrics.json','points.json'])write('docs/'+f,read('src/'+f))
write('docs/river.geojson',sample)
write('docs/dateline.geojson',dateline)
write('docs/maps.geojson',observations)
write('docs/THIRD_PARTY.txt',file('THIRD_PARTY.txt'))
write('docs/LICENSE.txt',read('LICENSE'))
const notice='EonLociMap website\nCopyright 2026 EonLociMap contributors\nIncludes EonLociMap v'+version+' WebAssembly, JavaScript and synthetic sample data under Apache-2.0.\nSee docs/THIRD_PARTY.txt for dependency notices.\n'
write('NOTICE',notice)
write('docs/NOTICE.txt',notice)

const today=new Date().toISOString().slice(0,10)
const urls=[{loc:base,priority:'1.0'},{loc:base+'en/',priority:'1.0'},...routes.flatMap(([id])=>[{loc:base+id+'.html',priority:'0.8'},{loc:base+id+'-en.html',priority:'0.8'}])]
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+u.loc+'</loc><lastmod>'+today+'</lastmod><priority>'+u.priority+'</priority></url>').join('\n')+'\n</urlset>\n'
write('docs/sitemap.xml',sitemap)
write('docs/robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
console.log('Built',routes.length*2+2,'pages; Web SDK',version)
