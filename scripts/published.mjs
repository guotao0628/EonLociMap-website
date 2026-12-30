import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const {sites}=JSON.parse(readFileSync('src/family/sites.json'))
const get=async url=>{
 const r=await fetch(url,{signal:AbortSignal.timeout(30000)})
 assert.equal(r.status,200,url)
 return r.text()
}
const version=JSON.parse(readFileSync('src/metrics.json')).version
const repo='https://api.github.com/repos/guotao0628/EonLociMap'
const release=JSON.parse(await get(repo+'/releases/latest'))
const mirrors=readdirSync('docs/downloads')
const published=[]
for(let page=1;;page++){
 const batch=JSON.parse(await get(repo+'/releases?per_page=100&page='+page))
 for(const item of batch){
  assert(!item.draft&&!item.prerelease&&/^v\d+\.\d+\.\d+$/.test(item.tag_name),item.tag_name)
  assert.deepEqual(item.assets.map(a=>a.name).sort(),readdirSync('docs/downloads/'+item.tag_name).sort())
  published.push(item.tag_name)
 }
 if(batch.length<100)break
}
assert.deepEqual(published.sort(),mirrors.sort())
assert.equal(release.tag_name,'v'+version)
assert.equal(JSON.parse(await get(sites.map.zh+'metrics.json')).version,version)
for(const lang of ['zh','en'])for(const [key,site] of Object.entries(sites)){
 const html=await get(site[lang])
 const text=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')
 if(key==='map'||key==='portal')assert(text.includes('v'+version),site[lang])
 if(key!=='db')assert(text.toLowerCase().includes(sites.map.status[lang].toLowerCase()),site[lang])
 for(const [target,s] of Object.entries(sites)){
  if(key===target||key==='db'&&['portal','map'].includes(target))continue
  assert(html.includes('href="'+s[lang]+'"'),site[lang]+' → '+target)
 }
}
console.log('Public releases, bilingual status and links passed',version)
