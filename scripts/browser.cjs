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
   if(width===390){await page.click('#toggle');assert.equal(await page.locator('#menu a:visible').count(),9);assert(await page.locator('.mobile-download').isVisible())}
   assert.equal(await page.locator('#menu a[data-page]').count(),8)
   if(path==='product.html'){await page.click('#theme');assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');await page.click('#theme')}
   if(path.startsWith('api')){
    await page.fill('#filter','fitLayer')
    assert.equal(await page.locator('.method:visible').count(),1)
    await page.fill('#filter','')
    assert.equal(await page.locator('.method:visible').count(),20)
   }
   if(path.startsWith('index')){
    if(width===390)await page.click('#toggle')
    await page.click('#mapsLoad')
    await page.locator('#mapsView').waitFor()
    assert.equal(await page.locator('#mapsCount').textContent(),'2')
    assert.equal(await page.locator('#mapsVersion').textContent(),'sample-01')
    assert.equal(await page.locator('#mapsPartial').textContent(),en?'Partial page':'部分结果')
    await page.click('#mapsFit')
    await page.click('#mapsStop')
    assert(await page.locator('#mapsView').isHidden())
    await page.click('#xyzLoad')
    await page.waitForFunction(()=>document.querySelector('#xyzReady').textContent==='4')
    assert.equal(await page.locator('#xyzBytes').textContent(),'1024 KiB')
    assert(await page.locator('#xyzLoad').isHidden())
    const canvas=page.locator('#xyzCanvas')
    assert((await canvas.boundingBox()).height>=400)
    // Browsers block pixel reads from file URLs even when the local tiles render.
    if(!base.startsWith('file:'))assert(await canvas.evaluate(c=>c.getContext('2d').getImageData(c.width/2-8,c.height/2-8,1,1).data[0]===40))
    await canvas.press('ArrowRight')
    await page.click('#xyzReset')
    await page.waitForTimeout(250)
    assert.equal(await page.locator('#xyzCount').textContent(),'4')
    await page.click('#xyzStop')
    assert(await page.locator('#xyzView').isHidden())
    assert(await page.locator('#xyzLoad').isVisible())
    assert.equal(await page.locator('#xyzReady').textContent(),'0')
    await page.click('#xyzLoad')
    await page.waitForFunction(()=>document.querySelector('#xyzReady').textContent==='4')
    await page.click('#xyzRefresh')
    await page.waitForFunction(()=>document.querySelector('#xyzReady').textContent==='4')
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await page.waitForFunction(()=>document.querySelector('.coords').textContent.includes('120.0000'))
    assert.equal(await page.locator('[data-page="guide"]').first().getAttribute('href'),en?'guide-en.html':'guide.html')
   }
  }
  if(width===1366){
  await page.goto(url('index.html?lang=en'))
  await page.waitForFunction(()=>document.querySelector('.coords').textContent.includes('120.0000'))
  for (const width of [320,600,920,1061,1100,1211,1366]) {
    await page.setViewportSize({width,height:840})
    await page.waitForTimeout(350)
    assert(await page.evaluate(()=>{
      const h=document.querySelector('header')
      const c=document.querySelector('canvas')
      const z=Number(document.querySelector('output').textContent.split('Z ').at(-1))
      return h.scrollWidth<=h.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth && c.clientWidth/2-300*Math.pow(2,z-12)>10
    }), 'Header or sample out of bounds at '+width)
  }
  }
  await page.goto(url('examples-en.html'))
  await page.locator('a[href*="demo=hole"]').click()
  await page.waitForFunction(()=>document.querySelector('#info').textContent.includes('Parcel'))
  const c=page.locator('#map canvas')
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
  await page.click('#six')
  await page.waitForFunction(()=>document.querySelector('#info').textContent.includes('dateline.geojson') && document.querySelector('.coords').textContent.includes('180.0000'))
  await c.scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  const box=await c.boundingBox()
  const tools=await page.locator('.map .tools').boundingBox()
  assert(tools.y+tools.height<=box.y+1,'controls overlap the local map')
  const y=lat=>Math.asinh(Math.tan(lat*Math.PI/180))*180/Math.PI
  const k=Math.min((box.width-64)/8,(box.height-64)/(y(3)*2))
  const west=()=>c.click({position:{x:box.width/2-3*k,y:box.height/2-y(2)*k}})
  await west()
  assert((await page.locator('#info').textContent()).includes('90071992547409931234'))
  const before=await c.evaluate(el=>el.toDataURL())
  const bad={type:'FeatureCollection',features:[
   {type:'Feature',geometry:{type:'Point',coordinates:[0,0]}},
   {type:'Feature',geometry:{type:'LineString',coordinates:[[1,1],[1,1]]}}
  ]}
  await page.locator('#file').setInputFiles({name:'invalid.geojson',mimeType:'application/geo+json',buffer:Buffer.from(JSON.stringify(bad))})
  await page.waitForFunction(()=>document.querySelector('#info').textContent.includes('feature 1'))
  assert(before===await c.evaluate(el=>el.toDataURL()),'invalid file changed map')
  await west()
  assert((await page.locator('#info').textContent()).includes('90071992547409931234'))
  await page.uncheck('#local')
  await west()
  assert(!(await page.locator('#info').textContent()).includes('90071992547409931234'))
  await page.check('#local')
  await west()
  assert((await page.locator('#info').textContent()).includes('90071992547409931234'))
  await page.click('#restore')
  await page.waitForFunction(()=>document.querySelector('.coords').textContent.includes('120.0000'))
  assert.deepEqual(errors,[])
  console.log(width,'OK',paths.length,'views, examples, long ID, layer visibility and atomic file import')
 }
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
