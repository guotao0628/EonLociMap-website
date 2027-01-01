import './ts-guard.mjs'
import {readFileSync as read,existsSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const names=readdirSync('docs').filter(n=>n.endsWith('.html')&&!['offline.html','404.html'].includes(n))
const external=new Set()
const data=JSON.parse(read('docs/metrics.json'))
let total=0
for(const name of names){
 const text=read('docs/'+name,'utf8')
 assert(!/ENGINE_VERSION|MAPS_BYTES|DATELINE_BYTES|SITE_(?:CSS|HEADER|FOOTER)|(?:NAVIGATION|FILTER|HOME)_SCRIPT|,FIXTURE|vVERSION|ghp_|github_pat_|Administrator|Workbook/i.test(text.replace(/base64,[\w+/=]+|atob\('[\w+/=]+'/g,'')),name)
 assert(text.includes(data.version),name)
 assert.equal((text.match(/<h1[ >]/g)||[]).length,1,name)
 for(const [,href] of text.matchAll(/href="([^"]*)"/g)){
  if(href==='mailto:guotao3s@163.com'||href.startsWith('data:'))continue
  if(href.startsWith('https://guotao0628.github.io/EonLociMap-website/')){assert(existsSync('docs/'+(new URL(href).pathname.split('/').at(-1)||'index.html')),href);total++;continue}
  if(/^https:\/\//.test(href)){external.add(href);continue}
  const u=new URL(href,'https://site.invalid/'+name)
  const file='docs'+u.pathname
  assert(existsSync(file),name+' → '+file)
  if(u.hash)assert(read(file,'utf8').includes('id="'+u.hash.slice(1)+'"'),name+' → '+href)
  total++
 }
}
import {createHash} from 'node:crypto'
const stable=/^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/
const versions=readdirSync('docs/downloads')
assert(versions.includes('v'+data.version))
for(const tag of versions){
 assert(stable.test(tag),'Unexpected download directory '+tag)
 const dir='docs/downloads/'+tag+'/'
 const files=['web-sdk','windows-x64'].map(s=>'EonLociMap-'+tag+'-'+s+'.zip')
 assert.deepEqual(readdirSync(dir).sort(),[...files,'SHA256SUMS.txt'].sort(),tag)
 const sums=read(dir+'SHA256SUMS.txt','utf8').trim().split(/\r?\n/)
 assert.deepEqual(sums.map(line=>line.split(/\s+/)[1]).sort(),files.sort(),tag)
 for(const file of files){
  const digest=createHash('sha256').update(read(dir+file)).digest('hex')
  assert(sums.some(line=>line.split(/\s+/)[0]===digest&&line.split(/\s+/)[1]===file),file)
 }
}
for(const page of [...names,'en/index.html','offline.html']){
 const html=read('docs/'+page,'utf8')
 for(const [,tag] of html.matchAll(/href="(?:https:\/\/github\.com\/guotao0628\/EonLociMap\/releases\/(?:tag|download)|(?:\.\.\/)?downloads)\/([^/"?#]+)/g)){
  assert(versions.includes(tag),page+' → '+tag)
 }
}
const root='docs/downloads/v'+data.version+'/'
const entries=read(root+'SHA256SUMS.txt','utf8').trim().split(/\r?\n/)
const expected=new Set(['web-sdk','windows-x64'].map(s=>'EonLociMap-v'+data.version+'-'+s+'.zip'))
const index=read('docs/offline.html','utf8')
const english=read('docs/en/index.html','utf8')
assert(english.includes('<html lang="en"')&&english.includes('Stable 2D')&&english.includes('href="../"'))
assert(read('docs/map-runtime.js','utf8').includes("atob('"+offlineWasm()+"')"))
function offlineWasm(){return index.match(/atob\('([A-Za-z0-9+/=]+)'/)[1]}
const maps=read('docs/maps.geojson')
assert(index.includes("atob('"+maps.toString('base64')+"')") && index.includes('id="mapsLoad"'))
const page=JSON.parse(maps)
assert(page.truncated===true && page.version_id==='sample-01' && page.features.length===2)
const sha=b=>createHash('sha256').update(b).digest('hex')
for(const line of entries){
 const [digest,name]=line.split(/\s+/)
 assert(expected.delete(name),'Unexpected filename '+name)
 const content=read(root+name)
 assert.equal(content.readUInt32LE(0),0x04034b50)
 assert.equal(sha(content),digest,name)
 assert(index.includes('href="'+root.slice(5)+name+'"'))
 assert([...external].some(url=>url.endsWith('/download/v'+data.version+'/'+name)))
}
assert.equal(expected.size,0)
assert.equal(sha(Buffer.from(index.match(/atob\('([A-Za-z0-9+/=]+)'/)[1],'base64')),data.sha256)
assert(Buffer.from(index.match(/geo\+json;base64,([^"]+)/)[1],'base64').equals(read('docs/river.geojson')))
const dateline=read('docs/dateline.geojson')
assert.equal(JSON.parse(dateline).features.length,6)
assert(index.includes(dateline.toString('base64')))
assert(index.includes("id=\"six\""))
assert(index.includes("id=\"xyzLoad\""))
for(const x of [0,1])for(const y of [0,1])assert(existsSync('docs/tiles/1/'+x+'/'+y+'.png'))
for(const lang of ['','-en']){
 const roadmap=read('docs/roadmap'+lang+'.html','utf8')
 for(const id of ['plan','estimates','releases'])assert(roadmap.includes('id="'+id+'"'))
 assert.equal(roadmap.match(/<details class="plan-stage"/g)?.length,6)
 assert.equal(roadmap.match(/<tr class="plan-module"/g)?.length,13)
 for(const term of ['v0.1.3','5,978','M11','M12','M13','M14','M15',lang?'120–250k':'12–25 万行'])assert(roadmap.includes(term),term)
 const start=read('docs/'+(lang?'en/':'')+'index.html','utf8')
 assert(start.includes('href="roadmap'+lang+'.html"'))
 for(const tag of versions)assert(roadmap.includes('/releases/tag/'+tag+'"'),tag)
 const bench=read('docs/bench'+lang+'.html','utf8')
 assert(bench.includes('v'+data.version+'/web/tiles.mjs'))
 assert(bench.includes('v'+data.version+'/web/lifecycle.ts'))
 assert(index.includes('id="xyzStop"') && index.includes('function setupTileExample('))
 assert(!index.includes('HOST_SCRIPT'))
 const api=read('docs/api'+lang+'.html','utf8')
 for(const method of ['addMaps','mapsInfo','resize','setXYZ','refreshXYZ','tileStats'])assert(api.includes('id="'+method+'"'))
 assert(bench.includes('v0.1.2 → v'+data.version) && bench.includes('0.0963 ms') && bench.includes('2.2915 ms') && bench.includes('16.2468 ms'))
 assert(bench.includes('beta.2 → v0.1.0') && bench.includes('3.9551 ms') && bench.includes('256 KiB'))
 assert(bench.includes('beta.1 → beta.2') && bench.includes('33.3') && bench.includes('45.6') && bench.includes('220 KiB'))
 assert(bench.includes('alpha.6 → beta.1') && bench.includes('25.4') && bench.includes('62.8'))
 assert(bench.includes('alpha.1 → alpha.2') && bench.includes('v'+data.version+'/web/geojson.mjs'))
}
const urls=[...read('docs/sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].endsWith('/en/')?'en/index.html':new URL(m[1]).pathname.split('/').at(-1)||'index.html'+new URL(m[1]).search)
assert.deepEqual(urls.sort(),[...names,'en/index.html'].sort())
assert.equal(names.length,17)
console.log(names.length,'pages',total,'local links',external.size,'external links')
if(process.argv.includes('--links'))console.log([...external].join('\n'))
