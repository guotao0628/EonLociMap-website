// Requires Playwright and Edge. Run from the website root.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('url'),{resolve}=require('path')
const base=process.argv[2]||pathToFileURL(resolve('docs')+'/').href
const url=p=>new URL(p,base).href
;(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.setDefaultTimeout(6000)
 for(const width of [390,1366]){
  await page.setViewportSize({width,height:860})
  const paths=['index.html','index.html?lang=en',...['examples','scenarios','guide','product','api','bench','community','roadmap'].flatMap(k=>[k+'.html',k+'-en.html'])]
  for(const path of paths){
   const res=await page.goto(url(path),{waitUntil:'load',timeout:24000})
   if(res)assert(res.ok(),path+' HTTP '+res.status())
   const en=path.includes('-en')||path.includes('lang=en')
   assert.equal(await page.locator('html').getAttribute('lang'),en?'en':'zh-CN')
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' '+path)
   if(width===390){await page.click('#toggle');assert.equal(await page.locator('#menu a:visible').count(),8)}
   assert.equal(await page.locator('#menu a').count(),8)
   if(path==='product.html'){await page.click('#theme');assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');await page.click('#theme')}
   if(path.startsWith('api')){
    await page.fill('#filter','fitLayer')
    assert.equal(await page.locator('.method:visible').count(),1)
    await page.fill('#filter','')
    assert.equal(await page.locator('.method:visible').count(),14)
   }
   if(path.startsWith('index')){
    await page.waitForFunction(()=>document.querySelector('.coords').textContent.includes('120.0000'))
    assert.equal(await page.locator('[data-page="guide"]').first().getAttribute('href'),en?'guide-en.html':'guide.html')
   }
  }
  await page.goto(url('examples-en.html'))
  await page.locator('a[href*="demo=hole"]').click()
  await page.waitForFunction(()=>document.querySelector('#info').textContent.includes('Parcel'))
  const c=page.locator('canvas')
  await c.scrollIntoViewIfNeeded()
  await page.waitForTimeout(600)
  await c.click()
  assert(!(await page.locator('#info').textContent()).includes('Polygon'))
  const b=await c.boundingBox()
  await c.click({position:{x:b.width*.73,y:b.height*.5}})
  assert((await page.locator('#info').textContent()).includes('Polygon'))
  await page.click('#cross')
  await page.waitForFunction(()=>document.querySelector('.coords').textContent.includes('180.0000'))
  await page.click('#restore')
  await page.locator('#file').setInputFiles('docs/river.geojson')
  await page.waitForFunction(()=>document.querySelector('#info').textContent.includes('river.geojson'))
  assert.deepEqual(errors,[])
  console.log(width,'OK',paths.length,'views, API search, examples, file import')
 }
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
