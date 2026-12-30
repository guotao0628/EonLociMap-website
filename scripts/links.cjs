// Usage: node scripts/links.cjs [deployed base URL ending in /]
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'), path=require('node:path')
const http=require('node:http')
const hash=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const {execFileSync}=require('node:child_process')
const links=execFileSync(process.execPath,['scripts/check.mjs','--links'],{encoding:'utf8'}).trim().split(/\r?\n/).slice(1)
const downloads=links.filter(s=>s.includes('/releases/download/'))
const web=links.filter(s=>!downloads.includes(s))
const docs=path.resolve('docs')
const server=http.createServer((req,res)=>{
 const file=path.resolve(docs,'.'+new URL(req.url,'http://localhost').pathname)
 if(!file.startsWith(docs+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream')
 fs.createReadStream(file).pipe(res)
})
async function main(){
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  if(!process.argv[2])await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const base=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/'
  const context=await browser.newContext({acceptDownloads:true})
  const page=await context.newPage()
  await page.goto(new URL('index.html',base).href,{waitUntil:'load'})
  assert.equal(downloads.length,3)
  const errors=[]
  async function worker(){
   const tab=await context.newPage()
   while(web.length){
    const url=web.shift()
    for(let i=0;i<2;i++){
     try{
      const response=await tab.goto(url,{waitUntil:'commit',timeout:22000})
      assert(response.ok(),response.status()+' '+url)
      assert.equal(new URL(response.url()).hostname,new URL(url).hostname)
      console.log(response.status(),url)
      break
     }catch(e){if(i)errors.push(e.message)}
    }
   }
   await tab.close()
  }
  const tasks=Array.from({length:3},worker)
  async function download(selector){
   const [d]=await Promise.all([page.waitForEvent('download',{timeout:35000}),page.locator(selector).click({timeout:10000})])
   const data=fs.readFileSync(await d.path())
   console.log(d.suggestedFilename(),data.length,hash(data))
   assert(data.equals(fs.readFileSync(path.join(docs,d.suggestedFilename()==='river.geojson'?'':'downloads/v'+require('../docs/metrics.json').version,d.suggestedFilename()))))
  }
  for(const selector of ['.sample','#winDownload','#webDownload','#checksum',...downloads.map(u=>'a[href="'+u+'"]')]){
   try{await download(selector)}catch(e){errors.push(selector+' '+e.message)}
  }
  await Promise.all(tasks)
  assert.deepEqual(errors,[])
  console.log('External pages, primary downloads, GitHub mirrors and sample verified')
 }finally{await browser.close();if(server.listening)server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
