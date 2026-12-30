import {readFileSync as read,existsSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const names=readdirSync('docs').filter(n=>n.endsWith('.html'))
const external=new Set()
const data=JSON.parse(read('docs/metrics.json'))
let total=0
for(const name of names){
 const text=read('docs/'+name,'utf8')
 assert(!/ENGINE_VERSION|SITE_(?:CSS|HEADER|FOOTER)|,FIXTURE|vVERSION|ghp_|github_pat_|Administrator|Workbook/i.test(text.replace(/base64,[\w+/=]+|atob\('[\w+/=]+'/g,'')),name)
 assert(text.includes(data.version),name)
 assert.equal((text.match(/<h1[ >]/g)||[]).length,1,name)
 for(const [,href] of text.matchAll(/href="([^"]*)"/g)){
  if(href.startsWith('data:'))continue
  if(href.startsWith('https://guotao0628.github.io/EonLociMap-website/')){assert(existsSync('docs/'+href.split('/').at(-1)),href);total++;continue}
  if(/^https:\/\//.test(href)){external.add(href);continue}
  const u=new URL(href,'https://site.invalid/'+name)
  const file='docs'+u.pathname
  assert(existsSync(file),name+' → '+file)
  if(u.hash)assert(read(file,'utf8').includes('id="'+u.hash.slice(1)+'"'),name+' → '+href)
  total++
 }
}
assert.equal(names.length,17)
console.log(names.length,'pages',total,'local links',external.size,'external links')
if(process.argv.includes('--links'))console.log([...external].join('\n'))
