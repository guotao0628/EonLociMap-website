// Optional local check against a GeoAgentNEXT brand directory.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import snapshot from '../src/family/sites.json' with {type:'json'}
const root=process.argv[2]
if(!root)throw Error('Pass the GeoAgentNEXT brand directory')
const read=path=>readFileSync(path,'utf8').replaceAll('\r\n','\n').trim()
const registry=JSON.parse(read(join(root,'SITE_REGISTRY.json')))
const products=JSON.parse(read(join(root,'PRODUCT_REGISTRY.json')))
assert.equal(snapshot.owner,registry.owner)
assert.equal(snapshot.email,registry.email)
for(const [id,site] of Object.entries(registry.sites)){
 const local=snapshot.sites[id]
 const product=products.find(p=>p.id===id)
 const file=site.name.toLowerCase()+'.svg'
 assert.equal(read(id==='map'?'src/mark.svg':'src/family/'+file),read(join(root,'assets',file)))
 assert.equal(local.name,site.name)
 for(const lang of ['zh','en']){
  assert.equal(local[lang],site[lang])
  if(product){
   assert.equal(local.type[lang],product[lang].type)
   assert.equal(local.status[lang],product[lang].status)
  }
 }
}
assert.equal(products.find(p=>p.id==='map').version,JSON.parse(read('src/metrics.json')).version)
console.log('Website contacts, four marks, destinations, product copy and SDK version match GeoAgentNEXT')
