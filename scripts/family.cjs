const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const {readdirSync}=require('node:fs')
const {sites,owner,email,websiteVersion}=require('../src/family/sites.json')
const base=process.argv[2]||pathToFileURL(resolve('docs')+'/').href
async function run(){
 const browser=await chromium.launch({channel:'msedge'})
 try{
  const page=await browser.newPage()
  page.setDefaultTimeout(7000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const files=readdirSync('docs').filter(f=>f.endsWith('.html')&&!['404.html','offline.html'].includes(f)).concat('index.html?lang=en','en/index.html')
  for(const file of files){
   const en=file.startsWith('en/')||/(-en\.html|lang=en)/.test(file),lang=en?'en':'zh'
   const canonical=file.includes('index.html')?sites.map[lang]:sites.map.zh+file
   const res=await page.goto(new URL(file,base).href,{timeout:30000})
   if(res)assert.equal(res.status(),200)
   const attr=(s,k)=>page.locator(s).getAttribute(k)
   assert.equal(await attr('[rel=canonical]','href'),canonical)
   assert.equal(await attr('[property="og:url"]','content'),canonical)
   assert.equal(await attr('[property="og:title"]','content'),await page.title())
   assert.equal(await attr('[hreflang="'+(en?'en':'zh-CN')+'"]','href'),canonical)
   assert.equal(await page.locator('[hreflang]').count(),3)
   assert.equal(JSON.parse(await page.locator('[type="application/ld+json"]').textContent()).url,canonical)
   assert.equal(await page.locator('.skip').textContent(),en?'Skip to content':'跳至正文')
   const credit=await page.locator('.credit').textContent()
   assert(credit.includes(en?'Guo Tao':owner)&&credit.includes(websiteVersion))
   assert.equal(await attr('.credit a','href'),'mailto:'+email)
   for(const key of ['portal','db','buddy']){
    const urls=await page.locator('[data-site='+key+']').evaluateAll(links=>links.map(a=>a.href))
    assert.deepEqual(urls,[sites[key][lang],sites[key][lang]],file)
   }
   assert.equal(await page.locator('[data-site=portal] sup').count(),2)
   assert.equal(await page.locator('.products [aria-current]').count(),1)
  }
  for(const width of [320,360,390,768,1210,1211,1366,1920]){
   await page.setViewportSize({width,height:740})
   await page.goto(new URL('index.html?demo=six&lang=en#map',base).href,{timeout:30000})
   await page.click('#theme')
   for(const lang of ['en','zh']){
    const s=page.locator('.family summary')
    await s.focus()
    await page.keyboard.press('Enter')
    await page.locator('.products').waitFor({state:'visible'})
    const ok=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
     [...document.querySelectorAll('.family summary,.products a,header .end>*')].filter(a=>a.offsetWidth).every(a=>{
      const r=a.getBoundingClientRect()
      return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth
     }))
    assert(ok,width+' '+lang)
    assert.equal(await page.locator('.products [data-site=db]').getAttribute('href'),sites.db[lang])
    await page.keyboard.press('Tab')
    await page.keyboard.press('Escape')
    assert(await s.evaluate(el=>document.activeElement===el&&!el.parentElement.open))
    await page.click('#lang')
    const u=new URL(page.url())
    assert.equal(u.searchParams.get('demo'),'six')
    assert.equal(u.hash,'#map')
    if(u.protocol!=='file:')assert.equal(u.searchParams.get('lang'),lang==='en'?null:'en')
   }
  }
  assert.deepEqual(errors,[])
  console.log(files.length,'bilingual views, 8 widths, family links, metadata, keyboard and language checks passed')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
